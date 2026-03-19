/**
 * 黄历查询模块 (Xingyu.Calendar)
 * 黄历查询 UI 交互模块
 */
var Xingyu = Xingyu || {};

Xingyu.Calendar = (function() {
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
            console.log('开始查询黄历，日期:', date);

            currentResult = queryCalendar(date);
            console.log('查询结果:', currentResult);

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

    // 渲染结果
    function renderResult(result) {
        try {
            // 日期信息
            document.getElementById('result-date').textContent = result.date?.dateString || '';
            document.getElementById('result-year').textContent = result.ganzhi?.year || '';
            document.getElementById('result-weekday').textContent = result.date?.weekday || '';

            const festival = document.getElementById('result-festival');
            if (result.lunar?.festival) {
                festival.textContent = '🎉 ' + result.lunar.festival;
                festival.style.display = 'inline';
            } else {
                festival.style.display = 'none';
            }

            // 宜忌
            const yiList = document.getElementById('yi-list');
            if (result.yiji?.yi) {
                yiList.innerHTML = result.yiji.yi.map(item => `<span class="yiji-item">${item}</span>`).join('');
            }

            const jiList = document.getElementById('ji-list');
            if (result.yiji?.ji) {
                jiList.innerHTML = result.yiji.ji.map(item => `<span class="yiji-item">${item}</span>`).join('');
            }

            // 冲煞
            document.getElementById('chong-sha').textContent =
                `${result.chongsha?.chong || ''} ${result.chongsha?.sha || ''}`;

            // 二十八星宿
            const starFortune = result.star?.fortune === '吉' ? '吉' : result.star?.fortune === '凶' ? '凶' : '平';
            document.getElementById('star-message--info').textContent =
                `${result.star?.name || ''}${starFortune}`;

            // 财神方位
            document.getElementById('wealth-direction').innerHTML = `
                <div class="direction-icon">🧭</div>
                <div class="direction-text">${result.wealth?.direction || '未知'}</div>
            `;

            // 每日建议
            document.getElementById('daily-advice').textContent = result.advice || '';

            // 显示结果
            document.getElementById('result-container').style.display = 'block';
            document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            console.error('渲染结果时出错:', error);
            showToast('显示结果时出错，请重试', 'message--error');
        }
    }

    // 分享结果
    function shareResult() {
        if (!currentResult) return;

        const text = `【黄历查询】\n${currentResult.date.dateString} ${currentResult.ganzhi.year}\n\n✅ 宜：${currentResult.yiji.yi.join('、')}\n❌ 忌：${currentResult.yiji.ji.join('、')}\n${currentResult.chongsha.chong} ${currentResult.chongsha.sha}\n💡 ${currentResult.advice}`;

        shareToClipboard(text);
    }

    // 重置工具
    function resetTool() {
        document.getElementById('result-container').style.display = 'none';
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

console.log('✅ Xingyu.Calendar 模块已加载');
