/**
 * 工具模块核心函数测试
 * 覆盖 dom-cache / event-manager / i18n / ui-helpers 等 0% 覆盖模块的公开接口
 */

describe('DOMCache 工具模块', () => {
    let DOMCache;
    beforeEach(() => {
        jest.resetModules();
        document.body.innerHTML = '<div id="cache-test">content</div>';
        DOMCache = require('../../h5/js/utils/dom-cache.js');
    });

    test('模块可加载', () => {
        expect(DOMCache).toBeDefined();
    });

    test('提供缓存操作方法', () => {
        const methods = ['get', 'set', 'clear', 'remove'];
        const available = methods.filter(m => typeof DOMCache[m] === 'function');
        expect(available.length).toBeGreaterThan(0);
    });
});

describe('EventManager 工具模块', () => {
    let EventManager;
    beforeEach(() => {
        jest.resetModules();
        EventManager = require('../../h5/js/utils/event-manager.js');
    });

    test('模块可加载', () => {
        expect(EventManager).toBeDefined();
    });

    test('提供事件操作方法', () => {
        const methods = ['on', 'off', 'emit', 'once'];
        const available = methods.filter(m => typeof EventManager[m] === 'function');
        expect(available.length).toBeGreaterThan(0);
    });
});

describe('i18n 国际化模块', () => {
    test('模块可加载并挂载到 Xingyu', () => {
        jest.resetModules();
        require('../../h5/js/utils/i18n.js');
        const i18n = global.Xingyu && global.Xingyu.i18n;
        expect(i18n || global.i18n).toBeDefined();
    });
});

describe('a11y 无障碍模块', () => {
    test('模块可加载', () => {
        jest.resetModules();
        expect(() => require('../../h5/js/utils/a11y.js')).not.toThrow();
    });
});

describe('navigation-helper 导航模块', () => {
    test('模块可加载', () => {
        jest.resetModules();
        expect(() => require('../../h5/js/utils/navigation-helper.js')).not.toThrow();
    });
});

describe('performance 性能模块补充', () => {
    test('batchDOM 可调用', () => {
        jest.resetModules();
        require('../../h5/js/utils/performance.js');
        const Perf = global.Xingyu.Performance;
        expect(typeof Perf.batchDOM).toBe('function');
        expect(() => Perf.batchDOM(() => {})).not.toThrow();
    });
});
