/**
 * 星语 - 统一UI辅助模块
 * 提供统一的加载状态、错误处理、分享功能
 */

// ============================================
// 全局状态
// ============================================
const UIState = {
    loading: false,
    loadingElement: null
};

// ============================================
// Toast 提示
// ============================================

/**
 * 显示 Toast 提示
 * @param {string} message - 提示消息
 * @param {string} type - 类型: 'message--success' | 'message--warning' | 'message--error'
 * @param {number} duration - 持续时间（毫秒）
 */
function showToast(message, type = 'message--info', duration = 3000) {
    // 移除已存在的 toast
    const existingToast = document.querySelector('.xingyu-toast');
    if (existingToast) {
        existingToast.remove();
    }

    // 创建 toast 元素
    const toast = document.createElement('div');
    toast.className = `xingyu-toast xingyu-toast-${type}`;

    // 图标映射 - 支持带 message-- 前缀的类型
    const icons = {
        'message--success': '✅',
        'message--warning': '⚠️',
        'message--error': '❌',
        'message--info': 'ℹ️',
        'success': '✅',
        'warning': '⚠️',
        'error': '❌',
        'info': 'ℹ️'
    };

    const toastHTML = `
        <span class="toast-icon">${icons[type] || icons['message--info']}</span>
        <span class="toast-message">${escapeHtml(message)}</span>
    `;

    // 使用安全方法设置HTML
    if (window.setSafeHTML) {
        setSafeHTML(toast, toastHTML);
    } else if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.setInnerHTML(toast, toastHTML);
    } else {
        toast.innerHTML = toastHTML;
    }

    // 添加到页面
    document.body.appendChild(toast);

    // 触发动画
    requestAnimationFrame(() => {
        toast.classList.add('xingyu-toast-show');
    });

    // 自动移除
    setTimeout(() => {
        toast.classList.remove('xingyu-toast-show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/**
 * 转义HTML，防止XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// 加载状态
// ============================================

/**
 * 显示加载状态
 * @param {string} message - 加载提示文字
 * @param {HTMLElement} container - 容器元素（可选）
 */
function showLoading(message = '加载中...', container = null) {
    if (UIState.loading) return;

    UIState.loading = true;

    const loadingHtml = `
        <div class="xingyu-loading-overlay">
            <div class="xingyu-loading-spinner"></div>
            <p class="xingyu-loading-text">${escapeHtml(message)}</p>
        </div>
    `;

    if (container) {
        // 使用安全方法设置HTML
        if (window.setSafeHTML) {
            setSafeHTML(container, loadingHtml);
        } else if (window.Xingyu && window.Xingyu.SecurityUtil) {
            window.Xingyu.SecurityUtil.setInnerHTML(container, loadingHtml);
        } else {
            container.innerHTML = loadingHtml;
        }
        UIState.loadingElement = container.querySelector('.xingyu-loading-overlay');
    } else {
        const loadingDiv = document.createElement('div');
        // 使用安全方法设置HTML
        if (window.setSafeHTML) {
            setSafeHTML(loadingDiv, loadingHtml);
        } else if (window.Xingyu && window.Xingyu.SecurityUtil) {
            window.Xingyu.SecurityUtil.setInnerHTML(loadingDiv, loadingHtml);
        } else {
            loadingDiv.innerHTML = loadingHtml;
        }
        document.body.appendChild(loadingDiv.firstElementChild);
        UIState.loadingElement = document.body.querySelector('.xingyu-loading-overlay');
    }
}

/**
 * 隐藏加载状态
 */
function hideLoading() {
    if (UIState.loadingElement) {
        UIState.loadingElement.remove();
        UIState.loadingElement = null;
    }
    UIState.loading = false;
}

// ============================================
// 错误处理
// ============================================

/**
 * 统一错误处理
 * @param {Error} error - 错误对象
 * @param {string} context - 错误上下文
 * @param {boolean} showToast - 是否显示提示
 */
function handleError(error, context = '操作', show = true) {
    console.error(`[${context}]`, error);

    let message = '操作失败，请稍后重试';

    if (error.message) {
        // 网络错误
        if (error.message.includes('fetch') || error.message.includes('network')) {
            message = '网络连接失败，请检查网络';
        }
        // API 错误
        else if (error.message.includes('API') || error.message.includes('401') || error.message.includes('403')) {
            message = 'API调用失败，请检查配置';
        }
        // 其他错误
        else {
            message = error.message;
        }
    }

    if (show) {
        showToast(message, 'message--error');
    }

    return message;
}

/**
 * 异步错误包装器
 * @param {Function} fn - 异步函数
 * @param {string} context - 错误上下文
 * @returns {Function} 包装后的函数
 */
function withErrorHandling(fn, context = '操作') {
    return async (...args) => {
        try {
            return await fn(...args);
        } catch (error) {
            handleError(error, context);
            throw error;
        }
    };
}

// ============================================
// 分享功能
// ============================================

/**
 * 分享文本到剪贴板
 * @param {string} text - 分享文本
 * @param {string} successMsg - 成功提示
 */
async function shareToClipboard(text, successMsg = '已复制到剪贴板') {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            showToast(successMsg, 'message--success');
            return true;
        }
    } catch (error) {
        console.warn('Clipboard API failed, falling back to textarea method');
    }

    // 降级方案
    try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const success = document.execCommand('copy');
        document.body.removeChild(textarea);

        if (success) {
            showToast(successMsg, 'message--success');
            return true;
        }
        throw new Error('execCommand failed');

    } catch (error) {
        handleError(error, '复制', false);
        showToast('复制失败，请手动复制', 'message--warning');
        return false;
    }
}

