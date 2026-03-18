"""应用配置模块"""
from pydantic_settings import BaseSettings
import socket


def get_local_ip() -> str:
    """获取本地局域网IP地址"""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except:
        return "localhost"


class Settings(BaseSettings):
    # API配置
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "星语App API"
    VERSION: str = "1.0.0"

    # 数据库配置
    DATABASE_URL: str = "sqlite:///./xingyu.db"

    # Redis配置
    REDIS_URL: str = "redis://localhost:6379/0"
    CACHE_KEY_PREFIX: str = "xingyu"
    CACHE_TTL: int = 3600  # 默认缓存1小时

    # JWT配置
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7天

    # 获取本地IP用于CORS配置
    LOCAL_IP: str = get_local_ip()

    # CORS配置 (开发环境)
    BACKEND_CORS_ORIGINS: list = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
        f"http://{LOCAL_IP}:5173",  # 支持手机访问
        f"http://{LOCAL_IP}:5174",
        f"http://{LOCAL_IP}:5175",
    ]

    # 应用配置
    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "info"

    class Config:
        env_file = ".env"


settings = Settings()
