# 星语H5 - 项目状态

> 最后更新: 2026-12-31（全项目审计 + 优化完成，见 CHANGELOG v2.3.1）

## 当前架构

**纯H5静态网页** - 无需构建，直接运行

```
xingyu-h5/
├── h5/              # 主要产品 - H5前端
│   ├── index.html   # 首页
│   ├── tools/       # 11个命理工具（第12个"每日运势"在 fortune/）
│   ├── js/          # JavaScript模块
│   └── css/         # 样式文件
├── backend/         # Python后端 (可选)
├── docs/            # 文档
│   ├── 归档报告/    # 项目报告
│   └── _archived/   # 已归档的旧文档
├── scripts/         # 工具脚本
└── tests/           # 测试文件
```

## 快速启动

```bash
cd /Users/test/AI中心/05-项目空间/xingyu-h5
npm start
```

**访问地址**: http://localhost:8888

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | 纯HTML/CSS/JavaScript |
| 后端 | Python FastAPI (可选) |
| 服务 | Python http.server |

## 命理工具列表

| 工具 | 文件 | 状态 |
|------|------|------|
| 生辰八字 | tools/bazi.html | ✅ |
| 塔罗占卜 | tools/tarot.html | ✅ |
| 梅花易数 | tools/meihua.html | ✅ |
| 紫微斗数 | tools/ziwei.html | ✅ |
| 西洋星盘 | tools/astro-chart.html | ✅ |
| 抽签 | tools/draw.html | ✅ |
| 桃花运势 | tools/peach.html | ✅ |
| 祈福 | tools/prayer.html | ✅ |
| 黄历 | tools/calendar.html | ✅ |
| 抛硬币 | tools/coin.html | ✅ |
| 星骰 | tools/stardice.html | ✅ |
| 每日运势 | fortune/index.html | ✅ |

## 注意事项

1. **docs/_archived/** 目录包含旧架构的文档，仅供参考
2. 项目已从 React SPA 重构为纯H5，旧配置已清理
3. 后端服务是可选的，核心功能可离线运行

---
**版本**: v2.3.1
