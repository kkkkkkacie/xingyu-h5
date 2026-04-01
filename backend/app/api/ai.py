"""AI命理解读API"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import List, Optional
from datetime import date, datetime, timedelta

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.core.ai import ai_service
from app.models import User, Astrolabe, AIInterpretation
from app.services.zhipu_ai_service import zhipu_service
from pydantic import BaseModel


# 请求/响应模型
class InterpretationRequest(BaseModel):
    astrolabe_id: int


class InterpretationResponse(BaseModel):
    id: int
    astrolabe_id: int
    interpretation: str
    model_version: str
    rating: Optional[int] = None
    status: str
    created_at: str


class RatingRequest(BaseModel):
    rating: int  # 1-5
    feedback: Optional[str] = None


router = APIRouter()


@router.post("/generate", response_model=InterpretationResponse)
def generate_interpretation(
    request: InterpretationRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    生成AI命理解读

    免费用户每天最多生成3次解读
    """

    # 检查今日解读次数（免费用户限制）
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_count = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id,
        AIInterpretation.created_at >= today_start
    ).count()

    # 免费用户每天限制3次
    is_vip = getattr(current_user, 'is_vip', False)
    if not is_vip and today_count >= 3:
        raise HTTPException(
            status_code=429,
            detail="今日免费解读次数已用完，请明天再来或升级VIP会员"
        )

    # 获取命盘数据
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.id == request.astrolabe_id,
        or_(
            Astrolabe.user_id == current_user.id,  # 自己的命盘
            Astrolabe.id == request.astrolabe_id   # 临时允许访问（待优化）
        )
    ).first()

    if not astrolabe:
        raise HTTPException(
            status_code=404,
            detail="命盘不存在"
        )

    # 检查是否已有解读（可选：避免重复生成）
    existing = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id,
        AIInterpretation.astrolabe_id == request.astrolabe_id,
        AIInterpretation.created_at >= today_start
    ).first()

    if existing:
        # 返回已有的解读
        return InterpretationResponse(
            id=existing.id,
            astrolabe_id=existing.astrolabe_id,
            interpretation=existing.interpretation,
            model_version=existing.model_version,
            rating=existing.rating,
            status=existing.status,
            created_at=existing.created_at.isoformat()
        )

    try:
        # 生成AI解读
        interpretation_text = ai_service.generate_interpretation(
            astrolabe.data,
            current_user.username
        )

        # 保存解读记录
        interpretation_record = AIInterpretation(
            user_id=current_user.id,
            astrolabe_id=request.astrolabe_id,
            interpretation=interpretation_text,
            model_version="glm-4-flash",
            status="completed"
        )

        db.add(interpretation_record)
        db.commit()
        db.refresh(interpretation_record)

        return InterpretationResponse(
            id=interpretation_record.id,
            astrolabe_id=interpretation_record.astrolabe_id,
            interpretation=interpretation_record.interpretation,
            model_version=interpretation_record.model_version,
            rating=interpretation_record.rating,
            status=interpretation_record.status,
            created_at=interpretation_record.created_at.isoformat()
        )

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"生成解读失败: {str(e)}"
        )


