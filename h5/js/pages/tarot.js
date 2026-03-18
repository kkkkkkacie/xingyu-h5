/**
 * 塔罗占卜 - JavaScript逻辑（增强版）
 */

// 全局状态
let selectedSpread = 'comprehensive';
let isDrawing = false;
let currentReading = null;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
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
    const userInfo = getData('xingyu:userInfo');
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
    return function() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    };
}

// 开始占卜
function startReading() {
    if (isDrawing) return;

    isDrawing = true;
    const question = document.getElementById('question').value;
    const startBtn = document.getElementById('start-btn');

    // 显示加载状态
    startBtn.disabled = true;
    startBtn.textContent = '🔮 占卜中...';

    // 显示加载动画
    const resultContainer = document.getElementById('result-container');
    resultContainer.style.display = 'block';
    const loadingHTML = '<div class="loading-cards"><div class="loading-spinner"></div><p style="margin-top: 1rem;">正在洗牌...</p></div>';
    // 使用安全方法设置HTML
    if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.setInnerHTML(resultContainer, loadingHTML);
    } else {
        resultContainer.innerHTML = loadingHTML;
    }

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

    // 重置按钮
    const startBtn = document.getElementById('start-btn');
    startBtn.disabled = false;
    startBtn.textContent = '✨ 开始占卜';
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
        const cardScore = draw.orientation === 'upright' ? draw.card.score : (draw.card.score - 20);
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

    let summary = '';

    // 根据分数评级 - 更直接的表述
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

    // 根据牌阵添加具体说明
    if (cardsDrawn.length === 1) {
        const card = cardsDrawn[0].card;
        const orientation = cardsDrawn[0].orientation === 'upright' ? '正位' : '逆位';
        summary += `\n\n💡 ${card.name}${orientation}：${card.advice}`;
    }

    return summary;
}

// 获取增强指导
function getEnhancedGuidance(cardsDrawn, questionType, score) {
    let guidance = '💡 塔罗牌给你的具体指引：\n\n';

    // 分析每张牌
    cardsDrawn.forEach((draw, index) => {
        const card = draw.card;
        const position = draw.position;
        const isReversed = draw.orientation === 'reversed';
        const orientation = isReversed ? '逆位' : '正位';

        guidance += `📍 ${position}：${card.name}（${orientation}）\n`;
        guidance += `   ${isReversed ? card.meaningReversed : card.meaning}\n`;
        guidance += `   建议：${card.advice}\n\n`;
    });

    // 添加正逆位分析
    const uprightCount = cardsDrawn.filter(c => c.orientation === 'upright').length;

    if (uprightCount === cardsDrawn.length) {
        guidance += `\n✨ 所有牌都是正位，说明能量非常正面！这是行动的最佳时机，放手去做你想做的事吧！`;
    } else if (uprightCount === 0) {
        guidance += `\n⚠️ 所有牌都是逆位，提醒你需要放慢节奏、反思内在。这不是停滞，而是积累力量的时机。`;
    } else {
        guidance += `\n⚖️ 正逆位牌都有，说明事情有起伏。保持平常心，该进时进，该退时退。`;
    }

    return guidance;
}

