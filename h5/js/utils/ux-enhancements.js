/**
 * 星语App - 用户体验增强模块
 * 提供加载动画、骨架屏、Toast提示等功能
 * 版本: 1.0.0
 * 更新: 2026-03-17
 */

// ========== 工具函数 ==========

/**
 * HTML转义函数，防止XSS攻击
 */
function escapeHTML(str) {
    if (typeof str !== 'string') return '';
    const escapeMap = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '/': '&#x2F;'
    };
    return str.replace(/[&<>"'/]/g, char => escapeMap[char]);
}

// ========== 加载动画 ==========

/**
 * 显示加载动画
 * @param {string} message - 加载提示文字（可选）
 * @param {string} type - 加载类型: 'spinner' | 'dots' | 'pulse'
 * @returns {string} 加载容器ID
 */
function showLoading(message = '加载中...', type = 'spinner') {
    const loadingId = 'loading-' + Date.now();
    const loadingHTML = `
        <div id="${loadingId}" class="loading-overlay">
            <div class="loading-container">
                ${getLoadingAnimation(type)}
                <p class="loading-message">${escapeHTML(message)}</p>
            </div>
        </div>
    `;

    // 添加到页面（使用安全方法）
    if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.insertAdjacentHTML(document.body, 'beforeend', loadingHTML);
    } else {
        document.body.insertAdjacentHTML('beforeend', loadingHTML);
    }

    // 防止页面滚动
    document.body.style.overflow = 'hidden';

    return loadingId;
}

/**
 * 获取加载动画HTML
 * @param {string} type - 动画类型
 * @returns {string} 动画HTML
 */
function getLoadingAnimation(type) {
    const animations = {
        spinner: `
            <div class="loading-spinner">
                <svg class="spinner" width="50" height="50" viewBox="0 0 50 50">
                    <circle class="path" cx="25" cy="25" r="20" fill="none" stroke-width="5"></circle>
                </svg>
            </div>
        `,
        dots: `
            <div class="loading-dots">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        `,
        pulse: `
            <div class="loading-pulse">
                <div class="pulse-ring"></div>
                <div class="pulse-ring"></div>
                <div class="pulse-ring"></div>
            </div>
        `
    };

    return animations[type] || animations.spinner;
}

/**
 * 隐藏加载动画
 * @param {string} loadingId - 加载容器ID（可选，不传则隐藏所有）
 */
function hideLoading(loadingId) {
    if (loadingId) {
        const loadingEl = document.getElementById(loadingId);
        if (loadingEl) {
            loadingEl.remove();
        }
    } else {
        // 隐藏所有加载动画
        document.querySelectorAll('.loading-overlay').forEach(el => el.remove());
    }

    // 恢复页面滚动
    if (document.querySelectorAll('.loading-overlay').length === 0) {
        document.body.style.overflow = '';
    }
}

/**
 * 异步任务包装器（自动显示/隐藏加载动画）
 * @param {Promise} promise - 异步任务
 * @param {string} loadingMessage - 加载提示
 * @returns {Promise} 包装后的Promise
 */
async function withLoading(promise, loadingMessage = '处理中...') {
    const loadingId = showLoading(loadingMessage);

    try {
        const result = await promise;
        return result;
    } finally {
        hideLoading(loadingId);
    }
}

// ========== Toast提示 ==========

/**
 * 显示Toast提示
 * @param {string} message - 提示消息
 * @param {string} type - 类型: 'message--success' | 'message--warning' | 'message--error' | 'message--info'
 * @param {number} duration - 显示时长（毫秒），0表示不自动消失
 * @returns {string} Toast ID
 */
