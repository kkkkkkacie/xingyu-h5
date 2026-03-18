/**
 * 星语App - 安全模块
 * 提供输入验证、数据加密、XSS防护等安全功能
 * 版本: 1.0.0
 * 更新: 2026-03-17
 */

// ========== 输入验证 ==========

/**
 * 验证日期格式和范围
 * @param {string} dateStr - 日期字符串 (YYYY-MM-DD)
 * @returns {object} {valid: boolean, error: string}
 */
function validateDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') {
        return { valid: false, error: '请选择有效的日期' };
    }

    // 检查格式
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateStr)) {
        return { valid: false, error: '日期格式不正确，请使用YYYY-MM-DD格式' };
    }

    // 解析日期
    const parts = dateStr.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);

    // 检查年份范围 (1900-当前年份)
    const currentYear = new Date().getFullYear();
    if (year < 1900 || year > currentYear) {
        return { valid: false, error: `年份必须在1900年至${currentYear}年之间` };
    }

    // 检查月份
    if (month < 1 || month > 12) {
        return { valid: false, error: '月份必须在1-12之间' };
    }

    // 检查日期
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    // 闰年判断
    const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    const maxDays = month === 2 && isLeapYear ? 29 : daysInMonth[month - 1];

    if (day < 1 || day > maxDays) {
        return { valid: false, error: `${month}月最多有${maxDays}天` };
    }

    // 检查日期是否为未来日期
    const inputDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (inputDate > today) {
        return { valid: false, error: '生日不能是未来日期' };
    }

    return { valid: true, error: null };
}

/**
 * 验证性别
 * @param {string} gender - 性别 ('男' 或 '女')
 * @returns {object} {valid: boolean, error: string}
 */
function validateGender(gender) {
    const validGenders = ['男', '女'];
    if (!gender || !validGenders.includes(gender)) {
        return { valid: false, error: '请选择有效的性别' };
    }
    return { valid: true, error: null };
}

/**
 * 验证出生时辰
 * @param {string} hour - 时辰值 (0-11 或空字符串)
 * @returns {object} {valid: boolean, error: string}
 */
function validateBirthHour(hour) {
    if (hour === '') {
        return { valid: true, error: null }; // 空值有效（不知道时辰）
    }

    const hourNum = parseInt(hour, 10);
    if (isNaN(hourNum) || hourNum < 0 || hourNum > 11) {
        return { valid: false, error: '请选择有效的出生时辰' };
    }

    return { valid: true, error: null };
}

/**
 * 验证文本输入（防止XSS）
 * @param {string} text - 输入文本
 * @param {object} options - 选项 {maxLength: number, allowEmpty: boolean}
 * @returns {object} {valid: boolean, error: string, sanitized: string}
 */
function validateText(text, options = {}) {
    const { maxLength = 500, allowEmpty = false } = options;

    if (!text || text.trim() === '') {
        if (allowEmpty) {
            return { valid: true, error: null, sanitized: '' };
        }
        return { valid: false, error: '输入不能为空', sanitized: '' };
    }

    // 检查长度
    if (text.length > maxLength) {
        return { valid: false, error: `输入不能超过${maxLength}个字符`, sanitized: '' };
    }

    // 过滤危险字符
    const sanitized = sanitizeHTML(text);

    return { valid: true, error: null, sanitized };
}

/**
 * 验证用户信息对象
 * @param {object} userInfo - 用户信息 {birthDate, gender, birthHour}
 * @returns {object} {valid: boolean, errors: array, sanitized: object}
 */
function validateUserInfo(userInfo) {
    const errors = [];
    const sanitized = { ...userInfo };

    // 验证生日
    const dateResult = validateDate(userInfo.birthDate);
    if (!dateResult.valid) {
        errors.push(dateResult.error);
    }

    // 验证性别
    const genderResult = validateGender(userInfo.gender);
    if (!genderResult.valid) {
        errors.push(genderResult.error);
    }

    // 验证时辰
    const hourResult = validateBirthHour(userInfo.birthHour);
    if (!hourResult.valid) {
        errors.push(hourResult.error);
    }

    return {
        valid: errors.length === 0,
        errors,
        sanitized
    };
}

