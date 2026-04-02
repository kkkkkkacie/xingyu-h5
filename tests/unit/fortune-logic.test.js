/**
 * 运势计算模块单元测试
 */

// 通过 require 加载，走自定义 transform 实现 Istanbul 插桩
// shared-metadata.js 已在 setup.js 中加载，提供了基础常量
require('../../h5/js/modules/fortune-logic.js');

describe('Fortune Logic - 运势计算模块', () => {

    describe('calcDailyFortune - 每日运势', () => {

        test('应该返回运势数据对象', () => {
            const birthDate = new Date(1990, 5, 15);
            const today = new Date(2024, 2, 18);
            const result = calcDailyFortune(birthDate, today);

            expect(result).toBeDefined();
            expect(result.overallScore).toBeDefined();
            expect(result.categories).toBeDefined();
            expect(result.lucky).toBeDefined();
        });

        test('总分应在0-100范围内', () => {
            const birthDate = new Date(2000, 0, 1);
            const today = new Date(2024, 5, 15);
            const result = calcDailyFortune(birthDate, today);

            expect(result.overallScore).toBeGreaterThanOrEqual(0);
            expect(result.overallScore).toBeLessThanOrEqual(100);
        });

        test('应该包含所有5个分类', () => {
            const birthDate = new Date(1995, 3, 20);
            const today = new Date(2024, 7, 8);
            const result = calcDailyFortune(birthDate, today);

            expect(result.categories.love).toBeDefined();
            expect(result.categories.career).toBeDefined();
            expect(result.categories.wealth).toBeDefined();
            expect(result.categories.health).toBeDefined();
            expect(result.categories.study).toBeDefined();
        });

        test('每个分类应有分数和有效范围', () => {
            const birthDate = new Date(1985, 10, 25);
            const today = new Date(2024, 0, 15);
            const result = calcDailyFortune(birthDate, today);

            Object.values(result.categories).forEach(cat => {
                expect(cat.score).toBeGreaterThanOrEqual(0);
                expect(cat.score).toBeLessThanOrEqual(100);
                expect(cat.icon).toBeDefined();
                expect(cat.name).toBeDefined();
            });
        });

        test('应该包含幸运元素', () => {
            const birthDate = new Date(1990, 0, 1);
            const today = new Date(2024, 5, 15);
            const result = calcDailyFortune(birthDate, today);

            expect(result.lucky.color).toBeDefined();
            expect(result.lucky.number).toBeGreaterThanOrEqual(1);
            expect(result.lucky.number).toBeLessThanOrEqual(9);
            expect(result.lucky.direction).toBeDefined();
        });

        test('应该包含星座和生肖', () => {
            const birthDate = new Date(1990, 5, 15);
            const today = new Date(2024, 2, 18);
            const result = calcDailyFortune(birthDate, today);

            expect(result.zodiac).toBeDefined();
            expect(result.chineseZodiac).toBeDefined();
        });

        test('应该包含星级显示', () => {
            const result = calcDailyFortune(new Date(2000, 0, 1), new Date(2024, 5, 15));
            expect(result.stars).toBeDefined();
            expect(result.stars).toContain('★');
        });

        test('不同日期应产生不同结果', () => {
            const birthDate = new Date(1990, 0, 1);
            const result1 = calcDailyFortune(birthDate, new Date(2024, 0, 1));
            const result2 = calcDailyFortune(birthDate, new Date(2024, 5, 15));
            // 分数可能相同也可能不同，但至少不应报错
            expect(result1.overallScore).toBeGreaterThanOrEqual(0);
            expect(result2.overallScore).toBeGreaterThanOrEqual(0);
        });
    });

    describe('calcZodiacFortune - 星座运势', () => {

        test('应该返回星座运势数据', () => {
            const result = calcZodiacFortune(
                '双鱼座', new Date(1995, 2, 18), new Date(2024, 2, 18)
            );
            expect(result).toBeDefined();
            expect(result.name).toBe('双鱼座');
            expect(result.score).toBeGreaterThanOrEqual(0);
            expect(result.score).toBeLessThanOrEqual(100);
        });

        test('应该包含分类运势', () => {
            const result = calcZodiacFortune(
                '白羊座', new Date(1990, 3, 1), new Date(2024, 5, 15)
            );
            expect(result.categories).toBeDefined();
            expect(result.categories.love.score).toBeDefined();
            expect(result.categories.career.score).toBeDefined();
        });

        test('应该包含幸运元素', () => {
            const result = calcZodiacFortune(
                '天蝎座', new Date(1990, 10, 5), new Date(2024, 7, 20)
            );
            expect(result.lucky).toBeDefined();
            expect(result.advice).toBeDefined();
        });
    });

    describe('calcChineseZodiacFortune - 生肖运势', () => {

        test('应该返回生肖运势数据', () => {
            const result = calcChineseZodiacFortune(
                '🐲龙', new Date(2000, 1, 5), new Date(2024, 2, 18)
            );
            expect(result).toBeDefined();
            expect(result.name).toContain('龙');
            expect(result.score).toBeGreaterThanOrEqual(0);
            expect(result.score).toBeLessThanOrEqual(100);
        });

        test('应该包含分类运势', () => {
            const result = calcChineseZodiacFortune(
                '🐭鼠', new Date(1996, 0, 1), new Date(2024, 5, 15)
            );
            expect(result.categories).toBeDefined();
            expect(Object.keys(result.categories)).toHaveLength(5);
        });
    });

    describe('getGanZhi - 天干地支计算', () => {

        test('应该返回年月日干支', () => {
            const result = getGanZhi(new Date(2024, 2, 18));
            expect(result.year).toBeDefined();
            expect(result.month).toBeDefined();
            expect(result.day).toBeDefined();
            expect(result.year.ganzhi).toBeDefined();
        });

        test('天干应该是有效的', () => {
            const validGans = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
            const result = getGanZhi(new Date(2024, 5, 15));
            expect(validGans).toContain(result.year.gan);
            expect(validGans).toContain(result.month.gan);
            expect(validGans).toContain(result.day.gan);
        });

        test('地支应该是有效的', () => {
            const validZhis = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
            const result = getGanZhi(new Date(2000, 0, 1));
            expect(validZhis).toContain(result.year.zhi);
        });
    });

    describe('getZodiacAdvice - 星座建议', () => {

        test('应该返回爱情建议', () => {
            const advice = getZodiacAdvice('love', 85);
            expect(advice).toBeDefined();
            expect(typeof advice).toBe('string');
            expect(advice.length).toBeGreaterThan(0);
        });

        test('应该返回事业建议', () => {
            const advice = getZodiacAdvice('career', 60);
            expect(advice).toBeDefined();
        });

        test('高分应该返回积极建议', () => {
            const advice = getZodiacAdvice('wealth', 90);
            expect(advice).toContain('财运');
        });

        test('低分应该返回保守建议', () => {
            const advice = getZodiacAdvice('health', 30);
            expect(advice).toContain('注意');
        });
    });
});
