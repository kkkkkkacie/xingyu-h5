# 🎯 分享功能实现计划

> 创建时间：2026-03-18
> 预计工时：16小时
> 优先级：🟡 P1

---

## 📋 需求分析

### 功能需求

1. **海报生成** - 将测算结果生成精美海报图片
2. **微信分享** - 集成微信JSSDK实现分享功能
3. **保存图片** - 用户可保存海报到相册

### 技术方案

| 功能 | 技术选型 | 说明 |
|------|----------|------|
| 海报生成 | html2canvas | 将DOM转换为图片 |
| 微信分享 | 微信JSSDK | 自定义分享标题、描述、缩略图 |
| 图片保存 | a标签下载 | 触发浏览器下载行为 |

---

## 🏗️ 实现步骤

### 阶段1：基础功能搭建（4小时）

**1.1 安装依赖**
```bash
npm install html2canvas
```

**1.2 创建分享模块**
- 文件：`h5/js/share-module.js`
- 功能：
  - 生成海报函数
  - 保存图片函数
  - 微信分享配置函数

**1.3 创建海报模板**
- 文件：`h5/css/share-poster.css`
- 内容：
  - 海报容器样式
  - 品牌Logo区域
  - 测算结果展示区
  - 二维码区域
  - 品牌标语

### 阶段2：海报生成功能（6小时）

**2.1 海报布局设计**
```
┌─────────────────────┐
│   [品牌Logo]        │
│   星语·专业命理      │
├─────────────────────┤
│                     │
│  [测算结果标题]     │
│  ● 生肖：龙         │
│  ● 五行：土         │
│  ● 运势：大吉       │
│                     │
│  [运势详情]         │
│                     │
├─────────────────────┤
│   [二维码]          │
│   长按识别二维码     │
└─────────────────────┘
```

**2.2 实现generatePoster()函数**
```javascript
/**
 * 生成测算结果海报
 * @param {string} type - 测算类型（bazi/tarot/meihua等）
 * @param {Object} result - 测算结果数据
 * @param {Object} options - 配置选项
 * @returns {Promise<string>} 返回图片DataURL
 */
async function generatePoster(type, result, options = {}) {
    // 1. 创建临时DOM元素
    // 2. 应用样式
    // 3. 使用html2canvas转换
    // 4. 返回图片数据
}
```

**2.3 为各测算模块添加分享按钮**
- 八字测算页面
- 星盘页面
- 塔罗占卜页面
- 梅花易数页面
- 星骰占卜页面
- 紫微斗数页面

### 阶段3：微信分享集成（4小时）

**3.1 配置微信JSSDK**
```javascript
// 微信公众号配置
const WECHAT_CONFIG = {
    appId: 'YOUR_APP_ID',  // 需要替换
    timestamp: 0,
    nonceStr: '',
    signature: ''
};

// 初始化微信SDK
function initWeChatShare(config) {
    wx.config({
        debug: false,
        appId: config.appId,
        timestamp: config.timestamp,
        nonceStr: config.nonceStr,
        signature: config.signature,
        jsApiList: [
            'updateAppMessageShareData',
            'updateTimelineShareData',
            'onMenuShareAppMessage',
            'onMenuShareTimeline'
        ]
    });
}
```

**3.2 设置分享内容**
```javascript
/**
 * 设置微信分享内容
 * @param {Object} shareData - 分享数据
 */
function setWeChatShare(shareData) {
    wx.ready(() => {
        // 分享给朋友
        wx.updateAppMessageShareData({
            title: shareData.title,
            desc: shareData.description,
            link: shareData.link,
            imgUrl: shareData.imageUrl,
            success: () => {
                console.log('分享成功');
            }
        });

        // 分享到朋友圈
        wx.updateTimelineShareData({
            title: shareData.title,
            link: shareData.link,
            imgUrl: shareData.imageUrl,
            success: () => {
                console.log('分享成功');
            }
        });
    });
}
```

### 阶段4：图片保存功能（2小时）

**4.1 实现保存函数**
```javascript
/**
 * 保存图片到相册
 * @param {string} dataUrl - 图片DataURL
 * @param {string} filename - 文件名
 */
function saveImage(dataUrl, filename = 'xingyu-result.png') {
    // 创建下载链接
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.click();
}
```

**4.2 添加保存按钮**
- 在海报预览区域添加"保存图片"按钮
- 添加点击事件处理
- 显示保存成功提示

---

## 📁 文件结构

### 新增文件

```
h5/
├── js/
│   └── share-module.js          # 分享功能主模块
├── css/
│   └── share-poster.css         # 海报样式
└── images/
    └── logo-poster.png          # 海报用Logo
```

### 修改文件

