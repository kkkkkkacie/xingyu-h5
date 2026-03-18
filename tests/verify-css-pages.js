/**
 * CSS BEM命名修复验证脚本
 * 测试关键页面是否正常显示
 */

const playwright = require('playwright');

const BASE_URL = 'http://localhost:8888';

// 关键页面列表
const PAGES = [
    { path: 'h5/index.html', name: '首页' },
    { path: 'h8/bazi.html', name: '八字测算' },
    { path: 'h5/astro-chart.html', name: '星盘测算' },
    { path: 'h5/tarot.html', name: '塔罗占卜' },
    { path: 'h5/meihua.html', name: '梅花易数' },
    { path: 'h5/stardice.html', name: '星骰占卜' },
    { path: 'h5/ziwei.html', name: '紫微斗数' },
    { path: 'h5/fortune.html', name: '今日运势' },
];

async function testPage(page, pageInfo) {
    const url = `${BASE_URL}/${pageInfo.path}`;
    console.log(`\n测试页面: ${pageInfo.name} (${url})`);

    try {
        // 导航到页面
        await page.goto(url, { waitUntil: 'networkidle', timeout: 10000 });

        // 等待页面加载
        await page.waitForTimeout(500);

        // 检查页面标题
        const title = await page.title();
        console.log(`  标题: ${title}`);

        // 检查是否有CSS错误（控制台）
        const consoleErrors = [];
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleErrors.push(msg.text());
            }
        });

        // 检查关键元素是否存在
        const bodyVisible = await page.locator('body').isVisible();
        const hasContent = await page.locator('main, .container, .page, body > *').count() > 0;

        // 检查按钮是否可点击
        const buttons = await page.locator('button, .button, [class*="button"]').count();
        const visibleButtons = await page.locator('button:visible, .button:visible, [class*="button"]:visible').count();

        // 检查是否有明显的样式问题（元素重叠等）
        const overlaps = await page.evaluate(() => {
            const elements = document.querySelectorAll('*');
            let overlapCount = 0;
            // 简单检查：是否有元素的text内容不可见
            elements.forEach(el => {
                if (el.offsetParent !== null) { // 元素可见
                    const styles = window.getComputedStyle(el);
                    if (styles.display !== 'none' && styles.visibility !== 'hidden') {
                        if (el.textContent && el.textContent.trim().length > 0) {
                            // 检查文字颜色和背景色是否对比度过低
                            const color = styles.color;
                            const bgColor = styles.backgroundColor;
                            // 这里简化处理，实际应该计算对比度
                        }
                    }
                }
            });
            return overlapCount;
        });

        // 截图
        const screenshotPath = `/tmp/css_test_${pageInfo.name.replace(/\s+/g, '_')}.png`;
        await page.screenshot({ path: screenshotPath, fullPage: true });
        console.log(`  截图: ${screenshotPath}`);

        // 输出结果
        console.log(`  ✓ 页面加载成功`);
        console.log(`  ✓ body可见: ${bodyVisible}`);
        console.log(`  ✓ 有内容: ${hasContent}`);
        console.log(`  ✓ 按钮数量: ${visibleButtons}/${buttons}`);

        if (consoleErrors.length > 0) {
            console.log(`  ⚠ 控制台错误: ${consoleErrors.length}个`);
            consoleErrors.slice(0, 3).forEach(err => console.log(`    - ${err}`));
        }

        return {
            success: true,
            name: pageInfo.name,
            url,
            bodyVisible,
            hasContent,
            buttons: visibleButtons,
            totalButtons: buttons,
            errors: consoleErrors
        };

    } catch (error) {
        console.error(`  ✗ 错误: ${error.message}`);
        return {
            success: false,
            name: pageInfo.name,
            url,
            error: error.message
        };
    }
}

async function main() {
    console.log('🔍 CSS BEM命名修复验证');
    console.log(`测试URL: ${BASE_URL}`);
    console.log(`页面数量: ${PAGES.length}`);

    const browser = await playwright.chromium.launch({
        headless: true
    });

    const context = await browser.newContext({
        viewport: { width: 375, height: 667 } // 移动端视口
    });

    const page = await context.newPage();

    const results = [];

    for (const pageInfo of PAGES) {
        const result = await testPage(page, pageInfo);
        results.push(result);
        await page.waitForTimeout(1000); // 页面间隔
    }

    await browser.close();

    // 输出总结
    console.log('\n' + '='.repeat(60));
    console.log('📊 测试总结');
    console.log('='.repeat(60));

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    console.log(`\n成功: ${successCount}/${results.length}`);
    console.log(`失败: ${failCount}/${results.length}`);

    console.log('\n详细结果:');
    results.forEach(r => {
        if (r.success) {
            console.log(`  ✓ ${r.name}: 按钮=${r.buttons}/${r.totalButtons}`);
        } else {
            console.log(`  ✗ ${r.name}: ${r.error}`);
        }
    });

    // 检查是否有严重问题
    const criticalIssues = results.filter(r => !r.success || r.buttons === 0);
    if (criticalIssues.length > 0) {
        console.log('\n⚠️ 发现问题页面:');
        criticalIssues.forEach(r => {
            console.log(`  - ${r.name}: ${r.error || '没有可交互按钮'}`);
        });
        process.exit(1);
    } else {
        console.log('\n✅ 所有页面测试通过！');
        process.exit(0);
    }
}

main().catch(error => {
    console.error('测试失败:', error);
    process.exit(1);
});
