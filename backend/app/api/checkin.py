"""
每日签到系统API
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from pydantic import BaseModel
from typing import List, Optional
from datetime import date, datetime, timedelta

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.checkin import CheckIn, CheckInReward

router = APIRouter()


class CheckInResponse(BaseModel):
    """签到响应"""
    success: bool
    consecutive_days: int
    today_points: int
    total_points: int
    message: str
    rewards: List[dict]
    next_reward_in_days: int


class CheckInStatusResponse(BaseModel):
    """签到状态响应"""
    has_signed_today: bool
    consecutive_days: int
    total_points: int
    this_month_signed_days: int
    monthly_calendar: List[dict]


class RewardConfig(BaseModel):
    """奖励配置"""
    days: int
    points: int
    bonus_type: str
    bonus_value: int
    description: str


def init_default_rewards(db: Session):
    """初始化默认奖励配置"""
    default_rewards = [
        {"days": 1, "points": 5, "bonus_type": "points", "bonus_value": 5, "description": "首次签到"},
        {"days": 2, "points": 5, "bonus_type": "points", "bonus_value": 5, "description": "连续2天"},
        {"days": 3, "points": 10, "bonus_type": "points", "bonus_value": 10, "description": "连续3天"},
        {"days": 7, "points": 20, "bonus_type": "points", "bonus_value": 20, "description": "连续1周"},
        {"days": 14, "points": 40, "bonus_type": "points", "bonus_value": 40, "description": "连续2周"},
        {"days": 21, "points": 60, "bonus_type": "points", "bonus_value": 60, "description": "连续3周"},
        {"days": 30, "points": 100, "bonus_type": "vip_days", "bonus_value": 7, "description": "连续1月，送7天VIP"},
    ]

    for reward_data in default_rewards:
        existing = db.query(CheckInReward).filter(
            CheckInReward.days == reward_data["days"]
        ).first()
        if not existing:
            reward = CheckInReward(**reward_data)
            db.add(reward)

    db.commit()


def calculate_check_in_rewards(db: Session, consecutive_days: int) -> tuple:
    """计算签到奖励"""
    # 获取基础积分
    base_points = 5

    # 获取连续签到奖励
    reward = db.query(CheckInReward).filter(
        CheckInReward.days == consecutive_days
    ).first()

    bonus_points = reward.points if reward else 0
    total_points = base_points + bonus_points

    rewards_list = [
        {"type": "base", "name": "每日签到", "value": base_points}
    ]

    if reward:
        rewards_list.append({
            "type": reward.bonus_type,
            "name": reward.description,
            "value": reward.bonus_value
        })

    return total_points, rewards_list


def get_user_check_in_status(db: Session, user_id: int) -> dict:
    """获取用户签到状态"""
    today = date.today()

    # 检查今日是否已签到
    today_checkin = db.query(CheckIn).filter(
        CheckIn.user_id == user_id,
        CheckIn.check_in_date == today
    ).first()

    has_signed_today = today_checkin is not None

    # 获取最新的连续签到天数
    latest_checkin = db.query(CheckIn).filter(
        CheckIn.user_id == user_id
    ).order_by(CheckIn.check_in_date.desc()).first()

    consecutive_days = latest_checkin.consecutive_days if latest_checkin else 0

    # 如果今天没签到，且最新签到不是昨天，重置连续天数
    if not has_signed_today and latest_checkin:
        yesterday = today - timedelta(days=1)
        if latest_checkin.check_in_date != yesterday:
            consecutive_days = 0

    # 计算总积分（使用SQL聚合避免N+1查询）
    total_points_result = db.query(func.sum(CheckIn.reward_points)).filter(
        CheckIn.user_id == user_id
    ).scalar()
    total_points = total_points_result or 0

    # 计算本月签到天数
    this_month_start = today.replace(day=1)
    month_checkins = db.query(CheckIn).filter(
        CheckIn.user_id == user_id,
        CheckIn.check_in_date >= this_month_start
    ).all()
    this_month_signed_days = len(month_checkins)

    # 生成本月日历
    calendar = []
    next_month = this_month_start.replace(month=this_month_start.month % 12 + 1, day=1) if this_month_start.month < 12 else this_month_start.replace(year=this_month_start.year + 1, month=1, day=1)
    current = this_month_start
    signed_dates = {c.check_in_date for c in month_checkins}

    while current < next_month:
        calendar.append({
            "date": current.isoformat(),
            "signed": current in signed_dates,
            "is_today": current == today,
            "is_future": current > today
        })
        current += timedelta(days=1)

    return {
        "has_signed_today": has_signed_today,
        "consecutive_days": consecutive_days,
        "total_points": total_points,
        "this_month_signed_days": this_month_signed_days,
        "monthly_calendar": calendar
    }


@router.post("/daily", response_model=CheckInResponse)
def check_in(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    每日签到

    每日签到获得积分，连续签到有额外奖励
    """
    # 初始化奖励配置
    init_default_rewards(db)

    today = date.today()
    user_id = current_user.id

    # 检查今日是否已签到
    existing = db.query(CheckIn).filter(
        CheckIn.user_id == user_id,
        CheckIn.check_in_date == today
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="今日已签到")

    # 获取最新签到记录
    latest_checkin = db.query(CheckIn).filter(
        CheckIn.user_id == user_id
    ).order_by(CheckIn.check_in_date.desc()).first()

    # 计算连续签到天数
    yesterday = today - timedelta(days=1)
    if latest_checkin and latest_checkin.check_in_date == yesterday:
        consecutive_days = latest_checkin.consecutive_days + 1
    else:
        consecutive_days = 1

    # 计算奖励
    total_points, rewards_list = calculate_check_in_rewards(db, consecutive_days)

    # 创建签到记录（处理并发竞态条件）
    try:
        checkin_record = CheckIn(
            user_id=user_id,
            check_in_date=today,
            consecutive_days=consecutive_days,
            reward_points=total_points,
            has_signed=True
        )
        db.add(checkin_record)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="今日已签到")

    # 获取总积分
    status = get_user_check_in_status(db, user_id)

    # 查找下一个里程碑奖励
    next_reward = db.query(CheckInReward).filter(
        CheckInReward.days > consecutive_days
    ).order_by(CheckInReward.days.asc()).first()
    next_reward_in_days = next_reward.days - consecutive_days if next_reward else 0

    return CheckInResponse(
        success=True,
        consecutive_days=consecutive_days,
        today_points=total_points,
        total_points=status["total_points"],
        message=f"签到成功！连续签到{consecutive_days}天，获得{total_points}积分",
        rewards=rewards_list,
        next_reward_in_days=next_reward_in_days
    )


