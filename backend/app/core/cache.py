"""Redis缓存模块"""
import json
import hashlib
from typing import Optional, Any
from functools import wraps
import redis

from app.core.config import settings


class CacheManager:
    """缓存管理器"""

    def __init__(self):
        self.redis_client: Optional[redis.Redis] = None
        self.enabled = False

    def init_redis(self):
        """初始化Redis连接"""
        try:
            self.redis_client = redis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True
            )
            # 测试连接
            self.redis_client.ping()
            self.enabled = True
            print("✅ Redis缓存已启用")
        except Exception as e:
            print(f"⚠️ Redis连接失败，缓存已禁用: {e}")
            self.enabled = False

    def get(self, key: str) -> Optional[Any]:
        """获取缓存"""
        if not self.enabled:
            return None

        try:
            value = self.redis_client.get(key)
            if value:
                return json.loads(value)
        except Exception as e:
            print(f"缓存读取失败: {e}")
        return None

    def set(self, key: str, value: Any, ttl: int = 3600):
        """设置缓存"""
        if not self.enabled:
            return

        try:
            self.redis_client.setex(
                key,
                ttl,
                json.dumps(value, ensure_ascii=False)
            )
        except Exception as e:
            print(f"缓存写入失败: {e}")

    def delete(self, key: str):
        """删除缓存"""
        if not self.enabled:
            return

        try:
            self.redis_client.delete(key)
        except Exception as e:
            print(f"缓存删除失败: {e}")

    def clear_pattern(self, pattern: str):
        """清除匹配模式的所有缓存"""
        if not self.enabled:
            return

        try:
            keys = self.redis_client.keys(pattern)
            if keys:
                self.redis_client.delete(*keys)
        except Exception as e:
            print(f"缓存清理失败: {e}")

    def generate_key(self, prefix: str, *args, **kwargs) -> str:
        """生成缓存键"""
        # 将参数序列化为字符串
        params = f"{args}:{sorted(kwargs.items())}"
        params_hash = hashlib.md5(params.encode()).hexdigest()[:8]
        return f"{settings.CACHE_KEY_PREFIX}:{prefix}:{params_hash}"


# 全局缓存管理器实例
cache_manager = CacheManager()


def cached(prefix: str, ttl: int = 3600):
    """缓存装饰器"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # 生成缓存键
            cache_key = cache_manager.generate_key(prefix, *args, **kwargs)

            # 尝试从缓存获取
            cached_value = cache_manager.get(cache_key)
            if cached_value is not None:
                return cached_value

            # 执行原函数
            result = await func(*args, **kwargs)

            # 存入缓存
            cache_manager.set(cache_key, result, ttl)

            return result
        return wrapper
    return decorator
