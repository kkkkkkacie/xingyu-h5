# 星语App - 星盘功能实现方案

## 📊 测测app星盘功能分析

### 一、功能清单

测测app的星盘功能包含以下类型：

| 星盘类型 | 功能描述 | 复杂度 |
|---------|---------|--------|
| **本命盘** | 个人出生星盘，分析性格天赋 | ⭐⭐⭐ |
| **行运盘** | 当前行星影响，看短期运势 | ⭐⭐⭐⭐ |
| **次限盘** | 心理发展，人生阶段分析 | ⭐⭐⭐⭐ |
| **三限盘** | 月度运势，事件时间预测 | ⭐⭐⭐⭐ |
| **太阳弧盘** | 精确事件预测 | ⭐⭐⭐⭐⭐ |
| **比较盘** | 两人星盘对比 | ⭐⭐⭐ |
| **组合盘** | 关系中点盘 | ⭐⭐⭐⭐ |
| **马克思盘** | 关系复合盘 | ⭐⭐⭐⭐⭐ |
| **时空盘** | 关系合成盘 | ⭐⭐⭐⭐ |

---

### 二、技术原理

#### 核心计算流程

```
用户输入（生日+时间+地点）
         ↓
    1. 时区转换 → UTC时间
         ↓
    2. 历书时转换 → ET时间
         ↓
    3. 行星位置计算（Swiss Ephemeris）
         ↓
    4. 宫位系统计算（Placidus等）
         ↓
    5. 相位计算（行星角度关系）
         ↓
    6. 生成星盘图表 + 解读
```

#### 关键技术点

**1. 精确天文计算**
- **库**：Swiss Ephemeris（瑞士星历）
- **精度**：±1角秒
- **语言**：C/C++核心，有JavaScript绑定
- **数据**：星历表文件（.se1，约300MB）

**2. 时区和地理位置**
```javascript
// 北京时间 → UTC
UTC = LocalTime - 8

// 经纬度影响
Ascendant计算需要地理纬度
```

**3. 宫位系统**
- Placidus（普拉西德）- 最常用
- Whole Sign（整宫制）- 古典占星
- Koch, Porphyry, Regiomontanus等

**4. 相位系统**
- 主要相位：0°、60°、90°、120°、180°
- 容许度：±8-10°
- 入相/出相判断

---

### 三、实现方案对比

#### 方案A：简化版（已实现）

**优点**：
- ✅ 纯前端，无服务器依赖
- ✅ 加载快，性能好
- ✅ 易于维护
- ✅ 适合快速原型

**缺点**：
- ❌ 精度较低（±3-5度）
- ❌ 功能有限（本命盘+基础解读）
- ❌ 无专业级功能（次限、三限等）

**适用场景**：
- 娱乐占星
- 教学演示
- 快速原型

#### 方案B：专业版（推荐生产环境）

**技术栈**：
```
前端：HTML/CSS/JavaScript
后端：Node.js/Python
计算库：Swiss Ephemeris
```

**架构**：
```
用户 → 前端界面 → API请求 → 后端计算 → 返回结果
                        ↓
                   Swiss Ephemeris
                        ↓
                   星历数据库
```

**优点**：
- ✅ 高精度（±1角秒）
- ✅ 完整功能（所有星盘类型）
- ✅ 专业级解读
- ✅ 可扩展性强

**缺点**：
- ❌ 需要后端服务器
- ❌ 实现复杂度高
- ❌ 星历数据文件大

---

### 四、已实现功能（简化版）

#### 文件清单

```
h5/js/
├── astro-chart-data.js      # 占星数据（行星、星座、宫位、相位）
└── astro-chart-calc.js      # 简化计算算法
```

#### 功能清单

**1. 天文计算**
- ✅ 儒略日计算
- ✅ 太阳位置（精度±1度）
- ✅ 月亮位置（精度±2度）
- ✅ 其他行星位置（精度±3-5度）
- ✅ 上升星座计算
- ✅ 中天计算
- ✅ 宫位系统（Placidus简化版）

**2. 星盘类型**
- ✅ 本命盘（Natal Chart）
- ✅ 行运盘（Transit Chart）
- ⏳ 次限盘（可扩展）
- ⏳ 合盘（可扩展）

**3. 相位系统**
- ✅ 主要相位（合、六分、四分、三分、对分）
- ✅ 容许度计算
- ✅ 相位解读

**4. 解读系统**
- ✅ 本命盘三巨头解读
- ✅ 行运相位解读
- ✅ 性格分析

---

### 五、使用示例

