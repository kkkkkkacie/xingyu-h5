"""
中国生肖运势计算器
根据生肖和日期计算运势
"""

import random
from datetime import date
from typing import Dict
from enum import Enum

from app.models.chinese_zodiac import ChineseZodiac, get_zodiac_info, get_zodiac_emoji


class FortunePeriod(str, Enum):
    """运势周期"""
    TODAY = "today"
    WEEK = "week"
    MONTH = "month"


class ChineseZodiacFortuneCalculator:
    """生肖运势计算器"""

    def __init__(self):
        # 运势描述库
        self.fortune_descriptions = {
            "love": {
                "high": [
                    "桃花朵朵开，爱情运势极佳",
                    "魅力四射，异性缘旺",
                    "感情甜蜜，与伴侣默契十足",
                    "有望遇到心仪对象",
                    "单身者桃花运旺盛"
                ],
                "medium": [
                    "感情平稳，保持现状",
                    "适合与伴侣深入交流",
                    "爱情运势平稳向上",
                    "多关注对方的感受",
                    "感情发展需要时间"
                ],
                "low": [
                    "注意沟通方式，避免争吵",
                    "感情有小摩擦需要调节",
                    "不适合表白或做出重大决定",
                    "保持冷静，理智处理感情",
                    "感情运势低迷，需耐心等待"
                ]
            },
            "career": {
                "high": [
                    "事业运势强劲，工作顺利",
                    "有机会获得上司赏识",
                    "工作效率高，成果显著",
                    "适合争取晋升或加薪",
                    "事业发展进入快车道"
                ],
                "medium": [
                    "工作状态平稳",
                    "保持专注，稳步前进",
                    "需要耐心和毅力",
                    "机会与挑战并存",
                    "适合学习提升自己"
                ],
                "low": [
                    "工作压力较大，注意调节",
                    "避免与同事发生冲突",
                    "不宜做重大决策",
                    "需要低调行事",
                    "适合总结反思"
                ]
            },
            "wealth": {
                "high": [
                    "财运亨通，正财偏财两旺",
                    "投资运佳，可适当理财",
                    "收入有望增加",
                    "适合理财投资",
                    "偏财运旺，可尝试小赌"
                ],
                "medium": [
                    "财运平稳，收支平衡",
                    "理性消费，避免浪费",
                    "不宜大额投资",
                    "财务状况稳定",
                    "适合储蓄和保守理财"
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
                    "适合运动锻炼",
                    "身体各项指标良好",
                    "保持良好作息",
                    "免疫力强，不易生病"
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
                    "情绪波动影响健康",
                    "需要适当运动",
                    "注意预防感冒"
                ]
            },
            "study": {
                "high": [
                    "学习效率高，记忆力强",
                    "考试运佳，成绩理想",
                    "适合学习新知识",
                    "思维敏捷，理解力强",
                    "学习事半功倍"
                ],
                "medium": [
                    "学习状态平稳",
                    "需要制定学习计划",
                    "循序渐进，稳步提升",
                    "适合复习巩固",
                    "保持专注很重要"
                ],
                "low": [
                    "注意力难以集中",
                    "学习效率偏低",
                    "需要调整学习方法",
                    "不宜参加重要考试",
                    "适当放松，调节心态"
                ]
            }
        }

        # 幸运色库
        self.lucky_colors = [
            "红色", "橙色", "黄色", "绿色", "青色",
            "蓝色", "紫色", "粉色", "白色", "黑色", "金色", "银色"
        ]

        # 幸运物品库
        self.lucky_items = [
            "水晶", "貔貅", "平安符", "红绳", "玉佩",
            "金属饰品", "木制品", "香薰", "植物", "书籍",
            "笔记本", "钢笔", "护身符", "生肖摆件", "风铃"
        ]

        # 幸运方位库
        self.lucky_directions = [
            "正东", "东南", "正南", "西南",
            "正西", "西北", "正北", "东北"
        ]

    def calculate_daily_fortune(self, zodiac: ChineseZodiac, target_date: date) -> Dict:
        """计算每日运势"""
        # 使用日期和生肖作为随机种子，确保同一天同一生肖得到相同结果
        seed = int(target_date.strftime("%Y%m%d")) + zodiac.value.__hash__()
        random.seed(seed)

        # 获取生肖信息
        zodiac_info = get_zodiac_info(zodiac)

        # 生成5个维度的分数（60-100）
        scores = {
            "love": random.randint(60, 100),
            "career": random.randint(60, 100),
            "wealth": random.randint(60, 100),
            "health": random.randint(60, 100),
            "study": random.randint(60, 100)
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
        overall_desc = self._generate_overall_description(zodiac_info["name"], overall_score, overall_level)
        advice = self._generate_advice(zodiac_info["name"], overall_score)

        return {
            "zodiac": zodiac.value,
            "zodiac_name": zodiac_info["name"],
            "emoji": get_zodiac_emoji(zodiac),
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
            "advice": advice
        }

    def calculate_weekly_fortune(self, zodiac: ChineseZodiac, target_date: date) -> Dict:
        """计算本周运势"""
        # 使用周的第一天作为种子
        week_start = target_date
        while week_start.weekday() != 0:  # 周一
            week_start = week_start.replace(day=week_start.day - 1)

        week_end = week_start.replace(day=week_start.day + 6)

        result = self.calculate_daily_fortune(zodiac, week_start)
        result["period"] = "week"
        result["date"] = None
        result["week_start"] = week_start.strftime("%Y-%m-%d")
        result["week_end"] = week_end.strftime("%Y-%m-%d")

        # 添加本周亮点
        result["weekly_highlights"] = self._generate_weekly_highlights(
            result["zodiac_name"],
            result["overall"]["score"]
        )

        # 生成每日运势概览
        result["daily_fortunes"] = []
        for i in range(7):
            daily_date = week_start.replace(day=week_start.day + i)
            daily = self.calculate_daily_fortune(zodiac, daily_date)
            result["daily_fortunes"].append({
                "date": daily_date.strftime("%m-%d"),
                "overall_score": daily["overall"]["score"],
                "stars": daily["overall"]["stars"]
            })

        return result

    def calculate_monthly_fortune(self, zodiac: ChineseZodiac, target_date: date) -> Dict:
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

        result = self.calculate_daily_fortune(zodiac, month_start)
        result["period"] = "month"
        result["date"] = None
        result["month"] = month_start.strftime("%Y-%m")

        # 添加本月建议
        result["monthly_advice"] = self._generate_monthly_advice(
            result["zodiac_name"],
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

    def _generate_overall_description(self, zodiac_name: str, score: int, level: str) -> str:
        """生成综合运势描述"""
        if level == "high":
            templates = [
                f"{zodiac_name}今日运势大好，诸事顺遂",
                f"{zodiac_name}今日运势极佳，把握机会",
                f"{zodiac_name}今日紫气东来，贵人相助",
                f"{zodiac_name}今日运势旺盛，心想事成"
            ]
        elif level == "medium":
            templates = [
                f"{zodiac_name}今日运势平稳，稳中求进",
                f"{zodiac_name}今日运势平稳向上，保持积极",
                f"{zodiac_name}今日运势平稳，按部就班",
                f"{zodiac_name}今日运势尚可，顺其自然"
            ]
        else:
            templates = [
                f"{zodiac_name}今日运势低迷，宜静不宜动",
                f"{zodiac_name}今日运势欠佳，低调行事",
                f"{zodiac_name}今日运势平平，谨慎为上",
                f"{zodiac_name}今日运势不佳，耐心等待"
            ]

        return templates[hash(f"{zodiac_name}{score}") % len(templates)]

    def _generate_advice(self, zodiac_name: str, score: int) -> str:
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

        return advices[hash(f"{zodiac_name}{score}") % len(advices)]

    def _generate_weekly_highlights(self, zodiac_name: str, score: int) -> list[str]:
        """生成本周亮点"""
        all_highlights = [
            "财运方面有意外收获",
            "工作上会有重要突破",
            "感情生活多姿多彩",
            "健康状况良好，精力充沛",
            "学习和考试运佳",
            "人际关系和谐融洽",
            "贵人运旺，得贵人相助",
            "适合开展新的计划",
            "财运稳定，收支平衡",
            "事业运稳步上升"
        ]

        # 根据分数选择3-5个亮点
        num_highlights = min(max(score // 25, 3), 5)
        random.seed(hash(f"{zodiac_name}{score}"))
        return random.sample(all_highlights, num_highlights)

    def _generate_monthly_advice(self, zodiac_name: str, score: int) -> list[str]:
        """生成本月建议"""
        all_advices = [
            "制定明确的月度计划，并严格执行",
            "多参加社交活动，拓展人脉关系",
            "注意劳逸结合，保持健康的生活方式",
            "理性消费，做好理财规划",
            "学习新技能，提升自己的竞争力",
            "保持积极乐观的心态",
            "关注家人的需求和感受",
            "抓住机遇，勇于尝试新事物",
            "注意细节，避免因小失大",
            "定期反思和总结，持续改进"
        ]

        # 根据分数选择3-5个建议
        num_advices = min(max(score // 25, 3), 5)
        random.seed(hash(f"{zodiac_name}{score}month"))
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
_calculator = ChineseZodiacFortuneCalculator()


def calculate_chinese_zodiac_fortune(
    zodiac: ChineseZodiac,
    period: FortunePeriod = FortunePeriod.TODAY
) -> Dict:
    """
    计算生肖运势

    Args:
        zodiac: 生肖
        period: 运势周期 (today/week/month)

    Returns:
        运势数据字典
    """
    today = date.today()

    if period == FortunePeriod.TODAY:
        return _calculator.calculate_daily_fortune(zodiac, today)
    elif period == FortunePeriod.WEEK:
        return _calculator.calculate_weekly_fortune(zodiac, today)
    elif period == FortunePeriod.MONTH:
        return _calculator.calculate_monthly_fortune(zodiac, today)
    else:
        return _calculator.calculate_daily_fortune(zodiac, today)
