"""
塔罗牌数据模型
包含22张大阿尔卡纳牌的数据
"""

from typing import List, Dict, Optional
from enum import Enum


class CardOrientation(str, Enum):
    """牌面朝向"""
    UPRIGHT = "upright"  # 正位
    REVERSED = "reversed"  # 逆位


class TarotCard:
    """塔罗牌类"""

    def __init__(
        self,
        id: int,
        name: str,
        number: int,
        keywords_upright: List[str],
        keywords_reversed: List[str],
        meaning_upright: str,
        meaning_reversed: str,
        symbolism: str,
        element: Optional[str] = None,
        planet: Optional[str] = None,
        zodiac: Optional[str] = None,
    ):
        self.id = id
        self.name = name
        self.number = number
        self.keywords_upright = keywords_upright
        self.keywords_reversed = keywords_reversed
        self.meaning_upright = meaning_upright
        self.meaning_reversed = meaning_reversed
        self.symbolism = symbolism
        self.element = element
        self.planet = planet
        self.zodiac = zodiac

    def to_dict(self, orientation: CardOrientation = CardOrientation.UPRIGHT) -> Dict:
        """转换为字典"""
        return {
            "id": self.id,
            "name": self.name,
            "number": self.number,
            "orientation": orientation.value,
            "keywords": self.keywords_upright if orientation == CardOrientation.UPRIGHT else self.keywords_reversed,
            "meaning": self.meaning_upright if orientation == CardOrientation.UPRIGHT else self.meaning_reversed,
            "symbolism": self.symbolism,
            "element": self.element,
            "planet": self.planet,
            "zodiac": self.zodiac,
        }


