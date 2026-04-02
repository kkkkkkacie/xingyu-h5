"""应用配置模块"""
import os
from pydantic_settings import BaseSettings
from typing import Optional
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
    SITE_URL: str = "https://xingyu.app"

    # 数据库配置
    DATABASE_URL: str = "sqlite:///./xingyu.db"

    # Redis配置
    REDIS_URL: str = "redis://localhost:6379/0"
    CACHE_KEY_PREFIX: str = "xingyu"
    CACHE_TTL: int = 3600  # 默认缓存1小时

    # JWT配置
    SECRET_KEY: str = os.environ.get("SECRET_KEY", "dev-only-insecure-key-change-in-production")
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

    # ========== 微信支付配置 ==========
    WECHAT_APP_ID: str = ""
    WECHAT_MCH_ID: str = ""
    WECHAT_PAY_KEY: str = ""
    WECHAT_PAY_NOTIFY_URL: str = "https://api.xingyu.app/api/v1/payments/callback/wechat"
    WECHAT_REFUND_NOTIFY_URL: str = "https://api.xingyu.app/api/v1/payments/callback/wechat/refund"
    WECHAT_CERT_PATH: str = ""
    WECHAT_KEY_PATH: str = ""

    # ========== 支付宝配置 ==========
    ALIPAY_APP_ID: str = ""
    ALIPAY_PRIVATE_KEY: str = ""
    ALIPAY_PUBLIC_KEY: str = ""
    ALIPAY_NOTIFY_URL: str = "https://api.xingyu.app/api/v1/payments/callback/alipay"
    ALIPAY_RETURN_URL: str = "https://xingyu.app/payment/result"

    # ========== 微信登录配置 ==========
    WECHAT_OAUTH_APP_ID: str = ""  # 公众号/开放平台AppID
    WECHAT_OAUTH_APP_SECRET: str = ""
    WECHAT_MINI_APP_ID: str = ""  # 小程序AppID
    WECHAT_MINI_APP_SECRET: str = ""

    # 为了兼容，设置别名
    @property
    def WECHAT_APP_ID(self) -> str:
        return self.WECHAT_OAUTH_APP_ID

    @property
    def WECHAT_APP_SECRET(self) -> str:
        return self.WECHAT_OAUTH_APP_SECRET

    # ========== 邮件服务配置 ==========
    SMTP_HOST: str = "smtp.exmail.qq.com"
    SMTP_PORT: int = 465
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = "noreply@xingyu.app"
    SMTP_FROM_NAME: str = "星语H5"

    # ========== 短信服务配置 ==========
    SMS_ACCESS_KEY: str = ""
    SMS_SECRET_KEY: str = ""
    SMS_SIGN_NAME: str = "星语H5"
    SMS_TEMPLATE_CODE: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