// 获取行动建议
function getActionSuggestions(cardsDrawn, questionType, score) {
    let actions = '🎯 具体行动建议：\n\n';

    // 根据问题类型选择建议模板
    if (questionType === 'love' && Xingyu.Tarot.ACTION_TEMPLATES.love) {
        const loveActions = Xingyu.Tarot.ACTION_TEMPLATES.love.slice(0, 2);
        actions += loveActions.map(a => `• ${a}`).join('\n');
    } else if (questionType === 'career' && Xingyu.Tarot.ACTION_TEMPLATES.career) {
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

    // 从所有卡牌中提取适用领域
    const allAreas = cardsDrawn.map(d => d.card.areas).flat();
    const uniqueAreas = [...new Set(allAreas)].slice(0, 3);

    if (uniqueAreas.length > 0) {
        actions += '\n\n📌 重点关注领域：\n';
        actions += uniqueAreas.map(a => `• ${a}`).join('、');
    }

    return actions;
}

// 获取明确判断（支持/不支持）
function getVerdict(score, uprightCount, totalCards) {
    const uprightRatio = uprightCount / totalCards;

    if (score >= 80 && uprightRatio >= 0.7) {
        return {
            text: '✅ 强烈推荐',
            color: '#4CAF50',
            short: '支持'
        };
    } else if (score >= 70 && uprightRatio >= 0.5) {
        return {
            text: '👍 可以尝试',
            color: '#8BC34A',
            short: '支持'
        };
    } else if (score >= 60) {
        return {
            text: '⚠️ 谨慎行事',
            color: '#FFC107',
            short: '中性'
        };
    } else {
        return {
            text: '❌ 暂不建议',
            color: '#F44336',
            short: '不支持'
        };
    }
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

// 渲染占卜结果（增强版）
function renderReading(reading) {
    const resultContainer = document.getElementById('result-container');

    // 渲染标题
    let titleHtml = `<h2>🎴 占卜结果</h2>`;
    if (reading.question) {
        titleHtml += `<p style="color: var(--text-secondary); margin-top: 0.5rem;">问题：${reading.question}</p>`;
    }

    // 添加分数显示
    titleHtml += `<div class="score-display">
        <span class="score-label">综合评分：</span>
        <span class="score-value">${reading.interpretation.score}分</span>
    </div>`;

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
                    <div class="card-symbol ${orientationClass}">${card.id === 0 ? '🃏' : '🎴'}</div>
                    <div class="card-message--info">
                        <div class="card-name">
                            ${card.name}
                            <span class="card-orientation ${orientationClass}">${orientationText}</span>
                        </div>
                        <div class="card-keywords">
                            ${card.keywords.map(k => `<span class="card-keyword">${k}</span>`).join('')}
                        </div>
                        <div class="card-meaning">${meaning}</div>
                        <div class="card-advice">💡 ${card.advice}</div>
                    </div>
                </div>
            </div>
        `;
    });

    // 渲染解读
    const interpretationHtml = `
        <div class="result-section">
            <h3>📊 综合分析</h3>
            <div class="result-box">
                <div class="result-summary">${reading.interpretation.summary}</div>
            </div>
        </div>

        <div class="result-section">
            <h3>💡 详细指引</h3>
            <div class="result-box">
                <div class="result-guidance">${reading.interpretation.guidance.replace(/\n/g, '<br>')}</div>
            </div>
        </div>

        <div class="result-section">
            <h3>🎯 行动建议</h3>
            <div class="result-box">
                <div class="result-actions">${reading.interpretation.actions.replace(/\n/g, '<br>')}</div>
            </div>
        </div>

        <div class="affirmation">
            ✨ "${reading.interpretation.affirmation}"
        </div>
    `;

    // 明确判断横幅
    const verdictBanner = `
        <div class="verdict-banner" style="background: ${reading.interpretation.verdict.color}20; border: 2px solid ${reading.interpretation.verdict.color};">
            <div class="verdict-icon" style="font-size: 3rem;">${reading.interpretation.verdict.text.substring(0, 2)}</div>
            <div class="verdict-text">
                <div class="verdict-label">塔罗给出的答案</div>
                <div class="verdict-result" style="color: ${reading.interpretation.verdict.color};">${reading.interpretation.verdict.text}</div>
            </div>
        </div>
    `;

    const resultHTML = `
        <div class="result-header">
            <div class="result-icon">🎴</div>
            ${titleHtml}
        </div>
        ${verdictBanner}
        ${interpretationHtml}
        <div class="cards-container">
            ${cardsHtml}
        </div>
        <div class="result-actions">
            <button onclick="shareResult()" class="btn button--primary">📤 分享结果</button>
            <button onclick="resetTool()" class="btn button--secondary">🔄 重新占卜</button>
        </div>
    `;

    // 使用安全方法设置HTML
    if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.setInnerHTML(resultContainer, resultHTML);
    } else {
        resultContainer.innerHTML = resultHTML;
    }

    // 滚动到结果
    resultContainer.scrollIntoView({ behavior: 'smooth' });
}

// 分享结果
function shareResult() {
    if (!currentReading) {
        showToast('请先进行占卜', 'warning');
        return;
    }

    const cardNames = currentReading.cardsDrawn.map(d => d.card.name).join('、');
    const scoreText = `综合评分：${currentReading.interpretation.score}分`;
    const verdictText = `${currentReading.interpretation.verdict.text}`;
    const text = `🔮 我的塔罗占卜结果\n\n${verdictText}\n${scoreText}\n抽中牌：${cardNames}\n总结：${currentReading.interpretation.summary}`;

    const url = window.location.href;

    if (navigator.share) {
        navigator.share({
            title: '塔罗占卜 - 星语',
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
