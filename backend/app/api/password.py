"""
密码重置API
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, timedelta, timezone
import secrets

from app.core.database import get_db
from app.core.security import get_password_hash, verify_password
from app.core.deps import get_current_user
from app.models.user import User
from app.services.email_service import email_service
from app.core.responses import success_response, error_response
from app.core.cache import cache
from app.core.config import settings

router = APIRouter(prefix="/password", tags=["密码管理"])


class SendCodeRequest(BaseModel):
    """发送验证码请求"""
    email: EmailStr
    purpose: str = "reset_password"  # reset_password, bind_email


class VerifyCodeRequest(BaseModel):
    """验证验证码请求"""
    email: EmailStr
    code: str
    purpose: str = "reset_password"


class ResetPasswordRequest(BaseModel):
    """重置密码请求"""
    email: EmailStr
    code: str
    new_password: str


class ChangePasswordRequest(BaseModel):
    """修改密码请求"""
    old_password: str
    new_password: str


@router.post("/send-code")
async def send_verification_code(
    request: SendCodeRequest,
    db: Session = Depends(get_db),
):
    """
    发送验证码

    - **email**: 邮箱地址
    - **purpose**: 用途 (reset_password, bind_email)
    """
    # 检查用户是否存在（重置密码时需要）
    if request.purpose == "reset_password":
        user = db.query(User).filter(User.email == request.email).first()
        if not user:
            # 不暴露用户是否存在
            return success_response(message="如果邮箱已注册，您将收到验证码")

    # 发送验证码
    try:
        result = email_service.send_verification_code(
            to_email=request.email,
            purpose=request.purpose,
        )
    except Exception as e:
        # 不暴露具体错误
        return success_response(message="如果邮箱已注册，您将收到验证码")

    return success_response(
        message="验证码已发送",
        data={"expire_seconds": result.get("expire_seconds")},
    )


@router.post("/verify-code")
async def verify_code(
    request: VerifyCodeRequest,
):
    """
    验证验证码

    - **email**: 邮箱地址
    - **code**: 验证码
    - **purpose**: 用途
    """
    is_valid = email_service.verify_code(
        email=request.email,
        code=request.code,
        purpose=request.purpose,
        delete_after_verify=False,  # 不删除，后续重置密码时再验证
    )

    if not is_valid:
        raise HTTPException(status_code=400, detail="验证码错误或已过期")

    # 生成临时token用于后续操作
    temp_token = secrets.token_urlsafe(32)
    cache.set(
        f"password_reset_token:{request.email}",
        temp_token,
        settings.PASSWORD_RESET_TOKEN_TTL,
    )

    return success_response(
        message="验证成功",
        data={"temp_token": temp_token},
    )


@router.post("/reset")
async def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    """
    重置密码

    - **email**: 邮箱地址
    - **code**: 验证码
    - **new_password**: 新密码
    """
    # 验证验证码
    is_valid = email_service.verify_code(
        email=request.email,
        code=request.code,
        purpose="reset_password",
        delete_after_verify=True,
    )

    if not is_valid:
        raise HTTPException(status_code=400, detail="验证码错误或已过期")

    # 查找用户（无论是否存在都返回成功，防止用户枚举）
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        return success_response(message="如果该邮箱已注册，密码将已重置")

    # 更新密码
    user.hashed_password = get_password_hash(request.new_password)
    user.updated_at = datetime.now(timezone.utc)
    db.commit()

    # 清除所有相关缓存
    cache.delete(f"password_reset_token:{request.email}")

    return success_response(message="密码重置成功")


@router.post("/change")
async def change_password(
    request: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    修改密码（需要登录）

    - **old_password**: 原密码
    - **new_password**: 新密码
    """
    # 验证原密码
    if not verify_password(request.old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="原密码错误")

    # 验证新密码不能与原密码相同
    if verify_password(request.new_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="新密码不能与原密码相同")

    # 更新密码
    current_user.hashed_password = get_password_hash(request.new_password)
    current_user.updated_at = datetime.now(timezone.utc)
    db.commit()

    return success_response(message="密码修改成功")

