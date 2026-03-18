#!/usr/bin/env python3
"""检查浏览器控制台错误"""
from playwright.sync_api import sync_playwright

def check_console_errors():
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

        print("访问运势查询页面...")
        page.goto('http://localhost:8888/fortune/index.html')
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
            'getZodiacSign',
            'getChineseZodiac',
            'calcDailyFortune',
            'calcZodiacFortune',
            'calcChineseZodiacFortune',
            'showToast',
            'getData',
            'saveData',
            'formatDate'
        ]

        for func_name in functions_to_check:
            result = page.evaluate(f'typeof {func_name}')
            exists = result == 'function'
            print(f"  {func_name}: {'✓' if exists else '✗'} ({result})")

        # 尝试手动调用
        print("\n尝试手动计算运势...")
        try:
            result = page.evaluate('''() => {
                // 设置用户信息
                userInfo = {
                    birthDate: '1990-03-15',
                    gender: '女',
                    savedAt: new Date().toISOString()
                };

                // 检查函数
                if (typeof getZodiacSign !== 'function') {
                    return { error: 'getZodiacSign 未定义' };
                }
                if (typeof getChineseZodiac !== 'function') {
                    return { error: 'getChineseZodiac 未定义' };
                }
                if (typeof calcDailyFortune !== 'function') {
                    return { error: 'calcDailyFortune 未定义' };
                }

                try {
                    const birth = new Date(userInfo.birthDate);
                    const today = new Date();

                    const zodiac = getZodiacSign(birth.getMonth() + 1, birth.getDate());
                    const chineseZodiac = getChineseZodiac(birth.getFullYear());
                    const dailyFortune = calcDailyFortune(birth, today);

                    return {
                        success: true,
                        zodiac: zodiac,
                        chineseZodiac: chineseZodiac,
                        dailyScore: dailyFortune ? dailyFortune.overallScore : null
                    };
                } catch (e) {
                    return { error: e.message, stack: e.stack };
                }
            }''')

            if 'error' in result:
                print(f"  ❌ 错误: {result['error']}")
                if 'stack' in result:
                    print(f"     堆栈: {result['stack'][:200]}")
            else:
                print(f"  ✅ 成功:")
                print(f"     星座: {result.get('zodiac')}")
                print(f"     生肖: {result.get('chineseZodiac')}")
                print(f"     综合得分: {result.get('dailyScore')}")
        except Exception as e:
            print(f"  ❌ 评估失败: {e}")

        # 最终控制台消息
        print(f"\n最终控制台消息 ({len(console_messages)} 条):")
        for msg in console_messages[-10:]:
            print(f"  [{msg['type']}] {msg['text']}")

        browser.close()

        return len(page_errors) == 0

if __name__ == '__main__':
    success = check_console_errors()
    exit(0 if success else 1)
