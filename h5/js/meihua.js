/**
 * 梅花易数核心算法
 * 传统易经占卜方法
 */

// 全局变量
let currentMethod = 'time';
let currentResult = null;

// 八卦对应
const BAGUA = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

// 五行属性
const BAGUA_WUXING = {
    '乾': '金', '兑': '金',
    '离': '火',
    '震': '木', '巽': '木',
    '坎': '水',
    '艮': '土', '坤': '土'
};

// 五行相生
const WUXING_SHENG = {
    '木': '火',
    '火': '土',
    '土': '金',
    '金': '水',
    '水': '木'
};

// 五行相克
const WUXING_KE = {
    '木': '土',
    '土': '水',
    '水': '火',
    '火': '金',
    '金': '木'
};

// 动爻位置名称
const MOVING_LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

/**
 * 基于种子的随机数生成器
 * @param {number} seed - 种子值
 * @returns {function} 随机数函数
 */
function seededRandom(seed) {
    return function() {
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
 * 获取五行关系
 * @param {string} wuxing1 - 第一五行
 * @param {string} wuxing2 - 第二五行
 * @returns {object} 关系对象 {text: 关系描述, luck: 吉凶判断, verdict: 明确判断}
 * 注意：isSheng, isKe 函数已移至 shared-metadata.js
 */
function getWuxingRelation(wuxing1, wuxing2) {
    if (Xingyu.Core.isSheng(wuxing2, wuxing1)) {
        return {
            text: `${wuxing2}生${wuxing1}`,
            luck: '大吉（得生助）',
            verdict: '✅ 非常有利 - 时机成熟，放手去做'
        };
    } else if (Xingyu.Core.isSheng(wuxing1, wuxing2)) {
        return {
            text: `${wuxing1}生${wuxing2}`,
            luck: '吉（有生机）',
            verdict: '👍 可以尝试 - 需要付出努力'
        };
    } else if (wuxing1 === wuxing2) {
        return {
            text: `${wuxing1}与${wuxing2}比和`,
            luck: '平（和合）',
            verdict: '⚖️ 保持现状 - 稳中有进'
        };
    } else if (Xingyu.Core.isKe(wuxing1, wuxing2)) {
        return {
            text: `${wuxing1}克${wuxing2}`,
            luck: '平（主宰）',
            verdict: '⚠️ 谨慎行事 - 把握分寸'
        };
    } else if (Xingyu.Core.isKe(wuxing2, wuxing1)) {
        return {
            text: `${wuxing2}克${wuxing1}`,
            luck: '凶（受克制）',
            verdict: '❌ 暂不建议 - 等待时机'
        };
    } else {
        return {
            text: `${wuxing1}与${wuxing2}`,
            luck: '平（一般）',
            verdict: '⚖️ 保持观望 - 多做准备'
        };
    }
}

/**
 * 时间起卦
 * @returns {object} 占卜结果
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
 * @returns {object} 占卜结果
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
 * 解释占卜结果
 * @param {object} result - 占卜结果
 * @returns {object} 解释结果
 */
function interpretResult(result) {
    const guaInfo = Xingyu.Meihua.getGuaInfo(result.upperGua, result.lowerGua);
    const upperWuxing = Xingyu.Meihua.getWuxing(result.upperGua);
    const lowerWuxing = Xingyu.Meihua.getWuxing(result.lowerGua);
    const relation = getWuxingRelation(upperWuxing, lowerWuxing);

    // 生成通俗易懂的卦意解读
    const simpleAdvice = generateSimpleAdvice(relation, guaInfo);

    return {
        ...guaInfo,
        upperGua: result.upperGua,
        lowerGua: result.lowerGua,
        movingLine: result.movingLine,
        movingLineName: Xingyu.Meihua.MOVING_LINE_NAMES[result.movingLine],
        upperWuxing: upperWuxing,
        lowerWuxing: lowerWuxing,
        wuxingRelation: relation.text,
        luck: relation.luck,
        verdict: relation.verdict,
        nature: simpleAdvice,
        seed: result.seed,
        method: result.method
    };
}

/**
 * 生成通俗易懂的卦意解读
 * @param {object} relation - 五行关系
 * @param {object} guaInfo - 卦象信息
 * @returns {string} 通俗解读
 */
function generateSimpleAdvice(relation, guaInfo) {
    const { verdict } = relation;

    // 根据吉凶判断生成通俗建议
    if (verdict.includes('✅')) {
        return `现在的运势非常好！${guaInfo.nature} 这是个难得的好时机，想做什么就大胆去做吧，成功的机会很大！`;
    } else if (verdict.includes('👍')) {
        return `运势不错，有发展的机会。${guaInfo.nature} 只要你肯付出努力，就能得到好的结果。建议保持积极心态，勇敢尝试！`;
    } else if (verdict.includes('⚖️')) {
        return `目前运势平稳。${guaInfo.nature} 不要急于求成，保持当前的方向稳步前进，时间会给你答案。`;
    } else if (verdict.includes('⚠️')) {
        return `运势一般，需要谨慎。${guaInfo.nature} 建议多做准备，三思而后行，不要冲动做决定。把握好分寸很重要。`;
    } else if (verdict.includes('❌')) {
        return `当前运势不佳。${guaInfo.nature} 这不是行动的好时机，建议暂时按兵不动，多观察、多反思，等待更好的机会。`;
    } else {
        return `${guaInfo.nature} 保持平常心，顺势而为，好自为之。`;
    }
}

/**
 * 渲染占卜结果
 * @param {object} interpretation - 解释结果
 */
function renderResult(interpretation) {
    // 更新吉凶横幅
    const luckBanner = document.getElementById('luck-banner');
    const luckIcon = document.getElementById('luck-icon');
    const luckResult = document.getElementById('luck-result');

    luckIcon.textContent = interpretation.verdict.substring(0, 2);
    luckResult.textContent = interpretation.verdict;

    // 设置横幅颜色
    if (interpretation.verdict.includes('✅')) {
        luckBanner.style.background = 'rgba(76, 175, 80, 0.15)';
        luckBanner.style.borderColor = '#4CAF50';
        luckResult.style.color = '#4CAF50';
    } else if (interpretation.verdict.includes('👍')) {
        luckBanner.style.background = 'rgba(139, 188, 74, 0.15)';
        luckBanner.style.borderColor = '#8BC34A';
        luckResult.style.color = '#8BC34A';
    } else if (interpretation.verdict.includes('⚠️')) {
        luckBanner.style.background = 'rgba(255, 193, 7, 0.15)';
        luckBanner.style.borderColor = '#FFC107';
        luckResult.style.color = '#FFC107';
    } else if (interpretation.verdict.includes('❌')) {
        luckBanner.style.background = 'rgba(244, 67, 54, 0.15)';
        luckBanner.style.borderColor = '#F44336';
        luckResult.style.color = '#F44336';
    } else {
        luckBanner.style.background = 'rgba(107, 114, 128, 0.15)';
        luckBanner.style.borderColor = '#6B7280';
        luckResult.style.color = '#6B7280';
    }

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
    document.getElementById('gua-advice').textContent = interpretation.nature;

    // 显示结果容器
    document.getElementById('result-container').style.display = 'block';

    // 平滑滚动到结果
    setTimeout(() => {
        document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

/**
 * 开始占卜
 */
function startDivination() {
    let result;

    if (currentMethod === 'time') {
        result = timeDivination();
    } else if (currentMethod === 'number') {
        const upperNum = parseInt(document.getElementById('upper-num').value);
        const lowerNum = parseInt(document.getElementById('lower-num').value);
        const movingNum = parseInt(document.getElementById('moving-num').value);

        if (!upperNum || !lowerNum || !movingNum) {
            showToast('请输入三个数字', 'message--warning');
            return;
        }

        if (upperNum < 1 || upperNum > 999 ||
            lowerNum < 1 || lowerNum > 999 ||
            movingNum < 1 || movingNum > 999) {
            showToast('数字范围应为1-999', 'message--warning');
            return;
        }

        result = numberDivination(upperNum, lowerNum, movingNum);
    }

    currentResult = interpretResult(result);
    renderResult(currentResult);
}

/**
 * 分享结果
 */
function shareResult() {
    if (!currentResult) return;

    const text = `【梅花易数占卜结果】\n卦象：${currentResult.name} ${currentResult.symbol}\n上卦：${currentResult.upperGua}（${currentResult.upperWuxing}）\n下卦：${currentResult.lowerGua}（${currentResult.lowerWuxing}）\n动爻：${currentResult.movingLineName}\n五行关系：${currentResult.wuxingRelation}\n吉凶：${currentResult.luck}\n卦意：${currentResult.nature}`;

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
}

/**
 * 重置工具
 */
function resetTool() {
    document.getElementById('result-container').style.display = 'none';
    document.getElementById('upper-num').value = '';
    document.getElementById('lower-num').value = '';
    document.getElementById('moving-num').value = '';
    document.querySelector('.tool-input').scrollIntoView({ behavior: 'smooth' });
    currentResult = null;
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    // 设置起卦方式按钮
    document.querySelectorAll('.method-btn').forEach(btn => {
        btn.onclick = () => {
            currentMethod = btn.dataset.method;

            // 更新选中状态
            document.querySelectorAll('.method-btn').forEach(b => {
                b.classList.remove('active');
            });
            btn.classList.add('active');

            // 显示/隐藏数字输入
            const numberInput = document.getElementById('number-input');
            if (currentMethod === 'number') {
                numberInput.style.display = 'block';
            } else {
                numberInput.style.display = 'none';
            }
        };
    });
});