# 22张大阿尔卡纳牌数据
MAJOR_ARCANA_CARDS = [
    TarotCard(
        id=0,
        name="愚者",
        number=0,
        keywords_upright=["新的开始", "天真", "自由", "冒险", "潜力"],
        keywords_reversed=["鲁莽", "风险", "幼稚", "冲动", "无知"],
        meaning_upright="代表新的开始、无限的潜力和自由的精神。这是一个充满可能性的时刻，鼓励你勇敢地踏上未知的旅程。",
        meaning_reversed="暗示鲁莽的决定、不切实际的幻想或缺乏计划。警告你要三思而后行，避免冲动行为。",
        symbolism="悬崖边缘的行者，象征天真与冒险",
        element="风",
    ),
    TarotCard(
        id=1,
        name="魔术师",
        number=1,
        keywords_upright=["创造力", "技能", "意志力", "自信", "能力"],
        keywords_reversed=["操纵", "欺骗", "缺乏自信", "无能", "混乱"],
        meaning_upright="象征创造力、技能和实现目标的能力。你拥有实现梦想所需的所有资源和能力，现在是行动的最佳时机。",
        meaning_reversed="提示可能存在欺骗、操纵或能力不足。警告你要保持诚实，运用你的技能来创造而非欺骗。",
        symbolism="掌握四元素的魔法师，象征创造与转化",
        planet="水星",
    ),
    TarotCard(
        id=2,
        name="女祭司",
        number=2,
        keywords_upright=["直觉", "神秘", "智慧", "潜意识", "内在知识"],
        keywords_reversed=["秘密", "隐藏的议程", "直觉受阻", "表面化"],
        meaning_upright="代表直觉、内在智慧和神秘的洞察力。建议你倾听内心的声音，相信你的直觉和潜意识的指引。",
        meaning_reversed="暗示你可能忽视了自己的直觉，或者隐藏了某些重要的信息和情感。",
        symbolism="帷幕后的女祭司，象征潜意识与神秘智慧",
        planet="月亮",
    ),
    TarotCard(
        id=3,
        name="皇后",
        number=3,
        keywords_upright=["丰饶", "母性", "自然", "感官享受", "创造"],
        keywords_reversed=["依赖", "窒息", "空虚", "创造力受阻"],
        meaning_upright="象征丰饶、创造力和母性的关怀。这是创造和孕育新事物的时刻，享受生活的美好与丰盛。",
        meaning_reversed="可能暗示过度依赖、创造力枯竭或情感上的空虚。",
        symbolism="丰饶的皇后，象征母性与创造力",
        planet="金星",
        zodiac="金牛座",
    ),
    TarotCard(
        id=4,
        name="皇帝",
        number=4,
        keywords_upright=["权威", "结构", "控制", "父性", "稳定"],
        keywords_reversed=["专制", "僵化", "控制欲", "缺乏纪律"],
        meaning_upright="代表权威、结构和秩序。通过纪律和组织，你可以建立坚实的基础来实现你的目标。",
        meaning_reversed="警告过于僵化、专制或控制欲过强可能带来的问题。",
        symbolism="宝座上的皇帝，象征权威与秩序",
        planet="火星",
        zodiac="白羊座",
    ),
    TarotCard(
        id=5,
        name="教皇",
        number=5,
        keywords_upright=["传统", "信仰", "学习", "指导", "精神成长"],
        keywords_reversed=["反叛", "新方法", "限制", "盲从"],
        meaning_upright="象征传统、精神指导和智慧的学习。这是寻求导师、学习传统智慧的时机。",
        meaning_reversed="可能暗示你需要打破传统，寻找新的方法来应对问题，而不是盲目追随。",
        symbolism="传授知识的教皇，象征传统与信仰",
        planet="木星",
        zodiac="射手座",
    ),
    TarotCard(
        id=6,
        name="恋人",
        number=6,
        keywords_upright=["爱情", "和谐", "关系", "选择", "价值观"],
        keywords_reversed=["不和谐", "失衡", "错误选择", "分离"],
        meaning_upright="代表爱情、和谐关系和重要的选择。这可能是一段关系的开始，或者是需要在两个选择之间做出决定。",
        meaning_reversed="暗示关系中的不和谐、失衡，或者可能做出了错误的选择。",
        symbolism="恋人之间的选择，象征和谐与关系",
        planet="金星",
        zodiac="双子座",
    ),
    TarotCard(
        id=7,
        name="战车",
        number=7,
        keywords_upright=["胜利", "意志力", "决心", "控制", "前进"],
        keywords_reversed=["失控", "缺乏方向", "攻击性", "失败"],
        meaning_upright="象征通过意志力和决心获得的胜利。保持专注和控制，你将克服障碍，取得成功。",
        meaning_reversed="警告可能失去方向或控制，过度的攻击性可能导致失败。",
        symbolism="胜利战车，象征意志力与前进",
        planet="水星",
        zodiac="巨蟹座",
    ),
    TarotCard(
        id=8,
        name="力量",
        number=8,
        keywords_upright=["勇气", "耐心", "同情", "内在力量", "软实力"],
        keywords_reversed=["软弱", "自我怀疑", "不安全感", "缺乏耐心"],
        meaning_upright="代表内在的力量和勇气。通过耐心、同情和柔软的方式，你可以战胜困难，展现真正的力量。",
        meaning_reversed="暗示自我怀疑、软弱或缺乏内在的勇气去面对挑战。",
        symbolism="驯狮之人，象征内在力量与勇气",
        planet="太阳",
        zodiac="狮子座",
    ),
    TarotCard(
        id=9,
        name="隐士",
        number=9,
        keywords_upright=["内省", "孤独", "寻求", "指导", "灵魂探索"],
        keywords_reversed=["孤立", "孤独", "迷失", "退缩"],
        meaning_upright="象征内省、寻求内在真理和灵魂的探索。这是一个独处的时刻，用于反思和寻找内心的答案。",
        meaning_reversed="可能暗示过度的孤立、拒绝外界的帮助，或在孤独中感到迷失。",
        symbolism="持灯的隐士，象征内省与智慧",
        planet="水星",
        zodiac="处女座",
    ),
    TarotCard(
        id=10,
        name="命运之轮",
        number=10,
        keywords_upright=["改变", "周期", "命运", "转折点", "好运"],
        keywords_reversed=["抵抗改变", "坏运气", "破坏", "失控"],
        meaning_upright="代表命运的转折点和生活的循环变化。把握机会，顺应命运的流向，积极面对改变。",
        meaning_reversed="暗示抵抗改变可能导致困难，或者暂时遭遇不顺和挑战。",
        symbolism="旋转的命运之轮，象征周期与变化",
        planet="木星",
    ),
    TarotCard(
        id=11,
        name="正义",
        number=11,
        keywords_upright=["公平", "真相", "因果", "法律", "平衡"],
        keywords_reversed=["不公", "不诚实", "缺乏责任", "偏见"],
        meaning_upright="象征公平、真相和因果法则。你的行为将产生相应的结果，保持诚实和公正将带来正义的回报。",
        meaning_reversed="警告不公正、不诚实或逃避责任可能带来的负面后果。",
        symbolism="正义天平，象征公平与因果",
        planet="金星",
        zodiac="天秤座",
    ),
    TarotCard(
        id=12,
        name="倒吊人",
        number=12,
        keywords_upright=["牺牲", "放下", "新视角", "等待", "转化"],
        keywords_reversed=["停滞", "无谓牺牲", "自私", "延迟"],
        meaning_upright="代表牺牲、放下和转换视角。有时你需要暂时退后一步，从不同的角度来理解问题。",
        meaning_reversed="可能暗示无谓的牺牲、停滞不前或拒绝做出必要的改变。",
        symbolism="倒吊者，象征牺牲与新视角",
        planet="海王星",
        zodiac="天蝎座",
    ),
    TarotCard(
        id=13,
        name="死神",
        number=13,
        keywords_upright=["结束", "转化", "过渡", "放下", "新生"],
        keywords_reversed=["抵抗改变", "停滞", "无法放手", "恐惧"],
        meaning_upright="象征结束、转化和新生的开始。某些事物的结束是为了给新的事物腾出空间，拥抱改变。",
        meaning_reversed="暗示对改变的恐惧和抵抗，可能阻碍你的成长和发展。",
        symbolism="死神骑马，象征结束与转化",
        planet="冥王星",
        zodiac="天蝎座",
    ),
    TarotCard(
        id=14,
        name="节制",
        number=14,
        keywords_upright=["平衡", "耐心", "中庸", "和谐", "疗愈"],
        keywords_reversed=["不平衡", "过度", "缺乏和谐", "匆忙"],
        meaning_upright="代表平衡、耐心和和谐。通过找到适度的中间道路，你可以实现内心的平静和外在的和谐。",
        meaning_reversed="警告生活或行为中的失衡，过度或不足都可能带来问题。",
        symbolism="天使调和，象征平衡与和谐",
        planet="木星",
        zodiac="射手座",
    ),
    TarotCard(
        id=15,
        name="恶魔",
        number=15,
        keywords_upright=["束缚", "成瘾", "物质主义", "欲望", "依恋"],
        keywords_reversed=["解脱", "觉醒", "打破束缚", "独立"],
        meaning_upright="象征各种形式的束缚和依恋。认识你的欲望和成瘾，是获得自由的第一步。",
        meaning_reversed="暗示正在打破束缚，从过去的限制中解脱出来，获得更多的自由。",
        symbolism="被锁链的恶魔，象征束缚与欲望",
        planet="火星",
        zodiac="摩羯座",
    ),
    TarotCard(
        id=16,
        name="高塔",
        number=16,
        keywords_upright=["突变", "混乱", "觉醒", "破坏", "启示"],
        keywords_reversed=["避免灾难", "恐惧改变", "拖延"],
        meaning_upright="代表突然的变故和结构的崩塌。虽然痛苦，但这可能是必要的觉醒和重建的机会。",
        meaning_reversed="暗示可能避免了一场灾难，或者警告你需要面对即将到来的改变。",
        symbolism="被闪电击中的高塔，象征突变与觉醒",
        planet="火星",
        zodiac="水瓶座",
    ),
    TarotCard(
        id=17,
        name="星星",
        number=17,
        keywords_upright=["希望", "灵感", "和平", "更新", "信心"],
        keywords_reversed=["绝望", "缺乏信心", "消极", "失望"],
        meaning_upright="象征希望、灵感和平和。在经历了风暴之后，星星带来新的希望和治愈的能量。",
        meaning_reversed="可能暗示失去希望、信心不足或感到迷茫和失落。",
        symbolism="闪烁的星星，象征希望与治愈",
        planet="金星",
        zodiac="水瓶座",
    ),
    TarotCard(
        id=18,
        name="月亮",
        number=18,
        keywords_upright=["幻觉", "恐惧", "潜意识", "直觉", "不安"],
        keywords_reversed=["释放恐惧", "清晰", "揭示真相", "克服焦虑"],
        meaning_upright="代表幻觉、恐惧和潜意识的涌动。事物可能不是表面看起来那样，信任你的直觉来穿越迷雾。",
        meaning_reversed="暗示恐惧和焦虑正在消散，真相逐渐清晰，困惑正在解开。",
        symbolism="月亮与双塔，象征幻觉与潜意识",
        planet="月亮",
        zodiac="双鱼座",
    ),
    TarotCard(
        id=19,
        name="太阳",
        number=19,
        keywords_upright=["快乐", "成功", "活力", "积极", "清晰"],
        keywords_reversed=["暂时的挫折", "悲伤", "缺乏成功", "消极"],
        meaning_upright="象征快乐、成功和积极的能量。这是一个充满光明和喜悦的时刻，万物清晰明朗。",
        meaning_reversed="可能暗示短暂的阴霾，但太阳终将重新照耀，保持乐观。",
        symbolism="光芒万丈的太阳，象征快乐与成功",
        planet="太阳",
        zodiac="狮子座",
    ),
    TarotCard(
        id=20,
        name="审判",
        number=20,
        keywords_upright=["觉醒", "感召", "重生", "决断", "宽恕"],
        keywords_reversed=["自我怀疑", "忽视感召", "缺乏反思", "后悔"],
        meaning_upright="代表觉醒、感召和新的开始。这是一个重要的转折点，做出决定并承担过去的责任。",
        meaning_reversed="暗示忽视内心的感召，缺乏自我反思，或逃避必要的改变。",
        symbolism="天使吹号审判，象征觉醒与重生",
        planet="冥王星",
    ),
    TarotCard(
        id=21,
        name="世界",
        number=21,
        keywords_upright=["完成", "成就", "整合", "旅行", "圆满"],
        keywords_reversed=["未完成", "缺乏闭合", "停滞", "空虚"],
        meaning_upright="象征圆满、完成和成就。一个周期的结束，所有的努力都得到了回报，享受这胜利的时刻。",
        meaning_reversed="可能暗示某个阶段尚未完成，或者缺少了达成目标所需的关键元素。",
        symbolism="舞者与世界花环，象征完成与圆满",
        planet="土星",
        zodiac="摩羯座",
    ),
]


def get_all_cards() -> List[TarotCard]:
    """获取所有塔罗牌"""
    return MAJOR_ARCANA_CARDS


def get_card_by_id(card_id: int) -> Optional[TarotCard]:
    """根据ID获取塔罗牌"""
    for card in MAJOR_ARCANA_CARDS:
        if card.id == card_id:
            return card
    return None
