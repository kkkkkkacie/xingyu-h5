"""
Pydantic Schemas - 认证相关
"""
from pydantic import BaseModel, Field, EmailStr, validator
from typing import Optional
from datetime import datetime


# ==================== 请求模型 ====================

class UserLoginRequest(BaseModel):
    """用户登录请求"""
    username: str = Field(..., min_length=2, max_length=50, description="用户名/邮箱/手机号")
    password: str = Field(..., min_length=6, max_length=100, description="密码")

    class Config:
        json_schema_extra = {
            "example": {
                "username": "user@example.com",
                "password": "password123"
            }
        }


class UserRegisterRequest(BaseModel):
    """用户注册请求"""
    username: str = Field(..., min_length=2, max_length=50, description="用户名")
    email: EmailStr = Field(..., description="邮箱")
    password: str = Field(..., min_length=6, max_length=100, description="密码")
    nickname: Optional[str] = Field(None, max_length=50, description="昵称")

    @validator('password')
    def password_strength(cls, v):
        if len(v) < 6:
            raise ValueError('密码至少6个字符')
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "username": "newuser",
                "email": "user@example.com",
                "password": "password123",
                "nickname": "新用户"
            }
        }


class WechatLoginRequest(BaseModel):
    """微信登录请求"""
    code: str = Field(..., min_length=1, description="微信授权码")
    state: Optional[str] = Field(None, description="状态参数")


class MiniAppLoginRequest(BaseModel):
    """小程序登录请求"""
    code: str = Field(..., min_length=1, description="小程序登录码")
    encrypted_data: Optional[str] = Field(None, description="加密数据")
    iv: Optional[str] = Field(None, description="初始向量")
    phone_code: Optional[str] = Field(None, description="手机号授权码")


class SendCodeRequest(BaseModel):
    """发送验证码请求"""
    email: EmailStr = Field(..., description="邮箱地址")
    purpose: str = Field("reset_password", description="用途: reset_password/bind_email/verify_email")


class ResetPasswordRequest(BaseModel):
    """重置密码请求"""
    email: EmailStr = Field(..., description="邮箱地址")
    code: str = Field(..., min_length=6, max_length=6, description="验证码")
    new_password: str = Field(..., min_length=6, max_length=100, description="新密码")

    @validator('new_password')
    def password_strength(cls, v):
        if len(v) < 6:
            raise ValueError('密码至少6个字符')
        return v


class ChangePasswordRequest(BaseModel):
    """修改密码请求"""
    old_password: str = Field(..., description="原密码")
    new_password: str = Field(..., min_length=6, max_length=100, description="新密码")

    @validator('new_password')
    def password_different(cls, v, values):
        if 'old_password' in values and v == values['old_password']:
            raise ValueError('新密码不能与原密码相同')
        return v


# ==================== 响应模型 ====================

class TokenResponse(BaseModel):
    """Token响应"""
    access_token: str
    token_type: str = "bearer"
    expires_in: Optional[int] = None


class UserInfo(BaseModel):
    """用户信息"""
    id: int
    username: str
    email: Optional[str] = None
    nickname: Optional[str] = None
    avatar_url: Optional[str] = None
    vip_level: int = 0
    vip_expires_at: Optional[datetime] = None
    points: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class LoginResponse(BaseModel):
    """登录响应"""
    access_token: str
    token_type: str = "bearer"
    user: UserInfo


class VerifyCodeResponse(BaseModel):
    """验证码验证响应"""
    valid: bool
    temp_token: Optional[str] = None
    message: str
