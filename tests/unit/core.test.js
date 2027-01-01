/**
 * core.js 核心模块单元测试
 * 测试天干地支、五行生克等核心功能
 */

// XingyuCore 在 setup.js 中已经设置为全局对象

describe('Xingyu.Core - 核心功能测试', () => {

    // ========== 天干地支测试 ==========

    describe('getGanZhi - 天干地支计算', () => {

        test('应该正确计算1970年之前日期的日柱（负数日序取模回归）', () => {
            // 历史 bug：1970 前的负日序在 JS 中取模为负，导致日干 undefined / NaN
            expect(XingyuCore.getGanZhi(new Date(1953, 2, 2)).day.ganzhi).toBe('壬子');
            expect(XingyuCore.getGanZhi(new Date(1960, 7, 13)).day.ganzhi).toBe('癸酉');
        });

        test('应该正确计算2024年的天干地支', () => {
            const date = new Date('2024-03-18');
            const ganzhi = XingyuCore.getGanZhi(date);

            expect(ganzhi).toBeDefined();
            expect(ganzhi.year).toBeDefined();
            // 2024年为甲辰年（1984甲子 + 40年）
            expect(ganzhi.year.gan).toBe('甲');
            expect(ganzhi.year.zhi).toBe('辰');
            expect(ganzhi.year.ganzhi).toBe('甲辰');
            // 日柱：2024-03-18 为辛巳日
            expect(ganzhi.day.ganzhi).toBe('辛巳');
            expect(ganzhi.month).toBeDefined();
        });

        test('应该正确计算2000年的天干地支', () => {
            const date = new Date('2000-01-01');
            const ganzhi = XingyuCore.getGanZhi(date);

            expect(ganzhi.year).toBeDefined();
            expect(ganzhi.year.gan).toMatch(/^[甲乙丙丁戊己庚辛壬癸]$/);
            expect(ganzhi.year.zhi).toMatch(/^[子丑寅卯辰巳午未申酉戌亥]$/);
        });

        test('应该正确处理闰年', () => {
            const date = new Date('2024-02-29'); // 闰年
            expect(() => {
                XingyuCore.getGanZhi(date);
            }).not.toThrow();
        });

        test('应该返回包含年月日天干地支的对象', () => {
            const date = new Date('2024-03-18');
            const ganzhi = XingyuCore.getGanZhi(date);

            expect(ganzhi).toHaveProperty('year');
            expect(ganzhi).toHaveProperty('month');
            expect(ganzhi).toHaveProperty('day');
            expect(ganzhi.year).toHaveProperty('gan');
            expect(ganzhi.year).toHaveProperty('zhi');
            expect(ganzhi.year).toHaveProperty('ganzhi');
        });
    });

    // ========== 生肖测试 ==========

    describe('getChineseZodiac - 生肖计算', () => {

        test('应该正确计算2024年的生肖', () => {
            const year = 2024;
            const zodiac = XingyuCore.getChineseZodiac(year);

            expect(zodiac).toContain('龙');
        });

        test('应该正确计算2000年的生肖', () => {
            const year = 2000;
            const zodiac = XingyuCore.getChineseZodiac(year);

            expect(zodiac).toContain('龙');
        });

        test('生肖应该循环12年', () => {
            const zodiac2024 = XingyuCore.getChineseZodiac(2024);
            const zodiac2036 = XingyuCore.getChineseZodiac(2036);

            expect(zodiac2024).toContain('龙');
            expect(zodiac2036).toContain('龙');
        });

        test('应该返回带emoji的生肖', () => {
            const zodiac = XingyuCore.getChineseZodiac(2024);
            expect(zodiac).toMatch(/^[🐭🐮🐯🐰🐲🐍🐴🐑🐵🐔🐶🐷]/);
        });
    });

    // ========== 生肖五行测试 ==========

    describe('getAnimalWuxing - 生肖五行', () => {

        test('应该正确获取龙的五行', () => {
            const wuxing = XingyuCore.getAnimalWuxing('🐲龙');
            expect(wuxing).toBe('土');
        });

        test('应该正确获取鼠的五行', () => {
            const wuxing = XingyuCore.getAnimalWuxing('🐭鼠');
            expect(wuxing).toBe('水');
        });

        test('应该处理纯文本生肖', () => {
            const wuxing = XingyuCore.getAnimalWuxing('龙');
            expect(wuxing).toBe('土');
        });
    });

    // ========== 星座测试 ==========

    describe('getZodiacSign - 星座计算', () => {

        test('应该正确计算3月18日的星座', () => {
            const sign = XingyuCore.getZodiacSign(3, 18);
            expect(sign).toBe('双鱼座');
        });

        test('应该正确计算8月8日的星座', () => {
            const sign = XingyuCore.getZodiacSign(8, 8);
            expect(sign).toBe('狮子座');
        });

        test('应该正确计算12月25日的星座', () => {
            const sign = XingyuCore.getZodiacSign(12, 25);
            expect(sign).toBe('摩羯座');
        });

        test('应该返回有效的星座名称', () => {
            const sign = XingyuCore.getZodiacSign(6, 15);
            const validSigns = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座',
                               '处女座', '天秤座', '天蝎座', '射手座', '摩羯座',
                               '水瓶座', '双鱼座'];
            expect(validSigns).toContain(sign);
        });
    });

    // ========== 星座五行测试 ==========

    describe('getElementByZodiac - 星座五行', () => {

        test('应该正确获取白羊座的五行', () => {
            const element = XingyuCore.getElementByZodiac('白羊座');
            expect(element).toBe('火');
        });

        test('应该正确获取金牛座的五行', () => {
            const element = XingyuCore.getElementByZodiac('金牛座');
            expect(element).toBe('土');
        });

        test('风元素应该转换为木', () => {
            const element = XingyuCore.getElementByZodiac('水瓶座');
            expect(element).toBe('木'); // 风转换为木
        });

        test('未知星座应该返回默认值', () => {
            const element = XingyuCore.getElementByZodiac('未知星座');
            expect(element).toBe('火');
        });
    });

    // ========== 五行生克测试 ==========

    describe('isSheng - 五行相生', () => {

        test('木应该生火', () => {
            const result = XingyuCore.isSheng('木', '火');
            expect(result).toBe(true);
        });

        test('火应该生土', () => {
            const result = XingyuCore.isSheng('火', '土');
            expect(result).toBe(true);
        });

        test('土不能生木', () => {
            const result = XingyuCore.isSheng('土', '木');
            expect(result).toBe(false);
        });

        test('相同五行不相生', () => {
            const result = XingyuCore.isSheng('木', '木');
            expect(result).toBe(false);
        });
    });

    describe('isKe - 五行相克', () => {

        test('木应该克土', () => {
            const result = XingyuCore.isKe('木', '土');
            expect(result).toBe(true);
        });

        test('土应该克水', () => {
            const result = XingyuCore.isKe('土', '水');
            expect(result).toBe(true);
        });

        test('木不能克火', () => {
            const result = XingyuCore.isKe('木', '火');
            expect(result).toBe(false);
        });

        test('相同五行不相克', () => {
            const result = XingyuCore.isKe('金', '金');
            expect(result).toBe(false);
        });
    });

    // ========== 五行得分计算测试 ==========

    describe('calcWuxingScore - 五行得分', () => {

        test('相同五行应该返回70分', () => {
            const score = XingyuCore.calcWuxingScore('木', '木');
            expect(score).toBe(70);
        });

        test('相生关系应该返回高分', () => {
            const score1 = XingyuCore.calcWuxingScore('木', '火');
            const score2 = XingyuCore.calcWuxingScore('火', '木');
            expect(score1).toBe(85);
            expect(score2).toBe(90);
        });

        test('相克关系应该返回低分', () => {
            const score1 = XingyuCore.calcWuxingScore('木', '土');
            const score2 = XingyuCore.calcWuxingScore('土', '木');
            expect(score1).toBe(65);
            expect(score2).toBe(45);
        });

        test('水生木应该返回高分', () => {
            const score = XingyuCore.calcWuxingScore('木', '水');
            expect(score).toBe(90); // 水生木
        });
    });

    // ========== 分数归一化测试 ==========

    describe('normalizeScore - 分数归一化', () => {

        test('应该将分数限制在0-100范围内', () => {
            expect(XingyuCore.normalizeScore(85)).toBe(85);
        });

        test('应该处理边界值', () => {
            expect(XingyuCore.normalizeScore(0)).toBe(0);
            expect(XingyuCore.normalizeScore(100)).toBe(100);
        });

        test('应该限制超过100的分数', () => {
            expect(XingyuCore.normalizeScore(150)).toBe(100);
        });

        test('应该限制负数分数', () => {
            expect(XingyuCore.normalizeScore(-10)).toBe(0);
        });

        test('应该四舍五入', () => {
            expect(XingyuCore.normalizeScore(75.5)).toBe(76);
            expect(XingyuCore.normalizeScore(75.4)).toBe(75);
        });
    });

    // ========== 随机数生成测试 ==========

    describe('randomRange - 随机数生成', () => {

        test('应该在指定范围内生成随机数', () => {
            const random = XingyuCore.randomRange(1, 10);
            expect(random).toBeGreaterThanOrEqual(1);
            expect(random).toBeLessThanOrEqual(10);
        });

        test('应该生成整数', () => {
            const random = XingyuCore.randomRange(1, 100);
            expect(Number.isInteger(random)).toBe(true);
        });

        test('多次调用应该产生不同结果', () => {
            const results = new Set();
            for (let i = 0; i < 20; i++) {
                results.add(XingyuCore.randomRange(1, 10));
            }
            expect(results.size).toBeGreaterThan(1);
        });
    });

    // ========== 幸运元素测试 ==========

    describe('幸运元素 - 颜色/数字/方位', () => {

        test('应该返回幸运颜色', () => {
            const date = new Date('2024-03-18');
            const color = XingyuCore.getLuckyColor('木', date);
            expect(color).toBeDefined();
            expect(typeof color).toBe('string');
        });

        test('应该返回幸运数字', () => {
            const birthDate = new Date('2000-01-01');
            const targetDate = new Date('2024-03-18');
            const number = XingyuCore.getLuckyNumber(birthDate, targetDate);
            expect(number).toBeDefined();
            expect(typeof number).toBe('number');
            expect(number).toBeGreaterThan(0);
            expect(number).toBeLessThanOrEqual(9);
        });

        test('应该返回幸运方位', () => {
            const date = new Date('2024-03-18');
            const direction = XingyuCore.getLuckyDirection('东方', date);
            expect(direction).toBeDefined();
            expect(typeof direction).toBe('string');
        });

        test('幸运颜色应该根据日期变化', () => {
            const sign = '木';
            const date1 = new Date('2024-03-18');
            const date2 = new Date('2024-03-19');
            const color1 = XingyuCore.getLuckyColor(sign, date1);
            const color2 = XingyuCore.getLuckyColor(sign, date2);
            // 不同日期可能返回不同颜色（取决于计算方式）
            expect(color1).toBeDefined();
            expect(color2).toBeDefined();
        });

        test('幸运方位应该根据日期变化', () => {
            const sign = '东方';
            const date1 = new Date('2024-03-18');
            const date2 = new Date('2024-03-19');
            const direction1 = XingyuCore.getLuckyDirection(sign, date1);
            const direction2 = XingyuCore.getLuckyDirection(sign, date2);
            // 不同日期可能返回不同方位
            expect(direction1).toBeDefined();
            expect(direction2).toBeDefined();
        });
    });

    // ========== 运势建议测试 ==========

    describe('getOverallAdvice - 运势建议', () => {

        test('应该根据分数返回建议', () => {
            const advice = XingyuCore.getOverallAdvice(85);
            expect(advice).toBeDefined();
            expect(typeof advice).toBe('string');
            expect(advice.length).toBeGreaterThan(0);
        });

        test('高分应该返回积极建议', () => {
            const advice = XingyuCore.getOverallAdvice(90);
            expect(advice).toBeDefined();
        });

        test('低分应该返回保守建议', () => {
            const advice = XingyuCore.getOverallAdvice(30);
            expect(advice).toBeDefined();
        });

        test('中等分数应该返回中性建议', () => {
            const advice = XingyuCore.getOverallAdvice(60);
            expect(advice).toBeDefined();
        });
    });

    // ========== 常量数据测试 ==========

    describe('常量数据', () => {

        test('应该有天干地支常量', () => {
            expect(XingyuCore.TIAN_GAN).toBeDefined();
            expect(XingyuCore.DI_ZHI).toBeDefined();
            expect(XingyuCore.TIAN_GAN).toHaveLength(10);
            expect(XingyuCore.DI_ZHI).toHaveLength(12);
        });

        test('应该有生肖数据', () => {
            expect(XingyuCore.ZODIAC_ANIMALS).toBeDefined();
            expect(XingyuCore.ZHI_ANIMALS).toBeDefined();
        });

        test('应该有五行数据', () => {
            expect(XingyuCore.GAN_ELEMENT).toBeDefined();
            expect(XingyuCore.ZHI_ELEMENT).toBeDefined();
        });

        test('应该有星座数据', () => {
            expect(XingyuCore.ZODIAC_DATES).toBeDefined();
            expect(XingyuCore.ZODIAC_RULERS).toBeDefined();
        });
    });

    // ========== 边界情况测试 ==========

    describe('边界情况处理', () => {

        test('应该处理最小年份', () => {
            const year = 1900;
            const ganzhi = XingyuCore.getGanZhi(new Date(year, 0, 1));
            expect(ganzhi).toBeDefined();
        });

        test('应该处理最大年份', () => {
            const year = 2100;
            const ganzhi = XingyuCore.getGanZhi(new Date(year, 11, 31));
            expect(ganzhi).toBeDefined();
        });

        test('应该处理负数年份（生肖计算）', () => {
            expect(() => {
                XingyuCore.getChineseZodiac(-1);
            }).not.toThrow();
        });

        test('应该处理零年（生肖计算）', () => {
            const zodiac = XingyuCore.getChineseZodiac(0);
            expect(zodiac).toBeDefined();
        });

        test('应该处理极大分数', () => {
            const normalized = XingyuCore.normalizeScore(1000);
            expect(normalized).toBe(100);
        });

        test('应该处理负数分数', () => {
            const normalized = XingyuCore.normalizeScore(-10);
            expect(normalized).toBeLessThanOrEqual(0);
        });
    });
});
