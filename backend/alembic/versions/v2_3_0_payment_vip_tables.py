"""v2.3.0 支付和VIP系统表

Revision ID: v2_3_0_payment
Revises: f9f4a140103c
Create Date: 2026-03-20

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'v2_3_0_payment'
down_revision: Union[str, Sequence[str], None] = 'f9f4a140103c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """升级数据库架构"""

    # 1. 创建订单表
    op.create_table(
        'orders',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('order_no', sa.String(32), nullable=False, comment='订单号'),
        sa.Column('user_id', sa.Integer(), nullable=False, comment='用户ID'),
        sa.Column('product_type', sa.Enum(
            'vip_monthly', 'vip_quarterly', 'vip_yearly',
            'points_100', 'points_500', 'points_1000',
            name='producttype'
        ), nullable=False, comment='商品类型'),
        sa.Column('product_name', sa.String(100), nullable=False, comment='商品名称'),
        sa.Column('product_desc', sa.String(255), nullable=True, comment='商品描述'),
        sa.Column('original_amount', sa.Integer(), nullable=False, comment='原价（分）'),
        sa.Column('discount_amount', sa.Integer(), server_default='0', comment='优惠金额（分）'),
        sa.Column('actual_amount', sa.Integer(), nullable=False, comment='实付金额（分）'),
        sa.Column('payment_method', sa.Enum(
            'wechat', 'alipay', 'balance',
            name='paymentmethod'
        ), nullable=False, comment='支付方式'),
        sa.Column('payment_channel', sa.String(20), nullable=True, comment='支付渠道'),
        sa.Column('transaction_id', sa.String(64), nullable=True, comment='第三方交易号'),
        sa.Column('status', sa.Enum(
            'pending', 'paid', 'completed', 'cancelled', 'refunded', 'expired',
            name='orderstatus'
        ), server_default='pending', nullable=False, comment='订单状态'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), comment='创建时间'),
        sa.Column('paid_at', sa.DateTime(timezone=True), nullable=True, comment='支付时间'),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True, comment='完成时间'),
        sa.Column('expired_at', sa.DateTime(timezone=True), nullable=True, comment='过期时间'),
        sa.Column('remark', sa.Text(), nullable=True, comment='备注'),
        sa.Column('extra_data', sa.Text(), nullable=True, comment='扩展数据JSON'),
        sa.PrimaryKeyConstraint('id')
    )

    # 订单表索引
    op.create_index('ix_orders_order_no', 'orders', ['order_no'], unique=True)
    op.create_index('ix_orders_user_id', 'orders', ['user_id'])
    op.create_index('ix_orders_status', 'orders', ['status'])
    op.create_index('ix_orders_created_at', 'orders', ['created_at'])

    # 2. 创建支付日志表
    op.create_table(
        'payment_logs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('order_no', sa.String(32), nullable=False, comment='订单号'),
        sa.Column('action', sa.String(50), nullable=False, comment='操作类型'),
        sa.Column('channel', sa.String(20), nullable=False, comment='支付渠道'),
        sa.Column('request_data', sa.Text(), nullable=True, comment='请求数据'),
        sa.Column('response_data', sa.Text(), nullable=True, comment='响应数据'),
        sa.Column('callback_data', sa.Text(), nullable=True, comment='回调数据'),
        sa.Column('is_success', sa.Boolean(), server_default='0', comment='是否成功'),
        sa.Column('error_message', sa.Text(), nullable=True, comment='错误信息'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id')
    )

    # 支付日志表索引
    op.create_index('ix_payment_logs_order_no', 'payment_logs', ['order_no'])
    op.create_index('ix_payment_logs_created_at', 'payment_logs', ['created_at'])

    # 3. 用户表新增字段（如果不存在）
    # 注意：SQLite不支持IF NOT EXISTS，需要try/except
    try:
        op.add_column('users', sa.Column('points', sa.Integer(), server_default='0', comment='积分'))
    except Exception:
        pass
    try:
        op.add_column('users', sa.Column('vip_level', sa.Integer(), server_default='0', comment='VIP等级'))
    except Exception:
        pass
    try:
        op.add_column('users', sa.Column('vip_expires_at', sa.DateTime(timezone=True), nullable=True, comment='VIP过期时间'))
    except Exception:
        pass
    try:
        op.add_column('users', sa.Column('wechat_openid', sa.String(64), nullable=True, comment='微信OpenID'))
    except Exception:
        pass
    try:
        op.add_column('users', sa.Column('wechat_unionid', sa.String(64), nullable=True, comment='微信UnionID'))
    except Exception:
        pass
    try:
        op.add_column('users', sa.Column('qq_openid', sa.String(64), nullable=True, comment='QQ OpenID'))
    except Exception:
        pass
    try:
        op.add_column('users', sa.Column('email_verified', sa.Boolean(), server_default='0', comment='邮箱是否已验证'))
    except Exception:
        pass
    try:
        op.add_column('users', sa.Column('phone_verified', sa.Boolean(), server_default='0', comment='手机是否已验证'))
    except Exception:
        pass

    # 用户表新索引
    try:
        op.create_index('ix_users_wechat_openid', 'users', ['wechat_openid'], unique=True)
    except Exception:
        pass
    try:
        op.create_index('ix_users_vip_level', 'users', ['vip_level'])
    except Exception:
        pass
    try:
        op.create_index('ix_users_vip_expires_at', 'users', ['vip_expires_at'])
    except Exception:
        pass

    # 4. AI解释表性能索引
    try:
        op.create_index('ix_ai_interpretations_user_id', 'ai_interpretations', ['user_id'])
    except Exception:
        pass
    try:
        op.create_index('ix_ai_interpretations_created_at', 'ai_interpretations', ['created_at'])
    except Exception:
        pass

    print("✅ 数据库迁移完成: 订单表、支付日志表、用户扩展字段、性能索引")


def downgrade() -> None:
    """降级数据库架构"""
    # 删除索引
    try:
        op.drop_index('ix_ai_interpretations_created_at', 'ai_interpretations')
        op.drop_index('ix_ai_interpretations_user_id', 'ai_interpretations')
    except Exception:
        pass
    try:
        op.drop_index('ix_users_vip_expires_at', 'users')
        op.drop_index('ix_users_vip_level', 'users')
        op.drop_index('ix_users_wechat_openid', 'users')
    except Exception:
        pass

    # 删除用户扩展字段
    try:
        op.drop_column('users', 'phone_verified')
        op.drop_column('users', 'email_verified')
        op.drop_column('users', 'qq_openid')
        op.drop_column('users', 'wechat_unionid')
        op.drop_column('users', 'wechat_openid')
        op.drop_column('users', 'vip_expires_at')
        op.drop_column('users', 'vip_level')
        op.drop_column('users', 'points')
    except Exception:
        pass

    # 删除支付日志表
    op.drop_index('ix_payment_logs_created_at', 'payment_logs')
    op.drop_index('ix_payment_logs_order_no', 'payment_logs')
    op.drop_table('payment_logs')

    # 删除订单表
    op.drop_index('ix_orders_created_at', 'orders')
    op.drop_index('ix_orders_status', 'orders')
    op.drop_index('ix_orders_user_id', 'orders')
    op.drop_index('ix_orders_order_no', 'orders')
    op.drop_table('orders')

    # 删除枚举类型（PostgreSQL 专有；SQLite 无独立枚举类型，跳过）
    if op.get_bind().dialect.name == 'postgresql':
        op.execute("DROP TYPE IF EXISTS orderstatus")
        op.execute("DROP TYPE IF EXISTS paymentmethod")
        op.execute("DROP TYPE IF EXISTS producttype")

    print("✅ 数据库回滚完成")
