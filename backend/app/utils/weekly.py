"""
每周运势测算算法
基于八字命理，结合流年流月流日计算周运势
"""
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Tuple
from .bazi import calculate_bazi
import calendar


def get_week_start_end(date: datetime) -> Tuple[datetime, datetime]:
    """获取本周的开始和结束日期（周一到周日）"""
    monday = date - timedelta(days=date.weekday())
    sunday = monday + timedelta(days=6)
    return monday, sunday


def get_week_number(date: datetime) -> int:
    """获取当前日期是今年的第几周"""
    return date.isocalendar()[1]


def calculate_weekly_fortune(
    birthday: str,
    hour: int,
    gender: str,
    target_date: str = None
) -> Dict:
    """
    计算每周运势

    Args:
        birthday: 出生日期 YYYY-MM-DD
        hour: 出生时辰 (0-11)
        gender: 性别
        target_date: 目标日期 YYYY-MM-DD，默认为本周

    Returns:
        周运数据字典
    """
    # 默认计算本周
    if target_date is None:
        target_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    target_dt = datetime.strptime(target_date, "%Y-%m-%d")
    week_start, week_end = get_week_start_end(target_dt)
    week_num = get_week_number(target_dt)

    # 计算用户八字
    bazi_data = calculate_bazi(birthday, hour, gender)

    # 计算各项运势
    overall_score = _calculate_overall_fortune(bazi_data, target_dt)
    career_score = _calculate_career_fortune(bazi_data, target_dt)
    wealth_score = _calculate_wealth_fortune(bazi_data, target_dt)
    love_score = _calculate_love_fortune(bazi_data, target_dt)
    health_score = _calculate_health_fortune(bazi_data, target_dt)

    # 计算幸运指南
    lucky_color = _get_lucky_color(bazi_data, target_dt)
    lucky_number = _get_lucky_number(bazi_data, target_dt)
    lucky_direction = _get_lucky_direction(bazi_data, target_dt)

    # 生成运势建议
    advices = _generate_weekly_advices(
        overall_score, career_score, wealth_score, love_score, health_score
    )

    # 本周关键日期
    key_dates = _get_key_dates(week_start, bazi_data)

    return {
        "week_info": {
            "year": target_dt.year,
            "week_number": week_num,
            "start_date": week_start.strftime("%Y-%m-%d"),
            "end_date": week_end.strftime("%Y-%m-%d"),
            "date_range": f"{week_start.strftime('%m.%d')} - {week_end.strftime('%m.%d')}"
        },
        "fortune_scores": {
            "overall": overall_score,
            "career": career_score,
            "wealth": wealth_score,
            "love": love_score,
            "health": health_score
        },
        "fortune_level": _get_fortune_level(overall_score),
        "lucky_guide": {
            "color": lucky_color,
            "number": lucky_number,
            "direction": lucky_direction
        },
        "advices": advices,
        "key_dates": key_dates,
        "weekly_summary": _generate_weekly_summary(
            overall_score, week_start, week_end
        )
    }


def _calculate_overall_fortune(bazi_data: Dict, target_date: datetime) -> int:
    """计算综合运势得分 (60-100)"""
    base_score = 75

    # 日干与流日关系
    day_gan = bazi_data["day_master"]
    target_day_gan_index = (target_date.day - 1) % 10
    target_day_gan = "甲乙丙丁戊己庚辛壬癸"[target_day_gan_index]

    # 五行生克加分
    wuxing_map = {
        "甲": "木", "乙": "木", "丙": "火", "丁": "火",
        "戊": "土", "己": "土", "庚": "金", "辛": "金",
        "壬": "水", "癸": "水"
    }

    user_wuxing = wuxing_map.get(day_gan, "土")
    target_wuxing = wuxing_map.get(target_day_gan, "土")

    if user_wuxing == target_wuxing:
        base_score += 10  # 五行相同，有助力
    elif _is_sheng(user_wuxing, target_wuxing):
        base_score += 15  # 五行相生，大吉
    elif _is_ke(user_wuxing, target_wuxing):
        base_score -= 5  # 五行相克，减分

    # 月份调整
    month_factor = (target_date.month % 3) * 2
    base_score += month_factor - 3

    return min(100, max(60, base_score))


def _calculate_career_fortune(bazi_data: Dict, target_date: datetime) -> int:
    """计算事业运势 (60-100)"""
    base_score = 70

    # 工作日加分
    if target_date.weekday() < 5:
        base_score += 5

    # 月初月末适合规划
    if target_date.day <= 7 or target_date.day >= 25:
        base_score += 8

    # 日主属性影响
    day_gan = bazi_data["day_master"]
    strong_day_gan = ["甲", "丙", "戊", "庚", "壬"]
    if day_gan in strong_day_gan:
        base_score += 7

    return min(100, max(60, base_score))


