"""
用户等级系统API
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, date, timezone

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.level import UserLevel, LevelReward, UserExperience

router = APIRouter()


class LevelInfo(BaseModel):
    """等级信息"""
    level: int
    name: str
    icon: str
    color: str
    min_points: int
    max_points: Optional[int]
    benefits: str
    discount: int


class UserStatsResponse(BaseModel):
    """用户统计响应"""
    user_id: int
    points: int
    level: int
    level_info: LevelInfo
    experience: int
    level_progress: float  # 0-100
    next_level_points: int
    points_to_next: int
    checkin_streak: int
    total_checkin: int
    astrolabe_count: int
    fortune_count: int
    marriage_count: int
    ai_count: int


class LeaderboardItem(BaseModel):
    """排行榜项"""
    rank: int
    user_id: int
    username: str
    nickname: Optional[str]
    avatar_url: Optional[str]
    level: int
    points: int
    checkin_streak: int


def init_default_levels(db: Session):
    """初始化默认等级配置"""
    default_levels = [
        {
            "level": 1,
            "name": "修行萌新",
            "min_points": 0,
            "max_points": 99,
            "icon": "🌱",
            "color": "#9ca3af",
            "benefits": "基础命盘测算、每日运势",
            "discount": 0
        },
        {
            "level": 2,
            "name": "命理学徒",
            "min_points": 100,
            "max_points": 499,
            "icon": "🌿",
            "color": "#60a5fa",
            "benefits": "解锁AI解读(3次/月)、历史记录",
            "discount": 5
        },
        {
            "level": 3,
            "name": "星相达人",
            "min_points": 500,
            "max_points": 1499,
            "icon": "🌟",
            "color": "#a78bfa",
            "benefits": "AI解读(10次/月)、八字合婚、优先客服",
            "discount": 10
        },
        {
            "level": 4,
            "name": "紫微大师",
            "min_points": 1500,
            "max_points": 3999,
            "icon": "⭐",
            "color": "#f472b6",
            "benefits": "AI解读(30次/月)、专属报告、数据导出",
            "discount": 15
        },
        {
            "level": 5,
            "name": "命理宗师",
            "min_points": 4000,
            "max_points": 9999,
            "icon": "👑",
            "color": "#fbbf24",
            "benefits": "全功能解锁、无限AI解读、专属顾问",
            "discount": 20
        },
        {
            "level": 6,
            "name": "星语传奇",
            "min_points": 10000,
            "max_points": None,
            "icon": "💫",
            "color": "#ef4444",
            "benefits": "全功能+终身VIP+线下活动",
            "discount": 30
        },
    ]

    for level_data in default_levels:
        existing = db.query(UserLevel).filter(
            UserLevel.level == level_data["level"]
        ).first()
        if not existing:
            level = UserLevel(**level_data)
            db.add(level)

    db.commit()


def get_user_level(db: Session, user_id: int) -> UserExperience:
    """获取用户等级记录"""
    exp = db.query(UserExperience).filter(
        UserExperience.user_id == user_id
    ).first()

    if not exp:
        exp = UserExperience(
            user_id=user_id,
            points=0,
            level=1,
            experience=0
        )
        db.add(exp)
        db.commit()
        db.refresh(exp)

    return exp


def calculate_level(points: int, db: Session) -> int:
    """根据积分计算等级"""
    levels = db.query(UserLevel).order_by(UserLevel.level.asc()).all()
    user_level = 1

    for level in levels:
        if points >= level.min_points:
            user_level = level.level
        else:
            break

    return user_level


def add_experience(db: Session, user_id: int, points: int, action_type: str):
    """添加经验值"""
    exp = get_user_level(db, user_id)

    # 更新积分
    exp.points += points

    # 根据动作更新统计
    if action_type == "checkin":
        exp.checkin_streak += 1
        exp.total_checkin += 1
        exp.last_checkin_date = datetime.now(timezone.utc)
    elif action_type == "astrolabe":
        exp.astrolabe_count += 1
    elif action_type == "fortune":
        exp.fortune_count += 1
    elif action_type == "marriage":
        exp.marriage_count += 1
    elif action_type == "ai":
        exp.ai_count += 1

    # 计算新等级
    new_level = calculate_level(exp.points, db)
    exp.level = new_level
    exp.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(exp)

    return exp


@router.get("/stats", response_model=UserStatsResponse)
def get_user_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    获取用户等级统计

    返回积分、等级、经验值、各项统计
    """
    init_default_levels(db)

    exp = get_user_level(db, current_user.id)

    # 获取等级信息
    level_info = db.query(UserLevel).filter(
        UserLevel.level == exp.level
    ).first()

    if not level_info:
        raise HTTPException(status_code=404, detail="等级配置未找到")

    # 获取下一等级
    next_level = db.query(UserLevel).filter(
        UserLevel.level == exp.level + 1
    ).first()

    # 计算进度
    if next_level:
        points_to_next = next_level.min_points - exp.points
        level_progress = ((exp.points - level_info.min_points) /
                         (next_level.min_points - level_info.min_points)) * 100
        next_level_points = next_level.min_points
    else:
        points_to_next = 0
        level_progress = 100
        next_level_points = exp.points

    return UserStatsResponse(
        user_id=current_user.id,
        points=exp.points,
        level=exp.level,
        level_info=LevelInfo(
            level=level_info.level,
            name=level_info.name,
            icon=level_info.icon,
            color=level_info.color,
            min_points=level_info.min_points,
            max_points=level_info.max_points,
            benefits=level_info.benefits,
            discount=level_info.discount
        ),
        experience=exp.experience,
        level_progress=round(level_progress, 2),
        next_level_points=next_level_points,
        points_to_next=max(0, points_to_next),
        checkin_streak=exp.checkin_streak,
        total_checkin=exp.total_checkin,
        astrolabe_count=exp.astrolabe_count,
        fortune_count=exp.fortune_count,
        marriage_count=exp.marriage_count,
        ai_count=exp.ai_count
    )


