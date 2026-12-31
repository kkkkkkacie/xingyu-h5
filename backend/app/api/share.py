"""
运势分享卡片生成器
使用PIL生成精美的运势分享图片
"""
import logging
from fastapi import APIRouter, Depends, HTTPException
logger = logging.getLogger(__name__)

from app.core.deps import get_current_active_user
from app.models.user import User
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math
import os
import base64

router = APIRouter()

# 颜色配置
COLORS = {
    'dark_bg': (26, 26, 46),      # #1a1a2e
    'light_bg': (245, 243, 255),  # #f5f3ff
    'primary': (139, 92, 246),    # #8b62f6
    'secondary': (236, 72, 153),  # #ec4899
    'accent': (245, 158, 11),    # #f59e0b
    'text_dark': (26, 26, 46),
    'text_light': (255, 255, 255),
    'text_secondary': (163, 163, 170),  # #a3a3aa - secondary text color
    'white': (255, 255, 255),
    'gold': (255, 215, 0),
}

# 运势等级配色
FORTUNE_COLORS = {
    '大吉': (239, 68, 68),      # 红色 #ef4444
    '吉': (168, 85, 247),         # 紫色 #a855f7
    '平': (245, 158, 11),         # 橙色 #f59e0b
    '小凶': (107, 114, 128),      # 灰色 #6b7280
}


