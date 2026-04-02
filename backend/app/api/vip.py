"""
VIP会员API
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.services.vip_service import VIPService
from app.core.responses import success_response, error_response

router = APIRouter(prefix="/vip", tags=["VIP会员"])


@router.get("/info")
async def get_vip_info(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取当前用户VIP信息"""
    service = VIPService(db)
    info = service.get_user_vip_info(current_user)

    return success_response(data=info)


@router.get("/products")
async def get_vip_products():
    """获取VIP产品列表"""
    service = VIPService(None)
    products = service.get_vip_products()

    return success_response(data=products)


VALID_FEATURES = {"daily_fortune", "detailed_analysis", "expert_reading", "history_export", "advanced_chart", "unlimited_calc"}


@router.get("/check-feature/{feature_name}")
async def check_vip_feature(
    feature_name: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    检查VIP功能权限

    - daily_fortune: 每日运势
    - detailed_analysis: 详细分析
    - expert_reading: 专家解读
    - history_export: 历史导出
    - advanced_chart: 高级排盘
    - unlimited_calc: 无限测算
    """
    if feature_name not in VALID_FEATURES:
        raise HTTPException(status_code=400, detail=f"Unknown feature: {feature_name}")

    service = VIPService(db)
    result = service.check_vip_feature(current_user, feature_name)

    return success_response(data=result)


@router.get("/daily-free")
async def get_daily_free_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取每日免费次数"""
    service = VIPService(db)
    count = service.get_daily_free_count(current_user)

    return success_response(data={"daily_free": count})


@router.get("/discount")
async def get_vip_discount(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取用户折扣"""
    service = VIPService(db)
    discount = service.get_discount(current_user)

    return success_response(data={"discount": discount})


@router.get("/benefits")
async def get_vip_benefits():
    """获取VIP权益说明"""
    from app.services.vip_service import VIPService

    benefits = {}
    for level, level_benefits in VIPService.VIP_BENEFITS.items():
        level_info = VIPService.VIP_LEVELS.get(level, {})
        benefits[f"level_{level}"] = {
            "name": level_info.get("name", "普通用户"),
            "benefits": level_benefits,
            "daily_free": level_info.get("daily_free", 1),
            "discount": level_info.get("discount", 1.0),
        }

    return success_response(data=benefits)
