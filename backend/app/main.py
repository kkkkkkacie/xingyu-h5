from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.core.errors import setup_error_handlers
from app.core.cache import cache
from app.core.logging import setup_logging
from app.core.monitoring import PerformanceMonitorMiddleware, RequestLoggingMiddleware
from app.core.security import SecurityHeadersMiddleware, RateLimitMiddleware
from app.middleware.validation import InputValidationMiddleware
from app.api import auth, astrolabe, daily, explanation, ai, marriage, weekly, share, checkin, level, tarot, zodiac, chinese_zodiac, blood_type, health, user
from app.api import settings as user_settings
import sys

# 导入新增的API模块
try:
    from app.api import payments, oauth, password, vip
    HAS_NEW_MODULES = True
except ImportError:
    HAS_NEW_MODULES = False

# 初始化日志系统
setup_logging()

# 生产环境安全检查
if settings.ENVIRONMENT == "production" and not settings.SECRET_KEY:
    print("❌ 错误: 生产环境必须设置 SECRET_KEY 环境变量")
    sys.exit(1)
if not settings.SECRET_KEY:
    print("⚠️  警告: SECRET_KEY 未设置，仅限开发环境使用")

# 数据库表通过 Alembic 迁移管理
# 开发环境首次启动时自动创建（生产环境应使用 alembic upgrade head）
if settings.ENVIRONMENT == "development":
    Base.metadata.create_all(bind=engine)

# 创建FastAPI应用
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="星语App - 命理测算平台API",
    docs_url="/docs",
    redoc_url="/redoc"
)

# 设置错误处理器
setup_error_handlers(app)

# 添加安全中间件（最外层）
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RateLimitMiddleware, max_requests=settings.RATE_LIMIT_MAX_REQUESTS, window_seconds=settings.RATE_LIMIT_WINDOW_SECONDS)

# 添加输入验证中间件
app.add_middleware(InputValidationMiddleware)

# 添加监控中间件
app.add_middleware(PerformanceMonitorMiddleware)
app.add_middleware(RequestLoggingMiddleware)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 初始化Redis缓存
@app.on_event("startup")
async def startup_event():
    """应用启动时初始化"""
    cache.init_redis()
    print("✅ 星语App API 已启动")

# 注册路由
app.include_router(
    auth.router,
    prefix=f"{settings.API_V1_STR}/auth",
    tags=["认证"]
)

app.include_router(
    user.router,
    prefix=f"{settings.API_V1_STR}/user",
    tags=["用户"]
)

app.include_router(
    astrolabe.router,
    prefix=f"{settings.API_V1_STR}/astrolabe",
    tags=["命盘"]
)

app.include_router(
    daily.router,
    prefix=f"{settings.API_V1_STR}",
    tags=["每日运势"]
)

app.include_router(
    explanation.router,
    prefix=f"{settings.API_V1_STR}/explanation",
    tags=["命盘解释"]
)

app.include_router(
    ai.router,
    prefix=f"{settings.API_V1_STR}/ai",
    tags=["AI解读"]
)

app.include_router(
    marriage.router,
    prefix=f"{settings.API_V1_STR}/marriage",
    tags=["八字合婚"]
)

app.include_router(
    weekly.router,
    prefix=f"{settings.API_V1_STR}/weekly",
    tags=["每周一测"]
)

app.include_router(
    share.router,
    prefix=f"{settings.API_V1_STR}/share",
    tags=["分享卡片"]
)

app.include_router(
    checkin.router,
    prefix=f"{settings.API_V1_STR}/checkin",
    tags=["每日签到"]
)

app.include_router(
    user_settings.router,
    prefix=f"{settings.API_V1_STR}/settings",
    tags=["用户设置"]
)

app.include_router(
    level.router,
    prefix=f"{settings.API_V1_STR}/level",
    tags=["用户等级"]
)

app.include_router(
    tarot.router,
    tags=["塔罗占卜"]
)

app.include_router(
    zodiac.router,
    tags=["星座运势"]
)

app.include_router(
    chinese_zodiac.router,
    tags=["生肖运势"]
)

app.include_router(
    blood_type.router,
    tags=["血型运势"]
)

# 注册新增的路由（如果模块存在）
if HAS_NEW_MODULES:
    app.include_router(
        payments.router,
        prefix=f"{settings.API_V1_STR}/payments",
        tags=["支付"]
    )

    app.include_router(
        oauth.router,
        prefix=f"{settings.API_V1_STR}/oauth",
        tags=["第三方登录"]
    )

    app.include_router(
        password.router,
        prefix=f"{settings.API_V1_STR}",
        tags=["密码管理"]
    )

    app.include_router(
        vip.router,
        prefix=f"{settings.API_V1_STR}",
        tags=["VIP会员"]
    )

# 注册健康检查路由（无需API前缀）
app.include_router(health.router)


@app.get("/")
def read_root():
    return {
        "message": "欢迎使用星语App API",
        "version": settings.VERSION,
        "docs": "/docs"
    }
