#!/bin/bash
# 批量为测算页面添加分享功能

cd /Users/test/AI中心/05-项目空间/xingyu-h5/h5/tools

# 要处理的页面列表
pages=("astro-chart.html" "tarot.html" "meihua.html" "stardice.html" "ziwei.html")

for page in "${pages[@]}"; do
    echo "处理页面: $page"

    # 1. 修复 message--error-handler.js 引用
    sed -i '' 's|<script src="../js/message--error-handler.js"></script>|<script src="../js/error-handler.js"></script>|g' "$page"

    # 2. 在最后一个 script 标签前添加 html2canvas 和分享模块
    # 查找最后一个script标签（bazi-module.js或特定模块js）
    # 在 </script> 后、下一个 <script> 前插入新脚本

    # 3. 检查是否已包含html2canvas
    if ! grep -q "html2canvas" "$page"; then
        # 在最后一个自定义script之前插入
        sed -i '' '/<script src="..\/js\/[^/]*-module\.js"><\/script>/a\
\
<!-- html2canvas for poster generation -->\
<script src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"><\/script>\
<!-- Share module -->\
<script src="../js/share-module.js"><\/script>\
<!-- Share integration -->\
<script src="../js/share-integration.js"><\/script>
' "$page"
        echo "  ✓ 添加分享模块脚本"
    else
        echo "  - html2canvas已存在，跳过"
    fi

    # 4. 在页面script中添加分享配置
    # 查找页面类型
    page_type=""
    case "$page" in
        "astro-chart.html")
            page_type="astro-chart"
            ;;
        "tarot.html")
            page_type="tarot"
            ;;
        "meihua.html")
            page_type="meihua"
            ;;
        "stardice.html")
            page_type="stardice"
            ;;
        "ziwei.html")
            page_type="ziwei"
            ;;
    esac

    # 5. 在页面script标签内添加初始化代码（如果没有的话）
    if [ -n "$page_type" ]; then
        # 检查是否已有 setupShareButton 调用
        if ! grep -q "setupShareButton" "$page"; then
            # 在script块的开头添加初始化代码
            sed -i '' "/<script>/a\
            // 分享功能初始化\
            if (typeof setupShareButton === 'function') {\
                setupShareButton('$page_type', () => window.currentResult || window.result, {\
                    title: '我的测算结果'\
                });\
            }" "$page"
            echo "  ✓ 添加分享初始化代码"
        else
            echo "  - 分享初始化已存在，跳过"
        fi
    fi

    # 6. 修复BEM遗留的 message-- 类名
    sed -i '' "s/'message--error'/'error'/g" "$page"
    sed -i '' "s/'message--warning'/'warning'/g" "$page"
    sed -i '' "s/'message--success'/'success'/g" "$page"
    sed -i '' "s/'message--info'/'info'/g" "$page"
    sed -i '' 's/console\.message--error/console.error/g' "$page"
    sed -i '' 's/message--error\.message/error.message/g' "$page"

    echo "  ✓ 修复BEM遗留错误"
    echo ""
done

echo "批量更新完成！"
echo ""
echo "已处理的页面："
for page in "${pages[@]}"; do
    echo "  - $page"
done
