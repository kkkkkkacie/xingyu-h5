"""
认证模块初始化
"""
from app.auth.wechat import wechat_oauth, wechat_mp

__all__ = ["wechat_oauth", "wechat_mp"]
