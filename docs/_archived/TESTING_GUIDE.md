# 🧪 单元测试框架设置完成

> 创建时间：2026-03-18
> 测试框架：Jest 29.5.0
> 目标覆盖率：>60%

---

## ✅ 已完成

### 1. 测试框架配置

**文件**：`jest.config.js`

```javascript
module.exports = {
    testEnvironment: 'jsdom',           // 使用jsdom模拟浏览器环境
    testMatch: ['**/*.test.js'],       // 测试文件匹配
    coverageThreshold: {               // 覆盖率阈值
        global: {
            branches: 60,
            functions: 60,
            lines: 60,
            statements: 60
        }
    }
};
```

### 2. 测试环境设置

**文件**：`tests/setup.js`

- ✅ 模拟localStorage
- ✅ 模拟window.location
- ✅ 模拟navigator
- ✅ 设置测试超时

### 3. 第一个测试文件

**文件**：`tests/unit/core.test.js`

**测试覆盖**：
- ✅ getGanZhi() - 天干地支计算
- ✅ getChineseZodiac() - 生肖计算
- ✅ getElement() - 五行获取
- ✅ 五行生克关系
- ✅ 地支关系（六合、六冲、三合）
- ✅ 节气计算
- ✅ 工具函数
- ✅ 边界情况处理

---

## 🚀 使用方法

### 安装依赖

```bash
cd /Users/test/测试项目/xingyu-app
npm install
```

### 运行测试

```bash
# 运行所有测试
npm test

# 监视模式（开发时使用）
npm run test:watch

# 生成覆盖率报告
npm run test:coverage

# CI环境运行
npm run test:ci
```

### 查看覆盖率报告

```bash
npm run test:coverage

# 报告生成在 coverage/ 目录
open coverage/index.html
```

---

## 📋 待测试的模块

### 高优先级

1. **js/bazi-module.js** - 八字计算模块
   - 八字推算逻辑
   - 五行分析
   - 十神计算

2. **js/astro-chart-calc.js** - 星盘计算模块
   - 行星位置计算
   - 星盘生成
   - 相位计算

3. **js/tarot-module.js** - 塔罗占卜模块
   - 随机抽牌
   - 牌阵生成
   - 解读生成

4. **js/stardice-module.js** - 星骰占卜模块
   - 骰子投掷
   - 组合解读

### 中优先级

5. **js/meihua-module.js** - 梅花易数模块
6. **js/peach-data.js** - 桃花运势计算
7. **js/ziwei.js** - 紫微斗数模块
8. **js/fortune-logic.js** - 运势计算

### 低优先级

9. 工具函数模块
10. UI组件测试

---

## 📊 测试编写指南

### 基本结构

```javascript
describe('模块名称', () => {

    beforeEach(() => {
        // 每个测试前的准备
    });

    afterEach(() => {
        // 每个测试后的清理
    });

    test('应该完成某个功能', () => {
        // 准备数据
        const input = {...};

        // 执行操作
        const result = someFunction(input);

        // 断言
        expect(result).toBe(expected);
    });
});
```

### 常用断言

```javascript
// 相等断言
expect(value).toBe(expected);
expect(object).toEqual(expected);

// 真值断言
expect(value).toBeTruthy();
expect(value).toBeFalsy();

// 包含断言
expect(array).toContain(item);
expect(string).toMatch(/pattern/);

// 长度断言
expect(array).toHaveLength(n);

// 异常断言
expect(() => {
    riskyOperation();
}).toThrow();
```

### 模拟测试

```javascript
// 模拟函数
jest.fn(() => mockReturnValue);
jest.fn().mockReturnValueOnce(value);

// 模拟模块
jest.mock('../module');
const module = require('../module');

// 模拟localStorage
const mockLocalStorage = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn()
};
global.localStorage = mockLocalStorage;
```

---

## 🎯 下一步

### 立即执行

1. 安装测试依赖
   ```bash
   npm install
   ```

2. 运行第一次测试
   ```bash
   npm test
   ```

3. 查看覆盖率报告
   ```bash
   npm run test:coverage
   ```

### 本周目标

- [ ] 完成core.js测试（已创建）
- [ ] 添加bazi-module.js测试
- [ ] 添加astro-chart-calc.js测试
- [ ] 添加tarot-module.js测试
- [ ] 目标覆盖率：>60%

---

**测试框架设置完成！**
