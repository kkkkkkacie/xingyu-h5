/**
 * Xingyu.History 历史记录模块单元测试
 */

// 模拟Xingyu.History模块
var Xingyu = global.Xingyu || {};

// 加载history-module.js（如果尚未加载）
if (!Xingyu.History) {
    const fs = require('fs');
    const path = require('path');
    const vm = require('vm');

    const historyJsPath = path.resolve(__dirname, '../../h5/js/modules/history-module.js');
    const historyJsContent = fs.readFileSync(historyJsPath, 'utf8');

    const script = new vm.Script(historyJsContent, {
        filename: 'history-module.js'
    });
    script.runInNewContext({
        window: global.window,
        console: console,
        Xingyu: Xingyu,
        localStorage: global.localStorage
    });
}

describe('Xingyu.History - 历史记录模块', () => {

    beforeEach(() => {
        localStorage.removeItem('xingyu:fortuneHistory');
    });

    describe('saveHistory - 保存历史记录', () => {

        test('应该成功保存历史记录', () => {
            const data = { cards: [{ id: 1, name: '测试牌' }], score: 85 };
            const record = Xingyu.History.saveHistory('TAROT', data, '塔罗占卜测试');

            expect(record).toBeDefined();
            expect(record.type).toBe('TAROT');
            expect(record.typeName).toBe('塔罗占卜');
            expect(record.data).toEqual(data);
            expect(record.summary).toBe('塔罗占卜测试');
            expect(record.id).toBeDefined();
            expect(record.timestamp).toBeDefined();
        });

        test('应该自动生成唯一ID', () => {
            const record1 = Xingyu.History.saveHistory('TAROT', {}, '测试1');
            const record2 = Xingyu.History.saveHistory('TAROT', {}, '测试2');
            expect(record1.id).not.toBe(record2.id);
        });

        test('应该自动生成ISO时间戳', () => {
            const record = Xingyu.History.saveHistory('TAROT', {}, '测试');
            expect(typeof record.timestamp).toBe('string');
            expect(new Date(record.timestamp).getTime()).not.toBeNaN();
        });

        test('应该限制历史记录数量为50条', () => {
            for (let i = 0; i < 60; i++) {
                Xingyu.History.saveHistory('TAROT', { id: i }, `测试${i}`);
            }
            const history = Xingyu.History.getHistory();
            expect(history.length).toBe(50);
        });

        test('新记录应该在列表开头', () => {
            Xingyu.History.saveHistory('TAROT', { id: 1 }, '第一条');
            Xingyu.History.saveHistory('TAROT', { id: 2 }, '第二条');
            const history = Xingyu.History.getHistory();
            expect(history[0].summary).toBe('第二条');
            expect(history[1].summary).toBe('第一条');
        });

        test('不支持的类型应该有默认值', () => {
            const record = Xingyu.History.saveHistory('UNKNOWN', {}, '测试');
            expect(record.type).toBe('UNKNOWN');
        });
    });

    describe('getHistory - 获取历史记录', () => {

        test('应该返回空数组当没有历史记录时', () => {
            expect(Xingyu.History.getHistory()).toEqual([]);
        });

        test('应该返回所有历史记录', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试1');
            Xingyu.History.saveHistory('BAZI', {}, '测试2');
            expect(Xingyu.History.getHistory()).toHaveLength(2);
        });

        test('应该支持按类型筛选', () => {
            Xingyu.History.saveHistory('TAROT', {}, '塔罗测试');
            Xingyu.History.saveHistory('BAZI', {}, '八字测试');
            Xingyu.History.saveHistory('TAROT', {}, '塔罗测试2');

            expect(Xingyu.History.getHistory('TAROT')).toHaveLength(2);
            expect(Xingyu.History.getHistory('BAZI')).toHaveLength(1);
            expect(Xingyu.History.getHistory('MEIHUA')).toHaveLength(0);
        });

        test('应该包含正确的类型图标', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试');
            const history = Xingyu.History.getHistory();
            expect(history[0].typeIcon).toBe('🃏');
            expect(history[0].typeName).toBe('塔罗占卜');
        });
    });

    describe('getHistoryById - 获取单条记录', () => {

        test('应该根据ID获取记录', () => {
            const record = Xingyu.History.saveHistory('TAROT', {}, '测试');
            expect(Xingyu.History.getHistoryById(record.id)).toEqual(record);
        });

        test('应该返回null当ID不存在时', () => {
            expect(Xingyu.History.getHistoryById('non-existent-id')).toBeNull();
        });
    });

    describe('deleteHistory - 删除历史记录', () => {

        test('应该成功删除指定记录', () => {
            const record1 = Xingyu.History.saveHistory('TAROT', {}, '测试1');
            const record2 = Xingyu.History.saveHistory('TAROT', {}, '测试2');
            Xingyu.History.deleteHistory(record1.id);
            const history = Xingyu.History.getHistory();
            expect(history).toHaveLength(1);
            expect(history[0].id).toBe(record2.id);
        });

        test('删除不存在的ID不应该报错', () => {
            expect(() => Xingyu.History.deleteHistory('non-existent-id')).not.toThrow();
        });

        test('删除后再获取应返回null', () => {
            const record = Xingyu.History.saveHistory('TAROT', {}, '测试');
            Xingyu.History.deleteHistory(record.id);
            expect(Xingyu.History.getHistoryById(record.id)).toBeNull();
        });
    });

    describe('clearHistory - 清空历史记录', () => {

        test('应该成功清空所有历史', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试1');
            Xingyu.History.saveHistory('BAZI', {}, '测试2');
            Xingyu.History.clearHistory();
            expect(Xingyu.History.getHistory()).toEqual([]);
        });

        test('清空后localStorage应为空', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试');
            Xingyu.History.clearHistory();
            expect(localStorage.getItem('xingyu:fortuneHistory')).toBeNull();
        });
    });

    describe('配置常量', () => {

        test('应该定义所有12种测算类型', () => {
            const types = Xingyu.History.CONFIG.HISTORY_TYPES;
            const expectedTypes = ['BAZI', 'TAROT', 'MEIHUA', 'ZIWEI', 'ASTRO', 'STARDICE', 'PEACH', 'PRAYER', 'DRAW', 'CALENDAR', 'COIN', 'DAILY'];
            expectedTypes.forEach(type => {
                expect(types[type]).toBeDefined();
            });
        });

        test('应该有正确的图标和名称', () => {
            const types = Xingyu.History.CONFIG.HISTORY_TYPES;
            expect(types.TAROT.name).toBe('塔罗占卜');
            expect(types.TAROT.icon).toBe('🃏');
            expect(types.BAZI.name).toBe('生辰八字');
            expect(types.BAZI.icon).toBe('📜');
            expect(types.ZIWEI.name).toBe('紫微斗数');
            expect(types.ZIWEI.icon).toBe('🌟');
        });

        test('MAX_HISTORY应该是50', () => {
            expect(Xingyu.History.CONFIG.MAX_HISTORY).toBe(50);
        });
    });

    describe('公共API', () => {

        test('应该暴露所有核心方法', () => {
            const history = Xingyu.History;
            expect(history.saveHistory).toBeDefined();
            expect(history.getHistory).toBeDefined();
            expect(history.getHistoryById).toBeDefined();
            expect(history.deleteHistory).toBeDefined();
            expect(history.clearHistory).toBeDefined();
            expect(history.renderHistoryList).toBeDefined();
            expect(history.renderHistoryPanel).toBeDefined();
            expect(history.clearHistoryUI).toBeDefined();
        });

        test('CONFIG应该被冻结', () => {
            expect(Object.isFrozen(Xingyu.History.CONFIG)).toBe(true);
        });
    });

    describe('数据持久化', () => {

        test('数据应该保存到localStorage', () => {
            Xingyu.History.saveHistory('TAROT', { test: true }, '持久化测试');
            const raw = localStorage.getItem('xingyu:fortuneHistory');
            expect(raw).not.toBeNull();
            const parsed = JSON.parse(raw);
            expect(parsed).toHaveLength(1);
            expect(parsed[0].data.test).toBe(true);
        });

        test('应该能从localStorage恢复数据', () => {
            Xingyu.History.saveHistory('BAZI', { year: 1990 }, '八字测试');
            // 模拟重新加载（清除内存缓存）
            Xingyu.History.clearHistory();
            expect(Xingyu.History.getHistory()).toHaveLength(0);

            // 手动写入 localStorage
            const savedData = JSON.stringify([{
                id: 'test-id',
                type: 'BAZI',
                typeName: '生辰八字',
                typeIcon: '📜',
                summary: '恢复测试',
                data: { year: 1990 },
                timestamp: new Date().toISOString()
            }]);
            localStorage.setItem('xingyu:fortuneHistory', savedData);

            // 重新加载模块获取数据
            expect(Xingyu.History.getHistory()).toHaveLength(1);
            expect(Xingyu.History.getHistory()[0].data.year).toBe(1990);
        });
    });
});
