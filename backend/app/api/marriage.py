"""八字合婚测算API"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from app.utils.bazi import calculate_bazi, analyze_marriage_compatibility


class MarriageRequest(BaseModel):
    birthday1: str  # 甲方生日 YYYY-MM-DD
    hour1: int       # 甲方时辰 (0-11)
    gender1: str    # 甲方性别 ('男' 或 '女')
    birthday2: str  # 乙方生日 YYYY-MM-DD
    hour2: int       # 乙方时辰 (0-11)
    gender2: str    # 乙方性别 ('男' 或 '女')


router = APIRouter()


@router.post("/calculate")
def calculate_marriage(data: MarriageRequest):
    """
    八字合婚测算

    计算两人的八字并分析婚姻匹配度
    """
    try:
        # 计算甲方八字
        bazi1 = calculate_bazi(
            data.birthday1,
            data.hour1,
            data.gender1
        )

        # 计算乙方八字
        bazi2 = calculate_bazi(
            data.birthday2,
            data.hour2,
            data.gender2
        )

        # 分析匹配度
        compatibility = analyze_marriage_compatibility(
            bazi1, bazi2,
            data.gender1,
            data.gender2
        )

        return compatibility

    except ValueError as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"输入格式错误: {str(e)}")
    except Exception as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=f"计算失败: {str(e)}")


@router.post("/bazi")
def calculate_single_bazi(birthday: str, hour: int, gender: str):
    """
    单人八字计算

    计算单人的八字信息
    """
    try:
        bazi = calculate_bazi(birthday, hour, gender)
        return bazi
    except ValueError as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"输入格式错误: {str(e)}")
    except Exception as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=f"计算失败: {str(e)}")
