/**
 * 星语App - 数据分析模块
 * 支持 Google Analytics 4 和 百度统计
 * 版本: 1.0.0
 * 更新: 2026-03-17
 *
 * 使用说明：
 * 1. 在页面中引入本文件
 * 2. 配置你的 GA4 和 百度统计 ID
 * 3. 初始化：initAnalytics()
 */

// ========== 配置 ==========

const ANALYTICS_CONFIG = {
    // Google Analytics 4 配置
    ga4: {
        enabled: !!(
            window.Xingyu &&
            window.Xingyu.Config &&
            window.Xingyu.Config.analytics &&
            window.Xingyu.Config.analytics.gaId
        ),
        measurementId:
            (window.Xingyu &&
                window.Xingyu.Config &&
                window.Xingyu.Config.analytics &&
                window.Xingyu.Config.analytics.gaId) ||
            null,
        debug: false
    },

    // 百度统计配置
    baidu: {
        enabled: !!(
            window.Xingyu &&
            window.Xingyu.Config &&
            window.Xingyu.Config.analytics &&
            window.Xingyu.Config.analytics.baiduId
        ),
        siteId:
            (window.Xingyu &&
                window.Xingyu.Config &&
                window.Xingyu.Config.analytics &&
                window.Xingyu.Config.analytics.baiduId) ||
            null,
        debug: false
    },

    // 通用配置
    options: {
        trackPageView: true, // 自动追踪页面浏览
        trackClick: true, // 追踪点击事件
        trackError: true, // 追踪错误
        trackPerformance: true, // 追踪性能指标
        sendInterval: 1000, // 批量发送间隔（毫秒）
        respectDNT: true // 尊重 Do Not Track 设置
    }
};

// ========== 事件队列 ==========

const eventQueue = [];
let isInitialized = false;

// ========== 工具函数 ==========

/**
 * 检查是否应该追踪（尊重 DNT 设置）
 */
function shouldTrack() {
    if (ANALYTICS_CONFIG.options.respectDNT) {
        const dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
        if (dnt === '1' || dnt === 'yes') {
            return false;
        }
    }
    return true;
}

/**
 * 调试日志
 */
function debugLog(source, ...args) {
    const debugEnabled =
        (ANALYTICS_CONFIG.ga4.enabled && ANALYTICS_CONFIG.ga4.debug) ||
        (ANALYTICS_CONFIG.baidu.enabled && ANALYTICS_CONFIG.baidu.debug);

    if (debugEnabled) {
        // 预留调试钩子，当前无需额外初始化
    }
}

/**
 * 添加事件到队列
 */
function queueEvent(type, data) {
    eventQueue.push({ type, data, timestamp: Date.now() });
    debugLog('Queue', 'Event added:', type, data);
}

/**
 * 发送队列中的事件
 */
function flushEventQueue() {
    if (eventQueue.length === 0) return;

    debugLog('Flush', `Sending ${eventQueue.length} events`);

    eventQueue.forEach(event => {
        try {
            if (event.type.startsWith('ga4:')) {
                sendGA4Event(event.data);
            } else if (event.type.startsWith('baidu:')) {
                sendBaiduEvent(event.data);
            }
        } catch (e) {
            console.error('Error sending event:', e);
        }
    });

    eventQueue.length = 0; // 清空队列
}

// ========== Google Analytics 4 ==========

/**
 * 加载 GA4 脚本
 */
function loadGA4() {
    if (!ANALYTICS_CONFIG.ga4.enabled) return;

    const measurementId = ANALYTICS_CONFIG.ga4.measurementId;
    if (!measurementId) {
        if (window.DEBUG) console.warn('GA4 Measurement ID not configured');
        return;
    }

    // 初始化 dataLayer
    window.dataLayer = window.dataLayer || [];
    function gtag() {
        window.dataLayer.push(arguments);
    }
    window.gtag = gtag;

    // 配置
    gtag('js', new Date());
    gtag('config', measurementId, {
        debug_mode: ANALYTICS_CONFIG.ga4.debug,
        send_page_view: false // 手动发送页面浏览
    });

    // 动态加载 GA4 脚本
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    debugLog('GA4', 'GA4 loaded with ID:', measurementId);
}

/**
 * 发送 GA4 事件
 */
