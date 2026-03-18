#!/bin/bash

# 星语H5 - 启动脚本

echo "🚀 启动星语H5..."
echo ""

# 获取脚本所在目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# 启动H5静态服务
echo "📱 启动H5服务..."
cd "$PROJECT_DIR/h5"
python3 -m http.server 8888 --bind 0.0.0.0 &

echo ""
echo "🎉 星语H5启动完成！"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  访问地址: http://localhost:8888"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "按 Ctrl+C 停止服务"

wait
