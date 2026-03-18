from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.core.errors import setup_error_handlers
from app.core.cache import cache_manager
from app.core.logging import setup_logging
from app.core.monitoring import PerformanceMonitorMiddleware, RequestLoggingMiddleware
from app.core.security import SecurityHeadersMiddleware, RateLimitMiddleware
from app.api import auth, astrolabe, daily, explanation, ai, marriage, weekly, share, checkin, level, tarot, zodiac, chinese_zodiac, blood_type
from app.api import settings as user_settings

# 初始化日志系统
setup_logging()

# 创建数据库表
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
app.add_middleware(RateLimitMiddleware, max_requests=100, window_seconds=60)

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
    cache_manager.init_redis()
    print("✅ 星语App API 已启动")

# 注册路由
app.include_router(
    auth.router,
    prefix=f"{settings.API_V1_STR}/auth",
    tags=["认证"]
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

@app.get("/")
def read_root():
    return {
        "message": "欢迎使用星语App API",
        "version": settings.VERSION,
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
