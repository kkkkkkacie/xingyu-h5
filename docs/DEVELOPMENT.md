# 星语H5 - 开发者指南

> 版本：v2.2.0
> 更新：2026-03-19

本文档帮助新开发者快速上手星语H5项目开发。

---

## 目录

- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [开发工作流](#开发工作流)
- [代码规范](#代码规范)
- [测试指南](#测试指南)
- [常见问题](#常见问题)

---

## 快速开始

### 环境要求

- **Node.js**: >= 14.0.0
- **Python**: >= 3.7.0（用于本地服务器）
- **Git**: 最新版本
- **浏览器**: Chrome/Firefox/Safari最新版

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/yourusername/xingyu-h5.git
cd xingyu-h5

# 2. 安装依赖（可选）
npm install

# 3. 启动开发服务器
npm start

# 4. 访问应用
# 浏览器打开 http://localhost:8888
```

### 验证安装

```bash
# 运行测试
npm test

# 代码检查
npm run lint

# 格式检查
npm run format:check
```

---

## 项目结构

### 目录结构

```
xingyu-h5/
├── h5/                          # H5前端
│   ├── index.html              # 首页
│   ├── css/                    # 样式文件
│   │   ├── common.css          # 通用样式
│   │   └── mobile.css          # 移动端样式
│   ├── js/                     # JavaScript模块
│   │   ├── components/         # UI组件
│   │   │   └── virtual-list.js # 虚拟列表
│   │   ├── core/               # 核心模块
│   │   │   ├── config.js       # 配置管理
│   │   │   ├── state-manager.js # 状态管理
│   │   │   ├── error-handler.js # 错误处理
│   │   │   └── resource-manager.js # 资源管理
│   │   ├── utils/              # 工具模块
│   │   │   ├── dom-cache.js    # DOM缓存
│   │   │   ├── event-manager.js # 事件管理
│   │   │   ├── performance.js  # 性能优化
│   │   │   ├── dynamic-loader.js # 动态加载
│   │   │   ├── data-optimizer.js # 数据优化
│   │   │   ├── security-util.js # 安全工具
│   │   │   ├── analytics.js    # 数据分析
│   │   │   └── common.js       # 通用工具
│   │   ├── modules/            # 业务模块
│   │   │   ├── bazi-module.js  # 八字模块
│   │   │   ├── tarot-module.js # 塔罗模块
│   │   │   ├── meihua-module.js # 梅花易数
│   │   │   ├── ziwei-module.js # 紫微斗数
│   │   │   └── ...
│   │   ├── pages/              # 页面脚本
│   │   ├── data/               # 数据文件
│   │   └── tests/              # 测试文件
│   ├── tools/                  # 工具页面
│   └── assets/                 # 静态资源
├── backend/                    # Python后端（可选）
├── tests/                      # 单元测试
│   └── unit/                   # 单元测试文件
├── docs/                       # 文档
│   ├── API.md                  # API参考
│   ├── DEVELOPMENT.md          # 开发指南
│   ├── TESTING.md              # 测试指南
│   └── PERFORMANCE.md          # 性能指南
├── .github/                    # GitHub配置
│   ├── workflows/              # CI/CD流程
│   ├── ISSUE_TEMPLATE/         # Issue模板
│   └── PULL_REQUEST_TEMPLATE.md # PR模板
├── CHANGELOG.md                # 更新日志
├── DEPLOYMENT.md               # 部署文档
├── ARCHITECTURE.md             # 架构文档
├── CONTRIBUTING.md             # 贡献指南
├── README.md                   # 项目说明
└── package.json                # 项目配置
```

### 模块说明

#### 核心模块（core/）

| 模块 | 功能 | 依赖 |
|------|------|------|
| config.js | 配置管理 | 无 |
| state-manager.js | 状态管理 | 无 |
| error-handler.js | 错误处理 | 无 |
| resource-manager.js | 资源管理 | 无 |

#### 工具模块（utils/）

| 模块 | 功能 | 依赖 |
|------|------|------|
| dom-cache.js | DOM缓存 | 无 |
| event-manager.js | 事件管理 | 无 |
| performance.js | 性能优化 | 无 |
| dynamic-loader.js | 动态加载 | config.js |
| data-optimizer.js | 数据优化 | 无 |
| security-util.js | 安全工具 | DOMPurify |
| analytics.js | 数据分析 | config.js |
| common.js | 通用工具 | 无 |

#### 业务模块（modules/）

| 模块 | 功能 | 数据文件 |
|------|------|----------|
| bazi-module.js | 八字测算 | 无 |
| tarot-module.js | 塔罗占卜 | tarot-data.js |
| meihua-module.js | 梅花易数 | meihua-data.js |
| ziwei-module.js | 紫微斗数 | ziwei-data.js |
| stardice-module.js | 星骰占卜 | stardice-data.js |

---

## 开发工作流

### 1. 创建功能分支

```bash
# 从main分支创建
git checkout main
git pull origin main
git checkout -b feature/your-feature-name

# 或从develop分支创建
git checkout develop
git pull origin develop
git checkout -b feature/your-feature-name
```

### 2. 开发功能

#### 创建新模块

```javascript
// h5/js/modules/your-module.js

(function() {
    'use strict';

    // 私有变量
    const PRIVATE_VAR = 'value';

    // 私有函数
    function privateFunction() {
        // ...
    }

    // 公共API
    const YourModule = {
        // 公共方法
        publicMethod: function() {
            // ...
        }
    };

    // 导出到全局
    if (typeof window !== 'undefined') {
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.YourModule = YourModule;
    }

    // 导出给Node.js（测试）
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = YourModule;
    }

})();
```

#### 添加测试

```javascript
// tests/unit/your-module.test.js

describe('YourModule', () => {
    test('should do something', () => {
        const result = Xingyu.YourModule.publicMethod();
        expect(result).toBe('expected');
    });
});
```

### 3. 代码规范检查

```bash
# 运行ESLint
npm run lint

# 自动修复
npm run lint:fix

# 格式化代码
npm run format

# 检查格式
npm run format:check
```

### 4. 运行测试

```bash
# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 生成覆盖率报告
npm run test:coverage
```

### 5. 提交代码

#### 提交信息格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

#### Type类型

- `feat`: 新功能
- `fix`: Bug修复
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `perf`: 性能优化
- `test`: 测试相关
- `chore`: 构建/工具相关

#### 示例

```bash
git commit -m "feat(tarot): 添加洗牌动画

- 实现卡牌翻转动画
- 添加音效支持
- 优化性能

Closes #123"
```

### 6. 推送和创建PR

```bash
# 推送到远程
git push origin feature/your-feature-name

# 在GitHub上创建Pull Request
```

---

## 代码规范

### JavaScript规范

#### 1. 使用IIFE模块模式

```javascript
(function() {
    'use strict';

    // 模块代码

})();
```

#### 2. 使用Object.freeze导出API

```javascript
const Module = {
    method1: function() {},
    method2: function() {}
};

return Object.freeze(Module);
```

#### 3. 命名规范

```javascript
// 常量：全大写
const MAX_COUNT = 100;

// 函数：驼峰命名
function getUserData() {}

// 类：帕斯卡命名
class UserManager {}

// 私有变量：前缀下划线
let _privateVar = 'value';
```

#### 4. 注释规范

```javascript
/**
 * 函数说明
 * @param {string} param1 - 参数1说明
 * @param {number} param2 - 参数2说明
 * @returns {boolean} 返回值说明
 *
 * @example
 * const result = functionName('test', 123);
 */
function functionName(param1, param2) {
    // 实现
}
```

### CSS规范

#### 1. 使用BEM命名

```css
/* 块（Block） */
.card {}

/* 元素（Element） */
.card__title {}
.card__content {}

/* 修饰符（Modifier） */
.card--primary {}
.card--large {}
```

#### 2. 使用CSS变量

```css
:root {
    --color-primary: #667eea;
    --color-secondary: #764ba2;
    --spacing-unit: 8px;
}

.button {
    background: var(--color-primary);
    padding: calc(var(--spacing-unit) * 2);
}
```

### HTML规范

#### 1. 语义化标签

```html
<!-- ✅ 推荐 -->
<header>...</header>
<nav>...</nav>
<main>...</main>
<footer>...</footer>

<!-- ❌ 避免 -->
<div class="header">...</div>
<div class="nav">...</div>
```

#### 2. 可访问性

```html
<!-- 图片添加alt属性 -->
<img src="logo.png" alt="星语Logo">

<!-- 表单添加label -->
<label for="username">用户名</label>
<input type="text" id="username" name="username">

<!-- 按钮添加说明 -->
<button type="button" aria-label="关闭对话框">×</button>
```

---

## 测试指南

### 单元测试

```javascript
// tests/unit/utils/dom-cache.test.js

describe('DOMCache', () => {
    beforeEach(() => {
        // 准备测试环境
        document.body.innerHTML = `
            <div id="test-element">Test</div>
        `;
    });

    test('should get element by selector', () => {
        const element = Xingyu.DOMCache.get('#test-element');
        expect(element).not.toBeNull();
        expect(element.id).toBe('test-element');
    });

    test('should cache element', () => {
        const first = Xingyu.DOMCache.get('#test-element');
        const second = Xingyu.DOMCache.get('#test-element');
        expect(first).toBe(second); // 同一个引用
    });
});
```

### 集成测试

```javascript
describe('Tarot Module Integration', () => {
    test('should complete tarot reading', () => {
        // 设置输入
        document.getElementById('question').value = '测试问题';

        // 触发测算
        startTarotReading();

        // 等待结果
        setTimeout(() => {
            const result = document.getElementById('result-container');
            expect(result.innerHTML).toContain('塔罗给出的答案');
        }, 2000);
    });
});
```

---

## 常见问题

### Q: 如何添加新的测算工具？

```bash
# 1. 创建模块文件
h5/js/modules/your-tool-module.js

# 2. 创建页面文件
h5/tools/your-tool.html

# 3. 在index.html中注册工具
# 4. 更新README.md工具列表
```

### Q: 如何调试性能问题？

```javascript
// 使用性能API
performance.mark('start');

// 你的代码

performance.mark('end');
performance.measure('my-function', 'start', 'end');

const measures = performance.getEntriesByName('my-function');
console.log(measures[0].duration);
```

### Q: 如何处理错误？

```javascript
// 使用统一的错误处理
try {
    // 可能出错的代码
} catch (error) {
    Xingyu.Logger.error('操作失败', error);
    Xingyu.UI.showError('操作失败，请重试');
}
```

### Q: 如何优化首屏加载？

```javascript
// 1. 使用动态加载
Xingyu.DynamicLoader.load('tool-module');

// 2. 懒加载图片
Xingyu.Performance.LazyLoader.init();

// 3. 预加载关键资源
Xingyu.DynamicLoader.preloadByPriority('high');
```

---

## 开发技巧

### 1. 使用安全方法

```javascript
// ❌ 不安全
element.innerHTML = userInput;

// ✅ 安全
Xingyu.SecurityUtil.setInnerHTML(element, userInput);
```

### 2. 使用DOM缓存

```javascript
// ❌ 重复查询
for (let i = 0; i < 100; i++) {
    document.getElementById('result').innerHTML = data[i];
}

// ✅ 缓存查询
const result = Xingyu.DOMCache.getById('result');
for (let i = 0; i < 100; i++) {
    result.innerHTML = data[i];
}
```

### 3. 使用事件管理

```javascript
// ❌ 无法清理
button.addEventListener('click', handler);

// ✅ 可以清理
const remove = Xingyu.EventManager.on(button, 'click', handler);
// 稍后
remove();
```

### 4. 使用状态管理

```javascript
// ❌ 分散的状态
localStorage.setItem('user', JSON.stringify(user));
sessionStorage.setItem('ui', JSON.stringify(ui));

// ✅ 统一的状态管理
Xingyu.StateManager.init({ user, ui });
Xingyu.StateManager.setState('user.name', '新名字');
```

---

## 更多资源

- [API参考](docs/API.md)
- [架构文档](ARCHITECTURE.md)
- [性能指南](docs/PERFORMANCE.md)
- [测试指南](docs/TESTING.md)
- [贡献指南](CONTRIBUTING.md)

---

**最后更新**: 2026-03-19
