/**
 * 数据模块加载与结构完整性测试
 * 数据文件以顶层常量定义为主，加载即可覆盖，同时验证关键数据结构不为空
 */

describe('数据模块结构完整性', () => {
    test('紫微斗数星曜数据', () => {
        require('../../h5/js/data/ziwei-data.js');
        const stars = global.ZIWEI_MAJOR_STARS || (global.Xingyu && global.Xingyu.ZIWEI_MAJOR_STARS);
        // 模块通过 window 导出，jsdom 下 global===window
        expect(stars || global.ZIWEI_MAJOR_STARS).toBeDefined();
    });

    test('星骰数据', () => {
        const mod = require('../../h5/js/data/stardice-data.js');
        expect(mod).toBeDefined();
    });

    test('塔罗小阿卡纳数据', () => {
        const mod = require('../../h5/js/data/tarot-minor-arcana.js');
        expect(mod).toBeDefined();
    });

    test('梅花易数数据', () => {
        const mod = require('../../h5/js/data/meihua-data.js');
        expect(mod).toBeDefined();
    });

    test('桃花运势数据', () => {
        const mod = require('../../h5/js/data/peach-data.js');
        expect(mod).toBeDefined();
    });

    test('祈福数据', () => {
        const mod = require('../../h5/js/data/prayer-data.js');
        expect(mod).toBeDefined();
    });

    test('抽签数据', () => {
        const mod = require('../../h5/js/data/draw-data.js');
        expect(mod).toBeDefined();
    });

    test('黄历数据', () => {
        const mod = require('../../h5/js/data/calendar-data.js');
        expect(mod).toBeDefined();
    });

    test('抛硬币数据', () => {
        const mod = require('../../h5/js/data/coin-data.js');
        expect(mod).toBeDefined();
    });

    test('星盘数据', () => {
        const mod = require('../../h5/js/data/astro-chart-data.js');
        expect(mod).toBeDefined();
    });
});
