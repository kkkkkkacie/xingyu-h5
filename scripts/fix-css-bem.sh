#!/bin/bash

# CSS BEM命名自动修复脚本
# 用于批量修复CSS、HTML、JS文件中的类名

set -e

PROJECT_DIR="/Users/test/AI中心/05-项目空间/xingyu-h5"
H5_DIR="$PROJECT_DIR/h5"

# 颜色输出
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

# ========== 修复CSS文件 ==========

fix_css_file() {
    local file=$1
    local filename=$(basename "$file")

    log_info "修复CSS文件: $filename"

    local temp_file="${file}.tmp"
    cp "$file" "$temp_file"

    # 通用按钮类
    sed -i '' 's/\.btn /.button /g' "$temp_file"
    sed -i '' 's/\.btn-primary/.button--primary/g' "$temp_file"
    sed -i '' 's/\.btn-secondary/.button--secondary/g' "$temp_file"
    sed -i '' 's/\.btn-large/.button--large/g' "$temp_file"
    sed -i '' 's/\.btn-small/.button--small/g' "$temp_file"

    # 通用状态类
    sed -i '' 's/\.success/.message--success/g' "$temp_file"
    sed -i '' 's/\.error/.message--error/g' "$temp_file"
    sed -i '' 's/\.warning/.message--warning/g' "$temp_file"
    sed -i '' 's/\.info/.message--info/g' "$temp_file"

    # 结果相关
    sed -i '' 's/\.result-title/.chart-result__title/g' "$temp_file"
    sed -i '' 's/\.result-subtitle/.chart-result__subtitle/g' "$temp_file"

    # 工具卡片相关
    sed -i '' 's/\.tool-icon/.tool-card__icon/g' "$temp_file"
    sed -i '' 's/\.tool-name/.tool-card__name/g' "$temp_file"
    sed -i '' 's/\.tool-desc/.tool-card__desc/g' "$temp_file"

    # 移动临时文件
    mv "$temp_file" "$file"

    log_info "  完成: $filename"
}

# ========== 修复HTML文件 ==========

fix_html_file() {
    local file=$1
    local filename=$(basename "$file")

    if [[ "$filename" == "fix-css-bem.sh" ]]; then
        return
    fi

    log_info "修复HTML文件: $filename"

    local temp_file="${file}.tmp"
    cp "$file" "$temp_file"

    # 按钮类
    sed -i '' 's/class="btn"/class="button"/g' "$temp_file"
    sed -i '' "s/class='btn'/class='button'/g" "$temp_file"
    sed -i '' 's/btn-primary/button--primary/g' "$temp_file"
    sed -i '' 's/btn-secondary/button--secondary/g' "$temp_file"
    sed -i '' 's/btn-large/button--large/g' "$temp_file"
    sed -i '' 's/btn-small/button--small/g' "$temp_file"

    # 状态类
    sed -i '' 's/success/message--success/g' "$temp_file"
    sed -i '' 's/error/message--error/g' "$temp_file"
    sed -i '' 's/warning/message--warning/g' "$temp_file"
    sed -i '' 's/info/message--info/g' "$temp_file"

    # 结果类
    sed -i '' 's/result-title/chart-result__title/g' "$temp_file"
    sed -i '' 's/result-subtitle/chart-result__subtitle/g' "$temp_file"

    # 工具卡片类
    sed -i '' 's/tool-icon/tool-card__icon/g' "$temp_file"
    sed -i '' 's/tool-name/tool-card__name/g' "$temp_file"
    sed -i '' 's/tool-desc/tool-card__desc/g' "$temp_file"

    # 移动临时文件
    mv "$temp_file" "$file"

    log_info "  完成: $filename"
}

# ========== 修复JS文件 ==========

fix_js_file() {
    local file=$1
    local filename=$(basename "$file")

    log_info "修复JS文件: $filename"

    local temp_file="${file}.tmp"
    cp "$file" "$temp_file"

    # 按钮类
    sed -i '' "s/\.btn'/\.button'/g" "$temp_file"
    sed -i '' 's/\.btn"/\.button"/g' "$temp_file"
    sed -i '' 's/btn-primary/button--primary/g' "$temp_file"
    sed -i '' 's/btn-secondary/button--secondary/g' "$temp_file"

    # 状态类
    sed -i '' 's/success/message--success/g' "$temp_file"
    sed -i '' 's/error/message--error/g' "$temp_file"
    sed -i '' 's/warning/message--warning/g' "$temp_file"
    sed -i '' 's/info/message--info/g' "$temp_file"

    # 移动临时文件
    mv "$temp_file" "$file"

    log_info "  完成: $filename"
}

# ========== 批量处理 ==========

log_info "🚀 开始修复CSS命名..."

# 修复CSS文件
log_info "📄 处理CSS文件..."
CSS_COUNT=0
find "$H5_DIR/css" -name "*.css" -type f | while read -r file; do
    fix_css_file "$file"
    CSS_COUNT=$((CSS_COUNT + 1))
done

# 修复HTML文件
log_info "📄 处理HTML文件..."
HTML_COUNT=0
find "$H5_DIR" -name "*.html" -type f | while read -r file; do
    fix_html_file "$file"
    HTML_COUNT=$((HTML_COUNT + 1))
done

# 修复JS文件
log_info "📄 处理JS文件..."
JS_COUNT=0
find "$H5_DIR/js" -name "*.js" -type f | while read -r file; do
    fix_js_file "$file"
    JS_COUNT=$((JS_COUNT + 1))
done

log_info "✅ CSS命名修复完成！"
echo ""
log_info "📊 修复统计："
log_info "  - CSS文件: $CSS_COUNT 个"
log_info "  - HTML文件: $HTML_COUNT 个"
log_info "  - JS文件: $JS_COUNT 个"
echo ""
log_info "🎯 下一步："
log_info "  1. 测试页面显示是否正常"
log_info "  2. 检查浏览器控制台是否有错误"
log_info "  3. 验证所有功能正常工作"
echo ""
