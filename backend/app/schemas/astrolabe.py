from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Dict, Any


class AstrolabeBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    birthday: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    hour: int = Field(..., ge=0, le=23)
    # gender 会拼入 AI prompt，必须白名单枚举，防指令注入（兼容中文与英文取值）
    gender: str = Field(..., pattern="^(男|女|male|female)$")


class AstrolabeCreate(AstrolabeBase):
    pass


class AstrolabeResponse(AstrolabeBase):
    id: int
    user_id: int
    data: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AstrolabeCalculate(BaseModel):
    birthday: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    hour: int = Field(..., ge=0, le=23)
    gender: str = Field(..., pattern="^(男|女|male|female)$")
