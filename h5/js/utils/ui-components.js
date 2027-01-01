/**
 * 星语H5 - 统一UI组件模块 v1.0
 * 提供统一的Loading、Toast、确认框等UI组件
 * 规范化调用方式，确保用户体验一致性
 */

var Xingyu = Xingyu || {};

Xingyu.UI = (function () {
    'use strict';

    // ============================================
    // 常量定义
    // ============================================

    const TOAST_TYPES = {
        SUCCESS: 'success',
        WARNING: 'warning',
        ERROR: 'error',
        INFO: 'info'
    };

    const TOAST_ICONS = {
        success: 'check',
        warning: 'alert',
        error: 'close',
        info: 'info'
    };

    const TOAST_COLORS = {
        success: '#4CAF50',
        warning: '#FF9800',
        error: '#F44336',
        info: '#2196F3'
    };

    // ============================================
    // Toast 提示
    // ============================================

    /**
     * 显示Toast提示
     * @param {string} message - 提示消息
     * @param {string} type - 类型: 'success' | 'warning' | 'error' | 'info'
     * @param {number} duration - 显示时长（毫秒），默认3000
     * @returns {string} Toast ID
     */
    function toast(message, type = 'info', duration = 3000) {
        // 兼容旧格式 message--xxx
        if (type.startsWith('message--')) {
            type = type.replace('message--', '');
        }

        const toastId = 'toast-' + Date.now();
        const color = TOAST_COLORS[type] || TOAST_COLORS.info;
        const icon = TOAST_ICONS[type] || TOAST_ICONS.info;
        const iconSvg = window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(icon) : '';

        const toastHTML = `
            <div id="${toastId}" class="xingyu-toast xingyu-toast--${type}" style="border-left-color: ${color}">
                <span class="xingyu-toast__icon" style="color: ${color}">${iconSvg}</span>
                <span class="xingyu-toast__message">${escapeHTML(message)}</span>
                <button class="xingyu-toast__close" onclick="Xingyu.UI.hideToast('${toastId}')">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('close') : ''}</button>
            </div>
        `;

        // 确保容器存在
        let container = document.getElementById('xingyu-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'xingyu-toast-container';
            container.className = 'xingyu-toast-container';
            document.body.appendChild(container);
        }

        container.insertAdjacentHTML('beforeend', toastHTML);

        // 添加入场动画
        const toastEl = document.getElementById(toastId);
        requestAnimationFrame(() => {
            toastEl.classList.add('xingyu-toast--show');
        });

        // 自动消失
        if (duration > 0) {
            setTimeout(() => hideToast(toastId), duration);
        }

        return toastId;
    }

    /**
     * 隐藏Toast
     * @param {string} toastId - Toast ID
     */
    function hideToast(toastId) {
        const toastEl = document.getElementById(toastId);
        if (toastEl) {
            toastEl.classList.remove('xingyu-toast--show');
            toastEl.classList.add('xingyu-toast--hide');
            setTimeout(() => toastEl.remove(), 300);
        }
    }

    // 便捷方法
    function toastSuccess(message, duration) {
        return toast(message, 'success', duration);
    }

    function toastWarning(message, duration) {
        return toast(message, 'warning', duration);
    }

    function toastError(message, duration) {
        return toast(message, 'error', duration);
    }

    function toastInfo(message, duration) {
        return toast(message, 'info', duration);
    }

    // ============================================
    // Loading 加载动画
    // ============================================

    let loadingCount = 0;

    /**
     * 显示Loading
     * @param {string} message - 加载提示文字
     * @param {string} type - 类型: 'spinner' | 'dots' | 'pulse' | 'mystical'
     * @returns {string} Loading ID
     */
    function showLoading(message = '加载中...', type = 'spinner') {
        loadingCount++;
        const loadingId = 'xingyu-loading-' + Date.now();

        const loadingHTML = `
            <div id="${loadingId}" class="xingyu-loading">
                <div class="xingyu-loading__overlay"></div>
                <div class="xingyu-loading__content">
                    <div class="xingyu-loading__animation xingyu-loading__animation--${type}">
                        ${getLoadingAnimationHTML(type)}
                    </div>
                    <p class="xingyu-loading__message">${escapeHTML(message)}</p>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', loadingHTML);
        document.body.style.overflow = 'hidden';

        return loadingId;
    }

    /**
     * 获取Loading动画HTML
     */
    function getLoadingAnimationHTML(type) {
        switch (type) {
            case 'dots':
                return `
                    <div class="loading-dots">
                        <span></span><span></span><span></span>
                    </div>
                `;
            case 'pulse':
                return `
                    <div class="loading-pulse">
                        <span></span><span></span><span></span>
                    </div>
                `;
            case 'mystical':
                return `
                    <div class="loading-mystical">
                        <span class="star">✦</span>
                        <span class="star">✧</span>
                        <span class="star">✦</span>
                    </div>
                `;
            default: // spinner
                return `
                    <svg class="loading-spinner" viewBox="0 0 50 50">
                        <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
                            <animate attributeName="stroke-dasharray" dur="1.5s" repeatCount="indefinite" values="1,150;90,150;90,150"></animate>
                            <animate attributeName="stroke-dashoffset" dur="1.5s" repeatCount="indefinite" values="0;-35;-125"></animate>
                        </circle>
                    </svg>
                `;
        }
    }

    /**
     * 隐藏Loading
     * @param {string} loadingId - Loading ID（可选，不传则隐藏全部）
     */
    function hideLoading(loadingId) {
        if (loadingId) {
            const el = document.getElementById(loadingId);
            if (el) {
                el.classList.add('xingyu-loading--hide');
                setTimeout(() => el.remove(), 300);
                loadingCount = Math.max(0, loadingCount - 1);
            }
        } else {
            document.querySelectorAll('.xingyu-loading').forEach(el => el.remove());
            loadingCount = 0;
        }

        if (loadingCount === 0) {
            document.body.style.overflow = '';
        }
    }

    /**
     * 按钮Loading状态
     * @param {HTMLElement|string} button - 按钮元素或选择器
     * @param {boolean} loading - 是否显示loading
     * @param {string} loadingText - Loading时显示的文字
     */
    function setButtonLoading(button, loading, loadingText = '处理中...') {
        const btn = typeof button === 'string' ? document.querySelector(button) : button;
        if (!btn) return;

        if (loading) {
            btn.dataset.originalText = btn.textContent;
            btn.disabled = true;
            btn.classList.add('btn--loading');
            setSafeHTML(btn, `<span class="btn__spinner"></span> ${loadingText}`);
        } else {
            btn.disabled = false;
            btn.classList.remove('btn--loading');
            btn.textContent = btn.dataset.originalText || btn.textContent;
        }
    }

    // ============================================
    // 确认框
    // ============================================

    /**
     * 显示确认框
     * @param {Object} options - 配置选项
     * @returns {Promise<boolean>}
     */
    function confirm(options = {}) {
        return new Promise(resolve => {
            const {
                title = '确认',
                message = '确定要执行此操作吗？',
                confirmText = '确定',
                cancelText = '取消',
                type = 'info' // info, warning, danger
            } = options;

            const modalId = 'confirm-' + Date.now();
            const icons = {
                info: 'info',
                warning: 'alert',
                danger: 'close'
            };

            const modalHTML = `
                <div id="${modalId}" class="xingyu-modal">
                    <div class="xingyu-modal__overlay" onclick="Xingyu.UI._confirmResolve_${modalId}(false)"></div>
                    <div class="xingyu-modal__content xingyu-modal__content--${type}">
                        <div class="xingyu-modal__header">
                            <span class="xingyu-modal__icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(icons[type]) : ''}</span>
                            <h3 class="xingyu-modal__title">${escapeHTML(title)}</h3>
                        </div>
                        <div class="xingyu-modal__body">
                            <p>${escapeHTML(message)}</p>
                        </div>
                        <div class="xingyu-modal__footer">
                            <button class="btn btn--secondary" onclick="Xingyu.UI._confirmResolve_${modalId}(false)">
                                ${cancelText}
                            </button>
                            <button class="btn btn--primary" onclick="Xingyu.UI._confirmResolve_${modalId}(true)">
                                ${confirmText}
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHTML);

            // 添加到全局以便回调
            window.Xingyu.UI[`_confirmResolve_${modalId}`] = result => {
                const modal = document.getElementById(modalId);
                if (modal) {
                    modal.classList.add('xingyu-modal--hide');
                    setTimeout(() => modal.remove(), 300);
                }
                delete window.Xingyu.UI[`_confirmResolve_${modalId}`];
                resolve(result);
            };

            // 入场动画
            requestAnimationFrame(() => {
                document.getElementById(modalId).classList.add('xingyu-modal--show');
            });
        });
    }

    // ============================================
    // 空状态
    // ============================================

    /**
     * 显示空状态
     * @param {HTMLElement|string} container - 容器
     * @param {Object} options - 配置
     */
    function showEmpty(container, options = {}) {
        const el = typeof container === 'string' ? document.querySelector(container) : container;
        if (!el) return;

        const { icon = 'inbox', title = '暂无数据', description = '' } = options;

        setSafeHTML(
            el,
            `
            <div class="xingyu-empty">
                <div class="xingyu-empty__icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(icon) : ''}</div>
                <h4 class="xingyu-empty__title">${escapeHTML(title)}</h4>
                ${description ? `<p class="xingyu-empty__desc">${escapeHTML(description)}</p>` : ''}
            </div>
        `
        );
    }

    // ============================================
    // 工具函数
    // ============================================

    function escapeHTML(str) {
        if (typeof str !== 'string') return str;
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ============================================
    // 注入样式
    // ============================================

    function injectStyles() {
        if (document.getElementById('xingyu-ui-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'xingyu-ui-styles';
        styles.textContent = `
            /* Toast Container */
            .xingyu-toast-container {
                position: fixed;
                top: max(20px, env(safe-area-inset-top));
                right: 20px;
                z-index: 10000;
                display: flex;
                flex-direction: column;
                gap: 10px;
                pointer-events: none;
            }

            /* Toast */
            .xingyu-toast {
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 12px 16px;
                background: var(--bg-card, rgba(30, 30, 50, 0.95));
                border-radius: 12px;
                border-left: 4px solid;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
                backdrop-filter: blur(10px);
                pointer-events: all;
                transform: translateX(120%);
                opacity: 0;
                transition: all 0.3s ease;
                max-width: 360px;
            }

            .xingyu-toast--show {
                transform: translateX(0);
                opacity: 1;
            }

            .xingyu-toast--hide {
                transform: translateX(120%);
                opacity: 0;
            }

            .xingyu-toast__icon {
                font-size: 1.2rem;
                font-weight: bold;
            }

            .xingyu-toast__message {
                flex: 1;
                font-size: 0.95rem;
                color: var(--text-primary, #fff);
            }

            .xingyu-toast__close {
                background: none;
                border: none;
                color: var(--text-muted, #888);
                cursor: pointer;
                padding: 4px;
                font-size: 1rem;
                opacity: 0.6;
                transition: opacity 0.2s;
            }

            .xingyu-toast__close:hover {
                opacity: 1;
            }

            /* Loading */
            .xingyu-loading {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 1;
                transition: opacity 0.3s ease;
            }

            .xingyu-loading--hide {
                opacity: 0;
                pointer-events: none;
            }

            .xingyu-loading__overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.6);
                backdrop-filter: blur(4px);
            }

            .xingyu-loading__content {
                position: relative;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 16px;
                padding: 32px 48px;
                background: var(--bg-card, rgba(30, 30, 50, 0.95));
                border-radius: 16px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            }

            .xingyu-loading__message {
                margin: 0;
                font-size: 1rem;
                color: var(--text-primary, #fff);
            }

            .loading-spinner {
                width: 48px;
                height: 48px;
                color: var(--primary-color, #8B5CF6);
            }

            .loading-dots {
                display: flex;
                gap: 8px;
            }

            .loading-dots span {
                width: 12px;
                height: 12px;
                background: var(--primary-color, #8B5CF6);
                border-radius: 50%;
                animation: loading-dots 1.4s infinite ease-in-out both;
            }

            .loading-dots span:nth-child(1) { animation-delay: -0.32s; }
            .loading-dots span:nth-child(2) { animation-delay: -0.16s; }

            .loading-pulse {
                display: flex;
                gap: 8px;
            }

            .loading-pulse span {
                width: 12px;
                height: 12px;
                background: var(--primary-color, #8B5CF6);
                border-radius: 50%;
                animation: loading-pulse 1s infinite ease-in-out;
            }

            .loading-pulse span:nth-child(2) { animation-delay: 0.2s; }
            .loading-pulse span:nth-child(3) { animation-delay: 0.4s; }

            .loading-mystical {
                display: flex;
                gap: 12px;
                font-size: 1.5rem;
            }

            .loading-mystical .star {
                animation: loading-star 1.5s infinite ease-in-out;
                color: var(--primary-color, #8B5CF6);
            }

            .loading-mystical .star:nth-child(2) { animation-delay: 0.3s; }
            .loading-mystical .star:nth-child(3) { animation-delay: 0.6s; }

            @keyframes loading-dots {
                0%, 80%, 100% { transform: scale(0); }
                40% { transform: scale(1); }
            }

            @keyframes loading-pulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.5); opacity: 0.5; }
            }

            @keyframes loading-star {
                0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
                50% { transform: scale(1.3) rotate(180deg); opacity: 0.5; }
            }

            /* Button Loading */
            .btn--loading {
                position: relative;
                pointer-events: none;
            }

            .btn__spinner {
                display: inline-block;
                width: 14px;
                height: 14px;
                border: 2px solid currentColor;
                border-right-color: transparent;
                border-radius: 50%;
                animation: btn-spin 0.75s linear infinite;
                margin-right: 8px;
            }

            @keyframes btn-spin {
                to { transform: rotate(360deg); }
            }

            /* Modal */
            .xingyu-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 10001;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .xingyu-modal--show {
                opacity: 1;
            }

            .xingyu-modal--hide {
                opacity: 0;
                pointer-events: none;
            }

            .xingyu-modal__overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.6);
                backdrop-filter: blur(4px);
            }

            .xingyu-modal__content {
                position: relative;
                background: var(--bg-card, rgba(30, 30, 50, 0.98));
                border-radius: 16px;
                padding: 24px;
                max-width: 400px;
                width: 90%;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
                transform: scale(0.9);
                transition: transform 0.3s ease;
            }

            .xingyu-modal--show .xingyu-modal__content {
                transform: scale(1);
            }

            .xingyu-modal__header {
                display: flex;
                align-items: center;
                gap: 12px;
                margin-bottom: 16px;
            }

            .xingyu-modal__icon {
                font-size: 1.5rem;
            }

            .xingyu-modal__title {
                margin: 0;
                font-size: 1.2rem;
                color: var(--text-primary, #fff);
            }

            .xingyu-modal__body {
                margin-bottom: 24px;
                color: var(--text-secondary, #aaa);
            }

            .xingyu-modal__footer {
                display: flex;
                gap: 12px;
                justify-content: flex-end;
            }

            /* Empty State */
            .xingyu-empty {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 48px 24px;
                text-align: center;
            }

            .xingyu-empty__icon {
                font-size: 4rem;
                margin-bottom: 16px;
                opacity: 0.6;
            }

            .xingyu-empty__title {
                margin: 0 0 8px;
                font-size: 1.2rem;
                color: var(--text-primary, #fff);
            }

            .xingyu-empty__desc {
                margin: 0;
                font-size: 0.95rem;
                color: var(--text-muted, #888);
            }

            /* Mobile */
            @media (max-width: 480px) {
                .xingyu-toast-container {
                    left: 16px;
                    right: 16px;
                }

                .xingyu-toast {
                    max-width: none;
                }

                .xingyu-modal__content {
                    width: 95%;
                    padding: 20px;
                }
            }
        `;

        document.head.appendChild(styles);
    }

    // 自动注入样式
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectStyles);
    } else {
        injectStyles();
    }

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        // Toast
        toast,
        hideToast,
        toastSuccess,
        toastWarning,
        toastError,
        toastInfo,
        // 兼容旧接口
        showToast: toast,

        // Loading
        showLoading,
        hideLoading,
        setButtonLoading,

        // Modal
        confirm,

        // Empty
        showEmpty,

        // 常量
        TOAST_TYPES
    };
})();

// 全局便捷方法
window.showToast = Xingyu.UI.showToast;
window.showLoading = Xingyu.UI.showLoading;
window.hideLoading = Xingyu.UI.hideLoading;
window.toastSuccess = Xingyu.UI.toastSuccess;
window.toastWarning = Xingyu.UI.toastWarning;
window.toastError = Xingyu.UI.toastError;
window.toastInfo = Xingyu.UI.toastInfo;
