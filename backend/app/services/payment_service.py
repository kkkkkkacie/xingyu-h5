"""
支付服务
统一支付逻辑，支持微信和支付宝
"""
from typing import Optional, Dict, Any
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
import logging
import uuid
from app.models.order import Order, OrderStatus, PaymentMethod, ProductType
from app.models.user import User
from app.payments.wechat import wechat_pay
from app.payments.alipay import alipay
from app.core.config import settings

logger = logging.getLogger(__name__)


class PaymentService:
    """支付服务"""

    # 商品价格配置（单位：分）— VIP价格引用config统一配置
    PRODUCT_PRICES = {
        ProductType.VIP_MONTHLY: {"price": int(settings.VIP_MONTHLY_PRICE * 100), "name": "VIP月卡", "desc": f"{settings.VIP_MONTHLY_DAYS}天会员特权"},
        ProductType.VIP_QUARTERLY: {"price": int(settings.VIP_QUARTERLY_PRICE * 100), "name": "VIP季卡", "desc": f"{settings.VIP_QUARTERLY_DAYS}天会员特权"},
        ProductType.VIP_YEARLY: {"price": int(settings.VIP_YEARLY_PRICE * 100), "name": "VIP年卡", "desc": f"{settings.VIP_YEARLY_DAYS}天会员特权"},
        ProductType.POINTS_100: {"price": int(settings.POINTS_100_PRICE * 100), "name": "100积分", "desc": "100积分充值"},
        ProductType.POINTS_500: {"price": int(settings.POINTS_500_PRICE * 100), "name": "500积分", "desc": "500积分充值"},
        ProductType.POINTS_1000: {"price": int(settings.POINTS_1000_PRICE * 100), "name": "1000积分", "desc": "1000积分充值"},
    }

    # VIP等级映射
    VIP_LEVEL_MAP = {
        ProductType.VIP_MONTHLY: 1,
        ProductType.VIP_QUARTERLY: 2,
        ProductType.VIP_YEARLY: 3,
    }

    # VIP天数映射
    VIP_DAYS_MAP = {
        ProductType.VIP_MONTHLY: settings.VIP_MONTHLY_DAYS,
        ProductType.VIP_QUARTERLY: settings.VIP_QUARTERLY_DAYS,
        ProductType.VIP_YEARLY: settings.VIP_YEARLY_DAYS,
    }

    # 积分数量映射
    POINTS_MAP = {
        ProductType.POINTS_100: 100,
        ProductType.POINTS_500: 500,
        ProductType.POINTS_1000: 1000,
    }

    def __init__(self, db: Session):
        self.db = db

    def create_order(
        self,
        user_id: int,
        product_type: ProductType,
        payment_method: PaymentMethod,
        **kwargs
    ) -> Order:
        """
        创建订单

        Args:
            user_id: 用户ID
            product_type: 商品类型
            payment_method: 支付方式

        Returns:
            订单对象
        """
        # 获取商品信息
        product_info = self.PRODUCT_PRICES.get(product_type)
        if not product_info:
            raise ValueError(f"未知的商品类型: {product_type}")

        # 生成订单号
        order_no = self._generate_order_no()

        # 创建订单
        order = Order(
            order_no=order_no,
            user_id=user_id,
            product_type=product_type,
            product_name=product_info["name"],
            product_desc=product_info["desc"],
            original_amount=product_info["price"],
            discount_amount=0,
            actual_amount=product_info["price"],
            payment_method=payment_method,
            status=OrderStatus.PENDING,
            expired_at=datetime.now(timezone.utc) + timedelta(minutes=settings.ORDER_EXPIRE_MINUTES),
        )

        self.db.add(order)
        self.db.commit()
        self.db.refresh(order)

        return order

    def get_pay_params(
        self,
        order: Order,
        user: User,
        client_ip: str = "127.0.0.1",
        **kwargs
    ) -> Dict[str, Any]:
        """
        获取支付参数

        Args:
            order: 订单对象
            user: 用户对象
            client_ip: 客户端IP

        Returns:
            支付参数
        """
        if order.status != OrderStatus.PENDING:
            raise ValueError(f"订单状态不允许支付: {order.status}")

        amount = order.actual_amount  # 分
        description = f"星语H5-{order.product_name}"

        if order.payment_method == PaymentMethod.WECHAT:
            # 微信支付
            openid = kwargs.get("openid")
            if openid:
                # JSAPI支付（微信内）
                return wechat_pay.create_jsapi_order(
                    order_no=order.order_no,
                    amount=amount,
                    description=description,
                    openid=openid,
                    client_ip=client_ip,
                )
            else:
                # H5支付（外部浏览器）
                return wechat_pay.create_h5_order(
                    order_no=order.order_no,
                    amount=amount,
                    description=description,
                    client_ip=client_ip,
                )

        elif order.payment_method == PaymentMethod.ALIPAY:
            # 支付宝支付
            amount_yuan = amount / 100  # 转换为元
            return alipay.create_wap_order(
                order_no=order.order_no,
                amount=amount_yuan,
                subject=description,
                body=order.product_desc,
            )

        else:
            raise ValueError(f"不支持的支付方式: {order.payment_method}")

    def handle_payment_callback(
        self,
        payment_method: PaymentMethod,
        callback_data: Dict[str, Any]
    ) -> Order:
        """
        处理支付回调

        Args:
            payment_method: 支付方式
            callback_data: 回调数据

        Returns:
            订单对象
        """
        # 解析回调数据
        if payment_method == PaymentMethod.WECHAT:
            parsed_data = wechat_pay.parse_callback(callback_data.get("xml", ""))
            order_no = parsed_data.get("out_trade_no")
            transaction_id = parsed_data.get("transaction_id")
            trade_state = parsed_data.get("result_code")

        elif payment_method == PaymentMethod.ALIPAY:
            parsed_data = alipay.parse_callback(callback_data)
            order_no = parsed_data.get("out_trade_no")
            transaction_id = parsed_data.get("trade_no")
            trade_state = parsed_data.get("trade_status")

        else:
            raise ValueError(f"不支持的支付方式: {payment_method}")

        # 查询订单
        order = self.db.query(Order).filter(Order.order_no == order_no).first()
        if not order:
            raise ValueError(f"订单不存在: {order_no}")

        # 金额一致性校验（防错账；渠道未返回金额字段时跳过，以验签为准）
        self._verify_callback_amount(payment_method, order, parsed_data)

        payment_success = self._is_payment_success(payment_method, trade_state)

        # 幂等保护：仅 PENDING 订单允许进入发货流程。
        # 支付渠道会对未应答的回调重复通知，重复回调不能重复发货/续期；
        # 已取消订单也不允许被回调"复活"。
        if order.status != OrderStatus.PENDING:
            if payment_success:
                if order.status == OrderStatus.CANCELLED:
                    # 已取消却收到成功回调：钱可能已收、服务未开，标记人工核对退款
                    remark_tag = f"[对账] 已取消订单收到成功回调 txn={transaction_id}，请人工核对退款"
                    order.remark = f"{order.remark} | {remark_tag}" if order.remark else remark_tag
                    logger.warning("已取消订单收到成功回调，已标记待人工核对: order_no=%s", order_no)
                else:
                    logger.warning(
                        "重复支付回调（订单状态 %s），忽略发货: order_no=%s",
                        order.status.value, order_no,
                    )
            self.db.commit()
            self.db.refresh(order)
            return order

        if not payment_success:
            # 未支付成功，仅记录交易号（如有）
            if transaction_id:
                order.transaction_id = transaction_id
            self.db.commit()
            self.db.refresh(order)
            return order

        # 原子抢占：条件 UPDATE 仅当仍为 PENDING 时置 PAID，
        # 并发回调/轮询同时到达时只有一方能成功，杜绝重复发货
        if not self._claim_pending_order(order_no, transaction_id):
            logger.warning("并发抢占失败（订单已被其它请求处理）: order_no=%s", order_no)
            self.db.commit()
            self.db.refresh(order)
            return order

        self.db.refresh(order)

        # 完成订单（开通服务；_complete_order 不再内部 commit，与本事务一并提交）
        self._complete_order(order)

        self.db.commit()
        self.db.refresh(order)

        return order

    def _claim_pending_order(self, order_no: str, transaction_id: Optional[str]) -> bool:
        """
        原子地把 PENDING 订单置为 PAID（条件 UPDATE）。

        Returns:
            是否抢占成功（False 表示订单已被其它请求处理）
        """
        claimed = (
            self.db.query(Order)
            .filter(Order.order_no == order_no, Order.status == OrderStatus.PENDING)
            .update({
                "status": OrderStatus.PAID,
                "paid_at": datetime.now(timezone.utc),
                "transaction_id": transaction_id,
            })
        )
        return bool(claimed)

    def _verify_callback_amount(
        self,
        payment_method: PaymentMethod,
        order: Order,
        parsed_data: Dict[str, Any],
    ) -> None:
        """
        校验回调金额与订单金额一致（订单金额单位为分）

        微信 total_fee 为分；支付宝 total_amount 为"元"字符串。
        解析失败或字段缺失时跳过（验签已保证来源可信）。
        """
        if payment_method == PaymentMethod.WECHAT:
            callback_amount = parsed_data.get("total_fee")
        else:
            callback_amount = parsed_data.get("total_amount")

        if callback_amount in (None, ""):
            return

        try:
            if payment_method == PaymentMethod.WECHAT:
                amount_fen = int(callback_amount)
            else:
                amount_fen = round(float(callback_amount) * 100)
        except (TypeError, ValueError):
            logger.warning("回调金额字段无法解析: %r", callback_amount)
            return

        if amount_fen != int(order.actual_amount):
            logger.error(
                "回调金额与订单不一致: order_no=%s 回调=%s分 订单=%s分",
                order.order_no, amount_fen, order.actual_amount,
            )
            raise ValueError("回调金额与订单不一致")

    def query_order_status(self, order_no: str) -> Dict[str, Any]:
        """
        查询订单状态

        Args:
            order_no: 订单号

        Returns:
            订单状态信息
        """
        order = self.db.query(Order).filter(Order.order_no == order_no).first()
        if not order:
            raise ValueError(f"订单不存在: {order_no}")

        # 如果订单待支付，主动查询支付状态
        if order.status == OrderStatus.PENDING:
            if order.payment_method == PaymentMethod.WECHAT:
                result = wechat_pay.query_order(order_no)
                if result.get("trade_state") == "SUCCESS":
                    # 与回调共用同一原子抢占，回调与轮询并发时不会重复发货
                    if self._claim_pending_order(order_no, result.get("transaction_id")):
                        self.db.refresh(order)
                        self._complete_order(order)
                        self.db.commit()

            elif order.payment_method == PaymentMethod.ALIPAY:
                result = alipay.query_order(order_no)
                if result.get("trade_status") in ("TRADE_SUCCESS", "TRADE_FINISHED"):
                    if self._claim_pending_order(order_no, result.get("trade_no")):
                        self.db.refresh(order)
                        self._complete_order(order)
                        self.db.commit()

        return {
            "order_no": order.order_no,
            "status": order.status.value,
            "product_name": order.product_name,
            "actual_amount": order.actual_amount,
            "paid_at": order.paid_at.isoformat() if order.paid_at else None,
        }

    def _complete_order(self, order: Order) -> None:
        """
        完成订单，开通服务

        Args:
            order: 订单对象
        """
        user = self.db.query(User).filter(User.id == order.user_id).first()
        if not user:
            return

        # 处理VIP - 委托给VIPService
        if order.product_type in self.VIP_LEVEL_MAP:
            from app.services.vip_service import VIPService
            vip_service = VIPService(self.db)
            vip_service.activate_vip(user.id, order.product_type)

        # 处理积分
        if order.product_type in self.POINTS_MAP:
            points = self.POINTS_MAP[order.product_type]
            user.points += points

        order.status = OrderStatus.COMPLETED
        order.completed_at = datetime.now(timezone.utc)

    def _generate_order_no(self) -> str:
        """生成订单号"""
        import time
        timestamp = int(time.time() * 1000)
        random_str = str(uuid.uuid4().int)[:6]
        return f"XY{timestamp}{random_str}"

    def _is_payment_success(self, payment_method: PaymentMethod, trade_state: str) -> bool:
        """判断支付是否成功"""
        if payment_method == PaymentMethod.WECHAT:
            return trade_state == "SUCCESS"
        elif payment_method == PaymentMethod.ALIPAY:
            return trade_state in ("TRADE_SUCCESS", "TRADE_FINISHED")
        return False

    def cancel_order(self, order_no: str) -> bool:
        """
        取消订单

        Args:
            order_no: 订单号

        Returns:
            是否成功
        """
        order = self.db.query(Order).filter(Order.order_no == order_no).first()
        if not order:
            raise ValueError(f"订单不存在: {order_no}")

        if order.status != OrderStatus.PENDING:
            raise ValueError(f"订单状态不允许取消: {order.status}")

        # 关闭第三方订单
        if order.payment_method == PaymentMethod.WECHAT:
            wechat_pay.close_order(order_no)
        elif order.payment_method == PaymentMethod.ALIPAY:
            alipay.close_order(order_no)

        order.status = OrderStatus.CANCELLED
        self.db.commit()

        return True

    def refund_order(
        self,
        order_no: str,
        refund_reason: str = "用户申请退款"
    ) -> Dict[str, Any]:
        """
        退款

        Args:
            order_no: 订单号
            refund_reason: 退款原因

        Returns:
            退款结果
        """
        order = self.db.query(Order).filter(Order.order_no == order_no).first()
        if not order:
            raise ValueError(f"订单不存在: {order_no}")

        if order.status not in (OrderStatus.PAID, OrderStatus.COMPLETED):
            raise ValueError(f"订单状态不允许退款: {order.status}")

        refund_no = f"{order_no}_refund"

        if order.payment_method == PaymentMethod.WECHAT:
            result = wechat_pay.refund(
                order_no=order_no,
                refund_no=refund_no,
                total_fee=order.actual_amount,
                refund_fee=order.actual_amount,
                refund_reason=refund_reason,
            )
        elif order.payment_method == PaymentMethod.ALIPAY:
            result = alipay.refund(
                order_no=order_no,
                refund_amount=order.actual_amount / 100,
                refund_reason=refund_reason,
                refund_no=refund_no,
            )
        else:
            raise ValueError(f"不支持的支付方式: {order.payment_method}")

        order.status = OrderStatus.REFUNDED

        # Revoke VIP if this was a VIP order
        user = self.db.query(User).filter(User.id == order.user_id).first()
        if user:
            if order.product_type in self.VIP_LEVEL_MAP:
                user.vip_level = 0
                user.vip_expires_at = None
            # Deduct points if this was a points order
            if order.product_type in self.POINTS_MAP:
                points_to_deduct = self.POINTS_MAP[order.product_type]
                user.points = max(0, (user.points or 0) - points_to_deduct)

        self.db.commit()

        return result
