/**
 * 星语 - 统一跳转逻辑模块
 * 处理页面跳转动画和用户信息检测
 */

(function () {
    'use strict';

    window.Xingyu = window.Xingyu || {};

    // ============================================
    // 跳转动画
    // ============================================

    /**
     * 显示跳转加载动画
     * @param {string} toolName - 工具名称
     * @param {string} toolIcon - 工具图标
     */
    function showLoadingAnimation(toolName, toolIcon) {
        // 创建加载遮罩
        const overlay = document.createElement('div');
        overlay.id = 'navigation-loading';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: var(--bg-primary);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;

        setSafeHTML(overlay, `
            <div style="text-align: center;">
                <div style="font-size: 4rem; margin-bottom: 1rem; animation: pulse 1.5s ease-in-out infinite;">
                    ${toolIcon || '🔮'}
                </div>
                <div style="font-size: 1.2rem; color: var(--text-primary); margin-bottom: 0.5rem;">
                    正在打开 ${toolName || '工具'}
                </div>
                <div style="font-size: 0.9rem; color: var(--text-muted);">
                    <span class="loading-dots">加载中</span>
                </div>
            </div>
            <style>
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.1); opacity: 0.8; }
                }
                .loading-dots::after {
                    content: '';
                    animation: dots 1.5s steps(4, end) infinite;
                }
                @keyframes dots {
                    0% { content: ''; }
                    25% { content: '.'; }
                    50% { content: '..'; }
                    75% { content: '...'; }
                }
            </style>
        `);

        document.body.appendChild(overlay);

        // 淡入动画
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
        });

        return overlay;
    }

    /**
     * 隐藏跳转加载动画
     */
    function hideLoadingAnimation() {
        const overlay = document.getElementById('navigation-loading');
        if (overlay) {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.remove(), 300);
        }
    }

    // ============================================
    // 用户信息检测
    // ============================================

    /**
     * 检查用户是否已填写信息
     * @returns {object|null} 用户信息或null
     */
    function getUserInfo() {
        try {
            // 使用统一的存储前缀 xingyu:
            const userInfo = localStorage.getItem('xingyu:userInfo');
            if (userInfo) {
                const parsed = JSON.parse(userInfo);
                if (parsed && parsed.birthDate) {
                    return parsed;
                }
            }
        } catch (e) {
            console.error('读取用户信息失败:', e);
        }
        return null;
    }

    /**
     * 保存用户信息
     * @param {object} info - 用户信息
     */
    function saveUserInfo(info) {
        try {
            localStorage.setItem('xingyu:userInfo', JSON.stringify(info));
        } catch (e) {
            console.error('保存用户信息失败:', e);
        }
    }

    // ============================================
    // 工具跳转逻辑
    // ============================================

    /**
     * 需要用户信息的工具列表
     */
    const TOOLS_NEED_USER_INFO = [
        'bazi',      // 八字推命
        'ziwei',     // 紫微斗数
        'astro-chart', // 星盘分析
        'peach',     // 桃花运势
        'calendar'   // 黄历（可选）
    ];

    /**
     * 不需要用户信息的工具（或需要其他选择的）
     */
    const TOOLS_NO_USER_INFO = [
        'tarot',     // 塔罗占卜（需要选牌）
        'meihua',    // 梅花易数（需要起卦）
        'stardice',  // 星骰占卜（需要投掷）
        'draw',      // 抽签占卜（需要抽签）
        'prayer',    // 求签祈福（需要选择）
        'coin'       // 抛硬币（不需要信息）
    ];

    /**
     * 工具配置
     */
    const TOOL_CONFIG = {
        'bazi': { name: '八字推命', icon: '📜', needsUserInfo: true },
        'ziwei': { name: '紫微斗数', icon: '🔮', needsUserInfo: true },
        'astro-chart': { name: '星盘分析', icon: '🔭', needsUserInfo: true },
        'peach': { name: '桃花运势', icon: '💕', needsUserInfo: true },
        'tarot': { name: '塔罗占卜', icon: '🃏', needsUserInfo: false },
        'meihua': { name: '梅花易数', icon: '🌸', needsUserInfo: false },
        'stardice': { name: '星骰占卜', icon: '🎲', needsUserInfo: false },
        'draw': { name: '抽签占卜', icon: '🎋', needsUserInfo: false },
        'prayer': { name: '求签祈福', icon: '🙏', needsUserInfo: false },
        'coin': { name: '抛硬币', icon: '🪙', needsUserInfo: false },
        'calendar': { name: '黄历查询', icon: '📅', needsUserInfo: false }
    };

    /**
     * 智能跳转到工具页面
     * @param {string} toolId - 工具ID
     * @param {string} url - 目标URL
     */
    function navigateToTool(toolId, url) {
        const config = TOOL_CONFIG[toolId] || { name: '工具', icon: '🔮', needsUserInfo: false };
        const userInfo = getUserInfo();

        console.log('跳转工具:', toolId, '需要用户信息:', config.needsUserInfo, '已有信息:', !!userInfo);

        // 显示加载动画
        showLoadingAnimation(config.name, config.icon);

        // 延迟跳转，让用户看到动画
        setTimeout(() => {
            if (config.needsUserInfo && userInfo) {
                // 需要用户信息且已有信息 -> 直接跳转到结果
                // 通过URL参数传递用户信息
                const params = new URLSearchParams({
                    birthDate: userInfo.birthDate,
                    gender: userInfo.gender,
                    birthHour: userInfo.birthHour || '',
                    autoStart: 'true'
                });
                window.location.href = `${url}?${params.toString()}`;
            } else {
                // 不需要信息或没有信息 -> 正常跳转
                window.location.href = url;
            }
        }, 600);
    }

    /**
     * 从URL参数获取用户信息
     * @returns {object|null} 用户信息
     */
    function getUserInfoFromURL() {
        const params = new URLSearchParams(window.location.search);
        const birthDate = params.get('birthDate');
        const gender = params.get('gender');
        const birthHour = params.get('birthHour');
        const autoStart = params.get('autoStart');

        if (birthDate && autoStart === 'true') {
            return {
                birthDate,
                gender: gender || '女',
                birthHour: birthHour ? parseInt(birthHour) : 0,
                autoStart: true
            };
        }
        return null;
    }

    // ============================================
    // 暴露API
    // ============================================

    Xingyu.Navigation = {
        showLoadingAnimation,
        hideLoadingAnimation,
        getUserInfo,
        saveUserInfo,
        navigateToTool,
        getUserInfoFromURL,
        TOOL_CONFIG
    };

    console.log('✅ Xingyu.Navigation 模块已加载');

})();
