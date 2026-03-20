"""
Pydantic Schemas - 支付相关
"""
from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


class OrderStatusEnum(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"
    EXPIRED = "expired"


class PaymentMethodEnum(str, Enum):
    WECHAT = "wechat"
    ALIPAY = "alipay"
    BALANCE = "balance"


class ProductTypeEnum(str, Enum):
    VIP_MONTHLY = "vip_monthly"
    VIP_QUARTERLY = "vip_quarterly"
    VIP_YEARLY = "vip_yearly"
    POINTS_100 = "points_100"
    POINTS_500 = "points_500"
    POINTS_1000 = "points_1000"


# ==================== 请求模型 ====================

class CreateOrderRequest(BaseModel):
    """创建订单请求"""
    product_type: ProductTypeEnum = Field(..., description="商品类型")
    payment_method: PaymentMethodEnum = Field(..., description="支付方式")
    openid: Optional[str] = Field(None, description="微信OpenID（JSAPI支付必填）")

    class Config:
        json_schema_extra = {
            "example": {
                "product_type": "vip_yearly",
                "payment_method": "wechat",
                "openid": None
            }
        }


class QueryOrderRequest(BaseModel):
    """查询订单请求"""
    order_no: str = Field(..., min_length=1, max_length=32, description="订单号")


class CancelOrderRequest(BaseModel):
    """取消订单请求"""
    order_no: str = Field(..., min_length=1, max_length=32, description="订单号")


# ==================== 响应模型 ====================

class ProductInfo(BaseModel):
    """商品信息"""
    type: str
    name: str
    description: str
    price: int  # 分
    original_price: Optional[int] = None
    discount: Optional[str] = None


class OrderInfo(BaseModel):
    """订单信息"""
    order_no: str
    product_name: str
    product_type: str
    status: OrderStatusEnum
    actual_amount: int
    payment_method: PaymentMethodEnum
    created_at: datetime
    paid_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class CreateOrderResponse(BaseModel):
    """创建订单响应"""
    order_no: str
    product_name: str
    actual_amount: int
    status: str
    payment_method: str
    pay_params: Optional[dict] = None
    pay_url: Optional[str] = None
    created_at: str


class OrderListResponse(BaseModel):
    """订单列表响应"""
    items: List[OrderInfo]
    total: int
    page: int
    page_size: int


class OrderStatusResponse(BaseModel):
    """订单状态响应"""
    order_no: str
    status: str
    product_name: str
    actual_amount: int
    paid_at: Optional[str] = None
