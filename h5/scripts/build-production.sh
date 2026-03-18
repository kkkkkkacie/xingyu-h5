#!/bin/bash

# 星语App - 生产环境构建脚本
# 功能：压缩HTML/CSS/JS，优化性能

set -e  # 遇到错误立即退出

echo "🚀 开始构建生产环境..."

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_DIR="/Users/test/AI中心/05-项目空间/xingyu-h5/h5"
DIST_DIR="$PROJECT_DIR/dist"

# 清理并创建输出目录
echo "📁 清理输出目录..."
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR"
mkdir -p "$DIST_DIR/css"
mkdir -p "$DIST_DIR/js"
mkdir -p "$DIST_DIR/tools"
mkdir -p "$DIST_DIR/fortune"
mkdir -p "$DIST_DIR/assets"

# 复制静态资源
echo "📦 复制静态资源..."
cp -r "$PROJECT_DIR/assets" "$DIST_DIR/"

# ========== HTML压缩 ==========

echo "🗜️  压缩HTML文件..."

# 压缩根目录HTML
for html_file in "$PROJECT_DIR"/*.html; do
    if [ -f "$html_file" ]; then
        filename=$(basename "$html_file")
        echo "  - $filename"

        # HTML压缩：移除注释、多余空格、换行
        sed -E '
            # 移除HTML注释
            /<!--.*?-->/d
            # 移除行首行尾空格
            s/^[[:space:]]*//
            s/[[:space:]]*$//
            # 合并多个空格为单个空格
            s/[[:space:]]+/ /g
            # 移除空行
            /^$/d
        ' "$html_file" > "$DIST_DIR/$filename"
    fi
done

# 压缩tools目录HTML
for html_file in "$PROJECT_DIR/tools"/*.html; do
    if [ -f "$html_file" ]; then
        filename=$(basename "$html_file")
        echo "  - tools/$filename"
        sed -E '
            /<!--.*?-->/d
            s/^[[:space:]]*//
            s/[[:space:]]*$//
            s/[[:space:]]+/ /g
            /^$/d
        ' "$html_file" > "$DIST_DIR/tools/$filename"
    fi
done

# 压缩fortune目录HTML
for html_file in "$PROJECT_DIR/fortune"/*.html; do
    if [ -f "$html_file" ]; then
        filename=$(basename "$html_file")
        echo "  - fortune/$filename"
        sed -E '
            /<!--.*?-->/d
            s/^[[:space:]]*//
            s/[[:space:]]*$//
            s/[[:space:]]+/ /g
            /^$/d
        ' "$html_file" > "$DIST_DIR/fortune/$filename"
    fi
done

# ========== CSS压缩 ==========

echo "🎨 压缩CSS文件..."

for css_file in "$PROJECT_DIR/css"/*.css; do
    if [ -f "$css_file" ]; then
        filename=$(basename "$css_file")
        echo "  - $filename"

        # CSS压缩
        sed -E '
            # 移除注释
            /\/\*.*?\*\//d
            # 移除多余空格和换行
            s/[[:space:]]+/ /g
            s/^[[:space:]]//g
            s/[[:space:]]$//g
            # 移除属性值前后的空格
            s/: /:/g
            s/; /;/g
            s/\{ /\{/g
            s/\} /\}/g
            # 移除空行
            /^$/d
        ' "$css_file" > "$DIST_DIR/css/$filename"
    fi
done

# ========== JS压缩 ==========

echo "⚡ 压缩JS文件..."

for js_file in "$PROJECT_DIR/js"/*.js; do
    if [ -f "$js_file" ]; then
        filename=$(basename "$js_file")
        echo "  - $filename"

        # JS基础压缩（移除注释、多余空格）
        sed -E '
            # 移除单行注释
            s|//.*||g
            # 移除多行注释（简单版本）
            s|/\*.*?\*/||g
            # 移除行首行尾空格
            s/^[[:space:]]*//
            s/[[:space:]]*$//
            # 移除空行
            /^$/d
        ' "$js_file" > "$DIST_DIR/js/$filename"
    fi
done

# ========== 创建缓存清单 ==========

echo "📋 创建缓存清单..."

