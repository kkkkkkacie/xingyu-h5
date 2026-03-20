# 星语H5 - 前端API调用文档

> **版本**：v2.3.0
> **更新**：2026-03-20
> **状态**：已实现

---

## 概述

本文档描述星语H5前端与后端API的交互规范。

### API基础信息

| 配置项 | 值 |
|-------|-----|
| **生产URL** | `https://xingyu.app/api/v1` |
| **开发URL** | `http://localhost:8000/api/v1` |
| **认证方式** | Bearer Token (JWT) |
| **超时时间** | 10秒 |
| **重试次数** | 3次 |

### 后端API文档

- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

---

## 认证接口

### POST /auth/register

用户注册

**请求体**:
```json
{
  "username": "string (3-20字符)",
  "email": "string (邮箱格式)",
  "password": "string (6-50字符)"
}
```

**响应**:
```json
{
  "id": 1,
  "username": "testuser",
  "email": "test@example.com",
  "created_at": "2026-03-20T00:00:00Z"
}
```

### POST /auth/login

用户登录，获取JWT Token

**请求体**:
```json
{
  "username": "string",
  "password": "string"
}
```

**响应**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 604800
}
```

**前端调用示例**:
```javascript
// 登录后保存token
async function login(username, password) {
  const response = await fetch('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username, password })
  });

  if (!response.ok) throw new Error('登录失败');

  const data = await response.json();
  localStorage.setItem('xingyu:token', data.access_token);
  return data;
}
```

---

## 运势接口

### GET /daily/{zodiac}

获取今日运势

**参数**:
- `zodiac` (path): 星座名称（白羊座、金牛座、...、双鱼座）

**响应**:
```json
{
  "date": "2026-03-20",
  "zodiac": "白羊座",
  "overall_score": 85,
  "categories": {
    "love": {
      "score": 90,
      "description": "感情运势极佳，单身者有望遇到心仪对象"
    },
    "career": {
      "score": 80,
      "description": "工作顺利，适合推进重要项目"
    },
    "wealth": {
      "score": 85,
      "description": "财运平稳，有意外收获的可能"
    },
    "health": {
      "score": 75,
      "description": "注意休息，避免过度劳累"
    }
  },
  "lucky": {
    "color": "红色",
    "number": 7,
    "direction": "东方",
    "item": "水晶"
  },
  "advice": "今天适合大胆行动，把握机遇！"
}
```

### GET /weekly/{zodiac}

获取本周运势

**参数**:
- `zodiac` (path): 星座名称

**响应**:
```json
{
  "week_start": "2026-03-16",
  "week_end": "2026-03-22",
  "zodiac": "白羊座",
  "overall_score": 82,
  "daily_forecasts": [
    { "date": "2026-03-16", "score": 80, "highlight": "..." },
    { "date": "2026-03-17", "score": 85, "highlight": "..." }
  ]
}
```

### GET /chinese-zodiac/{animal}

获取生肖运势

**参数**:
- `animal` (path): 生肖（鼠、牛、...、猪）

---

## 命理接口

### POST /bazi/calculate

计算八字排盘

**请求体**:
```json
{
  "birth_date": "1990-06-15",
  "birth_hour": 6,
  "gender": "男"
}
```

**响应**:
```json
{
  "four_pillars": {
    "year": { "gan": "庚", "zhi": "午", "nayin": "路旁土" },
    "month": { "gan": "壬", "zhi": "午", "nayin": "杨柳木" },
    "day": { "gan": "甲", "zhi": "子", "nayin": "海中金" },
    "hour": { "gan": "己", "zhi": "巳", "nayin": "大林木" }
  },
  "wuxing": {
    "counts": { "金": 2, "木": 1, "水": 2, "火": 3, "土": 0 },
    "missing": ["土"],
    "dominant": "火"
  },
  "dayun": [
    { "age": "1-10", "gan": "癸", "zhi": "未" }
  ],
  "analysis": "..."
}
```

### POST /tarot/draw

塔罗抽牌

**请求体**:
```json
{
  "spread_type": "celtic_cross",
  "question": "我的事业发展如何？"
}
```

**响应**:
```json
{
  "spread_type": "celtic_cross",
  "cards": [
    {
      "position": "现状",
      "card": "愚者",
      "reversed": false,
      "meaning": "新的开始，冒险精神"
    },
    {
      "position": "挑战",
      "card": "死神",
      "reversed": true,
      "meaning": "抗拒改变，无法放手"
    }
  ],
  "summary": "整体解读..."
}
```

### GET /astrolabe/calculate

星盘计算

**参数**:
- `birth_date` (query): 出生日期
- `birth_time` (query): 出生时间
- `latitude` (query): 纬度
- `longitude` (query): 经度

---

## 用户接口

### GET /users/me

获取当前用户信息

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "id": 1,
  "username": "testuser",
  "email": "test@example.com",
  "level": 5,
  "experience": 1200,
  "checkin_days": 30,
  "created_at": "2026-01-01T00:00:00Z"
}
```

