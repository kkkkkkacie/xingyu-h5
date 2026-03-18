"""
中国生肖数据模型
提供12生肖的完整信息
"""

from enum import Enum
from typing import Optional


class ChineseZodiac(str, Enum):
    """12生肖枚举"""
    RAT = "rat"
    OX = "ox"
    TIGER = "tiger"
    RABBIT = "rabbit"
    DRAGON = "dragon"
    SNAKE = "snake"
    HORSE = "horse"
    GOAT = "goat"
    MONKEY = "monkey"
    ROOSTER = "rooster"
    DOG = "dog"
    PIG = "pig"


# 生肖数据
CHINESE_ZODIAC_DATA = {
    ChineseZodiac.RAT: {
        "name": "鼠",
        "english_name": "Rat",
        "order": 1,
        "year_range": ["1948", "1960", "1972", "1984", "1996", "2008", "2020", "2032"],
        "element": "水",
        "yin_yang": "阳",
        "personality": {
            "strengths": ["聪明机智", "反应敏捷", "善交际", "乐观", "节俭"],
            "weaknesses": ["优柔寡断", "贪婪", "吝啬", "过于敏感"],
            "likes": ["求知", "社交", "聚会", "新奇事物"],
            "dislikes": ["孤独", "浪费时间", "被忽视"]
        },
        "traits": {
            "keywords": ["机智", "灵活", "聪明"],
            "color": "水蓝色",
            "season": "冬季",
            "direction": "北"
        },
        "compatibility": {
            "best": ["牛", "龙", "猴"],
            "good": ["蛇", "猪", "虎"],
            "avoid": ["马", "羊", "兔"]
        },
        "lucky_items": {
            "numbers": [2, 3],
            "colors": ["蓝色", "金色", "绿色"],
            "flowers": ["百合", "非洲紫罗兰", "茉莉"],
            "direction": "北"
        },
        "career": ["商人", "作家", "广播员", "艺术家", "医生"],
        "fortune_2024": "整体运势平稳向上，贵人运佳，适合拓展人脉"
    },
    ChineseZodiac.OX: {
        "name": "牛",
        "english_name": "Ox",
        "order": 2,
        "year_range": ["1949", "1961", "1973", "1985", "1997", "2009", "2021", "2033"],
        "element": "土",
        "yin_yang": "阴",
        "personality": {
            "strengths": ["勤奋踏实", "可靠", "诚实", "耐心", "稳重"],
            "weaknesses": ["固执", "保守", "不善表达", "过于认真"],
            "likes": ["园艺", "手工", "阅读", "稳定生活"],
            "dislikes": ["被批评", "突发变化", "浪费时间"]
        },
        "traits": {
            "keywords": ["勤劳", "稳重", "可靠"],
            "color": "土黄色",
            "season": "晚冬",
            "direction": "东北"
        },
        "compatibility": {
            "best": ["鼠", "蛇", "鸡"],
            "good": ["猴", "牛", "虎"],
            "avoid": ["羊", "马", "兔"]
        },
        "lucky_items": {
            "numbers": [1, 4],
            "colors": ["黄色", "绿色", "红色"],
            "flowers": ["桃花", "康乃馨", "向日葵"],
            "direction": "东北"
        },
        "career": ["医生", "律师", "教师", "工程师", "军官"],
        "fortune_2024": "事业运势强劲，财运亨通，宜稳中求进"
    },
    ChineseZodiac.TIGER: {
        "name": "虎",
        "english_name": "Tiger",
        "order": 3,
        "year_range": ["1950", "1962", "1974", "1986", "1998", "2010", "2022", "2034"],
        "element": "木",
        "yin_yang": "阳",
        "personality": {
            "strengths": ["勇敢", "自信", "有领导力", "热情", "正义感"],
            "weaknesses": ["冲动", "固执", "霸道", "过于自信"],
            "likes": ["挑战", "竞争", "领导", "自由"],
            "dislikes": ["被指挥", "不公平", "规则束缚"]
        },
        "traits": {
            "keywords": ["勇猛", "霸气", "正义"],
            "color": "虎皮黄",
            "season": "早春",
            "direction": "东"
        },
        "compatibility": {
            "best": ["马", "狗", "猪"],
            "good": ["鼠", "龙", "猴"],
            "avoid": ["猴", "蛇"]
        },
        "lucky_items": {
            "numbers": [1, 3, 7],
            "colors": ["蓝色", "灰色", "白色", "橙色"],
            "flowers": ["仙人掌", "蒲公英"],
            "direction": "东"
        },
        "career": ["CEO", "领导者", "运动员", "演员", "军官"],
        "fortune_2024": "本命年需谨慎，健康注意，感情运佳"
    },
    ChineseZodiac.RABBIT: {
        "name": "兔",
        "english_name": "Rabbit",
        "order": 4,
        "year_range": ["1951", "1963", "1975", "1987", "1999", "2011", "2023", "2035"],
        "element": "木",
        "yin_yang": "阴",
        "personality": {
            "strengths": ["温和", "优雅", "友好", "谨慎", "善良"],
            "weaknesses": ["过于敏感", "优柔寡断", "逃避问题", "过于谨慎"],
            "likes": ["和谐", "安静", "艺术", "美食"],
            "dislikes": ["冲突", "压力", "批评", "吵闹"]
        },
        "traits": {
            "keywords": ["温柔", "机智", "谨慎"],
            "color": "月白色",
            "season": "春季",
            "direction": "东"
        },
        "compatibility": {
            "best": ["羊", "猴", "狗", "猪"],
            "good": ["虎", "马", "蛇"],
            "avoid": ["鸡", "龙", "牛"]
        },
        "lucky_items": {
            "numbers": [3, 4, 9],
            "colors": ["红色", "粉色", "紫色", "蓝色"],
            "flowers": ["月季", "菊花", "牡丹"],
            "direction": "东"
        },
        "career": ["作家", "医生", "艺术家", "和平主义者", "教师"],
        "fortune_2024": "整体运势平稳，事业有小突破，财运平稳"
    },
    ChineseZodiac.DRAGON: {
        "name": "龙",
        "english_name": "Dragon",
        "order": 5,
        "year_range": ["1952", "1964", "1976", "1988", "2000", "2012", "2024", "2036"],
        "element": "土",
        "yin_yang": "阳",
        "personality": {
            "strengths": ["自信", "有活力", "聪明", "有理想", "热心"],
            "weaknesses": ["傲慢", "急躁", "过于直接", "缺乏耐心"],
            "likes": ["成功", "认可", "领导", "挑战"],
            "dislikes": ["失败", "被指挥", "琐碎事务"]
        },
        "traits": {
            "keywords": ["尊贵", "力量", "智慧"],
            "color": "金黄色",
            "season": "春季",
            "direction": "东"
        },
        "compatibility": {
            "best": ["鼠", "猴", "鸡"],
            "good": ["蛇", "牛", "虎"],
            "avoid": ["狗", "兔", "龙"]
        },
        "lucky_items": {
            "numbers": [1, 6, 7],
            "colors": ["金色", "银色", "灰色"],
            "flowers": ["杜鹃", "万寿菊"],
            "direction": "东"
        },
        "career": ["CEO", "政治家", "企业家", "艺术家", "医生"],
        "fortune_2024": "本命年运势大好，事业腾飞，贵人相助"
    },
    ChineseZodiac.SNAKE: {
        "name": "蛇",
        "english_name": "Snake",
        "order": 6,
        "year_range": ["1953", "1965", "1977", "1989", "2001", "2013", "2025", "2037"],
        "element": "火",
        "yin_yang": "阴",
        "personality": {
            "strengths": ["智慧", "优雅", "冷静", "有洞察力", "神秘"],
            "weaknesses": ["多疑", "嫉妒", "吝啬", "过于谨慎"],
            "likes": ["阅读", "思考", "艺术", "独处"],
            "dislikes": ["失败", "被拒绝", "公开批评"]
        },
        "traits": {
            "keywords": ["智慧", "神秘", "优雅"],
            "color": "青紫色",
            "season": "初夏",
            "direction": "东南"
        },
        "compatibility": {
            "best": ["牛", "鸡"],
            "good": ["马", "猴", "龙"],
            "avoid": ["猪", "虎", "猴"]
        },
        "lucky_items": {
            "numbers": [2, 6, 9],
            "colors": ["红色", "黄色", "黑色"],
            "flowers": ["兰花", "黄花"],
            "direction": "东南"
        },
        "career": ["哲学家", "思想家", "分析师", "顾问", "灵性导师"],
        "fortune_2024": "智慧之年，学业事业双丰收，感情稳定"
    },
    ChineseZodiac.HORSE: {
        "name": "马",
        "english_name": "Horse",
        "order": 7,
        "year_range": ["1954", "1966", "1978", "1990", "2002", "2014", "2026", "2038"],
        "element": "火",
        "yin_yang": "阳",
        "personality": {
            "strengths": ["热情", "乐观", "独立", "自由", "活力"],
            "weaknesses": ["急躁", "冲动", "缺乏耐心", "善变"],
            "likes": ["自由", "旅行", "运动", "社交"],
            "dislikes": ["束缚", "规则", "等待", "细节"]
        },
        "traits": {
            "keywords": ["奔放", "自由", "热情"],
            "color": "火红色",
            "season": "夏季",
            "direction": "南"
        },
        "compatibility": {
            "best": ["虎", "羊", "狗"],
            "good": ["龙", "蛇", "牛"],
            "avoid": ["鼠", "牛", "兔"]
        },
        "lucky_items": {
            "numbers": [3, 4, 9],
            "colors": ["红色", "绿色", "紫色"],
            "flowers": ["向日葵", "玫瑰"],
            "direction": "南"
        },
        "career": ["运动员", "艺术家", "企业家", "旅行家", "记者"],
        "fortune_2024": "充满活力的一年，事业上升，感情多姿多彩"
    },
    ChineseZodiac.GOAT: {
        "name": "羊",
        "english_name": "Goat",
        "order": 8,
        "year_range": ["1955", "1967", "1979", "1991", "2003", "2015", "2027", "2039"],
        "element": "土",
        "yin_yang": "阴",
        "personality": {
            "strengths": ["温和", "善良", "有艺术气息", "有耐心", "富有同情心"],
            "weaknesses": ["悲观", "内向", "优柔寡断", "过于敏感"],
            "likes": ["艺术", "自然", "安静", "和谐"],
            "dislikes": ["冲突", "严格规则", "批评"]
        },
        "traits": {
            "keywords": ["温和", "善良", "艺术"],
            "color": "奶白色",
            "season": "夏季",
            "direction": "西南"
        },
        "compatibility": {
            "best": ["兔", "马", "猪"],
            "good": ["蛇", "羊", "龙"],
            "avoid": ["牛", "狗", "鼠"]
        },
        "lucky_items": {
            "numbers": [2, 7],
            "colors": ["绿色", "红色", "紫色"],
            "flowers": ["康乃馨", "樱草花"],
            "direction": "西南"
        },
        "career": ["艺术家", "作家", "设计师", "音乐家", "医生"],
        "fortune_2024": "平静稳定的一年，适合创作和修养，财运平稳"
    },
    ChineseZodiac.MONKEY: {
        "name": "猴",
        "english_name": "Monkey",
        "order": 9,
        "year_range": ["1956", "1968", "1980", "1992", "2004", "2016", "2028", "2040"],
        "element": "金",
        "yin_yang": "阳",
        "personality": {
            "strengths": ["聪明", "机智", "灵活", "好奇", "幽默"],
            "weaknesses": ["狡猾", "善变", "缺乏耐心", "过于聪明"],
            "likes": ["新奇", "游戏", "社交", "挑战"],
            "dislikes": ["无聊", "被控制", "重复工作"]
        },
        "traits": {
            "keywords": ["聪明", "机智", "灵活"],
            "color": "金棕色",
            "season": "秋季",
            "direction": "西"
        },
        "compatibility": {
            "best": ["鼠", "龙"],
            "good": ["牛", "兔", "马"],
            "avoid": ["虎", "猪", "蛇"]
        },
        "lucky_items": {
            "numbers": [4, 9],
            "colors": ["白色", "蓝色", "金色"],
            "flowers": ["雏菊", "菊花"],
            "direction": "西"
        },
        "career": ["科学家", "工程师", "会计师", "律师", "演员"],
        "fortune_2024": "机智灵活，事业有突破，财运理想"
    },
    ChineseZodiac.ROOSTER: {
        "name": "鸡",
        "english_name": "Rooster",
        "order": 10,
        "year_range": ["1957", "1969", "1981", "1993", "2005", "2017", "2029", "2041"],
        "element": "金",
        "yin_yang": "阴",
        "personality": {
            "strengths": ["勤奋", "精确", "有条理", "有责任心", "诚实"],
            "weaknesses": ["挑剔", "爱批评", "过于直接", "固执"],
            "likes": ["整洁", "秩序", "细节", "工作效率"],
            "dislikes": ["懒惰", "混乱", "迟到", "不守承诺"]
        },
        "traits": {
            "keywords": ["勤奋", "守时", "精确"],
            "color": "金红色",
            "season": "秋季",
            "direction": "西"
        },
        "compatibility": {
            "best": ["牛", " dragon", "snake"],
            "good": ["猴", "鸡", "pig"],
            "avoid": ["兔", "狗", "other rooster"]
        },
        "lucky_items": {
            "numbers": [5, 7, 8],
            "colors": ["金色", "黄色", "棕色"],
            "flowers": ["剑兰", "桂花"],
            "direction": "西"
        },
        "career": ["记者", "编辑", "律师", "会计师", "教师"],
        "fortune_2024": "事业稳步上升，财务状况良好，感情需经营"
    },
    ChineseZodiac.DOG: {
        "name": "狗",
        "english_name": "Dog",
        "order": 11,
        "year_range": ["1958", "1970", "1982", "1994", "2006", "2018", "2030", "2042"],
        "element": "土",
        "yin_yang": "阳",
        "personality": {
            "strengths": ["忠诚", "勇敢", "诚实", "有责任心", "善良"],
            "weaknesses": ["焦虑", "悲观", "过于直率", "多疑"],
            "likes": ["帮助他人", "家庭", "户外活动", "正义"],
            "dislikes": ["不公正", "背叛", "浪费时间", "冲突"]
        },
        "traits": {
            "keywords": ["忠诚", "正直", "勇敢"],
            "color": "棕色",
            "season": "秋季",
            "direction": "西北"
        },
        "compatibility": {
            "best": ["虎", "兔", "马"],
            "good": ["snake", "monkey", "pig"],
            "avoid": ["dragon", "ox", "goat"]
        },
        "lucky_items": {
            "numbers": [3, 4, 9],
            "colors": ["红色", "绿色", "紫色"],
            "flowers": ["玫瑰", "康乃馨"],
            "direction": "西北"
        },
        "career": ["警察", "律师", "教师", "医生", "慈善家"],
        "fortune_2024": "忠诚之年，事业稳定，贵人运好，家庭和睦"
    },
    ChineseZodiac.PIG: {
        "name": "猪",
        "english_name": "Pig",
        "order": 12,
        "year_range": ["1959", "1971", "1983", "1995", "2007", "2019", "2031", "2043"],
        "element": "水",
        "yin_yang": "阴",
        "personality": {
            "strengths": ["善良", "诚实", "宽容", "乐观", "有同情心"],
            "weaknesses": ["天真", "过于信任", "懒惰", "缺乏毅力"],
            "likes": ["美食", "舒适", "娱乐", "家庭"],
            "dislikes": ["冲突", "困难", "不和谐", "被批评"]
        },
        "traits": {
            "keywords": ["善良", "宽容", "诚实"],
            "color": "粉红色",
            "season": "冬季",
            "direction": "北"
        },
        "compatibility": {
            "best": ["虎", "兔", "羊"],
            "good": ["dragon", "horse", "monkey"],
            "avoid": ["snake", "monkey", "pig"]
        },
        "lucky_items": {
            "numbers": [2, 5, 8],
            "colors": ["黄色", "灰色", "棕色", "金色"],
            "flowers": ["绣球花", "茉莉"],
            "direction": "北"
        },
        "career": ["艺术家", "医生", "慈善家", "律师", "厨师"],
        "fortune_2024": "幸福之年，财运亨通，感情美满，事业稳定"
    }
}


