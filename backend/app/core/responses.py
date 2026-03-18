"""统一响应格式模块"""
from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    """统一API响应格式"""

    success: bool = True
    message: str = "操作成功"
    data: Optional[T] = None

    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "操作成功",
                "data": None
            }
        }


class PaginatedResponse(BaseModel, Generic[T]):
    """分页响应格式"""

    success: bool = True
    message: str = "操作成功"
    data: list[T] = []
    total: int = 0
    page: int = 1
    page_size: int = 10

    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "操作成功",
                "data": [],
                "total": 0,
                "page": 1,
                "page_size": 10
            }
        }


def success_response(data: Any = None, message: str = "操作成功") -> dict:
    """成功响应"""
    return {
        "success": True,
        "message": message,
        "data": data
    }


def error_response(message: str = "操作失败", data: Any = None) -> dict:
    """错误响应"""
    return {
        "success": False,
        "message": message,
        "data": data
    }
