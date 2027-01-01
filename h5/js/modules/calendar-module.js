/**
 * 黄历查询模块 (Xingyu.Calendar) v2.0
 * 黄历查询 UI 交互模块 - 增强版
 */
var Xingyu = Xingyu || {};

Xingyu.Calendar = (function () {
    'use strict';

    // ============================================
    // 私有状态
    // ============================================

    let currentResult = null;

    // ============================================
    // 私有方法
    // ============================================

    // 设置为今天
    function setToday() {
        const today = formatDate(new Date());
        document.getElementById('query-date').value = today;
        doQueryCalendar();
    }

    // 查询黄历（包装函数，避免与 calendar-data.js 中的函数冲突）
    function doQueryCalendar() {
        try {
            const dateInput = document.getElementById('query-date').value;
            if (!dateInput) {
                showToast('请选择查询日期', 'message--warning');
                return;
            }

            const date = new Date(dateInput);

            currentResult = queryCalendar(date);

            if (!currentResult) {
                showToast('查询失败，请重试', 'message--error');
                return;
            }

            renderResult(currentResult);
        } catch (error) {
            console.error('查询黄历时出错:', error);
            showToast('查询失败：' + error.message, 'message--error');
        }
    }

    // 渲染结果 - 增强版
    function renderResult(result) {
        try {
            // 日期信息
            document.getElementById('result-date').textContent = result.date?.dateString || '';
            document.getElementById('result-year').textContent = result.ganzhi?.year || '';
            document.getElementById('result-weekday').textContent = result.date?.weekday || '';

            const festival = document.getElementById('result-festival');
            if (result.lunar?.festival) {
                festival.innerHTML =
                    (window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : '') +
                    ' ' +
                    result.lunar.festival;
                festival.style.display = 'inline';
            } else {
                festival.style.display = 'none';
            }

            // 宜忌
            const yiList = document.getElementById('yi-list');
            if (result.yiji?.yi) {
                setSafeHTML(
                    yiList,
                    result.yiji.yi
                        .map(
                            item =>
                                `<span class="yiji-item">${window.Xingyu && window.Xingyu.Security ? window.Xingyu.Security.sanitizeHTML(item) : item}</span>`
                        )
                        .join('')
                );
            }

            const jiList = document.getElementById('ji-list');
            if (result.yiji?.ji) {
                setSafeHTML(
                    jiList,
                    result.yiji.ji
                        .map(
                            item =>
                                `<span class="yiji-item">${window.Xingyu && window.Xingyu.Security ? window.Xingyu.Security.sanitizeHTML(item) : item}</span>`
                        )
                        .join('')
                );
            }

            // 冲煞
            document.getElementById('chong-sha').textContent =
                `${result.chongsha?.chong || ''} ${result.chongsha?.sha || ''}`;

            // 五行
            document.getElementById('wuxing').textContent = result.ganzhi?.day
                ? `${GAN_WUXING[result.ganzhi.day[0]] || ''}${ZHI_WUXING[result.ganzhi.day[1]] || ''}`
                : '';

            // 二十八星宿
            const starFortune = result.star?.fortune === '吉' ? '吉' : result.star?.fortune === '凶' ? '凶' : '平';
            document.getElementById('star-message--info').textContent = `${result.star?.name || ''}${starFortune}`;

            // 财神方位
            setSafeHTML(
                document.getElementById('wealth-direction'),
                `
                <div class="direction-icon">window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('compass') : ''</div>
                <div class="direction-text">${result.wealth?.direction || '未知'}</div>
            `
            );

            // 增强版内容
            if (result.detailedAdvice) {
                const advice = result.detailedAdvice;

                // 运势等级
                const fortuneBanner = document.getElementById('fortune-banner');
                const fortuneIcon = document.getElementById('fortune-icon');
                const fortuneLevel = document.getElementById('fortune-level');
                const fortuneScore = document.getElementById('fortune-score');

                if (fortuneBanner && fortuneIcon && fortuneLevel) {
                    fortuneLevel.textContent = advice.fortuneLevel;
                    fortuneScore.textContent = `综合评分: ${advice.fortuneScore}分`;

                    const fortuneConfig = {
                        大吉: { icon: 'star', bg: 'rgba(76, 175, 80, 0.15)', border: '#4CAF50', color: '#4CAF50' },
                        吉: { icon: 'star', bg: 'rgba(139, 195, 74, 0.15)', border: '#8BC34A', color: '#8BC34A' },
                        中平: { icon: 'moon', bg: 'rgba(255, 193, 7, 0.15)', border: '#FFC107', color: '#FFC107' },
                        凶: { icon: 'alert', bg: 'rgba(255, 152, 0, 0.15)', border: '#FF9800', color: '#FF9800' },
                        大凶: { icon: 'close', bg: 'rgba(244, 67, 54, 0.15)', border: '#F44336', color: '#F44336' }
                    };

                    const config = fortuneConfig[advice.fortuneLevel] || fortuneConfig['中平'];
                    fortuneIcon.innerHTML =
                        window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(config.icon) || '' : '';
                    fortuneBanner.style.background = config.bg;
                    fortuneBanner.style.borderColor = config.border;
                    fortuneLevel.style.color = config.color;
                }

                // 详细解读
                const interpretationSection = document.getElementById('interpretation-section');
                const interpretationContent = document.getElementById('interpretation-content');
                if (interpretationSection && interpretationContent && advice.interpretation) {
                    interpretationSection.style.display = 'block';
                    setSafeHTML(
                        interpretationContent,
                        `
                        <div class="interpretation-item overall">
                            <div class="interpretation-label">综合运势</div>
                            <div class="interpretation-text">${advice.interpretation.overall}</div>
                        </div>
                        <div class="interpretation-grid">
                            <div class="interpretation-item">
                                <div class="interpretation-label">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('briefcase') : ''} 事业</div>
                                <div class="interpretation-text">${advice.interpretation.career}</div>
                            </div>
                            <div class="interpretation-item">
                                <div class="interpretation-label">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('coin') : ''} 财运</div>
                                <div class="interpretation-text">${advice.interpretation.wealth}</div>
                            </div>
                            <div class="interpretation-item">
                                <div class="interpretation-label">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('heart') : ''} 感情</div>
                                <div class="interpretation-text">${advice.interpretation.love}</div>
                            </div>
                            <div class="interpretation-item">
                                <div class="interpretation-label">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('aid') : ''} 健康</div>
                                <div class="interpretation-text">${advice.interpretation.health}</div>
                            </div>
                        </div>
                    `
                    );
                }

                // 行动建议
                const actionsSection = document.getElementById('actions-section');
                const actionsList = document.getElementById('calendar-actions-list');
                if (actionsSection && actionsList && advice.actions && advice.actions.length > 0) {
                    actionsSection.style.display = 'block';
                    setSafeHTML(actionsList, advice.actions.map(action => `<li>${action}</li>`).join(''));
                }

                // 幸运指南
                const luckySection = document.getElementById('lucky-section');
                if (luckySection && advice.lucky) {
                    luckySection.style.display = 'block';
                    document.getElementById('lucky-colors').textContent = advice.lucky.colors;
                    document.getElementById('lucky-direction').textContent = advice.lucky.direction;
                    document.getElementById('lucky-numbers').textContent = advice.lucky.number;
                    document.getElementById('lucky-time').textContent = advice.lucky.time;
                }

                // 注意事项
                const cautionsSection = document.getElementById('cautions-section');
                const cautionsList = document.getElementById('cautions-list');
                if (cautionsSection && cautionsList && advice.cautions && advice.cautions.length > 0) {
                    cautionsSection.style.display = 'block';
                    setSafeHTML(cautionsList, advice.cautions.map(caution => `<li>${caution}</li>`).join(''));
                }
            }

            // 每日建议（简版）
            document.getElementById('daily-advice').textContent = result.advice || '';

            // 显示结果
            document.getElementById('result-container').style.display = 'block';
            document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            console.error('渲染结果时出错:', error);
            showToast('显示结果时出错，请重试', 'message--error');
        }
    }

    // 分享结果 - 增强版
    function shareResult() {
        if (!currentResult) return;

        let text = '【黄历查询】\n';
        text += `${currentResult.date.dateString} ${currentResult.ganzhi.year} ${currentResult.date.weekday}\n\n`;

        text += `✅ 宜：${currentResult.yiji.yi.join('、')}\n`;
        text += `❌ 忌：${currentResult.yiji.ji.join('、')}\n\n`;
        text += `${currentResult.chongsha.chong} ${currentResult.chongsha.sha}\n`;
        text += `💰 财神方位：${currentResult.wealth.direction}\n\n`;

        if (currentResult.detailedAdvice) {
            const advice = currentResult.detailedAdvice;
            text += `${advice.fortuneLevel} (${advice.fortuneScore}分)\n\n`;
            text += `💡 ${advice.interpretation.overall}\n\n`;

            if (advice.actions && advice.actions.length > 0) {
                text += '🎯 行动建议：\n';
                advice.actions.forEach((action, i) => {
                    text += `${i + 1}. ${action}\n`;
                });
                text += '\n';
            }

            if (advice.lucky) {
                text += '🍀 幸运指南：\n';
                text += `颜色：${advice.lucky.colors}\n`;
                text += `方位：${advice.lucky.direction}\n`;
                text += `数字：${advice.lucky.number}\n`;
                text += `时辰：${advice.lucky.time}\n\n`;
            }

            if (advice.cautions && advice.cautions.length > 0) {
                text += '⚠️ 注意事项：\n';
                advice.cautions.forEach(caution => {
                    text += `• ${caution}\n`;
                });
            }
        }

        text += '\n🙏 来自星语 - 专业命理测算平台';

        if (navigator.share) {
            navigator
                .share({
                    title: `黄历查询 - ${currentResult.date.dateString}`,
                    text: text
                })
                .catch(() => {
                    shareToClipboard(text);
                });
        } else {
            shareToClipboard(text);
        }
    }

    // 重置工具
    function resetTool() {
        document.getElementById('result-container').style.display = 'none';
        // 隐藏增强区域
        document.getElementById('interpretation-section').style.display = 'none';
        document.getElementById('actions-section').style.display = 'none';
        document.getElementById('lucky-section').style.display = 'none';
        document.getElementById('cautions-section').style.display = 'none';

        document.querySelector('.tool-input').scrollIntoView({ behavior: 'smooth' });
    }

    // ============================================
    // 页面初始化
    // ============================================

    document.addEventListener('DOMContentLoaded', () => {
        const today = formatDate(new Date());
        document.getElementById('query-date').max = today;
    });

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        setToday,
        doQueryCalendar,
        renderResult,
        shareResult,
        resetTool
    };
})();

// 兼容 HTML 中内联 onclick 引用
window.doQueryCalendar = Xingyu.Calendar.doQueryCalendar;
window.setToday = Xingyu.Calendar.setToday;
window.shareResult = Xingyu.Calendar.shareResult;
window.resetTool = Xingyu.Calendar.resetTool;
