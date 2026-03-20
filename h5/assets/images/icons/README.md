# PWA图标目录

此目录存放PWA应用图标，需要以下尺寸：

## 必需图标

| 文件名 | 尺寸 | 用途 |
|-------|------|------|
| icon-72.png | 72x72 | Android小图标 |
| icon-96.png | 96x96 | Android通知图标 |
| icon-128.png | 128x128 | Android中图标 |
| icon-144.png | 144x144 | iOS Web Clip |
| icon-152.png | 152x152 | iPad |
| icon-192.png | 192x192 | Android大图标（必需） |
| icon-384.png | 384x384 | Android超大图标 |
| icon-512.png | 512x512 | 启动画面（必需） |

## 快捷方式图标（可选）

| 文件名 | 尺寸 | 用途 |
|-------|------|------|
| fortune-96.png | 96x96 | 今日运势快捷方式 |
| tarot-96.png | 96x96 | 塔罗占卜快捷方式 |
| bazi-96.png | 96x96 | 生辰八字快捷方式 |
| badge-72.png | 72x72 | 推送通知徽章 |

## 设计规范

- **格式**: PNG（透明背景）
- **安全区**: 图标内容应在中心80%区域内
- **颜色**: 建议使用品牌色 #6366f1（紫色）
- **风格**: 简洁、易识别

## 生成工具推荐

1. **在线工具**: https://realfavicongenerator.net/
2. **PWA Asset Generator**: `npm install -g pwa-asset-generator`

## 使用示例

```bash
# 使用pwa-asset-generator生成图标
pwa-asset-generator logo.png ./ --icon-only
```

---

*请在部署前放置所有必需图标*
