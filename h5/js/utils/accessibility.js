/**
 * 星语H5 - 无障碍访问模块
 * @version v2.3.0
 * @description 增强无障碍访问体验
 */

(function(window) {
    'use strict';

    // ============================================
    // 配置
    // ============================================
    const CONFIG = {
        FOCUS_VISIBLE_CLASS: 'focus-visible',
        SKIP_LINK_ID: 'skip-to-content',
        HIGH_CONTRAST_CLASS: 'high-contrast',
        REDUCED_MOTION_CLASS: 'reduced-motion'
    };

    // ============================================
    // 状态
    // ============================================
    let isHighContrast = false;
    let isReducedMotion = false;

    // ============================================
    // 初始化
    // ============================================

    /**
     * 初始化无障碍功能
     */
    function init() {
        detectUserPreferences();
        setupKeyboardNavigation();
        setupFocusIndicator();
        setupSkipLinks();
        setupAriaLive();
        enhanceFormAccessibility();
        setupScreenReaderOptimizations();

        console.log('[A11y] 无障碍模块已初始化');
    }

    /**
     * 检测用户偏好
     */
    function detectUserPreferences() {
        // 检测高对比度偏好
        if (window.matchMedia('(prefers-contrast: more)').matches) {
            enableHighContrast();
        }

        // 检测减少动画偏好
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            enableReducedMotion();
        }

        // 监听偏好变化
        window.matchMedia('(prefers-contrast: more)').addEventListener('change', e => {
            if (e.matches) {
                enableHighContrast();
            } else {
                disableHighContrast();
            }
        });

        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
            if (e.matches) {
                enableReducedMotion();
            } else {
                disableReducedMotion();
            }
        });
    }

    // ============================================
    // 键盘导航
    // ============================================

    /**
     * 设置键盘导航
     */
    function setupKeyboardNavigation() {
        // 焦点陷阱管理
        const focusTraps = new Map();

        // 全局键盘事件
        document.addEventListener('keydown', e => {
            // ESC键关闭模态框
            if (e.key === 'Escape') {
                const modal = document.querySelector('.modal.show, .popup.show, [role="dialog"][aria-hidden="false"]');
                if (modal) {
                    const closeBtn = modal.querySelector('[data-close], .close-btn, [aria-label="关闭"]');
                    if (closeBtn) closeBtn.click();
                }
            }

            // Tab键导航增强
            if (e.key === 'Tab') {
                document.body.classList.add(CONFIG.FOCUS_VISIBLE_CLASS);
            }
        });

        // 鼠标点击时移除焦点指示器
        document.addEventListener('mousedown', () => {
            document.body.classList.remove(CONFIG.FOCUS_VISIBLE_CLASS);
        });

        // 保存焦点陷阱引用
        window.__focusTraps = focusTraps;
    }

    /**
     * 创建焦点陷阱
     */
    function createFocusTrap(container) {
        const focusableElements = container.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        function trapFocus(e) {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    lastElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastElement) {
                    firstElement.focus();
                    e.preventDefault();
                }
            }
        }

        container.addEventListener('keydown', trapFocus);
        return { trap: trapFocus, elements: focusableElements };
    }

    // ============================================
    // 焦点指示器
    // ============================================

    /**
     * 设置焦点指示器样式
     */
    function setupFocusIndicator() {
        const style = document.createElement('style');
        style.textContent = `
            /* 焦点可见性样式 */
            .${CONFIG.FOCUS_VISIBLE_CLASS} *:focus {
                outline: 2px solid var(--primary-color, #6366f1) !important;
                outline-offset: 2px !important;
            }

            /* 高对比度模式 */
            .${CONFIG.HIGH_CONTRAST_CLASS} {
                --text-primary: #ffffff;
                --text-secondary: #e0e0e0;
                --bg-primary: #000000;
                --bg-secondary: #1a1a1a;
            }

            .${CONFIG.HIGH_CONTRAST_CLASS} *:focus {
                outline: 3px solid #ffff00 !important;
                outline-offset: 2px !important;
            }

            /* 减少动画模式 */
            .${CONFIG.REDUCED_MOTION_CLASS} *,
            .${CONFIG.REDUCED_MOTION_CLASS} *::before,
            .${CONFIG.REDUCED_MOTION_CLASS} *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }

            /* 跳转链接 */
            .skip-link {
                position: absolute;
                top: -100%;
                left: 0;
                padding: 1rem;
                background: var(--primary-color, #6366f1);
                color: white;
                text-decoration: none;
                z-index: 100000;
                transition: top 0.3s;
            }

            .skip-link:focus {
                top: 0;
            }
        `;
        document.head.appendChild(style);
    }

    // ============================================
    // 跳转链接
    // ============================================

    /**
     * 设置跳转到主内容的链接
     */
    function setupSkipLinks() {
        // 检查是否已有跳转链接
        if (document.getElementById(CONFIG.SKIP_LINK_ID)) return;

        // 创建跳转链接
        const skipLink = document.createElement('a');
        skipLink.id = CONFIG.SKIP_LINK_ID;
        skipLink.className = 'skip-link';
        skipLink.href = '#main-content';
        skipLink.textContent = '跳转到主要内容';

        // 插入到body开头
        document.body.insertBefore(skipLink, document.body.firstChild);

        // 确保有main-content目标
        const main = document.querySelector('main, .main-content, #main');
        if (main && !main.id) {
            main.id = 'main-content';
        }
    }

    // ============================================
    // ARIA Live区域
    // ============================================

    /**
     * 设置ARIA Live区域用于动态内容通知
     */
    function setupAriaLive() {
        // 创建全局通知区域
        if (!document.getElementById('aria-live-region')) {
            const liveRegion = document.createElement('div');
            liveRegion.id = 'aria-live-region';
            liveRegion.setAttribute('role', 'status');
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            liveRegion.className = 'sr-only';
            liveRegion.style.cssText = `
                position: absolute;
                width: 1px;
                height: 1px;
                margin: -1px;
                padding: 0;
                overflow: hidden;
                clip: rect(0, 0, 0, 0);
                border: 0;
            `;
            document.body.appendChild(liveRegion);
        }
    }

    /**
     * 向屏幕阅读器发送通知
     */
    function announce(message, priority = 'polite') {
        let region = document.getElementById('aria-live-region');

        // 如果是紧急消息，创建assertive区域
        if (priority === 'assertive' && !document.getElementById('aria-live-alert')) {
            region = document.createElement('div');
            region.id = 'aria-live-alert';
            region.setAttribute('role', 'alert');
            region.setAttribute('aria-live', 'assertive');
            region.className = 'sr-only';
            region.style.cssText = `
                position: absolute;
                width: 1px;
                height: 1px;
                margin: -1px;
                padding: 0;
                overflow: hidden;
                clip: rect(0, 0, 0, 0);
                border: 0;
            `;
            document.body.appendChild(region);
        }

        if (region) {
            // 清空后设置新消息，确保被读取
            region.textContent = '';
            setTimeout(() => {
                region.textContent = message;
            }, 100);
        }
    }

    // ============================================
    // 表单无障碍增强
    // ============================================

    /**
     * 增强表单无障碍
     */
    function enhanceFormAccessibility() {
        // 为所有input添加label关联检查
        document.querySelectorAll('input, select, textarea').forEach(input => {
            // 检查是否有label
            const hasLabel = input.id && document.querySelector(`label[for="${input.id}"]`);
            const hasAriaLabel = input.getAttribute('aria-label');
            const hasAriaLabelledby = input.getAttribute('aria-labelledby');

            if (!hasLabel && !hasAriaLabel && !hasAriaLabelledby) {
                console.warn('[A11y] Input missing label:', input);
            }

            // 为必填项添加aria-required
            if (input.hasAttribute('required')) {
                input.setAttribute('aria-required', 'true');
            }

            // 添加错误提示关联
            const errorId = input.getAttribute('aria-describedby');
            if (!errorId && input.classList.contains('error')) {
                const errorEl = input.nextElementSibling;
                if (errorEl && errorEl.classList.contains('error-message')) {
                    errorEl.id = errorEl.id || `error-${Date.now()}`;
                    input.setAttribute('aria-describedby', errorEl.id);
                    input.setAttribute('aria-invalid', 'true');
                }
            }
        });
    }

    // ============================================
    // 屏幕阅读器优化
    // ============================================

    /**
     * 屏幕阅读器优化
     */
    function setupScreenReaderOptimizations() {
        // 为图标按钮添加aria-label
        document.querySelectorAll('button:empty, button:not(:has(text))').forEach(btn => {
            const icon = btn.querySelector('i, svg, img');
            if (icon && !btn.getAttribute('aria-label')) {
                const alt = icon.getAttribute('alt') || icon.getAttribute('aria-label') || btn.title;
                if (alt) {
                    btn.setAttribute('aria-label', alt);
                }
            }
        });

        // 为装饰性图片添加空alt
        document.querySelectorAll('img[role="presentation"], img.decorative').forEach(img => {
            img.alt = '';
        });

        // 确保所有交互元素可被焦点访问
        document.querySelectorAll('[onclick]').forEach(el => {
            if (!el.hasAttribute('tabindex') && !el.matches('button, a, input, select, textarea')) {
                el.setAttribute('tabindex', '0');
                el.setAttribute('role', 'button');
            }
        });
    }

    // ============================================
    // 高对比度模式
    // ============================================

    function enableHighContrast() {
        document.body.classList.add(CONFIG.HIGH_CONTRAST_CLASS);
        isHighContrast = true;
        announce('已启用高对比度模式');
    }

    function disableHighContrast() {
        document.body.classList.remove(CONFIG.HIGH_CONTRAST_CLASS);
        isHighContrast = false;
    }

    function toggleHighContrast() {
        if (isHighContrast) {
            disableHighContrast();
        } else {
            enableHighContrast();
        }
        return isHighContrast;
    }

    // ============================================
    // 减少动画模式
    // ============================================

    function enableReducedMotion() {
        document.body.classList.add(CONFIG.REDUCED_MOTION_CLASS);
        isReducedMotion = true;
    }

    function disableReducedMotion() {
        document.body.classList.remove(CONFIG.REDUCED_MOTION_CLASS);
        isReducedMotion = false;
    }

    // ============================================
    // 导出
    // ============================================
    window.A11y = {
        init: init,
        announce: announce,
        createFocusTrap: createFocusTrap,
        toggleHighContrast: toggleHighContrast,
        enableHighContrast: enableHighContrast,
        disableHighContrast: disableHighContrast,
        enableReducedMotion: enableReducedMotion,
        disableReducedMotion: disableReducedMotion,
        isHighContrast: () => isHighContrast,
        isReducedMotion: () => isReducedMotion
    };

    // 兼容Xingyu命名空间
    if (window.Xingyu) {
        window.Xingyu.A11y = window.A11y;
    }

    // 自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})(window);
