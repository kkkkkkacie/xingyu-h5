"""
订单数据模型
支持VIP购买、积分充值等交易
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Numeric, Text, Enum, ForeignKey
from sqlalchemy.sql import func
from app.core.database import Base
import enum


class OrderStatus(str, enum.Enum):
    """订单状态枚举"""
    PENDING = "pending"        # 待支付
    PAID = "paid"              # 已支付
    COMPLETED = "completed"    # 已完成（服务已开通）
    CANCELLED = "cancelled"    # 已取消
    REFUNDED = "refunded"      # 已退款
    EXPIRED = "expired"        # 已过期


class PaymentMethod(str, enum.Enum):
    """支付方式枚举"""
    WECHAT = "wechat"          # 微信支付
    ALIPAY = "alipay"          # 支付宝
    BALANCE = "balance"        # 余额支付


class ProductType(str, enum.Enum):
    """商品类型枚举"""
    VIP_MONTHLY = "vip_monthly"       # VIP月卡
    VIP_QUARTERLY = "vip_quarterly"   # VIP季卡
    VIP_YEARLY = "vip_yearly"         # VIP年卡
    POINTS_100 = "points_100"         # 100积分
    POINTS_500 = "points_500"         # 500积分
    POINTS_1000 = "points_1000"       # 1000积分


class Order(Base):
    """订单表"""
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_no = Column(String(32), unique=True, index=True, nullable=False, comment="订单号")
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False, comment="用户ID")

    # 商品信息
    product_type = Column(Enum(ProductType), nullable=False, comment="商品类型")
    product_name = Column(String(100), nullable=False, comment="商品名称")
    product_desc = Column(String(255), comment="商品描述")

    # 金额信息（单位：分，避免浮点精度问题）
    original_amount = Column(Integer, nullable=False, comment="原价（分）")
    discount_amount = Column(Integer, default=0, comment="优惠金额（分）")
    actual_amount = Column(Integer, nullable=False, comment="实付金额（分）")

    # 支付信息
    payment_method = Column(Enum(PaymentMethod), nullable=False, comment="支付方式")
    payment_channel = Column(String(20), comment="支付渠道")
    transaction_id = Column(String(64), comment="第三方交易号")

    # 状态
    status = Column(
        Enum(OrderStatus),
        default=OrderStatus.PENDING,
        nullable=False,
        comment="订单状态"
    )

    # 时间
    created_at = Column(DateTime(timezone=True), server_default=func.now(), comment="创建时间")
    paid_at = Column(DateTime(timezone=True), comment="支付时间")
    completed_at = Column(DateTime(timezone=True), comment="完成时间")
    expired_at = Column(DateTime(timezone=True), comment="过期时间")

    # 其他
    remark = Column(Text, comment="备注")
    extra_data = Column(Text, comment="扩展数据JSON")

    def __repr__(self):
        return f"<Order {self.order_no}>"


class PaymentLog(Base):
    """支付日志表"""
    __tablename__ = "payment_logs"

    id = Column(Integer, primary_key=True, index=True)
    order_no = Column(String(32), index=True, nullable=False, comment="订单号")

    # 回调信息
    action = Column(String(50), nullable=False, comment="操作类型")
    channel = Column(String(20), nullable=False, comment="支付渠道")
    request_data = Column(Text, comment="请求数据")
    response_data = Column(Text, comment="响应数据")
    callback_data = Column(Text, comment="回调数据")

    # 状态
    is_success = Column(Boolean, default=False, comment="是否成功")
    error_message = Column(Text, comment="错误信息")

    # 时间
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<PaymentLog {self.order_no} - {self.action}>"