function showToast(message, type = 'message--info', duration = 3000) {
    const toastId = 'toast-' + Date.now();
    const iconMap = {
        success: '✓',
        warning: '⚠',
        error: '✕',
        info: 'ℹ'
    };

    const toastHTML = `
        <div id="${toastId}" class="toast toast-${type}">
            <div class="toast-icon">${iconMap[type] || iconMap['message--info']}</div>
            <div class="toast-message">${escapeHTML(message)}</div>
            <button class="toast-close" onclick="hideToast('${toastId}')">✕</button>
        </div>
    `;

    // 检查toast容器是否存在，不存在则创建
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    }

    // 添加toast（使用安全方法）
    if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.insertAdjacentHTML(toastContainer, 'beforeend', toastHTML);
    } else {
        toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    }

    // 添加动画（使用资源管理器）
    if (window.resourceManager) {
        window.resourceManager.setTimeout(() => {
            const toastEl = document.getElementById(toastId);
            if (toastEl) {
                toastEl.classList.add('toast-show');
            }
        }, 10);
    } else {
        setTimeout(() => {
            const toastEl = document.getElementById(toastId);
            if (toastEl) {
                toastEl.classList.add('toast-show');
            }
        }, 10);
    }

    // 自动隐藏（使用资源管理器）
    if (duration > 0) {
        if (window.resourceManager) {
            window.resourceManager.setTimeout(() => {
                hideToast(toastId);
            }, duration);
        } else {
            setTimeout(() => {
                hideToast(toastId);
            }, duration);
        }
    }

    return toastId;
}

/**
 * 隐藏Toast提示
 * @param {string} toastId - Toast ID
 */
function hideToast(toastId) {
    const toastEl = document.getElementById(toastId);
    if (!toastEl) return;

    toastEl.classList.remove('toast-show');
    toastEl.classList.add('toast-hide');

    // 等待动画完成后移除（使用资源管理器）
    if (window.resourceManager) {
        window.resourceManager.setTimeout(() => {
            toastEl.remove();
            // 如果没有toast了，移除容器
            const container = document.getElementById('toast-container');
            if (container && container.children.length === 0) {
                container.remove();
            }
        }, 300);
    } else {
        setTimeout(() => {
            toastEl.remove();
            // 如果没有toast了，移除容器
            const container = document.getElementById('toast-container');
            if (container && container.children.length === 0) {
                container.remove();
            }
        }, 300);
    }
}

// 便捷方法
function toastSuccess(message, duration) { return showToast(message, 'message--success', duration); }
function toastWarning(message, duration) { return showToast(message, 'message--warning', duration); }
function toastError(message, duration) { return showToast(message, 'message--error', duration); }
function toastInfo(message, duration) { return showToast(message, 'message--info', duration); }

// ========== 骨架屏 ==========

/**
 * 显示骨架屏
 * @param {string} containerId - 容器ID
 * @param {string} template - 骨架屏模板类型: 'card' | 'list' | 'tool' | 'custom'
 * @param {number} count - 骨架数量
 */
function showSkeleton(containerId, template = 'card', count = 3) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const skeletonHTML = generateSkeletonHTML(template, count);
    // 使用安全方法设置HTML
    if (window.setSafeHTML) {
        setSafeHTML(container, skeletonHTML);
    } else if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.setInnerHTML(container, skeletonHTML);
    } else {
        container.innerHTML = skeletonHTML;
    }
    container.classList.add('skeleton-loading');
}

/**
 * 生成骨架屏HTML
 * @param {string} template - 模板类型
 * @param {number} count - 数量
 * @returns {string} 骨架屏HTML
 */
function generateSkeletonHTML(template, count) {
    const templates = {
        card: `
            <div class="skeleton-card">
                <div class="skeleton-avatar"></div>
                <div class="skeleton-content">
                    <div class="skeleton-title"></div>
                    <div class="skeleton-text"></div>
                    <div class="skeleton-text short"></div>
                </div>
            </div>
        `,
        list: `
            <div class="skeleton-list-item">
                <div class="skeleton-icon"></div>
                <div class="skeleton-line"></div>
            </div>
        `,
        tool: `
            <div class="skeleton-tool">
                <div class="skeleton-tool-icon"></div>
                <div class="skeleton-tool-title"></div>
                <div class="skeleton-tool-desc"></div>
                <div class="skeleton-tool-btn"></div>
            </div>
        `,
        custom: (count) => `
            <div class="skeleton-custom" style="width: 100%; height: 200px; background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite;"></div>
        `
    };

    let html = '';
    for (let i = 0; i < count; i++) {
        if (template === 'custom') {
            html += templates.custom(count);
        } else {
            html += templates[template] || templates.card;
        }
    }

    return `
        <div class="skeleton-container">
            ${html}
        </div>
    `;
}

