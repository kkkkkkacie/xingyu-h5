# 星语H5 - API参考文档

> 版本：v2.2.0
> 更新：2026-03-19

本文档提供星语H5项目所有公开API的完整参考。

---

## 目录

- [核心模块](#核心模块)
  - [Xingyu.Config](#xingyuconfig) - 配置管理
  - [Xingyu.StateManager](#xingyustatemanager) - 状态管理
  - [Xingyu.Logger](#xingyulogger) - 日志系统
- [工具模块](#工具模块)
  - [Xingyu.DOMCache](#xingyudomcache) - DOM缓存
  - [Xingyu.EventManager](#xingyueventmanager) - 事件管理
  - [Xingyu.Performance](#xingyuperformance) - 性能优化
  - [Xingyu.SecurityUtil](#xingyusecurityutil) - 安全工具
- [加载器模块](#加载器模块)
  - [Xingyu.DynamicLoader](#xingyudynamicloader) - 动态加载
  - [Xingyu.DataOptimizer](#xingyudataoptimizer) - 数据优化
- [UI组件](#ui组件)
  - [Xingyu.VirtualList](#xingyuvirtuallist) - 虚拟列表
- [业务模块](#业务模块)
  - [Xingyu.History](#xingyuhistory) - 历史记录

---

## 核心模块

### Xingyu.Config

配置管理模块，提供应用配置和环境检测。

#### 方法

**getConfig()**
- 获取完整配置对象
- 返回: `Object`

```javascript
const config = Xingyu.Config.getConfig();
console.log(config.app.name); // '星语'
```

**getState()**
- 获取当前应用状态
- 返回: `'development'` | `'production'`

```javascript
if (Xingyu.Config.getState() === 'production') {
    // 生产环境逻辑
}
```

---

### Xingyu.StateManager

轻量级状态管理器（类Redux简化版）。

#### 方法

**init(initialState, options)**
- 初始化状态管理器
- 参数:
  - `initialState` (Object) - 初始状态
  - `options` (Object) - 配置选项
- 返回: `Object` - 初始状态对象

```javascript
Xingyu.StateManager.init({
    user: { name: '', birthday: '' },
    ui: { theme: 'light', loading: false },
    history: []
});
```

**getState(key?)**
- 获取状态
- 参数:
  - `key` (string, 可选) - 状态键路径，如 `'user.name'`
- 返回: `any` - 状态值或整个状态对象

```javascript
// 获取整个状态
const allState = Xingyu.StateManager.getState();

// 获取嵌套值
const name = Xingyu.StateManager.getState('user.name');
```

**setState(key, value)**
- 更新状态
- 参数:
  - `key` (string|Object) - 状态键或部分状态对象
  - `value` (any|Function) - 新值或更新函数
- 返回: `void`

```javascript
// 方式1：直接更新
Xingyu.StateManager.setState('user.name', '张三');

// 方式2：批量更新
Xingyu.StateManager.setState({
    user: { name: '张三' },
    ui: { loading: true }
});

// 方式3：函数式更新
Xingyu.StateManager.setState('counter', prev => prev + 1);
```

**subscribe(key, listener)**
- 订阅状态变化
- 参数:
  - `key` (string|Function) - 状态键或监听函数
  - `listener` (Function) - 监听函数 `(newValue, oldValue) => {}`
- 返回: `Function` - 取消订阅函数

```javascript
// 订阅特定键
const unsubscribe = Xingyu.StateManager.subscribe('user.name', (newValue, oldValue) => {
    console.log('用户名变化:', oldValue, '->', newValue);
});

// 取消订阅
unsubscribe();

// 订阅整个状态
Xingyu.StateManager.subscribe((newState, oldState) => {
    console.log('状态变化');
});
```

**reset(newState?)**
- 重置状态
- 参数:
  - `newState` (Object, 可选) - 新状态
- 返回: `void`

```javascript
Xingyu.StateManager.reset();
```

---

### Xingyu.Logger

日志系统，支持不同级别的日志输出。

#### 方法

**info(message, ...args)**
- 输出信息级别日志

```javascript
Xingyu.Logger.info('用户登录', { userId: 123 });
```

**warn(message, ...args)**
- 输出警告级别日志

```javascript
Xingyu.Logger.warn('配置缺失', 'apiKey');
```

**error(message, ...args)**
- 输出错误级别日志

```javascript
Xingyu.Logger.error('API请求失败', error);
```

---

## 工具模块

### Xingyu.DOMCache

DOM缓存管理器，优化重复的DOM查询。

#### 方法

**get(selector, useCache?)**
- 获取DOM元素（带缓存）
- 参数:
  - `selector` (string) - CSS选择器
  - `useCache` (boolean) - 是否使用缓存，默认true
- 返回: `HTMLElement|null`

```javascript
const result = Xingyu.DOMCache.get('#result-container');

// 不使用缓存
const fresh = Xingyu.DOMCache.get('#dynamic-content', false);
```

**getAll(selector, useCache?)**
- 获取多个DOM元素
- 参数:
  - `selector` (string) - CSS选择器
  - `useCache` (boolean) - 是否使用缓存
- 返回: `NodeList`

```javascript
const buttons = Xingyu.DOMCache.getAll('.btn');
```

**getById(id)**
- 通过ID获取元素
- 参数:
  - `id` (string) - 元素ID
- 返回: `HTMLElement|null`

```javascript
const container = Xingyu.DOMCache.getById('result-container');
```

**batch(selectors)**
- 批量获取元素
- 参数:
  - `selectors` (Object) - 选择器对象
- 返回: `Object` - 元素对象

```javascript
const {result, loading, button} = Xingyu.DOMCache.batch({
    result: '#result-container',
    loading: '.loading',
    button: '.btn-submit'
});
```

**clear(selector)**
- 清除特定元素的缓存

```javascript
Xingyu.DOMCache.clear('#result-container');
```

**clearAll()**
- 清除所有缓存

```javascript
Xingyu.DOMCache.clearAll();
```

**getStats()**
- 获取缓存统计信息
- 返回: `Object`

```javascript
const stats = Xingyu.DOMCache.getStats();
// { size: 10, maxSize: 100, enabled: true }
```

---

### Xingyu.EventManager

事件监听器管理器，统一管理所有事件。

#### 方法

**on(element, event, handler, options?)**
- 添加事件监听器
- 参数:
  - `element` (HTMLElement) - 目标元素
  - `event` (string) - 事件名称
  - `handler` (Function) - 处理函数
  - `options` (Object|boolean) - 选项
- 返回: `Function` - 移除函数

```javascript
const remove = Xingyu.EventManager.on(button, 'click', handleClick);

// 稍后移除
remove();
```

**once(element, event, handler, options?)**
- 添加一次性监听器

```javascript
Xingyu.EventManager.once(button, 'click', function() {
    console.log('只执行一次');
});
```

**delegate(element, event, selector, handler)**
- 委托事件监听
- 参数:
  - `element` (HTMLElement) - 父元素
  - `event` (string) - 事件名称
  - `selector` (string) - 子元素选择器
  - `handler` (Function) - 处理函数
- 返回: `Function` - 移除函数

```javascript
Xingyu.EventManager.delegate(list, 'click', '.item', function(e, target) {
    console.log('点击了:', target);
});
```

**off(element, event, handler)**
- 移除事件监听器

```javascript
Xingyu.EventManager.off(button, 'click', handleClick);
```

**offAll(element)**
- 移除元素的所有监听器

```javascript
Xingyu.EventManager.offAll(button);
```

**cleanup()**
- 清理所有监听器

```javascript
Xingyu.EventManager.cleanup();
```

**getStats()**
- 获取监听器统计信息
- 返回: `Object`

```javascript
const stats = Xingyu.EventManager.getStats();
// { total: 61, uniqueElements: 25, byEvent: {...} }
```

---

### Xingyu.Performance

性能优化工具集合。

#### 子模块

**LazyLoader** - 图片懒加载

```javascript
// 初始化
Xingyu.Performance.LazyLoader.init({
    rootMargin: '200px',
    threshold: 0.01
});

// 手动加载
Xingyu.Performance.LazyLoader.manualLoad(image);

// 销毁
Xingyu.Performance.LazyLoader.destroy();
```

**debounce(func, delay?, immediate?)** - 防抖函数

```javascript
const debouncedSearch = Xingyu.Performance.debounce(search, 300);
input.addEventListener('input', debouncedSearch);
```

**throttle(func, delay)** - 节流函数

```javascript
const throttledScroll = Xingyu.Performance.throttle(handleScroll, 100);
window.addEventListener('scroll', throttledScroll, { passive: true });
```

**VirtualList** - 虚拟列表

```javascript
const list = Xingyu.Performance.VirtualList.create({
    container: '#list',
    items: data,
    itemHeight: 50,
    renderItem: (item, index) => `<div>${item.name}</div>`
});
```

---

### Xingyu.SecurityUtil

安全工具模块，防止XSS攻击和输入验证。

#### 方法

**sanitizeHTML(dirty, options?)**
- 清理HTML字符串
- 参数:
  - `dirty` (string) - 需要清理的HTML
  - `options` (Object) - 清理选项
- 返回: `string` - 安全的HTML

```javascript
const clean = Xingyu.SecurityUtil.sanitizeHTML(userInput);
```

**escapeHTML(unsafe)**
- 转义HTML特殊字符
- 参数:
  - `unsafe` (string) - 不安全的字符串
- 返回: `string` - 转义后的字符串

```javascript
const safe = Xingyu.SecurityUtil.escapeHTML(userInput);
```

**setInnerHTML(element, html, options?)**
- 安全地设置元素的innerHTML

```javascript
Xingyu.SecurityUtil.setInnerHTML(element, userInput);
```

**setTextContent(element, text)**
- 安全地设置元素的文本内容

```javascript
Xingyu.SecurityUtil.setTextContent(element, userInput);
```

**validateInput(input, rules)**
- 验证用户输入
- 参数:
  - `input` (string) - 用户输入
  - `rules` (Object) - 验证规则
- 返回: `Object` - `{ valid: boolean, errors: string[] }`

```javascript
const result = Xingyu.SecurityUtil.validateInput(username, {
    maxLength: 20,
    minLength: 3,
    pattern: /^[a-zA-Z0-9_]+$/
});

if (result.valid) {
    // 验证通过
}
```

---

## 加载器模块

### Xingyu.DynamicLoader

动态模块加载器，实现代码分割和懒加载。

#### 方法

**load(moduleName, options?)**
- 加载模块
- 参数:
  - `moduleName` (string|string[]) - 模块名或数组
  - `options` (Object) - 加载选项
- 返回: `Promise<Object>`

```javascript
// 加载单个模块
Xingyu.DynamicLoader.load('tarot-data').then(() => {
    console.log('加载完成');
});

// 加载多个模块
Xingyu.DynamicLoader.load(['tarot', 'meihua']).then(() => {
    console.log('全部加载完成');
});
```

**preload(moduleName)**
- 预加载模块（低优先级）

```javascript
Xingyu.DynamicLoader.preload('tarot-data');
```

**preloadByPriority(priority)**
- 按优先级批量预加载
- 参数:
  - `priority` (string) - `'high'` | `'medium'` | `'low'`

```javascript
Xingyu.DynamicLoader.preloadByPriority('high');
```

**isLoaded(moduleName)**
- 检查模块是否已加载
- 返回: `boolean`

```javascript
if (Xingyu.DynamicLoader.isLoaded('tarot')) {
    // 已加载
}
```

**getStats()**
- 获取加载统计
- 返回: `Object`

```javascript
const stats = Xingyu.DynamicLoader.getStats();
// { registered: 23, loaded: 5, savings: '75%' }
```

---

### Xingyu.DataOptimizer

数据优化器，大数据文件缓存管理。

#### 方法

**load(dataKey, options?)**
- 加载数据（带缓存）
- 参数:
  - `dataKey` (string) - 数据键名
  - `options` (Object) - 选项
- 返回: `Promise<Object>`

```javascript
Xingyu.DataOptimizer.load('tarot').then(data => {
    console.log('塔罗数据:', data);
});
```

**loadBatch(dataKeys, options?)**
- 批量加载数据
- 参数:
  - `dataKeys` (string[]) - 数据键数组
- 返回: `Promise<Object>`

```javascript
Xingyu.DataOptimizer.loadBatch(['tarot', 'meihua']).then(data => {
    console.log(data.tarot);
    console.log(data.meihua);
});
```

**preload(dataKeys)**
- 预加载数据

```javascript
Xingyu.DataOptimizer.preload(['tarot', 'meihua']);
```

**isCached(dataKey)**
- 检查数据是否已缓存
- 返回: `boolean`

```javascript
if (Xingyu.DataOptimizer.isCached('tarot')) {
    // 已缓存
}
```

**clearCache(dataKey?)**
- 清除数据缓存

```javascript
Xingyu.DataOptimizer.clearCache('tarot');
Xingyu.DataOptimizer.clearCache(); // 清除所有
```

**getStats()**
- 获取缓存统计
- 返回: `Object`

```javascript
const stats = Xingyu.DataOptimizer.getStats();
// { memory: {...}, storage: {...}, totalSize: 12345 }
```

---

## UI组件

### Xingyu.VirtualList

虚拟滚动列表组件。

#### 方法

**create(options)**
- 创建虚拟列表
- 参数:
  - `options` (Object) - 配置选项
    - `container` (string|HTMLElement) - 容器
    - `items` (Array) - 数据数组
    - `itemHeight` (number) - 项目高度
    - `containerHeight` (number) - 容器高度
    - `renderItem` (Function) - 渲染函数
- 返回: `Object` - 列表实例

```javascript
const list = Xingyu.VirtualList.create({
    container: '#history-list',
    items: historyData,
    itemHeight: 80,
    containerHeight: 400,
    renderItem: (item, index) => `
        <div class="item">${item.name}</div>
    `
});
```

**createHistoryList(container, history)**
- 创建历史记录列表
- 参数:
  - `container` (string) - 容器选择器
  - `history` (Array) - 历史记录数组
- 返回: `Object` - 列表实例

```javascript
const list = Xingyu.VirtualList.createHistoryList('#history', historyData);
```

#### 实例方法

**update(newItems)**
- 更新列表数据

```javascript
list.update(newData);
```

**scrollToIndex(index, behavior?)**
- 滚动到指定项

```javascript
list.scrollToIndex(10, 'smooth');
```

**getVisibleItems()**
- 获取当前可见的项目

```javascript
const visible = list.getVisibleItems();
```

**destroy()**
- 销毁列表实例

```javascript
list.destroy();
```

---

## 业务模块

### Xingyu.History

历史记录管理模块。

#### 方法

**saveHistory(type, data, summary)**
- 保存历史记录
- 参数:
  - `type` (string) - 测算类型
  - `data` (Object) - 测算数据
  - `summary` (string) - 摘要
- 返回: `Object` - 保存的记录

```javascript
const record = Xingyu.History.saveHistory('TAROT', tarotData, '事业运势解读');
```

**getHistory(type?, limit?)**
- 获取历史记录
- 参数:
  - `type` (string, 可选) - 类型筛选
  - `limit` (number, 可选) - 数量限制
- 返回: `Array` - 历史记录数组

```javascript
// 获取所有历史
const all = Xingyu.History.getHistory();

// 获取塔罗历史
const tarotHistory = Xingyu.History.getHistory('TAROT', 10);
```

**deleteHistory(id)**
- 删除历史记录
- 参数:
  - `id` (string) - 记录ID

```javascript
Xingyu.History.deleteHistory('record-123');
```

**clearHistory()**
- 清空所有历史记录

```javascript
Xingyu.History.clearHistory();
```

**renderHistoryPanel(containerId)**
- 渲染历史记录面板
- 参数:
  - `containerId` (string) - 容器ID

```javascript
Xingyu.History.renderHistoryPanel('history-panel');
```

---

## 常用配置

### LazyLoader配置

```javascript
{
    rootMargin: '200px',      // 提前加载距离
    threshold: 0.01,          // 触发阈值
    loadImmediately: false    // 是否立即加载
}
```

### VirtualList配置

```javascript
{
    itemHeight: 50,           // 项目高度
    bufferSize: 5,            // 缓冲区大小
    containerHeight: 400      // 容器高度
}
```

### DataOptimizer配置

```javascript
{
    cacheExpiry: 86400000,     // 缓存过期时间（24小时）
    maxCacheSize: 5242880,    // 最大缓存大小（5MB）
    enableCompression: true   // 启用压缩
}
```

---

## 类型定义

### HistoryRecord

```typescript
interface HistoryRecord {
    id: string;              // 记录ID
    type: string;            // 测算类型
    data: any;               // 测算数据
    summary: string;         // 摘要
    date: string;            // 日期
    timestamp: number;       // 时间戳
}
```

### VirtualListOptions

```typescript
interface VirtualListOptions {
    container: string | HTMLElement;
    items: any[];
    itemHeight: number;
    containerHeight: number;
    renderItem: (item: any, index: number) => string;
}
```

---

## 更多信息

- [架构文档](ARCHITECTURE.md)
- [开发指南](docs/DEVELOPMENT.md)
- [测试指南](docs/TESTING.md)
- [部署文档](DEPLOYMENT.md)

---

**最后更新**: 2026-03-19
