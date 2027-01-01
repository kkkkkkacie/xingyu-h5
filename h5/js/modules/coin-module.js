/**
 * 抛硬币模块 (Xingyu.Coin) v2.0
 * 增强版 - 提供丰富的解读内容和行动指南
 */
var Xingyu = Xingyu || {};

Xingyu.Coin = (function () {
    'use strict';

    // ============================================
    // 私有状态
    // ============================================

    let currentCoinType = 'normal';
    let coinCount = 5;
    let flipResults = [];
    let currentInterpretation = null;

    // ============================================
    // 私有方法
    // ============================================

    // 初始化抛硬币页面
    function initCoinPage() {
        // 硬币类型选择
        document.querySelectorAll('.coin-type-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                document.querySelectorAll('.coin-type-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentCoinType = this.dataset.type;
                updateCoinLabels();
            });
        });

        // 次数选择
        document.querySelectorAll('.count-btn').forEach(btn => {
            btn.addEventListener('click', function () {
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
        const questionInputEl = document.getElementById('coin-question');
        const question =
            window.Xingyu && window.Xingyu.Security && window.Xingyu.Security.sanitizeUserInput
                ? window.Xingyu.Security.sanitizeUserInput(questionInputEl.value)
                : questionInputEl.value.replace(/[<>`]/g, '').trim();
        questionInputEl.value = question;

        // 隐藏输入区域，显示动画区域
        document.querySelector('.coin-input-section').style.display = 'none';
        document.querySelector('.coin-animation-section').style.display = 'block';

        // 开始抛硬币动画
        playFlipAnimation(question);
    }

    // 播放抛硬币动画（优化版 - 更流畅自然）
    function playFlipAnimation(question) {
        const coin = document.getElementById('coin');
        const status = document.getElementById('flip-status');

        // 执行抛硬币
        flipResults = flipCoin(coinCount, currentCoinType);

        // 根据最终结果计算旋转角度
        const finalResult = flipResults.results[0];
        // 5次完整旋转 + 最终调整（正面: 0度, 反面: 180度）
        const finalRotation = 5 * 360 + (finalResult.result === 'heads' ? 0 : 180);

        // 设置CSS变量来控制最终角度
        coin.style.setProperty('--final-rotation', finalRotation + 'deg');

        // 重置动画
        coin.style.animation = 'none';
        coin.offsetHeight; // 强制回流
        coin.style.animation = 'coinToss 1.5s ease-out forwards';

        // 更新状态文字（带动画效果）
        let flipIndex = 0;
        status.textContent = '🪙 抛起硬币...';
        const flipInterval = setInterval(() => {
            flipIndex++;
            if (flipIndex <= coinCount) {
                status.textContent = `🪙 第 ${flipIndex} 次翻转中...`;
            }
        }, 200);

        // 等待动画完成
        setTimeout(() => {
            clearInterval(flipInterval);
            // 添加落地弹跳效果
            coin.classList.add('landing');
            status.textContent = '✨ 结果出来了！';

            setTimeout(() => {
                showResults(question);
            }, 300);
        }, 1600);
    }

    // 显示结果 - 增强版
    function showResults(question) {
        const coinType = COIN_TYPES[currentCoinType];
        const coin = document.getElementById('coin');

        // 移除动画类，准备下次使用
        coin.classList.remove('landing');
        coin.style.animation = '';

        // 隐藏动画区域，显示结果区域
        document.querySelector('.coin-animation-section').style.display = 'none';
        document.querySelector('.coin-result-section').style.display = 'block';

        if (coinCount === 1) {
            // 单次结果 - 增强版
            const result = flipResults.results[0];
            document.getElementById('single-result').style.display = 'block';
            document.getElementById('multiple-result').style.display = 'none';

            const finalCoin = document.getElementById('final-coin');
            const finalContent = document.getElementById('final-coin-content');

            finalCoin.className = `final-coin ${result.result === 'heads' ? 'heads' : 'tails'}`;
            finalContent.textContent = result.label;

            // 获取详细解读
            currentInterpretation = getDetailedInterpretation(result.result, question, 'decision');

            // 构建增强的结果HTML
            const suggestionEl = document.getElementById('result-suggestion');
            setSafeHTML(
                suggestionEl,
                `
                <div class="interpretation-card">
                    <div class="interpretation-header">
                        <span class="interpretation-icon">${currentInterpretation.symbol}</span>
                        <span class="interpretation-title">${currentInterpretation.title}</span>
                        <span class="interpretation-confidence">置信度 ${currentInterpretation.confidence}%</span>
                    </div>
                    <div class="interpretation-content">
                        <p class="main-reading">${currentInterpretation.mainInterpretation}</p>
                    </div>
                </div>

                <div class="aspects-section">
                    <h4>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('book') : ''} 多维度解读</h4>
                    <div class="aspects-grid">
                        ${Object.entries(currentInterpretation.aspects)
                            .map(
                                ([key, value]) => `
                            <div class="aspect-item">
                                <span class="aspect-label">${getAspectsLabel(key)}</span>
                                <span class="aspect-content">${value}</span>
                            </div>
                        `
                            )
                            .join('')}
                    </div>
                </div>

                <div class="actions-section">
                    <h4>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('target') : ''} 行动建议</h4>
                    <ul class="actions-list">
                        ${currentInterpretation.actions
                            .map(
                                action => `
                            <li>${action}</li>
                        `
                            )
                            .join('')}
                    </ul>
                </div>

                <div class="affirmation-section">
                    <h4>✨ 今日肯定语</h4>
                    <p class="affirmation-text">"${currentInterpretation.affirmation}"</p>
                </div>

                <div class="tip-section">
                    <p class="tip-text">${currentInterpretation.tip}</p>
                </div>
            `
            );
        } else {
            // 多次结果 - 增强版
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
            setSafeHTML(
                resultsList,
                flipResults.results
                    .map(
                        (r, i) => `
                <div class="result-item ${r.result}">
                    <span class="result-index">${i + 1}</span>
                    <span class="result-label">${r.label}</span>
                    ${r.symbol ? `<span class="result-symbol">${r.symbol}</span>` : ''}
                </div>
            `
                    )
                    .join('')
            );

            // 获取综合解读
            const multipleInterpretation = getMultipleFlipInterpretation(flipResults.summary, question);
            currentInterpretation = multipleInterpretation;

            // 添加综合解读到结果列表后面
            let interpretationHtml = resultsList.innerHTML;
            interpretationHtml += `
                <div class="multiple-interpretation">
                    <div class="verdict-badge ${multipleInterpretation.verdict.includes('肯定') ? 'positive' : multipleInterpretation.verdict.includes('否定') ? 'negative' : 'neutral'}">
                        ${multipleInterpretation.verdict}
                    </div>
                    <div class="verdict-description">${multipleInterpretation.description}</div>
                    <div class="verdict-advice">
                        <strong>建议：</strong>${multipleInterpretation.advice}
                    </div>
                    ${
                        multipleInterpretation.streakAnalysis
                            ? `
                        <div class="streak-analysis">${multipleInterpretation.streakAnalysis}</div>
                    `
                            : ''
                    }
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: ${multipleInterpretation.confidence}%"></div>
                        <span class="confidence-label">置信度 ${multipleInterpretation.confidence}%</span>
                    </div>
                </div>
            `;
            setSafeHTML(resultsList, interpretationHtml);
        }

        // 保存到历史记录
        saveToHistory(question);

        // 重置硬币动画
        setTimeout(() => {
            document.getElementById('coin').style.transform = '';
        }, 100);
    }

    // 获取问题类型标签
    function getAspectsLabel(key) {
        const labels = {
            decision: '🤔 决策',
            timing: '⏰ 时机',
            emotion: '❤️ 情感',
            relationship: '💕 关系',
            career: '💼 事业',
            finance: '💰 财运'
        };
        return labels[key] || key;
    }

    // 保存到历史记录
    function saveToHistory(question) {
        const history = getData('xingyu:coinHistory', []);

        const record = {
            type: currentCoinType,
            count: coinCount,
            results: flipResults,
            question: question,
            interpretation: currentInterpretation ? currentInterpretation.title : '',
            timestamp: new Date().toISOString()
        };

        history.unshift(record);

        // 只保留最近30条记录
        if (history.length > 30) {
            history.pop();
        }

        saveData('xingyu:coinHistory', history);
        loadHistory();

        // 保存到统一历史记录
        try {
            if (window.Xingyu && window.Xingyu.History) {
                const coinType = COIN_TYPES[currentCoinType];
                let summary = '';
                if (coinCount === 1) {
                    summary = flipResults.results[0].label;
                } else {
                    summary = `${coinType.heads}${flipResults.summary.heads} ${coinType.tails}${flipResults.summary.tails}`;
                }
                window.Xingyu.History.saveHistory(
                    'COIN',
                    {
                        type: currentCoinType,
                        count: coinCount,
                        results: flipResults,
                        question: question
                    },
                    `${coinType.name} | ${summary}`
                );
            }
        } catch (e) {
            // 忽略非关键异常，不影响主流程
        }
    }

    // 加载历史记录
    function loadHistory() {
        const history = getData('xingyu:coinHistory', []);
        const historyList = document.getElementById('history-list');

        if (history.length === 0) {
            setSafeHTML(historyList, '<p class="empty-history">暂无历史记录</p>');
            return;
        }

        setSafeHTML(
            historyList,
            history
                .map((record, index) => {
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
                        ${record.question ? `"${escapeHTML(String(record.question))}"` : '抛硬币'}
                        <span class="history-result">${resultSummary}</span>
                        ${record.interpretation ? `<span class="history-interpretation">${escapeHTML(String(record.interpretation))}</span>` : ''}
                    </div>
                </div>
            `;
                })
                .join('')
        );
    }

    // 清空历史记录
    function clearHistory() {
        if (confirm('确定要清空所有历史记录吗？')) {
            removeData('xingyu:coinHistory');
            loadHistory();
            showToast('历史记录已清空', 'message--success');
        }
    }

    // 分享结果 - 增强版
    function shareResult() {
        const coinType = COIN_TYPES[currentCoinType];
        const questionInputEl = document.getElementById('coin-question');
        const question =
            window.Xingyu && window.Xingyu.Security && window.Xingyu.Security.sanitizeUserInput
                ? window.Xingyu.Security.sanitizeUserInput(questionInputEl.value)
                : questionInputEl.value.replace(/[<>`]/g, '').trim();
        questionInputEl.value = question;

        let shareText = `🪙 ${coinType.name}抛硬币\n`;

        if (coinCount === 1 && currentInterpretation) {
            const result = flipResults.results[0];
            shareText += `\n【${currentInterpretation.title}】\n`;
            shareText += `结果：${result.label}\n\n`;
            shareText += `${currentInterpretation.mainInterpretation}\n\n`;
            shareText += `🎯 行动建议：\n${currentInterpretation.actions.map((a, i) => `${i + 1}. ${a}`).join('\n')}\n\n`;
            shareText += `✨ ${currentInterpretation.affirmation}`;
        } else if (currentInterpretation) {
            shareText += `\n【${currentInterpretation.verdict}】\n`;
            shareText += `${coinType.heads}：${flipResults.summary.heads}次 (${flipResults.summary.headsPercent}%)\n`;
            shareText += `${coinType.tails}：${flipResults.summary.tails}次 (${flipResults.summary.tailsPercent}%)\n\n`;
            shareText += `${currentInterpretation.description}\n\n`;
            shareText += `建议：${currentInterpretation.advice}`;
        }

        if (question) {
            shareText = `❓ 问题：${question}\n\n` + shareText;
        }

        shareText += '\n\n📱 来自星语 - 专业命理测算平台';

        if (navigator.share) {
            navigator
                .share({
                    title: coinType.name + '抛硬币',
                    text: shareText
                })
                .catch(() => {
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
        currentInterpretation = null;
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

    document.addEventListener('DOMContentLoaded', function () {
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
