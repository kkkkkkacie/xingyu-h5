#!/bin/bash

# 星语App - 构建脚本
# 用于压缩和合并JS/CSS文件
# 使用方法: ./build.sh

set -e  # 遇到错误立即退出

echo "🚀 星语App - 开始构建..."

# ========== 配置 ==========

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
H5_DIR="$PROJECT_DIR/h5"
DIST_DIR="$PROJECT_DIR/dist"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ========== 工具函数 ==========

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# ========== 检查依赖 ==========

log_info "检查构建工具..."

# 检查Node.js
if ! command -v node &> /dev/null; then
    log_error "Node.js未安装，请先安装Node.js"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    log_error "npm未安装"
    exit 1
fi

# ========== 安装构建依赖 ==========

log_info "检查并安装构建依赖..."

if [ ! -d "$PROJECT_DIR/node_modules" ]; then
    log_info "安装构建依赖（首次运行）..."
    cd "$PROJECT_DIR"
    npm install --save-dev \
        terser \
        clean-css-cli \
        html-minifier-terser
fi

# ========== 清理输出目录 ==========

log_info "清理输出目录..."
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR/js"
mkdir -p "$DIST_DIR/css"

# ========== 复制基础文件 ==========

log_info "复制基础文件..."
cp -r "$H5_DIR"/*.html "$DIST_DIR/" 2>/dev/null || true
cp -r "$H5_DIR/tools" "$DIST_DIR/" 2>/dev/null || true
cp -r "$H5_DIR/assets" "$DIST_DIR/" 2>/dev/null || true

# ========== 压缩CSS文件 ==========

log_info "压缩CSS文件..."

CSS_FILES=(
    "css/common.css"
    "css/mobile.css"
    "css/astro-chart.css"
    "css/bazi.css"
    "css/tarot.css"
    "css/meihua.css"
    "css/stardice.css"
    "css/peach.css"
    "css/ziwei.css"
    "css/prayer.css"
    "css/draw.css"
    "css/calendar.css"
    "css/coin.css"
)

for css_file in "${CSS_FILES[@]}"; do
    input="$H5_DIR/$css_file"
    output="$DIST_DIR/$css_file"

    if [ -f "$input" ]; then
        mkdir -p "$(dirname "$output")"
        log_info "  压缩: $css_file"

        # 使用clean-css压缩
        npx clean-css-cli -o "$output" "$input"

        # 显示压缩效果
        original_size=$(wc -c < "$input")
        compressed_size=$(wc -c < "$output")
        reduction=$((100 - (compressed_size * 100 / original_size)))

        log_info "    $original_size → $compressed_size bytes (${reduction}% 减少)"
    fi
done

# ========== 压缩JS文件 ==========

log_info "压缩JS文件..."

# 核心JS文件（按加载顺序）
CORE_JS_FILES=(
    "js/error-handler.js"
    "js/resource-manager.js"
    "js/shared-metadata.js"
    "js/core.js"
    "js/ui-helpers.js"
    "js/common.js"
    "js/security.js"
    "js/ux-enhancements.js"
)

# 功能模块JS文件
MODULE_JS_FILES=(
    "js/lunar-converter.js"
    "js/fortune-logic.js"
    "js/bazi-module.js"
    "js/astro-chart-data.js"
    "js/astro-chart-calc.js"
    "js/astro-chart-module.js"
    "js/tarot-data.js"
    "js/tarot.js"
    "js/tarot-module.js"
    "js/stardice-data.js"
    "js/stardice-module.js"
    "js/meihua-data.js"
    "js/meihua.js"
    "js/meihua-module.js"
    "js/peach-data.js"
    "js/ziwei-data.js"
    "js/ziwei.js"
    "js/prayer-data.js"
    "js/draw-data.js"
    "js/coin-data.js"
    "js/calendar-data.js"
)

# 压缩核心JS文件
for js_file in "${CORE_JS_FILES[@]}"; do
    input="$H5_DIR/$js_file"
    output="$DIST_DIR/$js_file"

    if [ -f "$input" ]; then
        mkdir -p "$(dirname "$output")"
        log_info "  压缩: $js_file"

        # 使用terser压缩
        npx terser "$input" \
            -c \
            -m \
            --ecma 2015 \
            -o "$output"

        # 显示压缩效果
        original_size=$(wc -c < "$input")
        compressed_size=$(wc -c < "$output")
        reduction=$((100 - (compressed_size * 100 / original_size)))

        log_info "    $original_size → $compressed_size bytes (${reduction}% 减少)"
    fi
done

# 压缩模块JS文件
for js_file in "${MODULE_JS_FILES[@]}"; do
    input="$H5_DIR/$js_file"
    output="$DIST_DIR/$js_file"

    if [ -f "$input" ]; then
        mkdir -p "$(dirname "$output")"
        log_info "  压缩: $js_file"

        # 使用terser压缩
        npx terser "$input" \
            -c \
            -m \
            --ecma 2015 \
            -o "$output"

        # 显示压缩效果
        original_size=$(wc -c < "$input")
        compressed_size=$(wc -c < "$output")
        reduction=$((100 - (compressed_size * 100 / original_size)))

        log_info "    $original_size → $compressed_size bytes (${reduction}% 减少)"
    fi
done

# ========== 创建合并文件 ==========

log_info "创建合并文件..."

# 合并核心JS
cat > "$DIST_DIR/js/core-bundle.min.js" << 'EOF'
/* 星语App - 核心库合并文件 */
/* 生成时间: */ /*TIMESTAMP*/
EOF

