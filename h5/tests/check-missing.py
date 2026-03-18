#!/usr/bin/env python3
"""检查八字页面缺失的函数"""
from playwright.sync_api import sync_playwright

def check_missing_functions():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        page = browser.new_page()

        # 收集控制台消息
        console_messages = []
        page.on('console', lambda msg: console_messages.append({
            'type': msg.type,
            'text': msg.text
        }))

        # 收集页面错误
        page_errors = []
        page.on('pageerror', lambda exc: page_errors.append(str(exc)))

        print("访问八字页面...")
        page.goto('http://localhost:8888/tools/bazi.html')
        page.wait_for_load_state('networkidle')

        # 填写表单
        page.fill('#birth-date', '1990-03-15')
        page.select_option('#gender', '男')
        page.select_option('#birth-hour', '6')

        # 点击按钮
        print("点击开始排盘...")
        page.click('button:has-text("开始排盘")')
        page.wait_for_timeout(3000)

        # 检查结果
        result_visible = page.locator('#result-container').is_visible()
        print(f"\n结果容器显示: {result_visible}")

        # 显示控制台消息
        print("\n=== 控制台消息 ===")
        for msg in console_messages[-20:]:
            print(f"  [{msg['type']}] {msg['text']}")

        # 显示页面错误
        if page_errors:
            print(f"\n=== 页面错误 ({len(page_errors)}) ===")
            for err in page_errors:
                print(f"  ❌ {err[:200]}")

        # 检查关键常量
        print("\n=== 检查常量 ===")
        constants_to_check = [
            'GAN_ELEMENT',
            'ZODIAC_DATES',
            'ZODIAC_RULERS',
            'WUXING_NAMES'
        ]

        for const_name in constants_to_check:
            result = page.evaluate(f'typeof {const_name} !== "undefined"')
            print(f"  {const_name}: {'✓' if result else '✗'}")

        # 检查 bazi-logic.js 专用常量
        print("\n=== 检查 bazi-logic.js 常量 ===")
        bazi_constants = [
            'SHISHEN_MAP',
            'GUIREN_MAP',
            'CHANGSHENG_MAP',
            'CANGGAN_MAP'
        ]

        for const_name in bazi_constants:
            result = page.evaluate(f'typeof {const_name} !== "undefined"')
            print(f"  {const_name}: {'✓' if result else '✗'}")

        input("\n按回车关闭浏览器...")
        browser.close()

if __name__ == '__main__':
    check_missing_functions()
