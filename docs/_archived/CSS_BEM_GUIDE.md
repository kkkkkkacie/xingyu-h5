# 🎨 星语App - CSS命名规范（BEM）

> 版本：1.0.0
> 生效时间：2026-03-18

---

## 📋 BEM命名规范

### 基本规则

```
Block__Element--Modifier
```

- **Block（块）**：独立的页面组件
- **Element（元素）**：块的组成部分
- **Modifier（修饰符）**：块或元素的变体

### 命名约定

| 类型 | 规范 | 示例 |
|------|------|------|
| Block | 小写字母+连字符 | `.chart-type-selector` |
| Element | 双下划线分隔 | `.chart-type-btn__icon` |
| Modifier | 双连字符前缀 | `.chart-type-btn--active` |
| 多单词 | 连字符连接 | `.big-three-card` |

### 禁止事项

- ❌ 驼峰命名：`resultTitle` → ✅ `result__title`
- ❌ 单下划线：`result_title` → ✅ `result__title`
- ❌ 无意义缩写：`btn` → ✅ `button`
- ❌ 过度嵌套：超过3层元素

---

## 🔄 命名转换对照表

### astro-chart.css

| 当前命名（错误） | BEM命名（正确） | 说明 |
|----------------|----------------|------|
| `.result-title` | `.chart-result__title` | 结果标题 |
| `.result-subtitle` | `.chart-result__subtitle` | 结果副标题 |
| `.type-icon` | `.chart-type-btn__icon` | 类型图标 |
| `.type-name` | `.chart-type-btn__name` | 类型名称 |
| `.type-desc` | `.chart-type-btn__desc` | 类型描述 |
| `.input-title` | `.input__title` 或 `.input-group__title` | 输入标题 |
| `.chart-section h3` | `.chart-section__title` | 区块标题 |

### bazi.css

| 当前命名（错误） | BEM命名（正确） | 说明 |
|----------------|----------------|------|
| `.fortune-result` | `.bazi-result` | 八字结果 |
| `.tool-icon` | `.tool-card__icon` | 工具图标 |
| `.tool-name` | `.tool-card__name` | 工具名称 |
| `.tool-desc` | `.tool-card__desc` | 工具描述 |

### 通用命名

| 当前命名（错误） | BEM命名（正确） | 说明 |
|----------------|----------------|------|
| `.success` | `.toast--success` | 成功提示 |
| `.error` | `.toast--error` | 错误提示 |
| `.warning` | `.toast--warning` | 警告提示 |
| `.info` | `.toast--info` | 信息提示 |
| `.btn-primary` | `.button--primary` | 主按钮 |
| `.btn-secondary` | `.button--secondary` | 次按钮 |

---

## ✅ 符合BEM的命名示例

### ✅ 正确示例

```css
/* Block */
.chart-result {}

/* Element */
.chart-result__title {}
.chart-result__subtitle {}
.chart-result__content {}

/* Modifier */
.chart-result--loading {}
.chart-result--error {}

/* 组合使用 */
.chart-type-btn {}
.chart-type-btn__icon {}
.chart-type-btn__name {}
.chart-type-btn--active {}
.chart-type-btn--disabled {}
```

### ❌ 错误示例

```css
/* ❌ 驼峰命名 */
.resultTitle {}
.bigThreeCard {}

/* ❌ 单下划线 */
.result_title {}
.big_three_card {}

/* ❌ 过于简短 */
.btn {}
.icon {}
.txt {}
```

---

## 📝 修复优先级

### P0 - 立即修复（核心页面）

1. `astro-chart.css` - 星盘页面（已部分符合）
2. `bazi.css` - 八字页面
3. `tarot.css` - 塔罗页面
4. `common.css` - 公共样式

### P1 - 尽快修复（工具页面）

5. `meihua.css` - 梅花易数
6. `stardice.css` - 星骰
7. `peach.css` - 桃花运势
8. `ziwei.css` - 紫微斗数
9. `prayer.css` - 求签祈福
10. `draw.css` - 抽签占卜
11. `calendar.css` - 黄历查询
12. `coin.css` - 抛硬币

### P2 - 逐步优化（细节完善）

13. 修复HTML中的类名引用
14. 修复JavaScript中的类名引用
15. 更新组件文档

---

## 🔧 修复流程

### 1. CSS文件修复

```bash
# 使用sed批量替换
sed -i '' 's/\.result-title/.chart-result__title/g' astro-chart.css
sed -i '' 's/\.result-subtitle/.chart-result__subtitle/g' astro-chart.css
```

### 2. HTML文件修复

```bash
# 更新HTML中的class引用
sed -i '' 's/result-title/chart-result__title/g' astro-chart.html
sed -i '' 's/result-subtitle/chart-result__subtitle/g' astro-chart.html
```

### 3. JavaScript文件修复

```javascript
// 更新JS中的类名引用
const resultTitle = document.querySelector('.chart-result__title');
```

---

## 📊 进度跟踪

| CSS文件 | 状态 | 进度 |
|---------|------|------|
| astro-chart.css | ⏳ 进行中 | 0% |
| bazi.css | ⏳ 待处理 | 0% |
| tarot.css | ⏳ 待处理 | 0% |
| common.css | ⏳ 待处理 | 0% |
| meihua.css | ⏳ 待处理 | 0% |
| stardice.css | ⏳ 待处理 | 0% |
| peach.css | ⏳ 待处理 | 0% |
| ziwei.css | ⏳ 待处理 | 0% |
| prayer.css | ⏳ 待处理 | 0% |
| draw.css | ⏳ 待处理 | 0% |
| calendar.css | ⏳ 待处理 | 0% |
| coin.css | ⏳ 待处理 | 0% |

---

## 🎯 验收标准

### 必须满足

- ✅ 所有类名符合BEM规范
- ✅ HTML/CSS/JS中的类名引用一致
- ✅ 无驼峰命名
- ✅ 无单下划线命名
- ✅ 无过度简写

### 质量标准

- ⭐⭐⭐ 90%以上类名符合BEM
- ⭐⭐⭐⭐ 95%以上类名符合BEM
- ⭐⭐⭐⭐⭐ 100%类名符合BEM

---

## 📚 参考资料

- [BEM官方文档](https://getbem.com/)
- [CSS BEM命名指南](https://css-tricks.com/bem-101/)
- [BEM最佳实践](https://en.bem.info/methodology/)

---

**创建时间**：2026-03-18
**维护者**：Claude Code
**更新频率**：每CSS文件修复后更新
