# 星语H5 - 命理测算平台

> 纯H5实现 | 轻量快速 | 12个命理工具 | 开源免费

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub release](https://img.shields.io/github/v/release/kkkkkkacie/xingyu-h5)](https://github.com/kkkkkkacie/xingyu-h5/releases)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

---

## ✨ 特性

- 🎯 **12个命理工具** - 八字、塔罗、紫微斗数等
- ⚡ **纯H5实现** - 无需构建，直接运行
- 📱 **移动优先** - 响应式设计，完美适配手机
- 🚀 **性能优化** - 首屏加载<2秒，懒加载、虚拟列表
- 💾 **历史记录** - LocalStorage存储，无需后端
- 📤 **一键分享** - 生成精美海报，分享到社交媒体

---

## 🚀 快速开始

### 在线访问

[https://xingyu.app](https://xingyu.app)（站点部署中；源码已开源）

### 本地运行

```bash
# 克隆项目
git clone https://github.com/kkkkkkacie/xingyu-h5.git
cd xingyu-h5

# 安装依赖（可选）
npm install

# 启动开发服务器
npm start

# 访问 http://localhost:8888
```

---

## 📦 安装

### 通过Git

```bash
git clone https://github.com/kkkkkkacie/xingyu-h5.git
cd xingyu-h5
```

### 下载发布版本

访问 [Releases](https://github.com/kkkkkkacie/xingyu-h5/releases) 下载最新版本。

---

## 🛠️ 命理工具

| 工具 | 功能 | 状态 |
|------|------|------|
| 📜 生辰八字 | 四柱推命、大运、五行分析 | ✅ |
| 🃏 塔罗占卜 | 22张大阿尔卡纳、5种牌阵 | ✅ |
| 🌸 梅花易数 | 64卦完整解读、变卦分析 | ✅ |
| 🌟 紫微斗数 | 十二宫位、星曜分析 | ✅ |
| 🌌 西洋星盘 | 本命盘、行运盘、相位分析 | ✅ |
| 🎋 抽签占卜 | 100支观音灵签 | ✅ |
| 🌸 桃花运势 | 姻缘、感情、婚姻桃花 | ✅ |
| 🙏 祈福功能 | 月老、财神、健康灵签 | ✅ |
| 📅 黄历查询 | 每日宜忌、冲煞、财神方位 | ✅ |
| 🪙 抛硬币 | 帮助决策，多次抛掷 | ✅ |
| 🎲 星骰占卜 | 1728种命运组合 | ✅ |
| ✨ 每日运势 | 星座、生肖统一查询 | ✅ |

---

## 📁 项目结构

```
xingyu-h5/
├── h5/                    # H5前端
│   ├── index.html        # 首页
│   ├── css/              # 样式文件
│   ├── js/               # JS模块（按层分目录）
│   │   ├── core/                # 核心：core.js / error-handler.js / resource-manager.js
│   │   ├── modules/             # 业务模块 [tool]-module.js / history-module.js
│   │   ├── pages/               # 页面胶水（tarot/ziwei/profile/meihua）
│   │   ├── utils/               # 通用工具（common/security/ui-*/performance…）
│   │   ├── data/                # 数据与算法（lunar-converter、各工具数据）
│   │   └── components/          # 组件（virtual-list）
│   ├── assets/vendor/    # 本地第三方库（lunar.min/iztro/dompurify/html2canvas）
│   ├── tools/            # 11个工具页面（第12个"每日运势"在 fortune/）
│   ├── fortune/          # 运势模块（每日运势）
│   └── tests/            # 手动调试脚本（非 Jest）
├── backend/              # Python后端 (可选)
├── tests/                # 单元测试
├── docs/                 # 文档
├── .github/             # GitHub配置
│   └── workflows/       # CI/CD流程 ⭐
├── CHANGELOG.md          # 更新日志 ⭐
├── DEPLOYMENT.md         # 部署文档 ⭐
├── ARCHITECTURE.md       # 架构文档 ⭐
├── CONTRIBUTING.md       # 贡献指南 ⭐
├── package.json          # 项目配置
└── README.md             # 项目说明
```

---

## 🧪 测试

```bash
# 运行测试
npm test

# 生成覆盖率报告
npm run test:coverage

# 监听模式
npm run test:watch
```

**测试覆盖率**：
- 分支：8%（jest.config.js 当前阈值）
- 函数：8%
- 行数：8%
- 语句：8%

---

## 🔧 开发

### 可用脚本

```bash
npm start          # 启动开发服务器
npm test           # 运行测试
npm run lint       # 代码检查
npm run format     # 代码格式化
```

### 技术栈

- **前端**：HTML5 + CSS3 + Vanilla JavaScript (ES6+)
- **后端**：Python FastAPI（可选）
- **测试**：Jest + jsdom
- **部署**：Vercel / Netlify

---

## 📚 文档

### 核心文档

| 文档 | 说明 |
|------|------|
| [开发指南](docs/DEVELOPMENT.md) | 开发入门、项目结构、代码规范 |
| [API参考](docs/API.md) | 完整的API文档 |
| [测试指南](docs/TESTING.md) | 单元测试、集成测试、E2E测试 |
| [性能指南](docs/PERFORMANCE.md) | 性能优化最佳实践 |

### 项目文档

| 文档 | 说明 |
|------|------|
| [更新日志](CHANGELOG.md) | 版本更新记录 |
| [部署文档](DEPLOYMENT.md) | 部署指南和配置 |
| [架构文档](ARCHITECTURE.md) | 项目架构和技术栈 |
| [贡献指南](CONTRIBUTING.md) | 贡献流程和规范 |
| [代码审查](docs/CODE_REVIEW.md) | 代码质量分析报告 |
| [文档中心](docs/README.md) | 完整文档索引 |

### 快速链接

- 📖 [完整文档](docs/README.md)
- 🚀 [快速开始](docs/DEVELOPMENT.md#快速开始)
- 💡 [API参考](docs/API.md)
- 🧪 [测试指南](docs/TESTING.md)
- ⚡ [性能优化](docs/PERFORMANCE.md)

---

## 🤝 贡献

欢迎贡献代码！请查看 [贡献指南](CONTRIBUTING.md)。

### 贡献方式

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

---

## 📝 许可证

本项目采用 [MIT许可证](LICENSE)。

---

## 👨‍💻 作者

- **作者**：肉肉
- **邮箱**：rourou@xingyu.app
- **网站**：[https://xingyu.app](https://xingyu.app)

---

## 🙏 致谢

感谢所有为这个项目做出贡献的人！

---

## 📮 联系方式

- **邮箱**：rourou@xingyu.app
- **Issues**：[GitHub Issues](https://github.com/kkkkkkacie/xingyu-h5/issues)

---

**Star ⭐ 如果这个项目对你有帮助，请给个Star支持一下！**

---

**版本**：v2.3.1 | **更新**：2026-12-31
