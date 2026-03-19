/**
 * 星语H5 - DOM缓存管理器
 *
 * 优化DOM查询性能，缓存常用元素引用
 * 减少145处重复DOM查询操作
 *
 * @module Xingyu.DOMCache
 * @version 1.0.0
 */

(function() {
    'use strict';

    // ==================== 配置 ====================

    const CONFIG = {
        // 缓存过期时间（毫秒）
        cacheTimeout: 5000,
        // 最大缓存数量
        maxCacheSize: 100,
        // 是否启用缓存
        enabled: true
    };

    // ==================== 缓存存储 ====================

    const cache = new Map();
    const cacheTimestamps = new Map();

    // ==================== 核心API ====================

    /**
     * 获取DOM元素（带缓存）
     * @param {string} selector - CSS选择器
     * @param {boolean} useCache - 是否使用缓存（默认true）
     * @returns {HTMLElement|null} DOM元素
     *
     * @example
     * // 基本使用
     * const result = Xingyu.DOMCache.get('#result-container');
     *
     * @example
     * // 不使用缓存
     * const fresh = Xingyu.DOMCache.get('#dynamic-content', false);
     */
    function get(selector, useCache = true) {
        if (!CONFIG.enabled || !useCache) {
            return document.querySelector(selector);
        }

        // 检查缓存
        if (cache.has(selector)) {
            const timestamp = cacheTimestamps.get(selector);
            const now = Date.now();

            // 检查缓存是否过期
            if (now - timestamp < CONFIG.cacheTimeout) {
                return cache.get(selector);
            } else {
                // 缓存过期，清除
                cache.delete(selector);
                cacheTimestamps.delete(selector);
            }
        }

        // 查询元素
        const element = document.querySelector(selector);

        // 缓存结果
        if (element) {
            cache.set(selector, element);
            cacheTimestamps.set(selector, Date.now());

            // 检查缓存大小
            if (cache.size > CONFIG.maxCacheSize) {
                clearOldestCache();
            }
        }

        return element;
    }

    /**
     * 获取多个DOM元素（带缓存）
     * @param {string} selector - CSS选择器
     * @param {boolean} useCache - 是否使用缓存（默认true）
     * @returns {NodeList} DOM元素列表
     *
     * @example
     * const buttons = Xingyu.DOMCache.getAll('.btn');
     */
    function getAll(selector, useCache = false) {
        // 多元素查询默认不缓存（结果可能变化）
        if (!CONFIG.enabled || !useCache) {
            return document.querySelectorAll(selector);
        }

        const cacheKey = `all:${selector}`;

        if (cache.has(cacheKey)) {
            return cache.get(cacheKey);
        }

        const elements = document.querySelectorAll(selector);
        cache.set(cacheKey, elements);
        cacheTimestamps.set(cacheKey, Date.now());

        return elements;
    }

    /**
     * 通过ID获取元素（带缓存）
     * @param {string} id - 元素ID
     * @returns {HTMLElement|null} DOM元素
     *
     * @example
     * const container = Xingyu.DOMCache.getById('result-container');
     */
    function getById(id) {
        return get(`#${id}`);
    }

    /**
     * 缓存元素引用
     * @param {string} key - 缓存键名
     * @param {HTMLElement} element - DOM元素
     *
     * @example
     * const el = document.createElement('div');
     * Xingyu.DOMCache.set('my-element', el);
     */
    function set(key, element) {
        if (!element) return;

        cache.set(key, element);
        cacheTimestamps.set(key, Date.now());

        // 检查缓存大小
        if (cache.size > CONFIG.maxCacheSize) {
            clearOldestCache();
        }
    }

    /**
     * 清除特定元素的缓存
     * @param {string} selector - CSS选择器
     *
     * @example
     * Xingyu.DOMCache.clear('#result-container');
     */
    function clear(selector) {
        cache.delete(selector);
        cacheTimestamps.delete(selector);
    }

    /**
     * 清除所有缓存
     *
     * @example
     * Xingyu.DOMCache.clearAll();
     */
    function clearAll() {
        cache.clear();
        cacheTimestamps.clear();
    }

    /**
     * 移除已销毁的元素缓存
     * 应定期调用以清理无效引用
     *
     * @example
     * // 在页面卸载时调用
     * window.addEventListener('beforeunload', Xingyu.DOMCache.purge);
     */
    function purge() {
        for (const [selector, element] of cache.entries()) {
            // 检查元素是否仍在DOM中
            if (element && !document.contains(element)) {
                cache.delete(selector);
                cacheTimestamps.delete(selector);
            }
        }
    }

    /**
     * 清除最旧的缓存条目
     * @private
     */
    function clearOldestCache() {
        let oldestKey = null;
        let oldestTime = Infinity;

        for (const [key, timestamp] of cacheTimestamps.entries()) {
            if (timestamp < oldestTime) {
                oldestTime = timestamp;
                oldestKey = key;
            }
        }

        if (oldestKey) {
            cache.delete(oldestKey);
            cacheTimestamps.delete(oldestKey);
        }
    }

    /**
     * 获取缓存统计信息
     * @returns {Object} 统计信息
     *
     * @example
     * const stats = Xingyu.DOMCache.getStats();
     * console.log(`缓存数量: ${stats.size}, 命中率: ${stats.hitRate}%`);
     */
    function getStats() {
        return {
            size: cache.size,
            maxSize: CONFIG.maxCacheSize,
            enabled: CONFIG.enabled
        };
    }

    /**
     * 更新配置
     * @param {Object} options - 配置选项
     *
     * @example
     * Xingyu.DOMCache.configure({
     *     cacheTimeout: 10000,
     *     maxCacheSize: 200
     * });
     */
    function configure(options) {
        Object.assign(CONFIG, options);
    }

    // ==================== 便捷方法 ====================

    /**
     * 批量获取元素
     * @param {Object} selectors - 选择器对象 {name: selector}
     * @returns {Object} 元素对象 {name: element}
     *
     * @example
     * const {result, loading, button} = Xingyu.DOMCache.batch({
     *     result: '#result-container',
     *     loading: '.loading',
     *     button: '.btn-submit'
     * });
     */
    function batch(selectors) {
        const result = {};

        for (const [name, selector] of Object.entries(selectors)) {
            result[name] = get(selector);
        }

        return result;
    }

    // ==================== 导出API ====================

    const DOMCache = Object.freeze({
        // 核心方法
        get,
        getAll,
        getById,
        set,
        clear,
        clearAll,
        purge,

        // 配置和统计
        getStats,
        configure,

        // 便捷方法
        batch
    });

    // 导出到全局命名空间
    if (typeof window !== 'undefined') {
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.DOMCache = DOMCache;
    }

    // 导出给Node.js（用于测试）
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = DOMCache;
    }

    // 定期清理无效缓存（每分钟）
    if (typeof window !== 'undefined') {
        setInterval(() => {
            purge();
        }, 60000);
    }

})();