// ========== XSS防护 ==========

/**
 * HTML转义（防止XSS攻击）
 * @param {string} str - 需要转义的字符串
 * @returns {string} 转义后的安全字符串
 */
function escapeHTML(str) {
    if (!str || typeof str !== 'string') return '';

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

/**
 * 清理HTML（移除危险标签和属性）
 * @param {string} html - HTML字符串
 * @returns {string} 清理后的安全HTML
 */
function sanitizeHTML(html) {
    if (!html || typeof html !== 'string') return '';

    // 移除<script>标签及其内容
    let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

    // 移除事件处理器（onclick, onmessage--error等）
    sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
    sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '');

    // 移除javascript:协议
    sanitized = sanitized.replace(/javascript:/gi, '');

    // 移除style标签中的expression
    sanitized = sanitized.replace(/expression\s*\([^)]*\)/gi, '');

    return sanitized;
}

/**
 * 安全地设置元素的HTML内容
 * @param {HTMLElement} element - 目标元素
 * @param {string} html - HTML内容
 */
function setSafeHTML(element, html) {
    if (!element || !html) return;
    element.innerHTML = sanitizeHTML(html);
}

// ========== 数据加密（简单版本） ==========

/**
 * 简单的数据混淆（用于localStorage，非真正加密）
 * 注意：这不能替代真正的加密，仅用于防止 casual snooping
 * @param {string} data - 需要混淆的数据
 * @returns {string} Base64编码的混淆数据
 */
function obfuscateData(data) {
    try {
        // 使用Base64 + 简单XOR混淆
        const key = 'xingyu-2026';
        let result = '';

        for (let i = 0; i < data.length; i++) {
            result += String.fromCharCode(
                data.charCodeAt(i) ^ key.charCodeAt(i % key.length)
            );
        }

        return btoa(unescape(encodeURIComponent(result)));
    } catch (e) {
        console.error('Data obfuscation error:', e);
        return data; // 失败时返回原数据
    }
}

/**
 * 解混淆数据
 * @param {string} obfuscatedData - 混淆的数据
 * @returns {string} 原始数据
 */
function deobfuscateData(obfuscatedData) {
    try {
        const decoded = decodeURIComponent(escape(atob(obfuscatedData)));
        const key = 'xingyu-2026';
        let result = '';

        for (let i = 0; i < decoded.length; i++) {
            result += String.fromCharCode(
                decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length)
            );
        }

        return result;
    } catch (e) {
        console.error('Data deobfuscation error:', e);
        return obfuscatedData; // 失败时返回原数据
    }
}

/**
 * 安全地保存数据到localStorage
 * @param {string} key - 键名
 * @param {any} value - 值（将被JSON序列化）
 * @param {boolean} encrypt - 是否混淆（默认false）
 */
function saveSecureData(key, value, encrypt = false) {
    try {
        const jsonStr = JSON.stringify(value);
        const dataToSave = encrypt ? obfuscateData(jsonStr) : jsonStr;

        localStorage.setItem(key, dataToSave);
        return true;
    } catch (e) {
        console.error('Secure save error:', e);
        return false;
    }
}

/**
 * 安全地从localStorage读取数据
 * @param {string} key - 键名
 * @param {boolean} decrypt - 是否解混淆（默认false）
 * @returns {any} 解析后的数据
 */
function getSecureData(key, decrypt = false) {
    try {
        const data = localStorage.getItem(key);
        if (!data) return null;

        const jsonStr = decrypt ? deobfuscateData(data) : data;
        return JSON.parse(jsonStr);
    } catch (e) {
        console.error('Secure read error:', e);
        return null;
    }
}

// ========== CSP策略生成 ==========

/**
 * 生成CSP meta标签
 * @returns {string} CSP meta标签HTML
 */
function generateCSPTag() {
    const cspPolicy = [
        "default-src 'self'",           // 默认只允许同源
        "script-src 'self' 'unsafe-inline'", // 允许内联脚本（为了兼容）
        "style-src 'self' 'unsafe-inline'",  // 允许内联样式
        "img-src 'self' data: https:",   // 允许图片
        "font-src 'self' data:",         // 允许字体
        "connect-src 'self'",            // 限制API调用
        "frame-src 'none'",              // 禁止iframe
        "object-src 'none'",             // 禁止插件
        "base-uri 'self'",               // 限制<base>标签
        "form-action 'self'"             // 限制表单提交
    ].join('; ');

    return `<meta http-equiv="Content-Security-Policy" content="${cspPolicy}">`;
}

