"""
API限流配置
基于Redis的分布式限流
"""
from typing import Dict, Optional, Tuple
from datetime import datetime
import time
import hashlib

try:
    import redis
    HAS_REDIS = True
except ImportError:
    HAS_REDIS = False

from app.core.config import settings
from app.core.cache import cache


class RateLimiter:
    """
    API限流器
    支持滑动窗口和令牌桶算法
    """

    def __init__(self):
        self.prefix = f"{settings.CACHE_KEY_PREFIX}:rate_limit"
        self._local_cache: Dict[str, list] = {}  # 本地缓存（无Redis时使用）

    def is_allowed(
        self,
        key: str,
        max_requests: int,
        window_seconds: int,
        identifier: Optional[str] = None
    ) -> Tuple[bool, Dict[str, int]]:
        """
        检查请求是否允许（滑动窗口算法）

        Args:
            key: 限流键（如IP、用户ID等）
            max_requests: 时间窗口内最大请求数
            window_seconds: 时间窗口（秒）
            identifier: 可选标识符

        Returns:
            (是否允许, 限流信息)
        """
        cache_key = f"{self.prefix}:{key}"
        if identifier:
            cache_key += f":{identifier}"

        current_time = time.time()
        window_start = current_time - window_seconds

        if HAS_REDIS and cache._redis:
            return self._check_redis(cache_key, max_requests, window_seconds, current_time)
        else:
            return self._check_local(cache_key, max_requests, window_start, current_time)

    def _check_redis(
        self,
        key: str,
        max_requests: int,
        window_seconds: int,
        current_time: float
    ) -> Tuple[bool, Dict[str, int]]:
        """Redis限流检查"""
        try:
            redis_client = cache._redis
            pipe = redis_client.pipeline()

            # 使用Sorted Set实现滑动窗口
            member = f"{current_time}:{hashlib.md5(str(current_time).encode()).hexdigest()[:8]}"

            # 添加当前请求
            pipe.zadd(key, {member: current_time})

            # 移除过期的请求
            pipe.zremrangebyscore(key, 0, current_time - window_seconds)

            # 获取当前窗口内的请求数
            pipe.zcard(key)

            # 设置过期时间
            pipe.expire(key, window_seconds + 1)

            results = pipe.execute()
            request_count = results[2]

            remaining = max(0, max_requests - request_count)
            reset_time = int(current_time + window_seconds)

            return request_count <= max_requests, {
                "limit": max_requests,
                "remaining": remaining,
                "reset": reset_time,
            }
        except Exception:
            # Redis错误时放行
            return True, {"limit": max_requests, "remaining": max_requests, "reset": 0}

    def _check_local(
        self,
        key: str,
        max_requests: int,
        window_start: float,
        current_time: float
    ) -> Tuple[bool, Dict[str, int]]:
        """本地限流检查"""
        if key not in self._local_cache:
            self._local_cache[key] = []

        # 清理过期请求
        self._local_cache[key] = [
            ts for ts in self._local_cache[key] if ts > window_start
        ]

        request_count = len(self._local_cache[key])
        allowed = request_count < max_requests

        if allowed:
            self._local_cache[key].append(current_time)

        remaining = max(0, max_requests - request_count - 1)

        return allowed, {
            "limit": max_requests,
            "remaining": remaining,
            "reset": int(current_time + 60),
        }


# 限流规则配置
RATE_LIMIT_RULES = {
    # 认证接口 - 严格限流
    "/api/v1/auth/login": {"max_requests": 5, "window_seconds": 60},
    "/api/v1/auth/register": {"max_requests": 3, "window_seconds": 3600},
    "/api/v1/oauth": {"max_requests": 10, "window_seconds": 60},

    # 支付接口 - 中等限流
    "/api/v1/payments/create": {"max_requests": 10, "window_seconds": 60},
    "/api/v1/payments/callback": {"max_requests": 100, "window_seconds": 60},

    # 密码重置 - 严格限流
    "/api/v1/password/send-code": {"max_requests": 3, "window_seconds": 300},

    # 默认规则
    "default": {"max_requests": 100, "window_seconds": 60},
}


def get_rate_limit_rule(path: str) -> Dict[str, int]:
    """
    获取路径对应的限流规则

    Args:
        path: 请求路径

    Returns:
        限流规则
    """
    for pattern, rule in RATE_LIMIT_RULES.items():
        if path.startswith(pattern):
            return rule
    return RATE_LIMIT_RULES["default"]


# 单例
rate_limiter = RateLimiter()