def _calculate_wealth_fortune(bazi_data: Dict, target_date: datetime) -> int:
    """计算财运 (60-100)"""
    base_score = 68

    # 财位日（每月5、15、25日）
    if target_date.day in [5, 15, 25]:
        base_score += 12

    # 金日财运好
    day_gan_index = (target_date.day - 1) % 10
    if day_gan_index in [6, 7]:  # 庚、辛
        base_score += 10

    # 土日生金
    if day_gan_index in [4, 5]:  # 戊、己
        base_score += 5

    return min(100, max(60, base_score))


def _calculate_love_fortune(bazi_data: Dict, target_date: datetime) -> int:
    """计算爱情运势 (60-100)"""
    base_score = 65

    # 周末加分
    if target_date.weekday() >= 5:
        base_score += 10

    # 桃花日（每月3、13、23日）
    if target_date.day in [3, 13, 23]:
        base_score += 15

    # 卯、酉、午、巳为桃花地支
    # 计算日地支
    day_zhi_index = (target_date.day - 1) % 12
    peach_blossom_indices = [3, 6, 7, 10]  # 卯、午、巳、酉
    if day_zhi_index in peach_blossom_indices:
        base_score += 8

    return min(100, max(60, base_score))


def _calculate_health_fortune(bazi_data: Dict, target_date: datetime) -> int:
    """计算健康运势 (60-100)"""
    base_score = 72

    # 周中适合运动
    if target_date.weekday() in [1, 2, 3]:
        base_score += 5

    # 水日注意健康
    day_gan_index = (target_date.day - 1) % 10
    if day_gan_index in [8, 9]:  # 壬、癸
        base_score -= 3

    return min(100, max(60, base_score))


def _get_lucky_color(bazi_data: Dict, target_date: datetime) -> str:
    """获取幸运色"""
    # 基于日主五行推荐幸运色
    day_master = bazi_data.get("day_master", "戊")
    wuxing_map = {
        "甲": "木", "乙": "木", "丙": "火", "丁": "火",
        "戊": "土", "己": "土", "庚": "金", "辛": "金",
        "壬": "水", "癸": "水"
    }
    day_wuxing = wuxing_map.get(day_master, "土")

    color_map = {
        "金": ["金色", "白色", "银色"],
        "木": ["绿色", "青色", "翠绿"],
        "水": ["黑色", "蓝色", "深蓝"],
        "火": ["红色", "紫色", "粉红"],
        "土": ["黄色", "棕色", "米色"]
    }

    colors = color_map.get(day_wuxing, ["黄色", "棕色"])
    week_num = get_week_number(target_date)
    return colors[week_num % len(colors)]


def _get_lucky_number(bazi_data: Dict, target_date: datetime) -> List[int]:
    """获取幸运数字"""
    day_gan = bazi_data["day_master"]
    gan_index = "甲乙丙丁戊己庚辛壬癸".index(day_gan)

    base_number = (gan_index + 1) * 2
    week_num = get_week_number(target_date)

    numbers = [
        (base_number + week_num) % 9 + 1,
        (base_number * 2) % 9 + 1,
        (9 - base_number % 9) % 9 + 1
    ]

    return sorted(set(numbers))


def _get_lucky_direction(bazi_data: Dict, target_date: datetime) -> str:
    """获取幸运方位"""
    day_master = bazi_data.get("day_master", "戊")
    wuxing_map = {
        "甲": "木", "乙": "木", "丙": "火", "丁": "火",
        "戊": "土", "己": "土", "庚": "金", "辛": "金",
        "壬": "水", "癸": "水"
    }
    day_wuxing = wuxing_map.get(day_master, "土")

    direction_map = {
        "金": "西方",
        "木": "东方",
        "水": "北方",
        "火": "南方",
        "土": "中央"
    }

    return direction_map.get(day_wuxing, "中央")


