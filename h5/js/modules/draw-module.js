/**
 * 传统抽签模块 (Xingyu.Draw) v2.0
 * 观音灵签 UI 交互模块 - 增强版
 */
var Xingyu = Xingyu || {};

Xingyu.Draw = (function () {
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

            // 使用增强版解读
            const detailedInterpretation = getDetailedLotInterpretation(questionType, lotResult);

            currentResult = {
                ...lotResult,
                ...detailedInterpretation,
                questionType: questionType
            };

            renderResult(currentResult);

            drawBtn.disabled = false;
            drawBtn.textContent = '🎲 摇签求签';
            isDrawing = false;
        }, 2000);
    }

    // 渲染结果 - 增强版
    function renderResult(result) {
        // 签号和结果
        document.getElementById('lot-number').textContent = `第${result.number}签`;
        document.getElementById('lot-result').textContent = result.fortune;

        // 签文
        document.getElementById('lot-poem').textContent = result.poem;

        // 主要解读
        const interpretationEl = document.getElementById('lot-interpretation');
        setSafeHTML(
            interpretationEl,
            `
            <div class="main-interpretation">${result.mainInterpretation}</div>
            <div class="specific-meaning">${result.specificMeaning}</div>
        `
        );

        // 多维度解读
        const aspectsSection = document.getElementById('aspects-section');
        if (aspectsSection && result.interpretation) {
            aspectsSection.style.display = 'block';
            document.getElementById('overall-reading').textContent = result.mainInterpretation;
            document.getElementById('content-advice').textContent = result.interpretation.advice;
        }

        // 行动指南
        const actionsSection = document.getElementById('actions-section');
        if (actionsSection && result.actions && result.actions.length > 0) {
            actionsSection.style.display = 'block';
            const actionsList = document.getElementById('actions-list');
            setSafeHTML(
                actionsList,
                result.actions
                    .map(
                        (action, index) => `
                <li>${action}</li>
            `
                    )
                    .join('')
            );
        }

        // 幸运指南
        const luckySection = document.getElementById('lucky-section');
        if (luckySection && result.luckyGuide) {
            luckySection.style.display = 'block';
            document.getElementById('lucky-direction').textContent = result.luckyGuide.direction;
            document.getElementById('lucky-color').textContent = result.luckyGuide.color;
            document.getElementById('lucky-number').textContent = result.luckyGuide.number;
        }

        // 警示
        const warningSection = document.getElementById('warning-section');
        if (warningSection && result.warning) {
            warningSection.style.display = 'block';
            document.getElementById('warning-text').textContent = result.warning;
        }

        // 吉凶判断
        const verdictBanner = document.getElementById('verdict-banner');
        const verdictIcon = document.getElementById('verdict-icon');
        const verdictResult = document.getElementById('verdict-result');

        const lotType = result.lotType || LOT_TYPES[result.fortune] || LOT_TYPES['中平签'];

        verdictIcon.innerHTML =
            window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(lotType.symbol) || '' : '';
        verdictResult.textContent = `${lotType.general} - ${lotType.description}`;
        verdictBanner.style.background = `rgba(${hexToRgb(lotType.color)}, 0.15)`;
        verdictBanner.style.borderColor = lotType.color;

        // 显示结果
        document.getElementById('result-container').style.display = 'block';
        document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });

        // 保存到统一历史记录
        try {
            if (window.Xingyu && window.Xingyu.History) {
                window.Xingyu.History.saveHistory(
                    'DRAW',
                    {
                        questionType: questionType,
                        lotNumber: result.number,
                        fortune: result.fortune,
                        poem: result.poem
                    },
                    `观音灵签 | 第${result.number}签 ${result.fortune}`
                );
            }
        } catch (e) {
            // 忽略非关键异常，不影响主流程
        }
    }

    // 颜色转换辅助函数
    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
            ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
            : '0, 0, 0';
    }

    // 分享结果 - 增强版
    function shareResult() {
        if (!currentResult) return;

        const lotType = currentResult.lotType || LOT_TYPES[currentResult.fortune] || {};
        let shareText = `【观音灵签·第${currentResult.number}签】\n`;
        shareText += `${lotType.symbol || ''} ${currentResult.fortune}\n\n`;
        shareText += `📜 签文：\n${currentResult.poem}\n\n`;
        shareText += `💡 解签：\n${currentResult.mainInterpretation}\n\n`;

        if (currentResult.actions && currentResult.actions.length > 0) {
            shareText += '🎯 行动建议：\n';
            currentResult.actions.forEach((action, i) => {
                shareText += `${i + 1}. ${action}\n`;
            });
            shareText += '\n';
        }

        if (currentResult.luckyGuide) {
            shareText += '🍀 幸运指南：\n';
            shareText += `方位：${currentResult.luckyGuide.direction}\n`;
            shareText += `颜色：${currentResult.luckyGuide.color}\n`;
            shareText += `数字：${currentResult.luckyGuide.number}\n\n`;
        }

        if (currentResult.warning) {
            shareText += `⚠️ 提醒：${currentResult.warning}\n\n`;
        }

        shareText += '🙏 来自星语 - 专业命理测算平台';

        if (navigator.share) {
            navigator
                .share({
                    title: `观音灵签·第${currentResult.number}签`,
                    text: shareText
                })
                .catch(() => {
                    shareToClipboard(shareText);
                });
        } else {
            shareToClipboard(shareText);
        }
    }

    // 重置工具
    function resetTool() {
        document.getElementById('result-container').style.display = 'none';
        // 隐藏可选区域
        document.getElementById('aspects-section').style.display = 'none';
        document.getElementById('actions-section').style.display = 'none';
        document.getElementById('lucky-section').style.display = 'none';
        document.getElementById('warning-section').style.display = 'none';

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
