/**
 * 农历转换模块单元测试
 */

// 通过 require 加载，走自定义 transform 实现 Istanbul 插桩
require('../../h5/js/data/lunar-converter.js');

const LunarConverter = global.Xingyu.LunarConverter;

describe('LunarConverter - 农历转换模块', () => {

    describe('solarToLunar - 阳历转农历', () => {

        test('应该返回包含农历信息的对象', () => {
            const result = LunarConverter.solarToLunar(new Date(2024, 0, 1));
            expect(result).toBeDefined();
            expect(result.lunarYear).toBeDefined();
            expect(result.lunarMonth).toBeDefined();
            expect(result.lunarDay).toBeDefined();
        });

        test('应该包含干支纪年', () => {
            const result = LunarConverter.solarToLunar(new Date(2024, 2, 18));
            expect(result.ganzhiYear).toContain('年');
        });

        test('应该包含生肖信息', () => {
            const result = LunarConverter.solarToLunar(new Date(2024, 2, 18));
            expect(result.zodiac).toBeDefined();
            expect(result.zodiacAnimal).toBeDefined();
        });

        test('应该包含格式化字符串', () => {
            const result = LunarConverter.solarToLunar(new Date(2024, 2, 18));
            expect(result.formatted).toBeDefined();
            expect(typeof result.formatted).toBe('string');
            expect(result.formatted.length).toBeGreaterThan(0);
        });

        test('应该包含月日数字', () => {
            const result = LunarConverter.solarToLunar(new Date(2024, 5, 15));
            expect(result.lunarMonthNum).toBeDefined();
            expect(result.lunarDayNum).toBeDefined();
            expect(result.lunarMonthNum).toBeGreaterThanOrEqual(1);
            expect(result.lunarMonthNum).toBeLessThanOrEqual(12);
        });

        test('应该处理不同年份', () => {
            const dates = [
                new Date(2000, 0, 1),
                new Date(1990, 5, 15),
                new Date(2050, 11, 31)
            ];
            dates.forEach(date => {
                const result = LunarConverter.solarToLunar(date);
                expect(result).toBeDefined();
                expect(result.lunarYear).toBeDefined();
            });
        });

        test('isLeap 应该是布尔值', () => {
            const result = LunarConverter.solarToLunar(new Date(2024, 2, 18));
            expect(typeof result.isLeap).toBe('boolean');
        });
    });

    describe('getSolarTerm - 节气查询', () => {

        test('应该返回小寒（1月5-6日）', () => {
            const result = LunarConverter.getSolarTerm(new Date(2024, 0, 5));
            expect(result).toBe('小寒');
        });

        test('应该返回立春（2月3-5日）', () => {
            const result = LunarConverter.getSolarTerm(new Date(2024, 1, 4));
            expect(result).toBe('立春');
        });

        test('应该返回夏至（6月21-22日）', () => {
            const result = LunarConverter.getSolarTerm(new Date(2024, 5, 21));
            expect(result).toBe('夏至');
        });

        test('非节气日应该返回空字符串', () => {
            const result = LunarConverter.getSolarTerm(new Date(2024, 2, 15));
            expect(result).toBe('');
        });
    });

    describe('formatLunarDisplay - 格式化农历', () => {

        test('应该格式化完整农历信息', () => {
            const lunarInfo = LunarConverter.solarToLunar(new Date(2024, 2, 18));
            const display = LunarConverter.formatLunarDisplay(lunarInfo);
            expect(typeof display).toBe('string');
            expect(display.length).toBeGreaterThan(0);
            expect(display).toContain('年');
        });

        test('包含节气时应该显示节气', () => {
            const lunarInfo = LunarConverter.solarToLunar(new Date(2024, 0, 6));
            const display = LunarConverter.formatLunarDisplay(lunarInfo);
            if (lunarInfo.solarTerm) {
                expect(display).toContain(lunarInfo.solarTerm);
            }
        });
    });
});

// ============================================
// 准确性回归测试（已知农历日期）
// 当前实现为估算算法，这些测试会失败——保留以暴露问题
// ============================================
describe('农历准确性回归（接入 lunar-javascript 精确算法）', () => {
    test('2024-06-10 应返回农历五月初五（端午）', () => {
        const r = LunarConverter.solarToLunar(new Date(2024, 5, 10));
        expect(r.lunarMonthNum).toBe(5);
        expect(r.lunarDayNum).toBe(5);
    });

    test('2024-01-01 应返回农历冬月二十', () => {
        const r = LunarConverter.solarToLunar(new Date(2024, 0, 1));
        expect(r.lunarMonthNum).toBe(11);
        expect(r.lunarDayNum).toBe(20);
    });
});
