from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.core.deps import get_current_user, get_current_active_user
from app.core.cache import cache_manager
from app.models import User, Astrolabe
from app.schemas import AstrolabeCreate, AstrolabeResponse, AstrolabeCalculate

router = APIRouter()

# 尝试导入iztro，如果失败则提供模拟数据
try:
    from iztro import astro
    IZTRO_AVAILABLE = True
except ImportError:
    IZTRO_AVAILABLE = False
    print("警告: iztro未安装，使用模拟数据")


def calculate_fortune_scores(birthday: str, hour: int, gender: str) -> dict:
    """基于命盘计算运势分数"""
    astrolabe_data = calculate_astrolabe(birthday, hour, gender)

    # 基于命盘数据计算运势分数
    # 这里使用简化的算法，实际应该根据紫微斗数的复杂规则
    base_scores = {
        "爱情": 70,
        "财富": 70,
        "事业": 70,
        "学习": 70,
        "人际": 70,
    }

    # 根据命宫主星调整分数
    major_stars = [s["name"] for s in astrolabe_data.get("stars", []) if s["type"] == "major"]

    # 吉星加分
    lucky_stars = ["紫微", "天府", "太阳", "太阴", "贪狼", "天相", "天梁", "七杀", "文昌", "文曲"]
    for star in major_stars:
        if star in lucky_stars:
            for key in base_scores:
                base_scores[key] += 2

    # 根据生日数字添加一些随机性（基于日期和时辰）
    birth_date = datetime.strptime(birthday, "%Y-%m-%d")
    date_factor = (birth_date.day + hour) % 20 - 10  # -10到10之间

    for key in base_scores:
        base_scores[key] += date_factor
        # 确保分数在50-99之间
        base_scores[key] = max(50, min(99, int(base_scores[key])))

    return {
        "scores": base_scores,
        "total_score": sum(base_scores.values()) // len(base_scores)
    }


def calculate_astrolabe(birthday: str, hour: int, gender: str) -> dict:
    """计算紫微斗数命盘"""
    if IZTRO_AVAILABLE:
        try:
            result = astro.bySolar(birthday, hour, gender, True, 'zh-CN')
            # 转换为可序列化的字典
            return {
                "stars": [{"name": s.name, "type": s.type} for s in result.stars],
                "palaces": [
                    {
                        "name": p.name,
                        "earthlyBranch": p.earthlyBranch,
                        "stars": [{"name": s.name, "type": s.type} for s in (p.stars or [])]
                    }
                    for p in result.palaces
                ]
            }
        except Exception as e:
            print(f"iztro计算错误: {e}")
            return get_mock_data(birthday, hour, gender)
    else:
        return get_mock_data(birthday, hour, gender)


def get_mock_data(birthday: str, hour: int, gender: str) -> dict:
    """生成模拟命盘数据（完整12宫）"""
    # 定义十二地支
    branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

    # 定义主要星曜
    major_stars = [
        {"name": "紫微", "type": "major"},
        {"name": "天机", "type": "major"},
        {"name": "太阳", "type": "major"},
        {"name": "武曲", "type": "major"},
        {"name": "天同", "type": "major"},
        {"name": "廉贞", "type": "major"},
        {"name": "天府", "type": "major"},
        {"name": "太阴", "type": "major"},
        {"name": "贪狼", "type": "major"},
        {"name": "巨门", "type": "major"},
        {"name": "天相", "type": "major"},
        {"name": "天梁", "type": "major"},
        {"name": "七杀", "type": "major"},
        {"name": "破军", "type": "major"}
    ]

    # 辅助星曜
    minor_stars = [
        {"name": "文昌", "type": "lucky"},
        {"name": "文曲", "type": "lucky"},
        {"name": "左辅", "type": "adjective"},
        {"name": "右弼", "type": "adjective"},
        {"name": "天魁", "type": "lucky"},
        {"name": "天钺", "type": "lucky"},
        {"name": "擎羊", "type": "tough"},
        {"name": "陀罗", "type": "tough"},
        {"name": "火星", "type": "tough"},
        {"name": "铃星", "type": "tough"},
        {"name": "地空", "type": "tough"},
        {"name": "地劫", "type": "tough"}
    ]

    # 十二宫位名称
    palaces_data = [
        {"name": "命宫", "stars": ["紫微", "天机"]},
        {"name": "兄弟", "stars": ["太阳", "巨门"]},
        {"name": "夫妻", "stars": ["武曲", "天同"]},
        {"name": "子女", "stars": ["廉贞", "天府"]},
        {"name": "财帛", "stars": ["太阴", "贪狼"]},
        {"name": "疾厄", "stars": ["巨门", "天相"]},
        {"name": "迁移", "stars": ["天梁", "七杀"]},
        {"name": "交友", "stars": ["文昌", "文曲"]},
        {"name": "官禄", "stars": ["左辅", "右弼"]},
        {"name": "田宅", "stars": ["天魁", "天钺"]},
        {"name": "福德", "stars": ["擎羊", "陀罗"]},
        {"name": "父母", "stars": ["火星", "铃星"]}
    ]

    # 构建完整的12宫数据
    palaces = []
    for i, palace in enumerate(palaces_data):
        # 根据宫位选择星曜
        palace_stars = []
        for star_name in palace["stars"]:
            # 先从主星中查找
            star = next((s for s in major_stars if s["name"] == star_name), None)
            if not star:
                # 从辅星中查找
                star = next((s for s in minor_stars if s["name"] == star_name), None)
            if star:
                palace_stars.append(star)

        palaces.append({
            "name": palace["name"],
            "earthlyBranch": branches[i],
            "stars": palace_stars
        })

    # 返回所有星曜（去重）
    all_star_names = list(set([star for palace in palaces_data for star in palace["stars"]]))
    stars = []
    for star_name in all_star_names:
        star = next((s for s in major_stars if s["name"] == star_name), None)
        if not star:
            star = next((s for s in minor_stars if s["name"] == star_name), None)
        if star:
            stars.append(star)

    return {
        "stars": stars,
        "palaces": palaces
    }


