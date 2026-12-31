"""
邮件服务
支持验证码发送、密码重置等
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional, Dict, Any
from string import Template
import time
import secrets

from app.core.config import settings
from app.core.cache import cache


class EmailService:
    """邮件服务"""

    def __init__(self):
        self.smtp_host = settings.SMTP_HOST
        self.smtp_port = settings.SMTP_PORT
        self.smtp_user = settings.SMTP_USER
        self.smtp_password = settings.SMTP_PASSWORD
        self.from_email = settings.SMTP_FROM_EMAIL
        self.from_name = settings.SMTP_FROM_NAME or "星语H5"

        # 验证码配置
        self.code_expire_seconds = 300  # 5分钟过期
        self.code_length = 6
        self.code_cooldown = 60  # 发送冷却时间（秒）
        self.max_verify_failures = 5  # 最大验证失败次数，超过后作废验证码

    def send_verification_code(
        self,
        to_email: str,
        purpose: str = "reset_password",
        template_data: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        发送验证码邮件

        Args:
            to_email: 收件人邮箱
            purpose: 用途 (reset_password, bind_email, verify_email)
            template_data: 模板数据

        Returns:
            发送结果
        """
        # 检查冷却时间
        cache_key = f"email_code:{purpose}:{to_email}"
        last_sent = cache.get(f"{cache_key}:sent_at")

        if last_sent and time.time() - float(last_sent) < self.code_cooldown:
            wait_seconds = int(self.code_cooldown - (time.time() - float(last_sent)))
            raise Exception(f"请等待{wait_seconds}秒后再试")

        # 生成验证码
        code = self._generate_code()

        # 存储验证码
        cache.set(cache_key, code, self.code_expire_seconds)
        cache.set(f"{cache_key}:sent_at", str(time.time()), self.code_cooldown)

        # 构建邮件内容
        subject = self._get_subject(purpose)
        html_content = self._render_template(
            purpose=purpose,
            code=code,
            expire_minutes=self.code_expire_seconds // 60,
            **(template_data or {}),
        )

        # 发送邮件
        self._send_email(
            to_email=to_email,
            subject=subject,
            html_content=html_content,
        )

        return {
            "success": True,
            "expire_seconds": self.code_expire_seconds,
            "cooldown_seconds": self.code_cooldown,
        }

    def verify_code(
        self,
        email: str,
        code: str,
        purpose: str = "reset_password",
        delete_after_verify: bool = True,
    ) -> bool:
        """
        验证验证码

        Args:
            email: 邮箱
            code: 验证码
            purpose: 用途
            delete_after_verify: 验证成功后是否删除

        Returns:
            是否验证成功
        """
        cache_key = f"email_code:{purpose}:{email}"
        stored_code = cache.get(cache_key)

        if not stored_code:
            return False

        # 防爆破：记录失败次数，达到上限后作废验证码
        fail_key = f"{cache_key}:fails"
        if stored_code != code:
            try:
                fails = int(cache.get(fail_key) or 0) + 1
            except (TypeError, ValueError):
                fails = 1
            cache.set(fail_key, str(fails), self.code_expire_seconds)
            if fails >= self.max_verify_failures:
                cache.delete(cache_key)
                cache.delete(fail_key)
            return False

        # 验证成功，删除验证码与失败计数
        if delete_after_verify:
            cache.delete(cache_key)
        cache.delete(fail_key)

        return True

    def send_password_reset_email(
        self,
        to_email: str,
        reset_url: str,
    ) -> bool:
        """
        发送密码重置链接邮件

        Args:
            to_email: 收件人邮箱
            reset_url: 重置链接

        Returns:
            是否发送成功
        """
        html_content = f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
                <h2 style="color: #6366F1; text-align: center;">星语H5 - 密码重置</h2>
                <p>您好，</p>
                <p>我们收到了您的密码重置请求。请点击下方按钮重置您的密码：</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{reset_url}"
                       style="background: #6366F1; color: white; padding: 12px 30px;
                              text-decoration: none; border-radius: 5px; display: inline-block;">
                        重置密码
                    </a>
                </div>
                <p style="color: #666; font-size: 14px;">
                    此链接将在30分钟后失效。如果您没有请求重置密码，请忽略此邮件。
                </p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #999; font-size: 12px; text-align: center;">
                    此邮件由系统自动发送，请勿回复。
                </p>
            </div>
        </body>
        </html>
        """

        self._send_email(
            to_email=to_email,
            subject="星语H5 - 密码重置",
            html_content=html_content,
        )

        return True

    def _generate_code(self) -> str:
        """生成验证码"""
        return "".join([secrets.choice("0123456789") for _ in range(self.code_length)])

    def _get_subject(self, purpose: str) -> str:
        """获取邮件主题"""
        subjects = {
            "reset_password": "星语H5 - 密码重置验证码",
            "bind_email": "星语H5 - 邮箱绑定验证码",
            "verify_email": "星语H5 - 邮箱验证码",
        }
        return subjects.get(purpose, "星语H5 - 验证码")

    def _render_template(
        self,
        purpose: str,
        code: str,
        expire_minutes: int = 5,
        **kwargs,
    ) -> str:
        """渲染邮件模板"""
        return f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
                <h2 style="color: #6366F1; text-align: center;">星语H5 - 验证码</h2>
                <p>您好，</p>
                <p>您的验证码是：</p>
                <div style="text-align: center; margin: 30px 0;">
                    <span style="font-size: 32px; font-weight: bold; color: #6366F1;
                                 letter-spacing: 10px; padding: 15px 30px;
                                 background: #F5F3FF; border-radius: 8px; display: inline-block;">
                        {code}
                    </span>
                </div>
                <p style="color: #666; font-size: 14px;">
                    验证码将在{expire_minutes}分钟后失效，请尽快使用。
                </p>
                <p style="color: #999; font-size: 14px;">
                    如果您没有请求此验证码，请忽略此邮件。
                </p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #999; font-size: 12px; text-align: center;">
                    此邮件由系统自动发送，请勿回复。
                </p>
            </div>
        </body>
        </html>
        """

    def _send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
    ) -> bool:
        """发送邮件"""
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{self.from_name} <{self.from_email}>"
        msg["To"] = to_email

        msg.attach(MIMEText(html_content, "html", "utf-8"))

        try:
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_user, self.smtp_password)
                server.sendmail(self.from_email, to_email, msg.as_string())
            return True
        except Exception as e:
            raise Exception(f"邮件发送失败: {e}")


# 单例
email_service = EmailService()
