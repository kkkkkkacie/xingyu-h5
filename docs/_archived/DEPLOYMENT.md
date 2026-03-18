# 星语App - 部署指南

> 星语App命理测算平台部署文档

## 📋 前置要求

### 本地开发
- Python 3.9+
- Node.js 18+
- SQLite 3 (开发环境)

### 生产环境
- Docker 20.10+
- Docker Compose 2.0+
- PostgreSQL 14+ (推荐，生产环境)

---

## 🚀 快速开始

### 1. 克隆项目

```bash
cd ~/测试项目/xingyu-app
```

### 2. 配置环境变量

**后端配置：**
```bash
cd backend
cp .env.example .env
# 编辑 .env 文件，填入实际配置值
```

**前端配置：**
```bash
cd frontend
cp .env.example .env
# 编辑 .env 文件，配置API地址
```

### 3. 安装依赖

**后端：**
```bash
cd backend
pip install -r requirements.txt
```

**前端：**
```bash
cd frontend
npm install
```

### 4. 初始化数据库

```bash
cd backend
# 运行数据库迁移
python3 -m alembic upgrade head
```

### 5. 启动服务

**方式一：手动启动（开发环境）**

```bash
# 终端1：启动后端
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 终端2：启动前端
cd frontend
npm run dev
```

**方式二：Docker启动（推荐）**

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 6. 访问应用

- **前端**: http://localhost:5173 (开发) 或 http://localhost (Docker)
- **后端API**: http://localhost:8000
- **API文档**: http://localhost:8000/docs
- **健康检查**: http://localhost:8000/health

---

## 🐳 Docker部署

### 构建镜像

```bash
# 构建后端镜像
cd backend
docker build -t xingyu-backend:latest .

# 构建前端镜像
cd frontend
docker build -t xingyu-frontend:latest .
```

### 使用Docker Compose

```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f [service_name]

# 重启服务
docker-compose restart [service_name]

# 停止并删除所有服务
docker-compose down -v
```

### 生产环境配置

创建 `.env.production` 文件：

```env
# 数据库配置（使用PostgreSQL）
DATABASE_URL=postgresql://user:password@postgres:5432/xingyu

# JWT配置
SECRET_KEY=your-production-secret-key-at-least-32-characters
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# CORS配置
BACKEND_CORS_ORIGINS=["https://yourdomain.com"]

# 环境标识
ENVIRONMENT=production
LOG_LEVEL=warning
```

---

## 📦 数据库迁移

### 创建迁移

```bash
cd backend
python3 -m alembic revision --autogenerate -m "描述信息"
```

### 应用迁移

```bash
python3 -m alembic upgrade head
```

### 回滚迁移

```bash
python3 -m alembic downgrade -1
```

### 查看迁移历史

```bash
python3 -m alembic history
```

---

## 🔒 安全配置

### 1. 生产环境安全检查清单

- [ ] 更改 `SECRET_KEY` 为强随机密钥
- [ ] 使用 `HTTPS` 访问
- [ ] 配置 `CORS` 白名单
- [ ] 限制 `JWT Token` 有效期
- [ ] 启用 `PostgreSQL` 替代 `SQLite`
- [ ] 配置防火墙规则
- [ ] 定期备份数据库
- [ ] 监控日志文件

### 2. 生成安全的SECRET_KEY

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

---

## 📊 监控和日志

### 查看应用日志

```bash
# Docker环境
docker-compose logs -f backend
docker-compose logs -f frontend

# 手动部署
tail -f backend/logs/app.log
```

### 健康检查

```bash
curl http://localhost:8000/health
```

### API监控

访问 FastAPI 自动生成的文档：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

---

## 🐛 常见问题

### 1. 数据库连接失败

**问题**: `sqlalchemy.exc.OperationalError: unable to open database file`

**解决**:
```bash
# 创建数据目录
mkdir -p backend/data
chmod 755 backend/data
```

### 2. CORS错误

**问题**: 前端无法访问后端API

**解决**: 检查 `BACKEND_CORS_ORIGINS` 配置，确保包含前端地址

### 3. JWT验证失败

**问题**: Token验证失败

**解决**: 确保 `SECRET_KEY` 在前后端配置一致

### 4. Docker构建失败

**问题**: `docker build` 失败

**解决**:
```bash
# 清理Docker缓存
docker system prune -a

# 使用 --no-cache 重新构建
docker-compose build --no-cache
```

---

## 🔄 更新部署

### 更新代码

```bash
# 拉取最新代码
git pull origin main

# 重启Docker服务
docker-compose down
docker-compose up -d --build
```

### 数据库迁移

```bash
# 应用新的迁移
docker-compose exec backend alembic upgrade head
```

---

## 📞 技术支持

- GitHub Issues: [项目地址]
- 邮箱: support@xingyu.app
- 文档: [完整文档链接]

---

## 📝 许可证

MIT License
