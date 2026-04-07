"""应用配置模块"""
import os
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
    SITE_URL: str = "https://xingyu.app"

    # 数据库配置
    DATABASE_URL: str = "sqlite:///./xingyu.db"

    # Redis配置
    REDIS_URL: str = "redis://localhost:6379/0"
    CACHE_KEY_PREFIX: str = "xingyu"
    CACHE_TTL: int = 3600  # 默认缓存1小时

    # JWT配置
    SECRET_KEY: str = os.environ.get("SECRET_KEY", "")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7天
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30  # 30天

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
    DEBUG: bool = False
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

    # ========== VIP价格配置（单位：元） ==========
    VIP_MONTHLY_PRICE: float = 18.00
    VIP_MONTHLY_ORIGINAL: float = 25.00
    VIP_MONTHLY_DAYS: int = 30
    VIP_QUARTERLY_PRICE: float = 48.00
    VIP_QUARTERLY_ORIGINAL: float = 75.00
    VIP_QUARTERLY_DAYS: int = 90
    VIP_YEARLY_PRICE: float = 158.00
    VIP_YEARLY_ORIGINAL: float = 300.00
    VIP_YEARLY_DAYS: int = 365

    # ========== 积分商品价格（单位：元） ==========
    POINTS_100_PRICE: float = 6.00
    POINTS_500_PRICE: float = 25.00
    POINTS_1000_PRICE: float = 45.00

    # ========== AI服务配置 ==========
    ZHIPUAI_API_KEY: str = ""  # 智谱AI API密钥
    # 可用模型: glm-5 (旗舰), glm-5.1 (增强), glm-5-turbo (龙虾优化), glm-5v-turbo (多模态)
    #          glm-4-plus, glm-4-flash, glm-4-air, glm-4-flashx-250414
    ZHIPUAI_MODEL: str = "glm-5-turbo"  # 默认使用GLM-5-Turbo (龙虾场景优化)
    ZHIPUAI_MAX_TOKENS: int = 2000  # 最大输出token数
    ZHIPUAI_TEMPERATURE: float = 0.7  # 生成温度

    # ========== 业务常量 ==========
    RATE_LIMIT_MAX_REQUESTS: int = 100
    RATE_LIMIT_WINDOW_SECONDS: int = 60
    ORDER_EXPIRE_MINUTES: int = 30
    AI_DAILY_FREE_LIMIT: int = 3
    AI_VIP_DAILY_LIMIT: int = 999
    DEFAULT_PAGE_SIZE: int = 10
    MAX_PAGE_SIZE: int = 100
    AVATAR_MAX_SIZE_BYTES: int = 5 * 1024 * 1024  # 5MB
    PASSWORD_RESET_TOKEN_TTL: int = 300  # 5分钟

    class Config:
        env_file = ".env"


settings = Settings()
