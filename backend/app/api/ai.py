"""AI命理解读API"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from datetime import date, datetime, timedelta, timezone

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.core.config import settings
from app.core.cache import cache
from app.core.ai import ai_service
from app.core.responses import success_response
from app.models import User, Astrolabe, AIInterpretation
from pydantic import BaseModel
import logging

logger = logging.getLogger(__name__)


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
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)

    # 获取命盘数据（仅允许访问自己的命盘）
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.id == request.astrolabe_id,
        Astrolabe.user_id == current_user.id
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
        # 返回已有的解读（不消耗配额）
        return InterpretationResponse(
            id=existing.id,
            astrolabe_id=existing.astrolabe_id,
            interpretation=existing.interpretation,
            model_version=existing.model_version,
            rating=existing.rating,
            status=existing.status,
            created_at=existing.created_at.isoformat()
        )

    # 免费用户每天限制3次（VIP 判断走 VIPService，User 模型无 is_vip 字段）
    from app.services.vip_service import VIPService
    is_vip = VIPService(db)._is_vip_valid(current_user)

    # 原子计数预留每日配额（防并发竞态；放在参数校验之后，避免 404/命中缓存时白扣）
    quota_key = f"{settings.CACHE_KEY_PREFIX}:ai_quota:{current_user.id}:{today_start.date().isoformat()}"
    quota_reserved = False
    if not is_vip:
        used = cache.incr(quota_key)
        if used == 1:
            cache.expire(quota_key, 86400)
        quota_reserved = True
        if used > settings.AI_DAILY_FREE_LIMIT:
            cache.incr(quota_key, -1)  # 归还配额
            raise HTTPException(
                status_code=429,
                detail="今日免费解读次数已用完，请明天再来或升级VIP会员"
            )

    try:
        # 生成AI解读（返回文本和token信息）
        interpretation_text, token_info = ai_service.generate_interpretation(
            astrolabe.data if hasattr(astrolabe, 'data') else {},
            current_user.username
        )

        # 保存解读记录
        interpretation_record = AIInterpretation(
            user_id=current_user.id,
            astrolabe_id=request.astrolabe_id,
            interpretation=interpretation_text,
            model_version=getattr(settings, 'ZHIPUAI_MODEL', 'glm-5-turbo'),
            prompt_tokens=token_info.get("prompt_tokens", 0),
            completion_tokens=token_info.get("completion_tokens", 0),
            total_tokens=token_info.get("total_tokens", 0),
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
        # 生成失败，归还预留的配额
        if quota_reserved:
            cache.incr(quota_key, -1)
        logger.error(f"生成AI解读失败: {e}")
        raise HTTPException(
            status_code=500,
            detail="生成解读失败，请稍后重试"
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

    return success_response(message="评分成功")


@router.get("/stats/summary")
def get_interpretation_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取解读统计信息"""

    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)

    # 今日解读次数
    today_count = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id,
        AIInterpretation.created_at >= today_start
    ).count()

    # 总解读次数
    total_count = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id
    ).count()

    # 免费用户剩余次数（VIP 判断走 VIPService）
    from app.services.vip_service import VIPService
    is_vip = VIPService(db)._is_vip_valid(current_user)
    daily_limit = settings.AI_VIP_DAILY_LIMIT if is_vip else settings.AI_DAILY_FREE_LIMIT
    # 与配额接口同口径：取 DB 计数与 Redis 原子计数中的较大者（并发预留可能尚未落库）
    quota_key = f"{settings.CACHE_KEY_PREFIX}:ai_quota:{current_user.id}:{today_start.date().isoformat()}"
    quota_used = cache.get(quota_key) or 0
    try:
        effective_used = max(today_count, int(quota_used))
    except (TypeError, ValueError):
        effective_used = today_count
    remaining = max(0, daily_limit - effective_used) if not is_vip else daily_limit

    # 平均评分（使用数据库聚合）
    avg_result = db.query(
        func.avg(AIInterpretation.rating)
    ).filter(
        AIInterpretation.user_id == current_user.id,
        AIInterpretation.rating.isnot(None)
    ).scalar()
    avg_score = round(avg_result, 1) if avg_result else 0

    # Token 用量汇总（成本监控）
    token_totals = db.query(
        func.coalesce(func.sum(AIInterpretation.prompt_tokens), 0),
        func.coalesce(func.sum(AIInterpretation.completion_tokens), 0),
        func.coalesce(func.sum(AIInterpretation.total_tokens), 0)
    ).filter(AIInterpretation.user_id == current_user.id).one()

    return {
        "today_count": today_count,
        "total_count": total_count,
        "daily_limit": daily_limit,
        "remaining": remaining,
        "is_vip": is_vip,
        "average_rating": round(avg_score, 1),
        "token_usage": {
            "prompt_tokens": int(token_totals[0]),
            "completion_tokens": int(token_totals[1]),
            "total_tokens": int(token_totals[2])
        }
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

    return success_response(message="删除成功")