@router.get("/status", response_model=CheckInStatusResponse)
def get_check_in_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    获取签到状态

    返回今日是否已签到、连续天数、总积分、本月签到日历
    """
    status = get_user_check_in_status(db, current_user.id)

    return CheckInStatusResponse(**status)


@router.get("/rewards", response_model=List[RewardConfig])
def get_reward_config(db: Session = Depends(get_db)):
    """
    获取签到奖励配置

    返回所有连续签到里程碑奖励
    """
    init_default_rewards(db)

    rewards = db.query(CheckInReward).order_by(CheckInReward.days.asc()).all()

    return [
        RewardConfig(
            days=r.days,
            points=r.points,
            bonus_type=r.bonus_type,
            bonus_value=r.bonus_value,
            description=r.description
        )
        for r in rewards
    ]


@router.get("/calendar")
def get_check_in_calendar(
    year: int,
    month: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    获取指定月份的签到日历

    返回该月每日的签到状态
    """
    if not (2000 <= year <= 2100 and 1 <= month <= 12):
        raise HTTPException(status_code=400, detail="Invalid year or month")

    # 获取该月所有签到记录
    start_date = date(year, month, 1)
    if month == 12:
        end_date = date(year + 1, 1, 1)
    else:
        end_date = date(year, month + 1, 1)

    checkins = db.query(CheckIn).filter(
        CheckIn.user_id == current_user.id,
        CheckIn.check_in_date >= start_date,
        CheckIn.check_in_date < end_date
    ).all()

    signed_dates = {c.check_in_date for c in checkins}

    # 生成日历
    calendar = []
    current = start_date

    while current < end_date:
        calendar.append({
            "date": current.isoformat(),
            "signed": current in signed_dates,
            "is_today": current == date.today(),
            "is_future": current > date.today()
        })
        current += timedelta(days=1)

    return {
        "year": year,
        "month": month,
        "calendar": calendar,
        "total_signed_days": len(checkins)
    }