/**
 * 隐藏骨架屏
 * @param {string} containerId - 容器ID
 * @param {string} content - 替换的真实内容（可选）
 */
function hideSkeleton(containerId, content) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.classList.remove('skeleton-loading');

    if (content !== undefined) {
        // 使用安全方法设置HTML
        if (window.setSafeHTML) {
            setSafeHTML(container, content);
        } else if (window.Xingyu && window.Xingyu.SecurityUtil) {
            window.Xingyu.SecurityUtil.setInnerHTML(container, content);
        } else {
            container.innerHTML = content;
        }
    }
}

// ========== 平滑滚动 ==========

/**
 * 平滑滚动到元素
 * @param {string|HTMLElement} target - 目标元素ID或DOM元素
 * @param {object} options - 选项 {offset: number, behavior: string}
 */
function smoothScrollTo(target, options = {}) {
    const { offset = 0, behavior = 'smooth' } = options;

    let element;
    if (typeof target === 'string') {
        element = document.getElementById(target);
    } else {
        element = target;
    }

    if (!element) return;

    const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - offset;

    window.scrollTo({
        top: targetPosition,
        behavior: behavior
    });
}

// ========== 确认对话框 ==========

/**
 * 显示确认对话框
 * @param {string} message - 确认消息
 * @param {string} title - 标题（可选）
 * @returns {Promise<boolean>} 用户选择
 */
function confirmDialog(message, title = '确认') {
    return new Promise((resolve) => {
        const dialogId = 'dialog-' + Date.now();
        const dialogHTML = `
            <div id="${dialogId}" class="dialog-overlay">
                <div class="dialog-box">
                    <div class="dialog-header">
                        <h3>${escapeHTML(title)}</h3>
                        <button class="dialog-close" onclick="closeConfirmDialog('${dialogId}', false)">✕</button>
                    </div>
                    <div class="dialog-body">
                        <p>${escapeHTML(message)}</p>
                    </div>
                    <div class="dialog-footer">
                        <button class="btn button--secondary" onclick="closeConfirmDialog('${dialogId}', false)">取消</button>
                        <button class="btn button--primary" onclick="closeConfirmDialog('${dialogId}', true)">确认</button>
                    </div>
                </div>
            </div>
        `;

        // 使用安全方法添加对话框
        if (window.Xingyu && window.Xingyu.SecurityUtil) {
            window.Xingyu.SecurityUtil.insertAdjacentHTML(document.body, 'beforeend', dialogHTML);
        } else {
            document.body.insertAdjacentHTML('beforeend', dialogHTML);
        }
        document.body.style.overflow = 'hidden';

        // 存储resolve函数
        window['dialog-resolve-' + dialogId] = resolve;
    });
}

/**
 * 关闭确认对话框
 * @param {string} dialogId - 对话框ID
 * @param {boolean} result - 结果
 */
function closeConfirmDialog(dialogId, result) {
    const dialogEl = document.getElementById(dialogId);
    if (dialogEl) {
        dialogEl.remove();
    }
    document.body.style.overflow = '';

    const resolve = window['dialog-resolve-' + dialogId];
    if (resolve) {
        resolve(result);
        delete window['dialog-resolve-' + dialogId];
    }
}

// ========== 页面加载状态 ==========

/**
 * 标记页面加载完成
 */
function markPageReady() {
    document.body.classList.add('page-ready');

    // 移除所有骨架屏
    document.querySelectorAll('.skeleton-loading').forEach(el => {
        el.classList.remove('skeleton-loading');
    });

    // 隐藏所有加载动画
    hideLoading();
}

