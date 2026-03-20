/**
 * 星语 H5 - 配置模块
 * 加载和管理应用配置
 *
 * @version 1.0.0
 */

var Xingyu = Xingyu || {};

Xingyu.Config = (function () {
    'use strict';

    // ============================================
    // 配置常量
    // ============================================

    const CONFIG = {
        // 应用信息
        app: {
            name: '星语',
            version: '2.0.1',
            description: '专业命理测算工具平台',
            url: window.location.origin
        },

        // API配置
        api: {
            baseUrl: process.env.API_URL || 'http://localhost:8000',
            timeout: 10000,
            retryTimes: 3
        },

        // 存储配置
        storage: {
            prefix: 'xingyu:',
            // 历史记录最大条数
            maxHistory: 50,
            // 用户信息过期时间（天）
            userInfoExpiry: 30
        },

        // 性能配置
        performance: {
            // 图片懒加载
            lazyLoad: {
                enabled: true,
                rootMargin: '200px',
                threshold: 0.01
            },
            // 虚拟列表
            virtualList: {
                itemHeight: 50,
                buffer: 5
            },
            // 防抖延迟
            debounce: {
                input: 300,
                scroll: 100,
                resize: 200
            }
        },

        // 分享配置
        share: {
            // 默认分享标题
            title: '星语 - 专业命理测算工具平台',
            // 默认分享描述
            description: '12个命理工具，免费在线测算',
            // 默认分享图片
            image: '/assets/images/share-cover.png'
        },

        // 分析配置
        analytics: {
            // Google Analytics ID
            gaId: process.env.GA_ID || null,
            // 百度统计 ID
            baiduId: process.env.BAIDU_ANALYTICS_ID || null,
            // 是否启用分析
            enabled: process.env.NODE_ENV === 'production'
        },

        // 调试配置
        debug: {
            // 是否启用调试模式
            enabled: process.env.NODE_ENV === 'development',
            // 是否显示性能指标
            showMetrics: false,
            // 是否记录日志
            logging: true
        },

        // UI配置
        ui: {
            // 动画时长（毫秒）
            animationDuration: 300,
            // 消息提示时长（毫秒）
            toastDuration: 3000,
            // 加载超时（毫秒）
            loadingTimeout: 10000
        }
    };

    // ============================================
    // 环境检测
    // ============================================

    /**
     * 获取当前环境
     */
    function getEnvironment() {
        const hostname = window.location.hostname;

        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'development';
        }

        if (hostname.includes('test') || hostname.includes('staging')) {
            return 'staging';
        }

        return 'production';
    }

    /**
     * 是否为开发环境
     */
    function isDevelopment() {
        return getEnvironment() === 'development';
    }

    /**
     * 是否为生产环境
     */
    function isProduction() {
        return getEnvironment() === 'production';
    }

    // ============================================
    // 配置获取
    // ============================================

    /**
     * 获取配置值
     * @param {string} path - 配置路径（点分隔）
     * @param {*} defaultValue - 默认值
     * @returns {*} 配置值
     */
    function get(path, defaultValue = null) {
        const keys = path.split('.');
        let value = CONFIG;

        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                return defaultValue;
            }
        }

        return value;
    }

    /**
     * 获取所有配置
     * @returns {Object} 完整配置对象
     */
    function getAll() {
        return { ...CONFIG };
    }

    // ============================================
    // 动态配置
    // ============================================

    /**
     * 设置配置值（仅限运行时）
     * @param {string} path - 配置路径
     * @param {*} value - 配置值
     */
    function set(path, value) {
        const keys = path.split('.');
        let target = CONFIG;

        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!(key in target)) {
                target[key] = {};
            }
            target = target[key];
        }

        target[keys[keys.length - 1]] = value;
    }

    // ============================================
    // 初始化
    // ============================================

    /**
     * 初始化配置
     */
    function init() {
        // 根据环境调整配置
        const env = getEnvironment();

        if (env === 'production') {
            CONFIG.debug.enabled = false;
            CONFIG.analytics.enabled = true;
        }

        // 从localStorage读取用户配置
        const userConfig = loadUserConfig();
        if (userConfig) {
            Object.assign(CONFIG, userConfig);
        }

        console.log('✅ 配置已加载:', {
            environment: env,
            version: CONFIG.app.version,
            debug: CONFIG.debug.enabled
        });
    }

    /**
     * 加载用户配置
     */
    function loadUserConfig() {
        try {
            const saved = localStorage.getItem(CONFIG.storage.prefix + 'config');
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (error) {
            console.warn('加载用户配置失败:', error);
        }
        return null;
    }

    /**
     * 保存用户配置
     */
    function saveUserConfig(config) {
        try {
            localStorage.setItem(
                CONFIG.storage.prefix + 'config',
                JSON.stringify(config)
            );
            return true;
        } catch (error) {
            console.error('保存用户配置失败:', error);
            return false;
        }
    }

    // ============================================
    // 导出公共API
    // ============================================

    return Object.freeze({
        // 配置常量（只读）
        CONFIG: Object.freeze(CONFIG),

        // 环境检测
        getEnvironment,
        isDevelopment,
        isProduction,

        // 配置操作
        get,
        getAll,
        set,
        init,
        saveUserConfig
    });
})();

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
    Xingyu.Config.init();
});

console.log('✅ Xingyu.Config 配置模块已加载');