### POST /checkin

每日签到

**响应**:
```json
{
  "success": true,
  "consecutive_days": 7,
  "reward": {
    "experience": 10,
    "points": 5
  }
}
```

---

## 错误响应

所有API错误返回统一格式：

```json
{
  "detail": "错误描述信息"
}
```

### 常见HTTP状态码

| 状态码 | 说明 |
|-------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权（未登录或token过期） |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 422 | 参数验证失败 |
| 429 | 请求过于频繁（触发速率限制） |
| 500 | 服务器内部错误 |

### 速率限制

- **限制**: 每IP 100次请求/60秒
- **超限响应**: HTTP 429
- **响应头**: `Retry-After: <seconds>`

---

## 前端调用封装

### 基础API工具函数

```javascript
// h5/js/utils/api-client.js

const API_BASE = window.location.hostname === 'localhost'
  ? 'http://localhost:8000/api/v1'
  : 'https://xingyu.app/api/v1';

/**
 * API请求封装
 * @param {string} endpoint - API端点
 * @param {Object} options - fetch选项
 * @returns {Promise<any>} 响应数据
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  };

  // 添加认证token
  const token = localStorage.getItem('xingyu:token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      if (response.status === 401) {
        // Token过期，清除并跳转登录
        localStorage.removeItem('xingyu:token');
        throw new Error('请重新登录');
      }

      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || `请求失败: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('API Request Failed:', error);
    throw error;
  }
}

// 便捷方法
const api = {
  get: (endpoint) => apiRequest(endpoint),
  post: (endpoint, data) => apiRequest(endpoint, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  put: (endpoint, data) => apiRequest(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  delete: (endpoint) => apiRequest(endpoint, {
    method: 'DELETE'
  })
};

// 导出
window.XingyuAPI = api;
```

### 使用示例

```javascript
// 获取今日运势
const fortune = await XingyuAPI.get('/daily/白羊座');
console.log(fortune.overall_score);

// 八字计算
const bazi = await XingyuAPI.post('/bazi/calculate', {
  birth_date: '1990-06-15',
  birth_hour: 6,
  gender: '男'
});

// 签到
const checkin = await XingyuAPI.post('/checkin');
```

---

## CORS配置

后端已配置CORS，支持以下来源：

- `http://localhost:5173` (Vite开发服务器)
- `http://localhost:8888` (预览服务器)
- `http://127.0.0.1:5173`
- `http://127.0.0.1:8888`
- `https://xingyu.app` (生产环境)

---

## 版本历史

| 版本 | 日期 | 变更 |
|-----|------|------|
| v2.3.0 | 2026-03-20 | 添加前端API文档 |
| v2.2.0 | 2026-03-19 | 后端API完善 |

---

*最后更新：2026-03-20*