/**
 * 等待页面就绪
 * @param {Function} callback - 就绪后的回调
 */
function onPageReady(callback) {
    if (document.body.classList.contains('page-ready')) {
        callback();
    } else {
        document.addEventListener('DOMContentLoaded', callback);
    }
}

// ========== CSS样式注入 ==========

/**
 * 注入UX增强所需的CSS样式
 */
function injectUXStyles() {
    if (document.getElementById('ux-styles')) return;

    const styleId = 'ux-styles';
    const styles = `
        /* 加载动画样式 */
        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            animation: fadeIn 0.2s ease-out;
        }

        .loading-container {
            background: white;
            padding: 2rem;
            border-radius: 16px;
            text-align: center;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
            animation: slideUp 0.3s ease-out;
        }

        .loading-message {
            margin-top: 1rem;
            color: var(--text-secondary);
            font-size: 0.95rem;
        }

        /* Spinner动画 */
        .spinner {
            animation: rotate 2s linear infinite;
        }

        .spinner .path {
            stroke: var(--primary-color);
            stroke-linecap: round;
            animation: dash 1.5s ease-in-out infinite;
        }

        @keyframes rotate {
            100% { transform: rotate(360deg); }
        }

        @keyframes dash {
            0% { stroke-dasharray: 1, 150; stroke-dashoffset: 0; }
            50% { stroke-dasharray: 90, 150; stroke-dashoffset: -35; }
            100% { stroke-dasharray: 90, 150; stroke-dashoffset: -124; }
        }

        /* Dots动画 */
        .loading-dots {
            display: flex;
            gap: 0.5rem;
            justify-content: center;
        }

        .dot {
            width: 12px;
            height: 12px;
            background: var(--primary-color);
            border-radius: 50%;
            animation: bounce 1.4s infinite ease-in-out both;
        }

        .dot:nth-child(1) { animation-delay: -0.32s; }
        .dot:nth-child(2) { animation-delay: -0.16s; }

        @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
        }

        /* Pulse动画 */
        .loading-pulse {
            position: relative;
            width: 60px;
            height: 60px;
        }

        .pulse-ring {
            position: absolute;
            width: 100%;
            height: 100%;
            border: 3px solid var(--primary-color);
            border-radius: 50%;
            animation: pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        }

        .pulse-ring:nth-child(2) { animation-delay: 0.5s; }
        .pulse-ring:nth-child(3) { animation-delay: 1s; }

        @keyframes pulse-ring {
            0% { transform: scale(0.8); opacity: 1; }
            100% { transform: scale(1.5); opacity: 0; }
        }

        /* Toast样式 */
        .toast-container {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10001;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .toast {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 1rem 1.25rem;
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
            min-width: 300px;
            max-width: 400px;
            transform: translateX(400px);
            opacity: 0;
            transition: all 0.3s ease-out;
        }

        .toast-show {
            transform: translateX(0);
            opacity: 1;
        }

        .toast-hide {
            transform: translateX(400px);
            opacity: 0;
        }

        .toast-message--success { border-left: 4px solid #4CAF50; }
        .toast-message--warning { border-left: 4px solid #FF9800; }
        .toast-message--error { border-left: 4px solid #F44336; }
        .toast-message--info { border-left: 4px solid #2196F3; }

        .toast-icon {
            font-size: 1.5rem;
            font-weight: bold;
        }

        .toast-message {
            flex: 1;
            color: var(--text-primary);
            font-size: 0.95rem;
        }

        .toast-close {
            background: none;
            border: none;
            font-size: 1.2rem;
            color: var(--text-muted);
            cursor: pointer;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        /* 骨架屏样式 */
        .skeleton-loading {
            pointer-events: none;
        }

        .skeleton-container {
            display: grid;
            gap: 1rem;
        }

        @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
        }

        .skeleton-card,
        .skeleton-list-item,
        .skeleton-tool {
            background: #f5f5f5;
            border-radius: 12px;
            padding: 1rem;
            overflow: hidden;
            position: relative;
        }

        .skeleton-card::before,
        .skeleton-list-item::before,
        .skeleton-tool::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
            animation: shimmer 1.5s infinite;
        }

        .skeleton-avatar {
            width: 50px;
            height: 50px;
            background: #e0e0e0;
            border-radius: 50%;
            margin-bottom: 1rem;
        }

        .skeleton-title,
        .skeleton-tool-title {
            height: 20px;
            background: #e0e0e0;
            border-radius: 4px;
            margin-bottom: 0.75rem;
        }

        .skeleton-text,
        .skeleton-tool-desc {
            height: 14px;
            background: #e0e0e0;
            border-radius: 4px;
            margin-bottom: 0.5rem;
        }

        .skeleton-text.short {
            width: 60%;
        }

        .skeleton-tool-btn {
            height: 36px;
            background: #e0e0e0;
            border-radius: 8px;
            margin-top: 1rem;
        }

        /* 对话框样式 */
        .dialog-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10002;
            animation: fadeIn 0.2s ease-out;
        }

        .dialog-box {
            background: white;
            border-radius: 16px;
            width: 90%;
            max-width: 400px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
            animation: slideUp 0.3s ease-out;
        }

        .dialog-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem;
            border-bottom: 1px solid #f0f0f0;
        }

        .dialog-header h3 {
            margin: 0;
            font-size: 1.25rem;
            color: var(--text-primary);
        }

        .dialog-close {
            background: none;
            border: none;
            font-size: 1.5rem;
            color: var(--text-muted);
            cursor: pointer;
            padding: 0;
            width: 32px;
            height: 32px;
        }

        .dialog-body {
            padding: 1.5rem;
            color: var(--text-secondary);
            line-height: 1.6;
        }

        .dialog-footer {
            padding: 1rem 1.5rem;
            display: flex;
            gap: 1rem;
            justify-content: flex-end;
        }

        /* 通用动画 */
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        @keyframes slideUp {
            from {
                transform: translateY(20px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        /* 移动端适配 */
        @media (max-width: 480px) {
            .toast-container {
                left: 10px;
                right: 10px;
                top: 10px;
            }

            .toast {
                min-width: auto;
                width: 100%;
            }

            .dialog-box {
                width: 95%;
            }

            .loading-container {
                padding: 1.5rem;
                margin: 0 1rem;
            }
        }
    `;

    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);
}