class ShareCardGenerator:
    """分享卡片生成器"""

    def __init__(self, width=750, height=1334):
        self.width = width
        self.height = height

    def create_gradient_background(self, img, color1, color2):
        """创建渐变背景"""
        draw = ImageDraw.Draw(img)
        for y in range(self.height):
            ratio = y / self.height
            r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
            g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
            b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
            draw.rectangle([(0, y), (self.width, y + 1)], fill=(r, g, b, 255))
        return img

    def draw_rounded_rectangle(self, draw, xy, width, height, radius, fill, outline=None, width_outline=0):
        """绘制圆角矩形"""
        x1, y1 = xy
        x2, y2 = x1 + width, y1 + height

        # 检查是否支持新版PIL的rounded_rectangle
        if hasattr(draw, 'rounded_rectangle'):
            draw.rounded_rectangle(
                [(x1, y1), (x2, y2)],
                radius=radius,
                fill=fill,
                outline=outline,
                width=width_outline
            )
        else:
            # 兼容旧版PIL - 绘制普通矩形
            draw.rectangle([(x1, y1), (x2, y2)], fill=fill, outline=outline, width=width_outline)

    def draw_text_centered(self, draw, text, xy, font, fill, anchor='mm'):
        """绘制居中文字"""
        draw.text(xy, text, font=font, fill=fill, anchor=anchor)

    def generate_fortune_card(self, data: dict) -> BytesIO:
        """
        生成运势分享卡片

        Args:
            data: {
                'username': str,          # 用户昵称
                'nickname': str,          # 显示昵称
                'avatar_url': str,        # 头像URL
                'fortune_type': str,      # 运势类型: 'daily', 'weekly', etc.
                'fortune_level': str,     # 运势等级
                'fortune_score': int,    # 运势分数
                'date': str,              # 日期
                'items': dict,            # 各项运势
                'lucky_guide': dict,      # 幸运指南
            }
        """
        # 创建画布
        img = Image.new('RGB', (self.width, self.height), color=COLORS['dark_bg'])
        draw = ImageDraw.Draw(img)

        # 背景渐变装饰
        self._draw_background_decorations(draw)

        # 顶部用户信息区
        self._draw_user_section(draw, data)

        # 运势等级展示区
        self._draw_fortune_section(draw, data)

        # 各项运势详情区
        self._draw_details_section(draw, data)

        # 底部幸运指南区
        self._draw_lucky_section(draw, data)

        # 底部品牌区（含真实二维码）
        self._draw_footer(draw, img, data.get('share_url'))

        # 添加装饰性光晕
        img = img.filter(ImageFilter.GaussianBlur(radius=1))
        img = img.point(lambda x: x if x < 255 else 255)

        # 转换为字节流
        buffer = BytesIO()
        img.save(buffer, format='PNG', quality=95)
        buffer.seek(0)
        return buffer

    def _draw_background_decorations(self, draw):
        """绘制背景装饰"""
        # 顶部渐变光晕
        gradient = self.create_gradient_background(
            Image.new('RGBA', (self.width, 300), (0, 0, 0, 0)),
            (139, 92, 246, 100),
            (236, 72, 153, 50)
        )
        draw.bitmap((0, 0), gradient)

        # 底部渐变光晕
        gradient2 = self.create_gradient_background(
            Image.new('RGBA', (self.width, 200), (0, 0, 0, 0)),
            (236, 72, 153, 30),
            (139, 92, 246, 60)
        )
        draw.bitmap((0, self.height - 200), gradient2)

    def _draw_user_section(self, draw, data):
        """绘制用户信息区"""
        y_start = 80

        # 头像圆圈
        avatar_size = 100
        avatar_x = self.width // 2
        avatar_y = y_start + avatar_size // 2

        # 头像背景圆圈
        self.draw_rounded_rectangle(
            draw,
            (avatar_x - avatar_size // 2 - 10, y_start - 10),
            avatar_size + 20,
            avatar_size + 20,
            30,
            fill=(139, 92, 246, 50)
        )

        # 如果有头像URL，这里可以下载头像（需要额外处理）
        # 现在用默认图标
        # avatar_img = self._load_avatar(data['avatar_url'])

        # 用户昵称
        try:
            nickname = data.get('nickname', data.get('username', '星语用户'))
            draw.text(
                (self.width // 2, y_start + avatar_size + 30),
                nickname[:15],  # 限制长度
                font=self._load_font(48, bold=True),
                fill=COLORS['white'],
                anchor='mm'
            )

            # 日期
            date_str = data.get('date', datetime.now(timezone.utc).strftime('%Y年%m月%d日'))
            draw.text(
                (self.width // 2, y_start + avatar_size + 80),
                date_str,
                font=self._load_font(28),
                fill=COLORS['text_secondary'],
                anchor='mm'
            )
        except:
            pass

    def _draw_fortune_section(self, draw, data):
        """绘制运势等级区"""
        y_start = 300
        height = 350

        # 背景卡片
        self.draw_rounded_rectangle(
            draw,
            (50, y_start),
            self.width - 100,
            height,
            30,
            fill=(255, 255, 255, 10)
        )

        # 装饰边框
        self.draw_rounded_rectangle(
            draw,
            (50, y_start),
            self.width - 100,
            height,
            30,
            fill=None,
            outline=(139, 92, 246, 100),
            width_outline=3
        )

        # 运势等级
        fortune_level = data.get('fortune_level', '吉')
        score = data.get('fortune_score', 80)

        # 等级emoji
        emojis = {'大吉': '🌟', '吉': '😊', '平': '😌', '小凶': '⚠️'}
        emoji = emojis.get(fortune_level, '😊')

        # Emoji
        try:
            # 使用系统emoji字体
            font = self._load_font(120)
            draw.text(
                (self.width // 2, y_start + 80),
                emoji,
                font=font,
                fill=COLORS['white'],
                anchor='mm'
            )
        except:
            pass

        # 等级文字
        fortune_colors = FORTUNE_COLORS.get(fortune_level, COLORS['primary'])
        level_font = self._load_font(72, bold=True)

        # 绘制阴影效果
        shadow_offset = 4
        for offset in range(shadow_offset, 0, -1):
            draw.text(
                (self.width // 2 + offset, y_start + 200 + offset),
                fortune_level,
                font=level_font,
                fill=(0, 0, 0, 100),
                anchor='mm'
            )

        # 主文字
        draw.text(
            (self.width // 2, y_start + 200),
            fortune_level,
            font=level_font,
            fill=fortune_colors + (255,),
            anchor='mm'
        )

        # 分数
        score_text = f"{score}分"
        draw.text(
            (self.width // 2, y_start + 280),
            score_text,
            font=self._load_font(56),
            fill=COLORS['gold'],
            anchor='mm'
        )

    def _draw_details_section(self, draw, data):
        """绘制运势详情区"""
        y_start = 700
        item_height = 100
        gap = 20

        items = data.get('items', {})
        item_names = {
            'overall': '综合运势',
            'career': '事业',
            'wealth': '财运',
            'love': '爱情',
            'health': '健康'
        }

        y_pos = y_start
        for i, (key, name) in enumerate(item_names.items()):
            if key in items:
                # 背景卡片
                self.draw_rounded_rectangle(
                    draw,
                    (50, y_pos),
                    self.width - 100,
                    item_height,
                    15,
                    fill=(255, 255, 255, 8)
                )

                # 标签
                label = f"{name}"
                score = items[key]

                draw.text(
                    (80, y_pos + 35),
                    label,
                    font=self._load_font(28),
                    fill=COLORS['text_secondary']
                )

                # 分数条
                bar_width = self.width - 260
                score_ratio = score / 100

                # 背景条
                self.draw_rounded_rectangle(
                    draw,
                    (200, y_pos + 55),
                    bar_width,
                    20,
                    10,
                    fill=(255, 255, 255, 10)
                )

                # 进度条
                if score_ratio > 0:
                    bar_fill_width = int(bar_width * score_ratio)
                    # 根据分数选择颜色
                    if score >= 90:
                        bar_color = (34, 197, 94)  # 绿色
                    elif score >= 75:
                        bar_color = (59, 130, 246)  # 蓝色
                    elif score >= 60:
                        bar_color = (245, 158, 11)  # 橙色
                    else:
                        bar_color = (107, 114, 128)  # 灰色

                    self.draw_rounded_rectangle(
                        draw,
                        (200, y_pos + 55),
                        bar_fill_width,
                        20,
                        10,
                        fill=bar_color + (255,)
                    )

                # 分数数字
                draw.text(
                    (self.width - 100, y_pos + 70),
                    f"{score}",
                    font=self._load_font(32, bold=True),
                    fill=COLORS['white'],
                    anchor='rm'
                )

                y_pos += item_height + gap

    def _draw_lucky_section(self, draw, data):
        """绘制幸运指南区"""
        y_start = 1250

        lucky_guide = data.get('lucky_guide', {})

        # 背景卡片
        self.draw_rounded_rectangle(
            draw,
            (50, y_start),
            self.width - 100,
            80,
            20,
            fill=(236, 72, 153, 20)
        )

        # 标题
        draw.text(
            (self.width // 2, y_start + 35),
            "🍀 幸运指南",
            font=self._load_font(32, bold=True),
            fill=COLORS['secondary'],
            anchor='mm'
        )

        # 幸运元素
        lucky_items = []
        if 'color' in lucky_guide:
            lucky_items.append(('幸运色', lucky_guide['color']))
        if 'number' in lucky_guide:
            numbers = lucky_guide['number']
            if isinstance(numbers, list):
                lucky_items.append(('幸运数字', ', '.join(map(str, numbers))))
            else:
                lucky_items.append(('幸运数字', str(numbers)))
        if 'direction' in lucky_guide:
            lucky_items.append(('幸运方位', lucky_guide['direction']))

        # 绘制幸运元素
        if lucky_items:
            y_pos = y_start + 70
            for label, value in lucky_items:
                draw.text(
                    (80, y_pos),
                    f"{label}:",
                    font=self._load_font(24),
                    fill=COLORS['text_secondary']
                )
                draw.text(
                    (200, y_pos),
                    value,
                    font=self._load_font(28, bold=True),
                    fill=COLORS['white']
                )
                y_pos += 40

    def _draw_footer(self, draw, img, share_url=None):
        """绘制底部品牌区，含真实可扫码二维码"""
        y_start = self.height - 120

        # 品牌标语
        draw.text(
            (self.width // 2, y_start + 30),
            "@星语App 探索命运的奥秘",
            font=self._load_font(28),
            fill=COLORS['text_secondary'],
            anchor='mm'
        )

        if not share_url:
            return

        try:
            import qrcode
            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_M,
                box_size=3,
                border=1
            )
            qr.add_data(share_url)
            qr.make(fit=True)
            qr_img = qr.make_image(fill_color='black', back_color='white').convert('RGB')
            qr_size = 100
            qr_img = qr_img.resize((qr_size, qr_size), Image.Resampling.LANCZOS)
            qr_x = self.width // 2 - qr_size // 2
            qr_y = y_start + 50
            img.paste(qr_img, (qr_x, qr_y))
        except Exception:
            # 二维码生成失败时不影响主卡片
            pass

    def _load_font(self, size, bold=False):
        """加载字体"""
        # os imported at module level
        # 跨平台字体候选列表
        font_candidates = [
            "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",  # Linux
            "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
            "/System/Library/Fonts/PingFang.ttc",  # macOS
            "/System/Library/Fonts/STHeiti Light.ttc",  # macOS fallback
            "C:\\Windows\\Fonts\\msyh.ttc",  # Windows 微软雅黑
            "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc",  # Linux 文泉驿
        ]
        for font_path in font_candidates:
            if os.path.exists(font_path):
                try:
                    return ImageFont.truetype(font_path, size)
                except Exception:
                    continue
        # 回退到默认字体
        return ImageFont.load_default()

    def _load_avatar(self, avatar_url: str) -> Image:
        """加载用户头像（仅允许 https 公网地址，防 SSRF）"""
        try:
            import ipaddress
            import socket
            from urllib.parse import urlparse

            parsed = urlparse(avatar_url)
            if parsed.scheme != "https" or not parsed.hostname:
                return None
            # 解析域名并拒绝内网/回环/链路本地等非公网地址
            try:
                addr_infos = socket.getaddrinfo(parsed.hostname, 443, proto=socket.IPPROTO_TCP)
            except socket.gaierror:
                return None
            for info in addr_infos:
                ip = ipaddress.ip_address(info[4][0])
                if not ip.is_global:
                    return None

            import httpx
            # 不跟随重定向（避免校验后被重定向到内网），限制大小
            response = httpx.get(avatar_url, timeout=3, follow_redirects=False)
            response.raise_for_status()
            if len(response.content) > 5 * 1024 * 1024:
                return None
            return Image.open(BytesIO(response.content))
        except Exception:
            return None


# 创建全局生成器实例
generator = ShareCardGenerator()


class ShareCardRequest(BaseModel):
    """分享卡片请求"""
    username: str
    nickname: Optional[str] = None
    avatar_url: Optional[str] = None
    fortune_type: str  # 'daily', 'weekly', 'marriage'
    fortune_level: str
    fortune_score: int
    date: Optional[str] = None
    items: dict = {}
    lucky_guide: dict = {}


@router.post("/generate")
def generate_share_card(
    request: ShareCardRequest,
    current_user: User = Depends(get_current_active_user),
):
    """
    生成运势分享卡片（需登录，防匿名滥用/SSRF 探测）

    生成精美的运势分享图片，包含用户信息、运势等级、各项详情等
    """
    try:
        # 准备数据
        data = {
            'username': request.username,
            'nickname': request.nickname or request.username,
            'avatar_url': request.avatar_url,
            'fortune_type': request.fortune_type,
            'fortune_level': request.fortune_level,
            'fortune_score': request.fortune_score,
            'date': request.date or datetime.now(timezone.utc).strftime('%Y年%m月%d日'),
            'items': request.items,
            'lucky_guide': request.lucky_guide,
        }

        # 生成图片
        buffer = generator.generate_fortune_card(data)

        return {
            "success": True,
            "image": buffer.getvalue(),
            "content_type": "image/png",
            "size": len(buffer.getvalue())
        }
    except Exception as e:
        logger.error(f"生成分享卡片失败: {e}")
        raise HTTPException(status_code=500, detail="生成失败，请稍后重试")


@router.post("/generate/daily")
def generate_daily_card(
    current_user: User = Depends(get_current_active_user),
    username: Optional[str] = None,
    birthday: Optional[str] = None,
    hour: Optional[int] = None,
    gender: Optional[str] = None,
    share_url: Optional[str] = None,
):
    """
    生成每日运势分享卡片（需登录）

    基于传入的生辰信息，调用真实运势算法计算结果，不再使用固定 mock 数据。
    """
    # 原为必填 query 参数，改挂鉴权依赖后显式校验
    missing = [p for p, v in (("username", username), ("birthday", birthday), ("hour", hour), ("gender", gender)) if v is None]
    if missing:
        raise HTTPException(status_code=422, detail=f"缺少必填参数: {', '.join(missing)}")

    try:
        from app.api.daily import calculate_daily_fortune
        from app.models.astrolabe import Astrolabe

        # 构造临时命盘对象用于真实计算（不入库）
        temp_astrolabe = Astrolabe(
            birthday=birthday,
            hour=hour,
            gender=gender
        )
        today = datetime.now(timezone.utc).date()
        fortune = calculate_daily_fortune(temp_astrolabe, today)

        # 从真实结果映射到卡片数据
        palaces = fortune.get('palace_fortunes', {})
        items = {
            'overall': fortune.get('overall_score', 70),
            'career': palaces.get('官禄', {}).get('score', 70),
            'wealth': palaces.get('财帛', {}).get('score', 70),
            'love': palaces.get('夫妻', {}).get('score', 70),
            'health': palaces.get('疾厄', {}).get('score', 70)
        }
        card_data = {
            'username': username,
            'nickname': username,
            'fortune_type': 'daily',
            'fortune_level': fortune.get('overall_level', '平'),
            'fortune_score': fortune.get('overall_score', 70),
            'date': today.strftime('%Y年%m月%d日'),
            'items': items,
            'lucky_guide': {
                'color': fortune.get('lucky_color', '金色'),
                'number': [fortune.get('lucky_number', 3)],
                'direction': fortune.get('fortune_direction', '东方')
            },
            'share_url': share_url
        }

        buffer = generator.generate_fortune_card(card_data)

        return {
            "success": True,
            "image": buffer.getvalue(),
            "content_type": "image/png",
            "size": len(buffer.getvalue())
        }
    except Exception as e:
        logger.error(f"生成分享卡片失败: {e}")
        raise HTTPException(status_code=500, detail="生成失败，请稍后重试")


@router.get("/preview")
def preview_card_example(current_user: User = Depends(get_current_active_user)):
    """
    预览分享卡片示例（用于测试，需登录）

    返回一个示例分享卡片的base64编码
    """
    try:
        example_data = {
            'username': '星语用户',
            'nickname': '小明',
            'fortune_type': 'daily',
            'fortune_level': '大吉',
            'fortune_score': 95,
            'date': datetime.now(timezone.utc).strftime('%Y年%m月%d日'),
            'items': {
                'overall': 95,
                'career': 88,
                'wealth': 92,
                'love': 90,
                'health': 85
            },
            'lucky_guide': {
                'color': '金色',
                'number': [3, 8, 9],
                'direction': '西方'
            }
        }

        buffer = generator.generate_fortune_card(example_data)

        # base64 imported at module level
        image_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')

        return {
            "success": True,
            "image": f"data:image/png;base64,{image_base64}",
            "preview": "这是分享卡片预览，实际使用时返回PNG文件"
        }
    except Exception as e:
        logger.error(f"生成分享卡片失败: {e}")
        raise HTTPException(status_code=500, detail="生成失败，请稍后重试")
