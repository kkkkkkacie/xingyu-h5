#!/usr/bin/env python3
"""
在所有HTML文件中引入 variables.css
在每个HTML文件的第一个 css/ stylesheet link 之前插入
"""
import os
import re

# 项目根目录
H5_DIR = '/Users/test/AI中心/05-项目空间/xingyu-h5/h5'

# 定义每个文件的 variables.css 路径
# 格式: (文件路径, variables.css 相对路径)
FILES_TO_PROCESS = [
    # 根目录文件
    ('index.html', 'css/variables.css'),
    ('about.html', 'css/variables.css'),
    ('privacy.html', 'css/variables.css'),
    ('terms.html', 'css/variables.css'),
    # fortune 子目录
    ('fortune/index.html', 'css/variables.css'),
    # tools 子目录
    ('tools/coin.html', '../css/variables.css'),
    ('tools/calendar.html', '../css/variables.css'),
    ('tools/stardice.html', '../css/variables.css'),
    ('tools/peach.html', '../css/variables.css'),
    ('tools/prayer.html', '../css/variables.css'),
    ('tools/draw.html', '../css/variables.css'),
    ('tools/ziwei.html', '../css/variables.css'),
    ('tools/bazi.html', '../css/variables.css'),
    ('tools/template.html', '../css/variables.css'),
    ('tools/astro-chart.html', '../css/variables.css'),
    ('tools/tarot.html', '../css/variables.css'),
    ('tools/meihua.html', '../css/variables.css'),
]

def process_file(rel_path, variables_path):
    """处理单个HTML文件"""
    file_path = os.path.join(H5_DIR, rel_path)
    
    if not os.path.exists(file_path):
        print(f"⚠️  文件不存在: {rel_path}")
        return False
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 检查是否已经引入了 variables.css
    if 'variables.css' in content:
        print(f"✓ 已存在: {rel_path}")
        return True
    
    # 查找第一个 stylesheet link（包含 css/ 的）
    # 匹配模式: <link rel="stylesheet" href="...css/...">
    # 或者: <link rel="stylesheet" href="/css/...">
    pattern = r'(<link\s+rel=["\']stylesheet["\'][^>]*href=["\'][^"\']*css/[^"\']*["\'][^>]*>)'
    
    match = re.search(pattern, content)
    if not match:
        # 也尝试没有 rel="stylesheet" 在前面的情况
        pattern = r'(<link[^>]*href=["\'][^"\']*css/[^"\']*["\'][^>]*rel=["\']stylesheet["\'][^>]*>)'
        match = re.search(pattern, content)
    
    if not match:
        print(f"⚠️  未找到 stylesheet link: {rel_path}")
        return False
    
    # 在匹配到的 link 之前插入 variables.css
    insert_line = f'<link rel="stylesheet" href="{variables_path}">\n    '
    new_content = content[:match.start()] + insert_line + content[match.start():]
    
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    
    print(f"✅ 已添加: {rel_path}")
    return True

def main():
    print("开始处理 HTML 文件...")
    print("=" * 50)
    
    success_count = 0
    fail_count = 0
    
    for rel_path, variables_path in FILES_TO_PROCESS:
        if process_file(rel_path, variables_path):
            success_count += 1
        else:
            fail_count += 1
    
    print("=" * 50)
    print(f"处理完成: 成功 {success_count}, 失败 {fail_count}")

if __name__ == '__main__':
    main()
