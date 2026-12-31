"""初始化数据库

Revision ID: f9f4a140103c
Revises:
Create Date: 2026-03-06 00:37:34.402964

说明（2026-12-31 回填）：
本迁移原为空壳（upgrade/downgrade 均为 pass），基础表结构脱离迁移链管理，
新环境执行 `alembic upgrade head` 后基础表缺失。现按模型元数据回填全部基础表：
- 创建 Base.metadata 中的全部表，但排除后续迁移 v2_3_0_payment 负责的
  orders / payment_logs，以及 users 表上由 v2_3_0 通过 add_column 添加的 8 个列，
  保证与 v2_3_0 迁移链严格互补、可顺序升级与回退。
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy import MetaData, Table

# revision identifiers, used by Alembic.
revision: str = 'f9f4a140103c'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# v2_3_0_payment 迁移负责创建的表
_V230_TABLES = {'orders', 'payment_logs'}

# v2_3_0_payment 迁移通过 add_column 添加的 users 列
_V230_USER_COLUMNS = {
    'points', 'vip_level', 'vip_expires_at',
    'wechat_openid', 'wechat_unionid', 'qq_openid',
    'email_verified', 'phone_verified',
}


def _build_base_metadata() -> MetaData:
    """构造基础表元数据：模型元数据剔除 v2_3_0 迁移负责的部分"""
    from app.core.database import Base
    import app.models  # noqa: F401 确保全部模型已注册到 Base.metadata

    base_metadata = MetaData()
    for name, table in Base.metadata.tables.items():
        if name in _V230_TABLES:
            continue
        if name == 'users':
            users_table = Table(name, base_metadata)
            for col in table.columns:
                if col.name in _V230_USER_COLUMNS:
                    continue
                users_table.append_column(col.copy())
        else:
            table.to_metadata(base_metadata)
    return base_metadata


def upgrade() -> None:
    """创建全部基础表"""
    base_metadata = _build_base_metadata()
    base_metadata.create_all(bind=op.get_bind())


def downgrade() -> None:
    """删除全部基础表"""
    base_metadata = _build_base_metadata()
    base_metadata.drop_all(bind=op.get_bind())
