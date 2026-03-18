"""
星座运势计算引擎
生成12星座的运势数据
"""

import random
from typing import Dict, List, Optional
from datetime import datetime, date, timedelta
from app.models.zodiac import ZodiacSign, FortunePeriod, get_zodiac_info


class ZodiacFortuneCalculator:
    """星座运势计算器"""

    def __init__(self):
        # 运势关键词库
        self.fortune_keywords = {
            "love": {
                "positive": ["桃花旺盛", "缘分降临", "浪漫邂逅", "感情升温", "甜蜜互动"],
                "neutral": ["平稳发展", "维持现状", "理智对待", "耐心等待", "顺其自然"],
                "negative": ["避免争吵", "冷静处理", "多沟通", "控制情绪", "三思后行"]
            },
            "career": {
                "positive": ["工作顺利", "机遇降临", "升职加薪", "获得认可", "表现突出"],
                "neutral": ["按部就班", "稳中求进", "保持耐心", "踏实工作", "等待时机"],
                "negative": ["小心谨慎", "避免冲突", "低调行事", "多思考", "防小人"]
            },
            "wealth": {
                "positive": ["财运亨通", "意外之财", "投资获利", "收入增加", "偏财不错"],
                "neutral": ["收支平衡", "理性消费", "适度理财", "控制开支", "稳定增长"],
                "negative": ["控制消费", "避免投资", "谨慎理财", "节约开支", "理性购物"]
            },
            "health": {
                "positive": ["精力充沛", "身体康健", "状态良好", "适合运动", "注意保养"],
                "neutral": ["保持作息", "适度运动", "注意饮食", "规律生活", "劳逸结合"],
                "negative": ["注意休息", "避免熬夜", "清淡饮食", "放松身心", "适度锻炼"]
            },
            "study": {
                "positive": ["思维敏捷", "学习效率高", "记忆力好", "灵感丰富", "适合进修"],
                "neutral": ["稳步前进", "保持专注", "制定计划", "循序渐进", "打好基础"],
                "negative": ["集中注意力", "避免分心", "调整方法", "劳逸结合", "不要急躁"]
            }
        }

        # 运势建议模板
        self.fortune_advice = {
            "love": [
                "今日感情运势不错，适合表达心意",
                "感情需要经营，多关心对方",
                "单身者有机会遇到心仪对象",
                "有伴侣者感情稳定，可以计划未来",
                "注意沟通方式，避免产生误会"
            ],
            "career": [
                "工作中可能遇到新的机会，把握住",
                "保持专注，工作效率会提升",
                "与同事合作愉快，团队协作良好",
                "注意细节，避免出现疏漏",
                "展现你的能力，获得领导认可"
            ],
            "wealth": [
                "财运平稳，适宜理性消费",
                "可能有意外收获，记得储蓄",
                "投资需谨慎，多咨询专家",
                "避免冲动购物，理性消费",
                "适当理财，让钱生钱"
            ],
            "health": [
                "注意休息，保持良好作息",
                "适合户外运动，呼吸新鲜空气",
                "饮食清淡，多吃蔬菜水果",
                "保持心情愉快，释放压力",
                "适当锻炼，增强体质"
            ],
            "overall": [
                "保持积极心态，好运自然来",
                "把握今天的机会，勇往直前",
                "遇到困难不要退缩，坚持就是胜利",
                "平衡工作与生活，享受美好时光",
                "相信自己，你可以做得更好"
            ]
        }

        # 幸运元素库
        self.lucky_items = {
            "colors": ["红色", "橙色", "黄色", "绿色", "蓝色", "紫色", "粉色", "白色", "黑色", "金色"],
            "numbers": list(range(1, 10)),
            "directions": ["东方", "南方", "西方", "北方", "东南方", "西南方", "西北方", "东北方"],
            "items": ["钱包", "手机", "笔记本", "水杯", "钥匙扣", "手表", "饰品", "书籍"]
        }

    def calculate_daily_fortune(
        self,
        sign: ZodiacSign,
        target_date: Optional[date] = None
    ) -> Dict:
        """
        计算单日运势

        Args:
            sign: 星座
            target_date: 目标日期，默认为今天

        Returns:
            运势数据
        """
        if target_date is None:
            target_date = date.today()

        # 获取星座基本信息
        zodiac_info = get_zodiac_info(sign)

        # 使用日期作为随机种子，确保同一天的运势相同
        seed = int(target_date.strftime("%Y%m%d")) + list(ZodiacSign).index(sign)
        random.seed(seed)

        # 生成5维运势分数 (60-100)
        scores = {
            "love": random.randint(60, 100),
            "career": random.randint(60, 100),
            "wealth": random.randint(60, 100),
            "health": random.randint(60, 100),
            "study": random.randint(60, 100)
        }

        # 计算综合分数
        overall_score = sum(scores.values()) // len(scores)

        # 生成星级
        overall_stars = self._score_to_stars(overall_score)
        love_stars = self._score_to_stars(scores["love"])
        career_stars = self._score_to_stars(scores["career"])
        wealth_stars = self._score_to_stars(scores["wealth"])
        health_stars = self._score_to_stars(scores["health"])
        study_stars = self._score_to_stars(scores["study"])

        # 生成幸运元素
        lucky_elements = self._generate_lucky_elements(seed)

        # 运势描述
        overall_desc = self._get_fortune_description(overall_score)
        love_desc = self._get_category_description("love", scores["love"])
        career_desc = self._get_category_description("career", scores["career"])
        wealth_desc = self._get_category_description("wealth", scores["wealth"])
        health_desc = self._get_category_description("health", scores["health"])
        study_desc = self._get_category_description("study", scores["study"])

        return {
            "sign": sign.value,
            "sign_name": zodiac_info.get("name"),
            "symbol": zodiac_info.get("symbol"),
            "color": zodiac_info.get("color"),
            "date": target_date.isoformat(),
            "period": "today",
            "overall": {
                "score": overall_score,
                "stars": overall_stars,
                "description": overall_desc
            },
            "categories": {
                "love": {
                    "score": scores["love"],
                    "stars": love_stars,
                    "description": love_desc
                },
                "career": {
                    "score": scores["career"],
                    "stars": career_stars,
                    "description": career_desc
                },
                "wealth": {
                    "score": scores["wealth"],
                    "stars": wealth_stars,
                    "description": wealth_desc
                },
                "health": {
                    "score": scores["health"],
                    "stars": health_stars,
                    "description": health_desc
                },
                "study": {
                    "score": scores["study"],
                    "stars": study_stars,
                    "description": study_desc
                }
            },
            "lucky": lucky_elements,
            "advice": random.choice(self.fortune_advice["overall"])
        }

    def calculate_weekly_fortune(
        self,
        sign: ZodiacSign,
        week_start: Optional[date] = None
    ) -> Dict:
        """
        计算本周运势

        Args:
            sign: 星座
            week_start: 周起始日期，默认为本周一

        Returns:
            周运势数据
        """
        if week_start is None:
            today = date.today()
            week_start = today - timedelta(days=today.weekday())

        # 生成本周7天的运势
        daily_fortunes = []
        for i in range(7):
            day = week_start + timedelta(days=i)
            daily_fortune = self.calculate_daily_fortune(sign, day)
            daily_fortunes.append(daily_fortune)

        # 计算周平均分
        avg_scores = {
            "love": sum(f["categories"]["love"]["score"] for f in daily_fortunes) // 7,
            "career": sum(f["categories"]["career"]["score"] for f in daily_fortunes) // 7,
            "wealth": sum(f["categories"]["wealth"]["score"] for f in daily_fortunes) // 7,
            "health": sum(f["categories"]["health"]["score"] for f in daily_fortunes) // 7,
            "study": sum(f["categories"]["study"]["score"] for f in daily_fortunes) // 7
        }

        overall_score = sum(avg_scores.values()) // len(avg_scores)

        return {
            "sign": sign.value,
            "sign_name": get_zodiac_info(sign).get("name"),
            "symbol": get_zodiac_info(sign).get("symbol"),
            "color": get_zodiac_info(sign).get("color"),
            "week_start": week_start.isoformat(),
            "week_end": (week_start + timedelta(days=6)).isoformat(),
            "period": "week",
            "overall": {
                "score": overall_score,
                "stars": self._score_to_stars(overall_score),
                "description": self._get_fortune_description(overall_score)
            },
            "categories": {
                "love": {
                    "score": avg_scores["love"],
                    "stars": self._score_to_stars(avg_scores["love"]),
                    "description": self._get_category_description("love", avg_scores["love"])
                },
                "career": {
                    "score": avg_scores["career"],
                    "stars": self._score_to_stars(avg_scores["career"]),
                    "description": self._get_category_description("career", avg_scores["career"])
                },
                "wealth": {
                    "score": avg_scores["wealth"],
                    "stars": self._score_to_stars(avg_scores["wealth"]),
                    "description": self._get_category_description("wealth", avg_scores["wealth"])
                },
                "health": {
                    "score": avg_scores["health"],
                    "stars": self._score_to_stars(avg_scores["health"]),
                    "description": self._get_category_description("health", avg_scores["health"])
                },
                "study": {
                    "score": avg_scores["study"],
                    "stars": self._score_to_stars(avg_scores["study"]),
                    "description": self._get_category_description("study", avg_scores["study"])
                }
            },
            "daily_fortunes": daily_fortunes,
            "weekly_highlights": self._generate_weekly_highlights(daily_fortunes),
            "advice": random.choice(self.fortune_advice["overall"])
        }

    def calculate_monthly_fortune(
        self,
        sign: ZodiacSign,
        year: Optional[int] = None,
        month: Optional[int] = None
    ) -> Dict:
        """
        计算本月运势

        Args:
            sign: 星座
            year: 年份，默认为今年
            month: 月份，默认为本月

        Returns:
            月运势数据
        """
        if year is None:
            year = date.today().year
        if month is None:
            month = date.today().month

        # 使用年月作为随机种子
        seed = year * 100 + month + list(ZodiacSign).index(sign)
        random.seed(seed)

        zodiac_info = get_zodiac_info(sign)

        # 生成月运势分数
        scores = {
            "love": random.randint(60, 95),
            "career": random.randint(60, 95),
            "wealth": random.randint(60, 95),
            "health": random.randint(60, 95),
            "study": random.randint(60, 95)
        }

        overall_score = sum(scores.values()) // len(scores)

        return {
            "sign": sign.value,
            "sign_name": zodiac_info.get("name"),
            "symbol": zodiac_info.get("symbol"),
            "color": zodiac_info.get("color"),
            "year": year,
            "month": month,
            "period": "month",
            "overall": {
                "score": overall_score,
                "stars": self._score_to_stars(overall_score),
                "description": self._get_fortune_description(overall_score)
            },
            "categories": {
                "love": {
                    "score": scores["love"],
                    "stars": self._score_to_stars(scores["love"]),
                    "description": self._get_category_description("love", scores["love"])
                },
                "career": {
                    "score": scores["career"],
                    "stars": self._score_to_stars(scores["career"]),
                    "description": self._get_category_description("career", scores["career"])
                },
                "wealth": {
                    "score": scores["wealth"],
                    "stars": self._score_to_stars(scores["wealth"]),
                    "description": self._get_category_description("wealth", scores["wealth"])
                },
                "health": {
                    "score": scores["health"],
                    "stars": self._score_to_stars(scores["health"]),
                    "description": self._get_category_description("health", scores["health"])
                },
                "study": {
                    "score": scores["study"],
                    "stars": self._score_to_stars(scores["study"]),
                    "description": self._get_category_description("study", scores["study"])
                }
            },
            "monthly_advice": self._generate_monthly_advice(scores),
            "lucky_dates": self._generate_lucky_dates(year, month, seed),
            "advice": random.choice(self.fortune_advice["overall"])
        }

    def _score_to_stars(self, score: int) -> str:
        """分数转星级"""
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

    def _get_fortune_description(self, score: int) -> str:
        """获取综合运势描述"""
        if score >= 95:
            return "运势极佳，万事顺遂！"
        elif score >= 85:
            return "运势旺盛，抓住机会！"
        elif score >= 75:
            return "运势良好，稳步前进！"
        elif score >= 65:
            return "运势平稳，保持耐心！"
        else:
            return "运势一般，多加注意！"

    def _get_category_description(self, category: str, score: int) -> str:
        """获取分类运势描述"""
        if score >= 85:
            keywords = self.fortune_keywords[category]["positive"]
        elif score >= 70:
            keywords = self.fortune_keywords[category]["neutral"]
        else:
            keywords = self.fortune_keywords[category]["negative"]

        return random.choice(keywords)

    def _generate_lucky_elements(self, seed: int) -> Dict:
        """生成幸运元素"""
        random.seed(seed)
        return {
            "color": random.choice(self.lucky_items["colors"]),
            "number": random.choice(self.lucky_items["numbers"]),
            "direction": random.choice(self.lucky_items["directions"]),
            "item": random.choice(self.lucky_items["items"]),
            "time": f"{random.randint(6, 22)}:00"
        }

    def _generate_weekly_highlights(self, daily_fortunes: List[Dict]) -> List[str]:
        """生成本周运势亮点"""
        highlights = []

        # 找出最高分的一天
        best_day = max(daily_fortunes, key=lambda x: x["overall"]["score"])
        highlights.append(f"最佳日: {best_day['date']}，综合运势{best_day['overall']['score']}分")

        # 找出各维度最高分
        categories = ["love", "career", "wealth", "health", "study"]
        for cat in categories:
            best = max(daily_fortunes, key=lambda x: x["categories"][cat]["score"])
            if best["categories"][cat]["score"] >= 85:
                highlights.append(f"{cat}高峰: {best['date']}")

        return highlights if highlights else ["本周运势平稳"]

    def _generate_monthly_advice(self, scores: Dict[str, int]) -> List[str]:
        """生成月度建议"""
        advice_list = []

        for category, score in scores.items():
            if score >= 85:
                advice_list.append(random.choice(self.fortune_advice[category]))
            elif score < 70:
                if category == "love":
                    advice_list.append("感情方面需要更多耐心和沟通")
                elif category == "career":
                    advice_list.append("工作需要更加谨慎和细心")
                elif category == "wealth":
                    advice_list.append("财务方面要控制开支，避免冲动消费")
                elif category == "health":
                    advice_list.append("注意身体健康，合理安排作息时间")
                elif category == "study":
                    advice_list.append("学习需要调整方法，提高效率")

        return advice_list if advice_list else ["保持平和心态，一切顺其自然"]

    def _generate_lucky_dates(self, year: int, month: int, seed: int) -> List[str]:
        """生成幸运日期"""
        random.seed(seed)

        # 获取当月天数
        if month == 12:
            days_in_month = 31
        else:
            next_month = date(year, month + 1, 1)
            days_in_month = (next_month - timedelta(days=1)).day

        # 随机选择3-5个幸运日
        num_lucky_dates = random.randint(3, 5)
        lucky_dates = random.sample(range(1, days_in_month + 1), num_lucky_dates)
        lucky_dates.sort()

        return [f"{month:02d}-{day:02d}" for day in lucky_dates]


def calculate_zodiac_fortune(
    sign: ZodiacSign,
    period: FortunePeriod = FortunePeriod.TODAY,
    **kwargs
) -> Dict:
    """
    计算星座运势

    Args:
        sign: 星座
        period: 运势周期
        **kwargs: 其他参数（日期、年份、月份等）

    Returns:
        运势数据
    """
    calculator = ZodiacFortuneCalculator()

    if period == FortunePeriod.TODAY:
        target_date = kwargs.get("target_date")
        return calculator.calculate_daily_fortune(sign, target_date)

    elif period == FortunePeriod.WEEK:
        week_start = kwargs.get("week_start")
        return calculator.calculate_weekly_fortune(sign, week_start)

    elif period == FortunePeriod.MONTH:
        year = kwargs.get("year")
        month = kwargs.get("month")
        return calculator.calculate_monthly_fortune(sign, year, month)

    else:
        # 默认返回今日运势
        return calculator.calculate_daily_fortune(sign)
