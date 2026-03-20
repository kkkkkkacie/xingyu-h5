"""
服务模块初始化
"""
from app.services.payment_service import PaymentService
from app.services.email_service import email_service
from app.services.vip_service import VIPService

__all__ = ["PaymentService", "email_service", "VIPService"]
