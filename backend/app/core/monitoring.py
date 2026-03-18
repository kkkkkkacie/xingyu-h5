"""性能监控中间件"""
import time
import logging
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from typing import Callable

logger = logging.getLogger(__name__)


class PerformanceMonitorMiddleware(BaseHTTPMiddleware):
    """性能监控中间件"""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """处理请求并记录性能指标"""

        # 记录开始时间
        start_time = time.time()

        # 处理请求
        response = await call_next(request)

        # 计算处理时间
        process_time = time.time() - start_time

        # 添加响应头
        response.headers["X-Process-Time"] = str(process_time)

        # 记录慢请求（超过1秒）
        if process_time > 1.0:
            logger.warning(
                f"慢请求: {request.method} {request.url.path} "
                f"耗时 {process_time:.2f}秒"
            )

        # 记录请求日志
        logger.info(
            f"{request.method} {request.url.path} "
            f"状态码={response.status_code} "
            f"耗时={process_time:.3f}秒"
        )

        return response


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """请求日志中间件"""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """记录请求详情"""

        # 生成请求ID
        request_id = request.headers.get("X-Request-ID", f"req_{int(time.time() * 1000)}")
        request.state.request_id = request_id

        # 记录请求信息
        logger.info(
            f"请求开始 [{request_id}] "
            f"{request.client.host if request.client else 'unknown'} "
            f"{request.method} {request.url.path}"
        )

        # 处理请求
        try:
            response = await call_next(request)
            response.headers["X-Request-ID"] = request_id
            return response
        except Exception as e:
            logger.error(
                f"请求失败 [{request_id}] "
                f"{request.method} {request.url.path} "
                f"错误: {str(e)}"
            )
            raise
