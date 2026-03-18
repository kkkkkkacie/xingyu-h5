"""
星座运势数据模型
包含12星座的基本信息、特征、运势数据
"""

from typing import List, Dict, Optional
from datetime import datetime, date
from enum import Enum


class ZodiacSign(str, Enum):
    """12星座枚举"""
    ARIES = "aries"  # 白羊座
    TAURUS = "taurus"  # 金牛座
    GEMINI = "gemini"  # 双子座
    CANCER = "cancer"  # 巨蟹座
    LEO = "leo"  # 狮子座
    VIRGO = "virgo"  # 处女座
    LIBRA = "libra"  # 天秤座
    SCORPIO = "scorpio"  # 天蝎座
    SAGITTARIUS = "sagittarius"  # 射手座
    CAPRICORN = "capricorn"  # 摩羯座
    AQUARIUS = "aquarius"  # 水瓶座
    PISCES = "pisces"  # 双鱼座


class FortunePeriod(str, Enum):
    """运势周期"""
    TODAY = "today"  # 今日
    TOMORROW = "tomorrow"  # 明日
    WEEK = "week"  # 本周
    MONTH = "month"  # 本月
    YEAR = "year"  # 今年


# 12星座基本数据
ZODIAC_SIGNS = {
    ZodiacSign.ARIES: {
        "name": "白羊座",
        "english_name": "Aries",
        "date_range": "3月21日-4月19日",
        "element": "火象",
        "quality": "基本宫",
        "ruling_planet": "火星",
        "symbol": "♈",
        "color": "#FF6B6B",
        "keywords": ["勇敢", "热情", "冲动", "领导力", "冒险"],
        "traits": {
            "strengths": ["勇敢", "热情", "自信", "坦诚", "充满活力"],
            "weaknesses": ["冲动", "缺乏耐心", "脾气暴躁", "好胜"],
            "likes": ["接受挑战", "领导他人", "胜利"],
            "dislikes": ["失败", "被忽视", "等待", "无聊"]
        },
        "compatibility": ["狮子座", "射手座", "双子座"],
        "lucky_items": {
            "number": 9,
            "color": "红色",
            "day": "星期二",
            "gemstone": "钻石"
        }
    },
    ZodiacSign.TAURUS: {
        "name": "金牛座",
        "english_name": "Taurus",
        "date_range": "4月20日-5月20日",
        "element": "土象",
        "quality": "固定宫",
        "ruling_planet": "金星",
        "symbol": "♉",
        "color": "#4ECDC4",
        "keywords": ["稳重", "务实", "耐心", "享受", "固执"],
        "traits": {
            "strengths": ["稳重", "耐心", "可靠", "务实", "有艺术气质"],
            "weaknesses": ["固执", "占有欲强", "懒惰", "不喜欢改变"],
            "likes": ["美食", "舒适", "美感", "稳定"],
            "dislikes": ["突然改变", "复杂", "不安全感", "失去控制"]
        },
        "compatibility": ["处女座", "摩羯座", "巨蟹座"],
        "lucky_items": {
            "number": 6,
            "color": "绿色",
            "day": "星期五",
            "gemstone": "祖母绿"
        }
    },
    ZodiacSign.GEMINI: {
        "name": "双子座",
        "english_name": "Gemini",
        "date_range": "5月21日-6月20日",
        "element": "风象",
        "quality": "变动宫",
        "ruling_planet": "水星",
        "symbol": "♊",
        "color": "#FFE66D",
        "keywords": ["聪明", "善变", "好奇", "健谈", "双重性"],
        "traits": {
            "strengths": ["聪明", "适应力强", "善于交流", "好奇", "多才多艺"],
            "weaknesses": ["善变", "注意力不集中", "优柔寡断", " superficial"],
            "likes": ["交谈", "阅读", "结识新朋友", "旅行"],
            "dislikes": ["孤独", "重复", "束缚", "被误解"]
        },
        "compatibility": ["天秤座", "水瓶座", "白羊座"],
        "lucky_items": {
            "number": 5,
            "color": "黄色",
            "day": "星期三",
            "gemstone": "玛瑙"
        }
    },
    ZodiacSign.CANCER: {
        "name": "巨蟹座",
        "english_name": "Cancer",
        "date_range": "6月21日-7月22日",
        "element": "水象",
        "quality": "基本宫",
        "ruling_planet": "月亮",
        "symbol": "♋",
        "color": "#C7CEEA",
        "keywords": ["敏感", "顾家", "情绪化", "保护欲", "怀旧"],
        "traits": {
            "strengths": ["敏感", "顾家", "有同情心", "直觉强", "有保护欲"],
            "weaknesses": ["情绪化", "敏感多疑", "悲观", "占有欲强"],
            "likes": ["家庭", "美食", "艺术", "帮助他人"],
            "dislikes": ["陌生人", "被批评", "孤独", "失败"]
        },
        "compatibility": ["天蝎座", "双鱼座", "金牛座"],
        "lucky_items": {
            "number": 2,
            "color": "白色",
            "day": "星期一",
            "gemstone": "珍珠"
        }
    },
    ZodiacSign.LEO: {
        "name": "狮子座",
        "english_name": "Leo",
        "date_range": "7月23日-8月22日",
        "element": "火象",
        "quality": "固定宫",
        "ruling_planet": "太阳",
        "symbol": "♌",
        "color": "#FFA502",
        "keywords": ["自信", "慷慨", "领导力", "戏剧性", "骄傲"],
        "traits": {
            "strengths": ["自信", "慷慨", "忠诚", "有领导力", "有创造力"],
            "weaknesses": ["傲慢", "固执", "懒惰", "爱炫耀", "不够灵活"],
            "likes": ["被赞美", "戏剧性", "奢华", "领导"],
            "dislikes": ["被忽视", "被批评", "平庸", "失败"]
        },
        "compatibility": ["白羊座", "射手座", "双子座"],
        "lucky_items": {
            "number": 1,
            "color": "金色",
            "day": "星期日",
            "gemstone": "红宝石"
        }
    },
    ZodiacSign.VIRGO: {
        "name": "处女座",
        "english_name": "Virgo",
        "date_range": "8月23日-9月22日",
        "element": "土象",
        "quality": "变动宫",
        "ruling_planet": "水星",
        "symbol": "♍",
        "color": "#A8E6CF",
        "keywords": ["完美主义", "分析力", "谨慎", "谦虚", "挑剔"],
        "traits": {
            "strengths": ["细心", "分析力强", "务实", "谦逊", "可靠"],
            "weaknesses": ["过于挑剔", "焦虑", "保守", "过度自我批评"],
            "likes": ["秩序", "细节", "分析", "帮助他人"],
            "dislikes": ["粗心", "混乱", "不精确", "被批评"]
        },
        "compatibility": ["金牛座", "摩羯座", "巨蟹座"],
        "lucky_items": {
            "number": 5,
            "color": "灰色",
            "day": "星期三",
            "gemstone": "蓝宝石"
        }
    },
    ZodiacSign.LIBRA: {
        "name": "天秤座",
        "english_name": "Libra",
        "date_range": "9月23日-10月22日",
        "element": "风象",
        "quality": "基本宫",
        "ruling_planet": "金星",
        "symbol": "♎",
        "color": "#FFD3B6",
        "keywords": ["平衡", "和谐", "优雅", "犹豫", "公正"],
        "traits": {
            "strengths": ["公正", "有外交手腕", "优雅", "有艺术感", "善于合作"],
            "weaknesses": ["优柔寡断", "逃避冲突", "会自怜", "记仇"],
            "likes": ["和谐", "美感", "分享", "社交"],
            "dislikes": ["冲突", "暴力", " injustice", "独处"]
        },
        "compatibility": ["双子座", "水瓶座", "狮子座"],
        "lucky_items": {
            "number": 6,
            "color": "粉色",
            "day": "星期五",
            "gemstone": "蛋白石"
        }
    },
    ZodiacSign.SCORPIO: {
        "name": "天蝎座",
        "english_name": "Scorpio",
        "date_range": "10月23日-11月21日",
        "element": "水象",
        "quality": "固定宫",
        "ruling_planet": "冥王星",
        "symbol": "♏",
        "color": "#C44569",
        "keywords": ["神秘", "热情", "占有欲", "洞察力", "复仇"],
        "traits": {
            "strengths": ["有洞察力", "热情", "勇敢", "忠诚", "有决心"],
            "weaknesses": ["嫉妒心强", "占有欲强", "报复心", "多疑"],
            "likes": ["真相", "神秘", "权力", "深层情感"],
            "dislikes": ["被背叛", "肤浅", "不诚实", "失败"]
        },
        "compatibility": ["巨蟹座", "双鱼座", "处女座"],
        "lucky_items": {
            "number": 8,
            "color": "深红色",
            "day": "星期二",
            "gemstone": "黄玉"
        }
    },
    ZodiacSign.SAGITTARIUS: {
        "name": "射手座",
        "english_name": "Sagittarius",
        "date_range": "11月22日-12月21日",
        "element": "火象",
        "quality": "变动宫",
        "ruling_planet": "木星",
        "symbol": "♐",
        "color": "#9B59B6",
        "keywords": ["乐观", "自由", "冒险", "直率", "哲学性"],
        "traits": {
            "strengths": ["乐观", "开放", "有哲学思维", "诚实", "有冒险精神"],
            "weaknesses": ["粗心", "不够细腻", "过于直率", "承诺困难"],
            "likes": ["自由", "旅行", "哲学", "户外活动"],
            "dislikes": ["被束缚", "细节", "虚伪", "被限制"]
        },
        "compatibility": ["白羊座", "狮子座", "天秤座"],
        "lucky_items": {
            "number": 3,
            "color": "紫色",
            "day": "星期四",
            "gemstone": "绿松石"
        }
    },
    ZodiacSign.CAPRICORN: {
        "name": "摩羯座",
        "english_name": "Capricorn",
        "date_range": "12月22日-1月19日",
        "element": "土象",
        "quality": "基本宫",
        "ruling_planet": "土星",
        "symbol": "♑",
        "color": "#34495E",
        "keywords": ["野心", "自律", "责任感", "悲观", "保守"],
        "traits": {
            "strengths": ["有责任心", "自律", "有野心", "有耐心", "谨慎"],
            "weaknesses": ["悲观", "过于严肃", "不易原谅", "控制欲强"],
            "likes": ["家庭", "传统", "音乐", "地位"],
            "dislikes": ["失败", "被批评", "浪费时间", "不确定性"]
        },
        "compatibility": ["金牛座", "处女座", "天蝎座"],
        "lucky_items": {
            "number": 4,
            "color": "褐色",
            "day": "星期六",
            "gemstone": "石榴石"
        }
    },
    ZodiacSign.AQUARIUS: {
        "name": "水瓶座",
        "english_name": "Aquarius",
        "date_range": "1月20日-2月18日",
        "element": "风象",
        "quality": "固定宫",
        "ruling_planet": "天王星",
        "symbol": "♒",
        "color": "#74B9FF",
        "keywords": ["独立", "创新", "人道主义", "固执", "反传统"],
        "traits": {
            "strengths": ["有创造力", "独立", "人道主义", "有远见", "理智"],
            "weaknesses": ["过于情绪化", "固执", "冷漠", "难以捉摸"],
            "likes": ["创新", "友谊", "帮助他人", "智力挑战"],
            "dislikes": ["被束缚", "孤独", "无聊", "常规"]
        },
        "compatibility": ["双子座", "天秤座", "射手座"],
        "lucky_items": {
            "number": 7,
            "color": "蓝色",
            "day": "星期六",
            "gemstone": "紫水晶"
        }
    },
    ZodiacSign.PISCES: {
        "name": "双鱼座",
        "english_name": "Pisces",
        "date_range": "2月19日-3月20日",
        "element": "水象",
        "quality": "变动宫",
        "ruling_planet": "海王星",
        "symbol": "♓",
        "color": "#A29BFE",
        "keywords": ["梦幻", "同情", "艺术性", "逃避", "牺牲"],
        "traits": {
            "strengths": ["有同情心", "有艺术气质", "直觉强", "温柔", "智慧"],
            "weaknesses": ["过于理想化", "逃避现实", "容易受骗", "悲观"],
            "likes": ["孤独", "睡觉", "音乐", "浪漫"],
            "dislikes": ["被批评", "冷酷", "被误解", "残酷现实"]
        },
        "compatibility": ["巨蟹座", "天蝎座", "金牛座"],
        "lucky_items": {
            "number": 3,
            "color": "海绿色",
            "day": "星期四",
            "gemstone": "海蓝宝石"
        }
    },
}


