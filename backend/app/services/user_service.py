"""
用户服务
处理用户资料查询、更新、密码修改和账号删除
"""
from typing import Optional
from datetime import date
from sqlalchemy.orm import Session

from app.models.user import User
from app.core.security import verify_password, get_password_hash
from app.core.cache import cache_manager


class UserService:
    """用户服务"""

    def __init__(self, db: Session):
        self.db = db

    def get_profile(self, user_id: int) -> Optional[User]:
        """
        获取用户资料

        Args:
            user_id: 用户ID

        Returns:
            用户对象，不存在返回None
        """
        # 尝试从缓存获取
        cache_key = f"user_profile:{user_id}"
        cached = cache_manager.get(cache_key)
        if cached:
            return cached

        user = self.db.query(User).filter(User.id == user_id).first()
        if user:
            # 缓存5分钟
            cache_manager.set(cache_key, user, ttl=300)
        return user

    def update_profile(self, user_id: int, **kwargs) -> Optional[User]:
        """
        更新用户资料

        Args:
            user_id: 用户ID
            **kwargs: 可更新字段（nickname, avatar_url, bio, gender, birthday）

        Returns:
            更新后的用户对象，不存在返回None
        """
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            return None

        # 允许更新的字段
        updatable_fields = ["nickname", "avatar_url", "bio", "gender"]

        for field in updatable_fields:
            if field in kwargs and kwargs[field] is not None:
                setattr(user, field, kwargs[field])

        # birthday 需要特殊处理：字符串转 date
        if "birthday" in kwargs and kwargs["birthday"] is not None:
            try:
                user.birthday = date.fromisoformat(kwargs["birthday"])
            except (ValueError, TypeError):
                raise ValueError("生日格式无效，请使用 YYYY-MM-DD 格式")

        self.db.commit()
        self.db.refresh(user)

        # 清除缓存
        cache_manager.delete(f"user_profile:{user_id}")
        cache_manager.delete(f"vip_info:{user_id}")

        return user

    def change_password(
        self,
        user_id: int,
        old_password: str,
        new_password: str,
    ) -> bool:
        """
        修改密码

        Args:
            user_id: 用户ID
            old_password: 旧密码
            new_password: 新密码

        Returns:
            成功返回True

        Raises:
            ValueError: 旧密码错误或用户不存在
        """
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise ValueError("用户不存在")

        # 第三方登录用户可能没有密码
        if not user.hashed_password:
            raise ValueError("当前账号使用第三方登录，无法修改密码")

        # 验证旧密码
        if not verify_password(old_password, user.hashed_password):
            raise ValueError("旧密码错误")

        # 设置新密码
        user.hashed_password = get_password_hash(new_password)
        self.db.commit()

        return True

    def delete_account(self, user_id: int) -> bool:
        """
        删除账号（软删除：设置为不活跃）

        Args:
            user_id: 用户ID

        Returns:
            成功返回True

        Raises:
            ValueError: 用户不存在
        """
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise ValueError("用户不存在")

        user.is_active = False
        self.db.commit()

        return True
