"""
每周运势测试API
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
import random
from datetime import datetime
from app.utils.weekly import (
    calculate_weekly_fortune,
    generate_interactive_test,
    calculate_test_result
)

router = APIRouter()


class WeeklyFortuneRequest(BaseModel):
    """周运测算请求"""
    birthday: str
    hour: int
    gender: str
    target_date: Optional[str] = None  # YYYY-MM-DD，默认本周


class WeeklyTestRequest(BaseModel):
    """心理测试请求"""
    birthday: str
    hour: int
    gender: str


class TestSubmitRequest(BaseModel):
    """提交测试答案"""
    test_id: str
    answers: List[int]


@router.post("/fortune")
def get_weekly_fortune(data: WeeklyFortuneRequest):
    """
    获取每周运势

    基于八字命理计算本周综合运势，包括：
    - 事业运势
    - 财运
    - 爱情运势
    - 健康运势
    - 幸运指南
    - 关键日期
    """
    try:
        result = calculate_weekly_fortune(
            data.birthday,
            data.hour,
            data.gender,
            data.target_date
        )
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/test/start")
def start_weekly_test(data: WeeklyTestRequest):
    """
    开始每周运势测试

    返回一组心理测试题，用于分析本周运势倾向
    """
    try:
        # 先计算基于八字的周运作为参考
        fortune_data = calculate_weekly_fortune(
            data.birthday,
            data.hour,
            data.gender
        )

        # 生成测试题
        test_data = generate_interactive_test()

        return {
            "success": True,
            "data": {
                "test_info": test_data,
                "bazi_fortune": fortune_data  # 作为参考
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/test/submit")
def submit_test_answers(data: TestSubmitRequest):
    """
    提交测试答案，获取分析结果

    结合心理测试答案和八字运势，生成完整的周运报告
    """
    try:
        # 计算测试结果
        test_result = calculate_test_result(data.answers, data.test_id)

        return {
            "success": True,
            "data": {
                "test_result": test_result,
                "fortune_level": test_result["fortune_level"],
                "personality_analysis": test_result["personality"]
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/test/sample")
def get_sample_test():
    """
    获取示例测试（用于预览）

    返回一个固定的测试题，不需要登录
    """
    import random
    random.seed(42)  # 固定种子
    test_data = generate_interactive_test()

    return {
        "success": True,
        "data": test_data
    }


@router.get("/fortune/current")
def get_current_week_fortune(
    birthday: str,
    hour: int,
    gender: str
):
    """
    快速获取本周运势（GET方法，便于分享链接）

    参数:
    - birthday: 出生日期 YYYY-MM-DD
    - hour: 出生时辰 (0-11)
    - gender: 性别 (男/女)
    """
    try:
        result = calculate_weekly_fortune(
            birthday,
            hour,
            gender,
            None  # 使用本周
        )
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
