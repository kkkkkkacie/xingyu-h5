"""AI解读模型"""
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base


class AIInterpretation(Base):
    """AI命理解读记录"""

    __tablename__ = "ai_interpretations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    astrolabe_id = Column(Integer, ForeignKey("astrolabes.id"), nullable=False)

    # 解读内容
    interpretation = Column(Text, nullable=False)

    # 元数据
    model_version = Column(String(50), default="glm-5-turbo")  # AI模型版本（GLM-5系列: glm-5/glm-5.1/glm-5-turbo, GLM-4系列: glm-4-plus/glm-4-flash等）
    prompt_tokens = Column(Integer, default=0)  # 提示词token数
    completion_tokens = Column(Integer, default=0)  # 完成token数
    total_tokens = Column(Integer, default=0)  # 总token数

    # 用户反馈
    rating = Column(Integer, default=None)  # 用户评分 1-5
    feedback = Column(String(500), default=None)  # 用户反馈

    # 状态
    status = Column(String(20), default="completed")  # completed, failed, pending

    # 时间戳
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now())

    # 关系
    user = relationship("User", back_populates="ai_interpretations")
    astrolabe = relationship("Astrolabe", back_populates="ai_interpretations")

    def to_dict(self):
        """转换为字典"""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "astrolabe_id": self.astrolabe_id,
            "interpretation": self.interpretation,
            "model_version": self.model_version,
            "rating": self.rating,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
