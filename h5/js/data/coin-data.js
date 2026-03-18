/**
 * 抛硬币数据模块
 */

// 硬币类型
const COIN_TYPES = {
    normal: {
        name: '普通硬币',
        heads: '正面-yes',
        tails: '反面-no',
        color: '#FFD700'
    },
    lucky: {
        name: '幸运硬币',
        heads: '幸运',
        tails: '吉祥',
        color: '#FF6B9D'
    },
    ancient: {
        name: '古铜钱',
        heads: '字面',
        tails: '花面',
        color: '#CD7F32'
    }
};

/**
 * 抛硬币
 * @param {number} count - 抛硬币次数（默认1次）
 * @param {string} type - 硬币类型（默认normal）
 * @returns {object} 抛硬币结果
 */
function flipCoin(count = 1, type = 'normal') {
    const coinType = COIN_TYPES[type] || COIN_TYPES.normal;
    const results = [];

    for (let i = 0; i < count; i++) {
        const isHeads = Math.random() < 0.5;
        results.push({
            index: i + 1,
            result: isHeads ? 'heads' : 'tails',
            label: isHeads ? coinType.heads : coinType.tails
        });
    }

    const headsCount = results.filter(r => r.result === 'heads').length;
    const tailsCount = results.filter(r => r.result === 'tails').length;

    return {
        type: type,
        typeName: coinType.name,
        results: results,
        summary: {
            heads: headsCount,
            tails: tailsCount,
            headsPercent: Math.round((headsCount / count) * 100),
            tailsPercent: Math.round((tailsCount / count) * 100)
        }
    };
}

/**
 * 抛加权硬币（带概率控制）
 * @param {number} headsProb - 正面概率（0-1）
 * @returns {object} 抛硬币结果
 */
function flipWeightedCoin(headsProb = 0.5) {
    const isHeads = Math.random() < headsProb;
    const coinType = COIN_TYPES.normal;

    return {
        result: isHeads ? 'heads' : 'tails',
        label: isHeads ? coinType.heads : coinType.tails,
        probability: headsProb
    };
}

/**
 * 获取抛硬币建议（基于结果）
 * @param {string} result - 抛硬币结果（heads/tails）
 * @param {string} question - 用户问题（可选）
 * @returns {string} 建议
 */
function getCoinSuggestion(result, question = '') {
    const suggestions = {
        heads: [
            '正面朝上，看来是个好兆头！',
            '正面出现，建议放手去做！',
            '正面向上，运势不错！',
            '正面出现，机会来了！'
        ],
        tails: [
            '反面朝上，可能需要再考虑一下。',
            '反面出现，建议谨慎行事。',
            '反面向上，时机可能未到。',
            '反面出现，不妨换个思路。'
        ]
    };

    const randomSuggestion = suggestions[result][Math.floor(Math.random() * suggestions[result].length)];

    if (question) {
        return `关于"${question}"，${randomSuggestion}`;
    }

    return randomSuggestion;
}

/**
 * 获取连续抛硬币统计
 * @param {Array} results - 抛硬币结果数组
 * @returns {object} 统计信息
 */
function getCoinStats(results) {
    if (!results || results.length === 0) {
        return null;
    }

    const heads = results.filter(r => r.result === 'heads').length;
    const tails = results.filter(r => r.result === 'tails').length;

    // 计算连续情况
    let maxHeadsStreak = 0;
    let maxTailsStreak = 0;
    let currentHeadsStreak = 0;
    let currentTailsStreak = 0;

    results.forEach(r => {
        if (r.result === 'heads') {
            currentHeadsStreak++;
            currentTailsStreak = 0;
            maxHeadsStreak = Math.max(maxHeadsStreak, currentHeadsStreak);
        } else {
            currentTailsStreak++;
            currentHeadsStreak = 0;
            maxTailsStreak = Math.max(maxTailsStreak, currentTailsStreak);
        }
    });

    return {
        total: results.length,
        heads: heads,
        tails: tails,
        headsPercent: Math.round((heads / results.length) * 100),
        tailsPercent: Math.round((tails / results.length) * 100),
        maxHeadsStreak: maxHeadsStreak,
        maxTailsStreak: maxTailsStreak
    };
}
