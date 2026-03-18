"""
血型运势计算器
根据血型和日期计算运势
"""

import random
from datetime import date
from typing import Dict
from enum import Enum

from app.models.blood_type import BloodType, get_blood_type_info, get_blood_type_emoji


class FortunePeriod(str, Enum):
    """运势周期"""
    TODAY = "today"
    WEEK = "week"
    MONTH = "month"


class BloodTypeFortuneCalculator:
    """血型运势计算器"""

    def __init__(self):
        # 运势描述库
        self.fortune_descriptions = {
            "love": {
                "high": [
                    "感情运佳，与伴侣甜蜜温馨",
                    "魅力四射，异性缘旺盛",
                    "适合表白或求婚",
                    "单身者有望遇到心仪对象",
                    "感情生活丰富多彩"
                ],
                "medium": [
                    "感情运势平稳",
                    "适合与对方深入交流",
                    "感情发展需要时间",
                    "保持耐心，感情自然来",
                    "注意沟通方式"
                ],
                "low": [
                    "避免争吵，多包容理解",
                    "感情有小摩擦需调节",
                    "不宜表白或做出重大决定",
                    "保持冷静，理智处理",
                    "给对方一些空间"
                ]
            },
            "career": {
                "high": [
                    "事业运势旺盛，工作顺利",
                    "有机会获得晋升或加薪",
                    "工作效率高，成果显著",
                    "上司赏识，同事支持",
                    "适合开拓新项目"
                ],
                "medium": [
                    "工作状态平稳",
                    "稳步前进，踏实工作",
                    "需要保持专注",
                    "机会与挑战并存",
                    "适合学习提升"
                ],
                "low": [
                    "工作压力较大",
                    "避免与同事发生冲突",
                    "不宜做出重大决策",
                    "低调行事，耐心等待",
                    "注意细节，避免疏忽"
                ]
            },
            "wealth": {
                "high": [
                    "财运亨通，正财偏财两旺",
                    "投资运佳，可适当理财",
                    "收入有望增加",
                    "适合创业或拓展业务",
                    "偏财运旺，可尝试小投"
                ],
                "medium": [
                    "财运平稳，收支平衡",
                    "理性消费，避免浪费",
                    "储蓄为主，稳健理财",
                    "不宜大额投资",
                    "注意开支"
                ],
                "low": [
                    "注意控制开支",
                    "不宜借贷或投资",
                    "财运低迷，需谨慎",
                    "避免冲动消费",
                    "适合制定理财计划"
                ]
            },
            "health": {
                "high": [
                    "精力充沛，状态极佳",
                    "免疫力强，不易生病",
                    "适合运动锻炼",
                    "身体各项指标良好",
                    "保持良好作息"
                ],
                "medium": [
                    "身体状况平稳",
                    "注意劳逸结合",
                    "保持健康生活习惯",
                    "适合户外活动",
                    "注意饮食均衡"
                ],
                "low": [
                    "注意休息，避免熬夜",
                    "小心肠胃不适",
                    "情绪影响健康",
                    "需要适当运动",
                    "注意预防感冒"
                ]
            },
            "mood": {
                "high": [
                    "心情愉悦，精神饱满",
                    "乐观积极，充满能量",
                    "适合社交活动",
                    "思维敏捷，创造力强",
                    "笑容常在，魅力十足"
                ],
                "medium": [
                    "心情平稳",
                    "保持乐观心态",
                    "适度放松很重要",
                    "注意调节情绪",
                    "多与朋友交流"
                ],
                "low": [
                    "情绪低落，需要调节",
                    "注意休息，放松身心",
                    "避免压力过大",
                    "适当运动或冥想",
                    "寻求朋友支持"
                ]
            }
        }

        # 幸运色库
        self.lucky_colors = [
            "红色", "粉色", "橙色", "黄色", "绿色",
            "青色", "蓝色", "紫色", "白色", "黑色", "金色", "银色"
        ]

        # 幸运物品库
        self.lucky_items = [
            "水晶", "平安符", "红绳", "玉佩", "金属饰品",
            "木质手串", "香薰", "绿植", "书籍", "笔记本",
            "钢笔", "护身符", "宝石", "香水", "咖啡"
        ]

        # 幸运方位库
        self.lucky_directions = [
            "正东", "东南", "正南", "西南",
            "正西", "西北", "正北", "东北"
        ]

    def calculate_daily_fortune(self, blood_type: BloodType, target_date: date) -> Dict:
        """计算每日运势"""
        # 使用日期和血型作为随机种子
        seed = int(target_date.strftime("%Y%m%d")) + blood_type.value.__hash__()
        random.seed(seed)

        # 获取血型信息
        blood_info = get_blood_type_info(blood_type)

        # 生成5个维度的分数（60-100）
        scores = {
            "love": random.randint(60, 100),
            "career": random.randint(60, 100),
            "wealth": random.randint(60, 100),
            "health": random.randint(60, 100),
            "mood": random.randint(60, 100)
        }

        # 计算综合分数
        overall_score = sum(scores.values()) // len(scores)

        # 生成幸运信息
        lucky_color = random.choice(self.lucky_colors)
        lucky_number = random.randint(1, 9)
        lucky_direction = random.choice(self.lucky_directions)
        lucky_item = random.choice(self.lucky_items)

        # 生成运势描述
        categories = {}
        for key, score in scores.items():
            level = "high" if score >= 85 else "medium" if score >= 70 else "low"
            description = random.choice(self.fortune_descriptions[key][level])
            categories[key] = {
                "score": score,
                "stars": self._score_to_stars(score),
                "description": description
            }

        # 生成综合描述和建议
        overall_level = "high" if overall_score >= 85 else "medium" if overall_score >= 70 else "low"
        overall_desc = self._generate_overall_description(blood_info["name"], overall_score, overall_level)
        advice = self._generate_advice(blood_info["name"], overall_score)

        return {
            "blood_type": blood_type.value,
            "blood_type_name": blood_info["name"],
            "emoji": get_blood_type_emoji(blood_type),
            "date": target_date.strftime("%Y-%m-%d"),
            "period": "today",
            "overall": {
                "score": overall_score,
                "stars": self._score_to_stars(overall_score),
                "description": overall_desc
            },
            "categories": categories,
            "lucky": {
                "color": lucky_color,
                "number": lucky_number,
                "direction": lucky_direction,
                "item": lucky_item
            },
            "advice": advice,
            "personality_tip": self._generate_personality_tip(blood_info),
            "health_tip": self._generate_health_tip(blood_info)
        }

    def calculate_weekly_fortune(self, blood_type: BloodType, target_date: date) -> Dict:
        """计算本周运势"""
        # 使用周的第一天作为种子
        week_start = target_date
        while week_start.weekday() != 0:  # 周一
            week_start = week_start.replace(day=week_start.day - 1)

        week_end = week_start.replace(day=week_start.day + 6)

        result = self.calculate_daily_fortune(blood_type, week_start)
        result["period"] = "week"
        result["date"] = None
        result["week_start"] = week_start.strftime("%Y-%m-%d")
        result["week_end"] = week_end.strftime("%Y-%m-%d")

        # 添加本周亮点
        result["weekly_highlights"] = self._generate_weekly_highlights(
            result["blood_type_name"],
            result["overall"]["score"]
        )

        # 生成每日运势概览
        result["daily_fortunes"] = []
        for i in range(7):
            daily_date = week_start.replace(day=week_start.day + i)
            daily = self.calculate_daily_fortune(blood_type, daily_date)
            result["daily_fortunes"].append({
                "date": daily_date.strftime("%m-%d"),
                "overall_score": daily["overall"]["score"],
                "stars": daily["overall"]["stars"]
            })

        return result

    def calculate_monthly_fortune(self, blood_type: BloodType, target_date: date) -> Dict:
        """计算本月运势"""
        # 使用月份的第一天作为种子
        month_start = target_date.replace(day=1)

        # 获取该月最后一天
        if target_date.month == 12:
            month_end = target_date.replace(year=target_date.year + 1, month=1, day=1)
            month_end = month_end.replace(day=month_end.day - 1)
        else:
            month_end = target_date.replace(month=target_date.month + 1, day=1)
            month_end = month_end.replace(day=month_end.day - 1)

        result = self.calculate_daily_fortune(blood_type, month_start)
        result["period"] = "month"
        result["date"] = None
        result["month"] = month_start.strftime("%Y-%m")

        # 添加本月建议
        result["monthly_advice"] = self._generate_monthly_advice(
            result["blood_type_name"],
            result["overall"]["score"]
        )

        # 生成幸运日期
        result["lucky_dates"] = self._generate_lucky_dates(month_start, month_end)

        return result

    def _score_to_stars(self, score: int) -> str:
        """将分数转换为星级"""
        if score >= 95:
            return "★★★★★"
        elif score >= 85:
            return "★★★★☆"
        elif score >= 75:
            return "★★★☆☆"
        elif score >= 65:
            return "★★☆☆☆"
        else:
            return "★☆☆☆☆"

    def _generate_overall_description(self, blood_name: str, score: int, level: str) -> str:
        """生成综合运势描述"""
        if level == "high":
            templates = [
                f"{blood_name}今日运势大好，诸事顺遂",
                f"{blood_name}今日运势极佳，把握机会",
                f"{blood_name}今日能量充沛，心想事成",
                f"{blood_name}今日运势旺盛，积极进取"
            ]
        elif level == "medium":
            templates = [
                f"{blood_name}今日运势平稳，稳中求进",
                f"{blood_name}今日运势平稳向上，保持积极",
                f"{blood_name}今日运势尚可，按部就班",
                f"{blood_name}今日运势平稳，顺其自然"
            ]
        else:
            templates = [
                f"{blood_name}今日运势低迷，宜静不宜动",
                f"{blood_name}今日运势欠佳，低调行事",
                f"{blood_name}今日运势平平，谨慎为上",
                f"{blood_name}今日运势不佳，耐心等待"
            ]

        return templates[hash(f"{blood_name}{score}") % len(templates)]

    def _generate_advice(self, blood_name: str, score: int) -> str:
        """生成建议"""
        if score >= 85:
            advices = [
                "今日运势大好，可以大胆行动，把握机会",
                "适合开展新计划，成功概率很高",
                "积极进取，充分利用今日的好运",
                "贵人运旺，可以多与人沟通交流"
            ]
        elif score >= 70:
            advices = [
                "保持平稳心态，按计划行事",
                "适合处理日常事务，稳步前进",
                "多注意细节，避免疏忽大意",
                "劳逸结合，保持良好状态"
            ]
        else:
            advices = [
                "宜静不宜动，低调行事为妙",
                "谨慎处理各项事务，避免冲动",
                "适合反思和总结，不宜做重大决定",
                "保持冷静，等待时机好转"
            ]

        return advices[hash(f"{blood_name}{score}") % len(advices)]

    def _generate_personality_tip(self, blood_info: dict) -> str:
        """生成性格小贴士"""
        strengths = blood_info.get("personality", {}).get("strengths", [])
        keywords = blood_info.get("traits", {}).get("keywords", [])

        tips = [
            f"发挥{strengths[0] if strengths else '优势'}特质",
            f"保持{keywords[0] if keywords else '本色'}本色",
            f"利用{blood_info.get('name', '血型')}的独特优势",
            f"发挥{blood_info.get('name', '血型')}的性格特长"
        ]

        return tips[hash(blood_info.get("name", "")) % len(tips)]

    def _generate_health_tip(self, blood_info: dict) -> str:
        """生成健康小贴士"""
        health = blood_info.get("health", {})
        risks = health.get("risks", [])
        advice = health.get("advice", "")

        if advice:
            return advice
        if risks:
            return f"注意预防{risks[0]}"
        return "保持健康生活方式"

    def _generate_weekly_highlights(self, blood_name: str, score: int) -> list[str]:
        """生成本周亮点"""
        all_highlights = [
            "财运方面有意外收获",
            "工作上会有重要突破",
            "感情生活多姿多彩",
            "健康状况良好，精力充沛",
            "人际关系和谐融洽",
            "贵人运旺，得贵人相助",
            "适合开展新的计划",
            "财运稳定，收支平衡",
            "事业运稳步上升",
            "学习运佳，思维敏捷"
        ]

        # 根据分数选择3-5个亮点
        num_highlights = min(max(score // 25, 3), 5)
        random.seed(hash(f"{blood_name}{score}"))
        return random.sample(all_highlights, num_highlights)

    def _generate_monthly_advice(self, blood_name: str, score: int) -> list[str]:
        """生成本月建议"""
        all_advices = [
            "制定明确的月度计划，并严格执行",
            "多参加社交活动，拓展人脉关系",
            "注意劳逸结合，保持健康的生活方式",
            "理性消费，做好理财规划",
            "学习新技能，提升自己的竞争力",
            "保持积极乐观的心态",
            "关注家人朋友的需求和感受",
            "抓住机遇，勇于尝试新事物",
            "注意细节，避免因小失大",
            "定期反思和总结，持续改进"
        ]

        # 根据分数选择3-5个建议
        num_advices = min(max(score // 25, 3), 5)
        random.seed(hash(f"{blood_name}{score}month"))
        return random.sample(all_advices, num_advices)

    def _generate_lucky_dates(self, month_start: date, month_end: date) -> list[str]:
        """生成幸运日期"""
        num_days = month_end.day
        random.seed(month_start.strftime("%Y%m"))

        # 随机选择3-5个幸运日期
        num_lucky = random.randint(3, 5)
        lucky_days = random.sample(range(1, num_days + 1), num_lucky)
        lucky_days.sort()

        month_str = month_start.strftime("%Y-%m")
        return [f"{month_str}-{day:02d}" for day in lucky_days]


# 全局计算器实例
_calculator = BloodTypeFortuneCalculator()


def calculate_blood_type_fortune(
    blood_type: BloodType,
    period: FortunePeriod = FortunePeriod.TODAY
) -> Dict:
    """
    计算血型运势

    Args:
        blood_type: 血型
        period: 运势周期 (today/week/month)

    Returns:
        运势数据字典
    """
    today = date.today()

    if period == FortunePeriod.TODAY:
        return _calculator.calculate_daily_fortune(blood_type, today)
    elif period == FortunePeriod.WEEK:
        return _calculator.calculate_weekly_fortune(blood_type, today)
    elif period == FortunePeriod.MONTH:
        return _calculator.calculate_monthly_fortune(blood_type, today)
    else:
        return _calculator.calculate_daily_fortune(blood_type, today)