def get_zodiac_info(zodiac: ChineseZodiac) -> dict:
    """获取生肖详细信息"""
    return CHINESE_ZODIAC_DATA.get(zodiac, {})


def get_all_zodiacs() -> list[ChineseZodiac]:
    """获取所有12生肖"""
    return list(ChineseZodiac)


def get_zodiac_by_year(year: int) -> Optional[ChineseZodiac]:
    """根据出生年份获取生肖"""
    if year < 1900:
        return None

    # 生肖周期为12年，1900年是鼠年
    # 计算偏移量：(year - 1900) % 12 得到的是0-11的索引
    # 鼠年对应偏移量0（1900, 1912...）
    offset = (year - 1900) % 12
    zodiac_order = (offset + 1) % 12  # 转换为1-12的顺序

    for zodiac in ChineseZodiac:
        if CHINESE_ZODIAC_DATA[zodiac]["order"] == zodiac_order:
            return zodiac

    return None


def get_zodiac_emoji(zodiac: ChineseZodiac) -> str:
    """获取生肖emoji"""
    emoji_map = {
        ChineseZodiac.RAT: "🐭",
        ChineseZodiac.OX: "🐮",
        ChineseZodiac.TIGER: "🐯",
        ChineseZodiac.RABBIT: "🐰",
        ChineseZodiac.DRAGON: "🐲",
        ChineseZodiac.SNAKE: "🐍",
        ChineseZodiac.HORSE: "🐴",
        ChineseZodiac.GOAT: "🐏",
        ChineseZodiac.MONKEY: "🐵",
        ChineseZodiac.ROOSTER: "🐔",
        ChineseZodiac.DOG: "🐶",
        ChineseZodiac.PIG: "🐷",
    }
    return emoji_map.get(zodiac, "")
