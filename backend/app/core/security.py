"""安全配置模块"""
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from fastapi import Response
import logging
import time
from passlib.context import CryptContext
from datetime import timedelta, timezone, datetime as dt
import jwt  # PyJWT（python-jose 已停止维护且有 CVE，2027-01 迁移）

from app.core.config import settings
from app.middleware.rate_limit import get_rate_limit_rule, rate_limiter, RATE_LIMIT_RULES

logger = logging.getLogger(__name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """验证密码"""
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception as e:
        logger.warning(f"Password verification failed: {e}")
        return False


def get_password_hash(password: str) -> str:
    """密码哈希"""
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    """创建JWT Token"""
    to_encode = data.copy()
    if expires_delta:
        expire = dt.now(timezone.utc) + expires_delta
    else:
        expire = dt.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def create_refresh_token(data: dict) -> str:
    """创建刷新Token（较长有效期）"""
    to_encode = data.copy()
    expire = dt.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """安全响应头中间件"""

    async def dispatch(self, request: Request, call_next) -> Response:
        """添加安全响应头"""
        response = await call_next(request)

        # 安全响应头
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"

        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    """简单的速率限制中间件"""

    def __init__(self, app, max_requests: int = 100, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = {}
        self._last_cleanup = time.time()
        self._cleanup_interval = 60  # 每60秒清理一次

    async def dispatch(self, request: Request, call_next) -> Response:
        """检查请求速率"""
        # 获取客户端标识
        client_id = request.client.host if request.client else "unknown"

        current_time = time.time()

        # 敏感路径应用专用限流规则（登录/注册/发码等，支持 Redis 分布式）。
        # 按规则对象身份判断是否默认规则，避免与中间件配置值的巧合相等
        rule = get_rate_limit_rule(request.url.path)
        is_default_rule = rule is RATE_LIMIT_RULES["default"]
        if not is_default_rule:
            allowed, _info = rate_limiter.is_allowed(
                key=f"{client_id}:{request.url.path}",
                max_requests=rule["max_requests"],
                window_seconds=rule["window_seconds"],
            )
            if not allowed:
                logger.warning(f"速率限制触发（专用规则 {request.url.path}）: {client_id}")
                return Response(
                    content="请求过于频繁，请稍后再试",
                    status_code=429,
                    headers={"Retry-After": str(rule["window_seconds"])}
                )

        # 定期清理过期记录（避免每次请求都清理）
        if current_time - self._last_cleanup > self._cleanup_interval:
            self._cleanup_expired(current_time)
            self._last_cleanup = current_time

        # 获取或创建请求列表
        if client_id not in self.requests:
            self.requests[client_id] = []

        requests_list = self.requests[client_id]

        # 过滤掉过期的请求记录
        requests_list[:] = [t for t in requests_list if current_time - t < self.window_seconds]

        # 检查请求限制
        if len(requests_list) >= self.max_requests:
            logger.warning(f"速率限制触发: {client_id}")
            return Response(
                content="请求过于频繁，请稍后再试",
                status_code=429,
                headers={"Retry-After": str(self.window_seconds)}
            )

        # 记录请求
        requests_list.append(current_time)

        return await call_next(request)

    def _cleanup_expired(self, current_time: float):
        """清理过期的客户端记录"""
        expired_clients = [
            client_id for client_id, requests_list in self.requests.items()
            if not requests_list or all(current_time - t >= self.window_seconds for t in requests_list)
        ]
        for client_id in expired_clients:
            del self.requests[client_id]
