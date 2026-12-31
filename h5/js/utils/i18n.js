/**
 * 星语H5 - 国际化模块
 * @version 1.0.0
 * @description 支持中英文切换，语言包动态加载
 */

(function () {
    'use strict';

    // ============================================
    // 配置
    // ============================================
    const CONFIG = {
        defaultLocale: 'zh-CN',
        storageKey: 'xingyu:locale',
        localesPath: '/locales'
    };

    // 当前语言
    let currentLocale = CONFIG.defaultLocale;

    // 已加载的语言包
    const loadedLocales = {};

    // ============================================
    // 内置语言包（核心文本）
    // ============================================
    const CORE_TRANSLATIONS = {
        'zh-CN': {
            // 通用
            'app.name': '星语',
            'app.tagline': '专业命理测算工具平台',
            'app.loading': '加载中...',
            'app.error': '出错了',
            'app.retry': '重试',
            'app.cancel': '取消',
            'app.confirm': '确认',
            'app.save': '保存',
            'app.delete': '删除',
            'app.close': '关闭',
            'app.back': '返回',
            'app.next': '下一步',
            'app.prev': '上一步',

            // 导航
            'nav.tools': '工具大全',
            'nav.daily': '今日运势',
            'nav.profile': '我的',

            // 工具
            'tool.bazi': '生辰八字',
            'tool.tarot': '塔罗测算',
            'tool.meihua': '梅花易数',
            'tool.stardice': '星骰测算',
            'tool.astro': '星盘分析',
            'tool.ziwei': '紫微斗数',
            'tool.peach': '桃花运势',
            'tool.prayer': '求签祈福',
            'tool.draw': '传统抽签',
            'tool.calendar': '黄历查询',
            'tool.coin': '抛硬币',

            // 用户
            'user.profile': '我的',
            'user.settings': '设置',
            'user.login': '登录',
            'user.logout': '退出登录',
            'user.vip': 'VIP会员',

            // 运势
            'fortune.daily': '今日运势',
            'fortune.score': '运势评分',
            'fortune.lucky.color': '幸运色',
            'fortune.lucky.number': '幸运数字',
            'fortune.lucky.direction': '幸运方位',
            'fortune.advice': '今日建议',

            // 消息
            'msg.success': '操作成功',
            'msg.error': '操作失败',
            'msg.save.success': '保存成功',
            'msg.delete.confirm': '确定要删除吗？',
            'msg.offline': '您当前处于离线状态',
            'msg.update.available': '有新版本可用，是否更新？'
        },
        'en-US': {
            // Common
            'app.name': 'Xingyu',
            'app.tagline': 'Professional Fortune Telling Platform',
            'app.loading': 'Loading...',
            'app.error': 'Error occurred',
            'app.retry': 'Retry',
            'app.cancel': 'Cancel',
            'app.confirm': 'Confirm',
            'app.save': 'Save',
            'app.delete': 'Delete',
            'app.close': 'Close',
            'app.back': 'Back',
            'app.next': 'Next',
            'app.prev': 'Previous',

            // Navigation
            'nav.tools': 'Tools',
            'nav.daily': 'Daily Fortune',
            'nav.profile': 'Profile',

            // Tools
            'tool.bazi': 'Birth Chart',
            'tool.tarot': 'Tarot Reading',
            'tool.meihua': 'Plum Blossom',
            'tool.stardice': 'Star Dice',
            'tool.astro': 'Birth Chart Analysis',
            'tool.ziwei': 'Purple Star',
            'tool.peach': 'Love Fortune',
            'tool.prayer': 'Prayer & Wishes',
            'tool.draw': 'Draw Lots',
            'tool.calendar': 'Chinese Calendar',
            'tool.coin': 'Flip Coin',

            // User
            'user.profile': 'Profile',
            'user.settings': 'Settings',
            'user.login': 'Login',
            'user.logout': 'Logout',
            'user.vip': 'VIP Member',

            // Fortune
            'fortune.daily': 'Daily Fortune',
            'fortune.score': 'Fortune Score',
            'fortune.lucky.color': 'Lucky Color',
            'fortune.lucky.number': 'Lucky Number',
            'fortune.lucky.direction': 'Lucky Direction',
            'fortune.advice': "Today's Advice",

            // Messages
            'msg.success': 'Success',
            'msg.error': 'Failed',
            'msg.save.success': 'Saved successfully',
            'msg.delete.confirm': 'Are you sure you want to delete?',
            'msg.offline': 'You are currently offline',
            'msg.update.available': 'New version available. Update now?'
        }
    };

    // ============================================
    // 初始化
    // ============================================
    function init() {
        // 加载保存的语言设置
        const savedLocale = localStorage.getItem(CONFIG.storageKey);
        if (savedLocale && isSupportedLocale(savedLocale)) {
            currentLocale = savedLocale;
        } else {
            // 检测浏览器语言
            const browserLocale = navigator.language || navigator.userLanguage;
            if (browserLocale.startsWith('zh')) {
                currentLocale = 'zh-CN';
            } else if (browserLocale.startsWith('en')) {
                currentLocale = 'en-US';
            }
        }

        // 加载核心语言包
        loadedLocales['zh-CN'] = CORE_TRANSLATIONS['zh-CN'];
        loadedLocales['en-US'] = CORE_TRANSLATIONS['en-US'];

        // 应用翻译
        applyTranslations();
    }

    // ============================================
    // 检查支持的语言
    // ============================================
    function isSupportedLocale(locale) {
        return ['zh-CN', 'en-US'].includes(locale);
    }

    // ============================================
    // 获取翻译文本
    // ============================================
    function t(key, params = {}) {
        const localeData = loadedLocales[currentLocale] || loadedLocales[CONFIG.defaultLocale];
        let text = localeData?.[key] || key;

        // 替换参数
        Object.keys(params).forEach(param => {
            text = text.replace(new RegExp(`{${param}}`, 'g'), params[param]);
        });

        return text;
    }

    // ============================================
    // 切换语言
    // ============================================
    function setLocale(locale) {
        if (!isSupportedLocale(locale)) {
            console.warn(`[i18n] 不支持的语言: ${locale}`);
            return;
        }

        currentLocale = locale;
        localStorage.setItem(CONFIG.storageKey, locale);
        applyTranslations();

        // 触发事件
        window.dispatchEvent(
            new CustomEvent('localeChanged', {
                detail: { locale }
            })
        );
    }

    // ============================================
    // 获取当前语言
    // ============================================
    function getLocale() {
        return currentLocale;
    }

    // ============================================
    // 获取支持的语言列表
    // ============================================
    function getSupportedLocales() {
        return [
            { code: 'zh-CN', name: '简体中文', nativeName: '简体中文' },
            { code: 'en-US', name: 'English', nativeName: 'English' }
        ];
    }

    // ============================================
    // 应用翻译到DOM
    // ============================================
    function applyTranslations() {
        // 查找所有带有data-i18n属性的元素
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const text = t(key);
            if (text !== key) {
                el.textContent = text;
            }
        });

        // 查找所有带有data-i18n-placeholder属性的元素
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            const text = t(key);
            if (text !== key) {
                el.placeholder = text;
            }
        });

        // 查找所有带有data-i18n-title属性的元素
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            const text = t(key);
            if (text !== key) {
                el.title = text;
            }
        });

        // 查找所有带有data-i18n-aria-label属性的元素
        document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
            const key = el.getAttribute('data-i18n-aria-label');
            const text = t(key);
            if (text !== key) {
                el.setAttribute('aria-label', text);
            }
        });

        // 更新HTML lang属性
        document.documentElement.lang = currentLocale;
    }

    // ============================================
    // 格式化日期
    // ============================================
    function formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };

        return new Intl.DateTimeFormat(currentLocale, { ...defaultOptions, ...options }).format(date);
    }

    // ============================================
    // 格式化数字
    // ============================================
    function formatNumber(number, options = {}) {
        return new Intl.NumberFormat(currentLocale, options).format(number);
    }

    // ============================================
    // 创建语言选择器
    // ============================================
    function createLanguageSelector(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const locales = getSupportedLocales();
        const current = getLocale();

        setSafeHTML(
            container,
            `
            <select class="locale-selector" aria-label="选择语言">
                ${locales
                    .map(
                        locale => `
                    <option value="${locale.code}" ${locale.code === current ? 'selected' : ''}>
                        ${locale.nativeName}
                    </option>
                `
                    )
                    .join('')}
            </select>
        `
        );

        const select = container.querySelector('select');
        select.addEventListener('change', e => {
            setLocale(e.target.value);
        });
    }

    // ============================================
    // 暴露API
    // ============================================
    window.Xingyu = window.Xingyu || {};
    window.Xingyu.i18n = {
        t,
        init,
        setLocale,
        getLocale,
        getSupportedLocales,
        applyTranslations,
        formatDate,
        formatNumber,
        createLanguageSelector
    };

    // 自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
