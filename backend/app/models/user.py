from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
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

    # 关系
    ai_interpretations = relationship("AIInterpretation", back_populates="user")

    def __repr__(self):
        return f"<User {self.username}>"
