"""后端测试公共夹具

使用内存 SQLite + dependency_overrides 提供隔离的 TestClient 环境，
不依赖外部 Redis/MySQL，可在 CI 直接运行。
"""
import os
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# 测试环境变量：必须在导入 app 之前设置（Settings 在模块加载时实例化）
os.environ.setdefault("ENVIRONMENT", "development")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-0123456789")
os.environ.setdefault("DATABASE_URL", "sqlite://")

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool


@pytest.fixture()
def db_engine():
    """每个测试独立的内存 SQLite 引擎"""
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    from app.core.database import Base
    import app.models  # noqa: F401 确保全部模型注册
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture()
def db_session(db_engine):
    """独立数据库会话"""
    SessionLocal = sessionmaker(bind=db_engine, autocommit=False, autoflush=False)
    session = SessionLocal()
    yield session
    session.close()


@pytest.fixture()
def client(db_session):
    """TestClient，get_db 依赖替换为测试会话（不触发 startup，不连 Redis）"""
    from fastapi.testclient import TestClient
    from app.main import app
    from app.core.database import get_db

    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    test_client = TestClient(app)
    yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def user_factory(db_session):
    """创建测试用户"""
    from app.models.user import User
    from app.core.security import get_password_hash

    counter = {"n": 0}

    def make(username=None, email=None, password="password123", **kwargs):
        counter["n"] += 1
        username = username or f"tester{counter['n']}"
        email = email or f"{username}@example.com"
        user = User(
            username=username,
            email=email,
            hashed_password=get_password_hash(password),
            is_active=True,
            **kwargs,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
        return user

    return make


@pytest.fixture()
def auth_headers():
    """根据用户生成 Bearer 认证头"""
    from app.core.security import create_access_token

    def make(user):
        token = create_access_token(data={"sub": str(user.id)})
        return {"Authorization": f"Bearer {token}"}

    return make
