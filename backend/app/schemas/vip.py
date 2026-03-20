"""
Pydantic Schemas - VIP会员相关
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ==================== 响应模型 ====================

class VIPLevelInfo(BaseModel):
    """VIP等级信息"""
    level: int
    name: str
    discount: float
    daily_free: int


class VIPProduct(BaseModel):
    """VIP产品"""
    type: str
    name: str
    price: float
    original_price: float
    days: int
    level: int
    discount: int
    daily_free: int


class VIPInfo(BaseModel):
    """VIP信息"""
    is_vip: bool
    vip_level: int
    vip_name: str
    vip_expires_at: Optional[str] = None
    days_remaining: Optional[int] = None
    benefits: List[str]
    discount: float
    daily_free: int


class VIPFeatureCheck(BaseModel):
    """VIP功能检查"""
    has_access: bool
    vip_level: int
    required_level: int
    feature_name: str


class VIPBenefits(BaseModel):
    """VIP权益"""
    name: str
    benefits: List[str]
    daily_free: int
    discount: float
