# 星语H5 - 测试指南

> 版本：v2.2.0
> 更新：2026-03-19

本文档提供星语H5项目的测试最佳实践和指南。

---

## 目录

- [测试概述](#测试概述)
- [测试框架](#测试框架)
- [单元测试](#单元测试)
- [集成测试](#集成测试)
- [端到端测试](#端到端测试)
- [测试最佳实践](#测试最佳实践)

---

## 测试概述

### 测试金字塔

```
        /\
       /  \          E2E Tests (少量)
      /____\
     /      \        Integration Tests (适量)
    /________\
   /          \      Unit Tests (大量)
  /____________\
```

### 测试覆盖率目标

| 类型 | 当前目标 | 理想目标 |
|------|----------|----------|
| **单元测试** | 30% | 60%+ |
| **集成测试** | 10% | 30%+ |
| **E2E测试** | 0% | 关键流程 |

---

## 测试框架

### Jest

项目使用Jest作为测试框架。

#### 配置文件

```javascript
// jest.config.js
module.exports = {
    testEnvironment: 'jsdom',
    testMatch: [
        '**/tests/**/*.(test|spec).js'
    ],
    collectCoverageFrom: [
        'h5/js/**/*.js',
        '!h5/js/**/*.min.js',
        '!h5/tests/**'
    ],
    coverageThreshold: {
        global: {
            branches: 30,
            functions: 30,
            lines: 30,
            statements: 30
        }
    }
};
```

### 测试环境

- **测试运行器**: Jest
- **浏览器环境**: jsdom
- **断言库**: Jest内置
- **Mock工具**: Jest内置

---

## 单元测试

### 基本结构

```javascript
// tests/unit/utils/dom-cache.test.js

describe('DOMCache', () => {
    // 每个测试前准备
    beforeEach(() => {
        document.body.innerHTML = `
            <div id="test-element">Test</div>
            <div class="test-class">Item 1</div>
            <div class="test-class">Item 2</div>
        `;
    });

    // 每个测试后清理
    afterEach(() => {
        document.body.innerHTML = '';
    });

    // 测试用例
    test('should get element by selector', () => {
        const element = Xingyu.DOMCache.get('#test-element');
        expect(element).not.toBeNull();
        expect(element.id).toBe('test-element');
    });

    test('should return null for non-existent element', () => {
        const element = Xingyu.DOMCache.get('#non-existent');
        expect(element).toBeNull();
    });
});
```

### 测试工具模块

#### DOMCache测试

```javascript
describe('DOMCache', () => {
    test('should cache DOM elements', () => {
        const first = Xingyu.DOMCache.get('#test-element');
        const second = Xingyu.DOMCache.get('#test-element');

        expect(first).toBe(second); // 同一个引用
    });

    test('should support batch get', () => {
        const elements = Xingyu.DOMCache.batch({
            test1: '#test-element',
            test2: '.test-class'
        });

        expect(elements.test1).not.toBeNull();
        expect(elements.test2).not.toBeNull();
    });
});
```

#### EventManager测试

```javascript
describe('EventManager', () => {
    test('should add and remove event listener', () => {
        const mockFn = jest.fn();
        const button = document.createElement('button');

        const remove = Xingyu.EventManager.on(button, 'click', mockFn);

        button.click();
        expect(mockFn).toHaveBeenCalledTimes(1);

        remove();
        button.click();
        expect(mockFn).toHaveBeenCalledTimes(1);
    });

    test('should support event delegation', () => {
        const mockFn = jest.fn();
        const container = document.createElement('div');
        container.innerHTML = `
            <button class="btn">Button 1</button>
            <button class="btn">Button 2</button>
        `;

        Xingyu.EventManager.delegate(
            container,
            'click',
            '.btn',
            mockFn
        );

        container.querySelectorAll('.btn')[0].click();
        expect(mockFn).toHaveBeenCalledTimes(1);
    });
});
```

#### StateManager测试

```javascript
describe('StateManager', () => {
    beforeEach(() => {
        Xingyu.StateManager.init({
            user: { name: '' },
            count: 0
        });
    });

    test('should get and set state', () => {
        expect(Xingyu.StateManager.getState('user.name')).toBe('');

        Xingyu.StateManager.setState('user.name', 'Test');
        expect(Xingyu.StateManager.getState('user.name')).toBe('Test');
    });

    test('should notify subscribers', () => {
        const mockFn = jest.fn();

        Xingyu.StateManager.subscribe('user.name', mockFn);
        Xingyu.StateManager.setState('user.name', 'New Name');

        expect(mockFn).toHaveBeenCalledWith('New Name', '');
    });

    test('should support functional updates', () => {
        Xingyu.StateManager.setState('count', prev => prev + 1);
        expect(Xingyu.StateManager.getState('count')).toBe(1);

        Xingyu.StateManager.setState('count', prev => prev + 1);
        expect(Xingyu.StateManager.getState('count')).toBe(2);
    });
});
```

### 测试业务模块

```javascript
// tests/unit/modules/history.test.js

describe('History', () => {
    beforeEach(() => {
        // 清空历史
        Xingyu.History.clearHistory();
    });

    test('should save history record', () => {
        const record = Xingyu.History.saveHistory(
            'TAROT',
            { cards: ['card1', 'card2'] },
            '测试测算'
        );

        expect(record).toBeDefined();
        expect(record.type).toBe('TAROT');
        expect(record.id).toBeDefined();
    });

    test('should get history records', () => {
        Xingyu.History.saveHistory('TAROT', {}, '测试1');
        Xingyu.History.saveHistory('MEIHUA', {}, '测试2');

        const history = Xingyu.History.getHistory();
        expect(history).toHaveLength(2);
    });

    test('should limit history to 50 records', () => {
        // 添加51条记录
        for (let i = 0; i < 51; i++) {
            Xingyu.History.saveHistory('TAROT', {}, `测试${i}`);
        }

        const history = Xingyu.History.getHistory();
        expect(history).toHaveLength(50);
    });
});
```

---

## 集成测试

### 测试模块交互

```javascript
// tests/integration/tool-flow.test.js

describe('Tarot Tool Integration', () => {
    test('should complete tarot reading flow', async () => {
        // 1. 加载数据
        await Xingyu.DynamicLoader.load('tarot-data');

        // 2. 初始化工具
        initTarotTool();

        // 3. 输入问题
        const input = document.getElementById('question');
        input.value = '测试问题';

        // 4. 开始测算
        const startBtn = document.getElementById('start-btn');
        startBtn.click();

        // 5. 等待结果
        await waitFor(() => {
            const result = document.getElementById('result-container');
            expect(result.innerHTML).toContain('塔罗给出的答案');
        });
    });
});
```

### 测试数据流

```javascript
describe('Data Flow Integration', () => {
    test('should load and cache data', async () => {
        // 第一次加载
        const data1 = await Xingyu.DataOptimizer.load('tarot');
        expect(data1).toBeDefined();

        // 第二次从缓存加载
        const data2 = await Xingyu.DataOptimizer.load('tarot');
        expect(data2).toBe(data1);

        // 验证缓存状态
        expect(Xingyu.DataOptimizer.isCached('tarot')).toBe(true);
    });
});
```

---

## 端到端测试

### 使用Playwright

```javascript
// tests/e2e/user-flow.spec.js

const { test, expect } = require('@playwright/test');

test.describe('User Flow', () => {
    test('should complete tarot reading', async ({ page }) => {
        // 1. 访问首页
        await page.goto('http://localhost:8888');

        // 2. 点击塔罗工具
        await page.click('[data-tool="tarot"]');

        // 3. 输入问题
        await page.fill('#question', '我的事业发展如何？');

        // 4. 点击开始
        await page.click('#start-btn');

        // 5. 等待结果
        await page.waitForSelector('#result-container');

        // 6. 验证结果
        const result = await page.textContent('#result-container');
        expect(result).toContain('塔罗给出的答案');
    });
});
```

---

## 测试最佳实践

### 1. 测试命名

```javascript
// ✅ 好的命名
test('should save history record when type is TAROT', () => {});

// ❌ 不好的命名
test('test history', () => {});
```

### 2. 测试隔离

```javascript
// ✅ 每个测试独立
test('should add item', () => {
    const list = new List();
    list.add('item1');
    expect(list.items).toHaveLength(1);
});

test('should remove item', () => {
    const list = new List();
    list.add('item1');
    list.add('item2');
    list.remove('item1');
    expect(list.items).toHaveLength(1);
});

// ❌ 测试相互依赖
let list;
beforeAll(() => {
    list = new List();
});

test('add item', () => {
    list.add('item1'); // 影响后续测试
});
```

### 3. 使用Mock

```javascript
// Mock Fetch API
global.fetch = jest.fn(() =>
    Promise.resolve({
        json: () => Promise.resolve({ data: 'mock' })
    })
);

test('should fetch data', async () => {
    const data = await fetchData();
    expect(data).toEqual({ data: 'mock' });
});
```

### 4. 异步测试

```javascript
// ✅ 使用async/await
test('should load data', async () => {
    const data = await loadData();
    expect(data).toBeDefined();
});

// ✅ 使用done callback
test('should callback', (done) => {
    asyncFunction((result) => {
        expect(result).toBe('success');
        done();
    });
});
```

---

## 运行测试

### 命令

```bash
# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 生成覆盖率报告
npm run test:coverage

# 运行特定测试文件
npm test -- dom-cache.test.js

# 运行特定测试
npm test -- -t "should get element"
```

### 持续集成

测试在GitHub Actions中自动运行：

```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run tests
        run: npm test
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

---

## 测试检查清单

### 提交前检查

- [ ] 所有测试通过
- [ ] 测试覆盖率不低于30%
- [ ] 关键功能有测试覆盖
- [ ] Mock外部依赖
- [ ] 测试文件命名规范
- [ ] 测试描述清晰

---

## 更多资源

- [Jest文档](https://jestjs.io/)
- [Playwright文档](https://playwright.dev/)
- [Testing Library](https://testing-library.com/)
- [API参考](docs/API.md)

---

**最后更新**: 2026-03-19
