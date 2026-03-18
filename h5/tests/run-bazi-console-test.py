#!/usr/bin/env python3
"""检查八字页面控制台错误"""
from playwright.sync_api import sync_playwright

def check_bazi_console():
    with sync_playwright() as p:
        print("启动浏览器...")
        browser = p.chromium.launch(headless=True)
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

        print("\n初始控制台消息:")
        for msg in console_messages:
            print(f"  [{msg['type']}] {msg['text']}")

        print(f"\n页面错误: {len(page_errors)}")
        for err in page_errors:
            print(f"  ❌ {err}")

        # 检查关键函数
        print("\n检查关键函数是否存在...")
        functions_to_check = [
            'analyzeBazi',
            'getGanZhi',
            'showToast',
            'getData'
        ]

        for func_name in functions_to_check:
            result = page.evaluate(f'typeof {func_name}')
            exists = result == 'function'
            print(f"  {func_name}: {'✓' if exists else '✗'} ({result})")

        # 尝试手动调用
        print("\n尝试手动计算八字...")
        try:
            result = page.evaluate('''() => {
                try {
                    if (typeof analyzeBazi !== 'function') {
                        return { error: 'analyzeBazi 未定义' };
                    }

                    const date = new Date('1990-03-15');
                    const hour = 6;
                    const gender = '男';

                    const baziResult = analyzeBazi(date, hour, gender);

                    return {
                        success: true,
                        hasSizhu: !!baziResult.sizhu,
                        hasMingge: !!baziResult.mingge,
                        sizhuLength: baziResult.sizhu ? baziResult.sizhu.length : 0
                    };
                } catch (e) {
                    return { error: e.message, stack: e.stack };
                }
            }''')

            if 'error' in result:
                print(f"  ❌ 错误: {result['error']}")
                if 'stack' in result:
                    print(f"     堆栈: {result['stack'][:300]}")
            else:
                print(f"  ✅ 成功:")
                print(f"     四柱: {result.get('sizhuLength')} 个")
                print(f"     命格: {result.get('hasMingge')}")
        except Exception as e:
            print(f"  ❌ 评估失败: {e}")

        browser.close()

        return len(page_errors) == 0

if __name__ == '__main__':
    success = check_bazi_console()
    exit(0 if success else 1)
