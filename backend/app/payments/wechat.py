"""
微信支付集成
支持JSAPI、Native、H5支付
"""
import hashlib
import hmac
import time
import uuid
import json
import logging
from typing import Optional, Dict, Any
from datetime import datetime
import httpx
from app.core.config import settings

logger = logging.getLogger(__name__)


class WechatPay:
    """微信支付客户端"""

    def __init__(self):
        self.app_id = settings.WECHAT_APP_ID
        self.mch_id = settings.WECHAT_MCH_ID
        self.api_key = settings.WECHAT_PAY_KEY
        self.notify_url = settings.WECHAT_PAY_NOTIFY_URL
        self.api_base = "https://api.mch.weixin.qq.com"

        # 沙箱环境
        if settings.ENVIRONMENT == "development":
            self.api_base = "https://api.mch.weixin.qq.com/sandboxnew"

    def _generate_nonce_str(self, length: int = 32) -> str:
        """生成随机字符串"""
        return uuid.uuid4().hex[:length]

    def _generate_timestamp(self) -> int:
        """生成时间戳"""
        return int(time.time())

    def _sign(self, data: Dict[str, Any]) -> str:
        """
        生成签名
        MD5签名方式（V2 API）
        """
        # 过滤空值并排序
        filtered = {k: v for k, v in data.items() if v}
        sorted_params = sorted(filtered.items())

        # 拼接字符串
        sign_str = "&".join([f"{k}={v}" for k, v in sorted_params])
        sign_str += f"&key={self.api_key}"

        # MD5签名
        return hashlib.md5(sign_str.encode()).hexdigest().upper()

    def _verify_sign(self, data: Dict[str, Any], sign: str) -> bool:
        """验签"""
        expected_sign = self._sign(data)
        return hmac.compare_digest(expected_sign, sign)

    def create_jsapi_order(
        self,
        order_no: str,
        amount: int,
        description: str,
        openid: str,
        **kwargs
    ) -> Dict[str, Any]:
        """
        创建JSAPI订单（微信内H5支付）

        Args:
            order_no: 商户订单号
            amount: 金额（分）
            description: 商品描述
            openid: 用户OpenID

        Returns:
            支付参数（用于前端调起支付）
        """
        params = {
            "appid": self.app_id,
            "mch_id": self.mch_id,
            "nonce_str": self._generate_nonce_str(),
            "body": description[:127],  # 最多127字符
            "out_trade_no": order_no,
            "total_fee": amount,
            "spbill_create_ip": kwargs.get("client_ip", "127.0.0.1"),
            "notify_url": self.notify_url,
            "trade_type": "JSAPI",
            "openid": openid,
        }

        params["sign"] = self._sign(params)

        # 发起请求
        response = self._request("/pay/unifiedorder", params)

        if response.get("return_code") != "SUCCESS":
            raise Exception(f"微信支付下单失败: {response.get('return_msg')}")

        if response.get("result_code") != "SUCCESS":
            raise Exception(f"微信支付下单失败: {response.get('err_code_des')}")

        # 生成前端支付参数
        prepay_id = response["prepay_id"]
        timestamp = self._generate_timestamp()
        nonce_str = self._generate_nonce_str()

        jsapi_params = {
            "appId": self.app_id,
            "timeStamp": str(timestamp),
            "nonceStr": nonce_str,
            "package": f"prepay_id={prepay_id}",
            "signType": "MD5",
        }

        # 计算paySign
        jsapi_params["paySign"] = self._sign(jsapi_params)

        return {
            "prepay_id": prepay_id,
            "jsapi_params": jsapi_params,
        }

    def create_h5_order(
        self,
        order_no: str,
        amount: int,
        description: str,
        client_ip: str,
        **kwargs
    ) -> Dict[str, Any]:
        """
        创建H5订单（外部浏览器支付）

        Args:
            order_no: 商户订单号
            amount: 金额（分）
            description: 商品描述
            client_ip: 客户端IP

        Returns:
            跳转URL
        """
        params = {
            "appid": self.app_id,
            "mch_id": self.mch_id,
            "nonce_str": self._generate_nonce_str(),
            "body": description[:127],
            "out_trade_no": order_no,
            "total_fee": amount,
            "spbill_create_ip": client_ip,
            "notify_url": self.notify_url,
            "trade_type": "MWEB",
        }

        # 场景信息（H5必填）
        params["scene_info"] = json.dumps({
            "type": "Wap",
            "wap_url": kwargs.get("wap_url", settings.SITE_URL),
            "wap_name": kwargs.get("wap_name", "星语H5"),
        })

        params["sign"] = self._sign(params)

        response = self._request("/pay/unifiedorder", params)

        if response.get("return_code") != "SUCCESS":
            raise Exception(f"微信支付下单失败: {response.get('return_msg')}")

        if response.get("result_code") != "SUCCESS":
            raise Exception(f"微信支付下单失败: {response.get('err_code_des')}")

        return {
            "mweb_url": response["mweb_url"],
            "prepay_id": response["prepay_id"],
        }

    def query_order(self, order_no: str) -> Dict[str, Any]:
        """
        查询订单状态

        Args:
            order_no: 商户订单号

        Returns:
            订单状态信息
        """
        params = {
            "appid": self.app_id,
            "mch_id": self.mch_id,
            "out_trade_no": order_no,
            "nonce_str": self._generate_nonce_str(),
        }

        params["sign"] = self._sign(params)

        response = self._request("/pay/orderquery", params)

        if response.get("return_code") != "SUCCESS":
            raise Exception(f"查询订单失败: {response.get('return_msg')}")

        return {
            "trade_state": response.get("trade_state"),
            "trade_state_desc": response.get("trade_state_desc"),
            "transaction_id": response.get("transaction_id"),
            "total_fee": int(response.get("total_fee", 0)),
            "time_end": response.get("time_end"),
        }

    def close_order(self, order_no: str) -> bool:
        """
        关闭订单

        Args:
            order_no: 商户订单号

        Returns:
            是否成功
        """
        params = {
            "appid": self.app_id,
            "mch_id": self.mch_id,
            "out_trade_no": order_no,
            "nonce_str": self._generate_nonce_str(),
        }

        params["sign"] = self._sign(params)

        response = self._request("/pay/closeorder", params)

        return response.get("return_code") == "SUCCESS" and response.get("result_code") == "SUCCESS"

    def refund(
        self,
        order_no: str,
        refund_no: str,
        total_fee: int,
        refund_fee: int,
        refund_reason: str = "用户申请退款"
    ) -> Dict[str, Any]:
        """
        申请退款

        Args:
            order_no: 原订单号
            refund_no: 退款单号
            total_fee: 原订单金额（分）
            refund_fee: 退款金额（分）
            refund_reason: 退款原因

        Returns:
            退款结果
        """
        params = {
            "appid": self.app_id,
            "mch_id": self.mch_id,
            "nonce_str": self._generate_nonce_str(),
            "out_trade_no": order_no,
            "out_refund_no": refund_no,
            "total_fee": total_fee,
            "refund_fee": refund_fee,
            "refund_desc": refund_reason,
            "notify_url": settings.WECHAT_REFUND_NOTIFY_URL,
        }

        params["sign"] = self._sign(params)

        # 退款需要双向证书（此处简化处理）
        response = self._request("/secapi/pay/refund", params, need_cert=True)

        if response.get("return_code") != "SUCCESS":
            raise Exception(f"退款失败: {response.get('return_msg')}")

        return {
            "refund_id": response.get("refund_id"),
            "refund_fee": int(response.get("refund_fee", 0)),
        }

    def parse_callback(self, xml_data: str) -> Dict[str, Any]:
        """
        解析支付回调通知

        Args:
            xml_data: 微信回调的XML数据

        Returns:
            解析后的数据
        """
        import xml.etree.ElementTree as ET

        # 禁用外部实体引用，防止XXE攻击
        parser = ET.XMLParser(
            resolve_entities=False,
            no_network=True
        )
        root = ET.fromstring(xml_data, parser=parser)
        data = {child.tag: child.text for child in root}

        # 验证签名
        sign = data.pop("sign", None)
        if not self._verify_sign(data, sign):
            raise Exception("签名验证失败")

        return data

    def _request(self, endpoint: str, params: Dict[str, Any], need_cert: bool = False) -> Dict[str, Any]:
        """
        发起HTTP请求

        Args:
            endpoint: API端点
            params: 请求参数
            need_cert: 是否需要证书

        Returns:
            响应数据
        """
        # 构建XML
        xml_parts = ["<xml>"]
        for k, v in params.items():
            if isinstance(v, str):
                xml_parts.append(f"<{k}><![CDATA[{v}]]></{k}>")
            else:
                xml_parts.append(f"<{k}>{v}</{k}>")
        xml_parts.append("</xml>")
        xml_data = "".join(xml_parts)

        url = f"{self.api_base}{endpoint}"

        # 发送请求
        with httpx.Client(timeout=30) as client:
            if need_cert:
                # 使用证书进行请求（退款等敏感操作需要证书）
                if settings.WECHAT_CERT_PATH and settings.WECHAT_KEY_PATH:
                    cert = (settings.WECHAT_CERT_PATH, settings.WECHAT_KEY_PATH)
                    response = client.post(url, data=xml_data, cert=cert)
                else:
                    # 没有配置证书
                    response = client.post(url, data=xml_data)
                    logger.warning("微信支付证书未配置，退款功能可能无法使用")
            else:
                response = client.post(url, data=xml_data)

        # 解析响应XML
        import xml.etree.ElementTree as ET
        root = ET.fromstring(response.text)
        return {child.tag: child.text for child in root}


# 单例
wechat_pay = WechatPay()
