"""八字命理计算工具"""
from datetime import datetime, timedelta
from typing import Dict, List, Tuple

# 天干地支
TIANGAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]
DIZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

# 五行映射
WUXING = {
    "甲": "木", "乙": "木",
    "丙": "火", "丁": "火",
    "戊": "土", "己": "土",
    "庚": "金", "辛": "金",
    "壬": "水", "癸": "水",
    "子": "水", "丑": "土", "寅": "木", "卯": "木",
    "辰": "土", "巳": "火", "午": "火", "未": "土",
    "申": "金", "酉": "金", "戌": "土", "亥": "水"
}

# 五行生克关系
WUXING_SHENG_KE = {
    "木": {"生": "火", "克": "土", "被生": "水", "被克": "金"},
    "火": {"生": "土", "克": "金", "被生": "木", "被克": "水"},
    "土": {"生": "金", "克": "水", "被生": "火", "被克": "木"},
    "金": {"生": "水", "克": "木", "被生": "土", "被克": "火"},
    "水": {"生": "木", "克": "火", "被生": "金", "被克": "土"}
}

# 五合（天干合）
WU_HE = {
    "甲": "己", "己": "甲",
    "乙": "庚", "庚": "乙",
    "丙": "辛", "辛": "丙",
    "丁": "壬", "壬": "丁",
    "戊": "癸", "癸": "戊"
}

# 六合（地支合）
LIU_HE = {
    "子": "丑", "丑": "子",
    "寅": "亥", "亥": "寅",
    "卯": "戌", "戌": "卯",
    "辰": "酉", "酉": "辰",
    "巳": "申", "申": "巳",
    "午": "未", "未": "午"
}

# 三合（地支三合）
SAN_HE = {
    "寅": "午戌", "午": "寅戌", "戌": "寅午",
    "巳": "酉丑", "酉": "巳丑", "丑": "巳酉",
    "申": "子辰", "子": "申辰", "辰": "申子",
    "亥": "卯未", "卯": "亥未", "未": "亥卯"
}

# 月干支起法（根据年干）
MONTH_GAN_ZHI = {
    "甲": ["丙寅", "丁卯", "戊辰", "己巳", "庚午", "辛未", "壬申", "癸酉", "甲戌", "乙亥", "丙子", "丁丑"],
    "乙": ["戊寅", "己卯", "庚辰", "辛巳", "壬午", "癸未", "甲申", "乙酉", "丙戌", "丁亥", "戊子", "己丑"],
    "丙": ["庚寅", "辛卯", "壬辰", "癸巳", "甲午", "乙未", "丙申", "丁酉", "戊戌", "己亥", "庚子", "辛丑"],
    "丁": ["壬寅", "癸卯", "甲辰", "乙巳", "丙午", "丁未", "戊申", "己酉", "庚戌", "辛亥", "壬子", "癸丑"],
    "戊": ["甲寅", "乙卯", "丙辰", "丁巳", "戊午", "己未", "庚申", "辛酉", "壬戌", "癸亥", "甲子", "乙丑"],
    "己": ["丙寅", "丁卯", "戊辰", "己巳", "庚午", "辛未", "壬申", "癸酉", "甲戌", "辛亥", "壬子", "癸丑"],
    "庚": ["戊寅", "己卯", "庚辰", "辛巳", "壬午", "癸未", "甲申", "乙酉", "丙戌", "丁亥", "戊子", "己丑"],
    "辛": ["庚寅", "辛卯", "壬辰", "癸巳", "甲午", "乙未", "丙申", "丁酉", "戊戌", "己亥", "庚子", "辛丑"],
    "壬": ["壬寅", "癸卯", "甲辰", "乙巳", "丙午", "丁未", "戊申", "己酉", "庚戌", "辛亥", "壬子", "癸丑"],
    "癸": ["甲寅", "乙卯", "丙辰", "丁巳", "戊午", "己未", "庚申", "辛酉", "壬戌", "癸亥", "甲子", "乙丑"]
}

# 日干支起法（简化计算）
def get_day_gan_zhi(birth_date: datetime) -> Tuple[str, str]:
    """计算日柱干支（简化算法）"""
    # 基准日期：1900年1月1日为戊戌日
    base_date = datetime(1900, 1, 1)
    delta = (birth_date - base_date).days

    # 日干序号：戊(5)，地支序号：戌(11)
    day_gan_index = (5 + delta) % 10
    day_zhi_index = (11 + delta) % 12

    return TIANGAN[day_gan_index], DIZHI[day_zhi_index]

