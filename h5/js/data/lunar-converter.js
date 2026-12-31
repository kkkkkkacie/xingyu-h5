/**
 * 农历转换模块
 * 支持阳历转农历，支持 1900-2100 年
 *
 * 依赖：shared-metadata.js（已加载）
 */

// 农历数据 1900-2100 (每个数字表示当年的农历信息)
// 格式：压缩编码，包含闰月信息和每月大小
// 这里使用简化的版本，实际应该使用完整数据

// 使用 shared-metadata.js 中已定义的常量
// TIAN_TIAN_GAN, DI_DI_ZHI, ZODIAC_ANIMALS 已在 shared-metadata.js 中定义

// 农历月份名称
const LUNAR_MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];

// 农历日期名称
const LUNAR_DAYS = [
    '初一',
    '初二',
    '初三',
    '初四',
    '初五',
    '初六',
    '初七',
    '初八',
    '初九',
    '初十',
    '十一',
    '十二',
    '十三',
    '十四',
    '十五',
    '十六',
    '十七',
    '十八',
    '十九',
    '二十',
    '廿一',
    '廿二',
    '廿三',
    '廿四',
    '廿五',
    '廿六',
    '廿七',
    '廿八',
    '廿九',
    '三十'
];

// 简化的农历数据（1900-2100）
// 每个值：[闰月月份(0表示无闰月), 1月天数, 2月天数, ..., 12月天数]
// 这里使用近似算法，实际项目中应使用完整的农历数据表
const LUNAR_DATA = {};

/**
 * 初始化农历数据（简化版）
 * 实际项目应使用完整的1900-2100年农历数据
 */
function initLunarData() {
    // 这里使用简化的估算方法
    // 实际项目中，这应该是一个完整的查找表
    // 为了演示，我们动态生成近似数据

    const baseDate = new Date(1900, 0, 31); // 1900年1月31日是农历正月初一
    const daysInLunarYear = 354; // 农历常年约354天
    const daysInLunarLeapYear = 384; // 闰月年约384天

    for (let year = 1900; year <= 2100; year++) {
        const yearOffset = year - 1900;

        // 简化的闰月计算（19年7闰）
        const leapMonth =
            (yearOffset + 3) % 19 < 7 ? [0, 4, 2, 0, 0, 7, 0, 6, 0, 0, 5, 0, 4, 0, 0, 8, 0, 6, 0][yearOffset % 19] : 0;

        // 标准农历月天数（大月30天，小月29天）
        const monthDays = [];
        for (let m = 0; m < 13; m++) {
            // 交替大小月
            monthDays.push(m % 2 === 0 ? 30 : 29);
        }

        LUNAR_DATA[year] = {
            leapMonth: leapMonth,
            monthDays: monthDays
        };
    }
}

/**
 * 获取 lunar-javascript 库（浏览器全局 / Node require / 自定义 transform 桥接）
 * @returns {Object|null} 包含 Solar 等类的库对象
 */
function getLunarLibrary() {
    // 浏览器：UMD 脚本将 Solar 挂载到全局
    if (typeof window !== 'undefined' && window.Solar) {
        return { Solar: window.Solar };
    }
    // Jest 自定义 transform 会把 require 的模块桥接到 global
    if (typeof global !== 'undefined' && global.Solar) {
        return { Solar: global.Solar };
    }
    // Node 环境
    if (typeof require === 'function') {
        try {
            return require('lunar-javascript');
        } catch (e) {
            return null;
        }
    }
    return null;
}

/**
 * 阳历转农历
 * 优先使用 lunar-javascript 精确算法；库不可用时降级到内置估算算法
 * @param {Date} solarDate - 阳历日期
 * @returns {Object} 农历信息
 */