function sendGA4Event(data) {
    if (!ANALYTICS_CONFIG.ga4.enabled || !window.gtag) return;

    if (data.type === 'page_view') {
        window.gtag('event', 'page_view', {
            page_title: data.title,
            page_location: data.location,
            page_path: data.path
        });
    } else if (data.type === 'event') {
        window.gtag('event', data.action, {
            event_category: data.category,
            event_label: data.label,
            value: data.value
        });
    } else if (data.type === 'timing') {
        window.gtag('event', 'timing_complete', {
            name: data.name,
            value: data.value,
            event_category: data.category || 'Performance'
        });
    }

    debugLog('GA4', 'Event sent:', data.type, data);
}

// ========== 百度统计 ==========

/**
 * 加载百度统计脚本
 */
function loadBaidu() {
    if (!ANALYTICS_CONFIG.baidu.enabled) return;

    const siteId = ANALYTICS_CONFIG.baidu.siteId;
    if (!siteId) {
        if (window.DEBUG) console.warn('Baidu Analytics site ID not configured');
        return;
    }

    // 初始化 _hmt
    window._hmt = window._hmt || [];

    // 动态加载百度统计脚本
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://hm.baidu.com/hm.js?${siteId}`;
    document.head.appendChild(script);

    debugLog('Baidu', 'Baidu Analytics loaded with ID:', siteId);
}

/**
 * 发送百度统计事件
 */
function sendBaiduEvent(data) {
    if (!ANALYTICS_CONFIG.baidu.enabled || !window._hmt) return;

    if (data.type === 'page_view') {
        window._hmt.push(['_trackPageview', data.path]);
    } else if (data.type === 'event') {
        window._hmt.push(['_trackEvent', data.category, data.action, data.label, data.value || 1]);
    }

    debugLog('Baidu', 'Event sent:', data.type, data);
}

// ========== 公共 API ==========

/**
 * 追踪页面浏览
 */
function trackPageView(path, title) {
    if (!shouldTrack()) return;

    const pageData = {
        type: 'page_view',
        path: path || window.location.pathname,
        location: window.location.href,
        title: title || document.title
    };

    queueEvent('ga4:pageview', pageData);
    queueEvent('baidu:pageview', pageData);

    debugLog('Track', 'Page view:', pageData);
}

/**
 * 追踪自定义事件
 */
function trackEvent(category, action, label, value) {
    if (!shouldTrack()) return;

    const eventData = {
        type: 'event',
        category: category || 'General',
        action: action || 'click',
        label: label || '',
        value: value || 1
    };

    queueEvent('ga4:event', eventData);
    queueEvent('baidu:event', eventData);

    debugLog('Track', 'Event:', eventData);
}

/**
 * 追踪错误
 */
function trackError(message, context) {
    if (!shouldTrack() || !ANALYTICS_CONFIG.options.trackError) return;

    const errorMsg = message instanceof Error ? message.message : String(message);

    trackEvent('Error', errorMsg, context || 'Unknown', 0);

    // 发送详细错误到 GA4
    if (ANALYTICS_CONFIG.ga4.enabled && window.gtag) {
        window.gtag('event', 'exception', {
            description: errorMsg,
            fatal: false
        });
    }

    debugLog('Track', 'Error:', message);
}

/**
 * 追踪性能指标
 */
function trackPerformance() {
    if (!shouldTrack() || !ANALYTICS_CONFIG.options.trackPerformance) return;

    // 等待页面加载完成
    if (document.readyState === 'loading') {
        window.addEventListener('load', trackPerformance);
        return;
    }

    // 获取性能数据
    if (window.performance && window.performance.timing) {
        const timing = window.performance.timing;
        const pageLoadTime = timing.loadEventEnd - timing.navigationStart;
        const domReadyTime = timing.domContentLoadedEventEnd - timing.navigationStart;

        trackEvent('Performance', 'PageLoadTime', window.location.pathname, pageLoadTime);
        trackEvent('Performance', 'DOMReadyTime', window.location.pathname, domReadyTime);

        // 发送到 GA4
        if (ANALYTICS_CONFIG.ga4.enabled && window.gtag) {
            window.gtag('event', 'timing_complete', {
                name: 'page_load',
                value: pageLoadTime,
                event_category: 'Performance'
            });
        }

        debugLog('Performance', 'Page load time:', pageLoadTime, 'ms');
    }

    // 使用 PerformanceObserver 追踪 Core Web Vitals
    if ('PerformanceObserver' in window) {
        try {
            const observer = new PerformanceObserver(list => {
                for (const entry of list.getEntries()) {
                    trackEvent(
                        'Performance',
                        entry.entryType,
                        window.location.pathname,
                        Math.round(entry.value || entry.duration || 0)
                    );
                }
            });

            observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
        } catch (e) {
            console.warn('PerformanceObserver not available:', e);
        }
    }
}

