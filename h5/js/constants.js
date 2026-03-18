/**
 * 星语App - 全局常量配置
 * 版本: 1.0.0
 * 统一管理所有魔法数字和配置项
 */

(function(window) {
    'use strict';

    // ========== 应用配置 ==========

    const APP_CONFIG = {
        NAME: '星语',
        VERSION: '2.0.0',
        DESCRIPTION: '专业命理测算工具平台',
        HOMEPAGE: 'https://xingyu.app',
        API_BASE: 'https://api.xingyu.app'
    };

    // ========== 动画配置 ==========

    const ANIMATION_CONFIG = {
        // 加载动画延迟
        LOADING_SHOW_DELAY: 10,           // ms - Toast显示延迟
        LOADING_AUTO_HIDE_DURATION: 300,  // ms - 动画完成后移除延迟

        // 页面过渡动画
        PAGE_TRANSITION_DURATION: 300,     // ms - 页面切换时间
        FADE_IN_DURATION: 400,            // ms - 淡入时间
        SLIDE_UP_DURATION: 600,           // ms - 滑入时间

        // 骨架屏动画
        SKELETON_LOADING_DURATION: 1500,   // ms - 骨架屏显示时间
        SKELETON_PULSE_DURATION: 1.5,      // s - 脉冲动画周期

        // Toast动画
        TOAST_DURATION_SHORT: 2000,        // ms - 短提示
        TOAST_DURATION_NORMAL: 3000,       // ms - 普通提示
        TOAST_DURATION_LONG: 5000,         // ms - 长提示

        // 滚动动画
        SCROLL_BEHAVIOR: 'smooth',
        SCROLL_DURATION: 500,             // ms - 滚动时间
    };

    // ========== UI配置 ==========

    const UI_CONFIG = {
        // Toast配置
        TOAST_MAX_COUNT: 3,                // 同时显示的最大Toast数量
        TOAST_Z_INDEX: 10000,             // Toast层级

        // Loading配置
        LOADING_Z_INDEX: 9999,            // Loading层级
        LOADING_BACKDROP: true,           // 是否显示背景遮罩

        // 模态框配置
        MODAL_Z_INDEX: 9000,
        MODAL_BACKDROP_CLOSE: true,       // 点击背景关闭

        // 骨架屏配置
        SKELETON_COUNT: 3,                // 骨架屏重复次数

        // 防抖/节流配置
        DEBOUNCE_DELAY: 300,              // ms - 防抖延迟
        THROTTLE_DELAY: 200,              // ms - 节流延迟
    };

    // ========== 数据配置 ==========

    const DATA_CONFIG = {
        // LocalStorage配置
        STORAGE_PREFIX: 'xingyu:',
        STORAGE_MAX_AGE: 30 * 24 * 60 * 60 * 1000,  // 30天
        STORAGE_MAX_SIZE: 5 * 1024 * 1024,          // 5MB

        // 历史记录配置
        HISTORY_MAX_COUNT: 20,              // 最大历史记录数
        HISTORY_EXPIRE_DAYS: 30,            // 历史记录过期天数

        // 缓存配置
        CACHE_VERSION: 'v1',
        CACHE_EXPIRE_TIME: 24 * 60 * 60 * 1000,  // 24小时
    };

    // ========== 业务配置 ==========

    const BUSINESS_CONFIG = {
        // 八字配置
        BAZI: {
            MIN_YEAR: 1900,
            MAX_YEAR: 2100,
            HOUR_RANGE: [0, 11],           // 时辰范围
            GAN_COUNT: 10,                // 天干数量
            ZHI_COUNT: 12,                // 地支数量
        },

        // 星座配置
        ZODIAC: {
            SIGNS: 12,                    // 星座数量
            DATES_PER_SIGN: 30,           // 每个星座天数（近似）
            ELEMENTS: 4,                  // 四元素数量
            MODES: 3,                     // 三种模式（基本/固定/变动）
        },

        // 塔罗配置
        TAROT: {
            MAJOR_ARCANA: 22,            // 大阿尔卡纳数量
            MINOR_ARCANA: 56,            // 小阿尔卡纳数量
            SPREAD_CARDS_MIN: 1,         // 最小抽牌数
            SPREAD_CARDS_MAX: 10,        // 最大抽牌数
        },

        // 梅花易数配置
        MEIHUA: {
            GUA_COUNT: 64,               // 六十四卦数量
            YAO_COUNT: 6,                // 爻数量
            ELEMENTS: 4,                 // 四象数量
        },

        // 星盘配置
        ASTRO: {
            PLANETS: 10,                 // 主要行星数量
            HOUSES: 12,                  // 宫位数量
            ASPECTS: 6,                  // 主要相位数量
            ORB: {
                CONJUNCTION: 10,         // 合相容差度数
                OPPOSITION: 10,          // 对分相容差度数
                TRINE: 8,                // 三分相容差度数
                SQUARE: 8,               // 四分相容差度数
                SEXTILE: 6,              // 六分相容差度数
            }
        },

        // 星骰配置
        STARDICE: {
            DICE_COUNT: 3,               // 骰子数量
            FACES_PER_DIE: 12,          // 每个骰子面数
            TOTAL_COMBINATIONS: 1728,    // 12×12×12组合数
        },
    };

    // ========== 网络配置 ==========

    const NETWORK_CONFIG = {
        // 请求超时配置
        TIMEOUT: {
            SHORT: 3000,                 // 3秒 - 简单请求
            NORMAL: 10000,               // 10秒 - 普通请求
            LONG: 30000,                 // 30秒 - 复杂请求
        },

        // 重试配置
        RETRY: {
            MAX_ATTEMPTS: 3,             // 最大重试次数
            DELAY: 1000,                 // 初始重试延迟(ms)
            BACKOFF: 2,                  // 退避倍数
        },

        // 缓存配置
        CACHE: {
            ENABLED: true,
            DEFAULT_TTL: 300000,         // 5分钟
        },
    };

    // ========== 分数配置 ==========

    const SCORE_CONFIG = {
        // 运势评分
        FORTUNE: {
            EXCELLENT: { min: 85, label: '大吉', stars: '⭐⭐⭐⭐⭐' },
            GOOD: { min: 70, label: '吉', stars: '⭐⭐⭐⭐' },
            AVERAGE: { min: 55, label: '平', stars: '⭐⭐⭐' },
            BELOW_AVERAGE: { min: 40, label: '小凶', stars: '⭐⭐' },
            POOR: { min: 0, label: '凶', stars: '⭐' },
        },

        // 匹配度评分
        MATCH: {
            PERFECT: { min: 90, label: '天作之合', color: '#FF6B6B' },
            EXCELLENT: { min: 75, label: '非常合', color: '#4ECDC4' },
            GOOD: { min: 60, label: '比较合', color: '#95E1D3' },
            AVERAGE: { min: 40, label: '一般般', color: '#FFE66D' },
            POOR: { min: 0, label: '不合', color: '#F38181' },
        },

        // 五行平衡评分
        WUXING: {
            BALANCED: { min: 80, label: '五行平衡' },
            SLIGHT_IMBALANCE: { min: 60, label: '轻微失衡' },
            MODERATE_IMBALANCE: { min: 40, label: '中度失衡' },
            SEVERE_IMBALANCE: { min: 0, label: '严重失衡' },
        },
    };

    // ========== 时间配置 ==========

    const TIME_CONFIG = {
        // 时辰对应的小时范围
        SHICHEN: [
            { name: '子时', hours: [23, 1], label: '23:00-01:00' },
            { name: '丑时', hours: [1, 3], label: '01:00-03:00' },
            { name: '寅时', hours: [3, 5], label: '03:00-05:00' },
            { name: '卯时', hours: [5, 7], label: '05:00-07:00' },
            { name: '辰时', hours: [7, 9], label: '07:00-09:00' },
            { name: '巳时', hours: [9, 11], label: '09:00-11:00' },
            { name: '午时', hours: [11, 13], label: '11:00-13:00' },
            { name: '未时', hours: [13, 15], label: '13:00-15:00' },
            { name: '申时', hours: [15, 17], label: '15:00-17:00' },
            { name: '酉时', hours: [17, 19], label: '17:00-19:00' },
            { name: '戌时', hours: [19, 21], label: '19:00-21:00' },
            { name: '亥时', hours: [21, 23], label: '21:00-23:00' },
        ],

        // 节气（简化版，用于粗略计算）
        SOLAR_TERMS: {
            SPRING_BEGIN: [2, 4],      // 立春
            RAIN_WATER: [2, 19],        // 雨水
            INSECTS_AWAKE: [3, 6],     // 惊蛰
            SPRING_EQUINOX: [3, 21],   // 春分
            CLEAR_BRIGHT: [4, 5],      // 清明
            GRAIN_RAIN: [4, 20],       // 谷雨
            SUMMER_BEGIN: [5, 6],      // 立夏
            GRAIN_BUDS: [5, 21],       // 小满
            GRAIN_IN_EAR: [6, 6],      // 芒种
            SUMMER_SOLSTICE: [6, 22],  // 夏至
            MINOR_HEAT: [7, 7],        // 小暑
            MAJOR_HEAT: [7, 23],       // 大暑
            AUTUMN_BEGIN: [8, 8],      // 立秋
            LIMIT_HEAT: [8, 23],       // 处暑
            WHITE_DEW: [9, 8],         // 白露
            AUTUMN_EQUINOX: [9, 23],  // 秋分
            COLD_DEW: [10, 8],         // 寒露
            FROST_DESCENT: [10, 23],   // 霜降
            WINTER_BEGIN: [11, 8],     // 立冬
            MINOR_SNOW: [11, 22],      // 小雪
            MAJOR_SNOW: [12, 7],       // 大雪
            WINTER_SOLSTICE: [12, 22], // 冬至
            MINOR_COLD: [1, 6],        // 小寒
            MAJOR_COLD: [1, 20],       // 大寒
        },
    };

    // ========== 文本配置 ==========

    const TEXT_CONFIG = {
        // 文本长度限制
        MAX_LENGTH: {
            NICKNAME: 20,
            INPUT_TEXT: 500,
            RESULT_TEXT: 5000,
        },

        // 默认文本
        DEFAULT: {
            LOADING: '加载中...',
            PROCESSING: '处理中...',
            CALCULATING: '计算中...',
            ERROR: '操作失败，请重试',
            NETWORK_ERROR: '网络连接失败，请检查网络',
            TIMEOUT: '操作超时，请重试',
        },

        // 成功消息
        SUCCESS: {
            SAVED: '保存成功',
            DELETED: '删除成功',
            UPDATED: '更新成功',
            COPIED: '已复制到剪贴板',
        },
    };

    // ========== 调试配置 ==========

    const DEBUG_CONFIG = {
        // 是否启用调试模式
        ENABLED: window.location.hostname === 'localhost' ||
                 window.location.hostname === '127.0.0.1',

        // 日志级别
        LOG_LEVEL: 'debug',  // 'debug' | 'info' | 'warn' | 'error'

        // 性能监控
        PERF_MONITOR: true,

        // 错误追踪
        ERROR_TRACKING: true,
    };

    // ========== 导出配置对象 ==========

    const CONSTANTS = {
        APP: APP_CONFIG,
        ANIMATION: ANIMATION_CONFIG,
        UI: UI_CONFIG,
        DATA: DATA_CONFIG,
        BUSINESS: BUSINESS_CONFIG,
        NETWORK: NETWORK_CONFIG,
        SCORE: SCORE_CONFIG,
        TIME: TIME_CONFIG,
        TEXT: TEXT_CONFIG,
        DEBUG: DEBUG_CONFIG,
    };

    // ========== 导出 ==========

    if (typeof window !== 'undefined') {
        window.XINGYU_CONSTANTS = CONSTANTS;
        window.APP_CONFIG = APP_CONFIG;
        window.ANIMATION_CONFIG = ANIMATION_CONFIG;
        window.UI_CONFIG = UI_CONFIG;
        window.DATA_CONFIG = DATA_CONFIG;
        window.BUSINESS_CONFIG = BUSINESS_CONFIG;
        window.SCORE_CONFIG = SCORE_CONFIG;
    }

    // ========== 模块导出 ==========

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = CONSTANTS;
    }

    console.log('[Constants] 配置加载完成');

})(window);
