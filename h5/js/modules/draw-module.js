/**
 * 抽签占卜模块 (Xingyu.Draw)
 * 观音灵签 UI 交互模块
 */
var Xingyu = Xingyu || {};

Xingyu.Draw = (function() {
    'use strict';

    // ============================================
    // 私有状态
    // ============================================

    let currentResult = null;
    let isDrawing = false;

    // ============================================
    // 私有方法
    // ============================================

    // 摇签
    function drawLottery() {
        if (isDrawing) return;

        const questionType = document.getElementById('question-type').value;
        const questionTypes = {
            'fortune': '财运',
            'career': '事业',
            'love': '感情',
            'health': '健康',
            'study': '学业',
            'family': '家庭',
            'travel': '出行',
            'other': '其他'
        };

        const question = questionTypes[questionType] || '所求';

        // 开始动画
        isDrawing = true;
        const drawBtn = document.getElementById('draw-btn');
        const lotContainer = document.getElementById('lot-container');

        drawBtn.disabled = true;
        drawBtn.textContent = '🎲 摇签中...';

        // 添加摇晃动画
        lotContainer.classList.add('shaking');

        // 模拟摇签时间
        setTimeout(() => {
            lotContainer.classList.remove('shaking');
            const lotResult = shakeLot();
            const interpretation = interpretLot(question, lotResult);

            currentResult = {
                ...lotResult,
                interpretation,
                question
            };

            renderResult(currentResult);

            drawBtn.disabled = false;
            drawBtn.textContent = '🎲 摇签求签';
            isDrawing = false;
        }, 2000);
    }

    // 渲染结果
    function renderResult(result) {
        // 签号和结果
        document.getElementById('lot-number').textContent = `第${result.number}签`;
        document.getElementById('lot-result').textContent = result.result;

        // 签文
        document.getElementById('lot-poem').textContent = result.poem;

        // 解签
        document.getElementById('lot-interpretation').textContent = result.interpretation.meaning;

        // 吉凶判断
        const verdictBanner = document.getElementById('verdict-banner');
        const verdictIcon = document.getElementById('verdict-icon');
        const verdictResult = document.getElementById('verdict-result');

        if (result.result === '上上签') {
            verdictIcon.textContent = '✅';
            verdictResult.textContent = '大吉大利 - 放心去做';
            verdictBanner.style.background = 'rgba(76, 175, 80, 0.15)';
            verdictBanner.style.borderColor = '#4CAF50';
        } else if (result.result === '上签') {
            verdictIcon.textContent = '👍';
            verdictResult.textContent = '吉兆有望 - 仍需努力';
            verdictBanner.style.background = 'rgba(139, 188, 74, 0.15)';
            verdictBanner.style.borderColor = '#8BC34A';
        } else if (result.result === '中平签') {
            verdictIcon.textContent = '⚖️';
            verdictResult.textContent = '平平而已 - 谨慎行事';
            verdictBanner.style.background = 'rgba(255, 193, 7, 0.15)';
            verdictBanner.style.borderColor = '#FFC107';
        } else {
            verdictIcon.textContent = '⚠️';
            verdictResult.textContent = '多有阻碍 - 三思后行';
            verdictBanner.style.background = 'rgba(244, 67, 54, 0.15)';
            verdictBanner.style.borderColor = '#F44336';
        }

        // 显示结果
        document.getElementById('result-container').style.display = 'block';
        document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
    }

    // 分享结果
    function shareResult() {
        if (!currentResult) return;

        const text = `【观音灵签】\n第${currentResult.number}签 ${currentResult.result}\n\n${currentResult.poem}\n\n解签：${currentResult.interpretation.meaning}`;

        shareToClipboard(text);
    }

    // 重置工具
    function resetTool() {
        document.getElementById('result-container').style.display = 'none';
        document.querySelector('.tool-input').scrollIntoView({ behavior: 'smooth' });
    }

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        drawLottery,
        renderResult,
        shareResult,
        resetTool
    };
})();

// 兼容 HTML 中内联 onclick 引用
window.drawLottery = Xingyu.Draw.drawLottery;
window.shareResult = Xingyu.Draw.shareResult;
window.resetTool = Xingyu.Draw.resetTool;

console.log('✅ Xingyu.Draw 模块已加载');
