"""
VIP会员服务
"""
from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.order import ProductType
from app.core.config import settings
from app.core.cache import cache_manager


class VIPService:
    """VIP会员服务"""

    # VIP等级配置
    VIP_LEVELS = {
        0: {"name": "普通用户", "discount": 1.0, "daily_free": 1},
        1: {"name": "月卡会员", "discount": 0.9, "daily_free": 3},
        2: {"name": "季卡会员", "discount": 0.8, "daily_free": 5},
        3: {"name": "年卡会员", "discount": 0.7, "daily_free": 10},
    }

    # VIP权益配置
    VIP_BENEFITS = {
        0: [
            "每日1次免费测算",
            "基础功能使用",
        ],
        1: [
            "每日3次免费测算",
            "基础功能使用",
            "历史记录保留7天",
            "专属客服",
        ],
        2: [
            "每日5次免费测算",
            "基础功能使用",
            "高级功能解锁",
            "历史记录永久保留",
            "专属客服",
            "每月1次专家解读",
        ],
        3: [
            "每日10次免费测算",
            "全部功能解锁",
            "高级功能解锁",
            "历史记录永久保留",
            "VIP专属客服",
            "每月3次专家解读",
            "优先体验新功能",
        ],
    }

    # VIP价格配置 — 引用config统一配置
    VIP_PRICES = {
        ProductType.VIP_MONTHLY: {
            "name": "VIP月卡",
            "price": settings.VIP_MONTHLY_PRICE,
            "days": settings.VIP_MONTHLY_DAYS,
            "level": 1,
            "original_price": settings.VIP_MONTHLY_ORIGINAL,
        },
        ProductType.VIP_QUARTERLY: {
            "name": "VIP季卡",
            "price": settings.VIP_QUARTERLY_PRICE,
            "days": settings.VIP_QUARTERLY_DAYS,
            "level": 2,
            "original_price": settings.VIP_QUARTERLY_ORIGINAL,
        },
        ProductType.VIP_YEARLY: {
            "name": "VIP年卡",
            "price": settings.VIP_YEARLY_PRICE,
            "days": settings.VIP_YEARLY_DAYS,
            "level": 3,
            "original_price": settings.VIP_YEARLY_ORIGINAL,
        },
    }

    def __init__(self, db: Session):
        self.db = db

    def get_user_vip_info(self, user: User) -> Dict[str, Any]:
        """
        获取用户VIP信息

        Args:
            user: 用户对象

        Returns:
            VIP信息
        """
        # 尝试从缓存获取（5分钟有效期）
        cache_key = f"vip_info:{user.id}"
        cached = cache_manager.get(cache_key)
        if cached:
            return cached

        is_vip = self._is_vip_valid(user)
        vip_level = user.vip_level if is_vip else 0
        level_info = self.VIP_LEVELS.get(vip_level, self.VIP_LEVELS[0])

        result = {
            "is_vip": is_vip,
            "vip_level": vip_level,
            "vip_name": level_info["name"],
            "vip_expires_at": user.vip_expires_at.isoformat() if user.vip_expires_at else None,
            "days_remaining": self._get_days_remaining(user),
            "benefits": self.VIP_BENEFITS.get(vip_level, self.VIP_BENEFITS[0]),
            "discount": level_info["discount"],
            "daily_free": level_info["daily_free"],
        }

        # 缓存结果
        cache_manager.set(cache_key, result, ttl=300)
        return result

    def get_vip_products(self) -> List[Dict[str, Any]]:
        """
        获取VIP产品列表

        Returns:
            产品列表
        """
        products = []

        for product_type, info in self.VIP_PRICES.items():
            products.append({
                "type": product_type.value,
                "name": info["name"],
                "price": info["price"],
                "original_price": info["original_price"],
                "days": info["days"],
                "level": info["level"],
                "discount": round((1 - info["price"] / info["original_price"]) * 100),
                "daily_free": self.VIP_LEVELS[info["level"]]["daily_free"],
            })

        return products

    def activate_vip(
        self,
        user_id: int,
        product_type: ProductType,
    ) -> Dict[str, Any]:
        """
        激活VIP

        Args:
            user_id: 用户ID
            product_type: 产品类型

        Returns:
            激活结果
        """
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise ValueError("用户不存在")

        if product_type not in self.VIP_PRICES:
            raise ValueError("无效的产品类型")

        info = self.VIP_PRICES[product_type]
        days = info["days"]
        level = info["level"]

        # 计算过期时间
        now = datetime.now(timezone.utc)
        if user.vip_expires_at and user.vip_expires_at > now:
            # 续费
            user.vip_expires_at += timedelta(days=days)
        else:
            # 新购买
            user.vip_expires_at = now + timedelta(days=days)

        # 更新等级（取最高）
        user.vip_level = max(user.vip_level, level)

        # 不在此处 commit：由调用方（订单发货事务）统一提交，
        # 避免"订单状态"与"VIP 开通"分两次落库造成状态机不闭环

        return {
            "success": True,
            "vip_level": user.vip_level,
            "vip_expires_at": user.vip_expires_at.isoformat(),
            "days_added": days,
        }

    def check_vip_feature(
        self,
        user: User,
        feature_name: str,
    ) -> Dict[str, Any]:
        """
        检查VIP功能权限

        Args:
            user: 用户对象
            feature_name: 功能名称

        Returns:
            权限信息
        """
        is_vip = self._is_vip_valid(user)
        vip_level = user.vip_level if is_vip else 0

        # 功能等级要求映射
        feature_levels = {
            "basic_fortune": 0,
            "advanced_fortune": 1,
            "expert_interpretation": 2,
            "unlimited_history": 2,
            "priority_support": 1,
            "beta_features": 3,
        }

        required_level = feature_levels.get(feature_name, 0)
        has_access = vip_level >= required_level

        return {
            "has_access": has_access,
            "vip_level": vip_level,
            "required_level": required_level,
            "feature_name": feature_name,
        }

    def get_daily_free_count(self, user: User) -> int:
        """
        获取每日免费次数

        Args:
            user: 用户对象

        Returns:
            免费次数
        """
        is_vip = self._is_vip_valid(user)
        vip_level = user.vip_level if is_vip else 0
        level_info = self.VIP_LEVELS.get(vip_level, self.VIP_LEVELS[0])
        return level_info["daily_free"]

    def get_discount(self, user: User) -> float:
        """
        获取折扣

        Args:
            user: 用户对象

        Returns:
            折扣率
        """
        is_vip = self._is_vip_valid(user)
        vip_level = user.vip_level if is_vip else 0
        level_info = self.VIP_LEVELS.get(vip_level, self.VIP_LEVELS[0])
        return level_info["discount"]

    def expire_check(self, user_id: int) -> bool:
        """
        检查并处理过期

        Args:
            user_id: 用户ID

        Returns:
            是否已过期
        """
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            return False

        if not user.vip_expires_at:
            return False

        if user.vip_expires_at < datetime.now(timezone.utc):
            # VIP已过期
            user.vip_level = 0
            self.db.commit()
            return True

        return False

    def _is_vip_valid(self, user: User) -> bool:
        """检查VIP是否有效"""
        if user.vip_level == 0:
            return False

        if not user.vip_expires_at:
            return False

        return user.vip_expires_at > datetime.now(timezone.utc)

    def _get_days_remaining(self, user: User) -> Optional[int]:
        """获取剩余天数"""
        if not user.vip_expires_at:
            return None

        delta = user.vip_expires_at - datetime.now(timezone.utc)
        if delta.total_seconds() <= 0:
            return 0

        return delta.days
