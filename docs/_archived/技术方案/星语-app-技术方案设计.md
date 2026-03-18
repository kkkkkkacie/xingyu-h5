# 📱 占卜类App技术方案设计

**项目代号**：星语
**对标产品**：测测
**设计日期**：2026-03-05

---

## 🎯 功能需求分析

### 核心功能拆解

| 功能 | 复杂度 | 优先级 | 说明 |
|------|--------|--------|------|
| **星座** | ⭐⭐ | P0 | 12星座运势、性格分析 |
| **星盘** | ⭐⭐⭐⭐ | P0 | 出生星盘、三王、宫位、相位 |
| **生辰** | ⭐⭐ | P0 | 八字排盘、五行分析 |
| **合盘** | ⭐⭐⭐⭐⭐ | P1 | 关系合盘、比较盘 |
| **星宿** | ⭐⭐⭐ | P1 | 二十八星宿、吉凶 |
| **紫微** | ⭐⭐⭐⭐⭐ | P1 | 紫微斗数、宫位飞星 |
| **政余** | ⭐⭐⭐⭐ | P2 | 七政四余、命盘分析 |
| **生辰历** | ⭐⭐⭐ | P2 | 农历转换、节气计算 |
| **紫薇历** | ⭐⭐⭐ | P2 | 历法计算 |
| **政余历** | ⭐⭐⭐ | P2 | 历法计算 |
| **星骰** | ⭐⭐⭐ | P2 | 随机占卜 |
| **智慧卡** | ⭐⭐ | P2 | 塔罗牌、神谕卡 |

---

## 🛠️ 可用开源项目

### ✅ 推荐直接使用的库

#### 1. **iztro** - 紫微斗数 ⭐⭐⭐⭐⭐
- **GitHub**: https://github.com/SylarLong/iztro
- **语言**: TypeScript/JavaScript
- **功能**:
  - ✅ 紫微斗数完整排盘
  - ✅ 宫位、星耀、运限计算
  - ✅ 多语言支持
  - ✅ 可直接集成到Web项目
- **使用方式**: `npm install @iztro/core`

#### 2. **suanming** - AI命理平台 ⭐⭐⭐⭐⭐
- **GitHub**: https://github.com/patdelphi/suanming
- **语言**: Python
- **功能**:
  - ✅ 八字排盘
  - ✅ 紫微斗数
  - ✅ 易经占卜
  - ✅ AI解读
  - ✅ Docker部署
- **可复用**: 前端UI、算法库

#### 3. **周文王占卜系统** ⭐⭐⭐⭐
- **GitHub**: https://github.com/XIAOEEN/lifeline-k
- **功能**:
  - ✅ 八字推命
  - ✅ 六爻卜卦
  - ✅ 奇门遁甲
  - ✅ 人生K线图
  - ✅ AI集成
- **可复用**: 算法、UI设计

### 🔧 需要自己开发的模块

| 模块 | 技术选型 | 参考项目 |
|------|----------|----------|
| **星盘绘制** | SVG/D3.js | astrochart, astrology-segment |
| **合盘计算** | TypeScript | 自研（基于星盘） |
| **星宿系统** | Python/JS | 参考天文算法库 |
| **政余系统** | Python | 自研（参考古籍） |
| **历法系统** | Python | lunardate, calendra |
| **星骰系统** | JavaScript | 自研（随机算法） |
| **智慧卡** | JavaScript/HTML | tarot-js |

---

## 🏗️ 技术架构设计

### 前端架构

```
┌─────────────────────────────────────────────┐
│                   Web/Mobile App             │
│  ┌───────────┐ ┌─────────┐ ┌───────────┐     │
│  │ React/Vue │ │  Flutter │ │   RN      │     │
│  └───────────┘ └─────────┘ └───────────┘     │
└─────────────────────────────────────────────┘
                      ↕
┌─────────────────────────────────────────────┐
│              API Gateway + CDN              │
└─────────────────────────────────────────────┘
                      ↕
┌─────────────────────────────────────────────┐
│                   Backend                    │
│  ┌──────────────────────────────────────┐  │
│  │  Python FastAPI / Node.js Koa         │  │
│  └──────────────────────────────────────┘  │
│                      ↕                     │
│  ┌──────────────┐  ┌──────────────┐      │
│  │  算法服务层   │  │  数据存储层   │      │
│  │  - 排盘      │  │  PostgreSQL  │      │
│  │  - 计算      │  │  Redis       │      │
│  │  - 历法      │  │  MongoDB     │      │
│  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────┘
```

### 技术栈推荐

#### 前端
- **Web框架**: React + TypeScript + Vite
- **UI库**: shadcn/ui, Ant Design Mobile
- **绘图**: D3.js, ECharts, Konva.js
- **状态管理**: Zustand / Redux
- **移动端**: React Native / Flutter

#### 后端
- **语言**: Python 3.10+ / Node.js 18+
- **框架**: FastAPI / Koa
- **数据库**: PostgreSQL (主) + Redis (缓存)
- **ORM**: SQLAlchemy / Prisma

#### 核心库
```json
{
  "紫微斗数": "iztro (@iztro/core)",
  "八字": "bazi (suanming)",
  "星盘": "astrology-segment",
  "历法": "lunardate, calendra",
  "塔罗牌": "tarot-js"
}
```

---

## 📦 模块化设计

### 1. 基础模块（Phase 1）

