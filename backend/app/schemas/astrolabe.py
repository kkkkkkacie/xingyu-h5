from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any


class AstrolabeBase(BaseModel):
    name: str
    birthday: str
    hour: int
    gender: str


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
    birthday: str
    hour: int
    gender: str
