/**
 * 调试控制模块
 * 生产环境自动禁用console输出
 */

(function () {
    'use strict';

    // 检测是否为生产环境
    const isProduction = function () {
        // 检查hostname
        if (
            window.location.hostname !== 'localhost' &&
            window.location.hostname !== '127.0.0.1' &&
            !window.location.hostname.includes('.local') &&
            !window.location.search.includes('debug=true')
        ) {
            return true;
        }
        return false;
    };

    // 生产环境禁用调试输出
    if (isProduction()) {
        // 禁用console.log
        console.log = function () {};
        console.info = function () {};
        console.warn = function () {};
        // 保留console.error用于错误追踪
    }

    // 导出到全局
    window.XingyuDebug = {
        isProduction: isProduction(),
        enabled: !isProduction()
    };

    // 暴露调试API
    window.DEBUG = {
        log: function () {
            if (!window.XingyuDebug.enabled) return;
            console.log.apply(console, arguments);
        },
        error: function () {
            console.error.apply(console, arguments);
        },
        warn: function () {
            if (!window.XingyuDebug.enabled) return;
            console.warn.apply(console, arguments);
        }
    };
})();