@router.post("/calculate", response_model=dict)
def calculate_astrolabe_api(request: AstrolabeCalculate):
    """计算命盘（不需要登录，支持缓存）"""
    # 生成缓存键
    cache_key = f"astrolabe:{request.birthday}:{request.hour}:{request.gender}"

    # 尝试从缓存获取
    cached_result = cache_manager.get(cache_key)
    if cached_result is not None:
        return cached_result

    # 计算命盘
    result = calculate_astrolabe(request.birthday, request.hour, request.gender)

    # 存入缓存（24小时）
    cache_manager.set(cache_key, result, ttl=86400)

    return result


@router.post("/fortune", response_model=dict)
def calculate_fortune_api(request: AstrolabeCalculate):
    """计算运势分数（不需要登录，支持缓存）"""
    # 生成缓存键
    cache_key = f"fortune:{request.birthday}:{request.hour}:{request.gender}"

    # 尝试从缓存获取
    cached_result = cache_manager.get(cache_key)
    if cached_result is not None:
        return cached_result

    # 计算运势
    result = calculate_fortune_scores(request.birthday, request.hour, request.gender)

    # 存入缓存（1小时）
    cache_manager.set(cache_key, result, ttl=3600)

    return result


@router.post("/", response_model=AstrolabeResponse)
def save_astrolabe(
    astrolabe: AstrolabeCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """保存命盘（需要登录）"""
    # 计算命盘数据
    data = calculate_astrolabe(astrolabe.birthday, astrolabe.hour, astrolabe.gender)

    # 创建命盘记录
    db_astrolabe = Astrolabe(
        user_id=current_user.id,
        name=astrolabe.name,
        birthday=astrolabe.birthday,
        hour=astrolabe.hour,
        gender=astrolabe.gender,
        data=data
    )
    db.add(db_astrolabe)
    db.commit()

    # 清除用户命盘列表缓存
    cache_manager.delete(f"astrolabes:{current_user.id}")

    db.refresh(db_astrolabe)
    return db_astrolabe


@router.get("/", response_model=List[AstrolabeResponse])
def get_astrolabes(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0, description="跳过的记录数"),
    limit: int = Query(10, ge=1, le=100, description="返回的记录数"),
    search: Optional[str] = Query(None, description="搜索命盘名称")
):
    """获取用户的所有命盘（支持分页和搜索）"""
    # 尝试从缓存获取
    cache_key = f"astrolabes:{current_user.id}:{skip}:{limit}:{search or 'all'}"
    cached_result = cache_manager.get(cache_key)
    if cached_result is not None:
        return cached_result

    # 构建查询
    query = db.query(Astrolabe).filter(Astrolabe.user_id == current_user.id)

    # 搜索过滤
    if search:
        query = query.filter(Astrolabe.name.contains(search))

    # 排序和分页
    query = query.order_by(Astrolabe.created_at.desc())
    astrolabes = query.offset(skip).limit(limit).all()

    # 存入缓存（1小时）
    cache_manager.set(cache_key, astrolabes, ttl=3600)

    return astrolabes


@router.get("/count")
def get_astrolabes_count(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取用户命盘总数"""
    count = db.query(Astrolabe).filter(
        Astrolabe.user_id == current_user.id
    ).count()

    return {"count": count}


@router.get("/{astrolabe_id}/", response_model=AstrolabeResponse)
def get_astrolabe(
    astrolabe_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取单个命盘（仅允许访问自己的命盘）"""
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.id == astrolabe_id,
        Astrolabe.user_id == current_user.id
    ).first()
    if not astrolabe:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="命盘不存在"
        )
    return astrolabe


@router.delete("/{astrolabe_id}/")
def delete_astrolabe(
    astrolabe_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """删除命盘（需要登录）"""
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.id == astrolabe_id,
        Astrolabe.user_id == current_user.id
    ).first()

    if not astrolabe:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="命盘不存在"
        )

    db.delete(astrolabe)
    db.commit()

    return {"message": "删除成功"}
