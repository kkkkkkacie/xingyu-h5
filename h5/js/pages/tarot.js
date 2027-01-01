/**
 * 塔罗测算 - JavaScript逻辑（增强版）
 */

// 全局状态
let selectedSpread = 'comprehensive';
let isDrawing = false;
let currentReading = null;

// 初始化
document.addEventListener('DOMContentLoaded', function () {
    setupSpreadSelector();
});

// 设置牌阵选择器
function setupSpreadSelector() {
    document.querySelectorAll('.spread-btn').forEach(btn => {
        btn.onclick = () => {
            selectedSpread = btn.dataset.spread;

            // 更新选中状态
            document.querySelectorAll('.spread-btn').forEach(b => {
                b.classList.toggle('active', b.dataset.spread === selectedSpread);
            });
        };
    });
}

// 每日一卡
function drawDailyCard() {
    selectedSpread = 'comprehensive';
    document.getElementById('question').value = '今日运势';
    startReading();
}

// 生成种子（基于日期和用户信息）
function generateSeed() {
    const date = new Date();
    const dateStr = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

    // 获取用户信息作为额外的种子
    const userInfo = getData('userInfo');
    const userInfoStr = userInfo ? userInfo.birthDate : '';

    // 组合种子
    const seedStr = dateStr + userInfoStr;

    // 简单的字符串转数字算法
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) {
        seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
    }

    return seed;
}

// 种子随机数生成器（确保同一天结果一致）
function seededRandom(seed) {
    return function () {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    };
}

