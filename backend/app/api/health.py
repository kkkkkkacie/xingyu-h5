"""
健康检查和监控API
"""
from fastapi import APIRouter, Response
from typing import Dict, Any

from app.core.monitoring import health_check, metrics
from app.core.database import db_health

router = APIRouter(prefix="", tags=["监控"])


@router.get("/health")
async def get_health():
    """
    健康检查端点
    用于负载均衡和容器编排健康检查
    """
    result = health_check.check()

    if result["status"] == "unhealthy":
        return Response(
            content=__import__('json').dumps(result, ensure_ascii=False),
            status_code=503,
            media_type="application/json"
        )

    return result


@router.get("/health/ready")
async def get_ready():
    """
    就绪检查端点
    用于检查服务是否准备好接收请求
    """
    result = health_check.check()

    if result["status"] == "healthy":
        return {"status": "ready"}
    else:
        return Response(
            content=__import__('json').dumps({"status": "not_ready", "details": result}),
            status_code=503,
            media_type="application/json"
        )


@router.get("/health/live")
async def get_live():
    """
    存活检查端点
    用于检查服务是否存活
    """
    return {"status": "alive"}


@router.get("/metrics")
async def get_metrics():
    """
    获取性能指标
    用于监控和分析
    """
    stats = metrics.get_stats()
    return stats


@router.get("/metrics/slow-requests")
async def get_slow_requests(limit: int = 20):
    """
    获取慢请求列表
    """
    slow_requests = metrics.get_slow_requests(limit)
    return {
        "count": len(slow_requests),
        "requests": slow_requests
    }


@router.get("/metrics/database")
async def get_database_status():
    """
    获取数据库状态
    """
    return {
        "connection": db_health.check_connection(),
        "pool": db_health.get_pool_status()
    }


@router.post("/metrics/reset")
async def reset_metrics():
    """
    重置性能指标
    """
    metrics.reset()
    return {"status": "ok", "message": "指标已重置"}