def _generate_weekly_advices(
    overall_score: int,
    career_score: int,
    wealth_score: int,
    love_score: int,
    health_score: int
) -> List[str]:
    """生成周运建议"""
    advices = []

    # 综合运势建议
    if overall_score >= 90:
        advices.append("本周运势极佳，大展拳脚的好时机！")
    elif overall_score >= 80:
        advices.append("本周运势不错，抓住机会行动吧！")
    elif overall_score >= 70:
        advices.append("本周运势平稳，稳步前进即可。")
    else:
        advices.append("本周运势一般，谨慎行事为妙。")

    # 事业建议
    if career_score >= 85:
        advices.append("事业运势旺盛，适合开展新项目或争取晋升。")
    elif career_score >= 70:
        advices.append("工作上保持现有节奏，注意细节。")

    # 财运建议
    if wealth_score >= 85:
        advices.append("财运亨通，可考虑投资理财，但不宜贪心。")
    elif wealth_score >= 70:
        advices.append("财运平稳，理性消费，量入为出。")

    # 爱情建议
    if love_score >= 85:
        advices.append("桃花运旺盛，单身者有机会邂逅良缘。")
    elif love_score >= 70:
        advices.append("感情生活平稳，多与伴侣沟通。")

    # 健康建议
    if health_score >= 85:
        advices.append("精力充沛，适合运动健身。")
    elif health_score >= 70:
        advices.append("注意劳逸结合，保持规律作息。")

    return advices


def _get_key_dates(week_start: datetime, bazi_data: Dict) -> List[Dict]:
    """获取本周关键日期"""
    key_dates = []

    for i in range(7):
        current_date = week_start + timedelta(days=i)
        weekday_names = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"]
        weekday = weekday_names[i]

        # 计算当天运势
        day_score = _calculate_overall_fortune(bazi_data, current_date)

        # 找出高分日和特殊日期
        if day_score >= 90:
            key_dates.append({
                "date": current_date.strftime("%m-%d"),
                "weekday": weekday,
                "type": "幸运日",
                "description": "运势最佳，适合重要安排"
            })
        elif i >= 5:  # 周末
            key_dates.append({
                "date": current_date.strftime("%m-%d"),
                "weekday": weekday,
                "type": "休息日",
                "description": "放松心情，享受生活"
            })

        if len(key_dates) >= 3:
            break

    return key_dates


def _generate_weekly_summary(
    overall_score: int,
    week_start: datetime,
    week_end: datetime
) -> str:
    """生成本周运势总结"""
    level = _get_fortune_level(overall_score)

    summaries = {
        "大吉": f"本周（{week_start.strftime('%m.%d')} - {week_end.strftime('%m.%d')}）运势非常出色！"
               f"各方面都有不错的表现，是积极主动的好时机。建议把握机会，勇敢追求目标。",
        "吉": f"本周（{week_start.strftime('%m.%d')} - {week_end.strftime('%m.%d')}）运势良好。"
              f"大部分事情进展顺利，保持积极的心态，稳步前进即可。",
        "平": f"本周（{week_start.strftime('%m.%d')} - {week_end.strftime('%m.%d')}）运势平稳。"
              f"没有大起大落，适合按部就班地完成计划，不宜冒险。",
        "小凶": f"本周（{week_start.strftime('%m.%d')} - {week_end.strftime('%m.%d')}）运势一般。"
               f"需要更加谨慎，避免冲动决策，多听取他人建议。"
    }

    return summaries.get(level, summaries["平"])


def _get_fortune_level(score: int) -> str:
    """根据分数获取运势等级"""
    if score >= 90:
        return "大吉"
    elif score >= 80:
        return "吉"
    elif score >= 70:
        return "平"
    else:
        return "小凶"


def _is_sheng(from_wuxing: str, to_wuxing: str) -> bool:
    """判断五行相生"""
    sheng_map = {
        "木": "火",
        "火": "土",
        "土": "金",
        "金": "水",
        "水": "木"
    }
    return sheng_map.get(from_wuxing) == to_wuxing


def _is_ke(from_wuxing: str, to_wuxing: str) -> bool:
    """判断五行相克"""
    ke_map = {
        "木": "土",
        "土": "水",
        "水": "火",
        "火": "金",
        "金": "木"
    }
    return ke_map.get(from_wuxing) == to_wuxing


