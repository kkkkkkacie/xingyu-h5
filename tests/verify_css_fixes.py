"""
CSS BEM命名修复验证脚本
测试关键页面是否正常显示
"""

from playwright.sync_api import sync_playwright
import os

BASE_URL = "http://localhost:8888"

# 关键页面列表（服务器从h5目录启动）
PAGES = [
    {"path": "index.html", "name": "首页"},
    {"path": "tools/bazi.html", "name": "八字测算"},
    {"path": "tools/astro-chart.html", "name": "星盘测算"},
    {"path": "tools/tarot.html", "name": "塔罗占卜"},
    {"path": "tools/meihua.html", "name": "梅花易数"},
    {"path": "tools/stardice.html", "name": "星骰占卜"},
    {"path": "tools/ziwei.html", "name": "紫微斗数"},
    {"path": "fortune/index.html", "name": "今日运势"},
    {"path": "about.html", "name": "关于页面"},
]

def test_page(page, page_info):
    """测试单个页面"""
    url = f"{BASE_URL}/{page_info['path']}"
    print(f"\n测试页面: {page_info['name']} ({url})")

    try:
        # 导航到页面
        page.goto(url, wait_until="networkidle", timeout=10000)

        # 等待页面稳定
        page.wait_for_timeout(500)

        # 检查页面标题
        title = page.title()
        print(f"  标题: {title}")

        # 收集控制台消息
        console_messages = []
        def handle_console(msg):
            if msg.type == "error":
                console_messages.append(f"[{msg.type}] {msg.text}")
        page.on("console", handle_console)

        # 检查关键元素
        body = page.locator("body")
        body_visible = body.is_visible()

        # 检查按钮（使用新的BEM类名）
        buttons = page.locator("button, .button, [class*=\"button\"]").count()
        visible_buttons = page.locator("button:visible, .button:visible").count()

        # 检查链接
        links = page.locator("a").count()

        # 检查卡片元素（使用新的BEM类名）
        cards = page.locator("[class*=\"card\"], [class*=\"Card\"]").count()

        # 截图
        screenshot_path = f"/tmp/css_test_{page_info['name'].replace(' ', '_')}.png"
        page.screenshot(path=screenshot_path, full_page=True)
        print(f"  截图: {screenshot_path}")

        # 输出结果
        print(f"  ✓ 页面加载成功")
        print(f"  ✓ body可见: {body_visible}")
        print(f"  ✓ 按钮数量: {visible_buttons}/{buttons}")
        print(f"  ✓ 链接数量: {links}")
        print(f"  ✓ 卡片数量: {cards}")

        if console_messages:
            print(f"  ⚠ 控制台消息: {len(console_messages)}个")
            for msg in console_messages[:3]:
                print(f"    {msg}")

        return {
            "success": True,
            "name": page_info['name'],
            "url": url,
            "body_visible": body_visible,
            "buttons": visible_buttons,
            "total_buttons": buttons,
            "links": links,
            "cards": cards,
            "console_errors": len([m for m in console_messages if "error" in m.lower()]),
            "screenshot": screenshot_path
        }

    except Exception as e:
        print(f"  ✗ 错误: {str(e)}")
        return {
            "success": False,
            "name": page_info['name'],
            "url": url,
            "error": str(e)
        }

def main():
    print("🔍 CSS BEM命名修复验证")
    print(f"测试URL: {BASE_URL}")
    print(f"页面数量: {len(PAGES)}")

    results = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 375, "height": 667})
        page = context.new_page()

        for page_info in PAGES:
            result = test_page(page, page_info)
            results.append(result)
            page.wait_for_timeout(1000)  # 页面间隔

        browser.close()

    # 输出总结
    print("\n" + "=" * 60)
    print("📊 测试总结")
    print("=" * 60)

    success_count = sum(1 for r in results if r["success"])
    fail_count = sum(1 for r in results if not r["success"])

    print(f"\n成功: {success_count}/{len(results)}")
    print(f"失败: {fail_count}/{len(results)}")

    print("\n详细结果:")
    for r in results:
        if r["success"]:
            status = "✓"
            details = f"按钮={r['buttons']}/{r['total_buttons']}, 链接={r['links']}, 卡片={r['cards']}"
            if r.get("console_errors", 0) > 0:
                details += f", 错误={r['console_errors']}"
            print(f"  {status} {r['name']}: {details}")
        else:
            print(f"  ✗ {r['name']}: {r.get('error', '未知错误')}")

    # 检查是否有严重问题
    critical_issues = [r for r in results if not r["success"] or r.get("buttons", 0) == 0]

    if critical_issues:
        print(f"\n⚠️ 发现问题页面 ({len(critical_issues)}个):")
        for r in critical_issues:
            reason = r.get("error") or "没有可交互按钮"
            print(f"  - {r['name']}: {reason}")

    print("\n" + "=" * 60)

    if not critical_issues:
        print("✅ 所有页面测试通过！CSS BEM修复成功！")
        return 0
    else:
        print("⚠️ 部分页面存在问题，需要进一步检查")
        return 1

if __name__ == "__main__":
    exit(main())
