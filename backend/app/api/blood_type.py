"""
血型运势API接口
提供A/B/AB/O四种血型的运势查询服务
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional, List

from app.models.blood_type import (
    BloodType,
    get_blood_type_info,
    get_all_blood_types,
    get_blood_type_emoji,
    get_blood_type_display_name
)
from app.calculators.blood_type_calculator import (
    calculate_blood_type_fortune,
    FortunePeriod
)


router = APIRouter(prefix="/api/v1/blood-type", tags=["血型运势"])


# ==================== 请求模型 ====================

class BloodTypeFortuneRequest(BaseModel):
    """血型运势请求"""
    blood_type: str = Field(..., description="血型 (a/b/ab/o)")
    period: Optional[str] = Field("today", description="周期 (today/week/month)")


# ==================== 响应模型 ====================

class BloodTypeInfoResponse(BaseModel):
    """血型信息响应"""
    blood_type: str
    name: str
    english_name: str
    antigen: List[str]
    antibody: List[str]
    allele: str
    population: str
    personality: dict
    traits: dict
    compatibility: dict
    diet: dict
    health: dict
    career: List[str]
    lucky_items: dict
    emoji: str


class FortuneCategoryResponse(BaseModel):
    """运势分类响应"""
    score: int
    stars: str
    description: str


class BloodTypeFortuneResponse(BaseModel):
    """血型运势响应"""
    blood_type: str
    blood_type_name: str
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
    personality_tip: str
    health_tip: str
    daily_fortunes: Optional[List[dict]] = None
    weekly_highlights: Optional[List[str]] = None
    monthly_advice: Optional[List[str]] = None
    lucky_dates: Optional[List[str]] = None


# ==================== API端点 ====================

@router.get("/types", response_model=List[BloodTypeInfoResponse])
async def get_all_blood_types():
    """
    获取所有4种血型信息

    返回A/B/AB/O四种血型的基本信息、性格、配对、饮食建议等
    """
    blood_types = get_all_blood_types()
    result = []

    for bt in blood_types:
        info = get_blood_type_info(bt)
        result.append({
            "blood_type": bt.value,
            "name": info.get("name"),
            "english_name": info.get("english_name"),
            "antigen": info.get("antigen", []),
            "antibody": info.get("antibody", []),
            "allele": info.get("allele"),
            "population": info.get("population"),
            "personality": info.get("personality", {}),
            "traits": info.get("traits", {}),
            "compatibility": info.get("compatibility", {}),
            "diet": info.get("diet", {}),
            "health": info.get("health", {}),
            "career": info.get("career", []),
            "lucky_items": info.get("lucky_items", {}),
            "emoji": get_blood_type_emoji(bt)
        })

    return result


@router.get("/types/{blood_type}", response_model=BloodTypeInfoResponse)
async def get_blood_type_info_endpoint(blood_type: str):
    """
    获取单个血型详细信息

    - **blood_type**: 血型标识 (a/b/ab/o)
    """
    try:
        bt = BloodType(blood_type)
        info = get_blood_type_info(bt)

        return {
            "blood_type": blood_type,
            "name": info.get("name"),
            "english_name": info.get("english_name"),
            "antigen": info.get("antigen", []),
            "antibody": info.get("antibody", []),
            "allele": info.get("allele"),
            "population": info.get("population"),
            "personality": info.get("personality", {}),
            "traits": info.get("traits", {}),
            "compatibility": info.get("compatibility", {}),
            "diet": info.get("diet", {}),
            "health": info.get("health", {}),
            "career": info.get("career", []),
            "lucky_items": info.get("lucky_items", {}),
            "emoji": get_blood_type_emoji(bt)
        }
    except ValueError:
        raise HTTPException(status_code=400, detail=f"无效的血型标识: {blood_type}")


@router.post("/fortune", response_model=BloodTypeFortuneResponse)
async def get_blood_type_fortune(
    request: BloodTypeFortuneRequest
):
    """
    查询血型运势

    - **blood_type**: 血型 (a/b/ab/o)
    - **period**: 运势周期
      - today: 今日运势
      - week: 本周运势
      - month: 本月运势
    """
    return await calculate_fortune_internal(request.blood_type, request.period)


@router.get("/fortune/{blood_type}", response_model=BloodTypeFortuneResponse)
async def get_blood_type_fortune_by_type(
    blood_type: str,
    period: str = Query("today", description="周期 (today/week/month)")
):
    """
    查询指定血型运势

    - **blood_type**: 血型标识 (a/b/ab/o)
    - **period**: 运势周期 (today/week/month)
    """
    return await calculate_fortune_internal(blood_type, period)


@router.get("/today/{blood_type}", response_model=BloodTypeFortuneResponse)
async def get_today_fortune(
    blood_type: str
):
    """
    获取今日运势快捷接口

    - **blood_type**: 血型标识 (a/b/ab/o)
    """
    return await calculate_fortune_internal(blood_type, "today")


@router.get("/week/{blood_type}", response_model=BloodTypeFortuneResponse)
async def get_weekly_fortune(
    blood_type: str
):
    """
    获取本周运势快捷接口

    - **blood_type**: 血型标识 (a/b/ab/o)
    """
    return await calculate_fortune_internal(blood_type, "week")


@router.get("/month/{blood_type}", response_model=BloodTypeFortuneResponse)
async def get_monthly_fortune(
    blood_type: str
):
    """
    获取本月运势快捷接口

    - **blood_type**: 血型标识 (a/b/ab/o)
    """
    return await calculate_fortune_internal(blood_type, "month")


async def calculate_fortune_internal(blood_type: str, period: str) -> dict:
    """内部运势计算函数"""
    try:
        bt = BloodType(blood_type)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"无效的血型标识: {blood_type}")

    # 映射周期
    period_mapping = {
        "today": FortunePeriod.TODAY,
        "week": FortunePeriod.WEEK,
        "month": FortunePeriod.MONTH
    }

    fortune_period = period_mapping.get(period, FortunePeriod.TODAY)

    try:
        result = calculate_blood_type_fortune(bt, fortune_period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"运势计算失败: {str(e)}")
