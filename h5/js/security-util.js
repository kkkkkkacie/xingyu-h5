/**
 * 星语H5 - 安全工具模块
 *
 * 提供安全的数据处理和DOM操作方法，防止XSS攻击
 *
 * @module Xingyu.SecurityUtil
 * @version 1.0.0
 * @author 星语H5团队
 */

(function() {
    'use strict';

    // ==================== 配置 ====================

    const CONFIG = {
        // 默认允许的HTML标签
        ALLOWED_TAGS: [
            'p', 'span', 'strong', 'em', 'b', 'i',
            'u', 'br', 'hr', 'div', 'h1', 'h2', 'h3',
            'h4', 'h5', 'h6', 'ul', 'ol', 'li',
            'a', 'img', 'table', 'thead', 'tbody',
            'tr', 'td', 'th', 'blockquote', 'code', 'pre'
        ],

        // 默认允许的HTML属性
        ALLOWED_ATTR: [
            'href', 'src', 'alt', 'title', 'class',
            'id', 'style', 'target', 'rel', 'width',
            'height', 'data-*'
        ],

        // URL协议白名单
        ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i
    };

    // ==================== DOMPurify 集成 ====================

    let DOMPurify = null;

    /**
     * 初始化DOMPurify库
     * @private
     */
    function initDOMPurify() {
        if (DOMPurify) {
            return DOMPurify;
        }

        // 尝试从CDN加载
        if (typeof window.DOMPurify !== 'undefined') {
            DOMPurify = window.DOMPurify;
            return DOMPurify;
        }

        // 如果没有加载，记录警告
        if (typeof window !== 'undefined' && window.Xingyu && window.Xingyu.Logger) {
            window.Xingyu.Logger.warn('DOMPurify未加载，使用纯文本模式');
        }

        return null;
    }

    // ==================== HTML清理方法 ====================

    /**
     * 清理HTML字符串，防止XSS攻击
     * @param {string} dirty - 需要清理的HTML字符串
     * @param {Object} options - 清理选项
     * @returns {string} 清理后的安全HTML字符串
     *
     * @example
     * // 基本使用
     * const cleanHTML = Xingyu.SecurityUtil.sanitizeHTML('<script>alert("xss")</script><p>Hello</p>');
     * // 结果: '<p>Hello</p>'
     *
     * @example
     * // 自定义选项
     * const cleanHTML = Xingyu.SecurityUtil.sanitizeHTML(userInput, {
     *     ALLOWED_TAGS: ['p', 'br'],
     *     ALLOWED_ATTR: []
     * });
     */
    function sanitizeHTML(dirty, options = {}) {
        if (typeof dirty !== 'string') {
            return '';
        }

        const purify = initDOMPurify();

        // 如果DOMPurify可用，使用它清理
        if (purify) {
            const cleanOptions = {
                ALLOWED_TAGS: options.ALLOWED_TAGS || CONFIG.ALLOWED_TAGS,
                ALLOWED_ATTR: options.ALLOWED_ATTR || CONFIG.ALLOWED_ATTR,
                ALLOWED_URI_REGEXP: options.ALLOWED_URI_REGEXP || CONFIG.ALLOWED_URI_REGEXP,
                KEEP_CONTENT: true, // 保留内容
                RETURN_DOM: false,
                RETURN_DOM_FRAGMENT: false,
                RETURN_DOM_IMPORT: false,
                SANITIZE_DOM: true,
                SANITIZE_NAMED_PROPS: true,
                WHOLE_DOCUMENT: false
            };

            return purify.sanitize(dirty, cleanOptions);
        }

        // 如果DOMPurify不可用，返回纯文本
        return escapeHTML(dirty);
    }

    /**
     * 转义HTML特殊字符
     * @param {string} unsafe - 不安全的字符串
     * @returns {string} 转义后的安全字符串
     *
     * @example
     * const safe = Xingyu.SecurityUtil.escapeHTML('<script>alert("xss")</script>');
     * // 结果: '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
     */
    function escapeHTML(unsafe) {
        if (typeof unsafe !== 'string') {
            return '';
        }

        return unsafe
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // ==================== DOM操作方法 ====================

    /**
     * 安全地设置元素的innerHTML
     * @param {HTMLElement} element - 目标元素
     * @param {string} html - HTML字符串
     * @param {Object} options - 清理选项
     *
     * @example
     * Xingyu.SecurityUtil.setInnerHTML(
     *     document.getElementById('result'),
     *     userInput
     * );
     */
    function setInnerHTML(element, html, options = {}) {
        if (!element || typeof element.innerHTML !== 'string') {
            return;
        }

        const cleanHTML = sanitizeHTML(html, options);
        element.innerHTML = cleanHTML;
    }

    /**
     * 安全地插入HTML到元素
     * @param {HTMLElement} element - 目标元素
     * @param {string} position - 插入位置
     * @param {string} html - HTML字符串
     */
    function insertAdjacentHTML(element, position, html) {
        if (!element || typeof element.insertAdjacentHTML !== 'function') {
            return;
        }

        const validPositions = ['beforebegin', 'afterbegin', 'beforeend', 'afterend'];
        if (!validPositions.includes(position)) {
            position = 'beforeend';
        }

        const cleanHTML = sanitizeHTML(html);
        element.insertAdjacentHTML(position, cleanHTML);
    }

    /**
     * 安全地设置元素的文本内容
     * @param {HTMLElement} element - 目标元素
     * @param {string} text - 文本内容
     *
     * @example
     * Xingyu.SecurityUtil.setTextContent(
     *     document.getElementById('username'),
     *     userInput
     * );
     */
    function setTextContent(element, text) {
        if (!element) {
            return;
        }

        // textContent是安全的，不会执行HTML
        element.textContent = text;
    }

    // ==================== URL验证 ====================

    /**
     * 验证URL是否安全
     * @param {string} url - 需要验证的URL
     * @returns {boolean} 是否安全
     *
     * @example
     * if (Xingyu.SecurityUtil.isValidURL(userInput)) {
     *     window.location.href = userInput;
     * }
     */
    function isValidURL(url) {
        if (typeof url !== 'string') {
            return false;
        }

        try {
            const parsed = new URL(url);
            const safeProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
            return safeProtocols.includes(parsed.protocol);
        } catch (e) {
            return false;
        }
    }

    /**
     * 清理URL，移除危险的JavaScript代码
     * @param {string} url - 需要清理的URL
     * @returns {string|null} 清理后的URL，如果不安全返回null
     */
    function sanitizeURL(url) {
        if (!url || typeof url !== 'string') {
            return null;
        }

        // 检查javascript:伪协议
        if (url.trim().toLowerCase().indexOf('javascript:') === 0) {
            return null;
        }

        // 检查vbscript:伪协议
        if (url.trim().toLowerCase().indexOf('vbscript:') === 0) {
            return null;
        }

        // 检查data:伪协议（可能包含XSS）
        if (url.trim().toLowerCase().indexOf('data:') === 0) {
            return null;
        }

        return url;
    }

    // ==================== 属性操作 ====================

    /**
     * 安全地设置元素的属性
     * @param {HTMLElement} element - 目标元素
     * @param {string} attr - 属性名
     * @param {string} value - 属性值
     *
     * @example
     * Xingyu.SecurityUtil.setAttribute(
     *     document.getElementById('link'),
     *     'href',
     *     userInput
     * );
     */
    function setAttribute(element, attr, value) {
        if (!element || typeof element.setAttribute !== 'function') {
            return;
        }

        // 处理特殊的危险属性
        const dangerousAttrs = ['onload', 'onerror', 'onclick', 'onmouseover'];
        if (dangerousAttrs.includes(attr.toLowerCase())) {
            return; // 拒绝设置事件处理器属性
        }

        // 处理URL属性
        if (['href', 'src', 'action', 'formaction'].includes(attr.toLowerCase())) {
            const cleanURL = sanitizeURL(value);
            if (cleanURL) {
                element.setAttribute(attr, cleanURL);
            }
            return;
        }

        // 其他属性直接设置
        element.setAttribute(attr, value);
    }

    // ==================== 输入验证 ====================

    /**
     * 验证用户输入
     * @param {string} input - 用户输入
     * @param {Object} rules - 验证规则
     * @returns {Object} 验证结果 {valid: boolean, errors: string[]}
     *
     * @example
     * const result = Xingyu.SecurityUtil.validateInput(username, {
     *     maxLength: 20,
     *     minLength: 3,
     *     pattern: /^[a-zA-Z0-9_]+$/
     * });
     */
    function validateInput(input, rules = {}) {
        const errors = [];

        if (typeof input !== 'string') {
            return { valid: false, errors: ['输入必须是字符串'] };
        }

        // 最大长度
        if (rules.maxLength && input.length > rules.maxLength) {
            errors.push(`输入长度不能超过${rules.maxLength}个字符`);
        }

        // 最小长度
        if (rules.minLength && input.length < rules.minLength) {
            errors.push(`输入长度不能少于${rules.minLength}个字符`);
        }

        // 正则验证
        if (rules.pattern && !rules.pattern.test(input)) {
            errors.push(rules.patternError || '输入格式不正确');
        }

        // 禁止的字符串
        if (rules.forbidden && rules.forbidden.some(str => input.includes(str))) {
            errors.push('输入包含禁止的内容');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    // ==================== 内容安全策略 ====================

    /**
     * 检查字符串是否包含可疑内容
     * @param {string} str - 需要检查的字符串
     * @returns {boolean} 是否包含可疑内容
     */
    function containsSuspiciousContent(str) {
        if (typeof str !== 'string') {
            return false;
        }

        const suspiciousPatterns = [
            /<script/i,
            /javascript:/i,
            /on\w+\s*=/i,
            /<iframe/i,
            /<object/i,
            /<embed/i,
            /eval\s*\(/i,
            /expression\s*\(/i
        ];

        return suspiciousPatterns.some(pattern => pattern.test(str));
    }

    // ==================== 导出API ====================

    const SecurityUtil = {
        // HTML清理
        sanitizeHTML,
        escapeHTML,

        // DOM操作
        setInnerHTML,
        insertAdjacentHTML,
        setTextContent,

        // URL处理
        isValidURL,
        sanitizeURL,

        // 属性操作
        setAttribute,

        // 输入验证
        validateInput,

        // 内容检查
        containsSuspiciousContent,

        // 配置
        config: Object.freeze({
            ALLOWED_TAGS: [...CONFIG.ALLOWED_TAGS],
            ALLOWED_ATTR: [...CONFIG.ALLOWED_ATTR]
        })
    };

    // 导出到全局命名空间
    if (typeof window !== 'undefined') {
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.SecurityUtil = Object.freeze(SecurityUtil);
    }

    // 导出给Node.js（用于测试）
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = SecurityUtil;
    }

})();
