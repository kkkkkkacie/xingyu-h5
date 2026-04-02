"""
VIP交易记录模型
"""
from sqlalchemy import Column, Integer, String, DateTime, Numeric, ForeignKey, Enum
from sqlalchemy.sql import func
from app.core.database import Base
import enum


class ProductPeriod(str, enum.Enum):
    """产品周期枚举"""
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    YEARLY = "yearly"


class VIPTransaction(Base):
    """VIP交易记录表"""
    __tablename__ = "vip_transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True, comment="用户ID")
    order_no = Column(String(32), unique=True, index=True, nullable=False, comment="订单号")

    # 产品信息
    product_type = Column(Enum(ProductPeriod), nullable=False, comment="产品类型: monthly/quarterly/yearly")
    level = Column(Integer, nullable=False, comment="VIP等级: 1=月卡, 2=季卡, 3=年卡")
    days = Column(Integer, nullable=False, comment="有效天数")
    price = Column(Numeric(10, 2), nullable=False, comment="价格")

    # 时间
    activated_at = Column(DateTime(timezone=True), server_default=func.now(), comment="激活时间")
    expires_at = Column(DateTime(timezone=True), nullable=False, comment="过期时间")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), comment="创建时间")

    def __repr__(self):
        return f"<VIPTransaction {self.order_no}>"
