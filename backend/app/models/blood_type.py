"""
血型数据模型
提供A/B/AB/O四种血型的完整信息
"""

from enum import Enum
from typing import Optional


class BloodType(str, Enum):
    """血型枚举"""
    A = "a"
    B = "b"
    AB = "ab"
    O = "o"


# 血型数据
BLOOD_TYPE_DATA = {
    BloodType.A: {
        "name": "A型",
        "english_name": "Type A",
        "antigen": ["A抗原"],
        "antibody": ["B抗体"],
        "allele": "AA或AO",
        "population": "约40%",
        "personality": {
            "strengths": ["谨慎", "细心", "耐心", "有责任感", "善于协作"],
            "weaknesses": ["过于敏感", "固执", "保守", "容易焦虑"],
            "likes": ["和谐", "稳定", "细节完美", "计划"],
            "dislikes": ["突兀变化", "冲突", "压力", "冒险"]
        },
        "traits": {
            "keywords": ["稳重", "细致", "合作"],
            "element": "土",
            "season": "秋季",
            "color": "绿色"
        },
        "compatibility": {
            "best": ["AB型", "A型"],
            "good": ["O型"],
            "avoid": ["B型"]
        },
        "diet": {
            "recommended": ["新鲜蔬菜", "水果", "全谷物", "鱼类", "豆类"],
            "avoid": ["乳制品", "肉类", "小麦", "豆类"],
            "tips": "适合素食饮食，多吃植物性蛋白质"
        },
        "health": {
            "strengths": ["免疫系统较强", "心脏健康"],
            "risks": ["血液病", "心脏病", "癌症"],
            "advice": "注意心血管健康，定期体检"
        },
        "career": ["教师", "医生", "会计师", "律师", "公务员"],
        "lucky_items": {
            "colors": ["绿色", "蓝色", "黑色"],
            "numbers": [1, 4, 9],
            "direction": "北",
            "gemstone": "翡翠"
        }
    },
    BloodType.B: {
        "name": "B型",
        "english_name": "Type B",
        "antigen": ["B抗原"],
        "antibody": ["A抗体"],
        "allele": "BB或BO",
        "population": "约11%",
        "personality": {
            "strengths": ["开朗", "乐观", "创造力强", "独立", "灵活"],
            "weaknesses": ["冲动", "善变", "不拘小节", "缺乏耐心"],
            "likes": ["自由", "新奇", "创造", "冒险"],
            "dislikes": ["规则", "束缚", "单调", "细节"]
        },
        "traits": {
            "keywords": ["活泼", "创造", "独立"],
            "element": "风",
            "season": "春季",
            "color": "黄色"
        },
        "compatibility": {
            "best": ["AB型", "B型"],
            "good": ["O型"],
            "avoid": ["A型"]
        },
        "diet": {
            "recommended": ["肉类", "乳制品", "蔬菜", "水果"],
            "avoid": ["鸡肉", "玉米", "小麦", "番茄"],
            "tips": "适合肉食为主，平衡膳食"
        },
        "health": {
            "strengths": ["消化系统强", "免疫力好"],
            "risks": ["自身免疫病", "疲劳综合征"],
            "advice": "注意休息，避免过度劳累"
        },
        "career": ["艺术家", "设计师", "企业家", "记者", "自由职业"],
        "lucky_items": {
            "colors": ["黄色", "橙色", "白色"],
            "numbers": [2, 6, 7],
            "direction": "东",
            "gemstone": "黄玉"
        }
    },
    BloodType.AB: {
        "name": "AB型",
        "english_name": "Type AB",
        "antigen": ["A抗原", "B抗原"],
        "antibody": ["无"],
        "allele": "AB",
        "population": "约5%",
        "personality": {
            "strengths": ["理性", "冷静", "多面手", "适应力强", "有洞察力"],
            "weaknesses": ["矛盾", "难以捉摸", "优柔寡断", "容易纠结"],
            "likes": ["分析", "思考", "学习", "探索"],
            "dislikes": ["极端", "狭隘", "偏执", "刻板"]
        },
        "traits": {
            "keywords": ["理性", "多面", "适应"],
            "element": "水",
            "season": "冬季",
            "color": "紫色"
        },
        "compatibility": {
            "best": ["所有血型"],
            "good": ["O型"],
            "avoid": ["无明显冲突"]
        },
        "diet": {
            "recommended": ["混合饮食", "海鲜", "豆腐", "蔬菜", "水果"],
            "avoid": ["红肉", "油炸食品", "辛辣食物"],
            "tips": "需要平衡饮食，结合A型和B型的特点"
        },
        "health": {
            "strengths": ["适应力强", "恢复力好"],
            "risks": ["消化问题", "呼吸系统疾病"],
            "advice": "注意饮食规律，保持作息"
        },
        "career": ["咨询师", "分析师", " diplomat", "研究员", "策划"],
        "lucky_items": {
            "colors": ["紫色", "蓝色", "银色"],
            "numbers": [3, 5, 8],
            "direction": "西北",
            "gemstone": "紫水晶"
        }
    },
    BloodType.O: {
        "name": "O型",
        "english_name": "Type O",
        "antigen": ["无"],
        "antibody": ["A抗体", "B抗体"],
        "allele": "OO",
        "population": "约44%",
        "personality": {
            "strengths": ["自信", "领导力", "勇敢", "直率", "行动力强"],
            "weaknesses": ["固执", "冲动", "不够细腻", "过于直接"],
            "likes": ["挑战", "领导", "运动", "竞争"],
            "dislikes": ["虚伪", "被动", "繁琐", "等待"]
        },
        "traits": {
            "keywords": ["自信", "领导", "行动"],
            "element": "火",
            "season": "夏季",
            "color": "红色"
        },
        "compatibility": {
            "best": ["O型"],
            "good": ["A型", "B型"],
            "avoid": ["AB型（较少冲突）"]
        },
        "diet": {
            "recommended": ["高蛋白", "肉类", "鱼类", "蔬菜"],
            "avoid": ["谷物", "乳制品", "豆类"],
            "tips": "适合高蛋白低碳水饮食"
        },
        "health": {
            "strengths": ["体质强健", "免疫力强", "恢复力快"],
            "risks": ["血液凝固问题", "炎症", "甲状腺问题"],
            "advice": "注意血液健康，适量运动"
        },
        "career": ["CEO", "管理者", "运动员", "警察", "军人"],
        "lucky_items": {
            "colors": ["红色", "金色", "棕色"],
            "numbers": [1, 3, 9],
            "direction": "南",
            "gemstone": "红宝石"
        }
    }
}


def get_blood_type_info(blood_type: BloodType) -> dict:
    """获取血型详细信息"""
    return BLOOD_TYPE_DATA.get(blood_type, {})


def get_all_blood_types() -> list[BloodType]:
    """获取所有4种血型"""
    return list(BloodType)


def get_blood_type_emoji(blood_type: BloodType) -> str:
    """获取血型emoji"""
    emoji_map = {
        BloodType.A: "🅰️",
        BloodType.B: "🅱️",
        BloodType.AB: "🆎",
        BloodType.O: "🅾️",
    }
    return emoji_map.get(blood_type, "")


def get_blood_type_display_name(blood_type: BloodType) -> str:
    """获取血型显示名称"""
    name_map = {
        BloodType.A: "A型",
        BloodType.B: "B型",
        BloodType.AB: "AB型",
        BloodType.O: "O型",
    }
    return name_map.get(blood_type, "")
