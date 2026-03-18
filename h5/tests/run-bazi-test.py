#!/usr/bin/env python3
"""测试生辰八字功能"""
from playwright.sync_api import sync_playwright
import sys

def test_bazi():
    with sync_playwright() as p:
        print("启动浏览器...")
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("访问生辰八字页面...")
        page.goto('http://localhost:8888/tools/bazi.html')
        page.wait_for_load_state('networkidle')

        # 检查关键元素
        has_date_input = page.locator('#birth-date').count() > 0
        has_check_button = page.locator('button:has-text("开始排盘")').count() > 0

        print(f"生日输入框: {'✓' if has_date_input else '✗'}")
        print(f"开始排盘按钮: {'✓' if has_check_button else '✗'}")

        if has_date_input and has_check_button:
            print("\n测试八字排盘功能...")
            page.fill('#birth-date', '1990-03-15')
            page.select_option('#gender', '男')
            page.select_option('#birth-hour', '6')

            # 点击按钮
            page.click('button:has-text("开始排盘")')
            page.wait_for_timeout(3000)

            # 检查结果
            result_container = page.locator('#result-container')
            is_visible = result_container.is_visible()
            print(f"结果容器显示: {'✓' if is_visible else '✗'}")

            if is_visible:
                result_text = result_container.text_content()
                print(f"结果内容长度: {len(result_text)} 字符")

                # 检查关键内容
                has_mingge = '命格' in result_text
                has_sizhu = '四柱' in result_text or '生辰历' in result_text
                has_wuxing = '五行' in result_text
                has_score = '分' in result_text

                print(f"包含命格: {'✓' if has_mingge else '✗'}")
                print(f"包含四柱: {'✓' if has_sizhu else '✗'}")
                print(f"包含五行: {'✓' if has_wuxing else '✗'}")
                print(f"包含分数: {'✓' if has_score else '✗'}")

                success = is_visible and (has_mingge or has_sizhu)
            else:
                success = False

            # 截图
            page.screenshot(path='/tmp/bazi-test.png', full_page=True)
            print(f"\n📸 截图保存至: /tmp/bazi-test.png")
        else:
            print("\n❌ 页面元素缺失")
            success = False

        browser.close()
        return success

if __name__ == '__main__':
    try:
        success = test_bazi()
        if success:
            print("\n✅ 生辰八字功能测试通过")
            sys.exit(0)
        else:
            print("\n⚠️  生辰八字功能测试未完全通过")
            sys.exit(1)
    except Exception as e:
        print(f"\n❌ 测试出错: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