@router.get("/levels", response_model=List[LevelInfo])
def get_all_levels(db: Session = Depends(get_db)):
    """
    获取所有等级配置

    返回等级列表和权益说明
    """
    init_default_levels(db)

    levels = db.query(UserLevel).order_by(UserLevel.level.asc()).all()

    return [
        LevelInfo(
            level=level.level,
            name=level.name,
            icon=level.icon,
            color=level.color,
            min_points=level.min_points,
            max_points=level.max_points,
            benefits=level.benefits,
            discount=level.discount
        )
        for level in levels
    ]


@router.get("/leaderboard")
def get_leaderboard(
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """
    获取排行榜

    返回积分排行榜、连续签到排行榜
    """
    init_default_levels(db)

    # 积分排行榜（使用joinedload避免N+1查询）
    exp_records = db.query(UserExperience).options(
        joinedload(UserExperience.user)
    ).order_by(
        UserExperience.points.desc()
    ).limit(limit).all()

    leaderboard = []
    for rank, exp in enumerate(exp_records, 1):
        user = exp.user
        level_info = db.query(UserLevel).filter(
            UserLevel.level == exp.level
        ).first()

        leaderboard.append({
            "rank": rank,
            "user_id": exp.user_id,
            "username": user.username if user else "未知用户",
            "nickname": user.nickname if user else None,
            "avatar_url": user.avatar_url if user else None,
            "level": exp.level,
            "points": exp.points,
            "checkin_streak": exp.checkin_streak,
            "icon": level_info.icon if level_info else "🌱",
            "level_name": level_info.name if level_info else "修行萌新"
        })

    return {
        "leaderboard": leaderboard,
        "total": len(leaderboard),
        "update_time": datetime.now(timezone.utc).isoformat()
    }


@router.get("/ranking")
def get_user_ranking(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    获取用户排名

    返回当前用户的排名信息
    """
    init_default_levels(db)

    exp = get_user_level(db, current_user.id)

    # 计算积分排名
    higher_count = db.query(UserExperience).filter(
        UserExperience.points > exp.points
    ).count()

    rank = higher_count + 1
    total_users = db.query(UserExperience).count()

    # 计算连续签到排名
    higher_checkin = db.query(UserExperience).filter(
        UserExperience.checkin_streak > exp.checkin_streak
    ).count()

    checkin_rank = higher_checkin + 1

    return {
        "points_rank": rank,
        "points_total": total_users,
        "points_percent": round((1 - rank / total_users) * 100, 2) if total_users > 0 else 0,
        "checkin_rank": checkin_rank,
        "checkin_total": total_users,
        "top_percent": rank <= total_users * 0.1  # 前10%
    }


@router.post("/add-experience")
def add_user_experience(
    action: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    添加用户经验

    用于签到、测算等操作后增加积分
    积分由系统预定义，用户不可自定义
    """
    if action not in ["checkin", "astrolabe", "fortune", "marriage", "ai"]:
        raise HTTPException(status_code=400, detail="无效的动作类型")

    # 根据动作类型给予积分（仅使用系统预定义值）
    action_points = {
        "checkin": 5,
        "astrolabe": 10,
        "fortune": 3,
        "marriage": 15,
        "ai": 8
    }

    points_to_add = action_points.get(action, 0)

    # 在添加经验前记录当前等级
    old_exp = get_user_level(db, current_user.id)
    old_level = old_exp.level

    exp = add_experience(db, current_user.id, points_to_add, action)

    # 检查是否升级
    new_level = exp.level
    level_up = old_level < new_level

    return {
        "success": True,
        "points_added": points_to_add,
        "total_points": exp.points,
        "level": exp.level,
        "level_up": level_up,
        "message": f"获得{points_to_add}积分！" + (" 升级了！" if level_up else "")
    }