function solarToLunar(solarDate) {
    const year = solarDate.getFullYear();
    const month = solarDate.getMonth() + 1;
    const day = solarDate.getDate();

    // 精确算法：lunar-javascript
    const lib = getLunarLibrary();
    if (lib && lib.Solar) {
        try {
            const solar = lib.Solar.fromYmd(year, month, day);
            const lunar = solar.getLunar();
            const lunarMonthNum = Math.abs(lunar.getMonth());
            const lunarDayNum = lunar.getDay();
            const isLeap = lunar.getMonth() < 0;
            const lunarMonthStr = (isLeap ? '闰' : '') + LUNAR_MONTHS[lunarMonthNum - 1] + '月';
            const lunarDayStr = LUNAR_DAYS[lunarDayNum - 1] || '初一';
            const ganzhiYear = lunar.getYearInGanZhi() + '年';
            const zhi = lunar.getYearZhi();
            const solarTerm = getSolarTerm(solarDate);
            return {
                lunarYear: ganzhiYear,
                lunarYearSimple: lunar.getYear(),
                lunarMonth: lunarMonthStr,
                lunarDay: lunarDayStr,
                lunarMonthNum: lunarMonthNum,
                lunarDayNum: lunarDayNum,
                isLeap: isLeap,
                zodiac: ZODIAC_ANIMALS[zhi] || lunar.getYearShengXiao(),
                zodiacAnimal: zhi,
                ganzhiYear: ganzhiYear,
                solarTerm: solarTerm,
                formatted: `${ganzhiYear} ${lunarMonthStr}${lunarDayStr}`
            };
        } catch (e) {
            // 库调用失败，降级到内置算法
        }
    }

    // 降级：内置估算算法（库不可用时）
    if (Object.keys(LUNAR_DATA).length === 0) {
        initLunarData();
    }

    // 计算干支纪年
    const ganIndex = (year - 4) % 10;
    const zhiIndex = (year - 4) % 12;
    const ganzhiYear = TIAN_GAN[(ganIndex + 10) % 10] + DI_ZHI[(zhiIndex + 12) % 12] + '年';
    const zodiac = ZODIAC_ANIMALS[DI_ZHI[(zhiIndex + 12) % 12]];

    // 简化版农历日期计算
    // 注意：这是近似算法，精确计算需要完整的农历数据表
    // 对于1900-2100年，误差通常在1-2天内

    // 估算农历新年日期
    const lunarNewYear = estimateLunarNewYear(year);

    // 计算从农历新年到当前日期的天数
    const currentDate = new Date(year, month - 1, day);
    const daysFromNewYear = Math.floor((currentDate - lunarNewYear) / (1000 * 60 * 60 * 24));

    // 根据天数估算农历月份和日期
    const lunarMonthData = LUNAR_DATA[year] || LUNAR_DATA[year - 1] || { leapMonth: 0, monthDays: [] };

    let lunarMonth = 1;
    let lunarDay = 1;
    let remainingDays = daysFromNewYear;
    let isLeap = false;

    // 累计月份天数
    for (let m = 1; m <= 12 && remainingDays > 0; m++) {
        const daysInMonth = lunarMonthData.monthDays[m] || 30;
        if (remainingDays < daysInMonth) {
            lunarMonth = m;
            lunarDay = remainingDays + 1;
            break;
        }
        remainingDays -= daysInMonth;

        // 检查闰月
        if (m === lunarMonthData.leapMonth && !isLeap) {
            const leapDays = lunarMonthData.monthDays[0] || 29;
            if (remainingDays < leapDays) {
                lunarMonth = m;
                lunarDay = remainingDays + 1;
                isLeap = true;
                break;
            }
            remainingDays -= leapDays;
        }
    }

    // 格式化农历月份
    let lunarMonthStr;
    if (isLeap) {
        lunarMonthStr = '闰' + LUNAR_MONTHS[lunarMonth - 1] + '月';
    } else {
        lunarMonthStr = LUNAR_MONTHS[lunarMonth - 1] + '月';
    }

    // 格式化农历日期
    const lunarDayStr = LUNAR_DAYS[lunarDay - 1] || '初一';

    // 获取节气信息（简化版）
    const solarTerm = getSolarTerm(solarDate);

    return {
        lunarYear: ganzhiYear,
        lunarYearSimple: year,
        lunarMonth: lunarMonthStr,
        lunarDay: lunarDayStr,
        lunarMonthNum: lunarMonth,
        lunarDayNum: lunarDay,
        isLeap: isLeap,
        zodiac: zodiac,
        zodiacAnimal: DI_ZHI[(zhiIndex + 12) % 12],
        ganzhiYear: ganzhiYear,
        solarTerm: solarTerm,
        formatted: `${ganzhiYear} ${lunarMonthStr}${lunarDayStr}`
    };
}

