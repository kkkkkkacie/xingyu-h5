/**
 * 求签祈福模块 (Xingyu.Prayer)
 * 求签祈福 UI 交互模块
 */
var Xingyu = Xingyu || {};

Xingyu.Prayer = (function () {
    'use strict';

    // ============================================
    // 私有状态
    // ============================================

    let currentPrayerType = null;

    // ============================================
    // 私有方法
    // ============================================

    // 初始化祈福页面
    function initPrayerPage() {
        // 绑定祈福类型按钮
        document.querySelectorAll('.prayer-type-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                const type = this.dataset.type;
                selectPrayerType(type);
            });
        });

        // 绑定开始祈福按钮
        document.getElementById('start-prayer-btn').addEventListener('click', startPrayer);

        // 默认记下第一个祈福类型（不切换界面；视觉上标记选中态）
        const firstTypeBtn = document.querySelector('.prayer-type-btn');
        if (firstTypeBtn && !currentPrayerType) {
            currentPrayerType = firstTypeBtn.dataset.type;
            firstTypeBtn.classList.add('prayer-type-btn--active');
        }

        // 绑定更换类型按钮
        document.getElementById('change-type-btn').addEventListener('click', backToTypeSelection);

        // 绑定分享按钮
        document.getElementById('share-result-btn').addEventListener('click', shareResult);

        // 绑定再次祈福按钮
        document.getElementById('retry-btn').addEventListener('click', resetPrayer);
    }

    // 选择祈福类型
    function selectPrayerType(type) {
        currentPrayerType = type;
        const typeInfo = PRAYER_TYPES[type];

        // 更新标题
        document.getElementById('prayer-type-title').textContent = typeInfo.name;

        // 切换显示区域
        document.querySelector('.prayer-types-section').style.display = 'none';
        document.querySelector('.prayer-input-section').style.display = 'block';

        // 更新输入框提示
        const textarea = document.getElementById('prayer-question');
        const placeholders = {
            yuelao: '祈求姻缘美满、早日找到良缘、感情顺利...',
            caishen: '祈求财运亨通、事业兴旺、生意兴隆...',
            health: '祈求身体健康、无病无灾、平安顺遂...',
            xueye: '祈求学业进步、考试成功、金榜题名...',
            guanyin: '祈求家庭平安、万事顺遂、福泽绵长...'
        };
        textarea.placeholder = placeholders[type] || '写下您的祈福心愿...';

        // 添加动画
        document.querySelector('.prayer-input-section').style.animation = 'fadeIn 0.3s ease-out';
    }

    // 开始祈福
    function startPrayer() {
        if (!currentPrayerType || !PRAYER_TYPES[currentPrayerType]) {
            if (typeof showToast === 'function') showToast('请先选择祈福类型');
            return;
        }
        const questionInputEl = document.getElementById('prayer-question');
        const question =
            window.Xingyu && window.Xingyu.Security && window.Xingyu.Security.sanitizeUserInput
                ? window.Xingyu.Security.sanitizeUserInput(questionInputEl.value)
                : questionInputEl.value.replace(/[<>`]/g, '').trim();
        questionInputEl.value = question;

        // 切换到动画区域
        document.querySelector('.prayer-input-section').style.display = 'none';
        document.querySelector('.prayer-animation-section').style.display = 'block';

        // 播放祈福动画
        playPrayerAnimation(question);
    }

    // 播放祈福动画
    function playPrayerAnimation(question) {
        const animationSection = document.querySelector('.prayer-animation-section');
        animationSection.classList.add('praying');

        // 显示祈福咒语
        const mantras = document.querySelectorAll('.prayer-mantra');
        let index = 0;
        const mantraInterval = setInterval(() => {
            mantras.forEach(m => m.classList.remove('active'));
            mantras[index].classList.add('active');
            index = (index + 1) % mantras.length;
        }, 800);

        // 3秒后显示结果
        setTimeout(() => {
            clearInterval(mantraInterval);
            animationSection.classList.remove('praying');
            showPrayerResult(question);
        }, 3000);
    }

    // 显示祈福结果
    function showPrayerResult(question) {
        // 抽签
        const lotResult = drawPrayer(currentPrayerType);
        const interpretation = interpretPrayer(currentPrayerType, lotResult, question);
        const typeInfo = PRAYER_TYPES[currentPrayerType];

        // 更新结果页面
        (function () {
            const map = { '💑': 'heart', '💰': 'coin', '🏥': 'aid', '📚': 'book', '🙏': 'star' };
            const name = map[typeInfo.icon] || 'star';
            const el = document.getElementById('result-icon');
            if (window.Xingyu && window.Xingyu.Icons) {
                el.innerHTML = window.Xingyu.Icons.line(name);
            } else {
                el.textContent = typeInfo.icon || '';
            }
        })();
        document.getElementById('result-type').textContent = typeInfo.name;
        document.getElementById('lot-number').textContent = chineseNumber(lotResult.number);
        document.getElementById('lot-poem').textContent = lotResult.poem;
        document.getElementById('lot-interpretation').textContent = interpretation.interpretation;
        document.getElementById('lot-advice').textContent = interpretation.advice;

        // 显示个性化解读（如果有用户问题）
        const personalBox = document.getElementById('lot-personal-box');
        const personalContent = document.getElementById('lot-personal-content');
        if (personalBox && personalContent && interpretation.personalInterpretation) {
            personalBox.style.display = 'block';
            setSafeHTML(personalContent, interpretation.personalInterpretation.replace(/\n/g, '<br>'));
        } else if (personalBox) {
            personalBox.style.display = 'none';
        }

        // 显示详细解读
        const detailBox = document.getElementById('lot-detail-box');
        const detailContent = document.getElementById('lot-detail-content');
        if (interpretation.aspects && Object.keys(interpretation.aspects).length > 0) {
            detailBox.style.display = 'block';
            let aspectsHtml = '';
            Object.values(interpretation.aspects).forEach(aspect => {
                aspectsHtml += `<p class="lot-aspect-item">${aspect}</p>`;
            });
            setSafeHTML(detailContent, aspectsHtml);
        } else {
            detailBox.style.display = 'none';
        }

        // 显示行动指南
        const actionsBox = document.getElementById('lot-actions-box');
        const actionsList = document.getElementById('lot-actions-list');
        if (interpretation.actions && interpretation.actions.length > 0) {
            actionsBox.style.display = 'block';
            let actionsHtml = '';
            interpretation.actions.forEach((action, index) => {
                actionsHtml += `<span class="lot-action-tag">${index + 1}. ${action}</span>`;
            });
            setSafeHTML(actionsList, actionsHtml);
        } else {
            actionsBox.style.display = 'none';
        }

        // 切换到结果区域
        document.querySelector('.prayer-animation-section').style.display = 'none';
        document.querySelector('.prayer-result-section').style.display = 'block';

        // 添加动画
        document.querySelector('.prayer-result-section').style.animation = 'fadeIn 0.5s ease-out';

        // 保存记录
        savePrayerRecord(currentPrayerType, lotResult, question);

        // 保存到统一历史记录
        try {
            if (window.Xingyu && window.Xingyu.History) {
                const typeInfo = PRAYER_TYPES[currentPrayerType];
                window.Xingyu.History.saveHistory(
                    'PRAYER',
                    {
                        type: currentPrayerType,
                        lotNumber: lotResult.number,
                        question: question,
                        result: lotResult.result
                    },
                    `${typeInfo.name} | 第${chineseNumber(lotResult.number)}签`
                );
            }
        } catch (e) {
            // 忽略非关键异常，不影响主流程
        }
    }

    // 保存祈福记录
    function savePrayerRecord(type, lotResult, question) {
        const records = getData('xingyu:prayerRecords', []);
        records.unshift({
            type: type,
            lotNumber: lotResult.number,
            lotResult: lotResult.result,
            question: question,
            timestamp: new Date().toISOString()
        });

        // 只保留最近50条记录
        if (records.length > 50) {
            records.pop();
        }

        saveData('xingyu:prayerRecords', records);
    }

    // 分享结果
    function shareResult() {
        const typeInfo = PRAYER_TYPES[currentPrayerType];
        const lotNumber = document.getElementById('lot-number').textContent;
        const lotPoem = document.getElementById('lot-poem').textContent;
        const lotInterpretation = document.getElementById('lot-interpretation').textContent;

        const shareText = `🙏 ${typeInfo.name}\n第${lotNumber}签\n\n${lotPoem}\n\n${lotInterpretation}\n\n来自星语 - 专业命理测算平台`;

        if (navigator.share) {
            navigator
                .share({
                    title: typeInfo.name,
                    text: shareText
                })
                .catch(() => {
                    shareToClipboard(shareText);
                });
        } else {
            shareToClipboard(shareText);
        }
    }

    // 重置祈福
    function resetPrayer() {
        // 清空问题输入
        document.getElementById('prayer-question').value = '';

        // 返回输入区域
        document.querySelector('.prayer-result-section').style.display = 'none';
        document.querySelector('.prayer-input-section').style.display = 'block';
    }

    // 返回类型选择
    function backToTypeSelection() {
        currentPrayerType = null;
        document.getElementById('prayer-question').value = '';

        document.querySelector('.prayer-input-section').style.display = 'none';
        document.querySelector('.prayer-types-section').style.display = 'block';
    }

    // 转换为中文数字
    function chineseNumber(num) {
        const chinese = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
        if (num <= 10) return chinese[num];
        if (num < 20) return '十' + chinese[num % 10];
        return chinese[Math.floor(num / 10)] + '十' + (num % 10 ? chinese[num % 10] : '');
    }

    // 页面加载动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);

    // ============================================
    // 页面初始化
    // ============================================

    document.addEventListener('DOMContentLoaded', function () {
        initPrayerPage();
    });

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        initPrayerPage,
        selectPrayerType,
        startPrayer,
        shareResult,
        resetPrayer,
        backToTypeSelection,
        chineseNumber
    };
})();

// 兼容 HTML 中内联引用
window.selectPrayerType = Xingyu.Prayer.selectPrayerType;
window.startPrayer = Xingyu.Prayer.startPrayer;
window.shareResult = Xingyu.Prayer.shareResult;
window.resetPrayer = Xingyu.Prayer.resetPrayer;
window.backToTypeSelection = Xingyu.Prayer.backToTypeSelection;
window.chineseNumber = Xingyu.Prayer.chineseNumber;
