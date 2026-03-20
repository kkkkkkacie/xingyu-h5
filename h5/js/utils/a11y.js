/**
 * 星语H5 - 无障碍支持模块
 * @version 1.0.0
 * @description 提供ARIA标签、键盘导航、屏幕阅读器支持
 */

(function () {
    'use strict';

    // ============================================
    // 配置
    // ============================================
    const CONFIG = {
        focusOutlineClass: 'a11y-focus-visible',
        skipLinkId: 'a11y-skip-link',
        highContrastClass: 'a11y-high-contrast',
        largeTextClass: 'a11y-large-text'
    };

    // ============================================
    // 初始化无障碍功能
    // ============================================
    function init() {
        addSkipLink();
        enhanceKeyboardNavigation();
        enhanceFormLabels();
        enhanceButtons();
        enhanceModalAccessibility();
        addAriaLiveRegion();
        setupFocusIndicator();
        loadAccessibilityPreferences();

        console.log('[A11Y] 无障碍模块已初始化');
    }

    // ============================================
    // 添加跳转链接
    // ============================================
    function addSkipLink() {
        // 检查是否已存在
        if (document.getElementById(CONFIG.skipLinkId)) return;

        const skipLink = document.createElement('a');
        skipLink.id = CONFIG.skipLinkId;
        skipLink.href = '#main';
        skipLink.textContent = '跳到主要内容';
        skipLink.style.cssText = `
            position: fixed;
            top: -100px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--primary-color, #6366f1);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            z-index: 10000;
            text-decoration: none;
            font-weight: 600;
            transition: top 0.3s ease;
        `;

        // 获得焦点时显示
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '10px';
        });
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-100px';
        });

        document.body.insertBefore(skipLink, document.body.firstChild);

        // 确保main元素有正确的id
        const main = document.querySelector('main');
        if (main && !main.id) {
            main.id = 'main';
        }
    }

    // ============================================
    // 增强键盘导航
    // ============================================
    function enhanceKeyboardNavigation() {
        // 为工具卡片添加键盘支持
        document.querySelectorAll('.tool-card').forEach((card, index) => {
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');

            // 添加键盘说明
            card.setAttribute('aria-describedby', `tool-desc-${index}`);
            const desc = card.querySelector('.tool-card__desc');
            if (desc) {
                desc.id = `tool-desc-${index}`;
            }

            // Enter和Space键触发点击
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const link = card.querySelector('a');
                    if (link) link.click();
                }
            });
        });

        // 为按钮添加键盘支持
        document.querySelectorAll('.btn, .button, button').forEach(btn => {
            if (!btn.hasAttribute('tabindex')) {
                btn.setAttribute('tabindex', '0');
            }
        });

        // 添加全局键盘快捷键
        document.addEventListener('keydown', (e) => {
            // Alt+1: 跳转到主要内容
            if (e.altKey && e.key === '1') {
                e.preventDefault();
                const main = document.querySelector('main');
                if (main) {
                    main.focus();
                    main.scrollIntoView({ behavior: 'smooth' });
                }
            }
            // Alt+2: 跳转到工具区
            if (e.altKey && e.key === '2') {
                e.preventDefault();
                const tools = document.querySelector('#tools');
                if (tools) {
                    tools.focus();
                    tools.scrollIntoView({ behavior: 'smooth' });
                }
            }
            // Alt+T: 切换主题
            if (e.altKey && e.key === 't') {
                e.preventDefault();
                if (window.Xingyu && window.Xingyu.Theme) {
                    window.Xingyu.Theme.toggleSelector();
                }
            }
            // Escape: 关闭弹窗
            if (e.key === 'Escape') {
                closeTopModal();
            }
        });
    }

    // ============================================
    // 增强表单标签
    // ============================================
    function enhanceFormLabels() {
        document.querySelectorAll('input, select, textarea').forEach(input => {
            // 确保每个输入框有关联的标签
            const id = input.id;
            if (!id) return;

            const label = document.querySelector(`label[for="${id}"]`);
            if (!label) {
                // 尝试找到相邻的标签文本
                const parent = input.closest('.input-group');
                if (parent) {
                    const labelText = parent.querySelector('label');
                    if (labelText && !labelText.getAttribute('for')) {
                        labelText.setAttribute('for', id);
                    }
                }
            }

            // 添加aria-required
            if (input.hasAttribute('required')) {
                input.setAttribute('aria-required', 'true');
            }

            // 添加aria-invalid支持
            input.addEventListener('invalid', () => {
                input.setAttribute('aria-invalid', 'true');
            });
            input.addEventListener('input', () => {
                if (input.validity.valid) {
                    input.removeAttribute('aria-invalid');
                }
            });
        });
    }

    // ============================================
    // 增强按钮无障碍
    // ============================================
    function enhanceButtons() {
        document.querySelectorAll('.btn, .button, button').forEach(btn => {
            // 确保按钮有可访问的名称
            if (!btn.textContent.trim() && !btn.getAttribute('aria-label')) {
                // 尝试从图标推断
                const icon = btn.querySelector('svg, img, .icon');
                if (icon) {
                    const alt = icon.getAttribute('alt') || icon.getAttribute('aria-label');
                    if (alt) {
                        btn.setAttribute('aria-label', alt);
                    }
                }
            }

            // 禁用状态
            if (btn.disabled || btn.classList.contains('disabled')) {
                btn.setAttribute('aria-disabled', 'true');
            }
        });
    }

    // ============================================
    // 弹窗无障碍增强
    // ============================================
    function enhanceModalAccessibility() {
        // 监听DOM变化，为新弹窗添加无障碍支持
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) {
                        // 检查是否是弹窗
                        if (isModal(node)) {
                            setupModalAccessibility(node);
                        }
                    }
                });
            });
        });

        observer.observe(document.body, { childList: true, subtree: true });

        // 处理现有弹窗
        document.querySelectorAll('[role="dialog"], .modal, .popup').forEach(setupModalAccessibility);
    }

    function isModal(el) {
        return el.hasAttribute('role') && el.getAttribute('role') === 'dialog' ||
               el.classList.contains('modal') ||
               el.classList.contains('popup') ||
               el.classList.contains('overlay');
    }

    function setupModalAccessibility(modal) {
        // 添加dialog角色
        if (!modal.hasAttribute('role')) {
            modal.setAttribute('role', 'dialog');
        }
        modal.setAttribute('aria-modal', 'true');

        // 添加标签
        const title = modal.querySelector('h1, h2, h3, .modal-title, .popup-title');
        if (title && !modal.getAttribute('aria-labelledby')) {
            const titleId = `modal-title-${Date.now()}`;
            title.id = titleId;
            modal.setAttribute('aria-labelledby', titleId);
        }

        // 保存焦点元素
        modal._previousFocus = document.activeElement;

        // 聚焦到弹窗内第一个可聚焦元素
        setTimeout(() => {
            const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (focusable) focusable.focus();
        }, 100);
    }

    function closeTopModal() {
        const modals = document.querySelectorAll('[role="dialog"], .modal, .popup');
        const topModal = modals[modals.length - 1];
        if (topModal) {
            // 查找关闭按钮
            const closeBtn = topModal.querySelector('.close, .modal-close, [data-close]');
            if (closeBtn) {
                closeBtn.click();
            } else {
                // 直接移除
                topModal.remove();
            }

            // 恢复焦点
            if (topModal._previousFocus) {
                topModal._previousFocus.focus();
            }
        }
    }

    // ============================================
    // 添加ARIA Live区域（用于动态内容通知）
    // ============================================
    function addAriaLiveRegion() {
        // 检查是否已存在
        if (document.getElementById('a11y-live-region')) return;

        const liveRegion = document.createElement('div');
        liveRegion.id = 'a11y-live-region';
        liveRegion.setAttribute('role', 'status');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        `;
        document.body.appendChild(liveRegion);
    }

    // ============================================
    // 屏幕阅读器通知
    // ============================================
    function announce(message) {
        const liveRegion = document.getElementById('a11y-live-region');
        if (liveRegion) {
            liveRegion.textContent = '';
            // 小延迟确保屏幕阅读器捕获变化
            setTimeout(() => {
                liveRegion.textContent = message;
            }, 100);
        }
    }

    // ============================================
    // 焦点指示器
    // ============================================
    function setupFocusIndicator() {
        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            /* 键盘焦点样式 */
            .${CONFIG.focusOutlineClass}:focus,
            .${CONFIG.focusOutlineClass}:focus-visible {
                outline: 3px solid var(--primary-color, #6366f1) !important;
                outline-offset: 2px !important;
            }

            /* 高对比度模式 */
            .${CONFIG.highContrastClass} {
                --text-primary: #000000 !important;
                --text-secondary: #333333 !important;
                --bg-primary: #FFFFFF !important;
                --bg-secondary: #F5F5F5 !important;
                --glass-border: #000000 !important;
            }

            .${CONFIG.highContrastClass} * {
                border-color: #000000 !important;
            }

            /* 大字体模式 */
            .${CONFIG.largeTextClass} {
                font-size: 120% !important;
            }

            .${CONFIG.largeTextClass} .tool-card__desc,
            .${CONFIG.largeTextClass} .section-subtitle {
                font-size: 1rem !important;
            }
        `;
        document.head.appendChild(style);

        // 检测键盘导航
        let usingKeyboard = false;
        document.addEventListener('keydown', () => {
            usingKeyboard = true;
            document.body.classList.add(CONFIG.focusOutlineClass);
        });
        document.addEventListener('mousedown', () => {
            usingKeyboard = false;
            document.body.classList.remove(CONFIG.focusOutlineClass);
        });
    }

    // ============================================
    // 无障碍偏好设置
    // ============================================
    function loadAccessibilityPreferences() {
        const prefs = JSON.parse(localStorage.getItem('xingyu:a11y') || '{}');

        if (prefs.highContrast) {
            document.documentElement.classList.add(CONFIG.highContrastClass);
        }
        if (prefs.largeText) {
            document.documentElement.classList.add(CONFIG.largeTextClass);
        }
    }

    function setPreference(key, value) {
        const prefs = JSON.parse(localStorage.getItem('xingyu:a11y') || '{}');
        prefs[key] = value;
        localStorage.setItem('xingyu:a11y', JSON.stringify(prefs));

        switch (key) {
            case 'highContrast':
                document.documentElement.classList.toggle(CONFIG.highContrastClass, value);
                break;
            case 'largeText':
                document.documentElement.classList.toggle(CONFIG.largeTextClass, value);
                break;
        }
    }

    function getPreferences() {
        return JSON.parse(localStorage.getItem('xingyu:a11y') || '{}');
    }

    // ============================================
    // 暴露API
    // ============================================
    window.Xingyu = window.Xingyu || {};
    window.Xingyu.A11y = {
        init,
        announce,
        setPreference,
        getPreferences,
        closeTopModal
    };

    // 自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
