/**
 * 星语 H5 - 公共 JavaScript
 * 提供通用函数和工具
 *
 * 依赖模块（按顺序加载）：
 * 1. shared-metadata.js - 公共元数据
 * 2. ui-helpers.js - UI辅助函数
 */

// ============================================
// 工具函数
// ============================================

/**
 * 格式化日期
 * @param {Date|string} date - 日期对象或日期字符串
 * @param {string} format - 格式化模板 (默认: 'YYYY-MM-DD')
 * @returns {string} 格式化后的日期字符串
 */
function formatDate(date, format = 'YYYY-MM-DD') {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    return format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day)
        .replace('HH', hours)
        .replace('mm', minutes)
        .replace('ss', seconds);
}

/**
 * 计算两个日期之间的天数差
 * @param {Date|string} date1 - 第一个日期
 * @param {Date|string} date2 - 第二个日期
 * @returns {number} 天数差
 */
function daysBetween(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * 农历转阳历（简化版，实际应使用专业库）
 * @param {number} lunarYear - 农历年
 * @param {number} lunarMonth - 农历月
 * @param {number} lunarDay - 农历日
 * @returns {Date} 阳历日期
 */
function lunarToSolar(lunarYear, lunarMonth, lunarDay) {
    // 这里应该使用专业的农历转换库
    // 简化版直接返回日期对象
    return new Date(lunarYear, lunarMonth - 1, lunarDay);
}

/**
 * 获取当前时辰
 * @param {Date} date - 日期对象
 * @returns {string} 时辰名称
 */
function getChineseHour(date = new Date()) {
    const hour = date.getHours();
    const hours = [
        { name: '子时', range: [23, 1] },
        { name: '丑时', range: [1, 3] },
        { name: '寅时', range: [3, 5] },
        { name: '卯时', range: [5, 7] },
        { name: '辰时', range: [7, 9] },
        { name: '巳时', range: [9, 11] },
        { name: '午时', range: [11, 13] },
        { name: '未时', range: [13, 15] },
        { name: '申时', range: [15, 17] },
        { name: '酉时', range: [17, 19] },
        { name: '戌时', range: [19, 21] },
        { name: '亥时', range: [21, 23] }
    ];

    for (const h of hours) {
        if (hour >= h.range[0] || hour < h.range[1]) {
            return h.name;
        }
    }
    return '子时';
}

// ============================================
// DOM 操作
// ============================================

/**
 * 显示元素
 * @param {string|HTMLElement} element - 元素选择器或元素对象
 */
function show(element) {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el) el.style.display = '';
}

/**
 * 隐藏元素
 * @param {string|HTMLElement} element - 元素选择器或元素对象
 */
function hide(element) {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el) el.style.display = 'none';
}

/**
 * 切换元素显示状态
 * @param {string|HTMLElement} element - 元素选择器或元素对象
 */
function toggle(element) {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el) {
        el.style.display = el.style.display === 'none' ? '' : 'none';
    }
}

/**
 * 设置元素内容（安全版本，防止XSS攻击）
 * @param {string|HTMLElement} element - 元素选择器或元素对象
 * @param {string} content - HTML内容
 */
function setHTML(element, content) {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (!el) return;

    // 使用安全方法设置HTML
    setSafeHTML(el, content);
}

/**
 * 设置元素文本
 * @param {string|HTMLElement} element - 元素选择器或元素对象
 * @param {string} text - 文本内容
 */
function setText(element, text) {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el) el.textContent = text;
}

// ============================================
// 本地存储
// ============================================
// 注意：saveData, getData, removeData 已移至 ui-helpers.js
// 如果需要使用，请确保在页面中引入 ui-helpers.js

// ============================================
// URL 参数
// ============================================

/**
 * 获取URL参数
 * @param {string} name - 参数名
 * @param {string} url - URL（可选，默认使用当前URL）
 * @returns {string|null} 参数值
 */
function getQueryParam(name, url = window.location.href) {
    const urlObj = new URL(url);
    return urlObj.searchParams.get(name);
}

/**
 * 设置URL参数
 * @param {string} name - 参数名
 * @param {string} value - 参数值
 * @param {boolean} replace - 是否替换当前历史记录
 */
function setQueryParam(name, value, replace = false) {
    const url = new URL(window.location.href);
    url.searchParams.set(name, value);

    if (replace) {
        window.history.replaceState({}, '', url);
    } else {
        window.history.pushState({}, '', url);
    }
}

/**
 * 删除URL参数
 * @param {string} name - 参数名
 * @param {boolean} replace - 是否替换当前历史记录
 */
function removeQueryParam(name, replace = false) {
    const url = new URL(window.location.href);
    url.searchParams.delete(name);

    if (replace) {
        window.history.replaceState({}, '', url);
    } else {
        window.history.pushState({}, '', url);
    }
}

