from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=True)  # 改为可空，支持第三方登录
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)  # 改为可空，支持第三方登录
    phone = Column(String(20), unique=True, index=True, nullable=True, comment="手机号")
    is_active = Column(Boolean, default=True)
    role = Column(String(20), default="user", comment="角色: user/admin")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 个人资料
    nickname = Column(String(50), comment="显示昵称")
    avatar_url = Column(String(500), comment="头像URL")
    bio = Column(Text, comment="个人简介")
    gender = Column(String(10), comment="性别: 男/女/保密")
    birthday = Column(Date, comment="生日")

    # 积分和会员
    points = Column(Integer, default=0, comment="积分")
    vip_level = Column(Integer, default=0, comment="VIP等级: 0=普通, 1=月卡, 2=季卡, 3=年卡")
    vip_expires_at = Column(DateTime(timezone=True), comment="VIP过期时间")

    # 第三方登录
    wechat_openid = Column(String(64), unique=True, index=True, nullable=True, comment="微信OpenID")
    wechat_unionid = Column(String(64), unique=True, index=True, nullable=True, comment="微信UnionID")
    qq_openid = Column(String(64), unique=True, index=True, nullable=True, comment="QQ OpenID")

    # 邮箱验证
    email_verified = Column(Boolean, default=False, comment="邮箱是否已验证")
    phone_verified = Column(Boolean, default=False, comment="手机是否已验证")

    # 关系
    ai_interpretations = relationship("AIInterpretation", back_populates="user")

    def __repr__(self):
        return f"<User {self.username}>"
