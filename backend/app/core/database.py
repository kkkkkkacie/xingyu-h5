"""
数据库配置模块
支持连接池、连接健康检查、会话管理
"""
from sqlalchemy import create_engine, event, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import QueuePool, StaticPool
from contextlib import contextmanager
import logging
import time

from app.core.config import settings

logger = logging.getLogger(__name__)

# 数据库引擎配置
engine_kwargs = {
    "echo": settings.DEBUG,  # 开发环境打印SQL
    "pool_pre_ping": True,   # 连接健康检查
}

# 根据数据库类型配置连接池
if "sqlite" in settings.DATABASE_URL:
    # SQLite配置（开发/测试）
    engine_kwargs.update({
        "connect_args": {"check_same_thread": False},
        "poolclass": StaticPool,  # SQLite使用静态连接池
    })
else:
    # MySQL/PostgreSQL配置（生产）
    engine_kwargs.update({
        "pool_size": 10,           # 连接池大小
        "max_overflow": 20,        # 最大溢出连接
        "pool_timeout": 30,        # 获取连接超时（秒）
        "pool_recycle": 3600,      # 连接回收时间（秒）
        "poolclass": QueuePool,
    })

# 创建数据库引擎
engine = create_engine(settings.DATABASE_URL, **engine_kwargs)


# 添加慢查询日志
@event.listens_for(engine, "before_cursor_execute")
def before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
    context._query_start_time = time.time()
    logger.debug(f"SQL开始执行: {statement[:100]}...")


@event.listens_for(engine, "after_cursor_execute")
def after_cursor_execute(conn, cursor, statement, parameters, context, executemany):
    total_time = time.time() - context._query_start_time
    if total_time > 1.0:  # 慢查询阈值1秒
        logger.warning(f"慢查询({total_time:.2f}s): {statement[:200]}...")


# 创建会话工厂
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    expire_on_commit=False  # 提交后不过期，提高性能
)

# 创建模型基类
Base = declarative_base()


# 依赖注入：获取数据库会话
def get_db():
    """FastAPI依赖注入：获取数据库会话"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@contextmanager
def get_db_context():
    """上下文管理器：用于非FastAPI场景"""
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


class DatabaseHealthCheck:
    """数据库健康检查"""

    @staticmethod
    def check_connection() -> bool:
        """检查数据库连接"""
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            return True
        except Exception as e:
            logger.error(f"数据库连接检查失败: {e}")
            return False

    @staticmethod
    def get_pool_status() -> dict:
        """获取连接池状态"""
        pool = engine.pool
        if hasattr(pool, 'size'):
            return {
                "pool_size": pool.size(),
                "checked_out": pool.checkedout(),
                "overflow": pool.overflow(),
                "checked_in": pool.checkedin(),
            }
        return {"status": "static_pool"}


# 数据库健康检查实例
db_health = DatabaseHealthCheck()