// 开始测算
function startReading() {
    if (isDrawing) return;

    isDrawing = true;
    const question =
        window.Xingyu && window.Xingyu.Security && window.Xingyu.Security.sanitizeUserInput
            ? window.Xingyu.Security.sanitizeUserInput(document.getElementById('question').value)
            : document.getElementById('question').value.replace(/[<>`]/g, '').trim();
    const startBtn = document.getElementById('start-btn');

    // 显示加载状态
    startBtn.disabled = true;
    startBtn.textContent = '🔮 占卜中...';

    // 显示加载动画
    const resultContainer = document.getElementById('result-container');
    resultContainer.style.display = 'block';
    const loadingHTML =
        '<div class="loading-cards"><div class="loading-spinner"></div><p style="margin-top: 1rem;">正在洗牌...</p></div>';
    // 使用安全方法设置HTML
    setSafeHTML(resultContainer, loadingHTML);

    // 模拟延迟
    setTimeout(() => {
        performReading(question);
    }, 1500);
}

// 执行占卜（增强版）
function performReading(question) {
    const spread = Xingyu.Tarot.TAROT_SPREADS[selectedSpread];
    const random = seededRandom(generateSeed());

    const cardsDrawn = [];

    // 抽取牌
    const usedIds = [];
    spread.positions.forEach((position, index) => {
        let cardId;
        do {
            cardId = Math.floor(random() * Xingyu.Tarot.TAROT_CARDS.length);
        } while (usedIds.includes(cardId));
        usedIds.push(cardId);

        const card = Xingyu.Tarot.TAROT_CARDS[cardId];
        const isReversed = random() > 0.5;

        cardsDrawn.push({
            position: position,
            card: card,
            orientation: isReversed ? 'reversed' : 'upright'
        });
    });

    // 识别问题类型
    const questionType = detectQuestionType(question);

    // 生成增强解读
    const interpretation = generateEnhancedInterpretation(cardsDrawn, question, questionType);

    currentReading = {
        spreadType: selectedSpread,
        question: question,
        questionType: questionType,
        cardsDrawn: cardsDrawn,
        interpretation: interpretation,
        timestamp: new Date().toISOString()
    };

    // 渲染结果
    renderReading(currentReading);

    // 保存历史记录
    // 保存历史记录
    try {
        if (window.Xingyu && window.Xingyu.History) {
            const cardNames = cardsDrawn.map(d => d.card.name).join('、');
            window.Xingyu.History.saveHistory(
                'TAROT',
                {
                    spreadType: selectedSpread,
                    question: question,
                    cards: cardsDrawn.map(d => ({
                        name: d.card.name,
                        orientation: d.orientation
                    })),
                    score: interpretation.score
                },
                `${interpretation.verdict.text} | ${cardNames}`
            );
        }
    } catch (e) {
        console.error('保存历史记录失败:', e);
    }

    // 重置按钮
    const startBtn = document.getElementById('start-btn');
    startBtn.disabled = false;
    startBtn.textContent = '✨ 开始测算';
    isDrawing = false;
}

// 检测问题类型
function detectQuestionType(question) {
    if (!question) return 'general';

    const lowerQuestion = question.toLowerCase();

    for (const [type, keywords] of Object.entries(Xingyu.Tarot.QUESTION_PATTERNS)) {
        for (const keyword of keywords) {
            if (lowerQuestion.includes(keyword)) {
                return type;
            }
        }
    }

    return 'general';
}

// 生成增强解读
function generateEnhancedInterpretation(cardsDrawn, question, questionType) {
    // 计算整体分数
    const totalScore = cardsDrawn.reduce((sum, draw) => {
        const cardScore = draw.orientation === 'upright' ? draw.card.score : draw.card.score - 20;
        return sum + cardScore;
    }, 0);

    const avgScore = Math.round(totalScore / cardsDrawn.length);

    // 分析正逆位
    const uprightCount = cardsDrawn.filter(c => c.orientation === 'upright').length;

    // 生成明确判断
    const verdict = getVerdict(avgScore, uprightCount, cardsDrawn.length);

    // 生成总结
    const summary = getEnhancedSummary(cardsDrawn, questionType, avgScore);

    // 生成具体指导
    const guidance = getEnhancedGuidance(cardsDrawn, questionType, avgScore);

    // 生成行动建议
    const actions = getActionSuggestions(cardsDrawn, questionType, avgScore);

    // 生成肯定语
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

// 获取增强总结
function getEnhancedSummary(cardsDrawn, questionType, score) {
    // 爱情牌阵强制使用爱情解读
    const isLoveSpread = selectedSpread === 'love';
    const effectiveType = isLoveSpread ? 'love' : questionType;

    const typeMap = {
        love: '感情',
        career: '事业',
        money: '财运',
        health: '健康',
        study: '学业',
        family: '家庭',
        general: '运势'
    };

    const typeName = typeMap[effectiveType] || '运势';

    let summary = '';

    // 爱情牌阵专属解读
    if (isLoveSpread) {
        if (score >= 90) {
            summary = '💖 爱情能量爆棚！你们的感情运势极佳，是推进关系的黄金时期。心动不如行动！';
        } else if (score >= 80) {
            summary = '💕 感情运势很好，桃花运旺盛，有机会遇到心仪的人或让关系更进一步。';
        } else if (score >= 70) {
            summary = '💗 感情运势平稳，关系稳定发展，适合用心经营和加深了解。';
        } else if (score >= 60) {
            summary = '💔 感情运势一般，可能需要多一些耐心和沟通，不要急于求成。';
        } else {
            summary = '🌑 感情运势低迷，建议先爱自己，调整好状态后再面对感情问题。';
        }
    } else {
        // 非爱情牌阵的通用解读
        if (score >= 90) {
            summary = `🌟 你的${typeName}运势极佳！现在就是最佳时机，放手去做！`;
        } else if (score >= 80) {
            summary = `✨ 你的${typeName}运势很好，机会来了，抓住它！`;
        } else if (score >= 70) {
            summary = `👍 你的${typeName}运势平稳，可以继续推进，但别太急躁。`;
        } else if (score >= 60) {
            summary = `⚠️ 你的${typeName}运势一般，建议多观察、多准备再行动。`;
        } else {
            summary = `🛑 你的${typeName}运势不佳，暂缓行动，先调整心态和策略。`;
        }
    }

    // 根据牌阵添加具体说明
    if (cardsDrawn.length === 1) {
        const card = cardsDrawn[0].card;
        const orientation = cardsDrawn[0].orientation === 'upright' ? '正位' : '逆位';
        summary += `\n\n💡 ${card.name}${orientation}：${card.advice}`;
    }

    // 爱情牌阵添加三牌综合分析
    if (isLoveSpread && cardsDrawn.length === 3) {
        const yourCard = cardsDrawn[0].card;
        const theirCard = cardsDrawn[1].card;
        const futureCard = cardsDrawn[2].card;

        summary += '\n\n💘 【爱情三角分析】';
        summary += `\n你的内心状态（${yourCard.name}）：${yourCard.advice}`;
        summary += `\n对方的感受（${theirCard.name}）：需要用心去体会对方的角度。`;
        summary += `\n关系发展（${futureCard.name}）：这是你们感情可能的发展方向。`;
    }

    return summary;
}

// 获取增强指导
function getEnhancedGuidance(cardsDrawn, questionType, score) {
    // 爱情牌阵强制使用爱情解读
    const isLoveSpread = selectedSpread === 'love';

    let guidance = isLoveSpread ? '💕 塔罗牌对你感情的指引：\n\n' : '💡 塔罗牌给你的具体指引：\n\n';

    // 爱情牌阵专属解读
    if (isLoveSpread && cardsDrawn.length === 3) {
        const yourFeelings = cardsDrawn[0];
        const theirFeelings = cardsDrawn[1];
        const relationship = cardsDrawn[2];

        // 你的感受
        guidance += `💖 【你的感受】${yourFeelings.card.name}（${yourFeelings.orientation === 'upright' ? '正位' : '逆位'}）\n`;
        guidance += `   ${getLoveCardMeaning(yourFeelings.card, yourFeelings.orientation, 'self')}\n`;
        guidance += `   感情建议：${getLoveAdvice(yourFeelings.card, yourFeelings.orientation, 'self')}\n\n`;

        // 对方的感受
        guidance += `💝 【对方的感受】${theirFeelings.card.name}（${theirFeelings.orientation === 'upright' ? '正位' : '逆位'}）\n`;
        guidance += `   ${getLoveCardMeaning(theirFeelings.card, theirFeelings.orientation, 'partner')}\n`;
        guidance += `   感情建议：${getLoveAdvice(theirFeelings.card, theirFeelings.orientation, 'partner')}\n\n`;

        // 关系走向
        guidance += `🔮 【关系走向】${relationship.card.name}（${relationship.orientation === 'upright' ? '正位' : '逆位'}）\n`;
        guidance += `   ${getLoveCardMeaning(relationship.card, relationship.orientation, 'future')}\n`;
        guidance += `   感情建议：${getLoveAdvice(relationship.card, relationship.orientation, 'future')}\n\n`;
    } else {
        // 通用解读
        cardsDrawn.forEach((draw, index) => {
            const card = draw.card;
            const position = draw.position;
            const isReversed = draw.orientation === 'reversed';
            const orientation = isReversed ? '逆位' : '正位';

            guidance += `📍 ${position}：${card.name}（${orientation}）\n`;
            guidance += `   ${isReversed ? card.meaningReversed : card.meaning}\n`;
            guidance += `   建议：${card.advice}\n\n`;
        });
    }

    // 添加正逆位分析
    const uprightCount = cardsDrawn.filter(c => c.orientation === 'upright').length;

    if (isLoveSpread) {
        if (uprightCount === cardsDrawn.length) {
            guidance += '\n💕 所有牌都是正位，说明你们的感情能量非常和谐！这是推进关系的最佳时机。';
        } else if (uprightCount === 0) {
            guidance += '\n💔 所有牌都是逆位，提醒你在感情中需要更多耐心和反思。这不是结束，而是成长的契机。';
        } else {
            guidance += '\n💗 正逆位牌都有，说明感情有起伏是正常的。保持真诚的沟通，一起面对。';
        }
    } else {
        if (uprightCount === cardsDrawn.length) {
            guidance += '\n✨ 所有牌都是正位，说明能量非常正面！这是行动的最佳时机，放手去做你想做的事吧！';
        } else if (uprightCount === 0) {
            guidance += '\n⚠️ 所有牌都是逆位，提醒你需要放慢节奏、反思内在。这不是停滞，而是积累力量的时机。';
        } else {
            guidance += '\n⚖️ 正逆位牌都有，说明事情有起伏。保持平常心，该进时进，该退时退。';
        }
    }

    return guidance;
}

// 爱情牌专属解读 - 获取牌在感情中的含义
function getLoveCardMeaning(card, orientation, position) {
    const loveMeanings = {
        0: {
            // 愚者
            upright: {
                self: '你对感情持开放态度，愿意尝试新的可能性。',
                partner: '对方可能比较随性，不喜欢被束缚。',
                future: '关系可能会向意外但有趣的方向发展。'
            },
            reversed: {
                self: '你可能在感情中有些逃避承诺的倾向。',
                partner: '对方可能对这段关系不够认真。',
                future: '需要注意不要因为冲动而做出伤害关系的决定。'
            }
        },
        1: {
            // 魔术师
            upright: {
                self: '你有能力创造自己想要的感情生活。',
                partner: '对方是个很有魅力和能力的人。',
                future: '你们有潜力共同创造美好的未来。'
            },
            reversed: {
                self: '你可能在感情中过于操控或不够真诚。',
                partner: '对方可能有些善变或不够诚实。',
                future: '关系发展需要更多的真诚和信任。'
            }
        },
        2: {
            // 女祭司
            upright: {
                self: '你对感情有敏锐的直觉，相信自己的感觉。',
                partner: '对方内心世界丰富，需要被理解。',
                future: '用心感受，答案就在你的心里。'
            },
            reversed: {
                self: '你可能忽视了自己在感情中的直觉。',
                partner: '对方可能在隐藏真实的想法。',
                future: '需要打破内心的障碍，勇敢表达感受。'
            }
        },
        3: {
            // 女皇
            upright: {
                self: '你在感情中充满温柔和爱意。',
                partner: '对方对你有深厚的感情和关怀。',
                future: '关系充满爱的滋养，有望开花结果。'
            },
            reversed: {
                self: '你可能过于依赖对方的关爱。',
                partner: '对方可能感到付出得不到回应。',
                future: '需要学会独立，同时也要给予对方爱。'
            }
        },
        4: {
            // 皇帝
            upright: {
                self: '你在感情中追求稳定和安全感。',
                partner: '对方希望在这段关系中扮演保护者的角色。',
                future: '关系有望走向稳定和承诺。'
            },
            reversed: {
                self: '你可能过于控制或在感情中缺乏弹性。',
                partner: '对方可能过于强势或不够体贴。',
                future: '需要放下控制欲，学会平等相处。'
            }
        },
        5: {
            // 教皇
            upright: {
                self: '你重视感情中的承诺和传统价值观。',
                partner: '对方认真对待这段关系，有长远打算。',
                future: '关系可能会得到家人或社会的认可。'
            },
            reversed: {
                self: '你可能过于在意他人的看法而忽略自己的感受。',
                partner: '对方可能有些固执己见。',
                future: '关系发展需要打破一些常规思维。'
            }
        },
        6: {
            // 恋人
            upright: {
                self: '你对这段感情充满热情和期待。',
                partner: '对方同样对你有强烈的爱意。',
                future: '这是真爱之牌，关系前景非常美好！'
            },
            reversed: {
                self: '你可能面临感情中的重要选择，内心有挣扎。',
                partner: '对方的感情可能不够坚定。',
                future: '关系中可能存在不和谐的因素需要解决。'
            }
        },
        7: {
            // 战车
            upright: {
                self: '你愿意为这段感情努力奋斗。',
                partner: '对方也有决心维系这段关系。',
                future: '只要坚持努力，感情会克服困难向前发展。'
            },
            reversed: {
                self: '你可能过于强势推进感情，忽略了对方感受。',
                partner: '对方可能在这段关系中感到压力。',
                future: '需要放慢脚步，平衡进取和温柔。'
            }
        },
        8: {
            // 力量
            upright: {
                self: '你以温柔和耐心面对感情。',
                partner: '对方欣赏你的包容和理解。',
                future: '以柔克刚，感情会因为温柔而更加牢固。'
            },
            reversed: {
                self: '你可能缺乏自信，不确定自己是否值得被爱。',
                partner: '对方可能需要更多的鼓励和支持。',
                future: '学会爱自己，才能更好地爱别人。'
            }
        },
        9: {
            // 隐士
            upright: {
                self: '你在感情中需要独处和反思的空间。',
                partner: '对方可能比较内向，需要个人空间。',
                future: '暂时的距离会让彼此更珍惜对方。'
            },
            reversed: {
                self: '你可能过于封闭自己，拒绝亲密关系。',
                partner: '对方可能在感情中比较孤独。',
                future: '需要主动敞开心扉，不要让距离越来越远。'
            }
        },
        10: {
            // 命运之轮
            upright: {
                self: '你相信这段感情是命中注定的。',
                partner: '命运让你们相遇是有原因的。',
                future: '关系正在向好的方向转变，顺应变化。'
            },
            reversed: {
                self: '你可能觉得感情中有太多无法掌控的因素。',
                partner: '对方可能正经历人生的低谷期。',
                future: '困境是暂时的，耐心等待转机。'
            }
        },
        11: {
            // 正义
            upright: {
                self: '你在感情中追求公平和诚实。',
                partner: '对方也是个讲道理、重视公平的人。',
                future: '付出和回报将达成平衡。'
            },
            reversed: {
                self: '你可能觉得感情中存在不公平。',
                partner: '对方可能没有诚实对待你。',
                future: '需要坦诚面对关系中的问题。'
            }
        },
        12: {
            // 倒吊人
            upright: {
                self: '你愿意为这段感情做出牺牲和等待。',
                partner: '对方可能需要时间来想清楚自己的感情。',
                future: '换一个角度看问题，会有新的领悟。'
            },
            reversed: {
                self: '你可能在感情中付出太多而得不到回应。',
                partner: '对方可能一直处于犹豫不决的状态。',
                future: '不要无谓地牺牲自己，学会为自己考虑。'
            }
        },
        13: {
            // 死神
            upright: {
                self: '你准备好结束旧的模式，开始新的感情阶段。',
                partner: '对方也在经历内心的转变。',
                future: '关系即将迎来重要的转变，放下过去才能拥抱未来。'
            },
            reversed: {
                self: '你可能不愿放手已经失去活力的感情。',
                partner: '对方抗拒改变，固守旧有模式。',
                future: '需要勇敢面对必要的结束。'
            }
        },
        14: {
            // 节制
            upright: {
                self: '你在感情中保持平衡和耐心。',
                partner: '对方也在努力平衡这段关系。',
                future: '和谐与理解将主导关系的发展。'
            },
            reversed: {
                self: '你在感情中可能过于极端或缺乏耐心。',
                partner: '对方可能在感情与事业之间难以平衡。',
                future: '需要找到感情与生活的平衡点。'
            }
        },
        15: {
            // 恶魔
            upright: {
                self: '你可能对这段感情有强烈的依赖或执念。',
                partner: '对方可能让你感到被束缚但难以离开。',
                future: '需要审视这段关系是否真正健康。'
            },
            reversed: {
                self: '你正在摆脱不健康的感情模式。',
                partner: '对方也在努力克服自己的问题。',
                future: '解脱束缚，重新找回自由的自己。'
            }
        },
        16: {
            // 高塔
            upright: {
                self: '你的感情观念可能正经历剧烈的变化。',
                partner: '关系可能面临突发的事件或真相。',
                future: '改变虽然突然，但会带来真实的觉醒。'
            },
            reversed: {
                self: '你在抗拒感情中必要的改变。',
                partner: '对方也在逃避面对真相。',
                future: '面对现实才能重建更稳固的感情基础。'
            }
        },
        17: {
            // 星星
            upright: {
                self: '你对感情抱有希望和美好的期待。',
                partner: '对方给你带来治愈和温暖。',
                future: '感情充满希望，未来可期。'
            },
            reversed: {
                self: '你可能对感情失去了信心。',
                partner: '对方可能正处于低谷期。',
                future: '重新点燃希望，爱就在不远处。'
            }
        },
        18: {
            // 月亮
            upright: {
                self: '你对感情有些迷茫和不安。',
                partner: '对方可能有些事情没有完全向你敞开。',
                future: '不要被表象迷惑，用心感受真相。'
            },
            reversed: {
                self: '你正在看清感情中的真相。',
                partner: '对方的真实想法正在浮现。',
                future: '迷雾即将散去，关系会更清晰。'
            }
        },
        19: {
            // 太阳
            upright: {
                self: '你在这段感情中感到快乐和满足。',
                partner: '对方也同样快乐，珍惜你们的感情。',
                future: '感情前景光明，幸福触手可及！'
            },
            reversed: {
                self: '你可能在感情中有些过度乐观。',
                partner: '对方的热情可能有所减退。',
                future: '保持积极但也要面对现实。'
            }
        },
        20: {
            // 审判
            upright: {
                self: '你正在重新审视这段感情的意义。',
                partner: '对方也在思考你们的未来。',
                future: '关系将迎来重要的决定时刻。'
            },
            reversed: {
                self: '你可能不愿面对感情中的问题。',
                partner: '对方在逃避做出选择。',
                future: '需要勇敢面对内心的声音。'
            }
        },
        21: {
            // 世界
            upright: {
                self: '你对这段感情感到完整和满足。',
                partner: '对方也是你的灵魂伴侣。',
                future: '感情将达到圆满的境界！'
            },
            reversed: {
                self: '你感觉感情中还缺少什么。',
                partner: '对方可能觉得这段关系还不够完整。',
                future: '还有一些课题需要完成才能达到圆满。'
            }
        }
    };

    const cardMeaning = loveMeanings[card.id];
    if (cardMeaning) {
        const orient = orientation === 'upright' ? 'upright' : 'reversed';
        return cardMeaning[orient][position];
    }

    // 默认返回通用含义
    return orientation === 'upright' ? card.meaning : card.meaningReversed;
}

// 爱情牌专属建议
function getLoveAdvice(card, orientation, position) {
    const baseAdvice = card.advice;

    const loveAdviceMap = {
        self: {
            upright: [
                '诚实地面对自己的感受，不要害怕表达爱。',
                '爱自己是一切感情的基础，先照顾好自己的内心。',
                '相信你值得被爱，你的真诚会打动对方。'
            ],
            reversed: [
                '不要因为害怕失去而过度付出，保持自我很重要。',
                '反思一下自己真正想要的是什么。',
                '给自己一些时间和空间，理清内心的想法。'
            ]
        },
        partner: {
            upright: [
                '试着站在对方的角度思考，理解他/她的需求。',
                '给予对方足够的信任和空间。',
                '多一些包容，少一些要求和期待。'
            ],
            reversed: [
                '可能需要和对方进行一次真诚的沟通。',
                '不要急于下定论，给对方一个解释的机会。',
                '保持耐心，每个人表达爱的方式不同。'
            ]
        },
        future: {
            upright: ['珍惜当下，用心经营这段感情。', '相信美好的事情正在发生。', '勇敢迈出下一步，不要让机会溜走。'],
            reversed: [
                '未来需要双方共同努力才能改变。',
                '有些问题需要现在就面对和解决。',
                '不要害怕改变，有时候放手也是一种爱。'
            ]
        }
    };

    const orient = orientation === 'upright' ? 'upright' : 'reversed';
    const advices = loveAdviceMap[position][orient];
    const randomAdvice = advices[Math.floor(Math.random() * advices.length)];

    return `${baseAdvice} ${randomAdvice}`;
}

// 获取行动建议
function getActionSuggestions(cardsDrawn, questionType, score) {
    // 爱情牌阵强制使用爱情解读
    const isLoveSpread = selectedSpread === 'love';
    const effectiveType = isLoveSpread ? 'love' : questionType;

    let actions = '🎯 具体行动建议：\n\n';

    // 爱情牌阵专属建议
    if (isLoveSpread) {
        const loveActions = getLoveActionSuggestions(score, cardsDrawn);
        actions += loveActions.map(a => `• ${a}`).join('\n');

        // 添加感情专属建议
        actions += '\n\n💕 感情小贴士：\n';
        actions += '• 真诚是最好的沟通方式\n';
        actions += '• 给彼此空间，也给予陪伴\n';
        actions += '• 学会倾听，比表达更重要';
    }
    // 根据问题类型选择建议模板
    else if (effectiveType === 'love' && Xingyu.Tarot.ACTION_TEMPLATES.love) {
        const loveActions = Xingyu.Tarot.ACTION_TEMPLATES.love.slice(0, 2);
        actions += loveActions.map(a => `• ${a}`).join('\n');
    } else if (effectiveType === 'career' && Xingyu.Tarot.ACTION_TEMPLATES.career) {
        const careerActions = Xingyu.Tarot.ACTION_TEMPLATES.career.slice(0, 2);
        actions += careerActions.map(a => `• ${a}`).join('\n');
    } else {
        // 根据分数选择建议
        let template;
        if (score >= 80) {
            template = Xingyu.Tarot.ACTION_TEMPLATES.high[0];
        } else if (score >= 60) {
            template = Xingyu.Tarot.ACTION_TEMPLATES.medium[0];
        } else {
            template = Xingyu.Tarot.ACTION_TEMPLATES.low[0];
        }
        actions += `• ${template}`;
    }

    // 从所有卡牌中提取适用领域（非爱情牌阵）
    if (!isLoveSpread) {
        const allAreas = cardsDrawn.map(d => d.card.areas).flat();
        const uniqueAreas = [...new Set(allAreas)].slice(0, 3);

        if (uniqueAreas.length > 0) {
            actions += '\n\n📌 重点关注领域：\n';
            actions += uniqueAreas.map(a => `• ${a}`).join('、');
        }
    }

    return actions;
}

// 爱情牌阵专属行动建议
function getLoveActionSuggestions(score, cardsDrawn) {
    const highActions = [
        '💝 勇敢表白！现在是最好的时机，不要让幸福溜走',
        '💑 如果在关系中，考虑更进一步：见家长、同居或求婚',
        '🌹 为对方做一件浪漫的小事，让感情升温',
        '📱 主动约对方出来，创造独处的机会',
        '💕 敞开心扉，和对方进行一次深度的情感交流'
    ];

    const mediumActions = [
        '💌 写一封真诚的信或消息，表达你的感受',
        '☕ 邀请对方喝杯咖啡，轻松地聊聊近况',
        '🎁 准备一份小礼物，不贵重但要用心',
        '🤗 多关心对方的生活，从小事做起',
        '💭 思考一下你真正想要的感情是什么样的'
    ];

    const lowActions = [
        '🧘 先爱自己，提升自我价值感和魅力',
        '📝 反思过去的感情经历，从中学习成长',
        '💪 专注于个人成长，好的感情会被你吸引而来',
        '🌟 扩展社交圈，参加一些有趣的活动',
        '💭 给自己一些时间，不要急于进入一段关系'
    ];

    if (score >= 80) {
        return highActions.slice(0, 3);
    } else if (score >= 60) {
        return mediumActions.slice(0, 3);
    }
    return lowActions.slice(0, 3);
}

// 获取明确判断（支持/不支持）
function getVerdict(score, uprightCount, totalCards) {
    const uprightRatio = uprightCount / totalCards;
    // 爱情牌阵强制使用爱情判断语
    const isLoveSpread = selectedSpread === 'love';

    if (isLoveSpread) {
        // 爱情牌阵专属判断语
        if (score >= 80 && uprightRatio >= 0.7) {
            return {
                text: '💖 缘分到了！',
                color: '#FF69B4',
                short: '支持'
            };
        } else if (score >= 70 && uprightRatio >= 0.5) {
            return {
                text: '💕 有发展空间',
                color: '#FF6B9D',
                short: '支持'
            };
        } else if (score >= 60) {
            return {
                text: '💗 需要耐心',
                color: '#FFB6C1',
                short: '中性'
            };
        }
        return {
            text: '💔 暂不合适',
            color: '#DC143C',
            short: '不支持'
        };
    }
    // 通用判断语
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
        text: '❌ 暂不建议',
        color: '#F44336',
        short: '不支持'
    };
}

// 获取肯定语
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

    // 根据第一张牌选择肯定语
    const firstCard = cardsDrawn[0].card;
    const index = (firstCard.id + new Date().getDay()) % affirmations.length;
    return affirmations[index];
}

// 渲染测算结果（增强版）
function renderReading(reading) {
    const resultContainer = document.getElementById('result-container');

    // 渲染问题（如果有）
    let titleHtml = '';
    if (reading.question) {
        titleHtml = `<p style="color: var(--text-secondary); margin-bottom: 1rem;"><strong>📝 你的问题：</strong>${escapeHTML(String(reading.question))}</p>`;
    }

    // 渲染卡牌
    let cardsHtml = '';
    reading.cardsDrawn.forEach((draw, index) => {
        const card = draw.card;
        const meaning = draw.orientation === 'upright' ? card.meaning : card.meaningReversed;
        const orientationText = draw.orientation === 'upright' ? '☀️ 正位' : '🌙 逆位';
        const orientationClass = draw.orientation;

        cardsHtml += `
            <div class="tarot-card flipping" style="animation-delay: ${index * 0.2}s;">
                <div class="card-position">${draw.position}</div>
                <div class="card-content">
                    <div class="card-symbol ${orientationClass}">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : ''}</div>
                    <div class="card-message--info">
                        <div class="card-name">
                            ${card.name}
                            <span class="card-orientation ${orientationClass}">${orientationText}</span>
                        </div>
                        <div class="card-keywords">
                            ${card.keywords.map(k => `<span class="card-keyword">${k}</span>`).join('')}
                        </div>
                        <div class="card-meaning">${meaning}</div>
                        <div class="card-advice">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('info') : ''} ${card.advice}</div>
                    </div>
                </div>
            </div>
        `;
    });

    // 生成丰富的综合分析内容
    const enhancedSummary = generateEnhancedSummaryHTML(reading);

    // 综合答案框 - 按用户要求顺序：行动建议 → 综合分析 → 塔罗答案
    const verdictBanner = `
        <div class="verdict-banner verdict-comprehensive" style="background: ${reading.interpretation.verdict.color}15; border: 2px solid ${reading.interpretation.verdict.color};">
            <div class="verdict-header">
                <div class="verdict-icon verdict-icon--line" style="color: ${reading.interpretation.verdict.color};">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(reading.interpretation.verdict.icon || 'star') : ''}</div>
                <div class="verdict-text">
                    <div class="verdict-label">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : ''} 塔罗给出的答案</div>
                    <div class="verdict-result" style="color: ${reading.interpretation.verdict.color}; font-size: 1.5rem; font-weight: bold;">${reading.interpretation.verdict.text}</div>
                </div>
            </div>

            <div class="verdict-details">
                <div class="verdict-section">
                    <h4>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('target') : ''} 行动建议</h4>
                    <div class="verdict-content">${formatActionsHTML(reading.interpretation.actions)}</div>
                </div>

                <div class="verdict-section">
                    <h4>📊 综合分析</h4>
                    <div class="verdict-content">${enhancedSummary}</div>
                </div>
            </div>
        </div>
    `;

    // 详细指引（保留但放在答案框后面）
    const interpretationHtml = `
        <div class="result-section">
            <h3>💡 详细指引</h3>
            <div class="result-box">
                <div class="result-guidance">${formatGuidanceHTML(reading.interpretation.guidance)}</div>
            </div>
        </div>

        <div class="affirmation-card">
            <div class="affirmation-label">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : ''} 今日肯定语</div>
            <div class="affirmation-text">"${reading.interpretation.affirmation}"</div>
        </div>
    `;

    const resultHTML = `
        ${titleHtml}
        ${verdictBanner}
        ${interpretationHtml}
        <div class="cards-container">
            ${cardsHtml}
        </div>
        <div class="result-actions">
            <button onclick="shareResult()" class="btn button--primary">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('share') : ''} 分享结果</button>
            <button onclick="resetTool()" class="btn button--secondary">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('refresh') : ''} 重新测算</button>
        </div>
    `;

    // 使用安全方法设置HTML
    setSafeHTML(resultContainer, resultHTML);

    // 滚动到结果
    resultContainer.scrollIntoView({ behavior: 'smooth' });
}

// 格式化行动建议为HTML
function formatActionsHTML(actions) {
    if (!actions) return '';

    return actions
        .replace(/🎯 具体行动建议：/g, '')
        .replace(/💕 感情小贴士：/g, '<br><strong>💕 感情小贴士：</strong>')
        .replace(/📌 重点关注领域：/g, '<br><strong>📌 重点关注领域：</strong>')
        .replace(/• /g, '<br>• ')
        .replace(/\n\n/g, '<br><br>')
        .replace(/\n/g, '<br>');
}

// 格式化指引为HTML
function formatGuidanceHTML(guidance) {
    if (!guidance) return '';

    return guidance
        .replace(/📍 /g, '<br><br><strong>📍 ')
        .replace(/：/g, '：</strong>')
        .replace(/ {3}/g, '&nbsp;&nbsp;&nbsp;')
        .replace(/\n\n/g, '<br><br>')
        .replace(/\n/g, '<br>');
}

// 生成增强的综合分析HTML
function generateEnhancedSummaryHTML(reading) {
    const { cardsDrawn, questionType, interpretation } = reading;
    const score = interpretation.score;

    // 获取牌面信息
    const cardInfo = cardsDrawn.map(draw => ({
        name: draw.card.name,
        position: draw.position,
        isReversed: draw.orientation === 'reversed',
        keywords: draw.card.keywords,
        advice: draw.card.advice
    }));

    // 基础分析
    let html = `<div class="analysis-summary">${interpretation.summary.replace(/\n/g, '<br>')}</div>`;

    // 时间线分析（3张牌以上）
    if (cardsDrawn.length >= 3) {
        html += `
            <div class="timeline-analysis">
                <h5>📅 时间线解读</h5>
                <div class="timeline-item"><strong>过去（${cardInfo[0].name}）：</strong>${getTimelineAdvice({ name: cardInfo[0].name, isReversed: cardInfo[0].isReversed, advice: cardInfo[0].advice }, 'past')}</div>
                <div class="timeline-item"><strong>现在（${cardInfo[1].name}）：</strong>${getTimelineAdvice({ name: cardInfo[1].name, isReversed: cardInfo[1].isReversed, advice: cardInfo[1].advice }, 'present')}</div>
                <div class="timeline-item"><strong>未来（${cardInfo[2].name}）：</strong>${getTimelineAdvice({ name: cardInfo[2].name, isReversed: cardInfo[2].isReversed, advice: cardInfo[2].advice }, 'future')}</div>
            </div>
        `;
    }

    // 运势评分
    const scoreDesc = score >= 80 ? '运势强劲，把握机会！' : score >= 60 ? '运势平稳，稳扎稳打' : '需要耐心，静待时机';
    html += `
        <div style="text-align: center; margin-top: 1rem; padding: 0.75rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
            <span style="font-size: 0.9rem; color: var(--text-secondary);">运势评分</span>
            <span style="font-size: 1.5rem; font-weight: bold; color: ${interpretation.verdict.color}; margin: 0 0.5rem;">${score}</span>
            <span style="font-size: 0.9rem; color: var(--text-secondary);">分 · ${scoreDesc}</span>
        </div>
    `;

    return html;
}

// 获取时间线建议（用于综合分析显示）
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
    const randomAdvice = pool[Math.floor(Math.random() * pool.length)];

    return `${randomAdvice}。${card.advice}`;
}

// 分享结果
function shareResult() {
    if (!currentReading) {
        showToast('请先进行占卜', 'warning');
        return;
    }

    const cardNames = currentReading.cardsDrawn.map(d => d.card.name).join('、');
    const verdictText = `${currentReading.interpretation.verdict.text}`;
    const text = `🔮 我的塔罗测算结果\n\n${verdictText}\n抽中牌：${cardNames}\n总结：${currentReading.interpretation.summary}`;

    const url = window.location.href;

    if (navigator.share) {
        navigator.share({
            title: '塔罗测算 - 星语',
            text: text,
            url: url
        });
    } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('结果已复制，可分享给朋友', 'success');
        });
    } else {
        copyLink(url);
        showToast('链接已复制，可分享给朋友', 'success');
    }
}

// 重置工具
function resetTool() {
    document.getElementById('result-container').style.display = 'none';
    document.getElementById('question').value = '';
    document.querySelector('.tool-input').scrollIntoView({ behavior: 'smooth' });
    currentReading = null;
}

// 暴露到全局作用域（供 HTML onclick 调用）
window.startReading = startReading;
window.shareResult = shareResult;
window.resetTool = resetTool;
