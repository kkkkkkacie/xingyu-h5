"""
塔罗占卜API接口
提供各种牌阵的占卜服务
"""

import random
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

from app.core.deps import get_current_user
from app.models.user import User
from app.models.tarot import get_all_cards as _get_all_cards, get_card_by_id as _get_card_by_id
from app.calculators.tarot_calculator import (
    calculate_tarot_reading,
    SpreadType,
)


router = APIRouter(prefix="/api/v1/tarot", tags=["tarot"])


# ==================== 请求模型 ====================

class SingleCardRequest(BaseModel):
    """单张牌阵请求"""
    question: Optional[str] = Field("", description="占卜问题")


class ThreeCardRequest(BaseModel):
    """三张牌阵请求"""
    question: Optional[str] = Field("", description="占卜问题")
    spread_type: Optional[str] = Field(
        "three",
        description="牌阵类型: three(时间牌阵), love(爱情), career(事业)"
    )


class CelticCrossRequest(BaseModel):
    """凯尔特十字请求"""
    question: Optional[str] = Field("", description="占卜问题")


# ==================== 响应模型 ====================

class TarotCardResponse(BaseModel):
    """单张塔罗牌响应"""
    id: int
    name: str
    number: int
    orientation: str
    keywords: List[str]
    meaning: str
    symbolism: str
    element: Optional[str] = None
    planet: Optional[str] = None
    zodiac: Optional[str] = None


class CardPositionResponse(BaseModel):
    """牌位响应"""
    position: str
    card: TarotCardResponse


class TarotReadingResponse(BaseModel):
    """塔罗占卜响应"""
    spread_type: str
    question: Optional[str] = None
    cards_drawn: List[CardPositionResponse]
    interpretation: dict
    timestamp: str


class TarotOverviewResponse(BaseModel):
    """塔罗功能概览响应"""
    available_spreads: List[dict]
    total_cards: int
    description: str


# ==================== API端点 ====================

@router.get("/overview", response_model=TarotOverviewResponse)
async def get_tarot_overview():
    """
    获取塔罗占卜功能概览

    返回可用的牌阵类型和基本信息
    """
    return {
        "available_spreads": [
            {
                "id": "single",
                "name": "单张牌阵",
                "description": "快速获取核心信息和指导",
                "cards_count": 1,
                "difficulty": "简单",
                "recommended_for": ["日常占卜", "快速指引", "单问题咨询"]
            },
            {
                "id": "three",
                "name": "时间牌阵",
                "description": "揭示过去、现在和未来的发展脉络",
                "cards_count": 3,
                "difficulty": "中等",
                "recommended_for": ["时间线分析", "发展趋势", "因果解读"]
            },
            {
                "id": "love",
                "name": "爱情牌阵",
                "description": "分析感情关系中各方的状态",
                "cards_count": 3,
                "difficulty": "中等",
                "recommended_for": ["感情咨询", "关系分析", "爱情预测"]
            },
            {
                "id": "career",
                "name": "事业牌阵",
                "description": "分析事业现状、挑战和建议",
                "cards_count": 3,
                "difficulty": "中等",
                "recommended_for": ["职业规划", "工作困扰", "事业发展"]
            },
            {
                "id": "celtic_cross",
                "name": "凯尔特十字",
                "description": "深度全面的问题分析",
                "cards_count": 10,
                "difficulty": "复杂",
                "recommended_for": ["深度分析", "复杂问题", "全面解读"]
            },
        ],
        "total_cards": 22,
        "description": "塔罗占卜使用22张大阿尔卡纳牌，通过牌阵和解读帮助你获得洞察和指导"
    }


@router.post("/single", response_model=TarotReadingResponse)
async def single_card_reading(
    request: SingleCardRequest,
    current_user: Optional[User] = Depends(get_current_user)
):
    """
    单张牌阵占卜

    最简单快速的牌阵，适合日常占卜和快速获取指导
    """
    try:
        result = calculate_tarot_reading(
            spread_type=SpreadType.SINGLE,
            question=request.question,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail="占卜失败，请稍后重试")


@router.post("/three", response_model=TarotReadingResponse)
async def three_card_reading(
    request: ThreeCardRequest,
    current_user: Optional[User] = Depends(get_current_user)
):
    """
    三张牌阵占卜

    - three: 时间牌阵（过去-现在-未来）
    - love: 爱情牌阵（你的感受-对方感受-关系走向）
    - career: 事业牌阵（现状-挑战-建议）
    """
    try:
        # 验证牌阵类型
        valid_spreads = ["three", "love", "career"]
        if request.spread_type and request.spread_type not in valid_spreads:
            raise HTTPException(
                status_code=400,
                detail=f"无效的牌阵类型。可选: {', '.join(valid_spreads)}"
            )

        result = calculate_tarot_reading(
            spread_type=SpreadType.THREE,
            question=request.question,
            specialization=request.spread_type,
        )
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="占卜失败，请稍后重试")


@router.post("/celtic-cross", response_model=TarotReadingResponse)
async def celtic_cross_reading(
    request: CelticCrossRequest,
    current_user: Optional[User] = Depends(get_current_user)
):
    """
    凯尔特十字牌阵占卜

    最复杂的牌阵，从10个维度全面分析问题
    适合需要深入探讨的复杂问题
    """
    try:
        result = calculate_tarot_reading(
            spread_type=SpreadType.CELTIC_CROSS,
            question=request.question,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail="占卜失败，请稍后重试")


@router.get("/cards", response_model=List[TarotCardResponse])
async def get_all_cards():
    """
    获取所有塔罗牌信息
    返回22张大阿尔卡纳牌的基本信息
    """
    return get_all_cards()

    cards = get_all_cards()
    return [card.to_dict() for card in cards]


@router.get("/cards/{card_id}", response_model=TarotCardResponse)
async def get_card_info(card_id: int):
    """
    获取单张塔罗牌的详细信息

    - **card_id**: 塔罗牌ID (0-21)
    """
    card = _get_card_by_id(card_id)
    if not card:
        raise HTTPException(status_code=404, detail=f"未找到ID为{card_id}的塔罗牌")

    return card
    return card.to_dict()


@router.get("/random-daily", response_model=TarotReadingResponse)
async def random_daily_card(
    current_user: Optional[User] = Depends(get_current_user)
):
    """
    每日一卡

    随机抽取一张塔罗牌作为今日指引
    适合日常冥想和反思
    """
    try:
    # random imported at module level
        questions = [
            "今天需要注意什么？",
            "今天的能量如何？",
            "今天给我的启示是什么？",
            "今天应该如何把握机会？",
        ]
        question = random.choice(questions)

        result = calculate_tarot_reading(
            spread_type=SpreadType.SINGLE,
            question=question,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail="占卜失败，请稍后重试")
