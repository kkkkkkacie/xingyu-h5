/**
 * 星语H5 - Service Worker
 * @version v2.3.3
 * @description 实现离线缓存策略，支持PWA
 */

const CACHE_VERSION = 'v2.3.3';
const CACHE_NAME = `xingyu-${CACHE_VERSION}`;
const RUNTIME_CACHE = `xingyu-runtime-${CACHE_VERSION}`;

// ============================================
// 静态资源缓存列表
// ============================================
const STATIC_ASSETS = [
    // 核心页面
    '/',
    '/index.html',
    '/offline.html',

    // PWA配置
    '/manifest.json',

    // 安全库（DOMPurify，14 个页面共用）
    '/assets/vendor/dompurify.min.js',

    // 农历库（index.html 首屏依赖，离线可用）
    '/assets/vendor/lunar.min.js',

    // 核心CSS
    '/css/variables.css',
    '/css/common.css',
    '/css/buttons.css',
    '/css/mobile.css',
    '/css/theme-selector.css',

    // 核心JS模块
    '/js/modules/theme-module.js',
    '/js/utils/icons.js',
    '/js/utils/debug.js',
    '/js/core/error-handler.js',
    '/js/core/resource-manager.js',
    '/js/utils/shared-metadata.js',
    '/js/utils/ui-components.js',
    '/js/utils/ui-helpers.js',
    '/js/utils/navigation-helper.js',
    '/js/utils/common.js',
    '/js/data/lunar-converter.js',
    '/js/modules/fortune-logic.js',
    '/js/utils/security.js',
    '/js/utils/ux-enhancements.js',
    '/js/utils/performance.js',
    '/js/modules/history-module.js',
    '/js/utils/a11y.js',
    '/js/utils/i18n.js',
    '/js/core/core.js'
];

// 工具页面（按需缓存）
const TOOL_PAGES = [
    '/tools/bazi.html',
    '/tools/tarot.html',
    '/tools/meihua.html',
    '/tools/stardice.html',
    '/tools/astro-chart.html',
    '/tools/ziwei.html',
    '/tools/peach.html',
    '/tools/prayer.html',
    '/tools/draw.html',
    '/tools/calendar.html',
    '/tools/coin.html',
    '/fortune/index.html'
];
// ============================================
// 安装事件 - 预缓存核心资源
// ============================================
self.addEventListener('install', event => {
    console.log('[SW] Installing Service Worker v' + CACHE_VERSION);

    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then(cache => {
                console.log('[SW] Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('[SW] Installation complete');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('[SW] Installation failed:', error);
            })
    );
});

// ============================================
// 激活事件 - 清理旧缓存
// ============================================
self.addEventListener('activate', event => {
    console.log('[SW] Activating Service Worker v' + CACHE_VERSION);

    event.waitUntil(
        // 1. 清理旧版本缓存
        caches
            .keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames
                        .filter(name => name !== CACHE_NAME && name !== RUNTIME_CACHE)
                        .map(name => {
                            console.log('[SW] Deleting old cache:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => self.clients.claim())
            .then(() => {
                // 2. 通知所有客户端有新版本
                return self.clients.matchAll({ includeUncontrolled: true });
            })
            .then(clients => {
                clients.forEach(client => {
                    client.postMessage({
                        type: 'SW_UPDATED',
                        version: CACHE_VERSION
                    });
                });
                console.log('[SW] Activation complete');
            })
    );
});

// ============================================
// 请求拦截 - 缓存策略
// ============================================
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);

    // 非 GET 请求不进入缓存逻辑（避免 cache.put 对 POST 抛出未处理的 rejection）
    if (request.method !== 'GET') {
        return;
    }

    // 只缓存同源请求
    if (url.origin !== location.origin) {
        return;
    }

    // API请求使用网络优先策略
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(networkFirst(request));
        return;
    }

    // HTML页面使用网络优先策略
    if (request.headers.get('accept')?.includes('text/html')) {
        event.respondWith(networkFirst(request));
        return;
    }

    // 静态资源使用缓存优先策略
    if (isStaticAsset(url.pathname)) {
        event.respondWith(cacheFirst(request));
        return;
    }

    // 其他请求使用网络优先策略
    event.respondWith(networkFirst(request));
});

// ============================================
// 缓存优先策略
// ============================================
async function cacheFirst(request) {
    const cached = await caches.match(request);
    if (cached) {
        // 后台更新缓存
        fetchAndCache(request);
        return cached;
    }
    return fetchAndCache(request);
}

// ============================================
// 网络优先策略
// ============================================
async function networkFirst(request) {
    try {
        const response = await fetch(request);
        // API 响应可能包含用户数据/登录态，不落盘缓存
        if (response.ok && !new URL(request.url).pathname.startsWith('/api/')) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, response.clone());
            trimRuntimeCache(cache);
        }
        return response;
    } catch (error) {
        const cached = await caches.match(request);
        if (cached) {
            return cached;
        }
        // 对于导航请求返回离线页面
        if (request.mode === 'navigate') {
            return caches.match('/offline.html');
        }
        // 其他请求返回网络错误
        return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
    }
}

// ============================================
// 获取并缓存
// ============================================
async function fetchAndCache(request) {
    const response = await fetch(request);
    if (response.ok) {
        const cache = await caches.open(RUNTIME_CACHE);
        cache.put(request, response.clone());
        trimRuntimeCache(cache);
    }
    return response;
}

// ============================================
// 运行时缓存容量控制（FIFO 淘汰，防止无限增长）
// ============================================
const RUNTIME_CACHE_MAX_ENTRIES = 120;

async function trimRuntimeCache(cache) {
    try {
        const keys = await cache.keys();
        if (keys.length <= RUNTIME_CACHE_MAX_ENTRIES) {
            return;
        }
        const excess = keys.slice(0, keys.length - RUNTIME_CACHE_MAX_ENTRIES);
        for (const key of excess) {
            await cache.delete(key);
        }
    } catch (error) {
        // 清理失败不影响正常响应
    }
}

// ============================================
// 判断是否为静态资源
// ============================================
function isStaticAsset(pathname) {
    return /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2)$/.test(pathname);
}

// ============================================
// 消息处理 - 预缓存工具页面 & 更新检查
// ============================================
self.addEventListener('message', event => {
    const data = event.data;

    // 兼容字符串和对象格式消息
    const msgType = typeof data === 'string' ? data : data?.type;

    if (msgType === 'cache-tools') {
        event.waitUntil(caches.open(RUNTIME_CACHE).then(cache => cache.addAll(TOOL_PAGES)));
    }

    // 跳过等待，立即激活新版本
    if (msgType === 'skip-waiting') {
        self.skipWaiting();
    }

    // 检查更新
    if (msgType === 'check-update') {
        checkForUpdate();
    }
});

// ============================================
// 更新检查
// ============================================
async function checkForUpdate() {
    try {
        const response = await fetch('/manifest.json', { cache: 'no-store' });
        const manifest = await response.json();
        const allClients = await self.clients.matchAll({ includeUncontrolled: true });

        allClients.forEach(client => {
            client.postMessage({
                type: 'UPDATE_CHECK',
                version: CACHE_VERSION,
                timestamp: Date.now()
            });
        });
    } catch (error) {
        console.error('[SW] Update check failed:', error);
    }
}

console.log('[SW] Service Worker loaded successfully');