```
h5/
├── tools/
│   ├── bazi.html               # 添加分享按钮
│   ├── astro-chart.html        # 添加分享按钮
│   ├── tarot.html              # 添加分享按钮
│   ├── meihua.html             # 添加分享按钮
│   ├── stardice.html           # 添加分享按钮
│   └── ziwei.html              # 添加分享按钮
└── index.html                   # 引入share-module.js
```

---

## 🎨 海报设计规范

### 尺寸规格

| 平台 | 宽度 | 高度 | 说明 |
|------|------|------|------|
| 微信朋友圈 | 1080px | 1920px | 9:16竖版 |
| 微信好友 | 800px | 800px | 1:1方形 |
| 通用版本 | 900px | 1600px | 9:16竖版 |

### 颜色规范

```css
/* 品牌色 */
--poster-primary: #8B5CF6;      /* 主紫色 */
--poster-secondary: #A78BFA;    /* 次紫色 */
--poster-accent: #F59E0B;       /* 强调色橙色 */

/* 文字色 */
--poster-title: #1F2937;        /* 标题色 */
--poster-text: #4B5563;         /* 正文色 */
--poster-light: #9CA3AF;        /* 浅色文字 */

/* 背景色 */
--poster-bg: #FFFFFF;           /* 白色背景 */
--poster-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### 字体规范

```css
/* 字号 */
--font-size-title: 48px;        /* 标题 */
--font-size-subtitle: 32px;     /* 副标题 */
--font-size-body: 24px;         /* 正文 */
--font-size-small: 18px;        /* 小字 */

/* 字重 */
--font-weight-bold: 700;        /* 粗体 */
--font-weight-normal: 400;      /* 常规 */
--font-weight-light: 300;       /* 细体 */
```

---

## 🔌 API接口需求

### 微信签名接口（后端）

```javascript
// GET /api/wechat/signature?url=xxx
{
  "appId": "wx1234567890",
  "timestamp": 1234567890,
  "nonceStr": "random",
  "signature": "calculated_signature"
}
```

### 图片上传接口（可选）

```javascript
// POST /api/share/upload
{
  "image": "base64_image_data"
}

// 返回
{
  "url": "https://cdn.example.com/share/xxx.png"
}
```

---

## 📊 分享数据结构

### 八字测算分享数据

```javascript
{
  type: 'bazi',
  title: '我的八字命盘分析',
  description: '生肖：龙 | 五行：土土 | 运势：大吉',
  result: {
    zodiac: '龙',
    wuxing: '土土',
    score: 85,
    advice: '运势大好，把握机遇！'
  },
  qrCode: 'https://xingyu.app/?ref=share'
}
```

### 星盘测算分享数据

```javascript
{
  type: 'astro-chart',
  title: '我的星盘分析报告',
  description: '太阳：白羊 | 月亮：狮子 | 上升：天秤',
  result: {
    sunSign: '白羊座',
    moonSign: '狮子座',
    risingSign: '天秤座'
  },
  qrCode: 'https://xingyu.app/?ref=share'
}
```

---

## ✅ 验收标准

### 功能验收

1. ✅ 点击"生成海报"按钮，能正确生成海报图片
2. ✅ 海报内容完整，包含测算结果和品牌信息
3. ✅ 海报样式美观，符合设计规范
4. ✅ 点击"保存图片"，能正确下载到相册
5. ✅ 微信环境下，分享按钮显示正确的标题和描述
6. ✅ 分享后，点击链接能正常打开应用

### 性能验收

1. ✅ 海报生成时间 < 3秒
2. ✅ 图片文件大小 < 500KB
3. ✅ 分享响应时间 < 1秒

### 兼容性验收

1. ✅ iOS Safari兼容
2. ✅ Android Chrome兼容
3. ✅ 微信内置浏览器兼容
4. ✅ 主流移动浏览器兼容

---

## 🚀 实施计划

### 第1周（4小时）

- [x] 创建share-module.js基础结构
- [ ] 实现generatePoster()基础版本
- [ ] 创建海报CSS样式

### 第2周（6小时）

- [ ] 完善海报生成逻辑
- [ ] 为各测算模块添加分享按钮
- [ ] 测试海报生成功能

### 第3周（4小时）

- [ ] 集成微信JSSDK
- [ ] 实现分享内容配置
- [ ] 测试微信分享功能

### 第4周（2小时）

- [ ] 实现图片保存功能
- [ ] 完善错误处理
- [ ] 全面测试和优化

---

## 💡 注意事项

1. **跨域问题** - html2canvas可能遇到图片跨域，需要处理
2. **微信认证** - 需要微信公众号认证才能使用JSSDK
3. **二维码生成** - 可以使用qrcode.js库生成
4. **图片质量** - 调整html2canvas的scale参数提高清晰度
5. **用户体验** - 海报生成时显示loading提示

---

**文档创建时间**：2026-03-18
**预计完成时间**：完成P1所有任务后
**状态**：🟡 进行中
