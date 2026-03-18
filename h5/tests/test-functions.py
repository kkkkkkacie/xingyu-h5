"""
自动化测试脚本 - 验证星语H5所有功能
"""
from playwright.sync_api import sync_playwright
import time

def test_all_functions():
    """测试所有功能是否正常工作"""
    with sync_playwright() as p:
        # 启动浏览器
        browser = p.chromium.launch(headless=False)
        page = browser.new_page()

        # 访问测试页面
        page.goto('http://localhost:8888/test-all-functions.html')
        page.wait_for_load_state('networkidle')

        print("=" * 60)
        print("开始自动化功能测试")
        print("=" * 60)

        # 等待页面加载
        time.sleep(1)

        # 1. 运行脚本测试
        print("\n【1/4】测试脚本加载...")
        page.click('button:has-text("运行脚本测试")')
        time.sleep(1)

        script_results = page.locator('#script-tests .test-item').all()
        script_pass = sum(1 for item in script_results if 'pass' in item.get_attribute('class'))
        print(f"  脚本测试: {script_pass}/{len(script_results)} 通过")

        # 2. 运行函数测试
        print("\n【2/4】测试核心函数...")
        page.click('button:has-text("运行函数测试")')
        time.sleep(2)

        function_results = page.locator('#function-tests .test-item').all()
        function_pass = sum(1 for item in function_results if 'pass' in item.get_attribute('class'))
        print(f"  函数测试: {function_pass}/{len(function_results)} 通过")

        # 3. 运行运势测试
        print("\n【3/4】测试运势计算...")
        page.click('button:has-text("运行运势测试")')
        time.sleep(2)

        fortune_results = page.locator('#fortune-tests .test-item').all()
        fortune_pass = sum(1 for item in fortune_results if 'pass' in item.get_attribute('class'))
        print(f"  运势测试: {fortune_pass}/{len(fortune_results)} 通过")

        # 4. 运行八字测试
        print("\n【4/4】测试八字计算...")
        page.click('button:has-text("运行八字测试")')
        time.sleep(2)

        bazi_results = page.locator('#bazi-tests .test-item').all()
        bazi_pass = sum(1 for item in bazi_results if 'pass' in item.get_attribute('class'))
        print(f"  八字测试: {bazi_pass}/{len(bazi_results)} 通过")

        # 获取测试输出
        output_text = page.locator('#output').text_content()
        print("\n" + "=" * 60)
        print("测试输出摘要:")
        print("=" * 60)
        for line in output_text.split('\n')[-20:]:  # 显示最后20行
            if line.strip():
                print(f"  {line}")

        # 总体结果
        total = len(script_results) + len(function_results) + len(fortune_results) + len(bazi_results)
        total_pass = script_pass + function_pass + fortune_pass + bazi_pass

        print("\n" + "=" * 60)
        print(f"测试总结: {total_pass}/{total} 通过 ({total_pass*100//total}%)")
        print("=" * 60)

        if total_pass == total:
            print("\n✅ 所有测试通过！功能正常工作。")
        else:
            print(f"\n⚠️  {total - total_pass} 个测试失败，请检查控制台日志。")

        # 截图保存
        page.screenshot(path='/tmp/test-results.png', full_page=True)
        print(f"\n📸 截图已保存至: /tmp/test-results.png")

        # 等待用户查看
        print("\n按回车键关闭浏览器...")
        input()

        browser.close()

if __name__ == '__main__':
    test_all_functions()
