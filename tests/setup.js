/**
 * Jest测试环境设置
 */

// 模拟localStorage
class LocalStorageMock {
    constructor() { this.store = {}; }
    clear() { this.store = {}; }
    getItem(key) { return this.store[key] || null; }
    setItem(key, value) { this.store[key] = value.toString(); }
    removeItem(key) { delete this.store[key]; }
    get length() { return Object.keys(this.store).length; }
    key(index) { return Object.keys(this.store)[index] || null; }
}

global.localStorage = new LocalStorageMock();
global.sessionStorage = new LocalStorageMock();

// 模拟 DOMPurify - 基础清理：移除 script/事件处理器/javascript:协议
global.DOMPurify = {
    sanitize: (str) => {
        if (typeof str !== 'string') return '';
        return str
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '')
            .replace(/javascript:/gi, '');
    },
    addHook: () => {},
    removeHook: () => {},
    isSupported: true
};

// 模拟 navigator
global.navigator = {
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
};

// 模拟 setSafeHTML - 浏览器由 security.js/common.js 提供，测试中提供等价实现
global.setSafeHTML = (element, html) => {
    if (!element) return;
    // 基础清理：移除 script 标签与内联事件，模拟 security.js 的安全行为
    const sanitized = typeof html === 'string'
        ? html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
               .replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '')
        : html;
    element.innerHTML = sanitized;
};

jest.setTimeout(10000);

// ========== 加载Xingyu全局对象 ==========

// 创建全局Xingyu对象（必须在require源文件之前）
global.Xingyu = global.Xingyu || {};

// 加载公共元数据（提供天干地支、五行等基础常量和工具函数）
// 自定义 transform 会自动将顶层声明桥接到 global
require('../h5/js/utils/shared-metadata.js');

// 加载核心模块（babel transform 会处理）
require('../h5/js/core/core.js');

// 导出到全局供测试使用
global.XingyuCore = global.Xingyu.Core;
