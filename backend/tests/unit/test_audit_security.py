"""审计修复回归测试（2026-12-31）

覆盖：输入校验中间件、支付回调幂等与金额校验、验证码防爆破、
专用限流规则、禁用账号 token 失效、OAuth state 校验、分享接口鉴权、
日期参数错误处理。
"""
from datetime import datetime, timedelta, timezone

import pytest


# ============================================
# 1. 输入校验中间件（重写后：400 + 不误杀正常内容）
# ============================================

class TestValidationMiddleware:
    def test_script_payload_rejected_with_400(self, client):
        resp = client.post("/api/v1/auth/register", json={
            "username": "xssuser",
            "email": "xss@example.com",
            "password": "password123",
            "nickname": "<script>alert(1)</script>",
        })
        assert resp.status_code == 400
        assert "非法" in resp.json()["message"]

    def test_iframe_payload_rejected(self, client):
        resp = client.post("/api/v1/auth/register", json={
            "username": "xss2",
            "email": "xss2@example.com",
            "password": "password123",
            "nickname": "<iframe src=//evil></iframe>",
        })
        assert resp.status_code == 400

    def test_sql_like_words_not_false_positive(self, client):
        """原黑名单会把 update/and...=/select 等普通词误杀，现已移除"""
        resp = client.post("/api/v1/auth/register", json={
            "username": "normaluser",
            "email": "normal@example.com",
            "password": "password123",
            "nickname": "update and select=ok drop table 不是攻击",
        })
        assert resp.status_code == 200, resp.text

    def test_query_param_xss_rejected(self, client):
        resp = client.get("/api/v1/daily/week", params={"start_date": "javascript:alert(1)"})
        # 未登录会先被限流/鉴权处理，但若进入参数校验则必须是 400 而非 500
        assert resp.status_code in (400, 401)


# ============================================
# 2. 支付回调幂等 / 金额校验 / 已取消订单不复活
# ============================================

class TestPaymentCallback:
    @pytest.fixture()
    def pending_order(self, db_session, user_factory):
        from app.models.order import Order, OrderStatus, PaymentMethod, ProductType
        user = user_factory(points=0)
        order = Order(
            order_no="XYTEST0001",
            user_id=user.id,
            product_type=ProductType.POINTS_100,
            product_name="100积分",
            original_amount=600,
            actual_amount=600,
            payment_method=PaymentMethod.WECHAT,
            status=OrderStatus.PENDING,
        )
        db_session.add(order)
        db_session.commit()
        return user, order

    def _patch_wechat(self, monkeypatch, parsed):
        monkeypatch.setattr(
            "app.services.payment_service.wechat_pay.parse_callback",
            lambda xml_data: parsed,
        )

    def test_duplicate_callback_only_fulfills_once(self, db_session, pending_order, monkeypatch):
        from app.models.order import OrderStatus, PaymentMethod
        from app.services.payment_service import PaymentService

        user, order = pending_order
        self._patch_wechat(monkeypatch, {
            "out_trade_no": "XYTEST0001",
            "transaction_id": "wx_txn_1",
            "result_code": "SUCCESS",
            "total_fee": "600",
        })
        svc = PaymentService(db_session)
        svc.handle_payment_callback(PaymentMethod.WECHAT, {"xml": "<xml/>"})
        db_session.refresh(user)
        assert user.points == 100
        assert order.status == OrderStatus.COMPLETED

        # 重复回调（渠道重发）不得重复发货
        svc.handle_payment_callback(PaymentMethod.WECHAT, {"xml": "<xml/>"})
        db_session.refresh(user)
        assert user.points == 100

    def test_amount_mismatch_rejected(self, db_session, pending_order, monkeypatch):
        from app.models.order import PaymentMethod
        from app.services.payment_service import PaymentService

        self._patch_wechat(monkeypatch, {
            "out_trade_no": "XYTEST0001",
            "transaction_id": "wx_txn_2",
            "result_code": "SUCCESS",
            "total_fee": "1",  # 订单为 600 分
        })
        svc = PaymentService(db_session)
        with pytest.raises(ValueError, match="金额"):
            svc.handle_payment_callback(PaymentMethod.WECHAT, {"xml": "<xml/>"})

    def test_cancelled_order_not_revived(self, db_session, pending_order, monkeypatch):
        from app.models.order import OrderStatus, PaymentMethod
        from app.services.payment_service import PaymentService

        user, order = pending_order
        order.status = OrderStatus.CANCELLED
        db_session.commit()
        self._patch_wechat(monkeypatch, {
            "out_trade_no": "XYTEST0001",
            "transaction_id": "wx_txn_3",
            "result_code": "SUCCESS",
            "total_fee": "600",
        })
        svc = PaymentService(db_session)
        svc.handle_payment_callback(PaymentMethod.WECHAT, {"xml": "<xml/>"})
        db_session.refresh(order)
        db_session.refresh(user)
        assert order.status == OrderStatus.CANCELLED
        assert user.points == 0
        # 已取消订单收到成功回调：需留有人工核对退款的标记
        assert "人工核对退款" in (order.remark or "")

    def test_quota_not_consumed_on_404_astrolabe(self, client, user_factory, auth_headers):
        """反复传不存在的命盘 ID 不得消耗 AI 配额（修复白扣回归）"""
        from app.core.cache import cache
        from datetime import datetime, timezone

        user = user_factory()
        headers = auth_headers(user)
        today = datetime.now(timezone.utc).date().isoformat()
        quota_key = f"xingyu:ai_quota:{user.id}:{today}"

        for _ in range(5):
            resp = client.post(
                "/api/v1/ai/generate",
                json={"astrolabe_id": 999999},
                headers=headers,
            )
            assert resp.status_code == 404

        assert cache.get(quota_key) in (None, 0), "404 请求不应预留配额"


