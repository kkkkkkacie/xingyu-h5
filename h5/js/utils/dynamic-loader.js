/**
 * 星语H5 - 动态模块加载器
 *
 * 实现代码分割和懒加载，减少首屏加载时间
 * 按需加载工具模块，提升初始加载性能
 *
 * @module Xingyu.DynamicLoader
 * @version 1.0.0
 */

(function () {
    'use strict';

    // ==================== 配置 ====================

    const CONFIG = {
        // 基础路径
        basePath: 'js/',
        // 加载超时时间（毫秒）
        timeout: 10000,
        // 是否启用缓存
        enableCache: true,
        // 缓存过期时间（毫秒）
        cacheExpiry: 3600000, // 1小时
        // 重试次数
        maxRetries: 2
    };

    // ==================== 模块注册表 ====================

    const moduleRegistry = {
        // 数据文件
        'tarot-data': {
            url: 'data/tarot-data.js',
            size: 200, // KB
            priority: 'low'
        },
        'tarot-minor-arcana': {
            url: 'data/tarot-minor-arcana.js',
            size: 250,
            priority: 'low'
        },
        'meihua-data': {
            url: 'data/meihua-data.js',
            size: 180,
            priority: 'low'
        },
        'stardice-data': {
            url: 'data/stardice-data.js',
            size: 160,
            priority: 'low'
        },
        'peach-data': {
            url: 'data/peach-data.js',
            size: 150,
            priority: 'low'
        },
        'prayer-data': {
            url: 'data/prayer-data.js',
            size: 120,
            priority: 'low'
        },
        'coin-data': {
            url: 'data/coin-data.js',
            size: 50,
            priority: 'low'
        },
        'astro-chart-data': {
            url: 'data/astro-chart-data.js',
            size: 140,
            priority: 'low'
        },
        'calendar-data': {
            url: 'data/calendar-data.js',
            size: 100,
            priority: 'low'
        },
        'draw-data': {
            url: 'data/draw-data.js',
            size: 80,
            priority: 'low'
        },
        'ziwei-data': {
            url: 'data/ziwei-data.js',
            size: 130,
            priority: 'low'
        },

        // 工具模块
        'bazi-module': {
            url: 'modules/bazi-module.js',
            size: 100,
            priority: 'high'
        },
        'tarot-module': {
            url: 'modules/tarot-module.js',
            size: 95,
            priority: 'high'
        },
        'meihua-module': {
            url: 'modules/meihua-module.js',
            size: 85,
            priority: 'high'
        },
        'ziwei-module': {
            url: 'pages/ziwei.js',
            size: 90,
            priority: 'high'
        },
        'tarot-page': {
            url: 'pages/tarot.js',
            size: 88,
            priority: 'high'
        },
        'meihua-page': {
            url: 'pages/meihua.js',
            size: 75,
            priority: 'high'
        },
        'stardice-module': {
            url: 'modules/stardice-module.js',
            size: 80,
            priority: 'high'
        },
        'astro-chart-module': {
            url: 'modules/astro-chart-module.js',
            size: 85,
            priority: 'medium'
        },
        'astro-chart-calc': {
            url: 'modules/astro-chart-calc.js',
            size: 90,
            priority: 'medium'
        },
        'fortune-module': {
            url: 'modules/fortune-module.js',
            size: 78,
            priority: 'medium'
        },
        'share-module': {
            url: 'modules/share-module.js',
            size: 120,
            priority: 'low'
        },
        'share-integration': {
            url: 'utils/share-integration.js',
            size: 60,
            priority: 'low'
        },
        'analytics': {
            url: 'utils/analytics.js',
            size: 55,
            priority: 'low'
        }
    };

    // ==================== 加载状态 ====================

    const loadedModules = new Map();
    const loadingModules = new Map();
    const loadErrors = new Map();

    // ==================== 核心API ====================

    /**
     * 加载模块
     * @param {string|Array} moduleName - 模块名或模块名数组
     * @param {Object} options - 加载选项
     * @returns {Promise} 加载Promise
     *
     * @example
     * // 加载单个模块
     * Xingyu.DynamicLoader.load('tarot-data').then(() => {
     *     console.log('塔罗数据加载完成');
     * });
     *
     * @example
     * // 加载多个模块
     * Xingyu.DynamicLoader.load(['tarot-data', 'tarot-module']).then(() => {
     *     console.log('所有模块加载完成');
     * });
     *
     * @example
     * // 带选项
     * Xingyu.DynamicLoader.load('tarot-data', { timeout: 5000 });
     */
    function load(moduleName, options = {}) {
        const opts = { ...CONFIG, ...options };

        // 支持批量加载
        if (Array.isArray(moduleName)) {
            return Promise.all(
                moduleName.map(name => load(name, opts))
            );
        }

        // 检查是否已加载
        if (loadedModules.has(moduleName)) {
            return Promise.resolve(loadedModules.get(moduleName));
        }

        // 检查是否正在加载
        if (loadingModules.has(moduleName)) {
            return loadingModules.get(moduleName);
        }

        // 获取模块信息
        const moduleInfo = moduleRegistry[moduleName];
        if (!moduleInfo) {
            return Promise.reject(new Error(`模块未注册: ${moduleName}`));
        }

        // 创建加载Promise
        const loadPromise = loadScript(moduleName, moduleInfo, opts)
            .then(module => {
                loadedModules.set(moduleName, module);
                loadingModules.delete(moduleName);
                loadErrors.delete(moduleName);
                return module;
            })
            .catch(error => {
                loadingModules.delete(moduleName);
                loadErrors.set(moduleName, error);
                throw error;
            });

        loadingModules.set(moduleName, loadPromise);
        return loadPromise;
    }

    /**
     * 预加载模块（低优先级）
     * @param {string|Array} moduleName - 模块名
     *
     * @example
     * // 在空闲时预加载
     * requestIdleCallback(() => {
     *     Xingyu.DynamicLoader.preload(['tarot-data', 'meihua-data']);
     * });
     */
    function preload(moduleName) {
        // 使用requestIdleCallback在空闲时加载
        if (typeof requestIdleCallback !== 'undefined') {
            requestIdleCallback(() => {
                load(moduleName).catch(() => {
                    // 预加载失败不影响主流程
                });
            });
        } else {
            // 降级方案
            setTimeout(() => {
                load(moduleName).catch(() => {});
            }, 1000);
        }
    }

    /**
     * 按优先级批量预加载
     * @param {string} priority - 优先级 ('high' | 'medium' | 'low')
     *
     * @example
     * // 预加载所有高优先级模块
     * Xingyu.DynamicLoader.preloadByPriority('high');
     */
    function preloadByPriority(priority) {
        const modules = Object.entries(moduleRegistry)
            .filter(([_, info]) => info.priority === priority)
            .map(([name]) => name);

        modules.forEach(name => preload(name));
    }

    /**
     * 检查模块是否已加载
     * @param {string} moduleName - 模块名
     * @returns {boolean} 是否已加载
     */
    function isLoaded(moduleName) {
        return loadedModules.has(moduleName);
    }

    /**
     * 检查模块是否正在加载
     * @param {string} moduleName - 模块名
     * @returns {boolean} 是否正在加载
     */
    function isLoading(moduleName) {
        return loadingModules.has(moduleName);
    }

    /**
     * 取消模块加载
     * @param {string} moduleName - 模块名
     */
    function cancel(moduleName) {
        const loadPromise = loadingModules.get(moduleName);
        if (loadPromise && loadPromise.cancel) {
            loadPromise.cancel();
        }
        loadingModules.delete(moduleName);
    }

    /**
     * 卸载模块
     * @param {string} moduleName - 模块名
     */
    function unload(moduleName) {
        loadedModules.delete(moduleName);
        loadingModules.delete(moduleName);
        loadErrors.delete(moduleName);
    }

    /**
     * 获取加载统计
     * @returns {Object} 统计信息
     */
    function getStats() {
        const totalSize = Object.values(moduleRegistry)
            .reduce((sum, info) => sum + info.size, 0);

        const loadedSize = Array.from(loadedModules.keys())
            .map(name => moduleRegistry[name]?.size || 0)
            .reduce((sum, size) => sum + size, 0);

        return {
            registered: Object.keys(moduleRegistry).length,
            loaded: loadedModules.size,
            loading: loadingModules.size,
            errors: loadErrors.size,
            totalSize, // KB
            loadedSize, // KB
            savings: totalSize - loadedSize, // KB
            savingsPercent: ((totalSize - loadedSize) / totalSize * 100).toFixed(1)
        };
    }

    /**
     * 注册模块
     * @param {string} name - 模块名
     * @param {Object} info - 模块信息
     */
    function register(name, info) {
        moduleRegistry[name] = {
            url: info.url,
            size: info.size || 0,
            priority: info.priority || 'medium'
        };
    }

    // ==================== 内部方法 ====================

    /**
     * 加载脚本文件
     * @private
     */
    function loadScript(moduleName, moduleInfo, options) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            const url = options.basePath + moduleInfo.url;

            // 设置超时
            const timeout = setTimeout(() => {
                reject(new Error(`加载超时: ${moduleName}`));
                script.remove();
            }, options.timeout);

            // 加载成功
            script.onload = () => {
                clearTimeout(timeout);
                resolve({ name: moduleName, url });
            };

            // 加载失败
            script.onerror = () => {
                clearTimeout(timeout);
                reject(new Error(`加载失败: ${moduleName}`));
                script.remove();
            };

            // 设置属性
            script.async = true;
            script.src = url;

            // 添加到页面
            document.head.appendChild(script);
        });
    }

    // ==================== 智能预加载 ====================

    /**
     * 根据用户行为智能预加载
     * @param {string} toolName - 工具名称
     */
    function smartPreload(toolName) {
        // 根据工具预加载相关模块
        const preloadMap = {
            'tarot': ['tarot-data', 'tarot-minor-arcana'],
            'meihua': ['meihua-data'],
            'ziwei': ['ziwei-data'],
            'stardice': ['stardice-data'],
            'bazi': [],
            'astro': ['astro-chart-data', 'astro-chart-calc'],
            'fortune': ['peach-data', 'prayer-data'],
            'coin': ['coin-data'],
            'draw': ['draw-data'],
            'calendar': ['calendar-data']
        };

        const modules = preloadMap[toolName] || [];
        modules.forEach(name => preload(name));
    }

    // ==================== 导出API ====================

    const DynamicLoader = Object.freeze({
        // 核心方法
        load,
        preload,
        preloadByPriority,

        // 状态检查
        isLoaded,
        isLoading,

        // 控制方法
        cancel,
        unload,

        // 注册和统计
        register,
        getStats,

        // 智能预加载
        smartPreload
    });

    // 导出到全局命名空间
    if (typeof window !== 'undefined') {
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.DynamicLoader = DynamicLoader;

        // 监听工具链接hover，预加载相关模块
        document.addEventListener('DOMContentLoaded', () => {
            const toolLinks = document.querySelectorAll('[data-tool]');
            toolLinks.forEach(link => {
                link.addEventListener('mouseenter', () => {
                    const toolName = link.getAttribute('data-tool');
                    if (toolName) {
                        smartPreload(toolName);
                    }
                }, { once: true });
            });
        });
    }

    // 导出给Node.js（用于测试）
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = DynamicLoader;
    }

})();
