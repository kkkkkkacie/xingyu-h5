"""
星座运势API接口
提供12星座的运势查询服务
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime

from app.models.zodiac import ZodiacSign, get_zodiac_info, get_all_zodiac_signs, get_zodiac_sign
from app.calculators.zodiac_calculator import calculate_zodiac_fortune, FortunePeriod


router = APIRouter(prefix="/api/v1/zodiac", tags=["zodiac"])


# ==================== 请求模型 ====================

class ZodiacFortuneRequest(BaseModel):
    """星座运势请求"""
    sign: str = Field(..., description="星座 (aries/taurus/gemini...)")
    period: Optional[str] = Field("today", description="周期 (today/week/month)")


class ZodiacByDateRequest(BaseModel):
    """根据日期获取星座运势"""
    birth_month: int = Field(..., ge=1, le=12, description="出生月份")
    birth_day: int = Field(..., ge=1, le=31, description="出生日期")
    period: Optional[str] = Field("today", description="周期 (today/week/month)")


# ==================== 响应模型 ====================

class ZodiacInfoResponse(BaseModel):
    """星座信息响应"""
    sign: str
    name: str
    english_name: str
    date_range: str
    element: str
    quality: str
    ruling_planet: str
    symbol: str
    color: str
    keywords: List[str]
    compatibility: List[str]
    lucky_items: dict


class FortuneCategoryResponse(BaseModel):
    """运势分类响应"""
    score: int
    stars: str
    description: str


class ZodiacFortuneResponse(BaseModel):
    """星座运势响应"""
    sign: str
    sign_name: str
    symbol: str
    color: str
    date: Optional[str] = None
    week_start: Optional[str] = None
    week_end: Optional[str] = None
    period: str
    overall: dict
    categories: dict
    lucky: dict
    advice: str
    daily_fortunes: Optional[List[dict]] = None
    weekly_highlights: Optional[List[str]] = None
    monthly_advice: Optional[List[str]] = None
    lucky_dates: Optional[List[str]] = None


# ==================== API端点 ====================

@router.get("/signs", response_model=List[ZodiacInfoResponse])
async def get_all_zodiac_signs():
    """
    获取所有12星座信息

    返回12星座的基本信息、特征、配对等
    """
    signs = get_all_zodiac_signs()
    result = []

    for sign in signs:
        info = get_zodiac_info(sign)
        result.append({
            "sign": sign.value,
            "name": info.get("name"),
            "english_name": info.get("english_name"),
            "date_range": info.get("date_range"),
            "element": info.get("element"),
            "quality": info.get("quality"),
            "ruling_planet": info.get("ruling_planet"),
            "symbol": info.get("symbol"),
            "color": info.get("color"),
            "keywords": info.get("keywords", []),
            "compatibility": info.get("compatibility", []),
            "lucky_items": info.get("lucky_items", {})
        })

    return result


@router.get("/signs/{sign}", response_model=ZodiacInfoResponse)
async def get_zodiac_sign_info(sign: str):
    """
    获取单个星座详细信息

    - **sign**: 星座标识 (aries/taurus/gemini/cancer/leo/virgo/libra/scorpio/sagittarius/capricorn/aquarius/pisces)
    """
    try:
        zodiac_sign = ZodiacSign(sign)
        info = get_zodiac_info(zodiac_sign)

        return {
            "sign": sign,
            "name": info.get("name"),
            "english_name": info.get("english_name"),
            "date_range": info.get("date_range"),
            "element": info.get("element"),
            "quality": info.get("quality"),
            "ruling_planet": info.get("ruling_planet"),
            "symbol": info.get("symbol"),
            "color": info.get("color"),
            "keywords": info.get("keywords", []),
            "compatibility": info.get("compatibility", []),
            "lucky_items": info.get("lucky_items", {})
        }
    except ValueError:
        raise HTTPException(status_code=400, detail=f"无效的星座标识: {sign}")


@router.get("/from-date", response_model=ZodiacFortuneResponse)
async def get_fortune_by_date(
    birth_month: int = Query(..., ge=1, le=12, description="出生月份"),
    birth_day: int = Query(..., ge=1, le=31, description="出生日期"),
    period: str = Query("today", description="周期 (today/week/month)")
):
    """
    根据出生日期获取星座运势

    自动计算星座并返回运势
    """
    # 根据日期获取星座
    sign = get_zodiac_sign(birth_month, birth_day)
    if sign is None:
        raise HTTPException(status_code=400, detail="无效的日期")

    # 计算运势
    return await calculate_fortune_internal(sign.value, period)


@router.post("/fortune", response_model=ZodiacFortuneResponse)
async def get_zodiac_fortune(
    request: ZodiacFortuneRequest
):
    """
    查询星座运势

    - **sign**: 星座 (aries/taurus/gemini等)
    - **period**: 运势周期
      - today: 今日运势
      - week: 本周运势
      - month: 本月运势
    """
    return await calculate_fortune_internal(request.sign, request.period)


@router.get("/fortune/{sign}", response_model=ZodiacFortuneResponse)
async def get_zodiac_fortune_by_sign(
    sign: str,
    period: str = Query("today", description="周期 (today/week/month)")
):
    """
    查询指定星座运势

    - **sign**: 星座标识
    - **period**: 运势周期 (today/week/month)
    """
    return await calculate_fortune_internal(sign, period)


@router.get("/today/{sign}", response_model=ZodiacFortuneResponse)
async def get_today_fortune(
    sign: str
):
    """
    获取今日运势快捷接口

    - **sign**: 星座标识
    """
    return await calculate_fortune_internal(sign, "today")


@router.get("/week/{sign}", response_model=ZodiacFortuneResponse)
async def get_weekly_fortune(
    sign: str
):
    """
    获取本周运势快捷接口

    - **sign**: 星座标识
    """
    return await calculate_fortune_internal(sign, "week")


@router.get("/month/{sign}", response_model=ZodiacFortuneResponse)
async def get_monthly_fortune(
    sign: str
):
    """
    获取本月运势快捷接口

    - **sign**: 星座标识
    """
    return await calculate_fortune_internal(sign, "month")


async def calculate_fortune_internal(sign: str, period: str) -> dict:
    """内部运势计算函数"""
    try:
        zodiac_sign = ZodiacSign(sign)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"无效的星座标识: {sign}")

    # 映射周期
    period_mapping = {
        "today": FortunePeriod.TODAY,
        "week": FortunePeriod.WEEK,
        "month": FortunePeriod.MONTH
    }

    fortune_period = period_mapping.get(period, FortunePeriod.TODAY)

    try:
        result = calculate_zodiac_fortune(zodiac_sign, fortune_period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"运势计算失败: {str(e)}")
