/**
 * 抛硬币模块 (Xingyu.Coin)
 * 抛硬币 UI 交互模块
 */
var Xingyu = Xingyu || {};

Xingyu.Coin = (function() {
    'use strict';

    // ============================================
    // 私有状态
    // ============================================

    let currentCoinType = 'normal';
    let coinCount = 5;
    let flipResults = [];

    // ============================================
    // 私有方法
    // ============================================

    // 初始化抛硬币页面
    function initCoinPage() {
        // 硬币类型选择
        document.querySelectorAll('.coin-type-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.coin-type-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentCoinType = this.dataset.type;
                updateCoinLabels();
            });
        });

        // 次数选择
        document.querySelectorAll('.count-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                coinCount = parseInt(this.dataset.count);
            });
        });

        // 抛硬币按钮
        document.getElementById('flip-coin-btn').addEventListener('click', startFlip);

        // 再抛一次
        document.getElementById('retry-btn').addEventListener('click', resetFlip);

        // 分享结果
        document.getElementById('share-result-btn').addEventListener('click', shareResult);

        // 清空历史
        document.getElementById('clear-history-btn').addEventListener('click', clearHistory);

        updateCoinLabels();
    }

    // 更新硬币标签
    function updateCoinLabels() {
        const coinType = COIN_TYPES[currentCoinType];
        document.getElementById('coin-front-text').textContent = coinType.heads;
        document.getElementById('coin-back-text').textContent = coinType.tails;
    }

    // 开始抛硬币
    function startFlip() {
        const question = document.getElementById('coin-question').value.trim();

        // 隐藏输入区域，显示动画区域
        document.querySelector('.coin-input-section').style.display = 'none';
        document.querySelector('.coin-animation-section').style.display = 'block';

        // 开始抛硬币动画
        playFlipAnimation(question);
    }

    // 播放抛硬币动画
    function playFlipAnimation(question) {
        const coin = document.getElementById('coin');
        const status = document.getElementById('flip-status');

        // 执行抛硬币
        flipResults = flipCoin(coinCount, currentCoinType);

        // 计算旋转次数（根据结果）
        const finalResult = flipResults.results[0];
        const rotations = 5 + (finalResult.result === 'heads' ? 0 : 0.5);

        // 添加动画类
        coin.style.transform = `rotateY(${rotations * 360}deg)`;

        // 更新状态文字
        let flipIndex = 0;
        const flipInterval = setInterval(() => {
            flipIndex++;
            if (flipIndex <= coinCount) {
                status.textContent = `第 ${flipIndex} 次抛硬币中...`;
            }
        }, 300);

        // 等待动画完成
        setTimeout(() => {
            clearInterval(flipInterval);
            showResults(question);
        }, 2000);
    }

    // 显示结果
    function showResults(question) {
        const coinType = COIN_TYPES[currentCoinType];

        // 隐藏动画区域，显示结果区域
        document.querySelector('.coin-animation-section').style.display = 'none';
        document.querySelector('.coin-result-section').style.display = 'block';

        if (coinCount === 1) {
            // 单次结果
            const result = flipResults.results[0];
            document.getElementById('single-result').style.display = 'block';
            document.getElementById('multiple-result').style.display = 'none';

            const finalCoin = document.getElementById('final-coin');
            const finalContent = document.getElementById('final-coin-content');

            finalCoin.className = `final-coin ${result.result === 'heads' ? 'heads' : 'tails'}`;
            finalContent.textContent = result.label;

            const suggestion = getCoinSuggestion(result.result, question);
            document.getElementById('result-suggestion').textContent = suggestion;

        } else {
            // 多次结果
            document.getElementById('single-result').style.display = 'none';
            document.getElementById('multiple-result').style.display = 'block';

            // 更新统计
            document.getElementById('summary-heads-label').textContent = coinType.heads;
            document.getElementById('summary-tails-label').textContent = coinType.tails;
            document.getElementById('summary-heads-count').textContent = flipResults.summary.heads;
            document.getElementById('summary-tails-count').textContent = flipResults.summary.tails;
            document.getElementById('summary-heads-percent').textContent = flipResults.summary.headsPercent + '%';
            document.getElementById('summary-tails-percent').textContent = flipResults.summary.tailsPercent + '%';

            // 更新结果列表
            const resultsList = document.getElementById('results-list');
            resultsList.innerHTML = flipResults.results.map((r, i) => `
                <div class="result-item ${r.result}">
                    <span class="result-index">${i + 1}</span>
                    <span class="result-label">${r.label}</span>
                </div>
            `).join('');
        }

        // 保存到历史记录
        saveToHistory(question);

        // 重置硬币动画
        setTimeout(() => {
            document.getElementById('coin').style.transform = '';
        }, 100);
    }

    // 保存到历史记录
    function saveToHistory(question) {
        const history = getData('xingyu:coinHistory', []);

        const record = {
            type: currentCoinType,
            count: coinCount,
            results: flipResults,
            question: question,
            timestamp: new Date().toISOString()
        };

        history.unshift(record);

        // 只保留最近30条记录
        if (history.length > 30) {
            history.pop();
        }

        saveData('xingyu:coinHistory', history);
        loadHistory();
    }

    // 加载历史记录
    function loadHistory() {
        const history = getData('xingyu:coinHistory', []);
        const historyList = document.getElementById('history-list');

        if (history.length === 0) {
            historyList.innerHTML = '<p class="empty-history">暂无历史记录</p>';
            return;
        }

        historyList.innerHTML = history.map((record, index) => {
            const date = new Date(record.timestamp);
            const timeAgo = getTimeAgo(date);
            const coinType = COIN_TYPES[record.type];

            let resultSummary = '';
            if (record.count === 1) {
                resultSummary = record.results.results[0].label;
            } else {
                resultSummary = `${coinType.heads}${record.results.summary.heads} ${coinType.tails}${record.results.summary.tails}`;
            }

            return `
                <div class="history-item">
                    <div class="history-time">${timeAgo}</div>
                    <div class="history-detail">
                        ${record.question ? `"${record.question}"` : '抛硬币'}
                        <span class="history-result">${resultSummary}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 清空历史记录
    function clearHistory() {
        if (confirm('确定要清空所有历史记录吗？')) {
            removeData('xingyu:coinHistory');
            loadHistory();
            showToast('历史记录已清空', 'message--success');
        }
    }

    // 分享结果
    function shareResult() {
        const coinType = COIN_TYPES[currentCoinType];
        const question = document.getElementById('coin-question').value.trim();

        let shareText = `🪙 ${coinType.name}抛硬币\n`;

        if (coinCount === 1) {
            const result = flipResults.results[0];
            const suggestion = getCoinSuggestion(result.result, question);
            shareText += `\n结果：${result.label}\n\n${suggestion}`;
        } else {
            shareText += `\n${coinType.heads}：${flipResults.summary.heads}次 (${flipResults.summary.headsPercent}%)\n`;
            shareText += `${coinType.tails}：${flipResults.summary.tails}次 (${flipResults.summary.tailsPercent}%)`;
        }

        if (question) {
            shareText = `问题：${question}\n\n` + shareText;
        }

        shareText += '\n\n来自星语 - 专业命理测算平台';

        if (navigator.share) {
            navigator.share({
                title: coinType.name + '抛硬币',
                text: shareText
            }).catch(() => {
                shareToClipboard(shareText);
            });
        } else {
            shareToClipboard(shareText);
        }
    }

    // 重置抛硬币
    function resetFlip() {
        document.getElementById('coin-question').value = '';
        document.querySelector('.coin-result-section').style.display = 'none';
        document.querySelector('.coin-input-section').style.display = 'block';
    }

    // 获取相对时间
    function getTimeAgo(date) {
        const now = new Date();
        const diff = Math.floor((now - date) / 1000);

        if (diff < 60) return '刚刚';
        if (diff < 3600) return Math.floor(diff / 60) + '分钟前';
        if (diff < 86400) return Math.floor(diff / 3600) + '小时前';
        if (diff < 604800) return Math.floor(diff / 86400) + '天前';

        return formatDate(date, 'MM-DD HH:mm');
    }

    // ============================================
    // 页面初始化
    // ============================================

    document.addEventListener('DOMContentLoaded', function() {
        initCoinPage();
        loadHistory();
    });

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        initCoinPage,
        updateCoinLabels,
        startFlip,
        shareResult,
        resetFlip,
        clearHistory,
        loadHistory,
        getTimeAgo
    };
})();

// 兼容 HTML 中内联引用
window.startFlip = Xingyu.Coin.startFlip;
window.shareResult = Xingyu.Coin.shareResult;
window.resetFlip = Xingyu.Coin.resetFlip;
window.clearHistory = Xingyu.Coin.clearHistory;
window.getTimeAgo = Xingyu.Coin.getTimeAgo;

console.log('✅ Xingyu.Coin 模块已加载');
