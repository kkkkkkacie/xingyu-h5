"""
OAuth第三方登录API
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import secrets
import time

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import create_access_token, get_password_hash
from app.models.user import User
from app.auth.wechat import wechat_oauth, wechat_mp
from app.core.config import settings
from app.core.cache import cache
from app.core.responses import success_response, error_response

router = APIRouter(tags=["第三方登录"])
security = HTTPBearer()


class WechatLoginRequest(BaseModel):
    """微信登录请求"""
    code: str
    state: Optional[str] = None


class MiniAppLoginRequest(BaseModel):
    """小程序登录请求"""
    code: str
    encrypted_data: Optional[str] = None
    iv: Optional[str] = None
    phone_code: Optional[str] = None  # 获取手机号的code


class BindAccountRequest(BaseModel):
    """绑定账号请求"""
    provider: str  # wechat, qq
    code: str


class OAuthUserInfo(BaseModel):
    """OAuth用户信息"""
    openid: str
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    unionid: Optional[str] = None


@router.get("/wechat/authorize-url")
async def get_wechat_authorize_url(
    redirect_uri: str,
    scope: str = "snsapi_userinfo",
    state: Optional[str] = None,
):
    """获取微信授权URL"""
    # 生成或使用传入的 state，并登记到缓存供登录回调校验（防登录 CSRF，5 分钟一次性）
    actual_state = state or secrets.token_urlsafe(16)
    cache.set(f"oauth:state:{actual_state}", "1", ttl=600)

    url = wechat_oauth.get_authorize_url(
        redirect_uri=redirect_uri,
        scope=scope,
        state=actual_state,
    )

    return success_response(data={
        "authorize_url": url,
        "state": actual_state,
    })


@router.get("/wechat/qrconnect-url")
async def get_wechat_qrconnect_url(
    redirect_uri: str,
    state: Optional[str] = None,
):
    """获取微信扫码登录URL"""
    actual_state = state or secrets.token_urlsafe(16)
    cache.set(f"oauth:state:{actual_state}", "1", ttl=600)

    url = wechat_oauth.get_qrconnect_url(
        redirect_uri=redirect_uri,
        state=actual_state,
    )

    return success_response(data={
        "qrconnect_url": url,
        "state": actual_state,
    })


@router.post("/wechat/login")
async def wechat_login(
    request: WechatLoginRequest,
    db: Session = Depends(get_db),
):
    """微信网页授权登录"""
    # state 校验（防登录 CSRF）：必须是 authorize-url/qrconnect-url 签发的一次性 state
    if not request.state or not cache.get(f"oauth:state:{request.state}"):
        raise HTTPException(status_code=400, detail="state 无效或已过期，请重新发起授权")
    cache.delete(f"oauth:state:{request.state}")  # 一次性消费

    try:
        # 获取access_token
        token_info = wechat_oauth.get_access_token(request.code)
        openid = token_info["openid"]
        access_token = token_info["access_token"]
        unionid = token_info.get("unionid")

        # 获取用户信息
        try:
            user_info = wechat_oauth.get_userinfo(access_token, openid)
        except Exception:
            user_info = {"openid": openid, "unionid": unionid}

    except Exception as e:
        raise HTTPException(status_code=400, detail="微信授权失败，请重试")

    # 查找或创建用户
    user = _find_or_create_user(
        db=db,
        provider="wechat",
        openid=openid,
        unionid=unionid,
        user_info=user_info,
    )

    # 生成JWT
    jwt_token = create_access_token(data={"sub": str(user.id)})

    return success_response(data={
        "access_token": jwt_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "nickname": user.nickname,
            "avatar_url": user.avatar_url,
            "vip_level": user.vip_level,
        },
    })


@router.post("/wechat/miniapp-login")
async def miniapp_login(
    request: MiniAppLoginRequest,
    db: Session = Depends(get_db),
):
    """微信小程序登录"""
    try:
        # code换取session
        session_info = wechat_mp.code_to_session(request.code)
        openid = session_info["openid"]
        unionid = session_info.get("unionid")
        session_key = session_info["session_key"]

    except Exception as e:
        raise HTTPException(status_code=400, detail="小程序登录失败，请重试")

    # 如果有手机号code，获取手机号
    phone_number = None
    if request.phone_code:
        try:
            phone_number = wechat_mp.get_phone_number(request.phone_code)
        except Exception:
            pass

    # 查找或创建用户
    user = _find_or_create_user(
        db=db,
        provider="wechat_miniapp",
        openid=openid,
        unionid=unionid,
        user_info={"openid": openid, "unionid": unionid},
        phone=phone_number,
    )

    # 生成JWT
    jwt_token = create_access_token(data={"sub": str(user.id)})

    return success_response(data={
        "access_token": jwt_token,
        "token_type": "bearer",
        "openid": openid,
        "user": {
            "id": user.id,
            "username": user.username,
            "nickname": user.nickname,
            "avatar_url": user.avatar_url,
            "vip_level": user.vip_level,
        },
    })


@router.post("/bind")
async def bind_oauth_account(
    request: BindAccountRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """绑定第三方账号"""
    if request.provider == "wechat":
        try:
            token_info = wechat_oauth.get_access_token(request.code)
            openid = token_info["openid"]
            unionid = token_info.get("unionid")
        except Exception as e:
            raise HTTPException(status_code=400, detail="绑定失败，请重试")

        # 检查是否已被其他用户绑定
        existing_user = db.query(User).filter(
            User.wechat_openid == openid
        ).first()

        if existing_user and existing_user.id != current_user.id:
            raise HTTPException(status_code=400, detail="该微信已被其他账号绑定")

        # 绑定
        current_user.wechat_openid = openid
        if unionid:
            current_user.wechat_unionid = unionid

    else:
        raise HTTPException(status_code=400, detail="不支持的登录方式")

    db.commit()

    return success_response(message="绑定成功")


@router.post("/unbind")
async def unbind_oauth_account(
    provider: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """解绑第三方账号"""
    # 确保至少有一种登录方式
    if not current_user.hashed_password:
        raise HTTPException(status_code=400, detail="请先设置密码后再解绑")

    if provider == "wechat":
        current_user.wechat_openid = None
        current_user.wechat_unionid = None
    else:
        raise HTTPException(status_code=400, detail="不支持的登录方式")

    db.commit()

    return success_response(message="解绑成功")


def _find_or_create_user(
    db: Session,
    provider: str,
    openid: str,
    unionid: Optional[str] = None,
    user_info: Optional[dict] = None,
    phone: Optional[str] = None,
) -> User:
    """查找或创建用户"""

    # 先通过unionid查找（跨平台统一）
    if unionid:
        user = db.query(User).filter(User.wechat_unionid == unionid).first()
        if user:
            return user

    # 通过openid查找
    if provider == "wechat" or provider == "wechat_miniapp":
        user = db.query(User).filter(User.wechat_openid == openid).first()
        if user:
            return user

    # 创建新用户
    user_info = user_info or {}

    # 生成唯一用户名
    timestamp = int(time.time() * 1000)
    username = f"wx_{timestamp}_{openid[:8]}"

    # 随机密码（第三方登录用户）
    random_password = secrets.token_urlsafe(16)

    user = User(
        username=username,
        email=f"{username}@xingyu.local",  # 临时邮箱
        hashed_password=get_password_hash(random_password),
        nickname=user_info.get("nickname", f"星语用户{timestamp % 10000}"),
        avatar_url=user_info.get("headimgurl") or user_info.get("avatar_url"),
        wechat_openid=openid,
        wechat_unionid=unionid,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user