# 时干支起法（根据日干）
HOUR_GAN_ZHI = {
    "甲": ["甲子", "乙丑", "丙寅", "丁卯", "戊辰", "己巳", "庚午", "辛未", "壬申", "癸酉", "甲戌", "乙亥"],
    "乙": ["丙子", "丁丑", "戊寅", "己卯", "庚辰", "辛巳", "壬午", "癸未", "甲申", "乙酉", "丙戌", "丁亥"],
    "丙": ["戊子", "己丑", "庚寅", "辛卯", "壬辰", "癸巳", "甲午", "乙未", "丙申", "丁酉", "戊戌", "己亥"],
    "丁": ["庚子", "辛丑", "壬寅", "癸卯", "甲辰", "乙巳", "丙午", "丁未", "戊申", "己酉", "庚戌", "辛亥"],
    "戊": ["壬子", "癸丑", "甲寅", "乙卯", "丙辰", "丁巳", "戊午", "己未", "庚申", "辛酉", "壬戌", "癸亥"],
    "己": ["甲子", "乙丑", "丙寅", "丁卯", "戊辰", "己巳", "庚午", "辛未", "壬申", "癸酉", "甲戌", "乙亥"],
    "庚": ["丙子", "丁丑", "戊寅", "己卯", "庚辰", "辛巳", "壬午", "癸未", "甲申", "乙酉", "丙戌", "丁亥"],
    "辛": ["戊子", "己丑", "庚寅", "辛卯", "壬辰", "癸巳", "甲午", "乙未", "丙申", "丁酉", "戊戌", "己亥"],
    "壬": ["庚子", "辛丑", "壬寅", "癸卯", "甲辰", "乙巳", "丙午", "丁未", "戊申", "己酉", "庚戌", "辛亥"],
    "癸": ["壬子", "癸丑", "甲寅", "乙卯", "丙辰", "丁巳", "戊午", "己未", "庚申", "辛酉", "壬戌", "癸亥"]
}


def calculate_bazi(birthday: str, hour: int, gender: str) -> Dict:
    """
    计算八字

    Args:
        birthday: 出生日期 YYYY-MM-DD
        hour: 出生时辰 (0-11，对应子时到亥时)
        gender: 性别 ('男' 或 '女')

    Returns:
        八字信息字典
    """
    birth_date = datetime.strptime(birthday, "%Y-%m-%d")

    # 年柱（根据年份计算）
    year_num = birth_date.year
    gan_index = (year_num - 4) % 10  # 甲子年起于公元前4年
    zhi_index = (year_num - 4) % 12
    year_gan = TIANGAN[gan_index]
    year_zhi = DIZHI[zhi_index]

    # 月柱（根据年干和月份）
    year_gan_for_month = TIANGAN[(year_num - 4) % 10]
    month_gz = MONTH_GAN_ZHI[year_gan_for_month][birth_date.month - 1]
    month_gan, month_zhi = month_gz[0], month_gz[1]

    # 日柱
    day_gan, day_zhi = get_day_gan_zhi(birth_date)

    # 时柱（根据日干和时辰）
    hour_gz = HOUR_GAN_ZHI[day_gan][hour]
    hour_gan, hour_zhi = hour_gz[0], hour_gz[1]

    # 五行分析
    wuxing = analyze_wuxing(year_gan, month_gan, day_gan, hour_gan)

    # 十神分析
    shishen = analyze_shishen(day_gan, year_gan, month_gan, hour_gan, gender)

    return {
        "year": f"{year_gan}{year_zhi}",
        "month": f"{month_gan}{month_zhi}",
        "day": f"{day_gan}{day_zhi}",
        "hour": f"{hour_gan}{hour_zhi}",
        "wuxing": wuxing,
        "shishen": shishen,
        "day_master": day_gan,  # 日干（日主）
        "day_zhi": day_zhi,       # 日支
        "year_gan": year_gan,
        "month_gan": month_gan,
        "hour_gan": hour_gan
    }


def analyze_wuxing(year_gan: str, month_gan: str, day_gan: str, hour_gan: str) -> Dict:
    """分析八字五行"""
    wuxing_count = {"木": 0, "火": 0, "土": 0, "金": 0, "水": 0}

    for gan in [year_gan, month_gan, day_gan, hour_gan]:
        wuxing_count[WUXING[gan]] += 1

    # 判断五行强弱
    max_wuxing = max(wuxing_count, key=wuxing_count.get)
    min_wuxing = min(wuxing_count, key=wuxing_count.get)

    return {
        "count": wuxing_count,
        "strong": max_wuxing,
        "weak": min_wuxing,
        "balanced": all(1 <= count <= 3 for count in wuxing_count.values())
    }


