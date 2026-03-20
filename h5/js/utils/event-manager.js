/**
 * 星语H5 - 事件监听器管理器
 *
 * 统一管理所有事件监听器，防止内存泄漏
 * 解决61处事件监听器无管理的问题
 *
 * @module Xingyu.EventManager
 * @version 1.0.0
 */

(function () {
    'use strict';

    // ==================== 配置 ====================

    const CONFIG = {
        // 是否启用自动清理
        autoCleanup: true,
        // 页面卸载时自动清理
        cleanupOnUnload: true
    };

    // ==================== 监听器存储 ====================

    const listeners = [];
    let listenerId = 0;

    // ==================== 核心API ====================

    /**
     * 添加事件监听器（自动管理）
     * @param {HTMLElement|Window|Document} element - 目标元素
     * @param {string} event - 事件名称
     * @param {Function} handler - 处理函数
     * @param {Object|boolean} options - 选项或useCapture
     * @returns {Function} 移除监听器的函数
     *
     * @example
     * // 基本使用
     * const remove = Xingyu.EventManager.on(button, 'click', handleClick);
     *
     * @example
     * // 稍后移除
     * remove();
     *
     * @example
     * // 使用选项
     * Xingyu.EventManager.on(window, 'scroll', handleScroll, { passive: true });
     */
    function on(element, event, handler, options = false) {
        if (!element || !event || typeof handler !== 'function') {
            console.warn('EventManager.on: Invalid arguments');
            return () => {};
        }

        // 添加监听器
        element.addEventListener(event, handler, options);

        // 保存监听器信息
        const id = ++listenerId;
        const listenerInfo = {
            id,
            element,
            event,
            handler,
            options,
            added: Date.now()
        };

        listeners.push(listenerInfo);

        // 返回移除函数
        return function remove() {
            element.removeEventListener(event, handler, options);
            const index = listeners.findIndex(l => l.id === id);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        };
    }

    /**
     * 添加一次性事件监听器
     * @param {HTMLElement|Window|Document} element - 目标元素
     * @param {string} event - 事件名称
     * @param {Function} handler - 处理函数
     * @param {Object|boolean} options - 选项或useCapture
     * @returns {Function} 移除监听器的函数
     *
     * @example
     * Xingyu.EventManager.once(button, 'click', function() {
     *     console.log('只执行一次');
     * });
     */
    function once(element, event, handler, options = false) {
        let remove;

        const onceHandler = function (...args) {
            handler.apply(this, args);
            if (remove) remove();
        };

        remove = on(element, event, onceHandler, options);
        return remove;
    }

    /**
     * 委托事件监听
     * @param {HTMLElement} element - 父元素
     * @param {string} event - 事件名称
     * @param {string} selector - 子元素选择器
     * @param {Function} handler - 处理函数
     * @returns {Function} 移除监听器的函数
     *
     * @example
     * // 委托处理列表项点击
     * Xingyu.EventManager.delegate(list, 'click', '.item', function(e, target) {
     *     console.log('点击了:', target);
     * });
     */
    function delegate(element, event, selector, handler) {
        const delegateHandler = function (e) {
            const target = e.target.closest(selector);
            if (target && element.contains(target)) {
                handler.call(target, e, target);
            }
        };

        return on(element, event, delegateHandler, false);
    }

    /**
     * 移除事件监听器
     * @param {HTMLElement|Window|Document} element - 目标元素
     * @param {string} event - 事件名称
     * @param {Function} handler - 处理函数
     *
     * @example
     * Xingyu.EventManager.off(button, 'click', handleClick);
     */
    function off(element, event, handler) {
        if (!element || !event || !handler) return;

        element.removeEventListener(event, handler);

        // 从存储中移除
        const index = listeners.findIndex(
            l => l.element === element && l.event === event && l.handler === handler
        );
        if (index > -1) {
            listeners.splice(index, 1);
        }
    }

    /**
     * 移除元素的所有监听器
     * @param {HTMLElement} element - 目标元素
     *
     * @example
     * Xingyu.EventManager.offAll(button);
     */
    function offAll(element) {
        if (!element) return;

        const toRemove = listeners.filter(l => l.element === element);

        toRemove.forEach(({ element, event, handler, options }) => {
            element.removeEventListener(event, handler, options);
        });

        // 从存储中移除
        for (let i = listeners.length - 1; i >= 0; i--) {
            if (listeners[i].element === element) {
                listeners.splice(i, 1);
            }
        }
    }

    /**
     * 清理所有监听器
     *
     * @example
     * Xingyu.EventManager.cleanup();
     */
    function cleanup() {
        listeners.forEach(({ element, event, handler, options }) => {
            try {
                element.removeEventListener(event, handler, options);
            } catch (e) {
                // 元素可能已被销毁
            }
        });

        listeners.length = 0;
    }

    /**
     * 清理已销毁元素的监听器
     *
     * @example
     * Xingyu.EventManager.purge();
     */
    function purge() {
        for (let i = listeners.length - 1; i >= 0; i--) {
            const { element } = listeners[i];

            // 检查元素是否仍在DOM中
            if (element && typeof element.isConnected === 'boolean' && !element.isConnected) {
                listeners.splice(i, 1);
            }
        }
    }

    /**
     * 获取监听器统计信息
     * @returns {Object} 统计信息
     *
    * @example
     * const stats = Xingyu.EventManager.getStats();
     * console.log(`活跃监听器: ${stats.total}`);
     */
    function getStats() {
        const byEvent = {};
        const byElement = new Set();

        listeners.forEach(({ event, element }) => {
            byEvent[event] = (byEvent[event] || 0) + 1;
            byElement.add(element);
        });

        return {
            total: listeners.length,
            uniqueElements: byElement.size,
            byEvent,
            listeners: listeners.map(l => ({
                event: l.event,
                element: l.element.tagName || l.event.toString(),
                added: new Date(l.added).toISOString()
            }))
        };
    }

    /**
     * 暂停所有监听器
     * @param {string} event - 可选，指定事件类型
     *
     * @example
     * // 暂停所有监听器
     * Xingyu.EventManager.pause();
     *
     * @example
     * // 暂停所有scroll监听器
     * Xingyu.EventManager.pause('scroll');
     */
    function pause(event) {
        listeners.forEach(listener => {
            if (event && listener.event !== event) return;

            listener.paused = true;
            listener.element.removeEventListener(listener.event, listener.handler, listener.options);
        });
    }

    /**
     * 恢复所有监听器
     * @param {string} event - 可选，指定事件类型
     *
     * @example
     * Xingyu.EventManager.resume();
     */
    function resume(event) {
        listeners.forEach(listener => {
            if (!listener.paused) return;
            if (event && listener.event !== event) return;

            listener.element.addEventListener(listener.event, listener.handler, listener.options);
            listener.paused = false;
        });
    }

    // ==================== 便捷方法 ====================

    /**
     * 批量添加事件监听器
     * @param {Array} bindings - 绑定数组
     * @returns {Function} 移除所有监听器的函数
     *
     * @example
     * const remove = Xingyu.EventManager.batch([
     *     [button1, 'click', handler1],
     *     [button2, 'click', handler2],
     *     [window, 'scroll', handler3, { passive: true }]
     * ]);
     *
     * // 稍后移除所有
     * remove();
     */
    function batch(bindings) {
        const removers = [];

        bindings.forEach(([element, event, handler, options]) => {
            const remove = on(element, event, handler, options);
            removers.push(remove);
        });

        return function removeAll() {
            removers.forEach(remove => remove());
        };
    }

    // ==================== 导出API ====================

    const EventManager = Object.freeze({
        // 核心方法
        on,
        once,
        delegate,
        off,
        offAll,
        cleanup,
        purge,

        // 控制方法
        pause,
        resume,

        // 统计
        getStats,

        // 便捷方法
        batch
    });

    // 导出到全局命名空间
    if (typeof window !== 'undefined') {
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.EventManager = EventManager;

        // 页面卸载时自动清理
        if (CONFIG.cleanupOnUnload) {
            window.addEventListener('beforeunload', cleanup);
        }

        // 定期清理无效监听器（每分钟）
        if (CONFIG.autoCleanup) {
            setInterval(() => {
                purge();
            }, 60000);
        }
    }

    // 导出给Node.js（用于测试）
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = EventManager;
    }

})();
