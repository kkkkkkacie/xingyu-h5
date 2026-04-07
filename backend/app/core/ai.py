"""AI服务模块 - 紫微斗数命盘解读"""
from typing import Dict, List, Optional, Tuple
import logging

# 条件导入zhipuai，如果没有安装则使用测试模式
try:
    from zhipuai import ZhipuAI
    ZHIPUAI_AVAILABLE = True
except ImportError:
    ZHIPUAI_AVAILABLE = False

from app.core.config import settings

logger = logging.getLogger(__name__)


class AIService:
    """AI命理解读服务"""

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None):
        """
        初始化AI服务

        Args:
            api_key: 智谱AI API密钥，如果不提供则从配置读取
            model: 模型名称，如果不提供则从配置读取
        """
        self.api_key = api_key or getattr(settings, 'ZHIPUAI_API_KEY', None)
        # GLM-5系列: glm-5, glm-5.1, glm-5-turbo, glm-5v-turbo
        # GLM-4系列: glm-4-plus, glm-4-flash, glm-4-air, glm-4-flashx-250414
        self.model = model or getattr(settings, 'ZHIPUAI_MODEL', 'glm-5-turbo')
        self.max_tokens = getattr(settings, 'ZHIPUAI_MAX_TOKENS', 2000)
        self.temperature = getattr(settings, 'ZHIPUAI_TEMPERATURE', 0.7)

        # 检查zhipuai是否可用
        if not ZHIPUAI_AVAILABLE or not self.api_key:
            # 使用测试模式，返回模拟数据
            self.client = None
            self.test_mode = True
            logger.warning("智谱AI SDK不可用或API密钥未配置，使用测试模式")
        else:
            self.client = ZhipuAI(api_key=self.api_key)
            self.test_mode = False
            logger.info(f"智谱AI服务已初始化，模型: {self.model}")

    def generate_interpretation(
        self,
        astrolabe_data: dict,
        user_name: str = "福主"
    ) -> Tuple[str, Dict[str, int]]:
        """
        生成命盘解读

        Args:
            astrolabe_data: 命盘数据
            user_name: 用户名称

        Returns:
            (解读文本, token使用量信息)
        """
        # 测试模式返回模拟数据
        if self.test_mode or not self.client:
            return self._generate_mock_interpretation(astrolabe_data, user_name), {
                "prompt_tokens": 0,
                "completion_tokens": 0,
                "total_tokens": 0
            }

        # 构建提示词
        prompt = self._build_prompt(astrolabe_data, user_name)

        try:
            response = self.client.chat.completions.create(
                model=self.model,  # 使用配置的模型
                messages=[
                    {
                        "role": "system",
                        "content": "你是一位精通紫微斗数的命理大师，精通中国传统命理学，擅长用通俗易懂的语言解读命盘。你的解读温和委婉，多给予鼓励和正能量，避免绝对化的断语。"
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=self.temperature,
                max_tokens=self.max_tokens
            )

            # 提取token使用量
            usage = getattr(response, 'usage', None)
            token_info = {
                "prompt_tokens": usage.prompt_tokens if usage else 0,
                "completion_tokens": usage.completion_tokens if usage else 0,
                "total_tokens": usage.total_tokens if usage else 0
            }

            logger.info(f"AI解读生成成功，token使用: {token_info}")

            return response.choices[0].message.content, token_info

        except Exception as e:
            logger.error(f"AI服务调用失败: {e}")
            # AI服务失败时返回模拟数据
            return self._generate_mock_interpretation(astrolabe_data, user_name), {
                "prompt_tokens": 0,
                "completion_tokens": 0,
                "total_tokens": 0
            }

    def _build_prompt(self, astrolabe_data: dict, user_name: str) -> str:
        """构建AI提示词"""

        # 提取各宫位星曜
        palaces = astrolabe_data.get('palaces', [])

        def get_palace_stars(palace_name: str) -> List[str]:
            """获取指定宫位的星曜名称"""
            for palace in palaces:
                if palace.get('name') == palace_name:
                    return [s.get('name', '') for s in palace.get('stars', []) if s.get('name')]
            return []

        mingong_stars = get_palace_stars('命宫')
        caibo_stars = get_palace_stars('财帛')
        guanlu_stars = get_palace_stars('官禄')
        fuqi_stars = get_palace_stars('夫妻')

        prompt = f"""
你是一位精通紫微斗数的命理大师。请根据以下命盘进行专业解读：

【命盘信息】
- 姓名：{user_name}
- 出生日期：{astrolabe_data.get('birthday', '未知')}
- 出生时辰：{astrolabe_data.get('hour', 0)}时
- 性别：{astrolabe_data.get('gender', '未知')}

【命宫主星】
{self._format_stars(mingong_stars) if mingong_stars else '无主星'}

【财帛宫主星】
{self._format_stars(caibo_stars) if caibo_stars else '无主星'}

【官禄宫主星】
{self._format_stars(guanlu_stars) if guanlu_stars else '无主星'}

【夫妻宫主星】
{self._format_stars(fuqi_stars) if fuqi_stars else '无主星'}

请从以下维度进行解读（每部分100-150字）：

1. 性格特点（基于命宫）
2. 事业发展（基于官禄宫）
3. 财运分析（基于财帛宫）
4. 感情婚姻（基于夫妻宫）
5. 开运建议

要求：
- 使用传统紫微斗数术语
- 结合现代生活场景
- 语言温和委婉
- 多给予鼓励和正能量
- 避免绝对化的断语
- 使用markdown格式输出，使用二级标题(##)分隔各部分
"""

        return prompt

    def _format_stars(self, stars: List[str]) -> str:
        """格式化星曜列表"""
        return "、".join(stars) if stars else "无"

    def _generate_mock_interpretation(self, astrolabe_data: dict, user_name: str) -> str:
        """生成模拟解读（测试模式或AI服务失败时使用）"""

        palaces = astrolabe_data.get('palaces', [])

        def get_palace_stars(palace_name: str) -> List[str]:
            for palace in palaces:
                if palace.get('name') == palace_name:
                    return [s.get('name', '') for s in palace.get('stars', []) if s.get('name')]
            return []

        mingong_stars = get_palace_stars('命宫')
        caibo_stars = get_palace_stars('财帛')
        guanlu_stars = get_palace_stars('官禄')
        fuqi_stars = get_palace_stars('夫妻')

        mingong_text = self._format_stars(mingong_stars) if mingong_stars else "无主星"
        caibo_text = self._format_stars(caibo_stars) if caibo_stars else "无主星"
        guanlu_text = self._format_stars(guanlu_stars) if guanlu_stars else "无主星"
        fuqi_text = self._format_stars(fuqi_stars) if fuqi_stars else "无主星"

        return f"""# {user_name}的紫微斗数命盘解读

## 性格特点

命宫主星为{mingong_text}，这赋予了{user_name}独特的性格特质。从紫微斗数的角度来看，命宫是整张命盘的核心，主宰着一个人的先天气质与人生基调。

{mingong_stars and self._get_star_description(mingong_stars[0]) or "命宫无主星者，性格较为灵活多变，适应能力强，善于在不同环境中调整自己。"}

建议{user_name}在日常生活中多发挥自己的优势，以开放包容的心态面对生活的各种挑战。

## 事业发展

官禄宫主星为{guanlu_text}，这影响着{user_name}的事业发展轨迹和职业选择方向。

{guanlu_stars and self._get_star_career_advice(guanlu_stars[0]) or "官禄宫无主星者，事业发展较为自由，适合从事灵活多变的工作，能够在多种领域中找到自己的位置。"}

建议在职业规划时，结合自己的兴趣和特长，选择能够发挥所长的领域，持之以恒必有收获。

## 财运分析

财帛宫主星为{caibo_text}，这揭示了{user_name}的财运状况和理财方式。

{caibo_stars and self._get_star_wealth_advice(caibo_stars[0]) or "财帛宫无主星者，财运平稳，适合稳健理财，不追求暴富，细水长流积累财富。"}

建议树立正确的金钱观念，量入为出，适度投资，避免盲目跟风，保持理性消费的习惯。

## 感情婚姻

夫妻宫主星为{fuqi_text}，这映照着{user_name}的情感世界和婚姻状况。

{fuqi_stars and self._get_star_love_advice(fuqi_stars[0]) or "夫妻宫无主星者，感情生活较为平淡，注重细水长流的陪伴，适合稳定长久的关系。"}

建议在感情中保持真诚和耐心，多沟通理解，给予对方足够的尊重和空间，共同经营幸福美满的家庭。

## 开运建议

根据命盘整体分析，为{user_name}提供以下开运建议：

1. **幸运颜色**：紫色、深蓝色有助于提升运势
2. **幸运数字**：3、8、9是与您有缘的数字
3. **开运方位**：东南方有利事业发展，北方利于财运累积
4. **日常建议**：
   - 保持积极乐观的心态
   - 多行善事，广结善缘
   - 定期整理居住环境，保持气场通畅
   - 遇到重大决策时可咨询专业人士

记住：命盘只是人生的参考，真正的命运掌握在自己手中。通过努力和智慧，{user_name}一定能够创造属于自己的精彩人生！

---

*本解读由星语AI生成，仅供参考娱乐*
"""

    def _get_star_description(self, star_name: str) -> str:
        """获取星曜性格描述"""
        descriptions = {
            "紫微": "紫微星入命，具有领导才能和责任感，为人正直，有王者风范。",
            "天机": "天机星入命，智慧过人，善于思考分析，心思细腻。",
            "太阳": "太阳星入命，性格开朗热情，积极进取，乐于助人。",
            "武曲": "武曲星入命，刚毅果敢，行动力强，有决断力。",
            "天同": "天同星入命，性情温和，善解人意，人缘极佳。",
            "廉贞": "廉贞星入命，外冷内热，感情丰富，有正义感。",
        }
        return descriptions.get(star_name, f"{star_name}星入命，有其独特的性格特质。")

    def _get_star_career_advice(self, star_name: str) -> str:
        """获取星曜事业建议"""
        advice = {
            "紫微": "适合从事管理、领导岗位，能够发挥组织协调能力。",
            "天机": "适合从事策划、咨询、研究等需要智慧的工作。",
            "太阳": "适合从事公关、销售、演艺等需要展示自我的行业。",
            "武曲": "适合从事金融、军警、工程等需要执行力的工作。",
            "天同": "适合从事服务、教育、医疗等助人行业。",
            "廉贞": "适合从事法律、监察、科技等专业领域。",
        }
        return advice.get(star_name, "可以在多种领域发挥才能。")

    def _get_star_wealth_advice(self, star_name: str) -> str:
        """获取星曜财运建议"""
        advice = {
            "紫微": "财运稳健，适合长期投资，避免投机。",
            "天机": "靠智慧赚钱，适合知识型产业和咨询业。",
            "太阳": "正财旺盛，适合白天工作，多劳多得。",
            "武曲": "有经商才能，适合创业和投资理财。",
            "天同": "财运平稳，适合稳定收入，细水长流。",
            "廉贞": "偏财运佳，但需谨慎防范风险。",
        }
        return advice.get(star_name, "财运平稳，理性理财。")

    def _get_star_love_advice(self, star_name: str) -> str:
        """获取星曜感情建议"""
        advice = {
            "紫微": "感情认真专一，适合寻找能够尊重和支持你的伴侣。",
            "天机": "重视精神交流，寻找志趣相投的另一半。",
            "太阳": "热情大方，在感情中积极主动。",
            "武曲": "感情直接，不喜拖泥带水，适合果断的伴侣。",
            "天同": "温柔体贴，善于照顾对方，家庭和谐。",
            "廉贞": "感情丰富，但需控制情绪，避免过于敏感。",
        }
        return advice.get(star_name, "感情需要用心经营。")


# 创建全局AI服务实例
ai_service = AIService()