// ============================================
// API 请求
// ============================================

/**
 * 发送 GET 请求
 * @param {string} url - 请求URL
 * @param {object} params - 查询参数
 * @returns {Promise<any>} 响应数据
 */
async function get(url, params = {}) {
    const urlObj = new URL(url, window.location.origin);
    Object.keys(params).forEach(key => {
        urlObj.searchParams.append(key, params[key]);
    });

    const response = await fetch(urlObj.toString());
    if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
    }
    return await response.json();
}

/**
 * 发送 POST 请求
 * @param {string} url - 请求URL
 * @param {object} data - 请求数据
 * @returns {Promise<any>} 响应数据
 */
async function post(url, data = {}) {
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
    }
    return await response.json();
}

// ============================================
// 验证函数
// ============================================

/**
 * 验证日期格式
 * @param {string} dateStr - 日期字符串 (YYYY-MM-DD)
 * @returns {boolean} 是否有效
 */
function isValidDate(dateStr) {
    const date = new Date(dateStr);
    return date instanceof Date && !isNaN(date);
}

/**
 * 验证手机号
 * @param {string} phone - 手机号
 * @returns {boolean} 是否有效
 */
function isValidPhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone);
}

/**
 * 验证邮箱
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否有效
 */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * 验证姓名
 * @param {string} name - 姓名
 * @returns {boolean} 是否有效
 */
function isValidName(name) {
    return /^[\u4e00-\u9fa5]{2,10}$/.test(name);
}

// ============================================
// UI 反馈
// ============================================
// 注意：showToast, showLoading 已移至 ui-helpers.js
// 如果需要使用，请确保在页面中引入 ui-helpers.js

// ============================================
// 分享功能
// ============================================

/**
 * 分享到微信（显示提示）
 * @param {string} title - 分享标题
 * @param {string} desc - 分享描述
 */
function shareToWeChat(title, desc) {
    showToast('请点击右上角菜单，选择"发送给朋友"或"分享到朋友圈"', 'message--info', 5000);
}

/**
 * 复制链接
 * @param {string} url - 链接地址（可选，默认当前页面）
 */
function copyLink(url = window.location.href) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
            showToast('链接已复制', 'message--success');
        });
    } else {
        // 兼容旧浏览器
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast('链接已复制', 'message--success');
    }
}

// ============================================
// 页面初始化
// ============================================

/**
 * 页面加载完成后执行
 * @param {function} callback - 回调函数
 */
function onReady(callback) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', callback);
    } else {
        callback();
    }
}

/**
 * 初始化所有交互
 */
function initCommon() {
    // 平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // 添加动画类
    const fadeObserver = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                }
            });
        },
        { threshold: 0.1 }
    );

    const animatedElements = document.querySelectorAll('.tool-card, .section');
    animatedElements.forEach(el => {
        fadeObserver.observe(el);
    });

    // 页面卸载时清理观察者
    window.addEventListener('beforeunload', () => {
        fadeObserver.disconnect();
    });
}

// 页面加载完成后初始化
onReady(initCommon);

// ============================================
// 导出（供模块化使用）
// ============================================

/**
 * 安全设置 innerHTML - 自动消毒防止 XSS
 * 嶈用 security.js 中的 setSafeHTML 宽数
 * @param {HTMLElement} element - 目标元素
 * @param {string} html - 要设置的 HTML 内容
 */
function safeHTML(element, html) {
    if (!element) return;
    // 优先使用 security.js 中的 setSafeHTML
    if (typeof window.Xingyu !== 'undefined' && window.Xingyu.Security && window.Xingyu.Security.setSafeHTML) {
        window.Xingyu.Security.setSafeHTML(element, html);
        return;
    }
    // 降级：使用 security.js 中的 escapeHTML（如果可用）
    if (typeof window.Xingyu !== 'undefined' && window.Xingyu.Security && window.Xingyu.Security.escapeHTML) {
        element.innerHTML = window.Xingyu.Security.escapeHTML(html);
        return;
    }
    // 最终降级：基本消毒
    var temp = document.createElement('div');
    temp.textContent = html;
    element.innerHTML = temp.innerHTML;
}

/**
 * setSafeHTML 别名 - 指向 security.js
 * @param {HTMLElement} element - 目标元素
 * @param {string} html - 要设置的 HTML 内容
 */
function setSafeHTML(element, html) {
    safeHTML(element, html);
}

// ============================================
// 导出（供模块化使用）
// ============================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        formatDate,
        daysBetween,
        getChineseHour,
        show,
        hide,
        toggle,
        setHTML,
        setText,
        getQueryParam,
        setQueryParam,
        removeQueryParam,
        get,
        post,
        isValidDate,
        isValidPhone,
        isValidEmail,
        isValidName,
        shareToWeChat,
        copyLink,
        onReady,
        safeHTML
    };
}
