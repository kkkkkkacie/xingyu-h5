"""安全配置模块"""
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from fastapi import Response
import logging

logger = logging.getLogger(__name__)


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
        response.headers["Content-Security-Policy"] = "default-src 'self'"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"

        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    """简单的速率限制中间件"""

    def __init__(self, app, max_requests: int = 100, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = {}

    async def dispatch(self, request: Request, call_next) -> Response:
        """检查请求速率"""
        # 获取客户端标识
        client_id = request.client.host if request.client else "unknown"

        # 清理过期记录
        import time
        current_time = time.time()
        self.requests = {
            k: v for k, v in self.requests.items()
            if current_time - v[0] < self.window_seconds
        }

        # 检查请求限制
        if client_id in self.requests:
            requests_list = self.requests[client_id]
            request_count = len(requests_list)

            if request_count >= self.max_requests:
                logger.warning(f"速率限制触发: {client_id}")
                return Response(
                    content="请求过于频繁，请稍后再试",
                    status_code=429,
                    headers={"Retry-After": str(self.window_seconds)}
                )

        # 记录请求
        if client_id not in self.requests:
            self.requests[client_id] = []
        self.requests[client_id].append(current_time)

        return await call_next(request)
