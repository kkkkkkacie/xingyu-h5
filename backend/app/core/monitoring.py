"""
性能监控中间件
支持请求追踪、性能指标收集、慢请求告警
"""
import time
import re
import logging
from collections import defaultdict
from threading import Lock
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from typing import Callable, Dict, List, Optional
from dataclasses import dataclass, field
from datetime import datetime, timezone
import json

logger = logging.getLogger(__name__)


@dataclass
class RequestMetric:
    """请求指标数据类"""
    path: str
    method: str
    status_code: int
    process_time: float
    timestamp: datetime = field(default_factory=datetime.now)
    client_ip: str = ""
    user_id: Optional[int] = None
    error: Optional[str] = None


class MetricsCollector:
    """指标收集器"""

    def __init__(self):
        self._lock = Lock()
        self._request_counts: Dict[str, int] = defaultdict(int)
        self._response_times: Dict[str, List[float]] = defaultdict(list)
        self._error_counts: Dict[str, int] = defaultdict(int)
        self._status_codes: Dict[int, int] = defaultdict(int)
        self._total_requests = 0
        self._slow_requests: List[RequestMetric] = []
        self._max_slow_requests = 100  # 最多保存100条慢请求记录

    def record(self, metric: RequestMetric):
        """记录请求指标"""
        with self._lock:
            # 路径归一化：动态 ID 折叠为占位符，防止每个 ID 生成一个计数键被恶意撑爆内存
            normalized_path = re.sub(r"/[0-9a-fA-F-]{8,}|\d+", ":id", metric.path)
            key = f"{metric.method}:{normalized_path}"

            # 请求数统计
            self._request_counts[key] += 1
            self._total_requests += 1

            # 响应时间记录（保留最近100条）
            self._response_times[key].append(metric.process_time)
            if len(self._response_times[key]) > 100:
                self._response_times[key] = self._response_times[key][-100:]

            # 状态码统计
            self._status_codes[metric.status_code] += 1

            # 错误统计
            if metric.status_code >= 400:
                self._error_counts[key] += 1

            # 慢请求记录
            if metric.process_time > 1.0:
                self._slow_requests.append(metric)
                if len(self._slow_requests) > self._max_slow_requests:
                    self._slow_requests = self._slow_requests[-self._max_slow_requests:]

    def get_stats(self) -> dict:
        """获取统计信息"""
        with self._lock:
            stats = {
                "total_requests": self._total_requests,
                "request_counts": dict(self._request_counts),
                "error_counts": dict(self._error_counts),
                "status_codes": dict(self._status_codes),
                "avg_response_times": {},
                "slow_request_count": len(self._slow_requests),
            }

            # 计算平均响应时间
            for key, times in self._response_times.items():
                if times:
                    stats["avg_response_times"][key] = sum(times) / len(times)

            return stats

    def get_slow_requests(self, limit: int = 20) -> List[dict]:
        """获取慢请求列表"""
        with self._lock:
            return [
                {
                    "path": m.path,
                    "method": m.method,
                    "process_time": m.process_time,
                    "timestamp": m.timestamp.isoformat(),
                    "client_ip": m.client_ip,
                    "status_code": m.status_code,
                }
                for m in self._slow_requests[-limit:]
            ]

    def reset(self):
        """重置统计"""
        with self._lock:
            self._request_counts.clear()
            self._response_times.clear()
            self._error_counts.clear()
            self._status_codes.clear()
            self._total_requests = 0
            self._slow_requests.clear()


# 全局指标收集器
metrics = MetricsCollector()


class PerformanceMonitorMiddleware(BaseHTTPMiddleware):
    """性能监控中间件"""

    # 不记录的路径
    SKIP_PATHS = {"/health", "/metrics", "/favicon.ico", "/openapi.json", "/docs", "/redoc"}

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """处理请求并记录性能指标"""
        # 跳过健康检查等路径
        if request.url.path in self.SKIP_PATHS:
            return await call_next(request)

        start_time = time.time()
        error = None

        try:
            response = await call_next(request)
        except Exception as e:
            error = str(e)
            raise
        finally:
            process_time = time.time() - start_time

            # 记录指标
            metric = RequestMetric(
                path=request.url.path,
                method=request.method,
                status_code=response.status_code if 'response' in dir() else 500,
                process_time=process_time,
                client_ip=request.client.host if request.client else "unknown",
                user_id=getattr(request.state, 'user_id', None),
                error=error,
            )
            metrics.record(metric)

        # 添加响应头
        response.headers["X-Process-Time"] = f"{process_time:.3f}"
        response.headers["X-Response-Time"] = f"{process_time * 1000:.0f}ms"

        # 记录慢请求
        if process_time > 1.0:
            logger.warning(
                f"慢请求: {request.method} {request.url.path} "
                f"耗时 {process_time:.2f}秒 "
                f"客户端 {request.client.host if request.client else 'unknown'}"
            )

        return response


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """请求日志中间件"""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """记录请求详情"""
        request_id = request.headers.get("X-Request-ID", f"req_{int(time.time() * 1000)}")
        request.state.request_id = request_id

        # 记录请求开始
        logger.info(
            f"请求开始 [{request_id}] "
            f"{request.client.host if request.client else 'unknown'} "
            f"{request.method} {request.url.path}"
        )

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


class HealthCheck:
    """健康检查"""

    @staticmethod
    def check() -> dict:
        """执行健康检查"""
        from app.core.database import db_health
        from app.core.cache import cache_manager

        results = {
            "status": "healthy",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "components": {}
        }

        # 检查数据库
        try:
            db_ok = db_health.check_connection()
            results["components"]["database"] = {
                "status": "healthy" if db_ok else "unhealthy",
                "type": "sqlite" if "sqlite" in str(type(db_health)) else "mysql"
            }
            if not db_ok:
                results["status"] = "degraded"
        except Exception as e:
            results["components"]["database"] = {"status": "error", "message": str(e)}
            results["status"] = "unhealthy"

        # 检查缓存
        results["components"]["cache"] = {
            "status": "healthy" if cache_manager.enabled else "degraded",
            "type": "redis" if cache_manager.enabled else "local"
        }

        return results


# 健康检查实例
health_check = HealthCheck()
