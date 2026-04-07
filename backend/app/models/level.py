"""用户等级系统"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base


class UserLevel(Base):
    """用户等级配置"""
    __tablename__ = "user_levels"

    id = Column(Integer, primary_key=True, index=True)
    level = Column(Integer, unique=True, nullable=False, comment="等级")
    name = Column(String(50), nullable=False, comment="等级名称")
    min_points = Column(Integer, default=0, comment="所需最低积分")
    max_points = Column(Integer, nullable=True, comment="积分上限")
    icon = Column(String(20), comment="等级图标emoji")
    color = Column(String(20), comment="等级颜色")
    benefits = Column(String(500), comment="等级权益描述")
    discount = Column(Integer, default=0, comment="VIP购买折扣(百分比)")


class LevelReward(Base):
    """等级升级奖励"""
    __tablename__ = "level_rewards"

    id = Column(Integer, primary_key=True, index=True)
    level = Column(Integer, nullable=False, comment="奖励等级")
    reward_type = Column(String(50), comment="奖励类型: points, vip_days, gift")
    reward_value = Column(Integer, comment="奖励值")
    description = Column(String(200), comment="奖励描述")


class UserExperience(Base):
    """用户经验记录"""
    __tablename__ = "user_experience"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False, comment="用户ID")
    points = Column(Integer, default=0, comment="当前积分")
    level = Column(Integer, default=1, comment="当前等级")
    experience = Column(Integer, default=0, comment="当前经验值")
    checkin_streak = Column(Integer, default=0, comment="连续签到天数")
    total_checkin = Column(Integer, default=0, comment="总签到天数")
    astrolabe_count = Column(Integer, default=0, comment="命盘数量")
    fortune_count = Column(Integer, default=0, comment="运势查询次数")
    marriage_count = Column(Integer, default=0, comment="合婚次数")
    ai_count = Column(Integer, default=0, comment="AI解读次数")
    last_checkin_date = Column(DateTime(timezone=True), comment="最后签到日期")
    updated_at = Column(DateTime(timezone=True), comment="更新时间")
