# 后端API目录

## ⚙️ FastAPI后端服务

Python 3.10+ / FastAPI / PostgreSQL / Redis

### 目录结构

```
backend/
├── app/                 # 应用主目录
│   ├── api/             # API路由
│   │   ├── astro.py     # 紫微斗数API
│   │   ├── bazi.py      # 八字API
│   │   ├── user.py      # 用户API
│   │   └── chart.py     # 命盘API
│   ├── models/          # 数据模型
│   ├── services/        # 业务逻辑
│   └── main.py          # FastAPI入口
│
├── alembic/             # 数据库迁移
│   └── versions/        # 迁移版本
│
├── migrations/          # 迁移文件
│
├── logs/                # 运行日志
│
├── requirements.txt     # Python依赖
├── Dockerfile           # Docker镜像
├── alembic.ini          # Alembic配置
└── xingyu.db            # SQLite数据库(开发)
```

### API端点

| 端点 | 方法 | 说明 |
|------|------|------|
| /api/astro/solar | POST | 紫微斗数排盘 |
| /api/bazi/calculate | POST | 八字推命 |
| /api/chart/save | POST | 保存命盘 |
| /api/chart/{id} | GET | 获取命盘 |
| /api/user/register | POST | 用户注册 |
| /api/user/login | POST | 用户登录 |

### 数据库

**开发环境**: SQLite (xingyu.db)
**生产环境**: PostgreSQL

### 快速启动

```bash
cd backend
pip3 install -r requirements.txt
python3 -m uvicorn app.main:app --reload --port 8000
# API文档: http://localhost:8000/docs
```

### Docker部署

```bash
docker-compose up backend
```

### 依赖包

- fastapi - Web框架
- uvicorn - ASGI服务器
- sqlalchemy - ORM
- alembic - 数据库迁移
- pydantic - 数据验证
- iztro - 紫微斗数库