for js_file in "${CORE_JS_FILES[@]}"; do
    input="$DIST_DIR/$js_file"
    if [ -f "$input" ]; then
        cat "$input" >> "$DIST_DIR/js/core-bundle.min.js"
        echo >> "$DIST_DIR/js/core-bundle.min.js"
    fi
done

log_info "  创建: js/core-bundle.min.js"

# 合并CSS
cat > "$DIST_DIR/css/bundle.min.css" << 'EOF'
/* 星语App - 样式合并文件 */
/* 生成时间: */ /*TIMESTAMP*/
EOF

for css_file in "css/common.css" "css/mobile.css"; do
    input="$DIST_DIR/$css_file"
    if [ -f "$input" ]; then
        cat "$input" >> "$DIST_DIR/css/bundle.min.css"
        echo >> "$DIST_DIR/css/bundle.min.css"
    fi
done

log_info "  创建: css/bundle.min.css"

# ========== 生成构建报告 ==========

log_info "生成构建报告..."

total_original=0
total_compressed=0

# 统计JS文件大小
for js_file in "${CORE_JS_FILES[@]}" "${MODULE_JS_FILES[@]}"; do
    input="$H5_DIR/$js_file"
    output="$DIST_DIR/$js_file"

    if [ -f "$input" ] && [ -f "$output" ]; then
        original_size=$(wc -c < "$input")
        compressed_size=$(wc -c < "$output")

        total_original=$((total_original + original_size))
        total_compressed=$((total_compressed + compressed_size))
    fi
done

# 统计CSS文件大小
for css_file in "${CSS_FILES[@]}"; do
    input="$H5_DIR/$css_file"
    output="$DIST_DIR/$css_file"

    if [ -f "$input" ] && [ -f "$output" ]; then
        original_size=$(wc -c < "$input")
        compressed_size=$(wc -c < "$output")

        total_original=$((total_original + original_size))
        total_compressed=$((total_compressed + compressed_size))
    fi
done

# 计算总体减少百分比
total_reduction=$((100 - (total_compressed * 100 / total_original)))

# 生成报告
cat > "$DIST_DIR/build-report-$TIMESTAMP.txt" << EOF
星语App - 构建报告
==================

构建时间: $(date)
构建环境: $(node -v) / $(npm -v)

文件统计:
---------
原始大小: $(printf "%'d" $total_original) bytes
压缩大小: $(printf "%'d" $total_compressed) bytes
减少比例: ${total_reduction}%
节省空间: $(printf "%'d" $((total_original - total_compressed))) bytes

文件清单:
---------
$(cd "$DIST_DIR" && find . -type f \( -name "*.js" -o -name "*.css" \) -exec ls -lh {} \; | awk '{print $9, $5}')

构建成功！输出目录: $DIST_DIR
EOF

# ========== 完成 ==========

echo ""
log_info "✅ 构建完成！"
log_info "📦 输出目录: $DIST_DIR"
log_info "📊 总计压缩: ${total_reduction}%"
log_info "💾 节省空间: $((total_original - total_compressed)) bytes"
echo ""
log_info "🎉 下一步："
echo "  1. 查看构建报告: cat $DIST_DIR/build-report-$TIMESTAMP.txt"
echo "  2. 测试构建产物: cd $DIST_DIR && python3 -m http.server 8888"
echo "  3. 部署到服务器: scp -r $DIST_DIR/* user@server:/var/www/html/"
echo ""
