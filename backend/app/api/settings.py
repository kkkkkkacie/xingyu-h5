"""
用户设置API
"""
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Request
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, validator
from typing import Optional
from datetime import datetime, date, timezone

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.config import settings
from app.core.security import verify_password, get_password_hash
from app.models.user import User
from app.models.astrolabe import Astrolabe
from app.models.daily import DailyFortune
from app.models.checkin import CheckIn

router = APIRouter()


class UserProfileResponse(BaseModel):
    """用户资料响应"""
    id: int
    username: str
    email: str
    nickname: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    gender: Optional[str] = None
    birthday: Optional[date] = None
    points: int
    vip_level: int
    vip_expires_at: Optional[datetime] = None
    is_vip: bool
    created_at: datetime

    class Config:
        from_attributes = True


class UpdateProfileRequest(BaseModel):
    """更新资料请求"""
    nickname: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    gender: Optional[str] = None
    birthday: Optional[date] = None

    @validator('gender')
    def validate_gender(cls, v):
        if v and v not in ['男', '女', '保密']:
            raise ValueError('性别必须是: 男、女或保密')
        return v

    @validator('nickname')
    def validate_nickname(cls, v):
        if v and len(v) > 50:
            raise ValueError('昵称不能超过50个字符')
        return v


class ChangePasswordRequest(BaseModel):
    """修改密码请求"""
    old_password: str
    new_password: str

    @validator('new_password')
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('密码长度至少6个字符')
        return v


@router.get("/profile", response_model=UserProfileResponse)
def get_profile(
    current_user: User = Depends(get_current_user)
):
    """
    获取用户资料

    返回当前用户的完整资料信息
    """
    # 判断是否VIP
    is_vip = False
    if current_user.vip_expires_at:
        is_vip = current_user.vip_expires_at > datetime.now(timezone.utc)

    return UserProfileResponse(
        id=current_user.id,
        username=current_user.username,
        email=current_user.email,
        nickname=current_user.nickname,
        avatar_url=current_user.avatar_url,
        bio=current_user.bio,
        gender=current_user.gender,
        birthday=current_user.birthday,
        points=current_user.points or 0,
        vip_level=current_user.vip_level or 0,
        vip_expires_at=current_user.vip_expires_at,
        is_vip=is_vip,
        created_at=current_user.created_at
    )


@router.put("/profile")
def update_profile(
    request: UpdateProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    更新用户资料

    可更新: 昵称、头像、简介、性别、生日
    """
    # 更新字段
    if request.nickname is not None:
        current_user.nickname = request.nickname
    if request.avatar_url is not None:
        current_user.avatar_url = request.avatar_url
    if request.bio is not None:
        current_user.bio = request.bio
    if request.gender is not None:
        current_user.gender = request.gender
    if request.birthday is not None:
        current_user.birthday = request.birthday

    current_user.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(current_user)

    return {
        "success": True,
        "message": "资料更新成功",
        "data": {
            "nickname": current_user.nickname,
            "avatar_url": current_user.avatar_url,
            "bio": current_user.bio,
            "gender": current_user.gender,
            "birthday": current_user.birthday
        }
    }


@router.post("/change-password")
def change_password(
    request: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    修改密码

    需要提供旧密码验证
    """
    # 验证旧密码
    if not verify_password(request.old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="旧密码错误")

    # 设置新密码
    current_user.hashed_password = get_password_hash(request.new_password)
    current_user.updated_at = datetime.now(timezone.utc)

    db.commit()

    return {
        "success": True,
        "message": "密码修改成功，请重新登录"
    }


@router.get("/stats")
def get_user_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    获取用户统计数据

    返回: 命盘数量、收藏数、签到天数等
    """
    # 统计命盘数量
    astrolabe_count = db.query(Astrolabe).filter(
        Astrolabe.user_id == current_user.id
    ).count()

    # 统计运势查询次数
    fortune_count = db.query(DailyFortune).filter(
        DailyFortune.user_id == current_user.id
    ).count()

    # 统计签到次数
    checkin_count = db.query(CheckIn).filter(
        CheckIn.user_id == current_user.id
    ).count()

    # 统计连续签到
    latest_checkin = db.query(CheckIn).filter(
        CheckIn.user_id == current_user.id
    ).order_by(CheckIn.check_in_date.desc()).first()

    consecutive_days = latest_checkin.consecutive_days if latest_checkin else 0

    return {
        "astrolabe_count": astrolabe_count,
        "fortune_count": fortune_count,
        "checkin_count": checkin_count,
        "consecutive_days": consecutive_days,
        "points": current_user.points or 0,
        "vip_level": current_user.vip_level or 0,
        "is_vip": current_user.vip_expires_at and current_user.vip_expires_at > datetime.now(timezone.utc)
    }


@router.post("/upload-avatar")
async def upload_avatar(
    request: Request,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    上传头像（简化版）

    实际项目中应该上传到OSS或CDN
    """
    import uuid

    # 验证文件类型
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="只支持上传图片文件")

    # 先查 Content-Length，避免超大文件先整读入内存
    declared_size = request.headers.get("content-length")
    if declared_size and declared_size.isdigit() and int(declared_size) > settings.AVATAR_MAX_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="文件大小不能超过5MB")

    # 限制文件大小（5MB）
    contents = await file.read()
    if len(contents) > settings.AVATAR_MAX_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="文件大小不能超过5MB")

    # 简化处理：使用dicebear生成头像（实际项目应上传到云存储）
    avatar_url = f"https://api.dicebear.com/7.x/avataaars/svg?seed={current_user.username}"

    current_user.avatar_url = avatar_url
    current_user.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(current_user)

    return {
        "success": True,
        "avatar_url": avatar_url
    }


@router.get("/vip-status")
def get_vip_status(
    current_user: User = Depends(get_current_user)
):
    """
    获取VIP状态

    返回VIP等级、过期时间、权益说明
    """
    is_vip = False
    days_left = 0

    if current_user.vip_expires_at:
        is_vip = current_user.vip_expires_at > datetime.now(timezone.utc)
        if is_vip:
            delta = current_user.vip_expires_at - datetime.now(timezone.utc)
            days_left = delta.days

    vip_benefits = {
        0: ["每日运势查询", "命盘测算", "社区浏览"],
        1: ["每日运势查询", "命盘测算", "社区浏览", "AI解读(每月3次)", "历史记录"],
        2: ["每日运势查询", "命盘测算", "社区浏览", "AI解读(每月10次)", "历史记录", "优先客服"],
        3: ["全功能解锁", "AI解读无限次", "专属客服", "独家报告", "数据导出"]
    }

    return {
        "vip_level": current_user.vip_level or 0,
        "is_vip": is_vip,
        "days_left": days_left,
        "expires_at": current_user.vip_expires_at,
        "benefits": vip_benefits.get(current_user.vip_level or 0, vip_benefits[0])
    }