cat > "$DIST_DIR/cache.manifest" << 'EOF'
CACHE MANIFEST
# 版本: 2026.03.17

# CSS文件
CACHE:
css/common.css
css/mobile.css
css/bazi.css
css/tarot.css
css/ziwei.css
css/meihua.css

# JS文件
js/shared-metadata.js
js/common.js
js/ui-helpers.js
js/security.js
js/ux-enhancements.js

# 图片
assets/images/favicon.ico

# 需要网络连接的资源
NETWORK:
*

# 备用页面
FALLBACK:
EOF

# ========== 创建 .htaccess ==========

echo "⚙️  创建服务器配置..."

cat > "$DIST_DIR/.htaccess" << 'EOF'
# Apache服务器配置

# 启用Gzip压缩
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/css application/javascript
    AddOutputFilterByType DEFLATE application/json
</IfModule>

# 设置缓存
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
    ExpiresByType image/x-icon "access plus 1 year"
</IfModule>

# 安全头
<IfModule mod_headers.c>
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "DENY"
    Header set X-XSS-Protection "1; mode=block"
</IfModule>

# 强制HTTPS（生产环境取消注释）
# <IfModule mod_rewrite.c>
#     RewriteEngine On
#     RewriteCond %{HTTPS} off
#     RewriteRule ^(.*)$ https://%{HTTP_HOST%{REQUEST_URI}} [L,R=301]
# </IfModule>
EOF

# ========== 创建 robots.txt ==========

echo "🤖 创建robots.txt..."

cat > "$DIST_DIR/robots.txt" << 'EOF'
User-agent: *
Allow: /

# 禁止爬取测试文件
Disallow: /test-
Disallow: /minimal-

# 站点地图
Sitemap: https://xingyu.app/sitemap.xml
EOF

# ========== 创建 Nginx配置示例 ==========

echo "🌐 创建Nginx配置示例..."

mkdir -p "$DIST_DIR/server-config"

cat > "$DIST_DIR/server-config/nginx.conf" << 'EOF'
# Nginx配置示例
# 放置在 /etc/nginx/sites-available/xingyu-app

server {
    listen 80;
    server_name xingyu.app www.xingyu.app;

    # 强制HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name xingyu.app www.xingyu.app;

    # SSL证书配置
    ssl_certificate /etc/letsencrypt/live/xingyu.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/xingyu.app/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 网站根目录
    root /var/www/xingyu-app/dist;
    index index.html;

    # Gzip压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/html text/css application/javascript application/json image/svg+xml;

    # 缓存配置
    location ~* \.(css|js|png|jpg|jpeg|gif|svg|ico)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # 安全头
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # SPA路由支持（如果需要）
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 禁止访问隐藏文件
    location ~ /\. {
        deny all;
    }
}
EOF

# ========== 生成构建报告 ==========

echo ""
echo "📊 构建报告"
echo "================================"

# 统计文件数量和大小
TOTAL_ORIG=$(du -sh "$PROJECT_DIR" | cut -f1)
TOTAL_DIST=$(du -sh "$DIST_DIR" | cut -f1)

HTML_COUNT=$(find "$DIST_DIR" -name "*.html" | wc -l | tr -d ' ')
CSS_COUNT=$(find "$DIST_DIR/css" -name "*.css" | wc -l | tr -d ' ')
JS_COUNT=$(find "$DIST_DIR/js" -name "*.js" | wc -l | tr -d ' ')

echo "原始大小: $TOTAL_ORIG"
echo "构建大小: $TOTAL_DIST"
echo ""
echo "文件统计:"
echo "  - HTML文件: $HTML_COUNT 个"
echo "  - CSS文件: $CSS_COUNT 个"
echo "  - JS文件: $JS_COUNT 个"
echo ""
echo "输出目录: $DIST_DIR"
echo "================================"

# ========== 完成 ==========

echo ""
echo -e "${GREEN}✅ 构建完成！${NC}"
echo ""
echo "📌 下一步："
echo "  1. 检查构建文件: ls -la $DIST_DIR"
echo "  2. 本地测试: cd $DIST_DIR && python3 -m http.server 8888"
echo "  3. 部署到服务器: scp -r $DIST_DIR/* user@server:/var/www/"
echo ""