/**
 * 分享链接
 * @param {string} url - 链接地址（默认当前页面）
 * @param {string} title - 分享标题
 */
async function shareLink(url = window.location.href, title = '星语') {
    const text = `${title}\n${url}`;
    return await shareToClipboard(text, '链接已复制');
}

/**
 * Web Share API (移动端原生分享)
 * @param {object} data - 分享数据 {title, text, url}
 */
async function nativeShare(data) {
    if (navigator.share) {
        try {
            await navigator.share(data);
            showToast('分享成功', 'message--success');
            return true;
        } catch (error) {
            if (error.name !== 'AbortError') {
                handleError(error, '分享', false);
            }
            return false;
        }
    } else {
        // 降级到复制链接
        return await shareLink(data.url, data.title);
    }
}

// ============================================
// 滚动辅助
// ============================================

/**
 * 平滑滚动到元素
 * @param {string|HTMLElement} target - 目标元素或选择器
 * @param {object} options - 滚动选项
 */
function scrollToElement(target, options = {}) {
    const element = typeof target === 'string'
        ? document.querySelector(target)
        : target;

    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
            ...options
        });
    }
}

// ============================================
// 验证辅助
// ============================================

/**
 * 验证日期格式
 * @param {string} dateStr - 日期字符串 YYYY-MM-DD
 * @returns {boolean} 是否有效
 */
function isValidDate(dateStr) {
    const date = new Date(dateStr);
    return date instanceof Date && !isNaN(date);
}

/**
 * 验证数字范围
 * @param {number} value - 数值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {boolean} 是否在范围内
 */
function isInRange(value, min, max) {
    const num = Number(value);
    return !isNaN(num) && num >= min && num <= max;
}

// ============================================
// 格式化辅助
// ============================================

/**
 * 格式化日期
 * @param {Date} date - 日期对象
 * @param {string} format - 格式模板 'YYYY-MM-DD'
 * @returns {string} 格式化后的日期
 */
function formatDate(date, format = 'YYYY-MM-DD') {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');

    return format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hour)
        .replace('mm', minute)
        .replace('ss', second);
}

/**
 * 格式化分数为星级
 * @param {number} score - 分数 (0-100)
 * @returns {string} 星级字符串
 */
function scoreToStars(score) {
    const stars = Math.round(score / 20);
    const fullStars = Math.max(0, Math.min(5, stars));
    return '★'.repeat(fullStars) + '☆'.repeat(5 - fullStars);
}

// ============================================
// 本地存储辅助
// ============================================

const STORAGE_PREFIX = 'xingyu:';

/**
 * 保存数据到 localStorage
 * @param {string} key - 键名
 * @param {any} value - 值
 */
function saveData(key, value) {
    try {
        const fullKey = STORAGE_PREFIX + key;
        const data = JSON.stringify(value);
        localStorage.setItem(fullKey, data);
        return true;
    } catch (error) {
        handleError(error, '保存数据', false);
        return false;
    }
}

/**
 * 从 localStorage 读取数据
 * @param {string} key - 键名
 * @param {any} defaultValue - 默认值
 * @returns {any} 读取的值
 */
function getData(key, defaultValue = null) {
    try {
        const fullKey = STORAGE_PREFIX + key;
        const data = localStorage.getItem(fullKey);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        handleError(error, '读取数据', false);
        return defaultValue;
    }
}

/**
 * 删除 localStorage 数据
 * @param {string} key - 键名
 */
function removeData(key) {
    try {
        const fullKey = STORAGE_PREFIX + key;
        localStorage.removeItem(fullKey);
        return true;
    } catch (error) {
        handleError(error, '删除数据', false);
        return false;
    }
}

// ============================================
// 初始化样式
// ============================================

// 动态添加样式
const styleElement = document.createElement('style');
styleElement.textContent = `
    /* Toast 样式 */
    .xingyu-toast {
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
        pointer-events: none;
        max-width: 90%;
    }

    .xingyu-toast-show {
        opacity: 1;
    }

    .xingyu-toast-message--success {
        background: rgba(76, 175, 80, 0.95);
    }

    .xingyu-toast-message--warning {
        background: rgba(255, 193, 7, 0.95);
    }

    .xingyu-toast-message--error {
        background: rgba(244, 67, 54, 0.95);
    }

    /* 加载状态样式 */
    .xingyu-loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.9);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 9999;
    }

    .xingyu-loading-spinner {
        width: 50px;
        height: 50px;
        border: 4px solid #f3f3f3;
        border-top-color: var(--primary-color, #8b5cf6);
        border-radius: 50%;
        animation: xingyu-spin 1s linear infinite;
    }

    .xingyu-loading-text {
        margin-top: 16px;
        color: var(--text-secondary, #6b7280);
        font-size: 14px;
    }

    @keyframes xingyu-spin {
        to { transform: rotate(360deg); }
    }

    /* 响应式 */
    @media (max-width: 480px) {
        .xingyu-toast {
            font-size: 13px;
            padding: 10px 20px;
        }
    }
`;

// 等待 DOM 加载后添加样式
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        document.head.appendChild(styleElement);
    });
} else {
    document.head.appendChild(styleElement);
}
