/**
 * VirtualList 虚拟列表分支测试
 * 覆盖 create/updateItems/scrollToItem/destroy 的正常与边界分支
 */

require('../../h5/js/utils/performance.js');
var Xingyu = global.Xingyu;

describe('VirtualList - 分支覆盖', () => {
    let container;

    beforeEach(() => {
        document.body.innerHTML = '<div id="vl-container" style="height:400px;overflow:auto;"></div>';
        container = document.getElementById('vl-container');
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    function createList(overrides) {
        return Xingyu.Performance.VirtualList.create(Object.assign({
            container: '#vl-container',
            itemHeight: 40,
            totalCount: 100,
            render: (index) => `<div style="height:40px;">Item ${index}</div>`
        }, overrides || {}));
    }

    test('正常创建并渲染可见项', () => {
        const list = createList();
        expect(list).toBeDefined();
        expect(typeof list.updateItems).toBe('function');
        expect(typeof list.scrollToItem).toBe('function');
        expect(typeof list.destroy).toBe('function');
    });

    test('空数据列表仍能创建', () => {
        const list = createList({ totalCount: 0 });
        expect(list).toBeDefined();
        list.destroy();
    });

    test('未提供 render 回调时不抛错', () => {
        const list = createList({ render: null });
        expect(list).toBeDefined();
        list.destroy();
    });

    test('updateItems 更新数据后重新渲染', () => {
        const list = createList();
        expect(() => list.updateItems([1, 2, 3])).not.toThrow();
        list.destroy();
    });

    test('updateItems 传入空数组', () => {
        const list = createList();
        expect(() => list.updateItems([])).not.toThrow();
        list.destroy();
    });

    test('scrollToItem 滚动到指定索引', () => {
        const list = createList();
        expect(() => list.scrollToItem(50)).not.toThrow();
        list.destroy();
    });

    test('destroy 清理容器内容', () => {
        const list = createList();
        list.destroy();
        expect(container.childNodes.length).toBe(0);
    });

    test('自定义 itemHeight 与 buffer', () => {
        const list = createList({ itemHeight: 20, buffer: 2 });
        expect(list).toBeDefined();
        list.destroy();
    });
});
