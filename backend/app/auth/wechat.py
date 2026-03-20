"""
微信OAuth2登录集成
支持网页授权和扫码登录
"""
import hashlib
import time
import uuid
from typing import Optional, Dict, Any
from urllib.parse import urlencode, quote_plus
import httpx
from app.core.config import settings


class WechatOAuth:
    """微信OAuth2客户端"""

    def __init__(self):
        self.app_id = settings.WECHAT_APP_ID
        self.app_secret = settings.WECHAT_APP_SECRET
        self.api_base = "https://api.weixin.qq.com"

    def get_authorize_url(
        self,
        redirect_uri: str,
        scope: str = "snsapi_userinfo",
        state: str = "",
    ) -> str:
        """
        获取授权URL（网页授权）

        Args:
            redirect_uri: 回调地址
            scope: 授权范围
                - snsapi_base: 静默授权，只能获取openid
                - snsapi_userinfo: 需用户确认，可获取用户信息
            state: 自定义状态参数

        Returns:
            授权URL
        """
        params = {
            "appid": self.app_id,
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": scope,
            "state": state or self._generate_state(),
        }

        return f"https://open.weixin.qq.com/connect/oauth2/authorize?{urlencode(params)}#wechat_redirect"

    def get_qrconnect_url(
        self,
        redirect_uri: str,
        state: str = "",
    ) -> str:
        """
        获取扫码登录URL（开放平台）

        Args:
            redirect_uri: 回调地址
            state: 自定义状态参数

        Returns:
            扫码登录URL
        """
        params = {
            "appid": self.app_id,
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": "snsapi_login",
            "state": state or self._generate_state(),
        }

        return f"https://open.weixin.qq.com/connect/qrconnect?{urlencode(params)}"

    def get_access_token(self, code: str) -> Dict[str, Any]:
        """
        通过code获取access_token

        Args:
            code: 授权码

        Returns:
            包含access_token的字典
        """
        url = f"{self.api_base}/sns/oauth2/access_token"
        params = {
            "appid": self.app_id,
            "secret": self.app_secret,
            "code": code,
            "grant_type": "authorization_code",
        }

        with httpx.Client(timeout=10) as client:
            response = client.get(url, params=params)
            data = response.json()

        if "errcode" in data:
            raise Exception(f"获取access_token失败: {data.get('errmsg')}")

        return {
            "access_token": data.get("access_token"),
            "expires_in": data.get("expires_in"),
            "refresh_token": data.get("refresh_token"),
            "openid": data.get("openid"),
            "scope": data.get("scope"),
            "unionid": data.get("unionid"),
        }

    def refresh_access_token(self, refresh_token: str) -> Dict[str, Any]:
        """
        刷新access_token

        Args:
            refresh_token: 刷新令牌

        Returns:
            新的access_token信息
        """
        url = f"{self.api_base}/sns/oauth2/refresh_token"
        params = {
            "appid": self.app_id,
            "grant_type": "refresh_token",
            "refresh_token": refresh_token,
        }

        with httpx.Client(timeout=10) as client:
            response = client.get(url, params=params)
            data = response.json()

        if "errcode" in data:
            raise Exception(f"刷新access_token失败: {data.get('errmsg')}")

        return {
            "access_token": data.get("access_token"),
            "expires_in": data.get("expires_in"),
            "refresh_token": data.get("refresh_token"),
            "openid": data.get("openid"),
            "scope": data.get("scope"),
        }

    def get_userinfo(self, access_token: str, openid: str) -> Dict[str, Any]:
        """
        获取用户信息

        Args:
            access_token: 访问令牌
            openid: 用户OpenID

        Returns:
            用户信息字典
        """
        url = f"{self.api_base}/sns/userinfo"
        params = {
            "access_token": access_token,
            "openid": openid,
            "lang": "zh_CN",
        }

        with httpx.Client(timeout=10) as client:
            response = client.get(url, params=params)
            data = response.json()

        if "errcode" in data:
            raise Exception(f"获取用户信息失败: {data.get('errmsg')}")

        return {
            "openid": data.get("openid"),
            "nickname": data.get("nickname"),
            "sex": data.get("sex"),  # 1男 2女 0未知
            "province": data.get("province"),
            "city": data.get("city"),
            "country": data.get("country"),
            "headimgurl": data.get("headimgurl"),
            "privilege": data.get("privilege", []),
            "unionid": data.get("unionid"),
        }

    def check_access_token(self, access_token: str, openid: str) -> bool:
        """
        检验access_token是否有效

        Args:
            access_token: 访问令牌
            openid: 用户OpenID

        Returns:
            是否有效
        """
        url = f"{self.api_base}/sns/auth"
        params = {
            "access_token": access_token,
            "openid": openid,
        }

        with httpx.Client(timeout=10) as client:
            response = client.get(url, params=params)
            data = response.json()

        return data.get("errcode") == 0

    def _generate_state(self) -> str:
        """生成state参数"""
        return uuid.uuid4().hex[:16]


class WechatMP:
    """微信公众号/小程序API（用于获取小程序session）"""

    def __init__(self):
        self.app_id = settings.WECHAT_MINI_APP_ID
        self.app_secret = settings.WECHAT_MINI_APP_SECRET
        self.api_base = "https://api.weixin.qq.com"

    def code_to_session(self, code: str) -> Dict[str, Any]:
        """
        小程序登录：code换取session

        Args:
            code: 小程序登录code

        Returns:
            session信息
        """
        url = f"{self.api_base}/sns/jscode2session"
        params = {
            "appid": self.app_id,
            "secret": self.app_secret,
            "js_code": code,
            "grant_type": "authorization_code",
        }

        with httpx.Client(timeout=10) as client:
            response = client.get(url, params=params)
            data = response.json()

        if "errcode" in data and data["errcode"] != 0:
            raise Exception(f"小程序登录失败: {data.get('errmsg')}")

        return {
            "openid": data.get("openid"),
            "session_key": data.get("session_key"),
            "unionid": data.get("unionid"),
        }

    def get_access_token(self) -> str:
        """
        获取小程序全局access_token

        Returns:
            access_token
        """
        url = f"{self.api_base}/cgi-bin/token"
        params = {
            "grant_type": "client_credential",
            "appid": self.app_id,
            "secret": self.app_secret,
        }

        with httpx.Client(timeout=10) as client:
            response = client.get(url, params=params)
            data = response.json()

        if "errcode" in data:
            raise Exception(f"获取access_token失败: {data.get('errmsg')}")

        return data.get("access_token")

    def get_phone_number(self, code: str) -> str:
        """
        获取小程序用户手机号

        Args:
            code: 手机号code

        Returns:
            手机号
        """
        access_token = self.get_access_token()
        url = f"{self.api_base}/wxa/business/getuserphonenumber"
        params = {"access_token": access_token}

        with httpx.Client(timeout=10) as client:
            response = client.post(url, params=params, json={"code": code})
            data = response.json()

        if data.get("errcode") != 0:
            raise Exception(f"获取手机号失败: {data.get('errmsg')}")

        phone_info = data.get("phone_info", {})
        return phone_info.get("phoneNumber", "")


# 单例
wechat_oauth = WechatOAuth()
wechat_mp = WechatMP()