// ========== HTTPS强制跳转 ==========

/**
 * 检查是否使用HTTPS，如果不是则跳转
 * 注意：仅在HTTPS环境下有效
 */
function enforceHTTPS() {
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        // 检查是否支持HTTPS
        if (location.port !== '') {
            // 开发环境，不强制跳转
            return;
        }

        // 生产环境，强制跳转到HTTPS
        const httpsUrl = `https:${location.href.substring(location.protocol.length)}`;
        // 注意：这里不直接跳转，而是给出建议
        console.warn('建议使用HTTPS访问：', httpsUrl);
    }
}

// ========== 防止点击劫持 ==========

/**
 * 设置防点击劫持头（通过meta标签模拟）
 */
function preventClickjacking() {
    // 由于无法在客户端设置真实HTTP头，这里仅作提示
    // 实际应在服务器配置：X-Frame-Options: DENY
    const metaTag = document.createElement('meta');
    metaTag.httpEquiv = 'X-Frame-Options';
    metaTag.content = 'DENY';
    document.head.appendChild(metaTag);
}

// ========== 安全检测 ==========

/**
 * 检测浏览器是否支持必要的安全特性
 * @returns {object} 检测结果
 */
function checkSecuritySupport() {
    return {
        localStorage: (() => {
            try {
                localStorage.setItem('test', 'test');
                localStorage.removeItem('test');
                return true;
            } catch (e) {
                return false;
            }
        })(),
        https: location.protocol === 'https:',
        cookies: navigator.cookieEnabled,
        doNotTrack: navigator.doNotTrack === '1' || window.doNotTrack === '1'
    };
}

// ========== 初始化 ==========

/**
 * 初始化安全模块
 */
function initSecurity() {
    // 生成并插入CSP meta标签
    // const cspTag = generateCSPTag();
    // document.head.insertAdjacentHTML('afterbegin', cspTag);

    // 强制HTTPS（生产环境）
    enforceHTTPS();

    // 防止点击劫持
    preventClickjacking();

    // 检测安全支持
    const securityCheck = checkSecuritySupport();
    if (!securityCheck.localStorage) {
        console.warn('LocalStorage不可用，部分功能可能受限');
    }

    if (!securityCheck.https && location.hostname !== 'localhost') {
        console.warn('建议使用HTTPS访问以保护数据安全');
    }
}

// 页面加载时自动初始化
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSecurity);
    } else {
        initSecurity();
    }
}

// ========== 导出（用于模块化） ==========

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateDate,
        validateGender,
        validateBirthHour,
        validateText,
        validateUserInfo,
        escapeHTML,
        sanitizeHTML,
        setSafeHTML,
        obfuscateData,
        deobfuscateData,
        saveSecureData,
        getSecureData,
        generateCSPTag,
        enforceHTTPS,
        preventClickjacking,
        checkSecuritySupport,
        initSecurity
    };
}

// 浏览器环境：暴露到全局
if (typeof window !== 'undefined') {
    // 暴露验证函数
    window.validateDate = validateDate;
    window.validateGender = validateGender;
    window.validateBirthHour = validateBirthHour;
    window.validateText = validateText;
    window.validateUserInfo = validateUserInfo;

    // 暴露XSS防护函数
    window.escapeHTML = escapeHTML;
    window.sanitizeHTML = sanitizeHTML;
    window.setSafeHTML = setSafeHTML;

    // 暴露加密函数
    window.obfuscateData = obfuscateData;
    window.deobfuscateData = deobfuscateData;
    window.saveSecureData = saveSecureData;
    window.getSecureData = getSecureData;

    // 暴露安全策略函数
    window.generateCSPTag = generateCSPTag;
    window.enforceHTTPS = enforceHTTPS;
    window.preventClickjacking = preventClickjacking;
    window.checkSecuritySupport = checkSecuritySupport;
    window.initSecurity = initSecurity;
}
