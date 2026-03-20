/**
 * 抛硬币数据模块 - 增强版 v2.0
 * 提供丰富的解读内容和行动指南
 */

// 硬币类型
const COIN_TYPES = {
    normal: {
        name: '普通硬币',
        heads: '正面-YES',
        tails: '反面-NO',
        color: '#FFD700',
        headsSymbol: '✨',
        tailsSymbol: '🌙'
    },
    lucky: {
        name: '幸运硬币',
        heads: '幸运',
        tails: '吉祥',
        color: '#FF6B9D',
        headsSymbol: '🍀',
        tailsSymbol: '🌸'
    },
    ancient: {
        name: '古铜钱',
        heads: '字面',
        tails: '花面',
        color: '#CD7F32',
        headsSymbol: '☰',
        tailsSymbol: '☱'
    }
};

// 正面详细解读库
const HEADS_INTERPRETATIONS = {
    // 主要解读（随机选取）
    main: [
        {
            title: '时机已至',
            content: '正面朝上，宇宙在告诉你：时机已经成熟。你现在所考虑的事情，正是可以放手去做的时刻。',
            confidence: 85
        },
        {
            title: '顺势而为',
            content: '硬币给出了肯定的答案。这表明你内心的直觉是正确的，不必犹豫，勇敢地迈出第一步。',
            confidence: 80
        },
        {
            title: '好运降临',
            content: '正面出现是一个积极的信号。当前星象对你有利，大胆行动会带来意想不到的收获。',
            confidence: 90
        },
        {
            title: '心之所向',
            content: '结果指向"是"。你的潜意识已经做出了选择，这个结果只是在帮助你确认内心的声音。',
            confidence: 85
        }
    ],

    // 针对不同问题的解读
    aspects: {
        decision: [
            '关于这个决定，建议你勇敢迈出这一步，犹豫只会错失良机。',
            '这是行动的信号，不要再等待所谓的"完美时机"了。',
            '你的判断是正确的，这个决定会带来积极的结果。'
        ],
        timing: [
            '此时此刻正是行动的最佳时机，把握当下。',
            '星象显示现在是推进此事的有利时段，未来三天都可行动。',
            '不必等待，每一天都可以是新的开始。'
        ],
        emotion: [
            '从情感层面看，你的内心其实已经有了答案，相信自己。',
            '正面结果说明你对这件事抱有期待，那就去追求吧。',
            '宇宙在鼓励你，你的感受值得被重视。'
        ],
        relationship: [
            '在感情问题上，建议主动表达，真诚会得到回应。',
            '这是靠近对方的好时机，勇敢一点。',
            '如果是在问是否该继续，答案是肯定的。'
        ],
        career: [
            '事业方面，这个选择会带来成长的机会。',
            '工作上的决定可以推进，会有贵人相助。',
            '正面的结果预示着职业发展会有积极变化。'
        ],
        finance: [
            '财运方面呈上升趋势，可以适度尝试。',
            '关于金钱的决定，可以谨慎但不必过于保守。',
            '这是个积累财富的好时机。'
        ]
    },

    // 具体行动建议
    actions: [
        '今天就可以开始执行你的计划',
        '找一个信任的朋友分享你的决定，获得支持',
        '写下你的行动计划，明确第一步要做什么',
        '设定一个具体的时间节点，不要拖延',
        '相信自己的判断，减少不必要的咨询',
        '记录下这个结果，一周后回顾进展'
    ],

    // 肯定语
    affirmations: [
        '我相信自己做出的每一个决定都是最好的安排。',
        '我有能力创造自己想要的生活。',
        '今天是我人生中最美好的一天。',
        '宇宙总是以最好的方式回应我的期待。'
    ],

    // 提示
    tips: [
        '💡 如果连续3次都是正面，说明答案已经非常明确了。',
        '💡 正面不代表一定会成功，但它意味着值得一试。',
        '💡 记住：硬币只是辅助决策，最终选择权在你手中。'
    ]
};

