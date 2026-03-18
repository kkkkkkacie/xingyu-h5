#!/usr/bin/env python3
"""快速浏览器测试 - 验证核心功能"""
from playwright.sync_api import sync_playwright
import sys

def run_tests():
    with sync_playwright() as p:
        print("启动浏览器...")
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("访问运势查询页面...")
        page.goto('http://localhost:8888/fortune/index.html')
        page.wait_for_load_state('networkidle')

        # 检查页面是否加载
        title = page.title()
        print(f"页面标题: {title}")

        # 检查关键元素
        has_date_input = page.locator('#birth-date').count() > 0
        has_check_button = page.locator('#check-fortune-btn').count() > 0

        print(f"生日输入框: {'✓' if has_date_input else '✗'}")
        print(f"查看运势按钮: {'✓' if has_check_button else '✗'}")

        # 输入测试数据并点击按钮
        if has_date_input and has_check_button:
            print("\n测试运势查询功能...")
            page.fill('#birth-date', '1990-03-15')
            page.select_option('#gender', '女')

            # 点击按钮
            page.click('#check-fortune-btn')
            page.wait_for_timeout(2000)

            # 检查是否有错误提示
            error_toast = page.locator('.toast-error')
            if error_toast.count() > 0:
                error_text = error_toast.text_content()
                print(f"❌ 出现错误: {error_text}")
                success = False
            else:
                # 检查结果是否显示
                result_container = page.locator('#result-container')
                is_visible = result_container.is_visible()
                print(f"结果容器显示: {'✓' if is_visible else '✗'}")

                if is_visible:
                    result_text = result_container.text_content()
                    print(f"结果内容长度: {len(result_text)} 字符")

                    # 检查关键内容
                    has_score = '分' in result_text
                    has_categories = '爱情' in result_text or '事业' in result_text

                    print(f"包含分数: {'✓' if has_score else '✗'}")
                    print(f"包含分类: {'✓' if has_categories else '✗'}")

                    success = is_visible and (has_score or has_categories)
                else:
                    success = False

            # 截图
            page.screenshot(path='/tmp/fortune-test.png', full_page=True)
            print(f"\n📸 截图保存至: /tmp/fortune-test.png")
        else:
            print("\n❌ 页面元素缺失，无法进行功能测试")
            success = False

        browser.close()
        return success

if __name__ == '__main__':
    try:
        success = run_tests()
        if success:
            print("\n✅ 运势查询功能测试通过")
            sys.exit(0)
        else:
            print("\n⚠️  运势查询功能测试未完全通过")
            sys.exit(1)
    except Exception as e:
        print(f"\n❌ 测试出错: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
