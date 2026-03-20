"""
Redis缓存模块
支持Redis主缓存 + 本地内存缓存降级
"""
import json
import hashlib
import time
from typing import Optional, Any, Dict, List
from functools import wraps
import logging

try:
    import redis
    HAS_REDIS = True
except ImportError:
    HAS_REDIS = False

from app.core.config import settings

logger = logging.getLogger(__name__)


class LocalCache:
    """本地内存缓存（Redis不可用时的降级方案）"""

    def __init__(self, max_size: int = 1000):
        self._cache: Dict[str, tuple] = {}  # {key: (value, expire_time)}
        self._max_size = max_size

    def get(self, key: str) -> Optional[Any]:
        """获取缓存"""
        if key not in self._cache:
            return None
        value, expire_time = self._cache[key]
        if expire_time and time.time() > expire_time:
            del self._cache[key]
            return None
        return value

    def set(self, key: str, value: Any, ttl: int = 3600):
        """设置缓存"""
        # LRU淘汰
        if len(self._cache) >= self._max_size:
            self._evict_oldest()
        expire_time = time.time() + ttl if ttl else None
        self._cache[key] = (value, expire_time)

    def delete(self, key: str):
        """删除缓存"""
        self._cache.pop(key, None)

    def clear_pattern(self, pattern: str):
        """清除匹配的缓存（简化实现）"""
        # 本地缓存不支持模式匹配，清除所有
        self._cache.clear()

    def _evict_oldest(self):
        """淘汰最旧的缓存"""
        if self._cache:
            self._cache.pop(next(iter(self._cache)))


class CacheManager:
    """缓存管理器 - 支持Redis + 本地缓存降级"""

    def __init__(self):
        self._redis: Optional[redis.Redis] = None
        self._local_cache = LocalCache()
        self.enabled = False
        self._use_local = True  # 默认使用本地缓存

    def init_redis(self):
        """初始化Redis连接"""
        if not HAS_REDIS:
            logger.warning("Redis库未安装，使用本地缓存")
            self._use_local = True
            return

        try:
            self._redis = redis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True,
                socket_connect_timeout=5,
                socket_timeout=5,
            )
            # 测试连接
            self._redis.ping()
            self.enabled = True
            self._use_local = False
            logger.info("✅ Redis缓存已启用")
        except Exception as e:
            logger.warning(f"⚠️ Redis连接失败，使用本地缓存: {e}")
            self._use_local = True

    @property
    def redis(self) -> Optional[redis.Redis]:
        """获取Redis客户端（兼容旧代码）"""
        return self._redis

    def get(self, key: str) -> Optional[Any]:
        """获取缓存"""
        try:
            if self._use_local:
                return self._local_cache.get(key)

            value = self._redis.get(key)
            if value:
                return json.loads(value)
        except Exception as e:
            logger.debug(f"缓存读取失败，尝试本地缓存: {e}")
            return self._local_cache.get(key)
        return None

    def set(self, key: str, value: Any, ttl: int = 3600):
        """设置缓存"""
        # 同时写入本地缓存作为降级
        self._local_cache.set(key, value, ttl)

        if self._use_local:
            return

        try:
            self._redis.setex(
                key,
                ttl,
                json.dumps(value, ensure_ascii=False)
            )
        except Exception as e:
            logger.debug(f"Redis写入失败: {e}")

    def delete(self, key: str):
        """删除缓存"""
        self._local_cache.delete(key)
        if not self._use_local and self._redis:
            try:
                self._redis.delete(key)
            except Exception as e:
                logger.debug(f"Redis删除失败: {e}")

    def clear_pattern(self, pattern: str):
        """清除匹配模式的所有缓存"""
        self._local_cache.clear_pattern(pattern)
        if not self._use_local and self._redis:
            try:
                keys = self._redis.keys(pattern)
                if keys:
                    self._redis.delete(*keys)
            except Exception as e:
                logger.debug(f"Redis清理失败: {e}")

    def generate_key(self, prefix: str, *args, **kwargs) -> str:
        """生成缓存键"""
        params = f"{args}:{sorted(kwargs.items())}"
        params_hash = hashlib.md5(params.encode()).hexdigest()[:8]
        return f"{settings.CACHE_KEY_PREFIX}:{prefix}:{params_hash}"

    def incr(self, key: str, amount: int = 1) -> int:
        """计数器增加"""
        if self._use_local:
            value = self._local_cache.get(key) or 0
            new_value = value + amount
            self._local_cache.set(key, new_value, 86400)
            return new_value

        try:
            return self._redis.incrby(key, amount)
        except Exception:
            value = self._local_cache.get(key) or 0
            new_value = value + amount
            self._local_cache.set(key, new_value, 86400)
            return new_value

    def expire(self, key: str, ttl: int):
        """设置过期时间"""
        if not self._use_local and self._redis:
            try:
                self._redis.expire(key, ttl)
            except Exception:
                pass

    def ttl(self, key: str) -> int:
        """获取剩余过期时间"""
        if self._use_local:
            return -1
        try:
            return self._redis.ttl(key)
        except Exception:
            return -1


# 全局缓存管理器实例
cache = CacheManager()
cache_manager = cache  # 兼容旧代码


def cached(prefix: str, ttl: int = 3600):
    """缓存装饰器"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = cache_manager.generate_key(prefix, *args, **kwargs)
            cached_value = cache_manager.get(cache_key)
            if cached_value is not None:
                return cached_value
            result = await func(*args, **kwargs)
            cache_manager.set(cache_key, result, ttl)
            return result
        return wrapper
    return decorator


class CacheKeys:
    """缓存键常量"""
    USER_PREFIX = "user"
    VIP_PREFIX = "vip"
    FORTUNE_PREFIX = "fortune"
    DAILY_PREFIX = "daily"
    RATE_LIMIT_PREFIX = "rate_limit"

    @staticmethod
    def user_info(user_id: int) -> str:
        return f"{settings.CACHE_KEY_PREFIX}:user:info:{user_id}"

    @staticmethod
    def user_vip(user_id: int) -> str:
        return f"{settings.CACHE_KEY_PREFIX}:user:vip:{user_id}"

    @staticmethod
    def daily_fortune(zodiac: str, date: str) -> str:
        return f"{settings.CACHE_KEY_PREFIX}:daily:{zodiac}:{date}"

    @staticmethod
    def rate_limit(key: str) -> str:
        return f"{settings.CACHE_KEY_PREFIX}:rate_limit:{key}"