// 反面详细解读库
const TAILS_INTERPRETATIONS = {
    // 主要解读（随机选取）
    main: [
        {
            title: '时机未到',
            content: '反面朝上，这并不意味着"不行"，而是提醒你：现在的时机可能不是最佳的。不妨再等等，或者换个角度思考。',
            confidence: 75
        },
        {
            title: '深思熟虑',
            content: '硬币建议你暂缓行动。这可能是因为还有一些信息你没有掌握，或者需要更多的准备。',
            confidence: 70
        },
        {
            title: '另辟蹊径',
            content: '反面出现，是在提示你：当前方案可能不是最优的。不妨考虑其他选择，或者换个思路。',
            confidence: 75
        },
        {
            title: '静待花开',
            content: '答案指向"暂不"。有时候，最好的行动就是不行动。给事情一些时间，让它自然发展。',
            confidence: 70
        }
    ],

    // 针对不同问题的解读
    aspects: {
        decision: [
            '关于这个决定，建议再思考几天，不要急于行动。',
            '这可能不是最佳的时机，等待更多信息的出现。',
            '考虑一下是否有其他方案没有尝试过。'
        ],
        timing: [
            '此时可能不是最佳时机，建议等待更好的机会。',
            '星象显示现在更适合观望和准备，而非行动。',
            '给自己和事情一些时间，不要急于求成。'
        ],
        emotion: [
            '从情感层面看，你可能需要更多时间来理清自己的感受。',
            '反面结果提醒你，有些情绪还需要消化。',
            '不要强迫自己做还没准备好的事。'
        ],
        relationship: [
            '感情问题上，建议先观察和了解，不要急于推进。',
            '可能是需要更多沟通的信号。',
            '如果是在问是否该继续，也许可以再想想是否有更好的方式。'
        ],
        career: [
            '事业方面，建议先完善计划，不要急于做大的改变。',
            '可能是需要更多准备的信号。',
            '工作上的事情，稳扎稳打比冒进更好。'
        ],
        finance: [
            '财运方面建议保守一些，避免大的财务决策。',
            '关于投资或消费，可以再观望一下。',
            '这是提醒你审视财务状况的信号。'
        ]
    },

    // 具体行动建议
    actions: [
        '给自己24小时的冷静期，再做最终决定',
        '列出继续等待的理由和改变计划的理由',
        '咨询一个有经验的人，获取不同视角',
        '重新审视你的目标，确认是否真的想要',
        '把注意力转移到其他事情上，让答案自然浮现',
        '记录下现在的犹豫，一周后再看感受是否改变'
    ],

    // 肯定语
    affirmations: [
        '我相信一切都是最好的安排，即使暂时看不清。',
        '等待也是一种智慧，我给自己耐心。',
        '每一个"不"都在为更好的"是"让路。',
        '我信任生命的节奏，不急不躁。'
    ],

    // 提示
    tips: [
        '💡 反面不代表失败，有时候"不"是宇宙的保护。',
        '💡 如果连续3次都是反面，建议认真考虑是否要改变计划。',
        '💡 你有权利不听从硬币的建议，相信自己的判断。'
    ]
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
            label: isHeads ? coinType.heads : coinType.tails,
            symbol: isHeads ? coinType.headsSymbol : coinType.tailsSymbol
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
 * 获取详细解读（增强版）
 * @param {string} result - 抛硬币结果（heads/tails）
 * @param {string} question - 用户问题（可选）
 * @param {string} questionType - 问题类型（可选：decision/relationship/career/finance）
 * @returns {object} 详细解读
 */
function getDetailedInterpretation(result, question = '', questionType = 'decision') {
    const isHeads = result === 'heads';
    const data = isHeads ? HEADS_INTERPRETATIONS : TAILS_INTERPRETATIONS;

    // 随机选择主要解读
    const mainIndex = Math.floor(Math.random() * data.main.length);
    const mainReading = data.main[mainIndex];

    // 根据问题类型选择解读
    const aspectKeys = ['decision', 'timing', 'emotion', questionType];
    const selectedAspects = {};

    aspectKeys.forEach(key => {
        if (data.aspects[key]) {
            const aspectIndex = Math.floor(Math.random() * data.aspects[key].length);
            selectedAspects[key] = data.aspects[key][aspectIndex];
        }
    });

    // 随机选择行动建议（3条）
    const shuffledActions = [...data.actions].sort(() => Math.random() - 0.5);
    const selectedActions = shuffledActions.slice(0, 3);

    // 随机选择肯定语
    const affirmationIndex = Math.floor(Math.random() * data.affirmations.length);
    const affirmation = data.affirmations[affirmationIndex];

    // 随机选择提示
    const tipIndex = Math.floor(Math.random() * data.tips.length);
    const tip = data.tips[tipIndex];

    // 生成个性化开头
    let personalizedIntro = '';
    if (question) {
        personalizedIntro = `关于"${question}"，`;
    }

    return {
        // 基础信息
        result: result,
        isPositive: isHeads,
        symbol: isHeads ? '✨' : '🌙',

        // 主要解读
        title: mainReading.title,
        mainInterpretation: personalizedIntro + mainReading.content,
        confidence: mainReading.confidence,

        // 多维度解读
        aspects: selectedAspects,

        // 行动建议
        actions: selectedActions,

        // 肯定语
        affirmation: affirmation,

        // 提示
        tip: tip
    };
}

/**
 * 获取抛硬币建议（简化版，兼容旧代码）
 * @param {string} result - 抛硬币结果（heads/tails）
 * @param {string} question - 用户问题（可选）
 * @returns {string} 建议
 */
function getCoinSuggestion(result, question = '') {
    const interpretation = getDetailedInterpretation(result, question);
    return interpretation.mainInterpretation;
}

/**
 * 获取多次抛硬币的综合解读
 * @param {object} summary - 统计结果
 * @param {string} question - 用户问题（可选）
 * @returns {object} 综合解读
 */
function getMultipleFlipInterpretation(summary, question = '') {
    const { heads, tails, headsPercent, tailsPercent } = summary;
    const total = heads + tails;

    let verdict, description, advice;

    if (headsPercent >= 80) {
        verdict = '强烈肯定';
        description = '正面占绝对优势，这是一个非常明确的肯定信号。宇宙在强烈建议你行动。';
        advice = '这几乎是一个确定无疑的"是"，建议你立即开始执行计划。';
    } else if (headsPercent >= 60) {
        verdict = '倾向肯定';
        description = '正面占多数，倾向于肯定的答案，但也有一些犹豫的成分。';
        advice = '可以行动，但建议先做好风险评估和备选方案。';
    } else if (headsPercent >= 40) {
        verdict = '势均力敌';
        description = '正反面接近平衡，这说明时机和条件还不够明朗。';
        advice = '建议再观察一段时间，或者重新审视你的问题是否清晰。';
    } else if (headsPercent >= 20) {
        verdict = '倾向否定';
        description = '反面占多数，倾向于暂缓或否定的答案。';
        advice = '建议先不要急于行动，多做准备和规划。';
    } else {
        verdict = '强烈否定';
        description = '反面占绝对优势，这是一个明确的警示信号。';
        advice = '现在的时机明显不适合，建议重新考虑你的计划或选择其他方向。';
    }

    // 连续性分析
    let streakAnalysis = '';
    if (headsPercent === 100) {
        streakAnalysis = '全部为正面，这是一个非常罕见的信号，代表极为强烈的肯定。';
    } else if (tailsPercent === 100) {
        streakAnalysis = '全部为反面，这是一个明确的保护信号，建议认真考虑是否要改变计划。';
    }

    return {
        verdict,
        description: question ? `关于"${question}"，${description}` : description,
        advice,
        streakAnalysis,
        confidence: Math.abs(headsPercent - 50) + 50 // 偏离50%越多，置信度越高
    };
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

console.log('✅ coin-data.js v2.0 已加载 - 增强解读版');