# ============================================
# 3. 验证码防爆破
# ============================================

class TestVerifyCodeLockout:
    def test_lockout_after_max_failures(self):
        from app.services.email_service import EmailService
        from app.core.cache import cache

        svc = EmailService()
        email = "lockout-test@example.com"
        cache.set(f"email_code:reset_password:{email}", "123456", 300)

        for _ in range(svc.max_verify_failures):
            assert svc.verify_code(email, "000000", "reset_password") is False
        # 达到上限后验证码已作废，正确码也失效
        assert svc.verify_code(email, "123456", "reset_password") is False

    def test_success_consumes_code(self):
        from app.services.email_service import EmailService
        from app.core.cache import cache

        svc = EmailService()
        email = "consume-test@example.com"
        cache.set(f"email_code:reset_password:{email}", "654321", 300)
        assert svc.verify_code(email, "654321", "reset_password") is True
        assert svc.verify_code(email, "654321", "reset_password") is False


# ============================================
# 4. 专用限流规则（原死代码已挂载）
# ============================================

class TestRateLimitWiring:
    def test_login_rate_limit_5_per_minute(self, client):
        from app.middleware.rate_limit import rate_limiter

        rate_limiter._local_cache.clear()
        codes = []
        for _ in range(6):
            resp = client.post(
                "/api/v1/auth/login",
                data={"username": "nobody", "password": "wrongpassword"},
            )
            codes.append(resp.status_code)
        assert codes[:5] == [401] * 5
        assert codes[5] == 429

    def test_rule_lookup(self):
        from app.middleware.rate_limit import get_rate_limit_rule

        assert get_rate_limit_rule("/api/v1/auth/login")["max_requests"] == 5
        assert get_rate_limit_rule("/api/v1/password/send-code")["max_requests"] == 3
        assert get_rate_limit_rule("/api/v1/unknown/path")["max_requests"] == 100


# ============================================
# 4b. 刷新令牌链路（登录返回 refresh_token → /auth/refresh 换新 access_token）
# ============================================

class TestRefreshTokenFlow:
    def test_login_returns_refresh_token_and_refresh_works(self, client, user_factory):
        from app.middleware.rate_limit import rate_limiter

        rate_limiter._local_cache.clear()  # 避免前置限流测试占满 login 5/min 桶
        user_factory(username="refresh_u", password="password123")
        login = client.post("/api/v1/auth/login", data={"username": "refresh_u", "password": "password123"})
        assert login.status_code == 200
        data = login.json()
        assert data.get("refresh_token"), "登录响应必须包含 refresh_token"

        refreshed = client.post(
            "/api/v1/auth/refresh",
            headers={"Authorization": f"Bearer {data['refresh_token']}"},
        )
        assert refreshed.status_code == 200
        assert refreshed.json().get("access_token")

    def test_refresh_rejects_access_token(self, client, user_factory, auth_headers):
        user = user_factory()
        resp = client.post("/api/v1/auth/refresh", headers=auth_headers(user))
        assert resp.status_code == 401


# ============================================
# 5. 禁用账号的存量 token 失效
# ============================================

class TestDisabledUserToken:
    def test_disabled_user_rejected(self, client, db_session, user_factory, auth_headers):
        user = user_factory()
        headers = auth_headers(user)

        assert client.get("/api/v1/user/profile", headers=headers).status_code == 200

        user.is_active = False
        db_session.commit()

        assert client.get("/api/v1/user/profile", headers=headers).status_code == 401


# ============================================
# 6. OAuth state 校验
# ============================================

class TestOAuthState:
    def test_login_without_state_rejected(self, client):
        resp = client.post("/api/v1/oauth/wechat/login", json={"code": "fake-code"})
        assert resp.status_code == 400
        assert "state" in resp.json()["detail"]

    def test_login_with_unknown_state_rejected(self, client):
        resp = client.post(
            "/api/v1/oauth/wechat/login",
            json={"code": "fake-code", "state": "never-issued-state"},
        )
        assert resp.status_code == 400

    def test_authorize_url_returns_generated_state(self, client):
        resp = client.get(
            "/api/v1/oauth/wechat/authorize-url",
            params={"redirect_uri": "https://xingyu.app/callback"},
        )
        assert resp.status_code == 200
        data = resp.json()["data"]
        assert data.get("state"), "authorize-url 必须返回实际签发的 state"
        assert f"state={data['state']}" in data["authorize_url"]


# ============================================
# 7. 分享接口需登录
# ============================================

class TestShareAuth:
    def test_generate_requires_auth(self, client):
        resp = client.post("/api/v1/share/generate", json={})
        assert resp.status_code == 401

    def test_preview_requires_auth(self, client):
        resp = client.get("/api/v1/share/preview")
        assert resp.status_code == 401


# ============================================
# 8. 日期参数错误返回 400 而非 500
# ============================================

class TestDateValidation:
    def test_weekly_bad_start_date_returns_400(self, client, user_factory, auth_headers):
        user = user_factory()
        resp = client.get(
            "/api/v1/daily/week",
            params={"start_date": "not-a-date"},
            headers=auth_headers(user),
        )
        assert resp.status_code == 400


# ============================================
# 9. AI 配额原子计数（缓存层行为）
# ============================================

class TestAiQuotaCounter:
    def test_incr_and_rollback(self):
        from app.core.cache import cache

        key = "xingyu:ai_quota:test-user:2026-12-31"
        assert cache.incr(key) == 1
        assert cache.incr(key) == 2
        assert cache.incr(key, -1) == 1
