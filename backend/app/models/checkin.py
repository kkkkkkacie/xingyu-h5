"""用户签到模型"""
from datetime import date, datetime
from sqlalchemy import Column, Integer, String, Date, Boolean, DateTime, ForeignKey, UniqueConstraint
from app.core.database import Base


class CheckIn(Base):
    """每日签到记录"""
    __tablename__ = "check_ins"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, comment="用户ID")
    check_in_date = Column(Date, nullable=False, comment="签到日期")
    consecutive_days = Column(Integer, default=0, comment="连续签到天数")
    reward_points = Column(Integer, default=0, comment="奖励积分")
    has_signed = Column(Boolean, default=False, comment="今日是否已签到")
    created_at = Column(DateTime, default=lambda: datetime.now(), comment="创建时间")

    __table_args__ = (
        UniqueConstraint('user_id', 'check_in_date', name='unique_user_checkin_date'),
    )

    class Config:
        from_attributes = True


class CheckInReward(Base):
    """签到奖励配置"""
    __tablename__ = "check_in_rewards"

    id = Column(Integer, primary_key=True, index=True)
    days = Column(Integer, unique=True, nullable=False, comment="连续天数")
    points = Column(Integer, default=0, comment="奖励积分")
    bonus_type = Column(String(50), comment="奖励类型: points, vip_days, special")
    bonus_value = Column(Integer, default=0, comment="奖励值")
    description = Column(String(200), comment="奖励描述")

    class Config:
        from_attributes = True
