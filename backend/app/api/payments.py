"""
支付相关API
"""
import logging

from fastapi import APIRouter, Depends, HTTPException, Request, BackgroundTasks
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from enum import Enum

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.config import settings
from app.models.user import User
from app.models.order import Order, OrderStatus, PaymentMethod, ProductType
from app.services.payment_service import PaymentService
from app.core.responses import success_response, error_response

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/payments", tags=["支付"])
security = HTTPBearer()


class CreateOrderRequest(BaseModel):
    """创建订单请求"""
    product_type: str  # vip_monthly, vip_quarterly, vip_yearly, points_100, points_500, points_1000
    payment_method: str  # wechat, alipay
    openid: Optional[str] = None  # 微信JSAPI支付需要


class OrderResponse(BaseModel):
    """订单响应"""
    order_no: str
    product_name: str
    actual_amount: int
    status: str
    payment_method: str
    pay_params: Optional[dict] = None
    pay_url: Optional[str] = None
    created_at: str


@router.get("/products")
async def get_products():
    """获取商品列表"""
    products = [
        {
            "type": "vip_monthly",
            "name": "VIP月卡",
            "description": f"{settings.VIP_MONTHLY_DAYS}天会员特权",
            "price": settings.VIP_MONTHLY_PRICE,
            "price_display": f"¥{settings.VIP_MONTHLY_PRICE:.2f}",
            "original_price": settings.VIP_MONTHLY_ORIGINAL,
            "discount": "首月特惠",
        },
        {
            "type": "vip_quarterly",
            "name": "VIP季卡",
            "description": f"{settings.VIP_QUARTERLY_DAYS}天会员特权",
            "price": settings.VIP_QUARTERLY_PRICE,
            "price_display": f"¥{settings.VIP_QUARTERLY_PRICE:.2f}",
            "original_price": settings.VIP_QUARTERLY_ORIGINAL,
            "discount": f"省¥{settings.VIP_QUARTERLY_ORIGINAL - settings.VIP_QUARTERLY_PRICE:.0f}",
        },
        {
            "type": "vip_yearly",
            "name": "VIP年卡",
            "description": f"{settings.VIP_YEARLY_DAYS}天会员特权",
            "price": settings.VIP_YEARLY_PRICE,
            "price_display": f"¥{settings.VIP_YEARLY_PRICE:.2f}",
            "original_price": settings.VIP_YEARLY_ORIGINAL,
            "discount": "最划算",
        },
        {
            "type": "points_100",
            "name": "100积分",
            "description": "100积分充值",
            "price": settings.POINTS_100_PRICE,
            "price_display": f"¥{settings.POINTS_100_PRICE:.2f}",
        },
        {
            "type": "points_500",
            "name": "500积分",
            "description": "500积分充值",
            "price": settings.POINTS_500_PRICE,
            "price_display": f"¥{settings.POINTS_500_PRICE:.2f}",
        },
        {
            "type": "points_1000",
            "name": "1000积分",
            "description": "1000积分充值",
            "price": settings.POINTS_1000_PRICE,
            "price_display": f"¥{settings.POINTS_1000_PRICE:.2f}",
        },
    ]

    return success_response(data=products)


@router.post("/create")
async def create_order(
    request: CreateOrderRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    http_request: Request = None,
):
    """创建支付订单"""
    try:
        # 转换枚举
        product_type = ProductType(request.product_type)
        payment_method = PaymentMethod(request.payment_method)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"参数错误: {e}")

    service = PaymentService(db)

    # 创建订单
    order = service.create_order(
        user_id=current_user.id,
        product_type=product_type,
        payment_method=payment_method,
    )

    # 获取支付参数
    client_ip = http_request.client.host if http_request else "127.0.0.1"

    try:
        pay_result = service.get_pay_params(
            order=order,
            user=current_user,
            client_ip=client_ip,
            openid=request.openid,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail="获取支付参数失败，请稍后重试")

    # 构建响应
    response = {
        "order_no": order.order_no,
        "product_name": order.product_name,
        "actual_amount": order.actual_amount,
        "status": order.status.value,
        "payment_method": order.payment_method.value,
        "created_at": order.created_at.isoformat(),
    }

    if payment_method == PaymentMethod.WECHAT:
        if "jsapi_params" in pay_result:
            response["pay_params"] = pay_result["jsapi_params"]
        if "mweb_url" in pay_result:
            response["pay_url"] = pay_result["mweb_url"]

    elif payment_method == PaymentMethod.ALIPAY:
        response["pay_url"] = pay_result.get("pay_url")

    return success_response(data=response)


@router.get("/query/{order_no}")
async def query_order(
    order_no: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """查询订单状态"""
    # 先验证订单存在与归属，再执行查单/发货逻辑
    order = db.query(Order).filter(Order.order_no == order_no).first()
    if not order:
        raise HTTPException(status_code=404, detail=f"订单不存在: {order_no}")
    if order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="无权查看此订单")

    service = PaymentService(db)

    try:
        result = service.query_order_status(order_no)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return success_response(data=result)


@router.post("/cancel/{order_no}")
async def cancel_order(
    order_no: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """取消订单"""
    service = PaymentService(db)

    # 验证订单所属
    order = db.query(Order).filter(Order.order_no == order_no).first()
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")
    if order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="无权操作此订单")

    try:
        service.cancel_order(order_no)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return success_response(message="订单已取消")


@router.get("/my-orders")
async def get_my_orders(
    status: Optional[str] = None,
    page: int = 1,
    page_size: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取我的订单列表"""
    query = db.query(Order).filter(Order.user_id == current_user.id)

    if status:
        try:
            status_enum = OrderStatus(status)
            query = query.filter(Order.status == status_enum)
        except ValueError:
            pass

    total = query.count()
    orders = query.order_by(Order.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()

    items = [
        {
            "order_no": o.order_no,
            "product_name": o.product_name,
            "actual_amount": o.actual_amount,
            "status": o.status.value,
            "payment_method": o.payment_method.value,
            "created_at": o.created_at.isoformat() if o.created_at else None,
            "paid_at": o.paid_at.isoformat() if o.paid_at else None,
        }
        for o in orders
    ]

    return success_response(data={
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    })


@router.post("/callback/wechat")
async def wechat_callback(
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    """微信支付回调"""
    xml_data = await request.body()

    try:
        service = PaymentService(db)
        order = service.handle_payment_callback(
            payment_method=PaymentMethod.WECHAT,
            callback_data={"xml": xml_data.decode()},
        )

        # 返回成功响应给微信
        return """<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>"""

    except Exception as e:
        logger.exception("微信支付回调处理失败: %s", e)
        return """<xml><return_code><![CDATA[FAIL]]></return_code><return_msg><![CDATA[处理失败]]></return_msg></xml>"""


@router.post("/callback/alipay")
async def alipay_callback(
    request: Request,
    db: Session = Depends(get_db),
):
    """支付宝回调"""
    form_data = await request.form()
    callback_data = dict(form_data)

    try:
        service = PaymentService(db)
        order = service.handle_payment_callback(
            payment_method=PaymentMethod.ALIPAY,
            callback_data=callback_data,
        )

        return "success"

    except Exception as e:
        logger.exception("支付宝回调处理失败: %s", e)
        return "fail"
