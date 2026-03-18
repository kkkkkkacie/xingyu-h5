# 星语App - 性能和安全优化指南

> 本文档记录了星语App的性能优化和安全配置

## 🔒 安全配置

### 1. 响应头安全
已在 `SecurityHeadersMiddleware` 中配置以下安全响应头：

- `X-Content-Type-Options: nosniff` - 防止MIME类型混淆
- `X-Frame-Options: DENY` - 防止点击劫持
- `X-XSS-Protection: 1; mode=block` - XSS保护
- `Strict-Transport-Security` - 强制HTTPS
- `Content-Security-Policy` - 内容安全策略
- `Permissions-Policy` - 权限策略

### 2. 速率限制
- 默认：每分钟100个请求
- 超限返回HTTP 429
- 自动清理过期记录

### 3. 密码安全
- 使用bcrypt加密（默认轮次12）
- 最小密码长度：6字符
- JWT Token有效期：7天

### 4. CORS配置
- 仅允许信任的域名
- 生产环境需配置具体域名
- 禁用通配符 `*`

## ⚡ 性能优化

### 1. Redis缓存
- 命盘计算结果缓存24小时
- 用户命盘列表缓存1小时
- 自动缓存失效机制

### 2. 数据库优化
```python
# 使用索引
User.username (unique index)
User.email (unique index)
Astrolabe.user_id (index)

# 查询优化
使用 filter().all() 而非 all()
使用 select_related/prefetch_related 减少查询
```

### 3. API性能
- 响应时间监控（X-Process-Time头）
- 慢请求日志（>1秒）
- 请求ID追踪

### 4. 前端优化
```bash
# 构建优化
npm run build

# 启用Gzip压缩
# 使用CDN
# 代码分割
```

## 📊 监控指标

### 应用监控
- 请求响应时间
- 错误率
- 慢查询检测
- 缓存命中率

### 日志记录
- 应用日志：`logs/app.log`（10MB轮转，保留10个）
- 错误日志：`logs/error.log`（10MB轮转，保留10个）
- 日志级别：可配置

### 健康检查
```bash
curl http://localhost:8000/health
# 返回: {"status": "healthy"}
```

## 🔧 性能调优建议

### 数据库
1. 添加查询索引
2. 使用连接池
3. 定期VACUUM（PostgreSQL）

### Redis
1. 设置最大内存限制
2. 配置淘汰策略
3. 监控内存使用

### 应用
1. 异步处理长时间任务
2. 批量操作优化
3. 静态资源CDN

### 安全
1. 定期更新依赖
2. 使用HTTPS
3. 启用防火墙
4. 定期备份数据

## 🚀 部署检查清单

### 上线前检查
- [ ] 更改所有默认密钥
- [ ] 配置HTTPS
- [ ] 设置正确的CORS
- [ ] 启用速率限制
- [ ] 配置日志监控
- [ ] 设置数据库备份
- [ ] 测试健康检查
- [ ] 配置告警通知

### 性能测试
```bash
# 使用Apache Bench测试
ab -n 1000 -c 10 http://localhost:8000/api/v1/astrolabe/calculate

# 使用wrk测试
wrk -t12 -c400 -d30s http://localhost:8000/api/v1/astrolabe/calculate
```

### 安全扫描
```bash
# 使用bandit扫描Python代码
pip install bandit
bandit -r backend/

# 使用safety检查依赖漏洞
pip install safety
safety check
```

## 📈 扩展性建议

### 水平扩展
- 使用Nginx负载均衡
- 部署多个应用实例
- 使用PostgreSQL主从复制

### 垂直扩展
- 增加服务器资源
- 优化数据库查询
- 增加缓存大小

### 微服务化
- 拆分用户服务
- 拆分命盘计算服务
- 使用消息队列
