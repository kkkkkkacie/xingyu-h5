"""
请求验证中间件

职责边界：
- SQL 注入防护由 SQLAlchemy ORM 参数化查询保证，此处不做关键词黑名单
  （黑名单会误杀含 update/and 等普通词的正常内容，且编码后可绕过）
- 字段级格式/长度校验由 Pydantic schema 负责
- 本中间件只拦截高置信度的明显攻击载荷
"""
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from typing import Callable, Any
import re
import json


class InputValidationMiddleware(BaseHTTPMiddleware):
    """
    输入验证中间件

    仅拦截高置信度的 XSS 载荷（script/iframe 标签、javascript: 伪协议），
    拦截时返回 400 JSON 响应。
    """

    # 高置信度 XSS 载荷模式
    XSS_PATTERNS = [
        r"<\s*script[^>]*>",
        r"javascript\s*:",
        r"<\s*iframe[^>]*>",
    ]

    async def dispatch(self, request: Request, call_next: Callable):
        if request.method in ("POST", "PUT", "PATCH"):
            try:
                body = await request.body()
                body_str = body.decode("utf-8", errors="ignore")

                # JSON 请求：递归检查字符串值
                content_type = request.headers.get("content-type", "")
                if "application/json" in content_type:
                    try:
                        data = json.loads(body_str)
                    except json.JSONDecodeError:
                        data = None
                    if data is not None and self._contains_xss_payload(data):
                        return self._reject()

                # 非 JSON 内容按原文检查
                if self._check_xss(body_str):
                    return self._reject()
            except Exception:
                # 校验自身异常不阻塞正常请求
                pass

        # URL 参数检查
        for value in request.query_params.values():
            if self._check_xss(value):
                return self._reject()

        return await call_next(request)

    def _reject(self) -> JSONResponse:
        """返回 400 拒绝响应（中间件内直接返回响应，不能用 HTTPException）"""
        # detail 字段兼容前端按 data.detail 读取错误的惯例
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "message": "请求参数包含非法内容",
                "detail": "请求参数包含非法内容",
            },
        )

    def _contains_xss_payload(self, data: Any) -> bool:
        """递归检查 JSON 数据中的字符串值"""
        if isinstance(data, dict):
            return any(self._contains_xss_payload(v) for v in data.values())
        if isinstance(data, list):
            return any(self._contains_xss_payload(item) for item in data)
        if isinstance(data, str):
            return self._check_xss(data)
        return False

    def _check_xss(self, text: str) -> bool:
        """检查 XSS 攻击载荷"""
        for pattern in self.XSS_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                return True
        return False
