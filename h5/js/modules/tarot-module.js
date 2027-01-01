/**
 * 塔罗模块 (Xingyu.Tarot)
 * 完全独立的塔罗测算模块，不影响其他功能
 */
var Xingyu = Xingyu || {};

Xingyu.Tarot = (function () {
    'use strict';

    // ============================================
    // 私有常量（仅本模块使用）
    // ============================================

    // 大阿尔卡纳牌组（22张）
    const TAROT_CARDS = [
        {
            id: 0,
            name: '愚者',
            number: 0,
            keywords: ['新的开始', '天真', '自由', '潜力'],
            meaning: '愚者代表新的开始和无限的可能性。现在是跳出舒适区、拥抱未知的最佳时机。保持开放的心态，相信直觉。',
            meaningReversed: '鲁莽行事，缺乏计划。需要谨慎思考，避免冒险。',
            element: '风',
            planet: '天王星',
            advice: '勇敢迈出第一步，别想太多，行动起来！',
            areas: ['创业', '旅行', '转行', '表白'],
            score: 85
        },
        {
            id: 1,
            name: '魔术师',
            number: 1,
            keywords: ['创造力', '技能', '意志力', '行动'],
            meaning: '魔术师代表着你有实现目标所需的所有资源和能力。现在是采取行动、将想法转化为现实的时候。',
            meaningReversed: '能力未被充分利用，或被用于不当目的。需要专注于真正重要的目标。',
            element: '风',
            planet: '水星',
            advice: '你已经有足够的资源和能力，别再犹豫了，赶紧动手！',
            areas: ['项目启动', '技能学习', '自我提升'],
            score: 90
        },
        {
            id: 2,
            name: '女祭司',
            number: 2,
            keywords: ['直觉', '神秘', '潜意识', '智慧'],
            meaning: '女祭司提醒你倾听内心的声音。答案不在外部，而在你的内心深处。相信你的直觉和内在智慧。',
            meaningReversed: '忽视直觉，缺乏洞察力。需要更加关注内心的声音。',
            element: '水',
            planet: '月亮',
            advice: '静下心来，听听你内心的声音，它不会骗你。',
            areas: ['决策', '自我探索', '心灵成长'],
            score: 75
        },
        {
            id: 3,
            name: '女皇',
            number: 3,
            keywords: ['丰饶', '母性', '创造', '自然'],
            meaning: '女皇代表着丰富和创造力。这是一个繁荣和成长的时期，适合开始新的项目或孕育新的想法。',
            meaningReversed: '创造力受阻，或过度依赖他人。需要找到内在的创造源泉。',
            element: '土',
            planet: '金星',
            advice: '现在是收获的季节，好好享受你应得的丰盛。',
            areas: ['感情', '创作', '投资'],
            score: 88
        },
        {
            id: 4,
            name: '皇帝',
            number: 4,
            keywords: ['权威', '结构', '控制', '父亲'],
            meaning: '皇帝代表着秩序、稳定和领导力。现在是建立结构、制定规则和采取理性行动的时候。',
            meaningReversed: '滥用权力，或缺乏纪律。需要找到平衡和控制的方式。',
            element: '火',
            planet: '白羊座',
            advice: '制定清晰的目标和计划，按部就班地执行。',
            areas: ['管理', '创业', '团队建设'],
            score: 82
        },
        {
            id: 5,
            name: '教皇',
            number: 5,
            keywords: ['传统', '信仰', '学习', '指导'],
            meaning: '教皇提醒你重视传统和智慧。现在是学习、寻求指导或传承知识的时候。',
            meaningReversed: '反叛传统，或盲目服从。需要找到自己的信仰体系。',
            element: '土',
            planet: '金牛座',
            advice: '找个导师或者学习新的技能，投资自己永远不会错。',
            areas: ['教育', '培训', '寻求指导'],
            score: 70
        },
        {
            id: 6,
            name: '恋人',
            number: 6,
            keywords: ['爱情', '选择', '和谐', '价值观'],
            meaning: '恋人代表着重要的选择和关系。现在是做出决定、表达爱意或寻求和谐的时候。',
            meaningReversed: '不和谐，错误的选择。需要重新审视你的价值观和关系。',
            element: '风',
            planet: '双子座',
            advice: '面对选择，跟随你的心，别让理性完全左右你。',
            areas: ['感情', '合作', '重要决定'],
            score: 86
        },
        {
            id: 7,
            name: '战车',
            number: 7,
            keywords: ['胜利', '意志力', '决心', '控制'],
            meaning: '战车代表着通过意志力和决心获得胜利。继续保持专注，你将克服障碍达成目标。',
            meaningReversed: '失去控制，方向迷失。需要重新找回你的内在力量。',
            element: '水',
            planet: '巨蟹座',
            advice: '咬定目标不放松，坚持就是胜利！',
            areas: ['竞争', '运动', '目标达成'],
            score: 80
        },
        {
            id: 8,
            name: '力量',
            number: 8,
            keywords: ['勇气', '耐心', '同情', '内在力量'],
            meaning: '力量提醒你真正的力量来自内在的柔韧和耐心。以温柔的方式面对挑战，你将获得胜利。',
            meaningReversed: '自我怀疑，缺乏信心。需要相信自己的能力。',
            element: '火',
            planet: '狮子座',
            advice: '温柔而坚定，你可以软着陆地解决问题。',
            areas: ['克服困难', '人际关系', '自我控制'],
            score: 78
        },
        {
            id: 9,
            name: '隐士',
            number: 9,
            keywords: ['内省', '独处', '智慧', '指引'],
            meaning: '隐士建议你花时间独处和反思。答案在内心深处，通过内省你将找到方向。',
            meaningReversed: '孤独，孤立。需要平衡独处和社交。',
            element: '土',
            planet: '处女座',
            advice: '一个人静一静，想想自己真正想要的是什么。',
            areas: ['自我探索', '规划', '休息调整'],
            score: 65
        },
        {
            id: 10,
            name: '命运之轮',
            number: 10,
            keywords: ['变化', '周期', '命运', '转折点'],
            meaning: '命运之轮代表着生活的周期性变化。接受变化，顺应命运，你将迎来新的机遇。',
            meaningReversed: '抗拒变化，厄运。需要学会接受生活的起伏。',
            element: '土',
            planet: '木星',
            advice: '顺应变化，机会就在转角处，别错过！',
            areas: ['转型', '改变', '抓住机遇'],
            score: 72
        },
        {
            id: 11,
            name: '正义',
            number: 11,
            keywords: ['公平', '真相', '因果', '平衡'],
            meaning: '正义提醒你保持公平和诚实。你的行动会有相应的结果，做出明智的选择。',
            meaningReversed: '不公，欺骗。需要对自己的行为负责。',
            element: '风',
            planet: '天秤座',
            advice: '做人做事要对得起自己的良心，因果不虚。',
            areas: ['法律', '合同', '道德抉择'],
            score: 74
        },
        {
            id: 12,
            name: '倒吊人',
            number: 12,
            keywords: ['牺牲', '等待', '新视角', '释放'],
            meaning: '倒吊人建议你换个角度看问题。有时候，放下控制、等待时机是更好的选择。',
            meaningReversed: '无谓的牺牲，停滞。需要找到释放的方式。',
            element: '水',
            planet: '双鱼座',
            advice: '换个思路，也许问题就迎刃而解了。',
            areas: ['突破困境', '放下执念', '调整策略'],
            score: 68
        },
        {
            id: 13,
            name: '死神',
            number: 13,
            keywords: ['结束', '转变', '重生', '过渡'],
            meaning: '死神不代表死亡，而是结束和转变。放手旧的，为新的腾出空间，这是成长的一部分。',
            meaningReversed: '抗拒改变，停滞。需要接受生命的自然循环。',
            element: '水',
            planet: '天蝎座',
            advice: '该放手时就放手，新的开始正在等着你。',
            areas: ['结束关系', '离职', '告别过去'],
            score: 60
        },
        {
            id: 14,
            name: '节制',
            number: 14,
            keywords: ['平衡', '耐心', '和谐', '中庸'],
            meaning: '节制提醒你保持平衡和耐心。避免极端，找到中庸之道，你将获得内心的平静。',
            meaningReversed: '失衡，不耐烦。需要重新调整生活的各个方面。',
            element: '火',
            planet: '射手座',
            advice: '凡事不要走极端，保持平衡才是长久之计。',
            areas: ['工作生活平衡', '合作', '调节'],
            score: 76
        },
        {
            id: 15,
            name: '恶魔',
            number: 15,
            keywords: ['束缚', '诱惑', '物质', '成瘾'],
            meaning: '恶魔提醒你审视自己的束缚和成瘾。你现在是否被物质或习惯所控制？是时候寻求自由了。',
            meaningReversed: '摆脱束缚，觉醒。需要面对并克服你的恐惧。',
            element: '土',
            planet: '摩羯座',
            advice: '别让欲望控制你，做自己的主人！',
            areas: ['戒除坏习惯', '摆脱控制', '独立自主'],
            score: 45
        },
        {
            id: 16,
            name: '高塔',
            number: 16,
            keywords: ['突变', '启示', '解放', '崩溃'],
            meaning: '高塔代表着突如其来的变化和启示。虽然过程可能痛苦，但这是打破幻象、重建真理的机会。',
            meaningReversed: '逃避改变，固守错误信念。需要勇敢面对真相。',
            element: '火',
            planet: '火星',
            advice: '突如其来的变化往往是好事，别抗拒！',
            areas: ['打破旧模式', '面对真相', '突变应对'],
            score: 55
        },
        {
            id: 17,
            name: '星星',
            number: 17,
            keywords: ['希望', '灵感', '治愈', '平静'],
            meaning: '星星带来希望和治愈。保持信心，未来是光明的。现在是梦想和设定新目标的时候。',
            meaningReversed: '失去信心，绝望。需要重新找到内在的希望之光。',
            element: '土',
            planet: '水瓶座',
            advice: '黑暗过后就是黎明，坚持住，希望就在前方！',
            areas: ['治愈', '梦想规划', '精神成长'],
            score: 92
        },
        {
            id: 18,
            name: '月亮',
            number: 18,
            keywords: ['幻觉', '恐惧', '直觉', '潜意识'],
            meaning: '月亮提醒你注意幻觉和恐惧。事情可能不是表面看起来那样，相信你的直觉，但也要保持理性。',
            meaningReversed: '迷雾散去，清晰显现。需要面对内心的阴影。',
            element: '风',
            planet: '双鱼座',
            advice: '别被表象迷惑，用心去感受真正的真相。',
            areas: ['探索未知', '面对恐惧', '直觉开发'],
            score: 63
        },
        {
            id: 19,
            name: '太阳',
            number: 19,
            keywords: ['成功', '喜悦', '活力', '积极'],
            meaning: '太阳带来成功和喜悦。这是一个充满活力和积极能量的时期，享受生活，一切都会好的。',
            meaningReversed: '暂时的挫折，但太阳终将重现。保持乐观的态度。',
            element: '火',
            planet: '太阳',
            advice: '今天的阳光特别灿烂，心情也跟着好起来！',
            areas: ['成功', '庆祝', '享受生活'],
            score: 95
        },
        {
            id: 20,
            name: '审判',
            number: 20,
            keywords: ['觉醒', '重生', '召唤', '宽恕'],
            meaning: '审判代表着觉醒和重生。现在是反思过去、做出改变、迎接新生的时刻。',
            meaningReversed: '自我怀疑，拒绝召唤。需要勇敢面对内心的声音。',
            element: '火',
            planet: '冥王星',
            advice: '过去的就让它过去吧，新的你正在诞生！',
            areas: ['自我反省', '做出改变', '原谅'],
            score: 71
        },
        {
            id: 21,
            name: '世界',
            number: 21,
            keywords: ['完成', '成就', '整合', '旅行'],
            meaning: '世界代表着周期的完成和成就。你已经达成了一个重要的里程碑，为新的旅程做好准备。',
            meaningReversed: '未完成，缺乏整合。需要完成未竟的事业。',
            element: '土',
            planet: '土星',
            advice: '恭喜你，这一阶段圆满结束，准备迎接新的挑战吧！',
            areas: ['项目完成', '达成目标', '阶段总结'],
            score: 98
        }
    ];

    // ============================================
    // 合并所有塔罗牌（大阿尔卡纳 + 小阿尔卡纳）
    // ============================================
    function getAllTarotCards() {
        // 如果小阿尔卡纳数据可用，合并它们
        if (typeof MINOR_ARCANA_CARDS !== 'undefined' && MINOR_ARCANA_CARDS.length > 0) {
            return [...TAROT_CARDS, ...MINOR_ARCANA_CARDS];
        }
        // 否则只返回大阿尔卡纳
        return TAROT_CARDS;
    }

    const TAROT_SPREADS = {
        comprehensive: {
            name: '综合牌阵',
            positions: ['过去', '现在', '未来'],
            description: '全面分析问题，看清事情发展脉络'
        },
        love: {
            name: '爱情牌阵',
            positions: ['你的感受', '对方的感受', '关系走向'],
            description: '深入分析感情状态，预测发展'
        },
        daily: {
            name: '每日一牌',
            positions: ['今日指引'],
            description: '简单直接，获取今日能量指引'
        },
        celtic: {
            name: '凯尔特十字',
            positions: [
                '现状',
                '挑战',
                '目标',
                '过去',
                '近期未来',
                '近期过去',
                '建议',
                '外在影响',
                '希望与恐惧',
                '结果'
            ],
            description: '经典的复杂牌阵，深入分析各方面因素',
            cardCount: 10
        },
        horseshoe: {
            name: '马蹄铁牌阵',
            positions: ['过去', '现在', '未来', '建议', '结果'],
            description: '五牌阵，适合具体问题的分析',
            cardCount: 5
        }
    };

    const QUESTION_PATTERNS = {
        love: ['感情', '爱情', '恋爱', '喜欢', '表白', '分手', '复合', '他', '她', '男朋友', '女朋友', '老公', '老婆'],
        career: ['工作', '事业', '职业', '升职', '加薪', '跳槽', '创业', '项目', '老板', '同事', '公司'],
        money: ['钱', '投资', '理财', '赚钱', '财务', '股票', '基金', '买房', '贷款'],
        health: ['健康', '身体', '病', '失眠', '减肥', '运动'],
        study: ['学习', '考试', '成绩', '学校', '专业', '考研', '留学'],
        family: ['家人', '父母', '孩子', '家庭', '亲戚']
    };

    const ACTION_TEMPLATES = {
        high: [
            '现在就行动！抓住这波能量，立刻开始执行你的计划',
            '机会就在眼前，果断出击，不要让犹豫成为你的绊脚石',
            '这一刻就是最好的时机！相信自己的判断，全力以赴'
        ],
        medium: [
            '稳扎稳打，步步为营。每一步都要想清楚，但不要过度犹豫',
            '保持耐心，时机快到了。在等待的同时，完善你的准备',
            '做好准备再出发。检查你的计划，确保万无一失'
        ],
        low: [
            '谨慎行事，多思考。现在不是冲动的时候，冷静分析形势',
            '暂缓行动，观察局势。有时候不作为反而是最好的策略',
            '先调整自己再行动。提升内在状态，外部环境会随之改变'
        ],
        love: [
            '勇敢表达你的感受，真诚的告白胜过千言万语的猜测',
            '给彼此一些时间和空间，距离有时候能产生美',
            '真诚地沟通一次，把心里话说出来，问题可能就解决了一半',
            '学会爱自己，只有爱自己的人才能吸引到真正爱你的人',
            '放下过去的伤痛，每一段感情都是一次学习',
            '主动创造浪漫的机会，感情需要用心经营'
        ],
        career: [
            '主动出击，展现你的能力，让领导和同事看到你的价值',
            '提升技能，为机会做准备，机会总是留给有准备的人',
            '拓展人脉，多结交贵人，有时候关系比能力更重要',
            '耐心积累，等待时机，厚积薄发才是王道',
            '重新审视你的职业规划，是否需要调整方向',
            '学会向上管理，让你的成果被看见'
        ],
        money: [
            '理性投资，不要被短期收益迷惑，看准长期趋势',
            '控制消费欲望，区分需要和想要',
            '增加收入来源，不要只依赖单一收入',
            '建立紧急储备金，为未来不确定性做准备'
        ],
        health: [
            '规律作息是健康的基础，从今天开始早睡早起',
            '适度运动，每天30分钟就能带来巨大改变',
            '关注心理健康，适当减压，不要把压力憋在心里',
            '定期体检，预防胜于治疗'
        ]
    };

    // ============================================
    // 辅助函数
    // ============================================

    function seededRandom(seed) {
        return function () {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
    }

    function generateSeed(userInfoStr) {
        const date = new Date();
        const dateStr = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
        const seedStr = dateStr + (userInfoStr || '');

        let seed = 0;
        for (let i = 0; i < seedStr.length; i++) {
            seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
        }

        return seed;
    }

    function detectQuestionType(question) {
        if (!question) return 'general';

        const lowerQuestion = question.toLowerCase();

        for (const [type, keywords] of Object.entries(QUESTION_PATTERNS)) {
            for (const keyword of keywords) {
                if (lowerQuestion.includes(keyword)) {
                    return type;
                }
            }
        }

        return 'general';
    }

    // ============================================
    // 占卜函数
    // ============================================

    function performReading(question, spreadType, userInfoStr) {
        const spread = TAROT_SPREADS[spreadType] || TAROT_SPREADS.comprehensive;
        const random = seededRandom(generateSeed(userInfoStr));

        // 获取所有可用的塔罗牌（大阿尔卡纳 + 小阿尔卡纳）
        const allCards = getAllTarotCards();

        const cardsDrawn = [];
        const usedIds = [];

        spread.positions.forEach((position, index) => {
            let cardId;
            do {
                cardId = Math.floor(random() * allCards.length);
            } while (usedIds.includes(cardId));
            usedIds.push(cardId);

            const card = allCards[cardId];
            const isReversed = random() > 0.5;

            cardsDrawn.push({
                position: position,
                card: card,
                orientation: isReversed ? 'reversed' : 'upright'
            });
        });

        const questionType = detectQuestionType(question);
        const interpretation = generateEnhancedInterpretation(cardsDrawn, question, questionType);

        return {
            spreadType: spreadType,
            spreadName: spread.name,
            question: question,
            questionType: questionType,
            cardsDrawn: cardsDrawn,
            interpretation: interpretation,
            timestamp: new Date().toISOString()
        };
    }

    function generateEnhancedInterpretation(cardsDrawn, question, questionType) {
        const totalScore = cardsDrawn.reduce((sum, draw) => {
            const cardScore = draw.orientation === 'upright' ? draw.card.score : draw.card.score - 20;
            return sum + cardScore;
        }, 0);

        const avgScore = Math.round(totalScore / cardsDrawn.length);
        const uprightCount = cardsDrawn.filter(c => c.orientation === 'upright').length;

        const verdict = getVerdict(avgScore, uprightCount, cardsDrawn.length);
        const summary = getEnhancedSummary(cardsDrawn, questionType, avgScore);
        const guidance = getEnhancedGuidance(cardsDrawn, questionType, avgScore);
        const actions = getActionSuggestions(cardsDrawn, questionType, avgScore);
        const affirmation = getAffirmation(cardsDrawn);

        return {
            verdict,
            summary,
            guidance,
            actions,
            affirmation,
            score: avgScore
        };
    }

    function getVerdict(score, uprightCount, totalCards) {
        const uprightRatio = uprightCount / totalCards;

        if (score >= 80 && uprightRatio >= 0.7) {
            return {
                icon: 'check',
                text: '强烈推荐',
                color: '#4CAF50',
                short: '支持'
            };
        } else if (score >= 70 && uprightRatio >= 0.5) {
            return {
                icon: 'star',
                text: '可以尝试',
                color: '#8BC34A',
                short: '支持'
            };
        } else if (score >= 60) {
            return {
                icon: 'alert',
                text: '谨慎行事',
                color: '#FFC107',
                short: '中性'
            };
        }
        return {
            icon: 'close',
            text: '暂不建议',
            color: '#F44336',
            short: '不支持'
        };
    }

    function getEnhancedSummary(cardsDrawn, questionType, score) {
        const typeMap = {
            love: '感情',
            career: '事业',
            money: '财运',
            health: '健康',
            study: '学业',
            family: '家庭',
            general: '运势'
        };

        const typeName = typeMap[questionType] || '运势';

        // 收集所有牌的关键信息
        const cardInfo = cardsDrawn.map(draw => ({
            name: draw.card.name,
            position: draw.position,
            isReversed: draw.orientation === 'reversed',
            keywords: draw.card.keywords,
            advice: draw.card.advice,
            areas: draw.card.areas || []
        }));

        let summary = '';

        // 根据分数生成总体判断
        if (score >= 90) {
            summary = `🌟 你的${typeName}运势极佳！现在就是最佳时机，放手去做！\n\n`;
        } else if (score >= 80) {
            summary = `✨ 你的${typeName}运势很好，机会来了，抓住它！\n\n`;
        } else if (score >= 70) {
            summary = `👍 你的${typeName}运势平稳，可以继续推进，但别太急躁。\n\n`;
        } else if (score >= 60) {
            summary = `⚠️ 你的${typeName}运势一般，建议多观察、多准备再行动。\n\n`;
        } else {
            summary = `🛑 你的${typeName}运势不佳，暂缓行动，先调整心态和策略。\n\n`;
        }

        // 针对不同问题类型生成具体分析
        const specificAnalysis = generateSpecificAnalysis(questionType, cardInfo, score);
        summary += specificAnalysis;

        // 时间线分析（综合牌阵专有）
        if (cardsDrawn.length >= 3 && cardInfo[0] && cardInfo[1] && cardInfo[2]) {
            summary += '\n\n📅 时间线分析：\n';
            summary += `• 过去（${cardInfo[0].name}）：${getTimelineAdvice(cardInfo[0], 'past')}\n`;
            summary += `• 现在（${cardInfo[1].name}）：${getTimelineAdvice(cardInfo[1], 'present')}\n`;
            summary += `• 未来（${cardInfo[2].name}）：${getTimelineAdvice(cardInfo[2], 'future')}`;
        }

        // 单牌情况
        if (cardsDrawn.length === 1) {
            const card = cardsDrawn[0].card;
            const orientation = cardsDrawn[0].orientation === 'upright' ? '正位' : '逆位';
            summary += `\n\n💡 ${card.name}${orientation}：${card.advice}`;
        }

        return summary;
    }

    /**
     * 生成针对特定问题类型的详细分析
     */
    function generateSpecificAnalysis(questionType, cardInfo, score) {
        const analyses = {
            love: () => {
                let text = '💕 感情运势详细解读：\n\n';
                const pastCard = cardInfo.find(c => c.position === '过去');
                const presentCard = cardInfo.find(c => c.position === '现在');
                const futureCard = cardInfo.find(c => c.position === '未来');

                if (presentCard) {
                    text += `【当前状态】${presentCard.name}${presentCard.isReversed ? '（逆位）' : ''}\n`;
                    if (presentCard.isReversed) {
                        text +=
                            '感情中可能存在一些阻碍或需要调整的地方。比如：沟通不畅、信任问题、或各自的目标不一致。\n';
                    } else {
                        text += `感情能量正面流动中。${presentCard.advice}\n`;
                    }
                }

                text += '\n【具体建议】\n';
                if (score >= 80) {
                    text += '• 如果是单身：可以主动出击，多参加社交活动，有好感的人不妨主动联系\n';
                    text += '• 如果有对象：现在适合深入沟通、表达爱意，甚至可以考虑更进一步的关系\n';
                    text += '• 如果是复合问题：时机成熟，可以尝试联系，但记得先解决之前的问题';
                } else if (score >= 60) {
                    text += '• 如果是单身：不要着急，先提升自己，缘分会在合适的时候到来\n';
                    text += '• 如果有对象：需要更多耐心，多一些理解和包容，避免因小事争吵\n';
                    text += '• 如果是复合问题：建议先冷静一段时间，等双方都准备好了再联系';
                } else {
                    text += '• 如果是单身：暂时不适合主动追求，先专注于自我成长\n';
                    text += '• 如果有对象：可能需要重新审视这段关系，看是否真的适合\n';
                    text += '• 如果是复合问题：暂时不建议复合，先解决各自的问题';
                }

                return text;
            },

            career: () => {
                let text = '💼 事业运势详细解读：\n\n';

                text += '【当前状态】\n';
                const presentCard = cardInfo.find(c => c.position === '现在');
                if (presentCard) {
                    text += `${presentCard.name}${presentCard.isReversed ? '（逆位）' : ''}出现在现在位置，`;
                    text += presentCard.isReversed
                        ? '提示工作中可能有一些挑战需要面对。\n'
                        : '说明事业方面有积极的能量在流动。\n';
                }

                text += '\n【具体建议】\n';
                if (score >= 80) {
                    text += '• 跳槽/求职：现在是好时机，积极投递简历，面试时会给人留下好印象\n';
                    text += '• 晋升加薪：可以主动和领导沟通，展示你的成果和价值\n';
                    text += '• 创业/项目：有好的想法可以开始执行，容易得到支持\n';
                    text += '• 人际关系：同事关系和谐，适合开展合作';
                } else if (score >= 60) {
                    text += '• 跳槽/求职：可以观望，但不要太急躁，机会还需要等待\n';
                    text += '• 晋升加薪：继续积累成果，等时机成熟再提\n';
                    text += '• 创业/项目：先做好充分准备，市场调研要仔细\n';
                    text += '• 人际关系：保持专业，避免办公室纷争';
                } else {
                    text += '• 跳槽/求职：暂时不宜变动，先提升技能\n';
                    text += '• 晋升加薪：需要更多努力，目前不是提的好时机\n';
                    text += '• 创业/项目：风险较大，建议延后或重新规划\n';
                    text += '• 人际关系：低调行事，避免冲突';
                }

                return text;
            },

            money: () => {
                let text = '💰 财运详细解读：\n\n';

                text += '【财务状态】\n';
                const presentCard = cardInfo.find(c => c.position === '现在');
                if (presentCard) {
                    text += `${presentCard.name}${presentCard.isReversed ? '（逆位）' : ''}\n`;
                    text += presentCard.isReversed
                        ? '财务上可能需要更谨慎，避免冲动消费或高风险投资。\n'
                        : '财运较为稳定，有获得收益的机会。\n';
                }

                text += '\n【具体建议】\n';
                if (score >= 80) {
                    text += '• 投资：可以考虑新的投资机会，但仍需理性分析\n';
                    text += '• 消费：适度消费是可以的，但大额支出仍需考虑\n';
                    text += '• 收入：有可能获得额外收入或奖金\n';
                    text += '• 储蓄：在享受的同时，别忘了存一部分钱';
                } else if (score >= 60) {
                    text += '• 投资：保守为主，选择低风险的产品\n';
                    text += '• 消费：控制开支，避免不必要的消费\n';
                    text += '• 收入：保持稳定，可能需要等待机会\n';
                    text += '• 储蓄：增加储蓄比例，为未来做准备';
                } else {
                    text += '• 投资：暂时不宜投资，现金为王\n';
                    text += '• 消费：严格预算，减少非必要支出\n';
                    text += '• 收入：可能面临收入波动，要有准备\n';
                    text += '• 储蓄：尽量多存钱，以备不时之需';
                }

                return text;
            },

            general: () => {
                let text = '🔮 综合运势详细解读：\n\n';

                text += '【牌面分析】\n';
                cardInfo.forEach(card => {
                    text += `• ${card.position}：${card.name}${card.isReversed ? '（逆位）' : ''} - ${card.advice}\n`;
                });

                text += '\n【生活建议】\n';
                if (score >= 80) {
                    text += '• 适合开启新计划、新项目\n';
                    text += '• 社交活动容易遇到贵人\n';
                    text += '• 精神状态好，适合处理重要事务\n';
                    text += '• 可以做一直想做但没勇气做的事';
                } else if (score >= 60) {
                    text += '• 保持日常节奏，不要急于求成\n';
                    text += '• 多与亲友交流，获得支持\n';
                    text += '• 注意休息，保持身心健康\n';
                    text += '• 小步前进，积累也会有大成果';
                } else {
                    text += '• 放慢脚步，先调整好状态\n';
                    text += '• 减少社交，给自己独处时间\n';
                    text += '• 反思过去，规划未来\n';
                    text += '• 暂时不要做重大决定';
                }

                return text;
            }
        };

        const generator = analyses[questionType] || analyses['general'];
        return generator();
    }

    /**
     * 获取时间线建议
     */
    function getTimelineAdvice(card, timeframe) {
        const advices = {
            past: {
                upright: [
                    '过去的影响是积极的，为你现在奠定了良好基础',
                    '之前的经历帮助你成长，让你更有准备面对现在',
                    '过去的某个决定或行动正在带来正面回报'
                ],
                reversed: [
                    '过去的一些事情可能阻碍了你的进展，但现在可以放下了',
                    '之前的挑战让你变得更强大，虽然当时可能很艰难',
                    '过去的问题已经过去，不要让它影响现在'
                ]
            },
            present: {
                upright: [
                    '现在正是行动的好时机，把握当下',
                    '当前能量正面，你可以自信地推进计划',
                    '此刻是关键的转折点，做出明智的选择'
                ],
                reversed: [
                    '现在可能面临一些挑战，但这正是成长的机会',
                    '当前需要暂停和反思，不要急于行动',
                    '现在的情况可能不如预期，但转机即将到来'
                ]
            },
            future: {
                upright: [
                    '未来走势良好，继续保持当前的努力方向',
                    '前方有好的机会在等待，保持开放心态',
                    '结果会是积极的，你的努力会得到回报'
                ],
                reversed: [
                    '未来可能需要面对一些挑战，提前做好准备',
                    '结果可能不会如预期，但会有其他的收获',
                    '注意规避风险，未雨绸缪很重要'
                ]
            }
        };

        const pool = advices[timeframe][card.isReversed ? 'reversed' : 'upright'];
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function getEnhancedGuidance(cardsDrawn, questionType, score) {
        let guidance = '🔮 牌面深度解读：\n\n';

        // 每张牌的详细解读
        cardsDrawn.forEach((draw, index) => {
            const card = draw.card;
            const position = draw.position;
            const isReversed = draw.orientation === 'reversed';
            const orientation = isReversed ? '逆位' : '正位';

            guidance += '━━━━━━━━━━━━━━━━━━━━━━\n';
            guidance += `📍 ${position}：${card.name}（${orientation}）\n`;
            guidance += '━━━━━━━━━━━━━━━━━━━━━━\n\n';

            // 关键词
            guidance += `🔑 关键词：${card.keywords.join('、')}\n\n`;

            // 核心含义
            guidance += '📖 核心含义：\n';
            guidance += `${isReversed ? card.meaningReversed : card.meaning}\n\n`;

            // 在这个位置的特殊含义
            guidance += `📍 在"${position}"位置的含义：\n`;
            if (position === '过去') {
                guidance += isReversed
                    ? '过去的某些经历可能给你带来了一些阴影，但这正是成长的机会。这张牌提醒你：过去已经过去，不要让它影响现在和未来。\n'
                    : '过去的基础打得很好，之前的努力和选择正在为现在铺路。感谢过去的自己做出的每一个决定。\n';
            } else if (position === '现在' || position === '你的感受' || position === '当前状态') {
                guidance += isReversed
                    ? '当前可能面临一些挑战或阻碍，但这正是考验你的时候。保持冷静，困难终将过去。\n'
                    : '当前能量正面，事情正在朝着好的方向发展。保持这股势头，继续前进！\n';
            } else if (position === '未来' || position === '关系走向' || position === '结果') {
                guidance += isReversed
                    ? '如果继续当前的方式，可能会遇到一些波折。建议调整策略，避免不必要的风险。\n'
                    : '未来可期！如果保持当前的努力方向，结果会令人满意。\n';
            } else if (position === '对方的感受') {
                guidance += isReversed
                    ? '对方可能有自己的困扰或顾虑，需要更多理解和耐心。\n'
                    : '对方对你的态度是积极的，关系有进一步发展的可能。\n';
            } else if (position === '建议' || position === '行动指引') {
                guidance += `这是牌面给你的直接建议：${card.advice}\n`;
            }

            // 行动建议
            guidance += `\n💡 行动提示：${card.advice}\n\n`;
        });

        // 整体牌面分析
        const uprightCount = cardsDrawn.filter(c => c.orientation === 'upright').length;
        guidance += '━━━━━━━━━━━━━━━━━━━━━━\n';
        guidance += '🌟 整体牌面分析：\n';
        guidance += '━━━━━━━━━━━━━━━━━━━━━━\n\n';

        if (uprightCount === cardsDrawn.length) {
            guidance += '✨ 所有牌都是正位！这是一个非常积极的信号。\n\n';
            guidance += '• 能量解读：当前各方面能量都在正向流动，是行动的最佳时机\n';
            guidance += '• 建议：放手去做你想做的事，宇宙在支持你\n';
            guidance += '• 注意：虽然运势很好，但也要保持谦逊和感恩\n';
        } else if (uprightCount === 0) {
            guidance += '⚠️ 所有牌都是逆位，提醒你需要放慢脚步。\n\n';
            guidance += '• 能量解读：当前可能处于一个内省和调整的时期\n';
            guidance += '• 建议：这不是停滞，而是积累力量的时机\n';
            guidance += '• 注意：反思过去，调整心态，为下一个阶段做准备\n';
        } else {
            guidance += '⚖️ 正逆位牌都有，说明事情发展有起有伏。\n\n';
            guidance += '• 能量解读：生活本就是平衡的艺术，有高潮也有低谷\n';
            guidance += '• 建议：保持平常心，该进时进，该退时退\n';
            guidance += '• 注意：逆位的牌告诉你需要注意什么，正位的牌告诉你优势在哪里\n';
        }

        // 元素分析
        const elements = cardsDrawn.map(d => d.card.element).filter(e => e);
        const elementCounts = {};
        elements.forEach(e => {
            elementCounts[e] = (elementCounts[e] || 0) + 1;
        });

        if (Object.keys(elementCounts).length > 0) {
            guidance += '\n🔮 元素能量分布：\n';
            const elementMeanings = {
                火: '代表热情、行动力、创造力',
                水: '代表情感、直觉、潜意识',
                风: '代表思维、沟通、变化',
                土: '代表稳定、物质、实际'
            };
            for (const [element, count] of Object.entries(elementCounts)) {
                guidance += `• ${element}（${count}张）：${elementMeanings[element] || '能量'}\n`;
            }
        }

        return guidance;
    }

    function getActionSuggestions(cardsDrawn, questionType, score) {
        let actions = '🎯 具体行动建议：\n\n';

        // 根据问题类型提供详细建议
        const typeActions = {
            love: () => {
                let text = '';
                if (score >= 80) {
                    text += '💕 感情运势大好！建议采取以下行动：\n\n';
                    text += '• 【表达】勇敢说出你的心声，真诚的告白比暗示更有力量\n';
                    text += '• 【行动】安排一次特别的约会或惊喜，让对方感受到你的用心\n';
                    text += '• 【深化】适合深入交流，了解彼此的价值观和未来规划\n';
                    text += '• 【承诺】如果关系稳定，可以考虑更进一步的承诺\n';
                } else if (score >= 60) {
                    text += '💕 感情运势平稳，建议这样做：\n\n';
                    text += '• 【沟通】找一个合适的时间，坦诚地聊聊彼此的感受\n';
                    text += '• 【空间】给彼此一些个人空间，距离产生美\n';
                    text += '• 【耐心】不要急于求成，好的感情需要时间培养\n';
                    text += '• 【自爱】先学会爱自己，才能更好地爱别人\n';
                } else {
                    text += '💕 感情运势较弱，建议：\n\n';
                    text += '• 【反思】审视这段关系是否真的适合你\n';
                    text += '• 【调整】先调整好自己的状态，再去面对感情问题\n';
                    text += '• 【放手】如果已经努力过，有时候放手也是一种选择\n';
                    text += '• 【成长】把精力放在自我提升上，对的人会在对的时候出现\n';
                }
                return text;
            },
            career: () => {
                let text = '';
                if (score >= 80) {
                    text += '💼 事业运势旺盛！建议抓住机会：\n\n';
                    text += '• 【主动】主动承担重要项目，展现你的领导力\n';
                    text += '• 【社交】多参加行业活动，扩大人脉圈\n';
                    text += '• 【学习】趁热打铁，学习新技能提升竞争力\n';
                    text += '• 【谈判】适合谈加薪或晋升，成功率很高\n';
                } else if (score >= 60) {
                    text += '💼 事业运势稳定，建议稳中求进：\n\n';
                    text += '• 【积累】继续积累经验和成果，等待更好时机\n';
                    text += '• 【提升】利用空闲时间提升专业技能\n';
                    text += '• 【关系】维护好同事关系，避免办公室纷争\n';
                    text += '• 【规划】为未来3-6个月制定清晰的职业规划\n';
                } else {
                    text += '💼 事业运势低迷，建议谨慎行事：\n\n';
                    text += '• 【低调】保持低调，避免引人注目\n';
                    text += '• 【学习】把精力放在自我提升上\n';
                    text += '• 【观察】多观察公司动态，做好两手准备\n';
                    text += '• 【耐心】暂不宜跳槽或大动作，等待时机\n';
                }
                return text;
            },
            money: () => {
                let text = '';
                if (score >= 80) {
                    text += '💰 财运亨通！建议把握机会：\n\n';
                    text += '• 【投资】可以考虑新的投资机会，但仍需理性分析\n';
                    text += '• 【收入】有机会获得额外收入或奖金\n';
                    text += '• 【消费】适度消费是可以的，但要量入为出\n';
                } else if (score >= 60) {
                    text += '💰 财运平稳，建议保守理财：\n\n';
                    text += '• 【储蓄】增加储蓄比例，为未来做准备\n';
                    text += '• 【消费】控制非必要支出，做好预算\n';
                    text += '• 【投资】选择低风险的理财产品\n';
                } else {
                    text += '💰 财运不佳，建议谨慎理财：\n\n';
                    text += '• 【储蓄】现金为王，尽量多存钱\n';
                    text += '• 【避险】避免高风险投资和大额支出\n';
                    text += '• 【开源】考虑增加收入来源\n';
                }
                return text;
            },
            general: () => {
                let text = '';
                if (score >= 80) {
                    text += '🌟 整体运势极佳！建议：\n\n';
                    text += '• 【把握】抓住这波好运气，开始你一直想做的事\n';
                    text += '• 【社交】多与人交流，容易遇到贵人\n';
                    text += '• 【决策】适合做重要决定，直觉会很准\n';
                    text += '• 【行动】不要犹豫，行动力是你现在最大的优势\n';
                } else if (score >= 60) {
                    text += '🌟 整体运势平稳，建议：\n\n';
                    text += '• 【稳健】保持日常节奏，不要急于求成\n';
                    text += '• 【规划】为未来做好规划，小步前进\n';
                    text += '• 【平衡】注意工作与生活的平衡\n';
                    text += '• 【耐心】好事多磨，保持平常心\n';
                } else {
                    text += '🌟 整体运势较弱，建议：\n\n';
                    text += '• 【休息】给自己一些休息和反思的时间\n';
                    text += '• 【调整】调整心态和状态，重新出发\n';
                    text += '• 【谨慎】暂缓重要决定，避免冲动\n';
                    text += '• 【学习】把这段时间当作充电期\n';
                }
                return text;
            }
        };

        const generator = typeActions[questionType] || typeActions['general'];
        actions += generator();

        // 添加牌面特有的建议
        const allAreas = cardsDrawn.map(d => d.card.areas).flat();
        const uniqueAreas = [...new Set(allAreas)].slice(0, 4);

        if (uniqueAreas.length > 0) {
            actions += '\n📌 根据牌面，你最近适合关注的领域：\n';
            actions += uniqueAreas.map(a => `• ${a}`).join('\n');
        }

        // 添加本周行动清单
        actions += '\n\n📅 建议本周行动清单：\n';
        actions += '□ 今天：记录下你想要问的问题和期待的结果\n';
        actions += '□ 明天：根据建议制定一个简单的行动计划\n';
        actions += '□ 本周：采取第一个小行动，哪怕是很小的步骤\n';
        actions += '□ 周末：回顾这一周的进展，调整下一步计划';

        return actions;
    }

    function getAffirmation(cardsDrawn) {
        const affirmations = [
            '我信任宇宙的安排，相信一切都以最好的方式展开。',
            '我拥抱变化，接受生命的每一个当下。',
            '我有内在的智慧和力量去面对一切挑战。',
            '我值得拥有幸福、爱和丰盛。',
            '我释放恐惧，以勇气和信心前行。',
            '我与自己的内在智慧保持连接。',
            '我感恩生命中的每一个经历和教训。',
            '我选择以积极的心态面对生活。',
            '我相信，一切都是最好的安排。',
            '我准备好迎接新的机遇和挑战。',
            '我有能力创造我想要的生活。',
            '我值得被爱，也值得拥有美好的一切。'
        ];

        const firstCard = cardsDrawn[0].card;
        const index = (firstCard.id + new Date().getDay()) % affirmations.length;
        return affirmations[index];
    }

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        // 占卜方法
        performReading,
        detectQuestionType,
        generateSeed,
        getAllTarotCards,

        // 辅助方法
        getVerdict,
        getEnhancedSummary,
        getEnhancedGuidance,
        getActionSuggestions,
        getAffirmation,

        // 常量（只读）
        TAROT_CARDS: Object.freeze(TAROT_CARDS),
        TAROT_SPREADS: Object.freeze(TAROT_SPREADS),
        QUESTION_PATTERNS: Object.freeze(QUESTION_PATTERNS),
        ACTION_TEMPLATES: Object.freeze(ACTION_TEMPLATES)
    };
})();
