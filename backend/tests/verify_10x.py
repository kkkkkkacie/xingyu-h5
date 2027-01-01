"""后端关键路径 ×10 迭代验证（独立脚本，非 pytest 收集）

用法: cd backend && .venv/bin/python tests/verify_10x.py
每项关键功能连续执行 10 次随机用例并断言不变量。
"""
import os
import sys
import uuid
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))
os.environ.setdefault("ENVIRONMENT", "development")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-0123456789")
os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ["RATE_LIMIT_MAX_REQUESTS"] = "100000"  # 验证脚本：放宽全局兜底限流，专用规则每轮手动清计数

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

RUNS = int(os.environ.get("VERIFY_RUNS", "10"))
results = []


def report(name, cases):
    passed = sum(1 for ok, _ in cases if ok)
    results.append((name, passed, len(cases), cases))
    print(f"{'✓' if passed == len(cases) else '✗'} {name}  {passed}/{len(cases)}")
    for ok, detail in cases:
        if not ok:
            print(f"    ✗ {detail}")


def make_env():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    from app.core.database import Base
    import app.models  # noqa
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, autocommit=False, autoflush=False)
    session = Session()

    from fastapi.testclient import TestClient
    from app.main import app
    from app.core.database import get_db

    def override():
        yield session

    app.dependency_overrides[get_db] = override
    client = TestClient(app)
    return client, session, app


