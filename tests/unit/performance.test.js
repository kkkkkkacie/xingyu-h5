/**
 * Xingyu.Performance 性能优化模块单元测试
 */

var Xingyu = global.Xingyu || {};

// 加载 performance.js（使用 eval 避免上下文隔离，让 jest fake timers 生效）
if (!Xingyu.Performance) {
    const fs = require('fs');
    const path = require('path');
    const perfJsPath = path.resolve(__dirname, '../../h5/js/utils/performance.js');
    const code = fs.readFileSync(perfJsPath, 'utf8');
    eval(code);
}

describe('Xingyu.Performance', () => {

    describe('debounce - 防抖函数', () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        test('应该延迟函数执行', () => {
            const mockFn = jest.fn();
            const debouncedFn = Xingyu.Performance.debounce(mockFn, 300);

            debouncedFn();
            expect(mockFn).not.toHaveBeenCalled();

            jest.advanceTimersByTime(300);
            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        test('应该取消之前的延迟执行', () => {
            const mockFn = jest.fn();
            const debouncedFn = Xingyu.Performance.debounce(mockFn, 300);

            debouncedFn();
            jest.advanceTimersByTime(100);
            debouncedFn();
            jest.advanceTimersByTime(100);
            debouncedFn();
            jest.advanceTimersByTime(300);

            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        test('应该支持immediate模式', () => {
            const mockFn = jest.fn();
            const debouncedFn = Xingyu.Performance.debounce(mockFn, 300, true);

            debouncedFn();
            expect(mockFn).toHaveBeenCalledTimes(1);

            jest.advanceTimersByTime(300);
            debouncedFn();
            expect(mockFn).toHaveBeenCalledTimes(2);
        });
    });

    describe('throttle - 节流函数', () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        test('应该限制函数执行频率', () => {
            const mockFn = jest.fn();
            const throttledFn = Xingyu.Performance.throttle(mockFn, 300);

            throttledFn();
            throttledFn();
            throttledFn();

            expect(mockFn).toHaveBeenCalledTimes(1);

            jest.advanceTimersByTime(300);
            throttledFn();
            expect(mockFn).toHaveBeenCalledTimes(2);
        });

        test('应该正确处理时间间隔', () => {
            const mockFn = jest.fn();
            const throttledFn = Xingyu.Performance.throttle(mockFn, 100);

            throttledFn();
            jest.advanceTimersByTime(50);
            throttledFn();
            jest.advanceTimersByTime(50);
            throttledFn();
            jest.advanceTimersByTime(100);
            throttledFn();

            expect(mockFn.mock.calls.length).toBeGreaterThanOrEqual(2);
        });
    });

    describe('isInViewport - 视口检测', () => {

        beforeEach(() => {
            document.body.innerHTML = '<div id="test-el" style="width:100px;height:100px;"></div>';
        });

        afterEach(() => {
            document.body.innerHTML = '';
        });

        test('应该检测元素在视口内', () => {
            const el = document.getElementById('test-el');
            el.getBoundingClientRect = () => ({ top: 0, left: 0, right: 100, bottom: 100, width: 100, height: 100 });
            window.innerHeight = 800;
            window.innerWidth = 600;

            expect(Xingyu.Performance.isInViewport(el)).toBe(true);
        });

        test('应该检测元素不在视口内', () => {
            const el = document.getElementById('test-el');
            el.getBoundingClientRect = () => ({ top: 1000, left: 0, right: 100, bottom: 1100, width: 100, height: 100 });
            window.innerHeight = 800;
            window.innerWidth = 600;

            expect(Xingyu.Performance.isInViewport(el)).toBe(false);
        });
    });

    describe('LazyLoader', () => {
        test('应该有init方法', () => {
            expect(typeof Xingyu.Performance.LazyLoader.init).toBe('function');
        });
        test('应该有destroy方法', () => {
            expect(typeof Xingyu.Performance.LazyLoader.destroy).toBe('function');
        });
        test('应该有manualLoad方法', () => {
            expect(typeof Xingyu.Performance.LazyLoader.manualLoad).toBe('function');
        });
    });

    describe('InputDebouncer', () => {
        test('应该有attach方法', () => {
            expect(typeof Xingyu.Performance.InputDebouncer.attach).toBe('function');
        });
        test('应该有attachBatch方法', () => {
            expect(typeof Xingyu.Performance.InputDebouncer.attachBatch).toBe('function');
        });
    });

    describe('VirtualList', () => {
        test('应该有create方法', () => {
            expect(typeof Xingyu.Performance.VirtualList.create).toBe('function');
        });
        test('创建虚拟列表应该返回控制接口', () => {
            document.body.innerHTML = '<div id="list-container" style="height:400px;overflow:auto;"></div>';
            const result = Xingyu.Performance.VirtualList.create({
                container: '#list-container',
                itemHeight: 40,
                totalCount: 100,
                render: (index) => `<div style="height:40px;">Item ${index}</div>`
            });
            document.body.innerHTML = '';
            expect(result).toBeDefined();
            expect(typeof result).toBe('object');
        });
    });

    describe('batchDOM', () => {
        test('应该是一个函数', () => {
            expect(typeof Xingyu.Performance.batchDOM).toBe('function');
        });
    });
});
