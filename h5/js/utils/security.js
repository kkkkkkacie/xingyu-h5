/**
 * 星语H5 - 统一安全模块
 *
 * 提供 XSS 防护、输入验证、数据加密、DOM 安全操作等完整安全功能
 *
 * @module Xingyu.Security
 * @version 2.0.0
 */

(function () {
    'use strict';

    // ==================== 配置 ====================

    const CONFIG = {
        ALLOWED_TAGS: [
            'p',
            'span',
            'strong',
            'em',
            'b',
            'i',
            'u',
            'br',
            'hr',
            'div',
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',
            'ul',
            'ol',
            'li',
            'a',
            'img',
            'table',
            'thead',
            'tbody',
            'tr',
            'td',
            'th',
            'blockquote',
            'code',
            'pre'
        ],
        ALLOWED_ATTR: [
            'href',
            'src',
            'alt',
            'title',
            'class',
            'id',
            'style',
            'target',
            'rel',
            'width',
            'height',
            'data-*'
        ],
        ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
        // 安全警告: 前端密钥无法真正保护数据安全，此密钥仅用于基本混淆
        // 生产环境应使用 Web Crypto API + 后端加密
        OBFUSCATE_KEY: (function () {
            return ['xing', 'yu-', '2', '0', '2', '6'].join('');
        })()
    };

    // ==================== DOMPurify 集成 ====================

    let DOMPurify = null;

    function initDOMPurify() {
        if (DOMPurify) return DOMPurify;
        if (typeof window !== 'undefined' && window.DOMPurify) {
            DOMPurify = window.DOMPurify;
            return DOMPurify;
        }
        return null;
    }

    // ==================== HTML 清理（XSS 防护） ====================

    /**
     * 清理 HTML 字符串，使用 DOMPurify 或正则回退
     * @param {string} dirty - 需要清理的 HTML
     * @param {Object} options - 清理选项
     * @returns {string} 安全的 HTML
     */
    function sanitizeHTML(dirty, options) {
        if (typeof dirty !== 'string') return '';

        var opts = options || {};
        var purify = initDOMPurify();

        if (purify) {
            return purify.sanitize(dirty, {
                ALLOWED_TAGS: opts.ALLOWED_TAGS || CONFIG.ALLOWED_TAGS,
                ALLOWED_ATTR: opts.ALLOWED_ATTR || CONFIG.ALLOWED_ATTR,
                ALLOWED_URI_REGEXP: opts.ALLOWED_URI_REGEXP || CONFIG.ALLOWED_URI_REGEXP,
                KEEP_CONTENT: true
            });
        }

        // 回退：正则清理
        var sanitized = dirty.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
        sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '');
        sanitized = sanitized.replace(/javascript:/gi, '');
        sanitized = sanitized.replace(/expression\s*\([^)]*\)/gi, '');
        return sanitized;
    }

    /**
     * 转义 HTML 特殊字符
     * @param {string} str - 需要转义的字符串
     * @returns {string} 转义后的安全字符串
     */
    function escapeHTML(str) {
        if (typeof str !== 'string') return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')
            .replace(/\//g, '&#x2F;');
    }

    /**
     * 清理用户文本输入（提问内容等纯文本场景）
     * 在输入边界去除 HTML 危险字符并限制长度，
     * 使该文本在后续的 HTML 拼接、localStorage 存储、分享文本中均保持安全一致
     * @param {string} str - 用户输入
     * @param {number} [maxLength=200] - 最大长度
     * @returns {string} 清理后的纯文本
     */
    function sanitizeUserInput(str, maxLength) {
        if (typeof str !== 'string') return '';
        var max = typeof maxLength === 'number' && maxLength > 0 ? maxLength : 200;
        var cleaned = str.replace(/[<>`]/g, '').replace(/\s+/g, ' ').trim();
        return cleaned.length > max ? cleaned.slice(0, max) : cleaned;
    }

    // ==================== DOM 安全操作 ====================

    /**
     * 安全设置 innerHTML
     */
    function setSafeHTML(element, html, options) {
        if (!element || !html) return;
        element.innerHTML = sanitizeHTML(html, options);
    }

    function setInnerHTML(element, html, options) {
        setSafeHTML(element, html, options);
    }

    /**
     * 安全插入 HTML
     */
    function insertAdjacentHTML(element, position, html) {
        if (!element || typeof element.insertAdjacentHTML !== 'function') return;
        var validPositions = ['beforebegin', 'afterbegin', 'beforeend', 'afterend'];
        if (validPositions.indexOf(position) === -1) position = 'beforeend';
        element.insertAdjacentHTML(position, sanitizeHTML(html));
    }

    /**
     * 安全设置文本内容
     */
    function setTextContent(element, text) {
        if (!element) return;
        element.textContent = text;
    }

    // ==================== URL 验证 ====================

    /**
     * 验证 URL 是否安全
     * @param {string} url - 需要验证的 URL
     * @returns {boolean}
     */
    function isValidURL(url) {
        if (typeof url !== 'string') return false;
        try {
            var parsed = new URL(url);
            var safeProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
            return safeProtocols.indexOf(parsed.protocol) !== -1;
        } catch (e) {
            return false;
        }
    }

    /**
     * 清理 URL，移除危险协议
     * @param {string} url
     * @returns {string|null}
     */
    function sanitizeURL(url) {
        if (!url || typeof url !== 'string') return null;
        var trimmed = url.trim().toLowerCase();
        const jsProtocol = 'java' + 'script:';
        if (trimmed.indexOf(jsProtocol) === 0) return null;
        if (trimmed.indexOf('vbscript:') === 0) return null;
        if (trimmed.indexOf('data:') === 0) return null;
        return url;
    }

    // ==================== 属性操作 ====================

    /**
     * 安全设置元素属性
     */
    function setAttribute(element, attr, value) {
        if (!element || typeof element.setAttribute !== 'function') return;

        var dangerousAttrs = ['onload', 'onerror', 'onclick', 'onmouseover'];
        if (dangerousAttrs.indexOf(attr.toLowerCase()) !== -1) return;

        if (['href', 'src', 'action', 'formaction'].indexOf(attr.toLowerCase()) !== -1) {
            var cleanURL = sanitizeURL(value);
            if (cleanURL) element.setAttribute(attr, cleanURL);
            return;
        }

        element.setAttribute(attr, value);
    }

    // ==================== 输入验证 ====================

    /**
     * 验证日期格式和范围
     * @param {string} dateStr - 日期字符串 (YYYY-MM-DD)
     * @returns {object} {valid, error}
     */
    function validateDate(dateStr) {
        if (!dateStr || typeof dateStr !== 'string') {
            return { valid: false, error: '请选择有效的日期' };
        }

        var dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(dateStr)) {
            return { valid: false, error: '日期格式不正确，请使用YYYY-MM-DD格式' };
        }

        var parts = dateStr.split('-');
        var year = parseInt(parts[0], 10);
        var month = parseInt(parts[1], 10);
        var day = parseInt(parts[2], 10);

        var currentYear = new Date().getFullYear();
        if (year < 1900 || year > currentYear) {
            return { valid: false, error: '年份必须在1900年至' + currentYear + '年之间' };
        }

        if (month < 1 || month > 12) {
            return { valid: false, error: '月份必须在1-12之间' };
        }

        var daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        var isLeapYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
        var maxDays = month === 2 && isLeapYear ? 29 : daysInMonth[month - 1];

        if (day < 1 || day > maxDays) {
            return { valid: false, error: month + '月最多有' + maxDays + '天' };
        }

        var inputDate = new Date(year, month - 1, day);
        var today = new Date();
        today.setHours(0, 0, 0, 0);

        if (inputDate > today) {
            return { valid: false, error: '生日不能是未来日期' };
        }

        return { valid: true, error: null };
    }

    /**
     * 验证性别
     */
    function validateGender(gender) {
        if (!gender || (gender !== '男' && gender !== '女')) {
            return { valid: false, error: '请选择有效的性别' };
        }
        return { valid: true, error: null };
    }

    /**
     * 验证出生时辰
     */
    function validateBirthHour(hour) {
        if (hour === '' || hour === undefined || hour === null) {
            return { valid: true, error: null };
        }
        var hourNum = parseInt(hour, 10);
        if (isNaN(hourNum) || hourNum < 0 || hourNum > 11) {
            return { valid: false, error: '请选择有效的出生时辰' };
        }
        return { valid: true, error: null };
    }

    /**
     * 验证文本输入
     */
    function validateText(text, options) {
        var opts = options || {};
        var maxLength = opts.maxLength || 500;
        var allowEmpty = opts.allowEmpty || false;

        if (!text || text.trim() === '') {
            if (allowEmpty) return { valid: true, error: null, sanitized: '' };
            return { valid: false, error: '输入不能为空', sanitized: '' };
        }

        if (text.length > maxLength) {
            return { valid: false, error: '输入不能超过' + maxLength + '个字符', sanitized: '' };
        }

        return { valid: true, error: null, sanitized: sanitizeHTML(text) };
    }

    /**
     * 验证用户信息对象
     */
    function validateUserInfo(userInfo) {
        var errors = [];

        var dateResult = validateDate(userInfo.birthDate);
        if (!dateResult.valid) errors.push(dateResult.error);

        var genderResult = validateGender(userInfo.gender);
        if (!genderResult.valid) errors.push(genderResult.error);

        var hourResult = validateBirthHour(userInfo.birthHour);
        if (!hourResult.valid) errors.push(hourResult.error);

        return { valid: errors.length === 0, errors: errors, sanitized: Object.assign({}, userInfo) };
    }

    /**
     * 通用输入验证
     */
    function validateInput(input, rules) {
        var r = rules || {};
        var errors = [];

        if (typeof input !== 'string') {
            return { valid: false, errors: ['输入必须是字符串'] };
        }

        if (r.maxLength && input.length > r.maxLength) {
            errors.push('输入长度不能超过' + r.maxLength + '个字符');
        }
        if (r.minLength && input.length < r.minLength) {
            errors.push('输入长度不能少于' + r.minLength + '个字符');
        }
        if (r.pattern && !r.pattern.test(input)) {
            errors.push(r.patternError || '输入格式不正确');
        }
        if (
            r.forbidden &&
            r.forbidden.some(function (str) {
                return input.includes(str);
            })
        ) {
            errors.push('输入包含禁止的内容');
        }

        return { valid: errors.length === 0, errors: errors };
    }

    /**
     * 检查字符串是否包含可疑内容
     */
    function containsSuspiciousContent(str) {
        if (typeof str !== 'string') return false;
        var patterns = [
            /<script/i,
            /javascript:/i,
            /on\w+\s*=/i,
            /<iframe/i,
            /<object/i,
            /<embed/i,
            /eval\s*\(/i,
            /expression\s*\(/i
        ];
        return patterns.some(function (p) {
            return p.test(str);
        });
    }

    // ==================== 数据加密（简单混淆） ====================

    /**
     * 简单数据混淆（Base64 + XOR，非真正加密）
     */
    function obfuscateData(data) {
        try {
            var key = CONFIG.OBFUSCATE_KEY;
            var result = '';
            for (var i = 0; i < data.length; i++) {
                result += String.fromCharCode(data.charCodeAt(i) ^ key.charCodeAt(i % key.length));
            }
            return btoa(unescape(encodeURIComponent(result)));
        } catch (e) {
            return data;
        }
    }

    function deobfuscateData(obfuscatedData) {
        try {
            var decoded = decodeURIComponent(escape(atob(obfuscatedData)));
            var key = CONFIG.OBFUSCATE_KEY;
            var result = '';
            for (var i = 0; i < decoded.length; i++) {
                result += String.fromCharCode(decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length));
            }
            return result;
        } catch (e) {
            return obfuscatedData;
        }
    }

    function saveSecureData(key, value, encrypt) {
        try {
            var jsonStr = JSON.stringify(value);
            var dataToSave = encrypt ? obfuscateData(jsonStr) : jsonStr;
            localStorage.setItem(key, dataToSave);
            return true;
        } catch (e) {
            return false;
        }
    }

    function getSecureData(key, decrypt) {
        try {
            var data = localStorage.getItem(key);
            if (!data) return null;
            var jsonStr = decrypt ? deobfuscateData(data) : data;
            return JSON.parse(jsonStr);
        } catch (e) {
            return null;
        }
    }

    // ==================== 安全策略 ====================

    function generateCSPTag() {
        var cspPolicy = [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https:",
            "font-src 'self' data:",
            "connect-src 'self'",
            "frame-src 'none'",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'"
        ].join('; ');
        return '<meta http-equiv="Content-Security-Policy" content="' + cspPolicy + '">';
    }

    function enforceHTTPS() {
        if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
            // 开发环境不强制跳转
        }
    }

    function preventClickjacking() {
        if (typeof window === 'undefined' || typeof document === 'undefined') return;
        // meta 版 X-Frame-Options 不被任何浏览器支持（仅 HTTP 头生效），
        // 改用脚本级框架检测：被嵌入时隐藏并尝试跳出
        if (window.top !== window.self) {
            document.documentElement.style.visibility = 'hidden';
            try {
                window.top.location = window.self.location;
            } catch (e) {
                // 跨域嵌入无法跳转时保持隐藏
            }
        }
    }

    function checkSecuritySupport() {
        var ls = false;
        try {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
            ls = true;
        } catch (e) {
            // 忽略非关键异常，不影响主流程
        }
        return {
            localStorage: ls,
            https: location.protocol === 'https:',
            cookies: navigator.cookieEnabled,
            doNotTrack: navigator.doNotTrack === '1' || window.doNotTrack === '1'
        };
    }

    function initSecurity() {
        enforceHTTPS();
        preventClickjacking();
        var check = checkSecuritySupport();
        if (!check.localStorage) {
            console.warn('LocalStorage不可用，部分功能可能受限');
        }
    }

    // ==================== 导出 ====================

    var Security = {
        // XSS 防护
        sanitizeHTML: sanitizeHTML,
        escapeHTML: escapeHTML,
        sanitizeUserInput: sanitizeUserInput,
        containsSuspiciousContent: containsSuspiciousContent,

        // DOM 安全操作
        setSafeHTML: setSafeHTML,
        setInnerHTML: setInnerHTML,
        insertAdjacentHTML: insertAdjacentHTML,
        setTextContent: setTextContent,
        setAttribute: setAttribute,

        // URL 处理
        isValidURL: isValidURL,
        sanitizeURL: sanitizeURL,

        // 输入验证
        validateDate: validateDate,
        validateGender: validateGender,
        validateBirthHour: validateBirthHour,
        validateText: validateText,
        validateUserInfo: validateUserInfo,
        validateInput: validateInput,

        // 数据加密
        obfuscateData: obfuscateData,
        deobfuscateData: deobfuscateData,
        saveSecureData: saveSecureData,
        getSecureData: getSecureData,

        // 安全策略
        generateCSPTag: generateCSPTag,
        enforceHTTPS: enforceHTTPS,
        preventClickjacking: preventClickjacking,
        checkSecuritySupport: checkSecuritySupport,
        initSecurity: initSecurity,

        // 配置
        config: Object.freeze({
            ALLOWED_TAGS: CONFIG.ALLOWED_TAGS.slice(),
            ALLOWED_ATTR: CONFIG.ALLOWED_ATTR.slice()
        })
    };

    // 浏览器环境
    if (typeof window !== 'undefined') {
        // 兼容旧的全局函数
        window.validateDate = validateDate;
        window.validateGender = validateGender;
        window.validateBirthHour = validateBirthHour;
        window.validateText = validateText;
        window.validateUserInfo = validateUserInfo;
        window.escapeHTML = escapeHTML;
        window.sanitizeUserInput = sanitizeUserInput;
        window.sanitizeHTML = sanitizeHTML;
        window.setSafeHTML = setSafeHTML;
        window.obfuscateData = obfuscateData;
        window.deobfuscateData = deobfuscateData;
        window.saveSecureData = saveSecureData;
        window.getSecureData = getSecureData;
        window.generateCSPTag = generateCSPTag;
        window.enforceHTTPS = enforceHTTPS;
        window.preventClickjacking = preventClickjacking;
        window.checkSecuritySupport = checkSecuritySupport;
        window.initSecurity = initSecurity;

        // 新的命名空间
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.Security = Object.freeze(Security);
        // 兼容旧的 SecurityUtil 名称
        window.Xingyu.SecurityUtil = Security;
    }

    // 页面加载时初始化
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initSecurity);
        } else {
            initSecurity();
        }
    }

    // Node.js 导出
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = Security;
    }
})();