/**
 * 追踪工具使用（专门用于星语App）
 */
function trackToolUsage(toolName, action) {
    trackEvent('Tool', action || 'use', toolName, 1);
    debugLog('Tool', `${action || 'use'}: ${toolName}`);
}

/**
 * 追踪运势查询
 */
function trackFortuneQuery(type, zodiac) {
    trackEvent('Fortune', 'query', `${type}_${zodiac}`, 1);
    debugLog('Fortune', `Query: ${type} for ${zodiac}`);
}

// ========== 初始化 ==========

/**
 * 初始化分析系统
 */
function initAnalytics(config = {}) {
    if (isInitialized) {
        console.warn('Analytics already initialized');
        return;
    }

    // 合并配置
    Object.assign(ANALYTICS_CONFIG, config);

    if (!shouldTrack()) {
        return;
    }

    debugLog('Init', 'Initializing analytics...');

    // 加载分析脚本
    if (ANALYTICS_CONFIG.ga4.enabled) {
        loadGA4();
    }

    if (ANALYTICS_CONFIG.baidu.enabled) {
        loadBaidu();
    }

    // 设置定时发送
    setInterval(flushEventQueue, ANALYTICS_CONFIG.options.sendInterval);

    // 自动追踪页面浏览
    if (ANALYTICS_CONFIG.options.trackPageView) {
        trackPageView();

        // SPA路由变化监听
        let lastPath = window.location.pathname;
        const observer = new MutationObserver(() => {
            if (window.location.pathname !== lastPath) {
                lastPath = window.location.pathname;
                trackPageView();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    // 追踪点击事件
    if (ANALYTICS_CONFIG.options.trackClick) {
        document.addEventListener('click', e => {
            const target = e.target;
            const toolName = target.closest('[data-tool]')?.dataset.tool;
            if (toolName) {
                trackToolUsage(toolName, 'click');
            }
        });
    }

    // 追踪性能
    if (ANALYTICS_CONFIG.options.trackPerformance) {
        trackPerformance();
    }

    // 全局错误捕获
    if (ANALYTICS_CONFIG.options.trackError) {
        window.addEventListener('error', e => {
            trackError(e.error || e.message, 'GlobalError');
        });

        window.addEventListener('unhandledrejection', e => {
            trackError(e.reason, 'UnhandledPromise');
        });
    }

    isInitialized = true;
    debugLog('Init', 'Analytics initialized successfully');
}

/**
 * 禁用分析追踪
 */
function disableAnalytics() {
    ANALYTICS_CONFIG.ga4.enabled = false;
    ANALYTICS_CONFIG.baidu.enabled = false;
}

// ========== 自动初始化（可选） ==========

// 如需自动初始化，取消下面的注释
// initAnalytics();

// ========== 导出 ==========

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initAnalytics,
        disableAnalytics,
        trackPageView,
        trackEvent,
        trackError,
        trackPerformance,
        trackToolUsage,
        trackFortuneQuery
    };
}

// 浏览器环境：挂载到 window 供页面直接调用
if (typeof window !== 'undefined') {
    window.Xingyu = window.Xingyu || {};
    window.Xingyu.Analytics = {
        initAnalytics,
        disableAnalytics,
        trackPageView,
        trackEvent,
        trackError,
        trackPerformance,
        trackToolUsage,
        trackFortuneQuery,
        // VIP 转化漏斗专用
        trackVIPFunnel(step, plan) {
            trackEvent('VIPFunnel', step, plan || '', 1);
            debugLog('VIPFunnel', step + ':' + (plan || ''));
        }
    };
}
