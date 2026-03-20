/**
 * 星语H5 - PWA更新通知模块
 * @version v2.3.0
 * @description 检测Service Worker更新并提示用户
 */

(function (window) {
    'use strict';

    // ============================================
    // 配置
    // ============================================
    const CONFIG = {
        UPDATE_CHECK_INTERVAL: 60 * 60 * 1000, // 1小时检查一次
        PROMPT_DELAY: 3000, // 页面加载3秒后显示提示
        STORAGE_KEY: 'pwa-update-dismissed'
    };

    // ============================================
    // 状态
    // ============================================
    let registration = null;
    let updateAvailable = false;
    let updatePromptShown = false;

    // ============================================
    // 更新检测
    // ============================================

    /**
     * 初始化PWA更新检测
     */
    function init() {
        if (!('serviceWorker' in navigator)) {
            console.log('[PWA-Update] Service Worker not supported');
            return;
        }

        // 监听Service Worker消息
        navigator.serviceWorker.addEventListener('message', handleSWMessage);

        // 监听控制器变化（新SW激活）
        navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

        // 注册Service Worker后开始检测
        navigator.serviceWorker.ready.then(reg => {
            registration = reg;
            checkForUpdate();
            setupPeriodicCheck();
        });

        // 页面可见时检查更新
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                checkForUpdate();
            }
        });

        console.log('[PWA-Update] 更新检测已初始化');
    }

    /**
     * 检查更新
     */
    async function checkForUpdate() {
        if (!registration) return;

        try {
            await registration.update();
            console.log('[PWA-Update] 已检查更新');
        } catch (error) {
            console.error('[PWA-Update] 检查更新失败:', error);
        }
    }

    /**
     * 设置定期检查
     */
    function setupPeriodicCheck() {
        setInterval(checkForUpdate, CONFIG.UPDATE_CHECK_INTERVAL);
    }

    /**
     * 处理Service Worker消息
     */
    function handleSWMessage(event) {
        const { type, version } = event.data || {};

        switch (type) {
            case 'SW_UPDATED':
                console.log('[PWA-Update] 收到更新通知, 版本:', version);
                updateAvailable = true;
                showUpdatePrompt(version);
                break;

            case 'UPDATE_CHECK':
                console.log('[PWA-Update] SW版本:', version);
                break;
        }
    }

    /**
     * 处理控制器变化
     */
    function handleControllerChange() {
        console.log('[PWA-Update] 控制器已变更，准备刷新');
        // 自动刷新页面以加载新版本
        window.location.reload();
    }

    // ============================================
    // 更新提示UI
    // ============================================

    /**
     * 显示更新提示
     */
    function showUpdatePrompt(version) {
        if (updatePromptShown) return;

        // 检查用户是否已关闭提示
        const dismissed = localStorage.getItem(CONFIG.STORAGE_KEY);
        if (dismissed === version) return;

        updatePromptShown = true;

        // 延迟显示，避免打扰用户
        setTimeout(() => {
            const prompt = createPromptElement(version);
            document.body.appendChild(prompt);

            // 动画显示
            requestAnimationFrame(() => {
                prompt.classList.add('show');
            });
        }, CONFIG.PROMPT_DELAY);
    }

    /**
     * 创建提示元素
     */
    function createPromptElement(version) {
        const container = document.createElement('div');
        container.id = 'pwa-update-prompt';
        container.innerHTML = `
            <div class="pwa-update-overlay"></div>
            <div class="pwa-update-modal">
                <div class="pwa-update-icon">🚀</div>
                <div class="pwa-update-title">发现新版本</div>
                <div class="pwa-update-desc">星语已更新到新版本，建议立即更新以获得最佳体验</div>
                <div class="pwa-update-version">版本: ${version}</div>
                <div class="pwa-update-actions">
                    <button class="pwa-update-btn pwa-update-later">稍后</button>
                    <button class="pwa-update-btn pwa-update-now">立即更新</button>
                </div>
            </div>
        `;

        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            #pwa-update-prompt {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 99999;
                opacity: 0;
                transition: opacity 0.3s ease;
                pointer-events: none;
            }
            #pwa-update-prompt.show {
                opacity: 1;
                pointer-events: auto;
            }
            .pwa-update-overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.6);
                backdrop-filter: blur(4px);
            }
            .pwa-update-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) scale(0.9);
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                border: 1px solid rgba(99, 102, 241, 0.3);
                border-radius: 20px;
                padding: 30px;
                text-align: center;
                max-width: 320px;
                width: 90%;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
                transition: transform 0.3s ease;
            }
            #pwa-update-prompt.show .pwa-update-modal {
                transform: translate(-50%, -50%) scale(1);
            }
            .pwa-update-icon {
                font-size: 48px;
                margin-bottom: 16px;
                animation: bounce 1s ease infinite;
            }
            @keyframes bounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-10px); }
            }
            .pwa-update-title {
                font-size: 20px;
                font-weight: bold;
                color: #fff;
                margin-bottom: 12px;
            }
            .pwa-update-desc {
                font-size: 14px;
                color: rgba(255, 255, 255, 0.7);
                margin-bottom: 8px;
                line-height: 1.5;
            }
            .pwa-update-version {
                font-size: 12px;
                color: rgba(255, 255, 255, 0.5);
                margin-bottom: 20px;
            }
            .pwa-update-actions {
                display: flex;
                gap: 12px;
            }
            .pwa-update-btn {
                flex: 1;
                padding: 12px 16px;
                border: none;
                border-radius: 12px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            .pwa-update-later {
                background: rgba(255, 255, 255, 0.1);
                color: rgba(255, 255, 255, 0.7);
            }
            .pwa-update-later:hover {
                background: rgba(255, 255, 255, 0.2);
            }
            .pwa-update-now {
                background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
                color: #fff;
            }
            .pwa-update-now:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);
            }
        `;

        container.appendChild(style);

        // 绑定事件
        const laterBtn = container.querySelector('.pwa-update-later');
        const nowBtn = container.querySelector('.pwa-update-now');
        const overlay = container.querySelector('.pwa-update-overlay');

        laterBtn.addEventListener('click', () => dismissPrompt(container, version));
        nowBtn.addEventListener('click', applyUpdate);
        overlay.addEventListener('click', () => dismissPrompt(container, version));

        return container;
    }

    /**
     * 关闭提示
     */
    function dismissPrompt(container, version) {
        container.classList.remove('show');
        localStorage.setItem(CONFIG.STORAGE_KEY, version);
        setTimeout(() => container.remove(), 300);
    }

    /**
     * 应用更新
     */
    function applyUpdate() {
        if (registration && registration.waiting) {
            // 通知Service Worker跳过等待
            registration.waiting.postMessage('skip-waiting');
        } else {
            // 直接刷新
            window.location.reload();
        }
    }

    // ============================================
    // 手动检查接口
    // ============================================

    /**
     * 手动检查更新
     */
    function manualCheck() {
        return checkForUpdate();
    }

    /**
     * 获取更新状态
     */
    function getStatus() {
        return {
            updateAvailable,
            registration: !!registration,
            supported: 'serviceWorker' in navigator
        };
    }

    // ============================================
    // 导出
    // ============================================
    window.PWAUpdate = {
        init: init,
        check: manualCheck,
        getStatus: getStatus,
        applyUpdate: applyUpdate
    };

    // 兼容Xingyu命名空间
    if (window.Xingyu) {
        window.Xingyu.PWAUpdate = window.PWAUpdate;
    }

    // 自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})(window);
