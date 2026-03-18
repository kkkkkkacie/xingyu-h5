from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Astrolabe(Base):
    __tablename__ = "astrolabes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)  # 命盘名称
    birthday = Column(String, nullable=False)  # 出生日期
    hour = Column(Integer, nullable=False)  # 出生时辰
    gender = Column(String, nullable=False)  # 性别
    data = Column(JSON, nullable=True)  # 完整的命盘数据
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 关系
    user = relationship("User", backref="astrolabes")
    ai_interpretations = relationship("AIInterpretation", back_populates="astrolabe")

    def __repr__(self):
        return f"<Astrolabe {self.name}>"
