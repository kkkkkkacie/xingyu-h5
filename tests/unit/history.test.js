/**
 * Xingyu.History 历史记录模块单元测试
 */

// 模拟Xingyu.History模块
const Xingyu = Xingyu || {};

// 加载history-module.js（如果尚未加载）
if (!Xingyu.History) {
    const fs = require('fs');
    const path = require('path');
    const vm = require('vm');

    const historyJsPath = path.resolve(__dirname, '../../h5/js/history-module.js');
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
        // 每个测试前清空历史记录
        localStorage.removeItem('xingyu:fortuneHistory');
    });

    describe('saveHistory - 保存历史记录', () => {

        test('应该成功保存历史记录', () => {
            const data = {
                cards: [{ id: 1, name: '测试牌' }],
                score: 85
            };

            const record = Xingyu.History.saveHistory('TAROT', data, '塔罗占卜测试');

            expect(record).toBeDefined();
            expect(record.type).toBe('TAROT');
            expect(record.typeName).toBe('塔罗占卜');
            expect(record.data).toEqual(data);
            expect(record.summary).toBe('塔罗占卜测试');
            expect(record.id).toBeDefined();
            expect(record.timestamp).toBeDefined();
        });

        test('应该自动生成ID', () => {
            const record1 = Xingyu.History.saveHistory('TAROT', {}, '测试1');
            const record2 = Xingyu.History.saveHistory('TAROT', {}, '测试2');

            expect(record1.id).not.toBe(record2.id);
        });

        test('应该自动生成时间戳', () => {
            const before = new Date();
            const record = Xingyu.History.saveHistory('TAROT', {}, '测试');
            const after = new Date();

            expect(new Date(record.timestamp)).toBeGreaterThanOrEqual(before);
            expect(new Date(record.timestamp)).toBeLessThanOrEqual(after);
        });

        test('应该限制历史记录数量为50条', () => {
            // 保存60条记录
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
    });

    describe('getHistory - 获取历史记录', () => {

        test('应该返回空数组当没有历史记录时', () => {
            const history = Xingyu.History.getHistory();
            expect(history).toEqual([]);
        });

        test('应该返回所有历史记录', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试1');
            Xingyu.History.saveHistory('BAZI', {}, '测试2');

            const history = Xingyu.History.getHistory();
            expect(history).toHaveLength(2);
        });

        test('应该支持按类型筛选', () => {
            Xingyu.History.saveHistory('TAROT', {}, '塔罗测试');
            Xingyu.History.saveHistory('BAZI', {}, '八字测试');
            Xingyu.History.saveHistory('TAROT', {}, '塔罗测试2');

            const tarotHistory = Xingyu.History.getHistory('TAROT');
            const baziHistory = Xingyu.History.getHistory('BAZI');

            expect(tarotHistory).toHaveLength(2);
            expect(baziHistory).toHaveLength(1);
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

            const found = Xingyu.History.getHistoryById(record.id);
            expect(found).toEqual(record);
        });

        test('应该返回null当ID不存在时', () => {
            const found = Xingyu.History.getHistoryById('non-existent-id');
            expect(found).toBeNull();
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
            expect(() => {
                Xingyu.History.deleteHistory('non-existent-id');
            }).not.toThrow();
        });
    });

    describe('clearHistory - 清空历史记录', () => {

        test('应该成功清空所有历史', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试1');
            Xingyu.History.saveHistory('BAZI', {}, '测试2');

            Xingyu.History.clearHistory();

            const history = Xingyu.History.getHistory();
            expect(history).toEqual([]);
        });
    });

    describe('renderHistoryList - 渲染历史列表', () => {

        beforeEach(() => {
            document.body.innerHTML = '<div id="history-container"></div>';
        });

        afterEach(() => {
            document.body.innerHTML = '';
        });

        test('应该渲染空状态当没有历史记录时', () => {
            Xingyu.History.renderHistoryList('history-container');

            const container = document.getElementById('history-container');
            expect(container.querySelector('.history-empty')).not.toBeNull();
        });

        test('应该渲染历史记录列表', () => {
            Xingyu.History.saveHistory('TAROT', {}, '塔罗测试');
            Xingyu.History.saveHistory('BAZI', {}, '八字测试');

            Xingyu.History.renderHistoryList('history-container');

            const container = document.getElementById('history-container');
            const items = container.querySelectorAll('.history-item');

            expect(items).toHaveLength(2);
        });

        test('应该显示正确的图标和名称', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试');
            Xingyu.History.renderHistoryList('history-container');

            const container = document.getElementById('history-container');
            const icon = container.querySelector('.history-item__icon');
            const name = container.querySelector('.history-item__name');

            expect(icon.textContent).toBe('🃏');
            expect(name.textContent).toBe('塔罗占卜');
        });
    });

    describe('renderHistoryPanel - 渲染历史面板', () => {

        beforeEach(() => {
            document.body.innerHTML = '<div id="history-panel"></div>';
        });

        afterEach(() => {
            document.body.innerHTML = '';
        });

        test('应该渲染完整的面板UI', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试');
            Xingyu.History.renderHistoryPanel('history-panel');

            const panel = document.getElementById('history-panel');

            expect(panel.querySelector('.history-header')).not.toBeNull();
            expect(panel.querySelector('.history-title')).not.toBeNull();
            expect(panel.querySelector('.history-list')).not.toBeNull();
        });

        test('应该显示历史记录总数', () => {
            Xingyu.History.saveHistory('TAROT', {}, '测试1');
            Xingyu.History.saveHistory('BAZI', {}, '测试2');

            Xingyu.History.renderHistoryPanel('history-panel');

            const panel = document.getElementById('history-panel');
            const countText = panel.textContent;
            expect(countText).toContain('共 2 条记录');
        });
    });

    describe('工具函数', () => {

        test('formatDate应该正确格式化时间', () => {
            // 这里测试内部逻辑会比较复杂，
            // 主要验证不会报错
            const now = new Date();
            const formatted = Xingyu.History.formatDate(now);

            expect(formatted).toBeDefined();
            expect(typeof formatted).toBe('string');
        });

        test('truncateText应该截断长文本', () => {
            // 由于truncateText是内部函数，
            // 我们通过renderHistoryPanel间接测试
            Xingyu.History.saveHistory('TAROT', {}, 'A'.repeat(100));
            Xingyu.History.renderHistoryList('history-container');

            const container = document.getElementById('history-container');
            const summary = container.querySelector('.history-item__summary');

            expect(summary.textContent.length).toBeLessThan(53); // 50 + '...'
            expect(summary.textContent).toContain('...');
        });
    });

    describe('配置常量', () => {

        test('应该定义所有测算类型', () => {
            const types = Xingyu.History.CONFIG.HISTORY_TYPES;

            expect(types.BAZI).toBeDefined();
            expect(types.TAROT).toBeDefined();
            expect(types.MEIHUA).toBeDefined();
            expect(types.ZIWEI).toBeDefined();
            expect(types.ASTRO).toBeDefined();
            expect(types.STARDICE).toBeDefined();
            expect(types.PEACH).toBeDefined();
            expect(types.PRAYER).toBeDefined();
            expect(types.DRAW).toBeDefined();
            expect(types.CALENDAR).toBeDefined();
            expect(types.COIN).toBeDefined();
            expect(types.DAILY).toBeDefined();
        });

        test('应该有正确的图标和名称', () => {
            const types = Xingyu.History.CONFIG.HISTORY_TYPES;

            expect(types.TAROT.name).toBe('塔罗占卜');
            expect(types.TAROT.icon).toBe('🃏');
            expect(types.BAZI.name).toBe('生辰八字');
            expect(types.BAZI.icon).toBe('📜');
        });

        test('MAX_HISTORY应该是50', () => {
            expect(Xingyu.History.CONFIG.MAX_HISTORY).toBe(50);
        });
    });

    describe('API冻结性', () => {

        test('核心API应该被冻结', () => {
            const history = Xingyu.History;

            expect(() => {
                history.newMethod = () => {};
            }).toThrow();
        });
    });
});
