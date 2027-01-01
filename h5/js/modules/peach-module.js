/**
 * 桃花运势模块 (Xingyu.Peach)
 * 桃花运势 UI 交互模块
 */
var Xingyu = Xingyu || {};

Xingyu.Peach = (function () {
    'use strict';

    // ============================================
    // 私有状态
    // ============================================

    let currentGender = '女';
    let peachFortune = null;

    // ============================================
    // 私有方法
    // ============================================

    // 初始化桃花运势页面
    function initPeachPage() {
        // 性别选择
        document.querySelectorAll('.gender-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentGender = this.dataset.gender;
            });
        });

        // 查看运势按钮
        document.getElementById('check-fortune-btn').addEventListener('click', checkFortune);

        // 重新测算按钮
        document.getElementById('retry-btn').addEventListener('click', resetFortune);

        // 分享按钮
        document.getElementById('share-result-btn').addEventListener('click', shareResult);
    }

    // 加载用户信息
    function loadUserInfo() {
        const userInfo = getData('userInfo');
        if (userInfo) {
            if (userInfo.birthDate) {
                document.getElementById('birth-date').value = userInfo.birthDate;
            }
            if (userInfo.gender) {
                currentGender = userInfo.gender;
                document.querySelectorAll('.gender-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.gender === userInfo.gender);
                });
            }
        }
    }

    // 查看桃花运势
    function checkFortune() {
        const birthDate = document.getElementById('birth-date').value;

        if (!birthDate) {
            showToast('请选择您的生日', 'message--warning');
            return;
        }

        // 显示加载动画
        document.querySelector('.user-input-section').style.display = 'none';
        document.querySelector('.loading-section').style.display = 'block';

        // 计算桃花运势
        setTimeout(() => {
            peachFortune = calcPeachFortune(new Date(birthDate), currentGender);
            showFortuneResult();
        }, 1500);
    }

    // 显示运势结果
    function showFortuneResult() {
        // 隐藏加载动画，显示结果
        document.querySelector('.loading-section').style.display = 'none';
        document.querySelector('.fortune-result-section').style.display = 'block';

        // 更新结果
        (function () {
            const el = document.getElementById('result-level-icon');
            const raw = (peachFortune.level && peachFortune.level.icon) || '';
            const hearts = (raw.match(/🌸/gu) || []).length;
            if (window.Xingyu && window.Xingyu.Icons) {
                const one = window.Xingyu.Icons.line('heart');
                el.innerHTML = hearts > 0 ? one.repeat(hearts) : window.Xingyu.Icons.line('moon');
            } else {
                el.textContent = raw;
            }
        })();
        document.getElementById('result-level-name').textContent = peachFortune.level.name;
        document.getElementById('result-level-name').style.color = peachFortune.level.color;
        document.getElementById('result-score').textContent = peachFortune.score + '分';
        document.getElementById('poem-text').textContent = peachFortune.poem;
        document.getElementById('detail-direction').textContent = peachFortune.direction.name;
        document.getElementById('detail-color').textContent =
            `${peachFortune.color.name}（${peachFortune.color.meaning}）`;
        document.getElementById('detail-zodiac').textContent = peachFortune.zodiac;
        document.getElementById('detail-chinese-zodiac').textContent = peachFortune.chineseZodiac;

        // 格式化建议内容（保留换行）
        const adviceElement = document.getElementById('advice-text');
        setSafeHTML(adviceElement, formatAdviceContent(peachFortune.advice));

        // 保存记录
        saveFortuneRecord();

        // 保存到统一历史记录
        try {
            if (window.Xingyu && window.Xingyu.History) {
                window.Xingyu.History.saveHistory(
                    'PEACH',
                    {
                        gender: currentGender,
                        birthDate: birthDate,
                        score: peachFortune.score,
                        level: peachFortune.level.name
                    },
                    `${peachFortune.level.name} | ${peachFortune.score}分`
                );
            }
        } catch (e) {
            // 忽略非关键异常，不影响主流程
        }
    }

    // 格式化建议内容
    function formatAdviceContent(advice) {
        if (!advice) return '';

        // 将建议按段落分割并格式化
        let formatted = advice
            // 先处理方位提示（🧭）
            .replace(
                /🧭 桃花方位提示：([^🧭\n]+)/gu,
                '<div class="advice-direction"><strong>' +
                    (window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('compass') : '') +
                    ' 桃花方位提示</strong><br>$1</div>'
            )
            // 处理五行提示（💚/❤️/💛/🤍/💙）
            .replace(
                /(💚|❤️|💛|🤍|💙) 桃花五行属([^，。]+)，([^。]+)/gu,
                '<div class="advice-wuxing"><strong>$1 桃花五行$2</strong><br>$3</div>'
            )
            // 将双换行转换为段落分隔
            .replace(/\n\n/g, '</p><p>')
            // 将单换行转换为br
            .replace(/\n/g, '<br>');
        // 包裹在段落标签中
        // 如果没有段落标签，包裹整个内容
        if (!formatted.startsWith('<')) {
            formatted = '<p>' + formatted + '</p>';
        } else {
            formatted = '<p>' + formatted + '</p>';
        }

        return formatted;
    }

    // 保存运势记录
    function saveFortuneRecord() {
        const records = getData('xingyu:peachFortuneRecords', []);
        records.unshift({
            gender: currentGender,
            score: peachFortune.score,
            level: peachFortune.level.name,
            timestamp: new Date().toISOString()
        });

        // 只保留最近20条记录
        if (records.length > 20) {
            records.pop();
        }

        saveData('xingyu:peachFortuneRecords', records);
    }

    // 分享结果
    function shareResult() {
        const shareText =
            '🌸 桃花运势测算\n\n' +
            `评分：${peachFortune.score}分\n` +
            `${peachFortune.level.icon} ${peachFortune.level.name}\n\n` +
            `🧭 桃花方位：${peachFortune.direction.name}\n` +
            `🎨 桃花颜色：${peachFortune.color.name}\n\n` +
            `📜 ${peachFortune.poem}\n\n` +
            `💡 ${peachFortune.advice}\n\n` +
            '来自星语 - 专业命理测算平台';

        if (navigator.share) {
            navigator
                .share({
                    title: '桃花运势',
                    text: shareText
                })
                .catch(() => {
                    shareToClipboard(shareText);
                });
        } else {
            shareToClipboard(shareText);
        }
    }

    // 重置运势测算
    function resetFortune() {
        peachFortune = null;
        document.querySelector('.fortune-result-section').style.display = 'none';
        document.querySelector('.user-input-section').style.display = 'block';
    }

    // ============================================
    // 页面初始化
    // ============================================

    document.addEventListener('DOMContentLoaded', function () {
        initPeachPage();
        loadUserInfo();
    });

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        initPeachPage,
        loadUserInfo,
        checkFortune,
        showFortuneResult,
        saveFortuneRecord,
        shareResult,
        resetFortune
    };
})();

// 兼容 HTML 中内联引用
window.checkFortune = Xingyu.Peach.checkFortune;
window.shareResult = Xingyu.Peach.shareResult;
window.resetFortune = Xingyu.Peach.resetFortune;
