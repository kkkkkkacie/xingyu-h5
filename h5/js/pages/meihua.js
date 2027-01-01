/**
 * 梅花易数核心算法
 * 传统易经参考方法
 */

(function () {
    'use strict';

    // 确保全局变量存在
    window.currentMethod = window.currentMethod || 'time';
    window.currentResult = window.currentResult || null;

    // 八卦对应
    const BAGUA = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

    // 五行属性
    const BAGUA_WUXING = {
        乾: '金',
        兑: '金',
        离: '火',
        震: '木',
        巽: '木',
        坎: '水',
        艮: '土',
        坤: '土'
    };

    // 五行相生
    const WUXING_SHENG = {
        木: '火',
        火: '土',
        土: '金',
        金: '水',
        水: '木'
    };

    // 五行相克
    const WUXING_KE = {
        木: '土',
        土: '水',
        水: '火',
        火: '金',
        金: '木'
    };

    // 动爻位置名称
    const MOVING_LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

    /**
     * 基于种子的随机数生成器
     * @param {number} seed - 种子值
     * @returns {function} 随机数函数
     */
    function seededRandom(seed) {
        return function () {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
    }

    /**
     * 数字转卦象
     * @param {number} number - 数字（0-7）
     * @returns {string} 卦象名称
     */
    function getGua(number) {
        return BAGUA[number % 8];
    }

    /**
     * 获取卦象的五行属性
     * @param {string} gua - 卦象名称
     * @returns {string} 五行属性
     */
    function getWuxing(gua) {
        return BAGUA_WUXING[gua] || '未知';
    }

    /**
     * 获取五行关系（本地实现，不依赖外部模块）
     * @param {string} wuxing1 - 第一五行
     * @param {string} wuxing2 - 第二五行
     * @returns {object} 关系对象
     */
    function getWuxingRelation(wuxing1, wuxing2) {
        // 使用本地五行相生相克判断
        const isSheng = (a, b) => WUXING_SHENG[a] === b;
        const isKe = (a, b) => WUXING_KE[a] === b;

        if (isSheng(wuxing2, wuxing1)) {
            return {
                text: `${wuxing2}生${wuxing1}`,
                luck: '大吉（得生助）',
                tone: 'good',
                verdict: '非常有利 - 时机成熟，放手去做'
            };
        } else if (isSheng(wuxing1, wuxing2)) {
            return {
                text: `${wuxing1}生${wuxing2}`,
                luck: '吉（有生机）',
                tone: 'fair',
                verdict: '可以尝试 - 需要付出努力'
            };
        } else if (wuxing1 === wuxing2) {
            return {
                text: `${wuxing1}与${wuxing2}比和`,
                luck: '平（和合）',
                tone: 'flat',
                verdict: '保持现状 - 稳中有进'
            };
        } else if (isKe(wuxing1, wuxing2)) {
            return {
                text: `${wuxing1}克${wuxing2}`,
                luck: '平（主宰）',
                tone: 'caution',
                verdict: '谨慎行事 - 把握分寸'
            };
        } else if (isKe(wuxing2, wuxing1)) {
            return {
                text: `${wuxing2}克${wuxing1}`,
                luck: '凶（受克制）',
                tone: 'bad',
                verdict: '暂不建议 - 等待时机'
            };
        }
        return {
            text: `${wuxing1}与${wuxing2}`,
            luck: '平（一般）',
            tone: 'flat',
            verdict: '保持观望 - 多做准备'
        };
    }

    /**
     * 时间起卦
     * @returns {object} 测算结果
     */
    function timeDivination() {
        const now = new Date();
        const seed = now.getTime();
        const random = seededRandom(seed);

        // 使用时间起卦
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const day = now.getDate();
        const hour = now.getHours();

        // 计算上卦（年+月+日）% 8
        const upper = (year + month + day) % 8;
        // 计算下卦（年+月+日+时）% 8
        const lower = (year + month + day + hour) % 8;
        // 计算动爻（年+月+日+时）% 6
        const moving = (year + month + day + hour) % 6;

        return {
            upperGua: getGua(upper),
            lowerGua: getGua(lower),
            movingLine: moving,
            seed: seed,
            method: 'time'
        };
    }

    /**
     * 数字起卦
     * @param {number} upperNum - 上卦数
     * @param {number} lowerNum - 下卦数
     * @param {number} movingNum - 动异数
     * @returns {object} 测算结果
     */
    function numberDivination(upperNum, lowerNum, movingNum) {
        const seed = upperNum + lowerNum * 1000 + movingNum * 1000000;
        const random = seededRandom(seed);

        const upper = upperNum % 8;
        const lower = lowerNum % 8;
        const moving = movingNum % 6;

        return {
            upperGua: getGua(upper),
            lowerGua: getGua(lower),
            movingLine: moving,
            seed: seed,
            method: 'number'
        };
    }

    /**
     * 解释测算结果（使用增强版模块）
     * @param {object} result - 测算结果
     * @returns {object} 解释结果
     */
    function interpretResult(result) {
        // 使用增强版的Xingyu.Meihua模块
        return Xingyu.Meihua.interpretResult(result);
    }

    /**
     * 生成通俗易懂的卦意解读
     * @param {object} relation - 五行关系
     * @param {object} guaInfo - 卦象信息
     * @returns {string} 通俗解读
     */
    function generateSimpleAdvice(relation, guaInfo) {
        const tone = relation.tone;

        // 根据吉凶判断生成通俗建议
        if (tone === 'good') {
            return `现在的运势非常好！${guaInfo.nature} 这是个难得的好时机，想做什么就大胆去做吧，成功的机会很大！`;
        } else if (tone === 'fair') {
            return `运势不错，有发展的机会。${guaInfo.nature} 只要你肯付出努力，就能得到好的结果。建议保持积极心态，勇敢尝试！`;
        } else if (tone === 'flat') {
            return `目前运势平稳。${guaInfo.nature} 不要急于求成，保持当前的方向稳步前进，时间会给你答案。`;
        } else if (tone === 'caution') {
            return `运势一般，需要谨慎。${guaInfo.nature} 建议多做准备，三思而后行，不要冲动做决定。把握好分寸很重要。`;
        } else if (tone === 'bad') {
            return `当前运势不佳。${guaInfo.nature} 这不是行动的好时机，建议暂时按兵不动，多观察、多反思，等待更好的机会。`;
        }
        return `${guaInfo.nature} 保持平常心，顺势而为，好自为之。`;
    }

    /**
     * 渲染测算结果（白话版，明确指向）
     * @param {object} interpretation - 解释结果
     */
    function renderResult(interpretation) {
        // 更新吉凶横幅
        const luckBanner = document.getElementById('luck-banner');
        const luckIcon = document.getElementById('luck-icon');
        const luckResult = document.getElementById('luck-result');

        // 使用综合批语（白话版）
        const comprehensive = interpretation.comprehensiveVerdict || {
            icon: 'scales',
            text: interpretation.verdict,
            color: '#607D8B'
        };

        // 图标名为线性图标名（scales/check/star/alert/close），渲染为原创 SVG
        if (window.Xingyu && window.Xingyu.Icons) {
            luckIcon.innerHTML = window.Xingyu.Icons.line(comprehensive.icon) || '';
            luckIcon.setAttribute('data-tone-icon', '');
        } else {
            luckIcon.textContent = '';
        }
        // 使用安全方法设置HTML来正确显示换行
        setSafeHTML(luckResult, comprehensive.text.replace(/\n/g, '<br>'));

        // 设置横幅颜色
        if (comprehensive.color === '#4CAF50' || interpretation.tone === 'good') {
            luckBanner.style.background = 'rgba(76, 175, 80, 0.15)';
            luckBanner.style.borderColor = comprehensive.color || '#4CAF50';
            luckResult.style.color = comprehensive.color || '#4CAF50';
        } else if (comprehensive.color === '#8BC34A' || interpretation.tone === 'fair') {
            luckBanner.style.background = 'rgba(139, 188, 74, 0.15)';
            luckBanner.style.borderColor = comprehensive.color || '#8BC34A';
            luckResult.style.color = comprehensive.color || '#8BC34A';
        } else if (comprehensive.color === '#FFC107' || interpretation.tone === 'caution') {
            luckBanner.style.background = 'rgba(255, 193, 7, 0.15)';
            luckBanner.style.borderColor = comprehensive.color || '#FFC107';
            luckResult.style.color = comprehensive.color || '#FFC107';
        } else if (comprehensive.color === '#F44336' || interpretation.tone === 'bad') {
            luckBanner.style.background = 'rgba(244, 67, 54, 0.15)';
            luckBanner.style.borderColor = comprehensive.color || '#F44336';
            luckResult.style.color = comprehensive.color || '#F44336';
        } else {
            luckBanner.style.background = 'rgba(107, 114, 128, 0.15)';
            luckBanner.style.borderColor = comprehensive.color || '#6B7280';
            luckResult.style.color = comprehensive.color || '#6B7280';
        }

        // 基本信息
        document.getElementById('gua-symbol').textContent = interpretation.symbol;
        document.getElementById('gua-name').textContent = interpretation.name;
        document.getElementById('upper-gua').textContent = interpretation.upperGua;
        document.getElementById('lower-gua').textContent = interpretation.lowerGua;
        document.getElementById('moving-line').textContent = interpretation.movingLineName;
        document.getElementById('gua-ci').textContent = interpretation.ci;
        document.getElementById('gua-xiang').textContent = interpretation.xiang;
        document.getElementById('upper-wuxing').textContent = interpretation.upperWuxing;
        document.getElementById('lower-wuxing').textContent = interpretation.lowerWuxing;
        document.getElementById('wuxing-relation').textContent = interpretation.wuxingRelation;
        document.getElementById('luck-level').textContent = interpretation.luck;

        // 简化的建议
        document.getElementById('gua-advice').textContent = interpretation.nature;

        // 卦意解读（简化显示）
        const interpretationContent = document.getElementById('gua-interpretation-content');
        if (interpretationContent && interpretation.detailedInterpretation) {
            const di = interpretation.detailedInterpretation;
            // 简化版：只显示最实用的建议部分
            const interpretationHTML = `
            <div class="interpretation-section advice-highlight" style="background: linear-gradient(135deg, rgba(76, 175, 80, 0.1), rgba(139, 195, 74, 0.1)); padding: 1rem; border-radius: var(--radius-md); border-left: 4px solid #4CAF50;">
                ${di.advice.replace(/\n/g, '<br>')}
            </div>
        `;
            setSafeHTML(interpretationContent, interpretationHTML);
        }

        // 显示变卦信息（简化）
        if (interpretation.biangua) {
            const bianguaContainer = document.getElementById('biangua-container');
            if (bianguaContainer) {
                const bianguaHTML = `
                <h4 style="color: var(--primary-color); margin-bottom: 0.5rem;">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('refresh') : ''} 变卦：${interpretation.bianguaInfo.name}</h4>
                <p style="color: var(--text-secondary);">${interpretation.biangua.upperGua}（上）${interpretation.biangua.lowerGua}（下）</p>
            `;
                setSafeHTML(bianguaContainer, bianguaHTML);
                bianguaContainer.style.display = 'block';
            }
        }

        // 显示结果容器
        document.getElementById('result-container').style.display = 'block';

        // 平滑滚动到结果
        setTimeout(() => {
            document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    /**
     * 开始测算（全局函数）
     */
    window.startDivination = function () {
        try {
            let result;

            if (window.currentMethod === 'time') {
                result = timeDivination();
            } else if (window.currentMethod === 'number') {
                const upperNum = parseInt(document.getElementById('upper-num').value);
                const lowerNum = parseInt(document.getElementById('lower-num').value);
                const movingNum = parseInt(document.getElementById('moving-num').value);

                if (!upperNum || !lowerNum || !movingNum) {
                    showToast('请输入三个数字', 'message--warning');
                    return;
                }

                if (
                    upperNum < 1 ||
                    upperNum > 999 ||
                    lowerNum < 1 ||
                    lowerNum > 999 ||
                    movingNum < 1 ||
                    movingNum > 999
                ) {
                    showToast('数字范围应为1-999', 'message--warning');
                    return;
                }

                result = numberDivination(upperNum, lowerNum, movingNum);
            }

            window.currentResult = interpretResult(result);
            renderResult(window.currentResult);

            // 保存到统一历史记录
            try {
                if (window.Xingyu && window.Xingyu.History) {
                    window.Xingyu.History.saveHistory(
                        'MEIHUA',
                        {
                            method: window.currentMethod,
                            upperGua: window.currentResult.upperGua,
                            lowerGua: window.currentResult.lowerGua,
                            movingLine: window.currentResult.movingLineName,
                            name: window.currentResult.name,
                            luck: window.currentResult.luck
                        },
                        `${window.currentResult.name} | ${window.currentResult.luck}`
                    );
                }
            } catch (e) {
                // 忽略非关键异常，不影响主流程
            }
        } catch (error) {
            console.error('梅花易数参考出错:', error);
            showToast('占卜过程出错：' + error.message, 'message--error');
        }
    };

    /**
     * 分享结果（全局函数）
     */
    window.shareResult = function () {
        if (!window.currentResult) return;

        const text = `【梅花易数参考结果】\n卦象：${window.currentResult.name} ${window.currentResult.symbol}\n上卦：${window.currentResult.upperGua}（${window.currentResult.upperWuxing}）\n下卦：${window.currentResult.lowerGua}（${window.currentResult.lowerWuxing}）\n动爻：${window.currentResult.movingLineName}\n五行关系：${window.currentResult.wuxingRelation}\n吉凶：${window.currentResult.luck}\n卦意：${window.currentResult.nature}`;

        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                showToast('结果已复制到剪贴板', 'message--success');
            });
        } else {
            // 降级处理
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showToast('结果已复制到剪贴板', 'message--success');
        }
    };

    /**
     * 重置工具（全局函数）
     */
    window.resetTool = function () {
        document.getElementById('result-container').style.display = 'none';
        document.getElementById('upper-num').value = '';
        document.getElementById('lower-num').value = '';
        document.getElementById('moving-num').value = '';
        document.querySelector('.tool-input').scrollIntoView({ behavior: 'smooth' });
        window.currentResult = null;
    };

    // 初始化
    document.addEventListener('DOMContentLoaded', () => {
        // 设置起卦方式按钮
        document.querySelectorAll('.method-btn').forEach(btn => {
            btn.onclick = () => {
                window.currentMethod = btn.dataset.method;

                // 更新选中状态
                document.querySelectorAll('.method-btn').forEach(b => {
                    b.classList.remove('active');
                });
                btn.classList.add('active');

                // 显示/隐藏数字输入
                const numberInput = document.getElementById('number-input');
                if (window.currentMethod === 'number') {
                    numberInput.style.display = 'block';
                } else {
                    numberInput.style.display = 'none';
                }
            };
        });
    });
})();
