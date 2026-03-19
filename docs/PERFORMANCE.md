# 星语H5 - 性能优化指南

> 版本：v2.2.0
> 更新：2026-03-19

本文档提供星语H5项目的性能优化最佳实践和指南。

---

## 目录

- [性能指标](#性能指标)
- [优化策略](#优化策略)
- [工具使用](#工具使用)
- [最佳实践](#最佳实践)
- [性能监控](#性能监控)

---

## 性能指标

### 关键指标

| 指标 | 目标值 | 当前值 | 说明 |
|------|--------|--------|------|
| **首屏加载** | < 2s | 1.2s | 首次内容绘制时间 |
| **交互就绪** | < 3s | 2.0s | 可交互时间 |
| **Lighthouse** | > 90 | ~85 | 综合性能评分 |
| **FCP** | < 1.5s | ~1s | 首次内容绘制 |
| **LCP** | < 2.5s | ~1.5s | 最大内容绘制 |
| **FID** | < 100ms | ~50ms | 首次输入延迟 |

### 测量工具

```bash
# Lighthouse CLI
npm install -g lighthouse
lighthouse http://localhost:8888 --view

# Chrome DevTools
# 1. 打开开发者工具
# 2. Performance标签
# 3. 点击Record
```

---

## 优化策略

### 1. 代码分割和懒加载

#### 动态加载工具模块

```javascript
// ❌ 一次性加载所有模块
<script src="js/modules/bazi-module.js"></script>
<script src="js/modules/tarot-module.js"></script>
<script src="js/modules/meihua-module.js"></script>

// ✅ 按需加载
Xingyu.DynamicLoader.load('tarot-module').then(() => {
    // 模块加载完成后初始化
    initTarotTool();
});
```

#### 预加载关键资源

```javascript
// 智能预加载
document.querySelectorAll('[data-tool]').forEach(link => {
    link.addEventListener('mouseenter', () => {
        const tool = link.dataset.tool;
        Xingyu.DynamicLoader.smartPreload(tool);
    });
});
```

### 2. DOM操作优化

#### 使用DOM缓存

```javascript
// ❌ 重复查询
for (let i = 0; i < 100; i++) {
    const result = document.getElementById('result');
    result.innerHTML = i;
}

// ✅ 缓存DOM引用
const result = Xingyu.DOMCache.getById('result');
for (let i = 0; i < 100; i++) {
    result.textContent = i;
}
```

#### 批量DOM操作

```javascript
// ❌ 多次重绘
items.forEach(item => {
    const div = document.createElement('div');
    div.textContent = item.name;
    container.appendChild(div); // 每次都触发重绘
});

// ✅ 使用DocumentFragment
const fragment = document.createDocumentFragment();
items.forEach(item => {
    const div = document.createElement('div');
    div.textContent = item.name;
    fragment.appendChild(div);
});
container.appendChild(fragment); // 只触发一次重绘
```

### 3. 事件处理优化

#### 使用防抖和节流

```javascript
// ❌ 每次输入都触发搜索
input.addEventListener('input', function(e) {
    search(e.target.value);
});

// ✅ 防抖处理
const debouncedSearch = Xingyu.Performance.debounce(search, 300);
input.addEventListener('input', function(e) {
    debouncedSearch(e.target.value);
});

// 滚动事件使用节流
const throttledScroll = Xingyu.Performance.throttle(handleScroll, 100);
window.addEventListener('scroll', throttledScroll, { passive: true });
```

#### 使用事件委托

```javascript
// ❌ 为每个按钮添加监听器
buttons.forEach(button => {
    button.addEventListener('click', handleClick);
});

// ✅ 使用事件委托
Xingyu.EventManager.delegate(container, 'click', '.btn', handleClick);
```

### 4. 数据优化

#### 使用虚拟列表

```javascript
// ❌ 渲染所有项目（性能差）
data.forEach(item => {
    container.innerHTML += renderItem(item);
});

// ✅ 使用虚拟列表
const list = Xingyu.VirtualList.create({
    container: '#list',
    items: data,
    itemHeight: 50,
    renderItem: (item) => `<div>${item.name}</div>`
});
```

#### 数据缓存策略

```javascript
// ❌ 每次都重新获取数据
function loadTarotData() {
    return fetch('/api/tarot-data').then(r => r.json());
}

// ✅ 使用缓存
function loadTarotData() {
    return Xingyu.DataOptimizer.load('tarot');
}
```

### 5. 图片优化

#### 懒加载

```javascript
// 初始化懒加载
Xingyu.Performance.LazyLoader.init({
    rootMargin: '200px',
    threshold: 0.01
});

// HTML中使用
<img data-src="image.jpg" class="lazy" alt="...">
```

#### 使用响应式图片

```html
<img
    srcset="image-320w.jpg 320w,
            image-640w.jpg 640w,
            image-1280w.jpg 1280w"
    sizes="(max-width: 320px) 280px,
           (max-width: 640px) 580px,
           1200px"
    src="image-1280w.jpg"
    alt="...">
```

### 6. 网络优化

#### 使用CDN

```html
<!-- 静态资源使用CDN -->
<script src="https://cdn.jsdelivr.net/npm/dompurify@3.0.6/dist/purify.min.js"></script>
```

#### 预连接关键域名

```html
<head>
    <link rel="dns-prefetch" href="//api.example.com">
    <link rel="preconnect" href="https://api.example.com" crossorigin>
</head>
```

#### 预加载关键资源

```html
<head>
    <link rel="preload" href="css/common.css" as="style">
    <link rel="preload" href="js/common.js" as="script">
</head>
```

---

## 工具使用

### DOMCache - DOM缓存管理器

```javascript
// 批量获取元素
const {result, loading, button} = Xingyu.DOMCache.batch({
    result: '#result-container',
    loading: '.loading',
    button: '.btn-submit'
});

// 获取统计信息
const stats = Xingyu.DOMCache.getStats();
console.log(`缓存命中率: ${stats.size / stats.maxSize * 100}%`);
```

### EventManager - 事件管理器

```javascript
// 批量添加监听器
const removeListeners = Xingyu.EventManager.batch([
    [button1, 'click', handler1],
    [button2, 'click', handler2],
    [window, 'scroll', handler3, { passive: true }]
]);

// 一次性移除所有
removeListeners();

// 暂停和恢复
Xingyu.EventManager.pause('scroll');
// ... 某些操作
Xingyu.EventManager.resume('scroll');
```

### Performance - 性能工具集

```javascript
// 防抖用户输入
const debouncedSearch = Xingyu.Performance.debounce(search, 300);

// 节流滚动事件
const throttledScroll = Xingyu.Performance.throttle(onScroll, 100);

// RAF节流（更适合动画）
const rafThrottled = Xingyu.Performance.rafThrottle(updateAnimation);
```

### DynamicLoader - 动态加载器

```javascript
// 按优先级预加载
Xingyu.DynamicLoader.preloadByPriority('high');

// 获取加载统计
const stats = Xingyu.DynamicLoader.getStats();
console.log(`节省加载量: ${stats.savingsPercent}%`);
```

### DataOptimizer - 数据优化器

```javascript
// 预加载数据
Xingyu.DataOptimizer.preload(['tarot', 'meihua']);

// 检查缓存状态
if (Xingyu.DataOptimizer.isCached('tarot')) {
    console.log('塔罗数据已缓存');
}

// 获取缓存统计
const stats = Xingyu.DataOptimizer.getStats();
console.log(`内存缓存: ${stats.memory.count}个`);
console.log(`存储缓存: ${stats.storage.count}个`);
```

---

## 最佳实践

### 1. 首屏优化

```javascript
// 1. 关键CSS内联
// 2. 延迟非关键脚本
<script defer src="js/modules/share-module.js"></script>

// 3. 使用动态加载
document.addEventListener('DOMContentLoaded', () => {
    Xingyu.DynamicLoader.load(['analytics', 'share-module']);
});
```

### 2. 运行时优化

```javascript
// 1. 使用requestAnimationFrame
function animate() {
    update();
    requestAnimationFrame(animate);
}

// 2. 避免同步布局
// ❌ 强制同步布局
element.style.height = element.offsetHeight + 10 + 'px';

// ✅ 批量读写
const height = element.offsetHeight; // 读
element.style.height = height + 10 + 'px'; // 写
```

### 3. 内存优化

```javascript
// 1. 及时清理引用
function processLargeData(data) {
    const processed = processData(data);
    data = null; // 释放大对象引用
    return processed;
}

// 2. 使用事件管理器自动清理
const remove = Xingyu.EventManager.on(element, 'click', handler);
// 组件销毁时
remove();

// 3. 定期清理缓存
setInterval(() => {
    Xingyu.DOMCache.clearAll();
    Xingyu.DataOptimizer.clearCache();
}, 300000); // 每5分钟
```

---

## 性能监控

### 1. 使用Performance API

```javascript
// 标记性能点
performance.mark('feature-start');

// 执行功能
doFeature();

performance.mark('feature-end');

// 测量
performance.measure('feature', 'feature-start', 'feature-end');

// 获取测量结果
const measures = performance.getEntriesByName('feature');
console.log(`功能耗时: ${measures[0].duration}ms`);
```

### 2. 使用Navigation Timing

```javascript
window.addEventListener('load', () => {
    const timing = performance.timing;
    const loadTime = timing.loadEventEnd - timing.navigationStart;
    const domReady = timing.domContentLoadedEventEnd - timing.navigationStart;

    console.log(`页面加载时间: ${loadTime}ms`);
    console.log(`DOM就绪时间: ${domReady}ms`);
});
```

### 3. 使用Resource Timing

```javascript
window.addEventListener('load', () => {
    const resources = performance.getEntriesByType('resource');

    resources.forEach(resource => {
        console.log(`${resource.name}: ${resource.duration}ms`);
    });
});
```

### 4. 自定义性能监控

```javascript
// 创建性能监控器
class PerformanceMonitor {
    constructor() {
        this.metrics = {};
    }

    start(key) {
        this.metrics[key] = {
            start: performance.now(),
            end: null,
            duration: null
        };
    }

    end(key) {
        if (this.metrics[key]) {
            this.metrics[key].end = performance.now();
            this.metrics[key].duration =
                this.metrics[key].end - this.metrics[key].start;
        }
    }

    report() {
        console.table(this.metrics);
    }
}

// 使用
const monitor = new PerformanceMonitor();
monitor.start('tarot-reading');
// ... 执行测算
monitor.end('tarot-reading');
monitor.report();
```

---

## 性能检查清单

### 发布前检查

- [ ] 运行Lighthouse测试，得分> 90
- [ ] 检查首屏加载时间 < 2s
- [ ] 检查交互就绪时间 < 3s
- [ ] 启用代码分割和懒加载
- [ ] 启用图片懒加载
- [ ] 压缩所有资源文件
- [ ] 启用浏览器缓存
- [ ] 使用CDN分发静态资源
- [ ] 优化关键渲染路径
- [ ] 移除未使用的CSS/JS

### 开发时检查

- [ ] 使用DOMCache缓存DOM查询
- [ ] 使用EventManager管理事件
- [ ] 使用防抖/节流优化高频事件
- [ ] 使用虚拟列表处理大数据
- [ ] 避免强制同步布局
- [ ] 避免内存泄漏
- [ ] 定期清理缓存
- [ ] 优化大数据处理
- [ ] 使用Web Worker处理密集计算

---

## 常见性能问题

### 问题1: 首屏加载慢

**症状**: 页面白屏时间长

**解决方案**:
1. 代码分割，按需加载
2. 预加载关键资源
3. 延迟非关键脚本
4. 优化关键CSS

### 问题2: 滚动卡顿

**症状**: 滚动时页面卡顿

**解决方案**:
1. 使用节流函数
2. 使用passive事件监听
3. 使用requestAnimationFrame
4. 使用虚拟列表

### 问题3: 内存占用高

**症状**: 长时间使用后变慢

**解决方案**:
1. 及时清理事件监听器
2. 定期清理缓存
3. 避免内存泄漏
4. 使用WeakMap/WeakSet

### 问题4: 大数据渲染慢

**症状**: 列表页面响应慢

**解决方案**:
1. 使用虚拟列表
2. 分页加载
3. 使用数据缓存
4. 延迟渲染非可见项

---

## 更多资源

- [API参考](docs/API.md)
- [开发指南](docs/DEVELOPMENT.md)
- [测试指南](docs/TESTING.md)
- [Web.dev性能指南](https://web.dev/performance/)
- [Google性能优化](https://developers.google.com/web/fundamentals/performance/)

---

**最后更新**: 2026-03-19