// ========== 初始化 ==========

/**
 * 初始化UX增强模块
 */
function initUXEnhancements() {
    injectUXStyles();

    // 页面加载完成后标记
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', markPageReady);
    } else {
        markPageReady();
    }
}

// 自动初始化
if (typeof document !== 'undefined') {
    initUXEnhancements();
}

// ========== 导出 ==========

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        showLoading,
        hideLoading,
        withLoading,
        showToast,
        hideToast,
        toastSuccess,
        toastWarning,
        toastError,
        toastInfo,
        showSkeleton,
        hideSkeleton,
        smoothScrollTo,
        confirmDialog,
        closeConfirmDialog,
        markPageReady,
        onPageReady,
        initUXEnhancements
    };
}

// 浏览器环境：暴露到全局
if (typeof window !== 'undefined') {
    // 加载动画
    window.showLoading = showLoading;
    window.hideLoading = hideLoading;
    window.withLoading = withLoading;

    // Toast提示
    window.showToast = showToast;
    window.hideToast = hideToast;
    window.toastSuccess = toastSuccess;
    window.toastWarning = toastWarning;
    window.toastError = toastError;
    window.toastInfo = toastInfo;

    // 骨架屏
    window.showSkeleton = showSkeleton;
    window.hideSkeleton = hideSkeleton;

    // 其他功能
    window.smoothScrollTo = smoothScrollTo;
    window.confirmDialog = confirmDialog;
    window.closeConfirmDialog = closeConfirmDialog;
    window.markPageReady = markPageReady;
    window.onPageReady = onPageReady;
    window.initUXEnhancements = initUXEnhancements;
}