def main():
    client, db, app = make_env()

    # ---------- 1. 认证全链路（注册→登录→刷新→受保护接口） ×10 ----------
    from app.middleware.rate_limit import rate_limiter
    cases = []
    for i in range(RUNS):
        rate_limiter._local_cache.clear()  # 清专用限流计数（避免 3次/时 的注册限流拦截测试迭代）
        u = f"user_{uuid.uuid4().hex[:8]}"
        reg = client.post("/api/v1/auth/register", json={
            "username": u, "email": f"{u}@example.com", "password": "password123"})
        login = client.post("/api/v1/auth/login", data={"username": u, "password": "password123"})
        tok = login.json().get("access_token")
        refresh_tok = login.json().get("refresh_token")
        me = client.get("/api/v1/user/profile", headers={"Authorization": f"Bearer {tok}"})
        ref = client.post("/api/v1/auth/refresh", headers={"Authorization": f"Bearer {refresh_tok}"})
        ok = (reg.status_code == 200 and login.status_code == 200 and tok and me.status_code == 200
              and ref.status_code == 200 and ref.json().get("access_token"))
        cases.append((bool(ok), f"run{i + 1}: reg={reg.status_code} login={login.status_code} me={me.status_code} refresh={ref.status_code}"))
    report("认证全链路（注册/登录/刷新/受保护接口）", cases)

    # ---------- 2. JWT 编解码往返 + 过期拒绝 ×10 ----------
    from datetime import timedelta
    import jwt as pyjwt
    from app.core.security import create_access_token
    from app.core.config import settings
    cases = []
    for i in range(RUNS):
        sub = str(100000 + i)
        tok = create_access_token(data={"sub": sub})
        payload = pyjwt.decode(tok, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        expired = create_access_token(data={"sub": sub}, expires_delta=timedelta(seconds=-5))
        expired_rejected = False
        try:
            pyjwt.decode(expired, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        except pyjwt.ExpiredSignatureError:
            expired_rejected = True
        ok = payload.get("sub") == sub and expired_rejected
        cases.append((ok, f"run{i + 1}: sub={payload.get('sub')} 过期拒绝={expired_rejected}"))
    report("JWT 编解码往返 + 过期拒绝", cases)

    # ---------- 3. 支付回调幂等（重复回调只发货一次）×10 ----------
    from app.models.user import User
    from app.models.order import Order, OrderStatus, PaymentMethod, ProductType
    from app.services.payment_service import PaymentService
    from app.core.security import get_password_hash
    import app.services.payment_service as ps_mod
    orig_parse = ps_mod.wechat_pay.parse_callback
    cases = []
    for i in range(RUNS):
        user = User(username=f"pay_{i}_{uuid.uuid4().hex[:6]}", email=f"pay{i}_{uuid.uuid4().hex[:6]}@e.com",
                    hashed_password=get_password_hash("password123"), is_active=True, points=0)
        db.add(user)
        db.commit()
        order = Order(order_no=f"XY10X{i:04d}", user_id=user.id, product_type=ProductType.POINTS_100,
                      product_name="100积分", original_amount=600, actual_amount=600,
                      payment_method=PaymentMethod.WECHAT, status=OrderStatus.PENDING)
        db.add(order)
        db.commit()
        parsed = {"out_trade_no": order.order_no, "transaction_id": f"wx_{i}",
                  "result_code": "SUCCESS", "total_fee": "600"}
        ps_mod.wechat_pay.parse_callback = lambda xml_data, p=parsed: p
        svc = PaymentService(db)
        svc.handle_payment_callback(PaymentMethod.WECHAT, {"xml": "<xml/>"})
        svc.handle_payment_callback(PaymentMethod.WECHAT, {"xml": "<xml/>"})
        svc.handle_payment_callback(PaymentMethod.WECHAT, {"xml": "<xml/>"})
        db.refresh(user)
        db.refresh(order)
        ok = user.points == 100 and order.status == OrderStatus.COMPLETED
        cases.append((ok, f"run{i + 1}: points={user.points} status={order.status.value}"))
    ps_mod.wechat_pay.parse_callback = orig_parse
    report("支付回调幂等（×3 重复回调只发货一次）", cases)

    # ---------- 4. 验证码防爆破（5 错作废）×10 ----------
    from app.services.email_service import EmailService
    from app.core.cache import cache
    svc = EmailService()
    cases = []
    for i in range(RUNS):
        email = f"lock{i}_{uuid.uuid4().hex[:6]}@example.com"
        cache.set(f"email_code:reset_password:{email}", "123456", 300)
        wrong = all(svc.verify_code(email, "000000", "reset_password") is False for _ in range(5))
        after_correct = svc.verify_code(email, "123456", "reset_password")
        ok = wrong and after_correct is False
        cases.append((ok, f"run{i + 1}: 5错后正确码={after_correct}"))
    report("验证码防爆破（5 次错误作废验证码）", cases)

    # ---------- 5. 禁用账号 token 失效 ×10 ----------
    from app.middleware.rate_limit import rate_limiter as _rl
    cases = []
    for i in range(RUNS):
        _rl._local_cache.clear()
        u = f"dis_{uuid.uuid4().hex[:8]}"
        client.post("/api/v1/auth/register", json={"username": u, "email": f"{u}@e.com", "password": "password123"})
        login = client.post("/api/v1/auth/login", data={"username": u, "password": "password123"})
        tok = login.json()["access_token"]
        hdr = {"Authorization": f"Bearer {tok}"}
        before = client.get("/api/v1/user/profile", headers=hdr).status_code
        user = db.query(User).filter(User.username == u).first()
        user.is_active = False
        db.commit()
        after = client.get("/api/v1/user/profile", headers=hdr).status_code
        ok = before == 200 and after == 401
        cases.append((ok, f"run{i + 1}: 禁用前={before} 禁用后={after}"))
    report("禁用账号存量 token 失效", cases)

    # ---------- 汇总 ----------
    total_pass = sum(p for _, p, _, _ in results)
    total_all = sum(t for _, _, t, _ in results)
    print("\n================ 后端 ×10 汇总 ================")
    for name, p, t, _ in results:
        print(f"{'✓' if p == t else '✗'} {name}: {p}/{t}")
    print(f"\n合计: {total_pass}/{total_all}")
    return 0 if total_pass == total_all else 1


if __name__ == "__main__":
    sys.exit(main())