#### 1.1 通用模块
```typescript
// 基础算法库
├── calendar/          // 历法模块
│   ├── lunar.ts        // 农历转换
│   ├── solar.ts        // 阳历转换
│   └── constants.ts    // 节气、干支
├── astrology/         // 占星学模块
│   ├── zodiac.ts       // 12星座
│   ├── planet.ts       // 行星位置
│   ├── house.ts        // 宫位系统
│   └── aspect.ts       // 相位计算
└── utils/             // 工具模块
    ├── date.ts        // 日期处理
    └── math.ts        // 数学计算
```

#### 1.2 功能模块
```python
# 后端算法模块
├── ziwei/             # 紫微斗数
│   ├── chart.py       # 排盘
│   ├── star.py        # 星曜
│   └── palace.py      # 官位
├── bazi/              # 八字
│   ├── chart.py       # 排盘
│   ├── shishen.py     # 十神
│   └── element.py     # 五行
├── tarot/             # 塔罗牌
│   ├── deck.py        # 牌组
│   └── spread.py      # 抽牌
└── astrology/         # 星盘
    ├── chart.py       # 排盘
    ├── aspect.py      # 相位
    └── synastry.py    # 合盘
```

---

## 🎨 前端界面设计

### 主要页面结构

```
┌─────────────────────────────────────────┐
│  首页                                    │
│  - 今日运势轮播                          │
│  - 功能入口（9大功能）                   │
│  - 推荐内容                             │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│  星盘详情页                              │
│  - SVG星盘图                             │
│  - 行星列表                             │
│  - 宫位信息                              │
└─────────────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│  合盘结果页                              │
│  - 双人星盘对比                          │
│  - 相位分析                              │
│  - 关系解读                              │
└─────────────────────────────────────────┘
```

---

## 🗺️ 开发路线图

### Phase 1: MVP（最小可行产品）
**时间**: 2-3个月
**功能**:
- ✅ 星座运势（12星座）
- ✅ 星盘生成
- ✅ 基础八字排盘
- ✅ 用户系统

### Phase 2: 核心功能
**时间**: 3-4个月
**功能**:
- ✅ 紫微斗数完整版
- ✅ 合盘计算
- ✅ 星宿系统
- ✅ 历法系统

### Phase 3: 高级功能
**时间**: 2-3个月
**功能**:
- ✅ 政余系统
- ✅ 星骰占卜
- ✅ 智慧卡（塔罗）
- ✅ 社区互动

### Phase 4: AI增强
**时间**: 2-3个月
**功能**:
- ✅ AI解读
- ✅ 个性化推荐
- ✅ 智能客服

---

## 💡 技术亮点

### 1. 算法复用
- **紫微斗数**: 直接使用 `iztro` 库
- **八字/紫微**: 参考 `suanming` 算法
- **星盘绘制**: 使用 D3.js/ECharts

### 2. 性能优化
- **缓存**: Redis缓存计算结果
- **CDN**: 静态资源加速
- **预计算**: 常用排盘预生成

### 3. 可扩展性
- **模块化**: 各功能独立模块
- **API优先**: 前后端分离
- **微服务**: 可拆分为微服务

---

## 📊 数据库设计

### 核心表结构

```sql
-- 用户表
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    nickname VARCHAR(100),
    birth_date DATE,
    birth_time TIME,
    birth_location GEOGRAPHY(POINT),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 排盘记录表
CREATE TABLE charts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    chart_type VARCHAR(20), -- zodiac, astrology, ziwei, bazi
    chart_data JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 合盘记录表
CREATE TABLE synastry (
    id BIGSERIAL PRIMARY KEY,
    user1_id BIGINT REFERENCES users(id),
    user2_id BIGINT REFERENCES users(id),
    synastry_data JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🚀 快速启动方案

### 方案A: 全栈自研
- **优点**: 完全掌控，可定制
- **缺点**: 开发周期长
- **时间**: 8-12个月

### 方案B: 混合开发（推荐）
- **优点**: 快速上线，部分使用开源
- **缺点**: 需要整合多个库
- **时间**: 4-6个月

### 方案C: 基于suanming改造
- **优点**: 现成框架，功能完整
- **缺点**: 需要理解和修改代码
- **时间**: 3-5个月

---

## 📦 推荐的技术组合

### 前端
```json
{
  "框架": "React + TypeScript",
  "UI库": "shadcn/ui",
  "图表": "ECharts",
  "SVG绘图": "D3.js"
}
```

### 后端
```json
{
  "语言": "Python 3.10+",
  "框架": "FastAPI",
  "占卜库": "iztro (紫微)",
  "数据库": "PostgreSQL + Redis"
}
```

### 可直接集成的开源库
```bash
# 紫微斗数
npm install @iztro/core

# 星盘计算
npm install astrology-segment

# 历法转换
pip install lunardate

# 塔罗牌
npm install tarot-js
```

---

## 🎯 下一步行动

### 立即可做:
1. ✅ 研究 `iztro` 库的使用
2. ✅ Fork `suanming` 项目研究算法
3. ✅ 设计数据库模型
4. ✅ 搭建基础项目框架

### 本周完成:
1. ⏳ 确定技术栈选型
2. ⏳ 搭建开发环境
3. ⏳ 实现MVP功能列表
4. ⏳ UI原型设计

---

**生成者**: Claude Code (Sonnet 4.6)
**日期**: 2026-03-05
**版本**: v1.0