@router.get("/list", response_model=List[InterpretationResponse])
def get_interpretations(
    skip: int = 0,
    limit: int = 10,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取用户的解读列表"""

    interpretations = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id
    ).order_by(
        AIInterpretation.created_at.desc()
    ).offset(skip).limit(limit).all()

    return [
        InterpretationResponse(
            id=item.id,
            astrolabe_id=item.astrolabe_id,
            interpretation=item.interpretation,
            model_version=item.model_version,
            rating=item.rating,
            status=item.status,
            created_at=item.created_at.isoformat()
        )
        for item in interpretations
    ]


@router.get("/{interpretation_id}", response_model=InterpretationResponse)
def get_interpretation(
    interpretation_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取单个解读详情"""

    interpretation = db.query(AIInterpretation).filter(
        AIInterpretation.id == interpretation_id,
        AIInterpretation.user_id == current_user.id
    ).first()

    if not interpretation:
        raise HTTPException(
            status_code=404,
            detail="解读记录不存在"
        )

    return InterpretationResponse(
        id=interpretation.id,
        astrolabe_id=interpretation.astrolabe_id,
        interpretation=interpretation.interpretation,
        model_version=interpretation.model_version,
        rating=interpretation.rating,
        status=interpretation.status,
        created_at=interpretation.created_at.isoformat()
    )


@router.post("/{interpretation_id}/rate")
def rate_interpretation(
    interpretation_id: int,
    request: RatingRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """对解读进行评分"""

    if not 1 <= request.rating <= 5:
        raise HTTPException(
            status_code=400,
            detail="评分必须在1-5之间"
        )

    interpretation = db.query(AIInterpretation).filter(
        AIInterpretation.id == interpretation_id,
        AIInterpretation.user_id == current_user.id
    ).first()

    if not interpretation:
        raise HTTPException(
            status_code=404,
            detail="解读记录不存在"
        )

    interpretation.rating = request.rating
    interpretation.feedback = request.feedback
    db.commit()

    return {"message": "评分成功"}


@router.get("/stats/summary")
def get_interpretation_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取解读统计信息"""

    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

    # 今日解读次数
    today_count = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id,
        AIInterpretation.created_at >= today_start
    ).count()

    # 总解读次数
    total_count = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id
    ).count()

    # 免费用户剩余次数
    is_vip = getattr(current_user, 'is_vip', False)
    daily_limit = 999 if is_vip else 3
    remaining = max(0, daily_limit - today_count)

    # 平均评分
    avg_rating = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id,
        AIInterpretation.rating.isnot(None)
    ).all()

    avg_score = 0
    if avg_rating:
        avg_score = sum(item.rating for item in avg_rating) / len(avg_rating)

    return {
        "today_count": today_count,
        "total_count": total_count,
        "daily_limit": daily_limit,
        "remaining": remaining,
        "is_vip": is_vip,
        "average_rating": round(avg_score, 1)
    }


@router.delete("/{interpretation_id}")
def delete_interpretation(
    interpretation_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """删除解读记录"""

    interpretation = db.query(AIInterpretation).filter(
        AIInterpretation.id == interpretation_id,
        AIInterpretation.user_id == current_user.id
    ).first()

    if not interpretation:
        raise HTTPException(
            status_code=404,
            detail="解读记录不存在"
        )

    db.delete(interpretation)
    db.commit()

    return {"message": "删除成功"}


# ============================================================================
# 智谱 GLM-5 AI 端点
# ============================================================================

class ZhipuChatRequest(BaseModel):
    """智谱聊天请求"""
    messages: List[dict]
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = None


class ZhipuFortuneAnalysisRequest(BaseModel):
    """命理分析请求"""
    fortune_type: str  # bazi, tarot, astro等
    user_info: dict


@router.post("/zhipu/chat")
async def zhipu_chat(
    request: ZhipuChatRequest,
    current_user: User = Depends(get_current_active_user)
):
    """
    智谱 GLM-5 聊天接口
    
    用于与 AI 进行对话，可用于命理咨询、深度分析等
    """
    if not zhipu_service.is_available():
        raise HTTPException(
            status_code=503,
            detail="智谱 AI 服务暂不可用"
        )
    
    try:
        result = await zhipu_service.chat_completion(
            messages=request.messages,
            temperature=request.temperature,
            max_tokens=request.max_tokens
        )
        
        if "error" in result:
            raise HTTPException(
                status_code=500,
                detail=result["error"]
            )
        
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"调用智谱 API 失败: {str(e)}"
        )


@router.post("/zhipu/fortune-analysis")
async def zhipu_fortune_analysis(
    request: ZhipuFortuneAnalysisRequest,
    current_user: User = Depends(get_current_active_user)
):
    """
    智谱 GLM-5 命理深度分析
    
    使用 AI 进行命理分析，提供专业解读
    """
    if not zhipu_service.is_available():
        raise HTTPException(
            status_code=503,
            detail="智谱 AI 服务暂不可用"
        )
    
    try:
        result = await zhipu_service.fortune_analysis(
            fortune_type=request.fortune_type,
            user_info=request.user_info
        )
        
        if "error" in result:
            raise HTTPException(
                status_code=500,
                detail=result["error"]
            )
        
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"命理分析失败: {str(e)}"
        )


@router.post("/zhipu/personality-insight")
async def zhipu_personality_insight(
    personality_data: dict,
    current_user: User = Depends(get_current_active_user)
):
    """
    智谱 GLM-5 性格洞察
    
    基于性格测试数据进行深度洞察分析
    """
    if not zhipu_service.is_available():
        raise HTTPException(
            status_code=503,
            detail="智谱 AI 服务暂不可用"
        )
    
    try:
        result = await zhipu_service.personality_insight(
            personality_data=personality_data
        )
        
        if "error" in result:
            raise HTTPException(
                status_code=500,
                detail=result["error"]
            )
        
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"性格分析失败: {str(e)}"
        )


@router.get("/zhipu/status")
def zhipu_status():
    """获取智谱 AI 服务状态"""
    return {
        "available": zhipu_service.is_available(),
        "model": zhipu_service.model if zhipu_service.is_available() else None,
        "service": "Zhipu GLM-5"
    }

