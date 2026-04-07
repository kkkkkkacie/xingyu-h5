"""每日运势数据模型"""
from sqlalchemy import Column, Integer, String, Date, DateTime, JSON, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base


class DailyFortune(Base):
    """每日运势表"""
    __tablename__ = "daily_fortunes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    astrolabe_id = Column(Integer, ForeignKey("astrolabes.id"), nullable=False)
    date = Column(Date, nullable=False)  # 运势日期
    data = Column(JSON, nullable=False)  # 运势数据（JSON格式）
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # 唯一约束：每个用户每天只能有一条运势记录
    __table_args__ = (
        UniqueConstraint('user_id', 'date', name='unique_user_date'),
    )