def generate_interactive_test(seed: int = None) -> Dict:
    """
    生成交互式心理测试题

    Args:
        seed: 随机种子，用于生成不同测试

    Returns:
        测试题数据
    """
    import random

    if seed is not None:
        random.seed(seed)
    else:
        random.seed()

    # 测试题库
    question_pool = [
        {
            "id": 1,
            "question": "如果让你选择一个超能力，你最想拥有？",
            "options": [
                {"text": "读心术", "score": {"career": 6, "love": 8, "wealth": 4}},
                {"text": "预知未来", "score": {"career": 9, "love": 5, "wealth": 7}},
                {"text": "隐身术", "score": {"career": 4, "love": 6, "wealth": 9}},
                {"text": "飞行能力", "score": {"career": 7, "love": 7, "wealth": 6}}
            ]
        },
        {
            "id": 2,
            "question": "周末你最想做什么？",
            "options": [
                {"text": "宅家追剧", "score": {"career": 3, "love": 9, "wealth": 5}},
                {"text": "户外运动", "score": {"career": 8, "love": 6, "wealth": 6}},
                {"text": "朋友聚会", "score": {"career": 5, "love": 8, "wealth": 7}},
                {"text": "学习充电", "score": {"career": 10, "love": 4, "wealth": 8}}
            ]
        },
        {
            "id": 3,
            "question": "你更喜欢哪种天气？",
            "options": [
                {"text": "晴空万里", "score": {"career": 8, "love": 7, "wealth": 7}},
                {"text": "细雨绵绵", "score": {"career": 5, "love": 9, "wealth": 5}},
                {"text": "秋高气爽", "score": {"career": 7, "love": 6, "wealth": 8}},
                {"text": "大雪纷飞", "score": {"career": 6, "love": 5, "wealth": 9}}
            ]
        },
        {
            "id": 4,
            "question": "面对困难，你通常怎么做？",
            "options": [
                {"text": "迎难而上", "score": {"career": 10, "love": 6, "wealth": 8}},
                {"text": "寻求帮助", "score": {"career": 6, "love": 9, "wealth": 6}},
                {"text": "绕道而行", "score": {"career": 4, "love": 7, "wealth": 7}},
                {"text": "冷静分析", "score": {"career": 9, "love": 5, "wealth": 9}}
            ]
        },
        {
            "id": 5,
            "question": "你最看重生活中的什么？",
            "options": [
                {"text": "事业成就", "score": {"career": 10, "love": 4, "wealth": 8}},
                {"text": "爱情家庭", "score": {"career": 4, "love": 10, "wealth": 5}},
                {"text": "财富自由", "score": {"career": 6, "love": 5, "wealth": 10}},
                {"text": "内心平静", "score": {"career": 5, "love": 7, "wealth": 6}}
            ]
        }
    ]

    # 随机选择3题
    selected_questions = random.sample(question_pool, 3)

    return {
        "test_id": f"test_{random.randint(1000, 9999)}",
        "title": "本周运势心理测试",
        "description": "回答以下问题，发现你的本周运势密码",
        "questions": selected_questions,
        "total_questions": len(selected_questions)
    }


def calculate_test_result(answers: List[int], test_id: str) -> Dict:
    """
    计算测试结果

    Args:
        answers: 用户答案列表
        test_id: 测试ID

    Returns:
        测试结果分析
    """
    # 重新生成同样的测试以获取题目
    import random
    seed = int(test_id.split("_")[1])
    random.seed(seed)
    test_data = generate_interactive_test(seed)

    # 统计得分
    career_total = 0
    love_total = 0
    wealth_total = 0

    for i, question in enumerate(test_data["questions"]):
        if i < len(answers):
            answer_index = answers[i]
            if answer_index < len(question["options"]):
                scores = question["options"][answer_index]["score"]
                career_total += scores["career"]
                love_total += scores["love"]
                wealth_total += scores["wealth"]

    # 计算最终分数
    question_count = len(answers)
    career_score = min(100, 60 + (career_total / question_count) * 3)
    love_score = min(100, 60 + (love_total / question_count) * 3)
    wealth_score = min(100, 60 + (wealth_total / question_count) * 3)
    overall_score = int((career_score + love_score + wealth_score) / 3)

    # 生成测试分析
    personality = _analyze_personality(career_score, love_score, wealth_score)

    return {
        "overall_score": int(overall_score),
        "scores": {
            "career": int(career_score),
            "love": int(love_score),
            "wealth": int(wealth_score)
        },
        "personality": personality,
        "fortune_level": _get_fortune_level(int(overall_score))
    }


def _analyze_personality(career: float, love: float, wealth: float) -> Dict:
    """分析性格特点"""
    dominant = max([("事业", career), ("爱情", love), ("财富", wealth)], key=lambda x: x[1])

    personality_types = {
        "事业": {
            "type": "事业型",
            "description": "你是一个有抱负和野心的人，注重职业发展和个人成就。"
                         "本周适合制定工作计划和追求晋升机会。",
            "advice": "建议在工作中保持专注，同时注意平衡生活，避免过度劳累。"
        },
        "爱情": {
            "type": "情感型",
            "description": "你是一个重视感情和人际关系的人，追求温暖和谐的生活。"
                         "本周适合与朋友聚会或与伴侣共度美好时光。",
            "advice": "建议在感情中保持真诚，但也要关注个人发展和独立空间。"
        },
        "财富": {
            "type": "实用型",
            "description": "你是一个务实和精明的人，注重物质生活和经济稳定。"
                         "本周适合进行理财规划或投资考虑。",
            "advice": "建议在财务上保持理性，避免冲动消费，同时追求长期收益。"
        }
    }

    return personality_types.get(dominant[0], personality_types["事业"])
