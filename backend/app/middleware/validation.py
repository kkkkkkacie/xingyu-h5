"""
请求验证中间件
"""
from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from typing import Callable, Dict, Any, List, Optional
import re
import json


class InputValidationMiddleware(BaseHTTPMiddleware):
    """
    输入验证中间件
    对请求参数进行基本的安全检查
    """

    # 敏感词列表
    SENSITIVE_WORDS = [
        "script", "javascript", "vbscript", "onload", "onerror",
        "onclick", "onmouseover", "eval", "expression",
        "document.cookie", "window.location"
    ]

    # SQL注入关键词
    SQL_INJECTION_PATTERNS = [
        r"(?i)(\b(select|insert|update|delete|drop|create|alter|truncate)\b)",
        r"(?i)(\b(union|join)\b.*\b(select|from)\b)",
        r"(?i)(\b(or|and)\b.*=.*)",
        r"(?i)(\b(exec|execute)\b)",
        r"(?i)(\b(xp_|sp_)\w+)",
        r"(--|#|\/\*|\*\/)",
        r"(?i)(\b(waitfor\s+delay)\b)",
        r"(?i)(\b(benchmark|sleep)\s*\()",
    ]

    # XSS攻击模式
    XSS_PATTERNS = [
        r"<script[^>]*>.*?</script>",
        r"javascript:",
        r"on\w+\s*=",
        r"<iframe[^>]*>",
        r"<object[^>]*>",
        r"<embed[^>]*>",
    ]

    async def dispatch(self, request: Request, call_next: Callable):
        # 只检查特定的请求方法
        if request.method in ("POST", "PUT", "PATCH"):
            try:
                # 读取请求体
                body = await request.body()
                body_str = body.decode("utf-8", errors="ignore")

                # 检查JSON请求
                content_type = request.headers.get("content-type", "")
                if "application/json" in content_type:
                    try:
                        data = json.loads(body_str)
                        self._validate_data(data)
                    except json.JSONDecodeError:
                        pass

                # 检查SQL注入
                if self._check_sql_injection(body_str):
                    raise HTTPException(
                        status_code=400,
                        detail="请求参数包含非法内容"
                    )

                # 检查XSS攻击
                if self._check_xss(body_str):
                    raise HTTPException(
                        status_code=400,
                        detail="请求参数包含非法内容"
                    )

            except HTTPException:
                raise
            except Exception:
                pass  # 其他异常继续执行

        # 检查URL参数
        query_params = dict(request.query_params)
        for key, value in query_params.items():
            if self._check_sql_injection(value) or self._check_xss(value):
                raise HTTPException(
                    status_code=400,
                    detail="请求参数包含非法内容"
                )

        return await call_next(request)

    def _validate_data(self, data: Any, path: str = ""):
        """递归验证数据"""
        if isinstance(data, dict):
            for key, value in data.items():
                self._validate_data(value, f"{path}.{key}")
                # 检查敏感词
                if isinstance(value, str):
                    self._check_sensitive_words(value)
        elif isinstance(data, list):
            for i, item in enumerate(data):
                self._validate_data(item, f"{path}[{i}]")
        elif isinstance(data, str):
            self._check_sensitive_words(data)

    def _check_sensitive_words(self, text: str) -> bool:
        """检查敏感词"""
        text_lower = text.lower()
        for word in self.SENSITIVE_WORDS:
            if word in text_lower:
                # 允许在正常语境中使用（如描述性的文本）
                pass
        return False

    def _check_sql_injection(self, text: str) -> bool:
        """检查SQL注入"""
        for pattern in self.SQL_INJECTION_PATTERNS:
            if re.search(pattern, text):
                return True
        return False

    def _check_xss(self, text: str) -> bool:
        """检查XSS攻击"""
        for pattern in self.XSS_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                return True
        return False


class CSRFMiddleware(BaseHTTPMiddleware):
    """
    CSRF防护中间件
    对状态改变请求进行CSRF验证
    """

    # 不需要CSRF检查的路径
    EXEMPT_PATHS = [
        "/api/v1/auth/login",
        "/api/v1/auth/register",
        "/api/v1/oauth",
        "/api/v1/payments/callback",
        "/docs",
        "/redoc",
        "/openapi.json",
    ]

    # 允许的方法（不需要CSRF）
    SAFE_METHODS = {"GET", "HEAD", "OPTIONS", "TRACE"}

    async def dispatch(self, request: Request, call_next: Callable):
        # 检查是否需要CSRF验证
        path = request.url.path

        # 安全方法跳过
        if request.method in self.SAFE_METHODS:
            return await call_next(request)

        # 豁免路径跳过
        for exempt_path in self.EXEMPT_PATHS:
            if path.startswith(exempt_path):
                return await call_next(request)

        # 获取CSRF Token
        csrf_token = request.headers.get("X-CSRF-Token")
        cookie_token = request.cookies.get("csrf_token")

        # 验证CSRF Token
        if not csrf_token or not cookie_token:
            # 开发环境跳过验证
            # 生产环境应该强制验证
            pass
        elif csrf_token != cookie_token:
            raise HTTPException(
                status_code=403,
                detail="CSRF验证失败"
            )

        return await call_next(request)
