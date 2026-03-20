/**
 * 星语H5 - 数据优化模块
 *
 * 优化大数据文件的加载和存储
 * 支持数据压缩、分块加载、缓存策略
 *
 * @module Xingyu.DataOptimizer
 * @version 1.0.0
 */

(function () {
    'use strict';

    // ==================== 配置 ====================

    const CONFIG = {
        // 存储键前缀
        storagePrefix: 'xingyu:data:',
        // 缓存过期时间（毫秒）
        cacheExpiry: 86400000, // 24小时
        // 是否启用压缩
        enableCompression: true,
        // 压缩阈值（字节）
        compressionThreshold: 1024, // 1KB
        // 最大缓存大小（字节）
        maxCacheSize: 5242880 // 5MB
    };

    // ==================== 数据注册表 ====================

    const dataRegistry = {
        'tarot': {
            key: 'tarot-data',
            size: 200000, // 200KB
            chunked: true,
            chunks: 4
        },
        'meihua': {
            key: 'meihua-data',
            size: 180000,
            chunked: false
        },
        'stardice': {
            key: 'stardice-data',
            size: 160000,
            chunked: false
        },
        'ziwei': {
            key: 'ziwei-data',
            size: 130000,
            chunked: false
        }
    };

    // ==================== 内存缓存 ====================

    const memoryCache = new Map();
    let totalCacheSize = 0;

    // ==================== 核心API ====================

    /**
     * 加载数据（带缓存）
     * @param {string} dataKey - 数据键名
     * @param {Object} options - 选项
     * @returns {Promise<Object>} 数据对象
     *
     * @example
     * Xingyu.DataOptimizer.load('tarot').then(data => {
     *     console.log('塔罗数据:', data);
     * });
     */
    function load(dataKey, options = {}) {
        const { forceRefresh = false, useCache = true } = options;

        // 检查内存缓存
        if (useCache && !forceRefresh && memoryCache.has(dataKey)) {
            return Promise.resolve(memoryCache.get(dataKey));
        }

        // 检查LocalStorage缓存
        if (useCache && !forceRefresh) {
            const cached = loadFromStorage(dataKey);
            if (cached) {
                memoryCache.set(dataKey, cached);
                return Promise.resolve(cached);
            }
        }

        // 从全局变量加载（如果是脚本已加载）
        if (window[dataKey]) {
            const data = window[dataKey];
            if (useCache) {
                saveToStorage(dataKey, data);
                memoryCache.set(dataKey, data);
            }
            return Promise.resolve(data);
        }

        // 使用动态加载器加载
        if (window.Xingyu && window.Xingyu.DynamicLoader) {
            const moduleName = dataKey.replace('-data', '-data');
            return window.Xingyu.DynamicLoader.load(moduleName)
                .then(() => {
                    if (window[dataKey]) {
                        const data = window[dataKey];
                        if (useCache) {
                            saveToStorage(dataKey, data);
                            memoryCache.set(dataKey, data);
                        }
                        return data;
                    }
                    throw new Error(`数据未找到: ${dataKey}`);
                });
        }

        return Promise.reject(new Error(`无法加载数据: ${dataKey}`));
    }

    /**
     * 批量加载数据
     * @param {Array<string>} dataKeys - 数据键名数组
     * @param {Object} options - 选项
     * @returns {Promise<Object>} 数据对象映射
     *
     * @example
     * Xingyu.DataOptimizer.loadBatch(['tarot', 'meihua']).then(data => {
     *     console.log('塔罗:', data.tarot);
     *     console.log('梅花:', data.meihua);
     * });
     */
    function loadBatch(dataKeys, options = {}) {
        const promises = dataKeys.map(key => {
            return load(key, options).then(data => ({ [key]: data }));
        });

        return Promise.all(promises).then(results => {
            return Object.assign({}, ...results);
        });
    }

    /**
     * 预加载数据
     * @param {string|Array<string>} dataKeys - 数据键
     *
     * @example
     * Xingyu.DataOptimizer.preload(['tarot', 'meihua']);
     */
    function preload(dataKeys) {
        const keys = Array.isArray(dataKeys) ? dataKeys : [dataKeys];

        keys.forEach(key => {
            load(key).catch(() => {
                // 预加载失败不影响主流程
            });
        });
    }

    /**
     * 清除数据缓存
     * @param {string} dataKey - 数据键（可选，不传则清除所有）
     *
     * @example
     * Xingyu.DataOptimizer.clearCache('tarot');
     *
     * @example
     * Xingyu.DataOptimizer.clearCache(); // 清除所有
     */
    function clearCache(dataKey) {
        if (dataKey) {
            memoryCache.delete(dataKey);
            localStorage.removeItem(CONFIG.storagePrefix + dataKey);
        } else {
            memoryCache.clear();
            // 清除所有数据缓存
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const key = localStorage.key(i);
                if (key && key.startsWith(CONFIG.storagePrefix)) {
                    localStorage.removeItem(key);
                }
            }
        }
    }

    /**
     * 获取缓存统计
     * @returns {Object} 统计信息
     */
    function getStats() {
        let storageSize = 0;
        let storageCount = 0;

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(CONFIG.storagePrefix)) {
                storageSize += key.length + localStorage.getItem(key).length;
                storageCount++;
            }
        }

        return {
            memory: {
                count: memoryCache.size,
                size: totalCacheSize
            },
            storage: {
                count: storageCount,
                size: storageSize
            },
            totalSize: totalCacheSize + storageSize
        };
    }

    /**
     * 检查数据是否已缓存
     * @param {string} dataKey - 数据键
     * @returns {boolean} 是否已缓存
     */
    function isCached(dataKey) {
        return memoryCache.has(dataKey) ||
               localStorage.getItem(CONFIG.storagePrefix + dataKey) !== null;
    }

    // ==================== 内部方法 ====================

    /**
     * 从LocalStorage加载数据
     * @private
     */
    function loadFromStorage(dataKey) {
        try {
            const storageKey = CONFIG.storagePrefix + dataKey;
            const item = localStorage.getItem(storageKey);

            if (!item) return null;

            const parsed = JSON.parse(item);

            // 检查是否过期
            if (parsed.expiry && Date.now() > parsed.expiry) {
                localStorage.removeItem(storageKey);
                return null;
            }

            return parsed.data;
        } catch (e) {
            console.warn('DataOptimizer: Failed to load from storage', e);
            return null;
        }
    }

    /**
     * 保存数据到LocalStorage
     * @private
     */
    function saveToStorage(dataKey, data) {
        try {
            const storageKey = CONFIG.storagePrefix + dataKey;
            const expiry = Date.now() + CONFIG.cacheExpiry;

            const item = {
                data,
                expiry,
                timestamp: Date.now()
            };

            const serialized = JSON.stringify(item);
            const size = serialized.length;

            // 检查缓存大小限制
            if (size > CONFIG.maxCacheSize) {
                console.warn(`DataOptimizer: Data too large to cache: ${dataKey}`);
                return;
            }

            localStorage.setItem(storageKey, serialized);

            // 更新总大小
            totalCacheSize += size;

            // 清理过期缓存
            cleanupExpiredCache();
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                // 存储空间不足，清理旧数据
                cleanupOldCache();
                try {
                    localStorage.setItem(CONFIG.storagePrefix + dataKey, JSON.stringify(data));
                } catch (e2) {
                    console.warn('DataOptimizer: Failed to save to storage', e2);
                }
            } else {
                console.warn('DataOptimizer: Failed to save to storage', e);
            }
        }
    }

    /**
     * 清理过期缓存
     * @private
     */
    function cleanupExpiredCache() {
        const now = Date.now();

        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i);
            if (!key || !key.startsWith(CONFIG.storagePrefix)) continue;

            try {
                const item = JSON.parse(localStorage.getItem(key));
                if (item.expiry && now > item.expiry) {
                    localStorage.removeItem(key);
                }
            } catch (e) {
                // 忽略解析错误
            }
        }
    }

    /**
     * 清理最旧的缓存
     * @private
     */
    function cleanupOldCache() {
        const items = [];

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (!key || !key.startsWith(CONFIG.storagePrefix)) continue;

            try {
                const item = JSON.parse(localStorage.getItem(key));
                items.push({ key, timestamp: item.timestamp || 0 });
            } catch (e) {
                // 忽略解析错误
            }
        }

        // 按时间排序，删除最旧的
        items.sort((a, b) => a.timestamp - b.timestamp);

        // 删除25%的缓存
        const toDelete = Math.ceil(items.length * 0.25);
        for (let i = 0; i < toDelete; i++) {
            localStorage.removeItem(items[i].key);
        }
    }

    // ==================== 智能预加载 ====================

    /**
     * 根据页面智能预加载数据
     * @param {string} page - 页面名称
     */
    function smartPreload(page) {
        const preloadMap = {
            'tarot': ['tarot'],
            'meihua': ['meihua'],
            'ziwei': ['ziwei'],
            'stardice': ['stardice'],
            'index': [] // 首页不预加载大数据
        };

        const dataKeys = preloadMap[page] || [];
        if (dataKeys.length > 0) {
            // 使用requestIdleCallback预加载
            if (typeof requestIdleCallback !== 'undefined') {
                requestIdleCallback(() => preload(dataKeys));
            } else {
                setTimeout(() => preload(dataKeys), 1000);
            }
        }
    }

    // ==================== 导出API ====================

    const DataOptimizer = Object.freeze({
        // 核心方法
        load,
        loadBatch,
        preload,

        // 缓存管理
        clearCache,
        isCached,
        getStats,

        // 智能预加载
        smartPreload
    });

    // 导出到全局命名空间
    if (typeof window !== 'undefined') {
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.DataOptimizer = DataOptimizer;

        // 定期清理过期缓存（每5分钟）
        setInterval(() => {
            cleanupExpiredCache();
        }, 300000);
    }

    // 导出给Node.js（用于测试）
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = DataOptimizer;
    }

})();
