# 部署文档 (Deployment Guide)

> 星语H5项目部署指南
> 版本：v2.3.1
> 更新时间：2026-03-19

---

> ⚠️ **生产环境必读**：`BACKEND_CORS_ORIGINS` 默认仅允许 localhost。部署到生产环境时，必须在 `.env` 中设置为实际域名，例如 `BACKEND_CORS_ORIGINS=["https://xingyu.app","https://www.xingyu.app"]`，否则前端跨域请求会被拒绝。

## 📋 目录

- [本地开发](#本地开发)
- [生产部署](#生产部署)
  - [方案1：Vercel（推荐）](#方案1vercel推荐)
  - [方案2：Netlify](#方案2netlify)
  - [方案3：Railway（后端）](#方案3railway后端)
  - [方案4：传统服务器](#方案4传统服务器)
- [域名配置](#域名配置)
- [环境变量](#环境变量)
- [故障排查](#故障排查)

---

## 🚀 本地开发

### 环境要求

- Python 3.9+（用于本地服务器）
- 任意现代浏览器（建议 Node.js 20+ 用于构建与测试）

### 快速启动

```bash
# 1. 克隆项目
git clone https://github.com/kkkkkkacie/xingyu-h5.git
cd xingyu-h5

# 2. 启动本地服务器
npm start

# 或者
cd h5 && python3 -m http.server 8888 --bind 0.0.0.0
```

### 访问地址

```
http://localhost:8888
```

### 开发工具

- **VSCode**: 推荐用于代码编辑
- **Chrome DevTools**: 用于调试
- **Lighthouse**: 用于性能测试

---

## 🌐 生产部署

### 方案0：Docker Compose（自托管）

```bash
# 前置：backend/.env 存在且已设置 SECRET_KEY（cp backend/.env.example backend/.env 后修改）
npm install && npm run build          # 生成 dist/（前端构建产物）
docker compose up -d                  # backend(127.0.0.1:8000) + nginx(80，挂载 dist/)
```

- 后端容器启动时会自动执行 `alembic upgrade head` 完成建表/迁移
- 数据库持久化在命名卷 `backend-data`（/app/data/xingyu.db）
- 首次部署前记得轮换 SECRET_KEY 等密钥（见 backend/.env.example）

### 方案1：Vercel（推荐）

**优势**：
- ✅ 完全免费
- ✅ 自动HTTPS
- ✅ 全球CDN
- ✅ 自动部署
- ✅ 零配置

#### 步骤1：准备项目

```bash
# 确保项目在Git仓库中
cd ~/AI中心/05-项目空间/xingyu-h5
git status
```

#### 步骤2：确认vercel.json配置

仓库根目录已包含 `vercel.json`（无需手动创建）：

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "cleanUrls": true,
  "headers": [ ... ]
}
```

说明：部署时自动执行 `npm run build`（terser 静态压缩）并**只发布 `dist/` 目录**，`backend/` 源码不会对外暴露；`sw.js` 为不缓存策略，`assets/vendor/*` 长缓存。

#### 步骤3：部署到Vercel

```bash
# 1. 安装Vercel CLI
npm i -g vercel

# 2. 登录Vercel
vercel login

# 3. 部署
cd ~/AI中心/05-项目空间/xingyu-h5
vercel

# 4. 生产部署
vercel --prod
```

#### 步骤4：配置域名

```bash
# 添加自定义域名
vercel domains add xingyu.app
```

---

### 方案2：Netlify

**优势**：
- ✅ 免费额度慷慨
- ✅ 表单处理
- ✅ Functions支持
- ✅ 自动HTTPS

#### 步骤1：创建netlify.toml配置

在项目根目录创建 `netlify.toml`：

```toml
[build]
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"

[[headers]]
  for = "/assets/vendor/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

#### 步骤2：部署

```bash
# 1. 安装Netlify CLI
npm i -g netlify-cli

# 2. 登录
netlify login

# 3. 初始化
netlify init

# 4. 部署
netlify deploy --prod
```

---

### 方案3：Railway（后端）

**适用场景**：部署Python后端API

#### 步骤1：准备Railway

```bash
# 1. 访问 https://railway.app
# 2. 连接GitHub仓库
# 3. 选择 xingyu-h5 项目
```

#### 步骤2：配置服务

```bash
# 在Railway控制台：
# 1. New Project → Deploy from GitHub repo
# 2. 选择后端目录：backend/
# 3. 设置根目录：backend
# 4. 启动命令：python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

#### 步骤3：环境变量

在Railway中设置：

```
DATABASE_URL=postgresql://...
SECRET_KEY=your-secret-key
DEBUG=False
```

---

### 方案4：传统服务器

**适用场景**：自己的云服务器（阿里云、腾讯云等）

#### 步骤1：准备服务器

```bash
# SSH连接到服务器
ssh user@your-server.com

# 安装Nginx
sudo apt update
sudo apt install nginx

# 安装Python（如需后端）
sudo apt install python3 python3-pip
```

#### 步骤2：配置Nginx

仓库内 `nginx.conf` 即生产配置（含 `/api/` 反代到 `backend:8000`、安全响应头、静态缓存），Docker 部署时由 docker-compose 直接挂载，无需改写。裸机部署时可参考其内容，主要差异是把 root 指向上传的构建产物目录：

```nginx
server {
    listen 80;
    server_name xingyu.app www.xingyu.app;

    root /var/www/xingyu-h5/dist;
    index index.html;

    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location ^~ /api/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
        add_header X-Frame-Options "DENY" always;
        add_header X-Content-Type-Options "nosniff" always;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```bash
# 启用配置
sudo ln -s /etc/nginx/sites-available/xingyu /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 步骤3：上传构建产物

```bash
# 在本地先构建（terser 静态压缩 → dist/）
npm run build
rsync -avz dist/ user@your-server.com:/var/www/xingyu-h5/dist/
```

#### 步骤4：配置SSL（Let's Encrypt）

```bash
# 安装Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d xingyu.app -d www.xingyu.app

# 自动续期
sudo certbot renew --dry-run
```

---

## 🌍 域名配置

### DNS设置

#### Vercel/Netlify

```
类型: CNAME
名称: @
值: cname.vercel-dns.com (或你的Netlify域名)
```

#### 传统服务器

```
类型: A
名称: @
值: 你的服务器IP地址

类型: CNAME
名称: www
值: @
```

---

## 🔐 环境变量

### 前端环境变量

前端为纯静态页面，无构建期环境变量注入：

- API 地址：前端写死同源相对路径 `/api/v1/...`（生产由 nginx 反代 `backend:8000`；本地联调可用 `npx vite` 开发服务器，其 proxy 会自动把 `/api` 转发到 `localhost:8000`）
- 统计 ID：直接写在页面 script 中（参见根目录 `.env.example` 的 GA_ID / BAIDU_ANALYTICS_ID 说明）

### 后端环境变量

创建 `backend/.env`（生产环境）：

```bash
# 数据库
DATABASE_URL=postgresql://user:password@host:port/dbname

# 密钥
SECRET_KEY=your-secret-key-here

# 环境
DEBUG=False
ENVIRONMENT=production

# 第三方服务
OPENAI_API_KEY=your-openai-key
```

---

## 🔍 故障排查

### 常见问题

#### 1. 页面404

**原因**：路由配置错误

**解决**：
- Vercel/Netlify：检查 `vercel.json` 或 `netlify.toml`
- Nginx：检查 `try_files` 配置

#### 2. 静态资源加载失败

**原因**：路径错误

**解决**：
```bash
# 检查文件路径
ls -la h5/css/
ls -la h5/js/
```

#### 3. CORS错误

**原因**：跨域请求被阻止

**解决**：在 `backend/.env` 中把前端来源加入 `BACKEND_CORS_ORIGINS`（精确白名单，不要用 `["*"]` + `allow_credentials=True`，该组合在 CORS 规范下无效且过宽）：

```bash
BACKEND_CORS_ORIGINS=["https://xingyu.app","http://localhost:8888"]
```

CORS 中间件已在 `app/main.py` 中配置，无需改代码。

#### 4. 性能问题

**诊断**：
```bash
# 使用Lighthouse测试
# Chrome DevTools → Lighthouse → Generate report
```

**优化**：
- 启用Gzip压缩
- 使用CDN
- 图片懒加载（已实现）
- 代码分割

---

## 📊 监控和日志

### Vercel Analytics

```bash
# 在Vercel控制台启用Analytics
# 查看访问量、性能指标
```

### Google Analytics

```html
<!-- 在 h5/index.html 中添加 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=UA-XXXXXXXXX-X"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'UA-XXXXXXXXX-X');
</script>
```

---

## 🔄 CI/CD

### GitHub Actions（已配置）

仓库已包含 `.github/workflows/deploy.yml`：push 到 `main` 时通过 amondnet/vercel-action 部署（需在仓库 Secrets 配置 `VERCEL_TOKEN` / `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID`）。根目录 `vercel.json` 定义了 `npm run build` + 仅发布 `dist/` 目录。手动部署可执行 `npm run deploy`。

---

## ✅ 部署检查清单

### 部署前

- [ ] 代码已提交到Git
- [ ] 测试所有功能正常
- [ ] 运行Lighthouse测试（目标：>90分）
- [ ] 检查控制台无错误
- [ ] 优化图片资源

### 部署后

- [ ] 检查网站可访问
- [ ] 测试所有页面链接
- [ ] 测试所有测算工具
- [ ] 检查移动端显示
- [ ] 验证SSL证书
- [ ] 配置域名DNS
- [ ] 设置监控和告警

---

## 📞 支持

如有问题，请联系：

- **Email**: rourou@xingyu.app
- **GitHub Issues**: [提交问题](https://github.com/kkkkkkacie/xingyu-h5/issues)

---

**最后更新**: 2026-12-31
**维护者**: 肉肉
