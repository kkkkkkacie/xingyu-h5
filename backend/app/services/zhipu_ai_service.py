"""
智谱 GLM-5 AI 服务模块
集成智谱 API 用于 AI 功能增强
"""

import os
import json
from typing import Optional, Union
import logging

import httpx
from zhipuai import ZhipuAI

logger = logging.getLogger(__name__)


class ZhipuAIService:
    """智谱 AI 服务"""

    def __init__(self):
        api_key = os.getenv("ZHIPU_API_KEY")
        if not api_key:
            logger.warning("ZHIPU_API_KEY not configured")
            self.client = None
            return
        
        self.client = ZhipuAI(api_key=api_key)
        self.model = os.getenv("ZHIPU_MODEL", "glm-4-flash")
        self.timeout = 30

    def is_available(self) -> bool:
        """检查智谱 API 是否可用"""
        enabled = os.getenv("ENABLE_ZHIPU_AI", "true").lower() == "true"
        return enabled and self.client is not None

    async def chat_completion(
        self,
        messages: list,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
        **kwargs
    ) -> dict:
        """
        调用智谱 GLM-5 进行对话补全
        
        Args:
            messages: 对话历史，格式 [{"role": "user", "content": "..."}, ...]
            temperature: 生成温度
            max_tokens: 最大 token 数
            **kwargs: 其他参数
            
        Returns:
            {"content": "回复内容", "usage": {...}}
        """
        if not self.is_available():
            return {"error": "Zhipu AI service is not available"}

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens or 2048,
                **kwargs
            )
            
            return {
                "content": response.choices[0].message.content,
                "model": response.model,
                "usage": {
                    "prompt_tokens": response.usage.prompt_tokens,
                    "completion_tokens": response.usage.completion_tokens,
                    "total_tokens": response.usage.total_tokens,
                }
            }
        except Exception as e:
            logger.error(f"Zhipu API error: {str(e)}")
            return {"error": str(e)}

    async def text_generation(
        self,
        prompt: str,
        temperature: float = 0.7,
        max_length: int = 2048,
        **kwargs
    ) -> dict:
        """文本生成"""
        messages = [{"role": "user", "content": prompt}]
        return await self.chat_completion(
            messages=messages,
            temperature=temperature,
            max_tokens=max_length,
            **kwargs
        )

    async def fortune_analysis(
        self,
        fortune_type: str,
        user_info: dict,
    ) -> dict:
        """
        命理分析 - 使用智谱 AI 进行深度分析
        
        Args:
            fortune_type: 命理类型 (bazi, tarot, astro等)
            user_info: 用户信息
            
        Returns:
            分析结果
        """
        if not self.is_available():
            return {"error": "Zhipu AI service is not available"}

        prompt = f"""
        请进行 {fortune_type} 命理分析：
        用户信息: {json.dumps(user_info, ensure_ascii=False, indent=2)}
        
        请提供深度、专业的分析和建议。
        """
        
        return await self.text_generation(prompt)

    async def personality_insight(self, personality_data: dict) -> dict:
        """性格洞察分析"""
        prompt = f"""
        请基于以下个性数据提供深度洞察和建议：
        {json.dumps(personality_data, ensure_ascii=False, indent=2)}
        
        请分析其性格特点、潜能、改进方向等。
        """
        return await self.text_generation(prompt)


# 创建全局服务实例
zhipu_service = ZhipuAIService()