def get_zodiac_sign(month: int, day: int) -> Optional[ZodiacSign]:
    """
    根据出生日期获取星座

    Args:
        month: 月份 (1-12)
        day: 日期 (1-31)

    Returns:
        对应的星座，如果日期无效则返回None
    """
    if (month == 3 and day >= 21) or (month == 4 and day <= 19):
        return ZodiacSign.ARIES
    elif (month == 4 and day >= 20) or (month == 5 and day <= 20):
        return ZodiacSign.TAURUS
    elif (month == 5 and day >= 21) or (month == 6 and day <= 20):
        return ZodiacSign.GEMINI
    elif (month == 6 and day >= 21) or (month == 7 and day <= 22):
        return ZodiacSign.CANCER
    elif (month == 7 and day >= 23) or (month == 8 and day <= 22):
        return ZodiacSign.LEO
    elif (month == 8 and day >= 23) or (month == 9 and day <= 22):
        return ZodiacSign.VIRGO
    elif (month == 9 and day >= 23) or (month == 10 and day <= 22):
        return ZodiacSign.LIBRA
    elif (month == 10 and day >= 23) or (month == 11 and day <= 21):
        return ZodiacSign.SCORPIO
    elif (month == 11 and day >= 22) or (month == 12 and day <= 21):
        return ZodiacSign.SAGITTARIUS
    elif (month == 12 and day >= 22) or (month == 1 and day <= 19):
        return ZodiacSign.CAPRICORN
    elif (month == 1 and day >= 20) or (month == 2 and day <= 18):
        return ZodiacSign.AQUARIUS
    elif (month == 2 and day >= 19) or (month == 3 and day <= 20):
        return ZodiacSign.PISCES
    else:
        return None


def get_zodiac_info(sign: ZodiacSign) -> Dict:
    """获取星座详细信息"""
    return ZODIAC_SIGNS.get(sign, {})


def get_all_zodiac_signs() -> List[ZodiacSign]:
    """获取所有12星座"""
    return list(ZodiacSign)
