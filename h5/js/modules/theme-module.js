/**
 * 星语App - 主题切换模块
 * 支持多种配色方案，自动保存用户偏好
 * 版本: 3.1.0 - 优化暖阳米韵文字颜色、默认墨绿主题
 */

(function () {
    'use strict';

    // ============================================
    // 统一功能色（所有主题共享）
    // ============================================
    const FUNCTIONAL_COLORS = {
        '--success-color': '#10B981',
        '--warning-color': '#F59E0B',
        '--error-color': '#EF4444',
        '--info-color': '#3B82F6'
    };

    // ============================================
    // 主题配置 - 极简单色方案
    // ============================================
    const THEMES = {
        // 极简紫夜 - 深色主题（单色紫）
        cosmic: {
            name: '极简紫夜',
            icon: 'moon',
            description: '神秘宇宙风格，极简紫调',
            vars: {
                // 背景系统 - 单色层次
                '--bg-primary': '#0C0A14',
                '--bg-secondary': '#13101F',
                '--bg-tertiary': '#1A162B',
                '--bg-card': 'rgba(167, 139, 250, 0.08)',
                '--bg-card-hover': 'rgba(167, 139, 250, 0.15)',
                // 文字系统
                '--text-primary': '#F5F3FF',
                '--text-secondary': '#C4B5FD',
                '--text-muted': '#8B7EC8',
                '--text-on-light': '#1E1B4B',
                // 玻璃效果
                '--glass-bg': 'rgba(167, 139, 250, 0.05)',
                '--glass-border': 'rgba(167, 139, 250, 0.15)',
                // 品牌色 - 单色紫（3层次）
                '--primary-color': '#A78BFA',
                '--primary-dark': '#7C3AED',
                '--primary-light': '#DDD6FE',
                '--secondary-color': '#A78BFA',
                '--accent-color': '#A78BFA',
                // 渐变背景
                '--body-gradient': 'linear-gradient(180deg, #0C0A14 0%, #13101F 50%, #1A162B 100%)',
                '--card-bg-solid': '#13101F',
                '--input-bg': '#1A162B',
                '--input-border': 'rgba(167, 139, 250, 0.3)',
                '--shadow-color': 'rgba(167, 139, 250, 0.08)',
                '--overlay-bg': 'rgba(12, 10, 20, 0.92)',
                // 功能色
                ...FUNCTIONAL_COLORS
            }
        },

        // 暖阳米韵 - 浅色主题（所有文字统一深棕黑）
        light: {
            name: '暖阳米韵',
            icon: 'star',
            description: '温暖米色调，深棕黑文字',
            vars: {
                // 背景系统 - 暖米色层次
                '--bg-primary': '#FAF8F5',
                '--bg-secondary': '#F5F0E8',
                '--bg-tertiary': '#EDE8E0',
                '--bg-card': 'rgba(26, 22, 18, 0.06)',
                '--bg-card-hover': 'rgba(26, 22, 18, 0.10)',
                // 文字系统 - 统一深棕黑色调
                '--text-primary': '#1A1612', // 深棕黑（主文字）
                '--text-secondary': '#1A1612', // 深棕黑（次要文字）
                '--text-muted': '#3D3830', // 略浅棕黑（辅助文字）
                '--text-on-light': '#1A1612',
                '--text-on-dark': '#FAF8F5',
                // 玻璃效果
                '--glass-bg': 'rgba(26, 22, 18, 0.04)',
                '--glass-border': 'rgba(26, 22, 18, 0.12)',
                // 品牌色
                '--primary-color': '#7C3AED',
                '--primary-dark': '#5B21B6',
                '--primary-light': '#A78BFA',
                '--secondary-color': '#7C3AED',
                '--accent-color': '#92400E',
                // 渐变背景
                '--body-gradient': 'linear-gradient(180deg, #FAF8F5 0%, #F5F0E8 50%, #EDE8E0 100%)',
                '--card-bg-solid': '#FFFFFF',
                '--input-bg': '#FFFFFF',
                '--input-border': 'rgba(26, 22, 18, 0.20)',
                '--shadow-color': 'rgba(26, 22, 18, 0.06)',
                '--overlay-bg': 'rgba(250, 248, 245, 0.96)',
                // 边框层次
                '--border-subtle': 'rgba(26, 22, 18, 0.08)',
                '--border-default': 'rgba(26, 22, 18, 0.15)',
                '--border-strong': 'rgba(26, 22, 18, 0.25)',
                // 功能色
                '--success-color': '#047857',
                '--warning-color': '#B45309',
                '--error-color': '#B91C1C',
                '--info-color': '#1D4ED8'
            }
        },

        // 墨金雅韵 - 古典主题（单色金）
        elegant: {
            name: '墨金雅韵',
            icon: 'book',
            description: '中式古典风格，哑光金调',
            vars: {
                '--bg-primary': '#0A0806',
                '--bg-secondary': '#12100C',
                '--bg-tertiary': '#1A1814',
                '--bg-card': 'rgba(212, 160, 32, 0.08)',
                '--bg-card-hover': 'rgba(212, 160, 32, 0.15)',
                '--text-primary': '#FAF8F0',
                '--text-secondary': '#D4C8A0',
                '--text-muted': '#A09470',
                '--text-on-light': '#1A1410',
                '--glass-bg': 'rgba(212, 160, 32, 0.05)',
                '--glass-border': 'rgba(212, 160, 32, 0.15)',
                '--primary-color': '#D4A020',
                '--primary-dark': '#B8860B',
                '--primary-light': '#F0D060',
                '--secondary-color': '#D4A020',
                '--accent-color': '#D4A020',
                '--body-gradient': 'linear-gradient(180deg, #0A0806 0%, #12100C 50%, #1A1814 100%)',
                '--card-bg-solid': '#12100C',
                '--input-bg': '#1A1814',
                '--input-border': 'rgba(212, 160, 32, 0.25)',
                '--shadow-color': 'rgba(212, 160, 32, 0.06)',
                '--overlay-bg': 'rgba(10, 8, 6, 0.92)',
                ...FUNCTIONAL_COLORS
            }
        },

        // 深蓝单色 - 海洋主题
        ocean: {
            name: '深蓝单色',
            icon: 'compass',
            description: '海洋清新风格，纯净蓝调',
            vars: {
                '--bg-primary': '#0A1628',
                '--bg-secondary': '#0F1E32',
                '--bg-tertiary': '#152840',
                '--bg-card': 'rgba(14, 165, 233, 0.08)',
                '--bg-card-hover': 'rgba(14, 165, 233, 0.15)',
                '--text-primary': '#F0F9FF',
                '--text-secondary': '#BAE6FD',
                '--text-muted': '#7DD3FC',
                '--text-on-light': '#0A1628',
                '--glass-bg': 'rgba(14, 165, 233, 0.05)',
                '--glass-border': 'rgba(14, 165, 233, 0.15)',
                '--primary-color': '#0EA5E9',
                '--primary-dark': '#0284C7',
                '--primary-light': '#7DD3FC',
                '--secondary-color': '#0EA5E9',
                '--accent-color': '#0EA5E9',
                '--body-gradient': 'linear-gradient(180deg, #0A1628 0%, #0F1E32 50%, #152840 100%)',
                '--card-bg-solid': '#0F1E32',
                '--input-bg': '#152840',
                '--input-border': 'rgba(14, 165, 233, 0.25)',
                '--shadow-color': 'rgba(14, 165, 233, 0.06)',
                '--overlay-bg': 'rgba(10, 22, 40, 0.92)',
                ...FUNCTIONAL_COLORS
            }
        },

        // 浅粉单色 - 樱花主题
        sakura: {
            name: '浅粉单色',
            icon: 'heart',
            description: '浪漫樱花风格，柔美粉调',
            vars: {
                '--bg-primary': '#100810',
                '--bg-secondary': '#180E18',
                '--bg-tertiary': '#201420',
                '--bg-card': 'rgba(244, 114, 182, 0.08)',
                '--bg-card-hover': 'rgba(244, 114, 182, 0.15)',
                '--text-primary': '#FDF2F8',
                '--text-secondary': '#FBCFE8',
                '--text-muted': '#F9A8D4',
                '--text-on-light': '#100810',
                '--glass-bg': 'rgba(244, 114, 182, 0.05)',
                '--glass-border': 'rgba(244, 114, 182, 0.15)',
                '--primary-color': '#F472B6',
                '--primary-dark': '#EC4899',
                '--primary-light': '#F9A8D4',
                '--secondary-color': '#F472B6',
                '--accent-color': '#F472B6',
                '--body-gradient': 'linear-gradient(180deg, #100810 0%, #180E18 50%, #201420 100%)',
                '--card-bg-solid': '#180E18',
                '--input-bg': '#201420',
                '--input-border': 'rgba(244, 114, 182, 0.25)',
                '--shadow-color': 'rgba(244, 114, 182, 0.06)',
                '--overlay-bg': 'rgba(16, 8, 16, 0.92)',
                ...FUNCTIONAL_COLORS
            }
        },

        // 墨绿单色 - 森林主题（默认主题）
        forest: {
            name: '墨绿单色',
            icon: 'home',
            description: '自然森林风格，沉稳绿调',
            vars: {
                '--bg-primary': '#080C08',
                '--bg-secondary': '#0E140E',
                '--bg-tertiary': '#141C14',
                '--bg-card': 'rgba(34, 197, 94, 0.08)',
                '--bg-card-hover': 'rgba(34, 197, 94, 0.15)',
                '--text-primary': '#ECFDF5',
                '--text-secondary': '#BBF7D0',
                '--text-muted': '#86EFAC',
                '--text-on-light': '#080C08',
                '--glass-bg': 'rgba(34, 197, 94, 0.05)',
                '--glass-border': 'rgba(34, 197, 94, 0.15)',
                '--primary-color': '#22C55E',
                '--primary-dark': '#16A34A',
                '--primary-light': '#86EFAC',
                '--secondary-color': '#22C55E',
                '--accent-color': '#22C55E',
                '--body-gradient': 'linear-gradient(180deg, #080C08 0%, #0E140E 50%, #141C14 100%)',
                '--card-bg-solid': '#0E140E',
                '--input-bg': '#141C14',
                '--input-border': 'rgba(34, 197, 94, 0.25)',
                '--shadow-color': 'rgba(34, 197, 94, 0.06)',
                '--overlay-bg': 'rgba(8, 12, 8, 0.92)',
                ...FUNCTIONAL_COLORS
            }
        }
    };

    // 默认主题：极简紫夜（v3.2 恢复紫夜为默认，配合鎏金印章系统）
    const DEFAULT_THEME = 'cosmic';

    // ============================================
    // 主题管理
    // ============================================
    let currentTheme = DEFAULT_THEME;

    /**
     * 获取当前主题
     */
    function getCurrentTheme() {
        return currentTheme;
    }

    /**
     * 获取所有主题列表
     */
    function getAllThemes() {
        return Object.entries(THEMES).map(([key, theme]) => ({
            id: key,
            name: theme.name,
            icon: theme.icon,
            description: theme.description
        }));
    }

    /**
     * 应用主题
     */
    function applyTheme(themeId) {
        const theme = THEMES[themeId];
        if (!theme) {
            console.warn(`主题 "${themeId}" 不存在，使用默认主题`);
            themeId = DEFAULT_THEME;
        }

        const root = document.documentElement;

        // 应用CSS变量
        Object.entries(theme.vars).forEach(([key, value]) => {
            root.style.setProperty(key, value);
        });

        // 更新body类名
        document.body.className = document.body.className.replace(/theme-\w+/g, '');
        document.body.classList.add(`theme-${themeId}`);

        // 保存到localStorage（用户主动选择时保存）
        currentTheme = themeId;

        // 触发自定义事件
        window.dispatchEvent(
            new CustomEvent('themeChanged', {
                detail: { themeId, theme: THEMES[themeId] }
            })
        );
    }

    /**
     * 保存用户主题偏好（用户主动选择时调用）
     */
    function saveThemePreference(themeId) {
        localStorage.setItem('xingyu:theme', themeId);
        localStorage.setItem('xingyu:theme_set_by_user', 'true');
    }

    /**
     * 初始化主题
     * 首次访问默认使用极简紫夜，用户选择后记住偏好
     */
    function initTheme() {
        // 从localStorage读取保存的主题
        const savedTheme = localStorage.getItem('xingyu:theme');
        const userSetTheme = localStorage.getItem('xingyu:theme_set_by_user');

        if (savedTheme && THEMES[savedTheme] && userSetTheme === 'true') {
            // 用户之前主动选择过主题，使用保存的主题
            applyTheme(savedTheme);
        } else {
            // 首次访问或未主动设置，使用默认主题（极简紫夜）
            applyTheme(DEFAULT_THEME);
        }
    }

    /**
     * 选择主题（用户主动选择）
     */
    function selectTheme(themeId) {
        applyTheme(themeId);
        saveThemePreference(themeId);
    }

    /**
     * 创建主题选择器UI
     */
    function createThemeSelector() {
        const themes = getAllThemes();
        const current = getCurrentTheme();

        const html = `
            <div class="theme-selector-overlay" id="theme-overlay" onclick="Xingyu.Theme.closeSelector()">
                <div class="theme-selector-panel" onclick="event.stopPropagation()">
                    <div class="theme-selector-header">
                        <h3>🎨 选择主题配色</h3>
                        <button class="theme-close-btn" onclick="Xingyu.Theme.closeSelector()">✕</button>
                    </div>
                    <div class="theme-selector-grid">
                        ${themes
                            .map(
                                theme => `
                            <div class="theme-card ${theme.id === current ? 'active' : ''}"
                                 onclick="Xingyu.Theme.selectTheme('${theme.id}')"
                                 data-theme="${theme.id}">
                                <div class="theme-icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(theme.icon) : ''}</div>
                                <div class="theme-name">${theme.name}</div>
                                <div class="theme-desc">${theme.description}</div>
                                ${theme.id === current ? '<div class="theme-badge">当前</div>' : ''}
                            </div>
                        `
                            )
                            .join('')}
                    </div>
                </div>
            </div>
        `;

        const container = document.createElement('div');
        container.id = 'theme-selector-container';
        setSafeHTML(container, html);
        document.body.appendChild(container);

        requestAnimationFrame(() => {
            const overlay = document.getElementById('theme-overlay');
            if (overlay) overlay.classList.add('show');
        });
    }

    /**
     * 关闭主题选择器
     */
    function closeSelector() {
        const container = document.getElementById('theme-selector-container');
        if (container) {
            const overlay = document.getElementById('theme-overlay');
            if (overlay) {
                overlay.classList.remove('show');
                setTimeout(() => container.remove(), 300);
            }
        }
    }

    /**
     * 切换主题选择器显示
     */
    function toggleSelector() {
        const existing = document.getElementById('theme-selector-container');
        if (existing) {
            closeSelector();
        } else {
            createThemeSelector();
        }
    }

    // ============================================
    // 暴露API
    // ============================================
    window.Xingyu = window.Xingyu || {};
    window.Xingyu.Theme = {
        getCurrentTheme,
        getAllThemes,
        applyTheme,
        initTheme,
        toggleSelector,
        closeSelector,
        selectTheme,
        saveThemePreference,
        THEMES,
        DEFAULT_THEME
    };

    // 页面加载时自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTheme);
    } else {
        initTheme();
    }

    // 监听跨标签页主题变化
    window.addEventListener('storage', function (e) {
        if (e.key === 'xingyu:theme' && e.newValue) {
            applyTheme(e.newValue);
        }
    });
})();
