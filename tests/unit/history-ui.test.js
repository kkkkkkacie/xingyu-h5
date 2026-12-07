/**
 * History 模块 UI 渲染分支测试
 * 覆盖 renderHistoryList / renderHistoryPanel / clearHistoryUI 的边界分支
 */

require('../../h5/js/modules/history-module.js');
var Xingyu = global.Xingyu;

describe('Xingyu.History - UI 渲染分支', () => {
    beforeEach(() => {
        localStorage.removeItem('xingyu:fortuneHistory');
        document.body.innerHTML = '';
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    describe('renderHistoryList', () => {
        test('容器不存在时不抛错', () => {
            expect(() => Xingyu.History.renderHistoryList('not-exist')).not.toThrow();
        });

        test('空历史记录渲染空状态', () => {
            document.body.innerHTML = '<div id="history-list"></div>';
            expect(() => Xingyu.History.renderHistoryList('history-list')).not.toThrow();
            const el = document.getElementById('history-list');
            expect(el.innerHTML).toContain('暂无');
        });

        test('有记录时渲染列表项', () => {
            document.body.innerHTML = '<div id="history-list"></div>';
            Xingyu.History.saveHistory('TAROT', { cards: [] }, '测试占卜');
            expect(() => Xingyu.History.renderHistoryList('history-list')).not.toThrow();
        });

        test('按类型筛选渲染', () => {
            document.body.innerHTML = '<div id="history-list"></div>';
            Xingyu.History.saveHistory('TAROT', {}, '塔罗');
            Xingyu.History.saveHistory('BAZI', {}, '八字');
            expect(() => Xingyu.History.renderHistoryList('history-list', 'TAROT')).not.toThrow();
        });
    });

    describe('renderHistoryPanel', () => {
        test('容器不存在时不抛错', () => {
            expect(() => Xingyu.History.renderHistoryPanel('not-exist')).not.toThrow();
        });

        test('正常渲染面板', () => {
            document.body.innerHTML = '<div id="history-panel"></div>';
            Xingyu.History.saveHistory('TAROT', {}, '测试');
            expect(() => Xingyu.History.renderHistoryPanel('history-panel')).not.toThrow();
        });

        test('渲染面板并传入点击回调', () => {
            document.body.innerHTML = '<div id="history-panel"></div>';
            Xingyu.History.saveHistory('TAROT', {}, '测试');
            const callback = jest.fn();
            expect(() => Xingyu.History.renderHistoryPanel('history-panel', null, callback)).not.toThrow();
        });
    });

    describe('clearHistoryUI', () => {
        test('取消确认时不清空', () => {
            document.body.innerHTML = '<div id="history-clear">旧内容</div>';
            window.confirm = jest.fn(() => false);
            Xingyu.History.clearHistoryUI('history-clear');
            expect(document.getElementById('history-clear').innerHTML).toContain('旧内容');
        });

        test('确认后清空 UI 内容', () => {
            document.body.innerHTML = '<div id="history-clear">旧内容</div>';
            window.confirm = jest.fn(() => true);
            Xingyu.History.clearHistoryUI('history-clear');
            const el = document.getElementById('history-clear');
            expect(el.innerHTML).not.toContain('旧内容');
        });

        test('按类型清空 UI', () => {
            document.body.innerHTML = '<div id="history-clear">旧内容</div>';
            window.confirm = jest.fn(() => true);
            Xingyu.History.clearHistoryUI('history-clear', 'TAROT');
            expect(document.getElementById('history-clear').innerHTML).not.toContain('旧内容');
        });
    });
});