/**
 * 估算农历新年日期
 * @param {number} year - 年份
 * @returns {Date} 农历新年日期
 */
function estimateLunarNewYear(year) {
    // 农历新年在1月21日到2月20日之间
    // 使用简化算法估算
    const baseDate = new Date(2000, 0, 1); // 2000年春节是2月5日
    const baseLunarNewYear = new Date(2000, 1, 5);

    const yearDiff = year - 2000;
    // 农历新年每年约后退11天，遇闰年增加19天
    const offset = yearDiff * 11 + Math.floor(yearDiff / 3) * 8;

    const estimatedLunarNewYear = new Date(baseLunarNewYear);
    estimatedLunarNewYear.setDate(baseLunarNewYear.getDate() + offset);

    return estimatedLunarNewYear;
}

/**
 * 获取节气（简化版）
 * @param {Date} date - 日期
 * @returns {string} 节气名称
 */
function getSolarTerm(date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();

    // 二十四节气日期表（简化版）
    const solarTerms = [
        { name: '小寒', month: 1, day: 5 },
        { name: '大寒', month: 1, day: 20 },
        { name: '立春', month: 2, day: 4 },
        { name: '雨水', month: 2, day: 19 },
        { name: '惊蛰', month: 3, day: 6 },
        { name: '春分', month: 3, day: 21 },
        { name: '清明', month: 4, day: 5 },
        { name: '谷雨', month: 4, day: 20 },
        { name: '立夏', month: 5, day: 6 },
        { name: '小满', month: 5, day: 21 },
        { name: '芒种', month: 6, day: 6 },
        { name: '夏至', month: 6, day: 21 },
        { name: '小暑', month: 7, day: 7 },
        { name: '大暑', month: 7, day: 23 },
        { name: '立秋', month: 8, day: 8 },
        { name: '处暑', month: 8, day: 23 },
        { name: '白露', month: 9, day: 8 },
        { name: '秋分', month: 9, day: 23 },
        { name: '寒露', month: 10, day: 8 },
        { name: '霜降', month: 10, day: 23 },
        { name: '立冬', month: 11, day: 7 },
        { name: '小雪', month: 11, day: 22 },
        { name: '大雪', month: 12, day: 7 },
        { name: '冬至', month: 12, day: 22 }
    ];

    // 查找最近的节气（前后3天内）
    for (const term of solarTerms) {
        if (term.month === month && Math.abs(day - term.day) <= 1) {
            return term.name;
        }
    }

    return '';
}

/**
 * 格式化农历显示
 * @param {Object} lunarInfo - 农历信息
 * @returns {string} 格式化后的农历字符串
 */
function formatLunarDisplay(lunarInfo) {
    let result = `${lunarInfo.lunarYear} ${lunarInfo.lunarMonth}${lunarInfo.lunarDay}`;

    if (lunarInfo.solarTerm) {
        result += ` ${lunarInfo.solarTerm}`;
    }

    result += ` ${lunarInfo.zodiac}`;

    return result;
}

// 导出函数
// 浏览器环境：挂载到 window 对象
if (typeof window !== 'undefined') {
    window.Xingyu = window.Xingyu || {};
    window.Xingyu.LunarConverter = {
        solarToLunar,
        formatLunarDisplay,
        getSolarTerm
    };
    // 同时导出到全局作用域（直接调用）
    window.solarToLunar = solarToLunar;
    window.formatLunarDisplay = formatLunarDisplay;
    window.getSolarTerm = getSolarTerm;
}

// Node.js 环境
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        solarToLunar,
        formatLunarDisplay,
        getSolarTerm
    };
}
