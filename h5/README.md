# H5前端目录

## 📱 星语H5 - 主要产品

纯HTML/CSS/JavaScript实现的命理测算H5应用。

### 目录结构

```
h5/
├── index.html           # 主入口 - 首页
├── about.html           # 关于页面
├── privacy.html         # 隐私政策
├── terms.html           # 服务条款
│
├── css/                 # 样式文件
│   └── style.css        # 主样式
│
├── js/                  # JavaScript模块
│   ├── main.js          # 主逻辑
│   ├── api.js           # API调用
│   └── utils.js         # 工具函数
│
├── fortune/             # 命理测算核心模块
│   ├── astro.js         # 紫微斗数排盘
│   ├── bazi.js          # 八字推命
│   ├── astro-chart.js   # 西洋星盘
│   └── match.js         # 合盘计算
│
├── assets/              # 静态资源
│   └── images/          # 图片资源
│
└── tools/               # 测算工具
    ├── test-*.html      # 各种测试页面
    └── *.py             # Python测试脚本
```

### 核心功能

| 功能 | 文件 | 说明 |
|------|------|------|
| 紫微斗数 | fortune/astro.js | 十二宫位、星曜布局 |
| 八字推命 | fortune/bazi.js | 天干地支、五行分析 |
| 西洋星盘 | fortune/astro-chart.js | 太阳、月亮、上升 |
| 合婚配对 | fortune/match.js | 紫微合婚、八字合婚 |

### 快速启动

```bash
cd h5
python3 -m http.server 8888
# 访问: http://localhost:8888
```

### 测试页面

- test-bazi.html - 八字测算测试
- test-astro-*.html - 星盘测试
- test-all-functions.html - 全功能测试

### 依赖

- iztro (紫微斗数库)
- lodash (工具库)
- 无需构建，直接运行
