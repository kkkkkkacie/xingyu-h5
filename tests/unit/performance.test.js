/**
 * Xingyu.Performance 性能优化模块单元测试
 */

describe('Xingyu.Performance', () => {

    describe('debounce - 防抖函数', () => {
        jest.useFakeTimers();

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

        afterEach(() => {
            jest.clearAllTimers();
        });
    });

    describe('throttle - 节流函数', () => {
        jest.useFakeTimers();

        test('应该限制函数执行频率', () => {
            const mockFn = jest.fn();
            const throttledFn = Xingyu.Performance.throttle(mockFn, 300);

            throttledFn();
            throttledFn();
            throttledFn();

            expect(mockFn).toHaveBeenCalledTimes(1);

            jest.advanceTimersByTime(300);
            expect(mockFn).toHaveBeenCalledTimes(2);
        });

        test('应该正确处理时间间隔', () => {
            const mockFn = jest.fn();
            const throttledFn = Xingyu.Performance.throttle(mockFn, 300);

            throttledFn();
            jest.advanceTimersByTime(200);
            throttledFn();
            jest.advanceTimersByTime(100);

            expect(mockFn).toHaveBeenCalledTimes(2);
        });

        afterEach(() => {
            jest.clearAllTimers();
        });
    });

    describe('isInViewport - 视口检测', () => {
        beforeEach(() => {
            // 模拟DOM元素
            document.body.innerHTML = `
                <div id="element" style="width: 100px; height: 100px; position: absolute; top: 0; left: 0;"></div>
            `;
        });

        afterEach(() => {
            document.body.innerHTML = '';
        });

        test('应该检测元素在视口内', () => {
            const element = document.getElementById('element');
            element.getBoundingClientRect = jest.fn(() => ({
                top: 0,
                left: 0,
                bottom: 100,
                right: 100,
                width: 100,
                height: 100
            }));

            const result = Xingyu.Performance.isInViewport(element);
            expect(result).toBe(true);
        });

        test('应该检测元素不在视口内', () => {
            const element = document.getElementById('element');
            element.getBoundingClientRect = jest.fn(() => ({
                top: -200,
                left: 0,
                bottom: -100,
                right: 100,
                width: 100,
                height: 100
            }));

            const result = Xingyu.Performance.isInViewport(element);
            expect(result).toBe(false);
        });
    });

    describe('LazyLoader - 图片懒加载', () => {
        test('应该有init方法', () => {
            expect(Xingyu.Performance.LazyLoader).toHaveProperty('init');
            expect(typeof Xingyu.Performance.LazyLoader.init).toBe('function');
        });

        test('应该有destroy方法', () => {
            expect(Xingyu.Performance.LazyLoader).toHaveProperty('destroy');
            expect(typeof Xingyu.Performance.LazyLoader.destroy).toBe('function');
        });

        test('应该有manualLoad方法', () => {
            expect(Xingyu.Performance.LazyLoader).toHaveProperty('manualLoad');
            expect(typeof Xingyu.Performance.LazyLoader.manualLoad).toBe('function');
        });
    });

    describe('InputDebouncer - 输入防抖', () => {
        test('应该有attach方法', () => {
            expect(Xingyu.Performance.InputDebouncer).toHaveProperty('attach');
            expect(typeof Xingyu.Performance.InputDebouncer.attach).toBe('function');
        });

        test('应该有attachBatch方法', () => {
            expect(Xingyu.Performance.InputDebouncer).toHaveProperty('attachBatch');
            expect(typeof Xingyu.Performance.InputDebouncer.attachBatch).toBe('function');
        });
    });

    describe('VirtualList - 虚拟列表', () => {
        test('应该有create方法', () => {
            expect(Xingyu.Performance.VirtualList).toHaveProperty('create');
            expect(typeof Xingyu.Performance.VirtualList.create).toBe('function');
        });

        test('创建虚拟列表应该返回控制接口', () => {
            document.body.innerHTML = '<div id="container"></div>';

            const virtualList = Xingyu.Performance.VirtualList.create({
                container: '#container',
                items: [{ id: 1 }, { id: 2 }, { id: 3 }],
                itemHeight: 50,
                renderItem: (item) => `<div>${item.id}</div>`
            });

            expect(virtualList).toHaveProperty('updateItems');
            expect(virtualList).toHaveProperty('scrollToItem');
            expect(virtualList).toHaveProperty('destroy');

            document.body.innerHTML = '';
        });
    });

    describe('API冻结性', () => {
        test('核心API应该被冻结', () => {
            const performance = Xingyu.Performance;

            expect(() => {
                performance.newMethod = () => {};
            }).toThrow();
        });
    });
});
