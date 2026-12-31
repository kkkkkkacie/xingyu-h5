"""每日运势API"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date, datetime, timedelta

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models import User, Astrolabe, DailyFortune

router = APIRouter()


def calculate_daily_fortune(astrolabe: Astrolabe, target_date: date) -> dict:
    """
    基于紫微斗数计算每日运势

    算法逻辑：
    1. 获取命盘基本信息（命宫主星、出生日期）
    2. 计算目标日期的天干地支
    3. 根据命宫主星 + 当日干支 推算12宫位运势
    4. 生成开运建议（方位、颜色、数字）
    """
    # 1. 基础信息
    birth_date = datetime.strptime(astrolabe.birthday, "%Y-%m-%d")
    birth_hour = astrolabe.hour
    gender = astrolabe.gender

    # 2. 计算当日干支
    year_gan_zhi = get_year_gan_zhi(target_date.year)
    month_gan_zhi = get_month_gan_zhi(target_date.year, target_date.month)
    day_gan_zhi = get_day_gan_zhi(target_date)

    # 3. 计算今日流年流月
    liu_nian = calculate_liu_nian(birth_date, target_date)
    liu_yue = calculate_liu_yue(birth_date, target_date)

    # 4. 12宫位运势计算（简化版，实际需要复杂推算）
    palace_fortunes = {}
    base_score = 70  # 基础分数

    # 基于日期和命盘计算运势波动
    date_factor = (target_date.day + target_date.month) % 20 - 10

    palaces = ["命宫", "兄弟", "夫妻", "子女", "财帛", "疾厄",
               "迁移", "交友", "官禄", "田宅", "福德", "父母"]

    for palace in palaces:
        # 每个宫位的基础分数 + 波动
        palace_score = base_score + date_factor + (hash(palace + str(target_date)) % 20 - 10)
        palace_score = max(50, min(99, palace_score))  # 限制在50-99

        palace_fortunes[palace] = {
            "score": palace_score,
            "level": get_fortune_level(palace_score),
            "advice": get_palace_advice(palace, palace_score)
        }

    # 5. 计算整体运势
    overall_score = sum(f["score"] for f in palace_fortunes.values()) // 12

    # 6. 开运建议
    fortune_direction = get_fortune_direction(day_gan_zhi, birth_hour)
    lucky_color = get_lucky_color(day_gan_zhi[0])
    lucky_number = get_lucky_number(target_date)
    lucky_star = get_lucky_star(astrolabe, target_date)
    avoid_star = get_avoid_star(astrolabe, target_date)

    return {
        "date": target_date.isoformat(),
        "overall_score": overall_score,
        "overall_level": get_fortune_level(overall_score),
        "year_gan_zhi": year_gan_zhi,
        "month_gan_zhi": month_gan_zhi,
        "day_gan_zhi": day_gan_zhi,
        "liu_nian": liu_nian,
        "liu_yue": liu_yue,
        "palace_fortunes": palace_fortunes,
        "fortune_direction": fortune_direction,
        "lucky_color": lucky_color,
        "lucky_number": lucky_number,
        "lucky_star": lucky_star,
        "avoid_star": avoid_star,
        "today_tip": get_today_tip(overall_score, day_gan_zhi)
    }


# 辅助函数
def get_year_gan_zhi(year: int) -> str:
    """计算年份干支"""
    gan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]
    zhi = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

    gan_index = (year - 4) % 10
    zhi_index = (year - 4) % 12

    return gan[gan_index] + zhi[zhi_index]


def get_month_gan_zhi(year: int, month: int) -> str:
    """计算月份干支"""
    zhi = ["寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑"]
    gan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]

    # 月支是固定的
    zhi_index = (month - 1 + 2) % 12  # 从寅月开始
    month_zhi = zhi[zhi_index]

    # 月干根据年干推算
    year_gan_index = (year - 4) % 10
    base_gan_index = (year_gan_index * 2 + 1) % 10  # 甲己之年丙作首
    gan_index = (base_gan_index + month - 1) % 10

    return gan[gan_index] + month_zhi


def get_day_gan_zhi(target_date: date) -> str:
    """计算日干支（基于公式）"""
    # 简化计算：以2024-01-01为基准（甲辰年 甲子月 甲午日）
    base_date = date(2024, 1, 1)
    days_diff = (target_date - base_date).days

    gan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]
    zhi = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

    # 甲午日：甲是第0个，午是第6个
    base_gan_index = 0
    base_zhi_index = 6

    gan_index = (base_gan_index + days_diff) % 10
    zhi_index = (base_zhi_index + days_diff) % 12

    return gan[gan_index] + zhi[zhi_index]


def get_fortune_level(score: int) -> str:
    """根据分数返回运势等级"""
    if score >= 90:
        return "大吉"
    elif score >= 80:
        return "吉"
    elif score >= 70:
        return "中平"
    elif score >= 60:
        return "小凶"
    else:
        return "凶"


def get_palace_advice(palace: str, score: int) -> str:
    """根据宫位和分数给出建议"""
    advices = {
        "命宫": {
            "high": "今日精力充沛，适合开展新计划",
            "mid": "保持平和心态，稳中求进",
            "low": "今日宜静不宜动，多休息为宜"
        },
        "兄弟": {
            "high": "与朋友相处融洽，适合社交活动",
            "mid": "与朋友保持联系，互相关心",
            "low": "避免与朋友发生冲突，少说为佳"
        },
        "夫妻": {
            "high": "感情和谐，适合表达爱意",
            "mid": "平淡温馨，多沟通理解",
            "low": "避免争吵，给对方一些空间"
        },
        "子女": {
            "high": "与子女关系融洽，适合教育指导",
            "mid": "关注子女需求，给予适当支持",
            "low": "避免对子女过于严厉，多点耐心"
        },
        "财帛": {
            "high": "财运亨通，适合投资理财",
            "mid": "财运平稳，不宜大额支出",
            "low": "谨防破财，避免不必要的开支"
        },
        "疾厄": {
            "high": "身体健康，精力充沛",
            "mid": "注意身体保养，适度运动",
            "low": "注意身体健康，避免过度劳累"
        },
        "迁移": {
            "high": "外出运势佳，适合出差旅行",
            "mid": "外出顺利，注意安全",
            "low": "减少外出，在家为宜"
        },
        "交友": {
            "high": "朋友运佳，多参加社交活动",
            "mid": "与朋友保持联系，互帮互助",
            "low": "谨防小人，少说为佳"
        },
        "官禄": {
            "high": "事业运势上升，争取表现机会",
            "mid": "按部就班，完成任务即可",
            "low": "低调行事，避免与上司冲突"
        },
        "田宅": {
            "high": "家宅平安，适合整理家居",
            "mid": "家庭和睦，享受家庭时光",
            "low": "注意家庭关系，多与家人沟通"
        },
        "福德": {
            "high": "精神愉悦，心情舒畅",
            "mid": "保持平常心，享受生活",
            "low": "心情低落，需要调整心态"
        },
        "父母": {
            "high": "与父母关系融洽，适合回家探望",
            "mid": "关心父母健康，常联系",
            "low": "避免与父母发生争执，多点耐心"
        }
    }

    level = "high" if score >= 80 else "mid" if score >= 60 else "low"
    return advices.get(palace, {}).get(level, "保持平常心")


def get_fortune_direction(day_gan_zhi: str, birth_hour: int) -> str:
    """计算开运方位"""
    directions = ["正东", "东南", "正南", "西南", "正西", "西北", "正北", "东北"]
    index = (ord(day_gan_zhi[0]) + birth_hour) % 8
    return directions[index]


def get_lucky_color(day_gan: str) -> str:
    """根据天干计算幸运颜色"""
    color_map = {
        "甲": "绿色", "乙": "青色",
        "丙": "红色", "丁": "紫色",
        "戊": "黄色", "己": "褐色",
        "庚": "白色", "辛": "金色",
        "壬": "蓝色", "癸": "黑色"
    }
    return color_map.get(day_gan, "红色")


def get_lucky_number(target_date: date) -> int:
    """计算幸运数字"""
    return (target_date.day % 9) + 1


def get_lucky_star(astrolabe: Astrolabe, target_date: date) -> str:
    """计算今日吉星"""
    lucky_stars = ["紫微", "天府", "太阳", "太阴", "贪狼", "天相", "天梁"]
    index = (target_date.day + astrolabe.hour) % len(lucky_stars)
    return lucky_stars[index]


def get_avoid_star(astrolabe: Astrolabe, target_date: date) -> str:
    """计算今日凶星"""
    tough_stars = ["擎羊", "陀罗", "火星", "铃星", "地空", "地劫"]
    index = (target_date.day + astrolabe.hour) % len(tough_stars)
    return tough_stars[index]


def get_today_tip(score: int, day_gan_zhi: str) -> str:
    """获取今日运势提示"""
    tips = [
        f"今日{day_gan_zhi}日，宜积极进取",
        f"今日{day_gan_zhi}日，宜谨慎行事",
        f"今日{day_gan_zhi}日，宜静思己过",
        f"今日{day_gan_zhi}日，宜广结善缘"
    ]
    return tips[score % 4]


def calculate_liu_nian(birth_date: datetime, target_date: date) -> str:
    """计算流年"""
    age = target_date.year - birth_date.year
    # 简化计算：实际需要根据命宫推算
    branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]
    return branches[age % 12]


def calculate_liu_yue(birth_date: datetime, target_date: date) -> str:
    """计算流月"""
    # 简化计算
    branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]
    return branches[target_date.month % 12]


def get_daily_fortune_internal(user_id: int, target_date: date, db: Session) -> Optional[dict]:
    """内部函数：获取或计算每日运势"""
    # 尝试从数据库获取
    existing = db.query(DailyFortune).filter(
        DailyFortune.user_id == user_id,
        DailyFortune.date == target_date
    ).first()

    if existing:
        return existing.data

    # 计算新运势
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.user_id == user_id
    ).first()

    if not astrolabe:
        return None

    fortune_data = calculate_daily_fortune(astrolabe, target_date)

    # 保存
    daily_fortune = DailyFortune(
        user_id=user_id,
        astrolabe_id=astrolabe.id,
        date=target_date,  # 使用 date 对象，不是字符串
        data=fortune_data
    )
    db.add(daily_fortune)
    db.commit()

    return fortune_data


@router.get("/daily")
def get_daily_fortune(
    date_query: Optional[str] = Query(default=None, alias="date"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    获取每日运势

    参数：
    - date: 可选，格式 YYYY-MM-DD，默认今天

    返回：
    - 运势数据（如果已计算则返回缓存，否则计算新运势）
    """
    # 确定查询日期
    if date_query:
        # 验证日期格式
        try:
            target_date = date.fromisoformat(date_query)
        except ValueError:
            raise HTTPException(status_code=400, detail="日期格式错误，应为 YYYY-MM-DD")
    else:
        target_date = date.today()

    # 获取用户的命盘
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.user_id == current_user.id
    ).first()

    if not astrolabe:
        raise HTTPException(
            status_code=404,
            detail="请先创建命盘"
        )

    # 获取或计算运势
    fortune_data = get_daily_fortune_internal(current_user.id, target_date, db)

    if not fortune_data:
        raise HTTPException(
            status_code=500,
            detail="运势计算失败"
        )

    return fortune_data


@router.get("/daily/week")
def get_weekly_fortune(
    start_date: Optional[str] = Query(default=None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    获取一周运势

    参数：
    - start_date: 可选，周起始日期，默认本周一

    返回：
    - 7天运势数据
    """
    # 计算本周一
    if not start_date:
        today = date.today()
        start = today - timedelta(days=today.weekday())
    else:
        try:
            start = date.fromisoformat(start_date)
        except ValueError:
            raise HTTPException(status_code=400, detail="日期格式错误，应为 YYYY-MM-DD")

    # 获取7天运势
    week_fortunes = []
    for i in range(7):
        day = start + timedelta(days=i)
        daily = get_daily_fortune_internal(current_user.id, day, db)
        if daily:
            week_fortunes.append(daily)

    return week_fortunes