def analyze_shishen(day_gan: str, year_gan: str, month_gan: str, hour_gan: str, gender: str) -> Dict:
    """分析十神（简化版）"""
    shishen_map = {}

    # 日干为基准
    # 正偏印
    if WUXING[day_gan] == "木":
        shishen_map["year"] = "正印" if WUXING[year_gan] == "水" else "偏印"
        shishen_map["month"] = "正印" if WUXING[month_gan] == "水" else "偏印"
        shishen_map["hour"] = "正印" if WUXING[hour_gan] == "水" else "偏印"
    elif WUXING[day_gan] == "火":
        shishen_map["year"] = "正印" if WUXING[year_gan] == "木" else "偏印"
        shishen_map["month"] = "正印" if WUXING[month_gan] == "木" else "偏印"
        shishen_map["hour"] = "正印" if WUXING[hour_gan] == "木" else "偏印"
    elif WUXING[day_gan] == "土":
        shishen_map["year"] = "正印" if WUXING[year_gan] == "火" else "偏印"
        shishen_map["month"] = "正印" if WUXING[month_gan] == "火" else "偏印"
        shishen_map["hour"] = "正印" if WUXING[hour_gan] == "火" else "偏印"
    elif WUXING[day_gan] == "金":
        shishen_map["year"] = "正印" if WUXING[year_gan] == "土" else "偏印"
        shishen_map["month"] = "正印" if WUXING[month_gan] == "土" else "偏印"
        shishen_map["hour"] = "正印" if WUXING[hour_gan] == "土" else "偏印"
    elif WUXING[day_gan] == "水":
        shishen_map["year"] = "正印" if WUXING[year_gan] == "金" else "偏印"
        shishen_map["month"] = "正印" if WUXING[month_gan] == "金" else "偏印"
        shishen_map["hour"] = "正印" if WUXING[hour_gan] == "金" else "偏印"

    return shishen_map


def analyze_marriage_compatibility(
    bazi1: Dict,
    bazi2: Dict,
    gender1: str,
    gender2: str
) -> Dict:
    """
    八字合婚分析

    Args:
        bazi1: 甲方的八字
        bazi2: 乙方的八字
        gender1: 甲方的性别
        gender2: 乙方的性别

    Returns:
        合婚分析结果
    """
    scores = {}
    advices = []

    # 1. 日主五行相生相克得分（30分）
    day_master1 = WUXING[bazi1["day_master"]]
    day_master2 = WUXING[bazi2["day_master"]]

    # 五行生克关系
    sheng_ke = {
        "木": {"木": 80, "火": 90, "土": 60, "金": 50, "水": 85},
        "火": {"木": 85, "火": 70, "土": 80, "金": 60, "水": 50},
        "土": {"木": 60, "火": 80, "土": 75, "金": 85, "水": 70},
        "金": {"木": 50, "火": 85, "土": 90, "金": 70, "水": 80},
        "水": {"木": 90, "火": 50, "土": 70, "金": 85, "水": 75}
    }

    scores["wuxing"] = sheng_ke[day_master1][day_master2]

    # 五行生克说明
    if sheng_ke[day_master1][day_master2] >= 85:
        advices.append(f"日主五行{day_master1}与{day_master2}相生，关系和谐")
    elif sheng_ke[day_master1][day_master2] <= 60:
        advices.append(f"日主五行{day_master1}与{day_master2}相克，需要包容")

    # 2. 日柱地支六合三合（25分）
    day_zhi1 = bazi1["day_zhi"]
    day_zhi2 = bazi2["day_zhi"]

    if LIU_HE.get(day_zhi1) == day_zhi2:
        scores["zhi"] = 25
        advices.append("日支六合，天作之合")
    elif day_zhi1 in SAN_HE.get(day_zhi2, "") or day_zhi2 in SAN_HE.get(day_zhi1, ""):
        scores["zhi"] = 20
        advices.append("日支三合，配合默契")
    else:
        scores["zhi"] = 10
        advices.append("日支无特殊关系，需要相互理解")

    # 3. 年柱天干五合（15分）
    year_gan1 = bazi1["year_gan"]
    year_gan2 = bazi2["year_gan"]

    if WU_HE.get(year_gan1) == year_gan2:
        scores["year"] = 15
        advices.append("年干五合，门当户对")
    else:
        scores["year"] = 10
        advices.append("年干关系一般，共同努力")

    # 4. 日干相生相克（10分）
    if WUXING_SHENG_KE[day_master1]["生"] == day_master2:
        scores["day_gan_sheng"] = 10
        advices.append("日干相生，相互促进")
    elif WUXING_SHENG_KE[day_master1]["克"] == day_master2:
        scores["day_gan_sheng"] = 5
        advices.append("日干相克，需要磨合")
    else:
        scores["day_gan_sheng"] = 7

    # 5. 整体评分
    overall_score = sum(scores.values())
    overall_score = min(99, overall_score)  # 最高99分

    # 匹配等级
    if overall_score >= 90:
        level = "天作之合"
        color = "red"
        emoji = "💑"
    elif overall_score >= 80:
        level = "上等婚配"
        color = "pink"
        emoji = "💕"
    elif overall_score >= 70:
        level = "中等婚配"
        color = "yellow"
        emoji = "💗"
    elif overall_score >= 60:
        level = "需要磨合"
        color = "gray"
        emoji = "💔"
    else:
        level = "缘分较浅"
        color = "blue"
        emoji = "🌸"

    return {
        "overall_score": overall_score,
        "level": level,
        "color": color,
        "emoji": emoji,
        "scores": scores,
        "advices": advices,
        "bazi1": bazi1,
        "bazi2": bazi2
    }
