"""
支付模块初始化
"""
from app.payments.wechat import wechat_pay
from app.payments.alipay import alipay

__all__ = ["wechat_pay", "alipay"]
