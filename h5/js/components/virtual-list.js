/**
 * 星语H5 - 虚拟滚动列表组件
 *
 * 优化大数据列表性能，只渲染可见区域的项目
 * 适用于历史记录、数据列表等场景
 *
 * @module Xingyu.VirtualList
 * @version 1.0.0
 */

(function () {
    'use strict';

    // ==================== 配置 ====================

    const DEFAULT_CONFIG = {
        // 项目高度（像素）
        itemHeight: 50,
        // 缓冲区大小（渲染可见区域外的项目数）
        bufferSize: 5,
        // 容器高度（像素）
        containerHeight: 400,
        // 是否启用动态高度
        dynamicHeight: false
    };

    // ==================== 组件类 ====================

    /**
     * 创建虚拟列表
     * @param {Object} options - 配置选项
     * @returns {Object} 虚拟列表实例
     *
     * @example
     * const list = Xingyu.VirtualList.create({
     *     container: '#history-list',
     *     items: historyData,
     *     itemHeight: 80,
     *     renderItem: (item, index) => `
     *         <div class="history-item">
     *             <span>${item.type}</span>
     *             <span>${item.date}</span>
     *         </div>
     *     `
     * });
     */
    function create(options) {
        const config = { ...DEFAULT_CONFIG, ...options };

        // 验证必需参数
        if (!config.container) {
            throw new Error('VirtualList: container is required');
        }
        if (!config.renderItem) {
            throw new Error('VirtualList: renderItem is required');
        }
        if (!Array.isArray(config.items)) {
            throw new Error('VirtualList: items must be an array');
        }

        // 获取容器元素
        const container = typeof config.container === 'string'
            ? document.querySelector(config.container)
            : config.container;

        if (!container) {
            throw new Error(`VirtualList: container not found: ${config.container}`);
        }

        // 内部状态
        const state = {
            items: config.items,
            scrollTop: 0,
            containerHeight: config.containerHeight,
            itemHeight: config.itemHeight,
            visibleStart: 0,
            visibleEnd: 0
        };

        // 创建DOM结构
        const wrapper = document.createElement('div');
        wrapper.className = 'virtual-list-wrapper';
        wrapper.style.position = 'relative';
        wrapper.style.height = `${state.containerHeight}px`;
        wrapper.style.overflow = 'auto';

        const content = document.createElement('div');
        content.className = 'virtual-list-content';
        content.style.position = 'relative';
        content.style.minHeight = `${state.items.length * state.itemHeight}px`;

        const viewport = document.createElement('div');
        viewport.className = 'virtual-list-viewport';
        viewport.style.position = 'absolute';
        viewport.style.top = '0';
        viewport.style.left = '0';
        viewport.style.right = '0';

        wrapper.appendChild(content);
        wrapper.appendChild(viewport);
        container.innerHTML = '';
        container.appendChild(wrapper);

        // 实例方法
        const instance = {
            // 更新数据
            update(newItems) {
                state.items = newItems || [];
                this.render();
            },

            // 渲染可见项
            render() {
                const { items, scrollTop, containerHeight, itemHeight } = state;

                // 计算可见范围
                const visibleCount = Math.ceil(containerHeight / itemHeight);
                const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - config.bufferSize);
                const endIndex = Math.min(
                    items.length,
                    Math.ceil((scrollTop + containerHeight) / itemHeight) + config.bufferSize
                );

                state.visibleStart = startIndex;
                state.visibleEnd = endIndex;

                // 清空视口
                viewport.innerHTML = '';

                // 渲染可见项
                const fragment = document.createDocumentFragment();

                for (let i = startIndex; i < endIndex; i++) {
                    const item = items[i];
                    if (item === undefined) continue;

                    const itemEl = document.createElement('div');
                    itemEl.className = 'virtual-list-item';
                    itemEl.style.position = 'absolute';
                    itemEl.style.top = `${i * itemHeight}px`;
                    itemEl.style.left = '0';
                    itemEl.style.right = '0';
                    itemEl.style.height = `${itemHeight}px`;
                    itemEl.dataset.index = i;

                    // 使用安全方法设置HTML
                    const html = config.renderItem(item, i);
                    if (window.Xingyu && window.Xingyu.SecurityUtil) {
                        window.Xingyu.SecurityUtil.setInnerHTML(itemEl, html);
                    } else {
                        itemEl.innerHTML = html;
                    }

                    fragment.appendChild(itemEl);
                }

                viewport.appendChild(fragment);

                // 更新内容高度
                content.style.minHeight = `${items.length * itemHeight}px`;
            },

            // 滚动到指定项
            scrollToIndex(index, behavior = 'smooth') {
                const { itemHeight } = state;
                const scrollTop = index * itemHeight;
                wrapper.scrollTo({
                    top: scrollTop,
                    behavior: behavior
                });
            },

            // 获取可见项
            getVisibleItems() {
                const { items, visibleStart, visibleEnd } = state;
                return items.slice(visibleStart, visibleEnd);
            },

            // 销毁实例
            destroy() {
                wrapper.removeEventListener('scroll', handleScroll);
                if (container.contains(wrapper)) {
                    container.removeChild(wrapper);
                }
            }
        };

        // 滚动事件处理
        let scrollTimeout;
        function handleScroll() {
            state.scrollTop = wrapper.scrollTop;

            // 防抖渲染
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                instance.render();
            }, 16); // ~60fps
        }

        // 添加滚动监听
        wrapper.addEventListener('scroll', handleScroll, { passive: true });

        // 初始渲染
        instance.render();

        return instance;
    }

    /**
     * 创建动态高度虚拟列表
     * @param {Object} options - 配置选项
     * @returns {Object} 虚拟列表实例
     */
    function createDynamic(options) {
        const config = { ...DEFAULT_CONFIG, ...options, dynamicHeight: true };

        // 需要测量项目高度
        const measuredHeights = new Map();

        const measureItemHeight = (index, element) => {
            const height = element.offsetHeight;
            measuredHeights.set(index, height);
            return height;
        };

        const getItemHeight = (index) => {
            return measuredHeights.get(index) || config.itemHeight;
        };

        const getTotalHeight = () => {
            let total = 0;
            for (let i = 0; i < config.items.length; i++) {
                total += getItemHeight(i);
            }
            return total;
        };

        // 重写渲染逻辑
        const originalRenderItem = config.renderItem;
        config.renderItem = function (item, index) {
            const html = originalRenderItem(item, index);
            return html;
        };

        const instance = create(config);

        // 劫持render方法以测量高度
        const originalRender = instance.render.bind(instance);
        instance.render = function () {
            originalRender();

            // 测量新渲染的项目
            const items = instance.wrapper?.querySelectorAll('.virtual-list-item');
            if (items) {
                items.forEach(item => {
                    const index = parseInt(item.dataset.index);
                    if (!isNaN(index)) {
                        measureItemHeight(index, item);
                    }
                });
            }
        };

        return instance;
    }

    // ==================== 便捷方法 ====================

    /**
     * 为历史记录创建虚拟列表
     * @param {string} container - 容器选择器
     * @param {Array} history - 历史记录数据
     * @returns {Object} 虚拟列表实例
     */
    function createHistoryList(container, history) {
        return create({
            container,
            items: history,
            itemHeight: 80,
            containerHeight: 400,
            renderItem: (item, index) => {
                const typeIcons = {
                    'BAZI': '📜',
                    'TAROT': '🃏',
                    'MEIHUA': '🌸',
                    'ZIWEI': '🌟',
                    'STARDICE': '🎲',
                    'ASTRO': '🌌'
                };

                const icon = typeIcons[item.type] || '🔮';
                const typeNames = {
                    'BAZI': '生辰八字',
                    'TAROT': '塔罗占卜',
                    'MEIHUA': '梅花易数',
                    'ZIWEI': '紫微斗数',
                    'STARDICE': '星骰占卜',
                    'ASTRO': '西洋星盘'
                };

                return `
                    <div class="history-item" style="padding: 12px; border-bottom: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center;">
                        <div style="flex: 1;">
                            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                                <span style="font-size: 20px;">${icon}</span>
                                <span style="font-weight: 500; color: #333;">${typeNames[item.type] || item.type}</span>
                            </div>
                            <div style="font-size: 12px; color: #999;">${item.summary || '测算结果'}</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 12px; color: #666;">${item.date}</div>
                            <button onclick="Xingyu.History.loadHistory('${item.id}')" style="margin-top: 4px; padding: 4px 12px; font-size: 12px;">查看</button>
                        </div>
                    </div>
                `;
            }
        });
    }

    // ==================== 导出API ====================

    const VirtualList = Object.freeze({
        create,
        createDynamic,
        createHistoryList
    });

    // 导出到全局命名空间
    if (typeof window !== 'undefined') {
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.VirtualList = VirtualList;
    }

    // 导出给Node.js（用于测试）
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = VirtualList;
    }

})();
