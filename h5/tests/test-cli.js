// 命令行测试脚本 - 验证所有函数是否正确导出
const fs = require('fs');
const path = require('path');

console.log('='.repeat(60));
console.log('星语H5 功能验证测试');
console.log('='.repeat(60));

// 读取并检查所有JS文件
const jsDir = path.join(__dirname, 'js');
const files = [
    'shared-metadata.js',
    'ui-helpers.js',
    'common.js',
    'fortune-logic.js',
    'bazi-logic.js'
];

let totalChecks = 0;
let passedChecks = 0;

// 检查每个文件的函数导出
files.forEach(file => {
    const filePath = path.join(jsDir, file);
    const content = fs.readFileSync(filePath, 'utf8');

    console.log(`\n📄 ${file}`);
    console.log('-'.repeat(40));

    // 关键函数检查
    const checks = {
        'shared-metadata.js': [
            'function getGanZhi',
            'function getZodiacSign',
            'function getChineseZodiac',
            'function isSheng',
            'function isKe',
            'function calcWuxingScore',
            'function normalizeScore',
            'function randomRange',
            'function getLuckyColor',
            'function getLuckyNumber',
            'function getLuckyDirection',
            'function getOverallAdvice'
        ],
        'ui-helpers.js': [
            'function showToast',
            'function showLoading',
            'function saveData',
            'function getData',
            'function removeData'
        ],
        'common.js': [
            'function formatDate',
            'function daysBetween',
            'function getChineseHour',
            'function isValidDate',
            'function isValidPhone'
        ],
        'fortune-logic.js': [
            'function calcDailyFortune',
            'function calcZodiacFortune',
            'function calcChineseZodiacFortune',
            'function getZodiacAdvice',
            'function getChineseZodiacAdvice'
        ],
        'bazi-logic.js': [
            'function analyzeBazi',
            'function calculateSiZhu',
            'function calculateWuxing',
            'function calculateShiShen',
            'function calculateDaYun',
            'function calculateShenSha'
        ]
    };

    const fileChecks = checks[file] || [];
    fileChecks.forEach(check => {
        totalChecks++;
        const exists = content.includes(check);
        if (exists) {
            passedChecks++;
            console.log(`  ✅ ${check}`);
        } else {
            console.log(`  ❌ ${check} - 未找到`);
        }
    });
});

console.log('\n' + '='.repeat(60));
console.log(`检查结果: ${passedChecks}/${totalChecks} 通过 (${Math.round(passedChecks/totalChecks*100)}%)`);
console.log('='.repeat(60));

if (passedChecks === totalChecks) {
    console.log('\n✅ 所有函数定义检查通过！');
    console.log('\n下一步：在浏览器中访问 http://localhost:8888/test-all-functions.html 进行功能测试');
    process.exit(0);
} else {
    console.log('\n⚠️  部分函数未找到，请检查相关文件');
    process.exit(1);
}
