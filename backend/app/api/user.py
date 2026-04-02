"""
用户资料API
提供用户资料查询、更新、密码修改和账号删除功能
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.user import ProfileUpdate, ChangePasswordRequest, UserResponse
from app.services.user_service import UserService
from app.core.responses import success_response, error_response

router = APIRouter()


@router.get("/profile", response_model=UserResponse)
async def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取当前用户资料（含VIP信息、积分、昵称、头像）"""
    service = UserService(db)
    user = service.get_profile(current_user.id)

    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")

    return user


@router.put("/profile", response_model=UserResponse)
async def update_profile(
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    更新用户资料

    可更新字段：nickname, avatar_url, bio, gender, birthday
    """
    service = UserService(db)

    try:
        user = service.update_profile(
            current_user.id,
            **profile_data.model_dump(exclude_unset=True),
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")

    return user


@router.post("/change-password")
async def change_password(
    password_data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    修改密码

    需要提供旧密码和新密码，新密码长度不少于6个字符
    """
    service = UserService(db)

    try:
        result = service.change_password(
            current_user.id,
            old_password=password_data.old_password,
            new_password=password_data.new_password,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return success_response(message="密码修改成功")


@router.delete("/account")
async def delete_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    删除账号（软删除）

    删除后账号将处于停用状态
    """
    service = UserService(db)

    try:
        result = service.delete_account(current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return success_response(message="账号已删除")
