/**
 * Jest测试环境设置
 * 在所有测试之前运行
 */

// 模拟localStorage
class LocalStorageMock {
    constructor() {
        this.store = {};
    }

    clear() {
        this.store = {};
    }

    getItem(key) {
        return this.store[key] || null;
    }

    setItem(key, value) {
        this.store[key] = value.toString();
    }

    removeItem(key) {
        delete this.store[key];
    }

    get length() {
        return Object.keys(this.store).length;
    }

    key(index) {
        const keys = Object.keys(this.store);
        return this.store[index] || null;
    }
};

// 设置全局localStorage
global.localStorage = new LocalStorageMock();
global.sessionStorage = new LocalStorageMock();

// 模拟window.location
global.window = {
    location: {
        hostname: 'localhost',
        href: 'http://localhost:8888',
        protocol: 'http:'
    }
};

// 模拟navigator
global.navigator = {
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
};

// 设置测试超时
jest.setTimeout(10000);

// ========== 加载Xingyu全局对象 ==========

// 创建Xingyu全局对象
global.Xingyu = {};

// 加载core.js模块（使用fs读取并执行）
const fs = require('fs');
const path = require('path');

// 读取core.js内容（从项目根目录计算）
const coreJsPath = path.resolve(__dirname, '../h5/js/core/core.js');
const coreJsContent = fs.readFileSync(coreJsPath, 'utf8');

// 在全局上下文中执行core.js
const vm = require('vm');
const script = new vm.Script(coreJsContent, {
    filename: 'core.js'
});
script.runInNewContext({
    window: global.window,
    console: console,
    Xingyu: global.Xingyu
});

// 导出到全局供测试使用
global.XingyuCore = global.Xingyu.Core;

console.log('✅ 测试环境初始化完成');
