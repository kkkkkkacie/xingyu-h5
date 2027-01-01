/**
 * 星语 H5 - 历史记录模块
 * 提供测算历史记录的保存、加载、显示功能
 *
 * @version 1.0.0
 * @description 使用LocalStorage存储测算历史，支持跨页面访问
 */

var Xingyu = Xingyu || {};

Xingyu.History = (function () {
    'use strict';

    // ============================================
    // 配置
    // ============================================

    const CONFIG = {
        RETENTION_DAYS: 180, // 测算记录保留天数（隐私过期）
        STORAGE_KEY: 'xingyu:fortuneHistory',
        MAX_HISTORY: 50, // 最多保存50条历史记录
        HISTORY_TYPES: {
            BAZI: { name: '生辰八字', icon: 'bazi' },
            TAROT: { name: '塔罗测算', icon: 'tarot' },
            MEIHUA: { name: '梅花易数', icon: 'meihua' },
            ZIWEI: { name: '紫微斗数', icon: 'ziwei' },
            ASTRO: { name: '星盘分析', icon: 'astro' },
            STARDICE: { name: '星骰测算', icon: 'stardice' },
            PEACH: { name: '桃花运势', icon: 'peach' },
            PRAYER: { name: '求签祈福', icon: 'prayer' },
            DRAW: { name: '传统抽签', icon: 'draw' },
            CALENDAR: { name: '黄历查询', icon: 'calendar' },
            COIN: { name: '抛硬币', icon: 'coin' },
            FORTUNE: { name: '综合运势', icon: 'fortune' },
            DAILY: { name: '每日运势', icon: 'fortune' }
        }
    };

    // 按类型取原创印章图标；旧记录的 emoji 仅作回退
    function renderTypeIcon(record) {
        var sealName = record.sealName || (CONFIG.HISTORY_TYPES[record.type] && CONFIG.HISTORY_TYPES[record.type].icon);
        if (window.Xingyu && window.Xingyu.Icons && sealName) {
            var svg = window.Xingyu.Icons.seal(sealName, 'seal-icon--sm');
            if (svg) return svg;
        }
        return record.typeIcon || '';
    }

    // ============================================
    // 核心功能
    // ============================================

    /**
     * 保存历史记录
     * @param {string} type - 测算类型
     * @param {Object} data - 测算数据
     * @param {string} summary - 结果摘要
     */
    function saveHistory(type, data, summary = '') {
        try {
            // 获取现有历史
            const history = getHistory();

            // 创建新记录
            const record = {
                id: generateId(),
                type: type,
                typeName: CONFIG.HISTORY_TYPES[type]?.name || '未知',
                typeIcon: CONFIG.HISTORY_TYPES[type]?.icon || '🔮', // 旧字段仅作回退
                sealName: CONFIG.HISTORY_TYPES[type]?.icon || 'bazi',
                data: data,
                summary: summary,
                timestamp: new Date().toISOString(),
                date: formatDate(new Date())
            };

            // 添加到历史开头
            history.unshift(record);

            // 限制历史记录数量
            if (history.length > CONFIG.MAX_HISTORY) {
                history.splice(CONFIG.MAX_HISTORY);
            }

            // 保存到LocalStorage
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(history));

            return record;
        } catch (error) {
            console.error('保存历史记录失败:', error);
            return null;
        }
    }

    /**
     * 获取历史记录
     * @param {string} type - 可选，筛选特定类型
     * @returns {Array} 历史记录数组
     */
    function getHistory(type = null) {
        try {
            const historyStr = localStorage.getItem(CONFIG.STORAGE_KEY);
            if (!historyStr) return [];

            let history = JSON.parse(historyStr);

            // 隐私保护：测算记录（含生辰/提问）180 天自动过期清理
            const cutoff = Date.now() - CONFIG.RETENTION_DAYS * 86400000;
            const expired = history.filter(
                record => !record.timestamp || new Date(record.timestamp).getTime() < cutoff
            );
            if (expired.length > 0) {
                history = history.filter(record => record.timestamp && new Date(record.timestamp).getTime() >= cutoff);
                try {
                    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(history));
                } catch (e) {
                    /* 写失败不影响读取 */
                }
            }

            // 筛选特定类型
            if (type) {
                history = history.filter(record => record.type === type);
            }

            return history;
        } catch (error) {
            console.error('读取历史记录失败:', error);
            return [];
        }
    }

    /**
     * 删除历史记录
     * @param {string} id - 记录ID
     */
    function deleteHistory(id) {
        try {
            const history = getHistory();
            const filtered = history.filter(record => record.id !== id);
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(filtered));
        } catch (error) {
            console.error('删除历史记录失败:', error);
        }
    }

    /**
     * 清空所有历史记录
     */
    function clearHistory() {
        try {
            localStorage.removeItem(CONFIG.STORAGE_KEY);
        } catch (error) {
            console.error('清空历史记录失败:', error);
        }
    }

    /**
     * 获取历史记录详情
     * @param {string} id - 记录ID
     * @returns {Object|null} 记录详情
     */
    function getHistoryById(id) {
        const history = getHistory();
        return history.find(record => record.id === id) || null;
    }

    // ============================================
    // UI 渲染
    // ============================================

    /**
     * 渲染历史记录列表
     * @param {string} containerId - 容器元素ID
     * @param {string} type - 可选，筛选特定类型
     * @param {Function} onClick - 点击记录时的回调
     */
    function renderHistoryList(containerId, type = null, onClick = null) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.error('容器不存在:', containerId);
            return;
        }

        const history = getHistory(type);

        if (history.length === 0) {
            setSafeHTML(
                container,
                `
                <div class="history-empty">
                    <div class="history-empty__icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('inbox') : ''}</div>
                    <p>暂无历史记录</p>
                    <p style="font-size: 0.85rem; margin-top: 0.5rem;">完成测算后，记录会自动保存在这里</p>
                </div>
            `
            );
            return;
        }

        let html = '<div class="history-list">';

        history.forEach((record, index) => {
            html += `
                <div class="history-item" data-id="${record.id}" data-index="${index}">
                    <div class="history-item__type">
                        <span class="history-item__icon history-item__icon--seal">${renderTypeIcon(record)}</span>
                        <span class="history-item__name">${record.typeName}</span>
                    </div>
                    <div class="history-item__date">${record.date}</div>
                    ${record.summary ? `<div class="history-item__summary">${truncateText(record.summary, 50)}</div>` : ''}
                </div>
            `;
        });

        html += '</div>';

        // 添加操作按钮
        html += `
            <div class="history-actions" style="margin-top: 1rem; display: flex; gap: 0.5rem; justify-content: center;">
                <button onclick="Xingyu.History.clearHistoryUI('${containerId}', '${type || ''}')" class="btn button--secondary" style="font-size: 0.9rem; padding: 0.5rem 1rem;">
                    ${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('trash') : ''} 清空记录
                </button>
            </div>
        `;

        setSafeHTML(container, html);

        // 绑定点击事件
        if (typeof onClick === 'function') {
            container.querySelectorAll('.history-item').forEach(item => {
                item.addEventListener('click', () => {
                    const id = item.dataset.id;
                    const record = getHistoryById(id);
                    if (record) {
                        onClick(record);
                    }
                });
            });
        }
    }

    /**
     * 渲染历史记录面板（完整UI）
     * @param {string} containerId - 容器元素ID
     * @param {string} type - 可选，筛选特定类型
     * @param {Function} onClick - 点击记录时的回调
     */
    function renderHistoryPanel(containerId, type = null, onClick = null) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.error('容器不存在:', containerId);
            return;
        }

        const history = getHistory(type);
        const totalCount = getHistory().length;

        let html = `
            <div class="history-panel">
                <div class="history-header">
                    <h3 class="history-title">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('history') : ''} 测算历史</h3>
                    <span style="color: var(--text-muted); font-size: 0.9rem;">
                        共 ${totalCount} 条记录
                    </span>
                </div>
        `;

        if (history.length === 0) {
            html += `
                <div class="history-empty">
                    <div class="history-empty__icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('inbox') : ''}</div>
                    <p>暂无历史记录</p>
                </div>
            `;
        } else {
            html += '<div class="history-list">';

            history.forEach((record, index) => {
                html += `
                    <div class="history-item" data-id="${record.id}">
                        <div class="history-item__type">
                            <span class="history-item__icon history-item__icon--seal">${renderTypeIcon(record)}</span>
                            <span class="history-item__name">${record.typeName}</span>
                        </div>
                        <div class="history-item__date">${record.date}</div>
                        ${record.summary ? `<div class="history-item__summary">${truncateText(record.summary, 80)}</div>` : ''}
                    </div>
                `;
            });

            html += '</div>';

            // 添加操作按钮
            html += `
                <div class="history-actions" style="margin-top: 1rem; display: flex; gap: 0.5rem; justify-content: center;">
                    <button onclick="Xingyu.History.clearHistoryUI('${containerId}', '${type || ''}')" class="btn button--secondary" style="font-size: 0.9rem; padding: 0.5rem 1rem;">
                        🗑️ 清空记录
                    </button>
                </div>
            `;
        }

        html += '</div>';

        setSafeHTML(container, html);

        // 绑定点击事件
        if (typeof onClick === 'function') {
            container.querySelectorAll('.history-item').forEach(item => {
                item.addEventListener('click', () => {
                    const id = item.dataset.id;
                    const record = getHistoryById(id);
                    if (record) {
                        onClick(record);
                    }
                });
            });
        }
    }

    /**
     * 清空历史记录UI
     * @param {string} containerId - 容器元素ID
     * @param {string} type - 可选，筛选特定类型
     */
    function clearHistoryUI(containerId, type = null) {
        if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
            clearHistory();
            renderHistoryPanel(containerId, type);
            showToast('历史记录已清空', 'success');
        }
    }

    // ============================================
    // 工具函数
    // ============================================

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID
     */
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * 格式化日期
     * @param {Date} date - 日期对象
     * @returns {string} 格式化后的日期字符串
     */
    function formatDate(date) {
        const now = new Date();
        const diff = now - date;

        // 小于1分钟
        if (diff < 60000) {
            return '刚刚';
        }

        // 小于1小时
        if (diff < 3600000) {
            const minutes = Math.floor(diff / 60000);
            return `${minutes}分钟前`;
        }

        // 今天
        if (date.toDateString() === now.toDateString()) {
            return `今天 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        }

        // 昨天
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (date.toDateString() === yesterday.toDateString()) {
            return `昨天 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        }

        // 其他
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${month}-${day} ${hours}:${minutes}`;
    }

    /**
     * 截断文本
     * @param {string} text - 原始文本
     * @param {number} maxLength - 最大长度
     * @returns {string} 截断后的文本
     */
    function truncateText(text, maxLength) {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }

    /**
     * 显示提示信息
     * @param {string} message - 提示内容
     * @param {string} type - 提示类型
     */
    function showToast(message, type = 'info') {
        // 如果页面有showToast函数，使用它
        if (typeof window.showToast === 'function') {
            window.showToast(message, type);
        } else {
            // 否则使用简单的alert
            alert(message);
        }
    }

    // ============================================
    // 导出公共 API
    // ============================================

    return Object.freeze({
        // 配置
        CONFIG: Object.freeze(CONFIG),

        // 核心功能
        saveHistory,
        getHistory,
        deleteHistory,
        clearHistory,
        getHistoryById,

        // UI 渲染
        renderHistoryList,
        renderHistoryPanel,
        clearHistoryUI
    });
})();