```javascript
// 1. 生成本命盘
const birthData = {
    year: 1990,
    month: 6,
    day: 15,
    hour: 14,
    minute: 30,
    latitude: 39.9,    // 北京纬度
    longitude: 116.4  // 北京经度
};

const natalChart = generateNatalChart(birthData);

// 2. 查看结果
console.log(`上升星座：${natalChart.ascendant.name}`);
console.log(`太阳星座：${natalChart.planets.sun.sign}`);
console.log(`月亮星座：${natalChart.planets.moon.sign}`);

// 3. 生成行运盘
const transitChart = generateTransitChart(
    natalChart,
    2026, 3, 18  // 今天
);

// 4. 获取解读
const interpretation = getChartInterpretation(natalChart);
```

---

### 六、生产环境建议

#### 推荐方案：混合架构

**阶段1：MVP（当前）**
- 使用简化版算法
- 纯前端实现
- 提供基础本命盘+行运盘

**阶段2：增强版（3个月内）**
- 集成Swiss Ephemeris WASM版本
- 提升精度到±0.5度
- 添加次限盘、三限盘

**阶段3：专业版（6个月内）**
- 后端API服务
- 完整星历数据库
- 所有星盘类型
- 专业解读系统

#### 技术选型

**前端**：
- React/Vue.js
- D3.js绘制星盘图表
- Canvas/SVG可视化

**后端**：
- Node.js + Express
- Python + Flask/FastAPI

**计算库**：
- Swiss Ephemeris（C++核心）
- swisseph-js（JavaScript绑定）
- swissephemetry（Python绑定）

**数据库**：
- PostgreSQL（用户数据）
- Redis（缓存计算结果）

---

### 七、与测测app对比

| 功能 | 测测app | 星语简化版 | 星语专业版（推荐） |
|------|---------|-----------|-------------------|
| 本命盘 | ✅ 精确 | ✅ 基础 | ✅ 精确 |
| 行运盘 | ✅ 精确 | ✅ 基础 | ✅ 精确 |
| 次限盘 | ✅ | ⏳ 可扩展 | ✅ 精确 |
| 三限盘 | ✅ | ⏳ 可扩展 | ✅ 精确 |
| 合盘 | ✅ | ⏳ 可扩展 | ✅ 精确 |
| 精度 | ±1角秒 | ±3-5度 | ±1角秒 |
| 计算速度 | 快 | 快 | 快 |
| 数据来源 | Swiss E. | 简化算法 | Swiss E. |
| 服务器 | 需要 | 不需要 | 需要 |
| 免费程度 | 部分收费 | 完全免费 | 可选收费 |

---

### 八、资源清单

#### 开源库

1. **Swiss Ephemeris**
   - 官网：https://www.astro.com/swisseph/
   - GitHub：https://github.com/jplewis/swisseph-js
   - 文档：https://www.astro.com/swisseph/swephinfo_e.htm

2. **JavaScript绑定**
   - swisseph-js：https://github.com/mattkrick/swisseph-js
   - SwissEphetry（Python）：https://pypi.org/project/swissephemetry/

3. **可视化库**
   - D3.js：https://d3js.org/
   - Chart.js：https://www.chartjs.org/

#### 学习资源

1. **占星学基础**
   - [占星骰子懒人包](https://amethyst100.com/astrodice/)
   - [豆瓣占星小组](https://www.douban.com/group/astrology/)

2. **技术教程**
   - [行星位置计算原理](https://zhuanlan.zhihu.com/p/36849337)
   - [星盘API开发](https://blog.csdn.net/xingpanvip/article/details/157773800)

3. **Swiss Ephemeris教程**
   - [Swiss E. Node.js](https://blog.csdn.net/gitblog_00582/article/details/141237099)
   - [Swiss E. 项目教程](https://blog.csdn.net/gitblog_00482/article/details/141212868)

---

### 九、结论

#### 能否复刻测测app的星盘功能？

**答案：可以！** ✅

**建议实现路径**：

1. **MVP阶段**（当前已完成）
   - 使用简化算法
   - 实现基础本命盘+行运盘
   - 纯前端，快速上线

2. **增强阶段**（3个月内）
   - 集成Swiss Ephemeris WASM
   - 提升精度
   - 添加次限、三限盘

3. **专业阶段**（6个月内）
   - 后端API服务
   - 完整星历数据库
   - 所有星盘类型
   - 专业解读系统

**优势**：
- ✅ 原理公开，无知识产权问题
- ✅ 开源库成熟，技术可行
- ✅ 可以做出差异化（UI、解读、价格）

**市场机会**：
- 测测app部分功能收费
- 星语可以完全免费+广告变现
- 或者推出VIP会员解锁高级功能

---

## 📚 参考来源

- [Swiss Ephemeris 官网](https://www.astro.com/swisseph/)
- [测测app - 应用宝](https://sj.qq.com/appdetail/com.xxwolo.cc5)
- [行星位置计算原理](https://zhuanlan.zhihu.com/p/36849337)
- [星盘API开发](https://blog.csdn.net/xingpanvip/article/details/157773800)
- [Astrolog 6.4源码解析](https://blog.csdn.net/weixin_29323977/article/details/149728136)

---

**Created**: 2026-03-18
**Version**: 1.0.0
