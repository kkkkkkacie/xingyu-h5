# Alembic 数据库迁移指南

## 安装
```bash
pip install alembic
```

## 使用方法

### 1. 生成新的迁移
```bash
python3 -m alembic revision --autogenerate -m "描述信息"
```

### 2. 应用迁移（升级）
```bash
python3 -m alembic upgrade head
```

### 3. 回滚迁移（降级）
```bash
python3 -m alembic downgrade -1    # 回滚一个版本
python3 -m alembic downgrade base  # 回滚所有版本
```

### 4. 查看当前版本
```bash
python3 -m alembic current
```

### 5. 查看迁移历史
```bash
python3 -m alembic history
```

## 注意事项

1. **每次修改模型后**，务必先运行 `autogenerate` 生成迁移
2. **检查生成的迁移文件**，确保没有遗漏或错误
3. **部署时**先运行 `upgrade head` 应用最新迁移

## 常见问题

### 如果数据库已有数据
```bash
# 标记当前状态而不是真正执行迁移
python3 -m alembic stamp head
```

### 如果需要重置迁移历史
```bash
# 删除 versions 目录下的所有文件
# 删除数据库中的 alembic_version 表
# 重新运行 autogenerate
```
