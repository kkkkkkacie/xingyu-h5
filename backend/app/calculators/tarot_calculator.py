"""
塔罗占卜计算器
实现抽牌逻辑和牌阵解读
"""

import random
from typing import List, Dict, Optional, Tuple
from datetime import datetime, timezone
from app.models.tarot import (
    TarotCard,
    CardOrientation,
    get_all_cards,
    get_card_by_id,
)


class SpreadType:
    """牌阵类型"""
    SINGLE = "single"  # 单张牌阵
    THREE = "three"  # 三张牌阵（过去-现在-未来）
    CELTIC_CROSS = "celtic_cross"  # 凯尔特十字（10张牌）
    LOVE = "love"  # 爱情牌阵（3张）
    CAREER = "career"  # 事业牌阵（3张）


class TarotCalculator:
    """塔罗占卜计算器"""

    def __init__(self):
        self.all_cards = get_all_cards()

    def draw_cards(
        self,
        count: int = 1,
        exclude_ids: Optional[List[int]] = None,
    ) -> List[TarotCard]:
        """
        抽取指定数量的牌

        Args:
            count: 抽牌数量
            exclude_ids: 要排除的牌ID列表（避免重复抽牌）

        Returns:
            抽取的塔罗牌列表
        """
        available_cards = self.all_cards

        # 过滤掉已抽取的牌
        if exclude_ids:
            available_cards = [c for c in available_cards if c.id not in exclude_ids]

        # 随机抽取
        drawn = random.sample(available_cards, min(count, len(available_cards)))

        return drawn

    def determine_orientation(self) -> CardOrientation:
        """
        决定牌面朝向
        30%概率逆位，70%概率正位

        Returns:
            牌面朝向
        """
        # 正位70%，逆位30%
        return CardOrientation.REVERSED if random.random() < 0.3 else CardOrientation.UPRIGHT

    def single_card_reading(self, question: str = "") -> Dict:
        """
        单张牌阵解读

        Args:
            question: 占卜问题

        Returns:
            解读结果
        """
        # 抽取一张牌
        drawn_cards = self.draw_cards(count=1)
        card = drawn_cards[0]
        orientation = self.determine_orientation()

        # 生成解读
        interpretation = self._generate_single_card_interpretation(
            card, orientation, question
        )

        return {
            "spread_type": SpreadType.SINGLE,
            "question": question,
            "cards_drawn": [
                {
                    "position": "核心位置",
                    "card": card.to_dict(orientation),
                }
            ],
            "interpretation": interpretation,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    def three_card_spread(
        self, spread_type: str = SpreadType.THREE, question: str = ""
    ) -> Dict:
        """
        三张牌阵解读

        Args:
            spread_type: 牌阵类型（时间牌阵/爱情/事业）
            question: 占卜问题

        Returns:
            解读结果
        """
        # 抽取三张牌
        drawn_cards = self.draw_cards(count=3)

        # 决定每张牌的朝向
        orientations = [self.determine_orientation() for _ in range(3)]

        # 确定位置名称
        if spread_type == SpreadType.LOVE:
            positions = ["你的感受", "对方的感受", "关系走向"]
        elif spread_type == SpreadType.CAREER:
            positions = ["现状", "挑战", "建议"]
        else:  # 时间牌阵
            positions = ["过去", "现在", "未来"]

        # 生成解读
        interpretation = self._generate_three_card_interpretation(
            drawn_cards, orientations, spread_type, question
        )

        return {
            "spread_type": spread_type,
            "question": question,
            "cards_drawn": [
                {
                    "position": positions[i],
                    "card": drawn_cards[i].to_dict(orientations[i]),
                }
                for i in range(3)
            ],
            "interpretation": interpretation,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    def celtic_cross_spread(self, question: str = "") -> Dict:
        """
        凯尔特十字牌阵解读（10张牌）

        Args:
            question: 占卜问题

        Returns:
            解读结果
        """
        # 抽取10张牌
        drawn_cards = self.draw_cards(count=10)

        # 决定每张牌的朝向
        orientations = [self.determine_orientation() for _ in range(10)]

        # 凯尔特十字的10个位置
        positions = [
            "现状：你的核心问题",
            "挑战：横亘在你面前的阻碍",
            "目标：你的潜意识期望",
            "过去：导致现状的基础",
            "近期：即将到来的影响",
            "未来：长远的发展趋势",
            "自己：你的态度和立场",
            "环境：外在因素和他人影响",
            "希望与恐惧：你的内心矛盾",
            "结果：最终的可能结局",
        ]

        # 生成解读
        interpretation = self._generate_celtic_cross_interpretation(
            drawn_cards, orientations, question
        )

        return {
            "spread_type": SpreadType.CELTIC_CROSS,
            "question": question,
            "cards_drawn": [
                {
                    "position": positions[i],
                    "card": drawn_cards[i].to_dict(orientations[i]),
                }
                for i in range(10)
            ],
            "interpretation": interpretation,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    def _generate_single_card_interpretation(
        self, card: TarotCard, orientation: CardOrientation, question: str
    ) -> Dict:
        """生成单张牌阵解读"""
        meaning = card.meaning_upright if orientation == CardOrientation.UPRIGHT else card.meaning_reversed
        keywords = card.keywords_upright if orientation == CardOrientation.UPRIGHT else card.keywords_reversed

        return {
            "summary": f"你抽到了【{card.name}】的{'正位' if orientation == CardOrientation.UPRIGHT else '逆位'}",
            "core_meaning": meaning,
            "keywords": keywords,
            "guidance": self._generate_guidance(card, orientation),
            "affirmation": self._generate_affirmation(card, orientation),
        }

    def _generate_three_card_interpretation(
        self,
        cards: List[TarotCard],
        orientations: List[CardOrientation],
        spread_type: str,
        question: str,
    ) -> Dict:
        """生成三张牌阵解读"""
        if spread_type == SpreadType.LOVE:
            return self._interpret_love_spread(cards, orientations, question)
        elif spread_type == SpreadType.CAREER:
            return self._interpret_career_spread(cards, orientations, question)
        else:
            return self._interpret_time_spread(cards, orientations, question)

    def _interpret_time_spread(
        self, cards: List[TarotCard], orientations: List[CardOrientation], question: str
    ) -> Dict:
        """解读时间牌阵（过去-现在-未来）"""
        return {
            "summary": "这是一组关于时间流逝的牌阵，展示了事情的发展脉络",
            "past": {
                "card": f"【{cards[0].name}】{'正位' if orientations[0] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"过去的{cards[0].name}影响了当前的状况",
            },
            "present": {
                "card": f"【{cards[1].name}】{'正位' if orientations[1] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"现在，{cards[1].name}的能量正在主导局面",
            },
            "future": {
                "card": f"【{cards[2].name}】{'正位' if orientations[2] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"未来可能会受到{cards[2].name}的影响",
            },
            "overall_guidance": self._generate_overall_guidance(cards, orientations),
        }

    def _interpret_love_spread(
        self, cards: List[TarotCard], orientations: List[CardOrientation], question: str
    ) -> Dict:
        """解读爱情牌阵"""
        return {
            "summary": "这组牌揭示了感情关系中各方的真实状态",
            "your_feeling": {
                "card": f"【{cards[0].name}】{'正位' if orientations[0] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"你在这段关系中的感受与{cards[0].name}的能量相符",
            },
            "their_feeling": {
                "card": f"【{cards[1].name}】{'正位' if orientations[1] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"对方的内心状态与{cards[1].name}产生共鸣",
            },
            "relationship_outlook": {
                "card": f"【{cards[2].name}】{'正位' if orientations[2] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"关系的发展走向与{cards[2].name}密切相关",
            },
            "overall_guidance": self._generate_overall_guidance(cards, orientations),
        }

    def _interpret_career_spread(
        self, cards: List[TarotCard], orientations: List[CardOrientation], question: str
    ) -> Dict:
        """解读事业牌阵"""
        return {
            "summary": "这组牌分析了你当前的事业状况和发展建议",
            "current_situation": {
                "card": f"【{cards[0].name}】{'正位' if orientations[0] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"你当前的事业状态与{cards[0].name}相呼应",
            },
            "challenges": {
                "card": f"【{cards[1].name}】{'正位' if orientations[1] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"{cards[1].name}提醒你需要注意这些挑战",
            },
            "advice": {
                "card": f"【{cards[2].name}】{'正位' if orientations[2] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"{cards[2].name}为你指明了前进的方向",
            },
            "overall_guidance": self._generate_overall_guidance(cards, orientations),
        }

    def _generate_celtic_cross_interpretation(
        self, cards: List[TarotCard], orientations: List[CardOrientation], question: str
    ) -> Dict:
        """生成凯尔特十字牌阵解读"""
        # 凯尔特十字的解读非常复杂，这里提供简化版本
        return {
            "summary": "凯尔特十字是一个复杂的牌阵，从多个维度深入剖析你的问题",
            "core_theme": {
                "card": f"【{cards[0].name}】{'正位' if orientations[0] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"这是问题的核心，{cards[0].name}揭示了你的真实处境",
            },
            "crossing_challenge": {
                "card": f"【{cards[1].name}】{'正位' if orientations[1] == CardOrientation.UPRIGHT else '逆位'}",
                "meaning": f"{cards[1].name}代表了你需要面对和克服的挑战",
            },
            "foundation_and_outcome": {
                "foundation": f"【{cards[3].name}】过去的基础",
                "outcome": f"【{cards[9].name}】最终的结果",
                "meaning": f"从{cards[3].name}的基础出发，可能会走向{cards[9].name}的结果",
            },
            "overall_guidance": self._generate_overall_guidance(cards[:5], orientations[:5]),
        }

    def _generate_guidance(self, card: TarotCard, orientation: CardOrientation) -> str:
        """生成指导建议"""
        guidance_map = {
            0: "相信你的直觉，勇敢迈出第一步",
            1: "运用你的创造力和技能，实现目标",
            2: "倾听内心的声音，相信你的直觉",
            3: "享受生活的丰盛，创造美好",
            4: "建立秩序和纪律，达成目标",
            5: "学习传统智慧，寻求指导",
            6: "做出选择，珍惜关系",
            7: "保持专注，克服障碍",
            8: "以柔克刚，展现内在力量",
            9: "独处反思，寻找内在答案",
            10: "顺应改变，把握机会",
            11: "保持公正，承担后果",
            12: "转换视角，等待时机",
            13: "放下过去，迎接新生",
            14: "保持平衡，找到中间道路",
            15: "认识你的束缚，寻求自由",
            16: "接受改变，准备重建",
            17: "保持希望，相信未来",
            18: "相信直觉，穿越恐惧",
            19: "享受成功，保持积极",
            20: "做出决定，迎接重生",
            21: "庆祝完成，准备新的旅程",
        }

        return guidance_map.get(card.id, "保持开放的心态，理解牌面的启示")

    def _generate_affirmation(self, card: TarotCard, orientation: CardOrientation) -> str:
        """生成肯定语"""
        affirmations = [
            f"我拥有{card.name}所代表的{card.keywords_upright[0] if card.keywords_upright else '力量'}",
            f"我接纳{card.name}的智慧",
            f"我与{card.name}的能量和谐共振",
        ]
        return random.choice(affirmations)

    def _generate_overall_guidance(
        self, cards: List[TarotCard], orientations: List[CardOrientation]
    ) -> str:
        """生成综合指导"""
        # 统计正逆位数量
        upright_count = sum(1 for o in orientations if o == CardOrientation.UPRIGHT)
        reversed_count = len(orientations) - upright_count

        guidance_parts = []

        if upright_count > reversed_count:
            guidance_parts.append("牌面以正位为主，预示着积极的发展趋势")
        elif reversed_count > upright_count:
            guidance_parts.append("牌面以逆位为主，提醒你注意潜在的问题")

        # 分析元素分布
        elements = [c.element for c in cards if c.element]
        if elements:
            element_counts = {e: elements.count(e) for e in set(elements)}
            dominant_element = max(element_counts, key=element_counts.get)

            element_meaning = {
                "风": "思考和沟通是关键",
                "火": "行动和热情会带来突破",
                "水": "情感和直觉需要关注",
                "土": "务实和稳重是成功的基础",
            }
            if dominant_element in element_meaning:
                guidance_parts.append(element_meaning[dominant_element])

        return "；".join(guidance_parts) if guidance_parts else "保持开放的心态，理解牌面的启示"


def calculate_tarot_reading(
    spread_type: str = SpreadType.SINGLE,
    question: str = "",
    specialization: Optional[str] = None,
) -> Dict:
    """
    计算塔罗占卜

    Args:
        spread_type: 牌阵类型
        question: 占卜问题
        specialization: 专门化类型（love/career，用于三张牌阵）

    Returns:
        占卜结果
    """
    calculator = TarotCalculator()

    if spread_type == SpreadType.SINGLE:
        return calculator.single_card_reading(question)

    elif spread_type == SpreadType.CELTIC_CROSS:
        return calculator.celtic_cross_spread(question)

    elif spread_type in [SpreadType.THREE, SpreadType.LOVE, SpreadType.CAREER]:
        actual_spread = specialization or spread_type
        return calculator.three_card_spread(actual_spread, question)

    else:
        # 默认单张牌
        return calculator.single_card_reading(question)
