/**
 * 星语App - 全局错误处理模块
 * 版本: 1.0.0
 * 提供统一的错误捕获、处理和上报机制
 */

(function (window) {
    'use strict';

    // ========== 错误级别定义 ==========

    const ErrorLevel = {
        FATAL: 'FATAL',       // 致命错误，导致应用崩溃
        ERROR: 'ERROR',       // 严重错误，影响核心功能
        WARN: 'WARN',         // 警告，不影响主要功能
        INFO: 'INFO',         // 信息，一般性提示
        DEBUG: 'DEBUG'        // 调试，开发调试信息
    };

    // ========== 错误类型定义 ==========

    const ErrorType = {
        JAVASCRIPT: 'JAVASCRIPT',       // JavaScript运行时错误
        NETWORK: 'NETWORK',             // 网络请求错误
        VALIDATION: 'VALIDATION',       // 数据验证错误
        CALCULATION: 'CALCULATION',     // 计算逻辑错误
        PERMISSION: 'PERMISSION',       // 权限错误
        RESOURCE: 'RESOURCE',           // 资源加载错误
        UNKNOWN: 'UNKNOWN'              // 未知错误
    };

    // ========== 错误存储 ==========

    const errorQueue = [];
    const MAX_ERROR_QUEUE = 50; // 最多存储50个错误
    const MAX_ERROR_REPORT_AGE = 24 * 60 * 60 * 1000; // 24小时

    // ========== 判断是否为开发环境 ==========

    function isDevelopment() {
        return window.location.hostname === 'localhost' ||
               window.location.hostname === '127.0.0.1' ||
               window.location.protocol === 'file:';
    }

    // ========== 错误数据结构 ==========

    class ErrorInfo {
        constructor(message, level, type, error = null) {
            this.timestamp = Date.now();
            this.message = message;
            this.level = level;
            this.type = type;
            this.stack = error ? error.stack : null;
            this.url = window.location.href;
            this.userAgent = navigator.userAgent;
            this.userId = this.getUserId();
            this.sessionId = this.getSessionId();
        }

        getUserId() {
            // 从localStorage获取用户ID（如果有）
            return localStorage.getItem('xingyu:userId') || 'anonymous';
        }

        getSessionId() {
            // 获取或创建会话ID
            let sessionId = sessionStorage.getItem('xingyu:sessionId');
            if (!sessionId) {
                sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
                sessionStorage.setItem('xingyu:sessionId', sessionId);
            }
            return sessionId;
        }

        toJSON() {
            return {
                timestamp: this.timestamp,
                message: this.message,
                level: this.level,
                type: this.type,
                stack: this.stack,
                url: this.url,
                userId: this.userId,
                sessionId: this.sessionId
            };
        }
    }

    // ========== 错误上报（简化版） ==========

    function reportError(errorInfo) {
        // 存储到队列
        errorQueue.push(errorInfo);

        // 限制队列大小
        if (errorQueue.length > MAX_ERROR_QUEUE) {
            errorQueue.shift();
        }

        // 存储到localStorage
        try {
            const errors = JSON.parse(localStorage.getItem('xingyu:errorLog') || '[]');
            errors.push(errorInfo.toJSON());

            // 清理过期错误
            const now = Date.now();
            const validErrors = errors.filter(e =>
                now - e.timestamp < MAX_ERROR_REPORT_AGE
            );

            // 限制存储数量
            if (validErrors.length > MAX_ERROR_QUEUE) {
                validErrors.splice(0, validErrors.length - MAX_ERROR_QUEUE);
            }

            localStorage.setItem('xingyu:errorLog', JSON.stringify(validErrors));
        } catch (e) {
            // localStorage可能满了，忽略
        }

        // 开发环境打印详细信息
        if (isDevelopment()) {
            console.group(`[ErrorHandler] ${errorInfo.level}: ${errorInfo.type}`);
            console.error('Message:', errorInfo.message);
            if (errorInfo.stack) {
                console.error('Stack:', errorInfo.stack);
            }
            console.groupEnd();
        }

        // 生产环境错误日志收集
        if (!window.XingyuDebug || window.XingyuDebug.enabled === false) {
            // 仅在生产环境收集，避免开发环境干扰
            sendToErrorTracking(errorInfo);
        }
    }

    // ========== 友好错误提示 ==========

    function showErrorToUser(errorInfo) {
        // 根据错误级别显示不同的提示
        const messages = {
            [ErrorLevel.FATAL]: '系统出现严重错误，请刷新页面重试',
            [ErrorLevel.ERROR]: '操作失败，请稍后重试',
            [ErrorLevel.WARN]: '操作可能存在问题，请谨慎使用',
            [ErrorLevel.INFO]: '提示：' + errorInfo.message,
            [ErrorLevel.DEBUG]: errorInfo.message
        };

        const message = messages[errorInfo.level] || errorInfo.message;

        // 使用已有的toast系统（如果有）
        if (window.toastError) {
            if (errorInfo.level === ErrorLevel.FATAL || errorInfo.level === ErrorLevel.ERROR) {
                window.toastError(message);
            } else if (errorInfo.level === ErrorLevel.WARN && window.toastWarning) {
                window.toastWarning(message);
            } else if (window.toastInfo) {
                window.toastInfo(message);
            }
        } else {
            // 降级方案：使用alert
            if (errorInfo.level === ErrorLevel.FATAL || errorInfo.level === ErrorLevel.ERROR) {
                console.warn('[ErrorHandler]', message);
            }
        }
    }

    // ========== 全局错误处理器 ==========

    function handleGlobalError(message, source, lineno, colno, error) {
        const errorInfo = new ErrorInfo(
            message || 'Unknown error',
            ErrorLevel.FATAL,
            ErrorType.JAVASCRIPT,
            error
        );

        reportError(errorInfo);
        showErrorToUser(errorInfo);

        // 返回true阻止默认错误处理
        return true;
    }

    function handleUnhandledRejection(event) {
        const error = event.reason;
        const errorInfo = new ErrorInfo(
            error?.message || 'Unhandled promise rejection',
            ErrorLevel.ERROR,
            ErrorType.JAVASCRIPT,
            error
        );

        reportError(errorInfo);
        showErrorToUser(errorInfo);

        // 阻止默认处理
        event.preventDefault();
    }

    function handleResourceError(event) {
        const element = event.target || event.srcElement;
        const tagName = element?.tagName;
        const src = element?.src || element?.href;

        const errorInfo = new ErrorInfo(
            `Resource loading failed: ${tagName} ${src}`,
            ErrorLevel.WARN,
            ErrorType.RESOURCE
        );

        reportError(errorInfo);

        // 不显示给用户，静默记录
    }

    // ========== 初始化错误处理器 ==========

    function init() {
        // JavaScript运行时错误
        window.addEventListener('error', (event) => {
            // 排除资源加载错误（单独处理）
            if (event.target !== window) {
                handleResourceError(event);
                return;
            }
            handleGlobalError(
                event.message,
                event.filename,
                event.lineno,
                event.colno,
                event.error
            );
        }, true);

        // Promise未捕获错误
        window.addEventListener('unhandledrejection', handleUnhandledRejection);

        console.log('[ErrorHandler] Error tracking initialized');
    }

    // ========== 公共API ==========

    const ErrorHandler = {
        ErrorLevel,
        ErrorType,

        // 手动报告错误
        error(message, error = null) {
            const errorInfo = new ErrorInfo(message, ErrorLevel.ERROR, ErrorType.UNKNOWN, error);
            reportError(errorInfo);
            showErrorToUser(errorInfo);
        },

        warn(message, error = null) {
            const errorInfo = new ErrorInfo(message, ErrorLevel.WARN, ErrorType.UNKNOWN, error);
            reportError(errorInfo);
        },

        info(message) {
            const errorInfo = new ErrorInfo(message, ErrorLevel.INFO, ErrorType.UNKNOWN);
            reportError(errorInfo);
        },

        // 包装函数，自动捕获错误
        wrap(fn, context = 'Unknown') {
            return function (...args) {
                try {
                    return fn.apply(this, args);
                } catch (error) {
                    ErrorHandler.error(
                        `${context}: ${error.message}`,
                        error
                    );
                    // 可以选择返回默认值或重新抛出
                    return null;
                }
            };
        },

        // 包装异步函数
        wrapAsync(fn, context = 'Unknown') {
            return async function (...args) {
                try {
                    return await fn.apply(this, args);
                } catch (error) {
                    ErrorHandler.error(
                        `${context}: ${error.message}`,
                        error
                    );
                    return null;
                }
            };
        },

        // 获取错误日志
        getErrorLog() {
            try {
                return JSON.parse(localStorage.getItem('xingyu:errorLog') || '[]');
            } catch (e) {
                return [];
            }
        },

        // 清除错误日志
        clearErrorLog() {
            localStorage.removeItem('xingyu:errorLog');
            errorQueue.length = 0;
        },

        // 安全执行函数
        safeExecute(fn, defaultValue = null, context = 'Unknown') {
            try {
                return fn();
            } catch (error) {
                ErrorHandler.error(`${context}: ${error.message}`, error);
                return defaultValue;
            }
        },

        // 断言
        assert(condition, message, error = null) {
            if (!condition) {
                const errorInfo = new ErrorInfo(
                    message || 'Assertion failed',
                    ErrorLevel.ERROR,
                    ErrorType.VALIDATION,
                    error
                );
                reportError(errorInfo);
                showErrorToUser(errorInfo);
                throw new Error(message);
            }
        }
    };

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // 导出到全局
    window.ErrorHandler = ErrorHandler;

    // 兼容性：如果已有throwError函数，保留
    if (typeof window.throwError !== 'function') {
        window.throwError = ErrorHandler.error.bind(ErrorHandler);
    }

    // ========== 生产环境错误追踪 ==========

    function sendToErrorTracking(errorInfo) {
        // 存储到本地（限制数量）
        try {
            const maxErrors = 50;
            const errors = JSON.parse(localStorage.getItem('xingyu:errorLog') || '[]');

            errors.push({
                message: errorInfo.message,
                level: errorInfo.level,
                type: errorInfo.type,
                url: window.location.href,
                userAgent: navigator.userAgent,
                timestamp: new Date().toISOString()
            });

            // 只保留最近50条
            if (errors.length > maxErrors) {
                errors.splice(0, errors.length - maxErrors);
            }

            localStorage.setItem('xingyu:errorLog', JSON.stringify(errors));

            // 如果配置了错误追踪API，可以发送到服务器
            // const trackingUrl = '/api/errors';
            // fetch(trackingUrl, {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(errorInfo)
            // }).catch(() => {}); // 静默失败
        } catch (e) {
            // 静默失败，避免错误处理本身产生错误
        }
    }

    // ========== 工具函数：包装现有模块 ==========

    // 包装所有模块的导出函数
    function patchModuleExports(moduleName, moduleObj) {
        Object.keys(moduleObj).forEach(key => {
            if (typeof moduleObj[key] === 'function') {
                const originalFn = moduleObj[key];
                moduleObj[key] = ErrorHandler.wrap(originalFn, `${moduleName}.${key}`);
            }
        });
    }

    // 导出工具函数
    ErrorHandler.patchModuleExports = patchModuleExports;

})(window);
