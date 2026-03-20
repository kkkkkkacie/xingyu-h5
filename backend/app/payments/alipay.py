"""
支付宝支付集成
支持手机网站支付
"""
import hashlib
import time
import uuid
from typing import Optional, Dict, Any
from urllib.parse import quote_plus, urlencode
import httpx
from app.core.config import settings


class Alipay:
    """支付宝支付客户端"""

    def __init__(self):
        self.app_id = settings.ALIPAY_APP_ID
        self.private_key = settings.ALIPAY_PRIVATE_KEY
        self.alipay_public_key = settings.ALIPAY_PUBLIC_KEY
        self.notify_url = settings.ALIPAY_NOTIFY_URL
        self.return_url = settings.ALIPAY_RETURN_URL
        self.api_base = "https://openapi.alipay.com/gateway.do"

        # 沙箱环境
        if settings.ENVIRONMENT == "development":
            self.api_base = "https://openapi.alipaydev.com/gateway.do"

    def _generate_nonce_str(self, length: int = 32) -> str:
        """生成随机字符串"""
        return uuid.uuid4().hex[:length]

    def _sign(self, data: Dict[str, Any]) -> str:
        """
        RSA2签名
        """
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import padding
        from cryptography.hazmat.backends import default_backend
        import base64

        # 排序并拼接
        sorted_params = sorted(data.items())
        sign_str = "&".join([f"{k}={v}" for k, v in sorted_params if v])

        # 加载私钥
        private_key = serialization.load_pem_private_key(
            self.private_key.encode(),
            password=None,
            backend=default_backend()
        )

        # 签名
        signature = private_key.sign(
            sign_str.encode(),
            padding.PKCS1v15(),
            hashes.SHA256()
        )

        return base64.b64encode(signature).decode()

    def _verify_sign(self, data: Dict[str, Any], sign: str) -> bool:
        """
        RSA2验签
        """
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import padding
        from cryptography.hazmat.backends import default_backend
        import base64

        # 移除sign和sign_type
        data_copy = {k: v for k, v in data.items() if k not in ("sign", "sign_type")}
        sorted_params = sorted(data_copy.items())
        sign_str = "&".join([f"{k}={v}" for k, v in sorted_params if v])

        # 加载公钥
        public_key = serialization.load_pem_public_key(
            self.alipay_public_key.encode(),
            backend=default_backend()
        )

        try:
            public_key.verify(
                base64.b64decode(sign),
                sign_str.encode(),
                padding.PKCS1v15(),
                hashes.SHA256()
            )
            return True
        except Exception:
            return False

    def create_wap_order(
        self,
        order_no: str,
        amount: float,
        subject: str,
        body: str = "",
        **kwargs
    ) -> Dict[str, Any]:
        """
        创建手机网站支付订单

        Args:
            order_no: 商户订单号
            amount: 金额（元）
            subject: 订单标题
            body: 订单描述

        Returns:
            支付跳转URL
        """
        biz_content = {
            "out_trade_no": order_no,
            "total_amount": str(amount),
            "subject": subject[:128],
            "product_code": "QUICK_WAP_WAY",
        }

        if body:
            biz_content["body"] = body[:512]

        params = {
            "app_id": self.app_id,
            "method": "alipay.trade.wap.pay",
            "format": "JSON",
            "charset": "utf-8",
            "sign_type": "RSA2",
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "version": "1.0",
            "notify_url": self.notify_url,
            "return_url": self.return_url,
            "biz_content": biz_content,
        }

        # 签名
        params["sign"] = self._sign(params)

        # 构建URL
        query_string = urlencode(params, doseq=True)
        pay_url = f"{self.api_base}?{query_string}"

        return {
            "pay_url": pay_url,
            "order_no": order_no,
        }

    def query_order(self, order_no: str) -> Dict[str, Any]:
        """
        查询订单状态

        Args:
            order_no: 商户订单号

        Returns:
            订单状态信息
        """
        biz_content = {
            "out_trade_no": order_no,
        }

        params = {
            "app_id": self.app_id,
            "method": "alipay.trade.query",
            "format": "JSON",
            "charset": "utf-8",
            "sign_type": "RSA2",
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "version": "1.0",
            "biz_content": json.dumps(biz_content),
        }

        params["sign"] = self._sign(params)

        # 发送请求
        response = self._request(params)

        query_response = response.get("alipay_trade_query_response", {})

        if query_response.get("code") != "10000":
            raise Exception(f"查询订单失败: {query_response.get('sub_msg')}")

        return {
            "trade_status": query_response.get("trade_status"),
            "total_amount": float(query_response.get("total_amount", 0)),
            "trade_no": query_response.get("trade_no"),
            "buyer_logon_id": query_response.get("buyer_logon_id"),
        }

    def close_order(self, order_no: str) -> bool:
        """
        关闭订单

        Args:
            order_no: 商户订单号

        Returns:
            是否成功
        """
        biz_content = {
            "out_trade_no": order_no,
        }

        params = {
            "app_id": self.app_id,
            "method": "alipay.trade.close",
            "format": "JSON",
            "charset": "utf-8",
            "sign_type": "RSA2",
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "version": "1.0",
            "biz_content": json.dumps(biz_content),
        }

        params["sign"] = self._sign(params)

        response = self._request(params)

        close_response = response.get("alipay_trade_close_response", {})

        return close_response.get("code") == "10000"

    def refund(
        self,
        order_no: str,
        refund_amount: float,
        refund_reason: str = "用户申请退款",
        **kwargs
    ) -> Dict[str, Any]:
        """
        申请退款

        Args:
            order_no: 原订单号
            refund_amount: 退款金额（元）
            refund_reason: 退款原因

        Returns:
            退款结果
        """
        biz_content = {
            "out_trade_no": order_no,
            "refund_amount": str(refund_amount),
            "refund_reason": refund_reason,
            "out_request_no": kwargs.get("refund_no", f"{order_no}_refund"),
        }

        params = {
            "app_id": self.app_id,
            "method": "alipay.trade.refund",
            "format": "JSON",
            "charset": "utf-8",
            "sign_type": "RSA2",
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "version": "1.0",
            "biz_content": json.dumps(biz_content),
        }

        params["sign"] = self._sign(params)

        response = self._request(params)

        refund_response = response.get("alipay_trade_refund_response", {})

        if refund_response.get("code") != "10000":
            raise Exception(f"退款失败: {refund_response.get('sub_msg')}")

        return {
            "trade_no": refund_response.get("trade_no"),
            "refund_fee": float(refund_response.get("refund_fee", 0)),
            "gmt_refund_pay": refund_response.get("gmt_refund_pay"),
        }

    def parse_callback(self, form_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        解析支付回调通知

        Args:
            form_data: 支付宝回调的表单数据

        Returns:
            解析后的数据
        """
        sign = form_data.pop("sign", None)
        sign_type = form_data.pop("sign_type", None)

        if not self._verify_sign(form_data, sign):
            raise Exception("签名验证失败")

        return form_data

    def _request(self, params: Dict[str, Any]) -> Dict[str, Any]:
        """
        发起HTTP请求

        Args:
            params: 请求参数

        Returns:
            响应数据
        """
        import json

        query_string = urlencode(params, doseq=True)
        url = f"{self.api_base}?{query_string}"

        with httpx.Client(timeout=30) as client:
            response = client.get(url)

        return response.json()


# 单例
alipay = Alipay()

# 需要导入json
import json
