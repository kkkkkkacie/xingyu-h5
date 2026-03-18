"""
生肖运势API接口
提供12生肖的运势查询服务
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date

from app.models.chinese_zodiac import (
    ChineseZodiac,
    get_zodiac_info,
    get_all_zodiacs,
    get_zodiac_by_year,
    get_zodiac_emoji
)
from app.calculators.chinese_zodiac_calculator import (
    calculate_chinese_zodiac_fortune,
    FortunePeriod
)


router = APIRouter(prefix="/api/v1/chinese-zodiac", tags=["生肖运势"])


# ==================== 请求模型 ====================

class ChineseZodiacFortuneRequest(BaseModel):
    """生肖运势请求"""
    zodiac: str = Field(..., description="生肖 (rat/ox/tiger...)")
    period: Optional[str] = Field("today", description="周期 (today/week/month)")


class ChineseZodiacByYearRequest(BaseModel):
    """根据出生年份获取生肖运势"""
    birth_year: int = Field(..., ge=1900, le=2100, description="出生年份")
    period: Optional[str] = Field("today", description="周期 (today/week/month)")


# ==================== 响应模型 ====================

class ChineseZodiacInfoResponse(BaseModel):
    """生肖信息响应"""
    zodiac: str
    name: str
    english_name: str
    order: int
    year_range: List[str]
    element: str
    yin_yang: str
    personality: dict
    traits: dict
    compatibility: dict
    lucky_items: dict
    emoji: str


class FortuneCategoryResponse(BaseModel):
    """运势分类响应"""
    score: int
    stars: str
    description: str


class ChineseZodiacFortuneResponse(BaseModel):
    """生肖运势响应"""
    zodiac: str
    zodiac_name: str
    emoji: str
    date: Optional[str] = None
    week_start: Optional[str] = None
    week_end: Optional[str] = None
    month: Optional[str] = None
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

@router.get("/zodiacs", response_model=List[ChineseZodiacInfoResponse])
async def get_all_chinese_zodiacs():
    """
    获取所有12生肖信息

    返回12生肖的基本信息、性格、配对等
    """
    zodiacs = get_all_zodiacs()
    result = []

    for zodiac in zodiacs:
        info = get_zodiac_info(zodiac)
        result.append({
            "zodiac": zodiac.value,
            "name": info.get("name"),
            "english_name": info.get("english_name"),
            "order": info.get("order"),
            "year_range": info.get("year_range", []),
            "element": info.get("element"),
            "yin_yang": info.get("yin_yang"),
            "personality": info.get("personality", {}),
            "traits": info.get("traits", {}),
            "compatibility": info.get("compatibility", {}),
            "lucky_items": info.get("lucky_items", {}),
            "emoji": get_zodiac_emoji(zodiac)
        })

    return result


@router.get("/zodiacs/{zodiac}", response_model=ChineseZodiacInfoResponse)
async def get_chinese_zodiac_info(zodiac: str):
    """
    获取单个生肖详细信息

    - **zodiac**: 生肖标识 (rat/ox/tiger/rabbit/dragon/snake/horse/goat/monkey/rooster/dog/pig)
    """
    try:
        chinese_zodiac = ChineseZodiac(zodiac)
        info = get_zodiac_info(chinese_zodiac)

        return {
            "zodiac": zodiac,
            "name": info.get("name"),
            "english_name": info.get("english_name"),
            "order": info.get("order"),
            "year_range": info.get("year_range", []),
            "element": info.get("element"),
            "yin_yang": info.get("yin_yang"),
            "personality": info.get("personality", {}),
            "traits": info.get("traits", {}),
            "compatibility": info.get("compatibility", {}),
            "lucky_items": info.get("lucky_items", {}),
            "emoji": get_zodiac_emoji(chinese_zodiac)
        }
    except ValueError:
        raise HTTPException(status_code=400, detail=f"无效的生肖标识: {zodiac}")


@router.get("/from-year", response_model=ChineseZodiacFortuneResponse)
async def get_fortune_by_year(
    birth_year: int = Query(..., ge=1900, le=2100, description="出生年份"),
    period: str = Query("today", description="周期 (today/week/month)")
):
    """
    根据出生年份获取生肖运势

    自动计算生肖并返回运势
    """
    # 根据年份获取生肖
    zodiac = get_zodiac_by_year(birth_year)
    if zodiac is None:
        raise HTTPException(status_code=400, detail="无效的年份")

    # 计算运势
    return await calculate_fortune_internal(zodiac.value, period)


@router.post("/fortune", response_model=ChineseZodiacFortuneResponse)
async def get_chinese_zodiac_fortune(
    request: ChineseZodiacFortuneRequest
):
    """
    查询生肖运势

    - **zodiac**: 生肖 (rat/ox/tiger等)
    - **period**: 运势周期
      - today: 今日运势
      - week: 本周运势
      - month: 本月运势
    """
    return await calculate_fortune_internal(request.zodiac, request.period)


@router.get("/fortune/{zodiac}", response_model=ChineseZodiacFortuneResponse)
async def get_chinese_zodiac_fortune_by_zodiac(
    zodiac: str,
    period: str = Query("today", description="周期 (today/week/month)")
):
    """
    查询指定生肖运势

    - **zodiac**: 生肖标识
    - **period**: 运势周期 (today/week/month)
    """
    return await calculate_fortune_internal(zodiac, period)


@router.get("/today/{zodiac}", response_model=ChineseZodiacFortuneResponse)
async def get_today_fortune(
    zodiac: str
):
    """
    获取今日运势快捷接口

    - **zodiac**: 生肖标识
    """
    return await calculate_fortune_internal(zodiac, "today")


@router.get("/week/{zodiac}", response_model=ChineseZodiacFortuneResponse)
async def get_weekly_fortune(
    zodiac: str
):
    """
    获取本周运势快捷接口

    - **zodiac**: 生肖标识
    """
    return await calculate_fortune_internal(zodiac, "week")


@router.get("/month/{zodiac}", response_model=ChineseZodiacFortuneResponse)
async def get_monthly_fortune(
    zodiac: str
):
    """
    获取本月运势快捷接口

    - **zodiac**: 生肖标识
    """
    return await calculate_fortune_internal(zodiac, "month")


async def calculate_fortune_internal(zodiac: str, period: str) -> dict:
    """内部运势计算函数"""
    try:
        chinese_zodiac = ChineseZodiac(zodiac)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"无效的生肖标识: {zodiac}")

    # 映射周期
    period_mapping = {
        "today": FortunePeriod.TODAY,
        "week": FortunePeriod.WEEK,
        "month": FortunePeriod.MONTH
    }

    fortune_period = period_mapping.get(period, FortunePeriod.TODAY)

    try:
        result = calculate_chinese_zodiac_fortune(chinese_zodiac, fortune_period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"运势计算失败: {str(e)}")
