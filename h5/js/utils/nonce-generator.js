/**
 * 星语H5 - CSP Nonce工具
 * @version v2.3.0
 * @description 生成CSP nonce值，替代unsafe-inline
 */

(function(window) {
    'use strict';

    // ============================================
    // Nonce生成器
    // ============================================

    /**
     * 生成随机nonce值
     * @param {number} length - nonce长度
     * @returns {string} Base64编码的随机值
     */
    function generateNonce(length = 16) {
        const array = new Uint8Array(length);
        crypto.getRandomValues(array);
        return btoa(String.fromCharCode.apply(null, array));
    }

    /**
     * 为页面设置nonce
     */
    function initNonce() {
        const nonce = generateNonce();
        window.__CSP_NONCE__ = nonce;

        // 添加meta标签（如果需要动态更新CSP）
        const meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
        if (meta) {
            // 保留现有策略，但记录nonce供后续使用
            console.log('[CSP] Nonce generated:', nonce.substring(0, 8) + '...');
        }

        return nonce;
    }

    /**
     * 获取当前nonce
     */
    function getNonce() {
        if (!window.__CSP_NONCE__) {
            initNonce();
        }
        return window.__CSP_NONCE__;
    }

    /**
     * 安全执行内联脚本
     * @param {string} code - 脚本代码
     * @param {boolean} useNonce - 是否使用nonce
     */
    function executeInlineScript(code, useNonce = true) {
        const script = document.createElement('script');

        if (useNonce) {
            script.setAttribute('nonce', getNonce());
        }

        script.textContent = code;
        document.head.appendChild(script);
        script.remove();
    }

    /**
     * 安全设置事件处理
     * @param {HTMLElement} element - DOM元素
     * @param {string} event - 事件名
     * @param {string} handler - 处理函数代码
     */
    function setEventHandler(element, event, handler) {
        // 不使用inline事件处理，改用addEventListener
        const fn = new Function('event', handler);
        element.addEventListener(event, fn);
    }

    // ============================================
    // 内联脚本转换工具
    // ============================================

    /**
     * 将页面中的内联事件转换为事件监听
     * 用于迁移阶段，逐步移除inline事件处理
     */
    function convertInlineEvents() {
        const inlineEvents = ['onclick', 'onchange', 'onsubmit', 'onkeyup', 'onkeydown', 'onfocus', 'onblur'];

        inlineEvents.forEach(attr => {
            document.querySelectorAll(`[${attr}]`).forEach(element => {
                const code = element.getAttribute(attr);
                const eventName = attr.substring(2); // 去掉'on'

                // 创建安全的处理函数
                try {
                    const fn = new Function('event', code);
                    element.addEventListener(eventName, fn);
                    element.removeAttribute(attr);
                } catch (e) {
                    console.warn(`[CSP] Failed to convert ${attr}:`, e);
                }
            });
        });
    }

    // ============================================
    // 导出
    // ============================================
    window.CSPNonce = {
        generate: generateNonce,
        init: initNonce,
        get: getNonce,
        executeScript: executeInlineScript,
        setHandler: setEventHandler,
        convertInlineEvents: convertInlineEvents
    };

    // 兼容Xingyu命名空间
    if (window.Xingyu) {
        window.Xingyu.CSPNonce = window.CSPNonce;
    }

    // 自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNonce);
    } else {
        initNonce();
    }

})(window);
