/**
 * 星语App - 星骰测算模块
 * 完整的星骰投掷和解读功能
 * 版本: 1.0.0
 * 更新: 2026-03-17
 */

// 星骰状态
const stardiceState = {
    isRolling: false,
    history: [],
    currentResult: null
};

// ========== 工具函数 ==========

/**
 * 将建议文本格式化为 HTML
 * @param {string} advice - 原始建议文本
 * @returns {string} 格式化后的 HTML
 */
function formatAdviceToHTML(advice) {
    if (!advice) return '<p>保持平常心，顺势而为。</p>';

    // 分割成段落
    const lines = advice.split('\n').filter(line => line.trim());
    let html = '';

    lines.forEach(line => {
        line = line.trim();
        if (!line) return;

        // 处理标题行 (如 **标题**)
        if (line.startsWith('**') && line.endsWith('**')) {
            const title = line.slice(2, -2);
            html += `<div class="advice-section-title">${title}</div>`;
        }
        // 处理带标题的行 (如 **标题**：内容)
        else if (line.startsWith('**') && line.includes('**：')) {
            const parts = line.split('**：');
            const title = parts[0].slice(2);
            const content = parts[1] || '';
            html += `<div class="advice-item"><strong>${title}</strong>${content}</div>`;
        }
        // 处理列表项
        else if (line.startsWith('• ') || line.startsWith('- ')) {
            html += `<div class="advice-list-item">${line.slice(2)}</div>`;
        }
        // 处理 🎯 **关于你的问题**： 格式
        else if (
            line.includes('**关于') ||
            line.includes('**具体') ||
            line.includes('**需要') ||
            line.includes('**时机')
        ) {
            const cleanLine = line.replace(/\*\*/g, '');
            html += `<div class="advice-highlight">${cleanLine}</div>`;
        }
        // 处理 💡 **行动建议**： 格式
        else if (line.startsWith('💡')) {
            const cleanLine = line.replace(/\*\*/g, '').replace('💡', '').trim();
            html += `<div class="advice-action">${cleanLine}</div>`;
        }
        // 普通文本
        else {
            // 移除 markdown 格式
            const cleanLine = line.replace(/\*\*/g, '');
            html += `<p>${cleanLine}</p>`;
        }
    });

    return html || '<p>保持平常心，顺势而为。</p>';
}

/**
 * 随机获取一个元素
 */
function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * 随机获取行星
 */
function rollPlanet() {
    const planets = Object.keys(STARDICE_PLANETS);
    return randomChoice(planets);
}

/**
 * 随机获取星座
 */
function rollSign() {
    const signs = Object.keys(STARDICE_SIGNS);
    return randomChoice(signs);
}

/**
 * 随机获取宫位 (1-12)
 */
function rollHouse() {
    return Math.floor(Math.random() * 12) + 1;
}

/**
 * 投掷星骰
 * @returns {object} 投掷结果
 */
function rollStardice() {
    const planet = rollPlanet();
    const sign = rollSign();
    const house = rollHouse();

    return {
        planet: planet,
        sign: sign,
        house: house,
        timestamp: new Date().toISOString()
    };
}

// ========== 主要功能 ==========

/**
 * 执行星骰测算
 * @param {string} question - 测算问题（可选）
 * @returns {object} 测算结果
 */
function performStardiceReading(question = '') {
    if (stardiceState.isRolling) {
        throw new Error('正在投掷中，请稍候...');
    }

    stardiceState.isRolling = true;

    // 投掷骰子
    const rollResult = rollStardice();

    // 生成解读
    const interpretation = generateStardiceInterpretation(rollResult.planet, rollResult.sign, rollResult.house);

    // 构建完整结果
    const result = {
        question: question,
        roll: rollResult,
        interpretation: interpretation,
        id: Date.now()
    };

    // 保存到历史记录
    stardiceState.history.unshift(result);
    if (stardiceState.history.length > 50) {
        stardiceState.history.pop(); // 只保留最近50次
    }

    stardiceState.currentResult = result;
    stardiceState.isRolling = false;

    // 保存到统一历史记录
    try {
        if (window.Xingyu && window.Xingyu.History) {
            const planet = STARDICE_PLANETS[rollResult.planet];
            const sign = STARDICE_SIGNS[rollResult.sign];
            window.Xingyu.History.saveHistory(
                'STARDICE',
                {
                    question: question,
                    planet: rollResult.planet,
                    sign: rollResult.sign,
                    house: rollResult.house,
                    verdict: interpretation.verdict
                },
                `${planet.name}${sign.name}${rollResult.house}宫 | ${interpretation.advice?.substring(0, 30) || ''}`
            );
        }
    } catch (e) {
        // 忽略非关键异常，不影响主流程
    }

    return result;
}

/**
 * 获取星骰结果HTML（优化版）
 * @param {object} result - 星骰结果对象
 * @returns {string} HTML字符串
 */
function getStardiceResultHTML(result) {
    if (!result) return '';

    const { roll, interpretation, question } = result;
    const planet = STARDICE_PLANETS[roll.planet];
    const sign = STARDICE_SIGNS[roll.sign];
    const house = interpretation.house;

    // 生成明确的判断结论
    const verdict = generateStardiceVerdict(planet, sign, house);

    return `
        <div class="stardice-result">
            ${question ? `<div class="stardice-question"><strong>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('edit') : ''} 你问：</strong>${escapeHTML(question)}</div>` : ''}

            <!-- 骰子展示 -->
            <div class="stardice-dice">
                <div class="dice-item">
                    <div class="dice-face dice-planet">${planet.symbol}</div>
                    <div class="dice-label">${planet.name}</div>
                    <div class="dice-sublabel">${planet.keywords[0]}</div>
                </div>
                <div class="dice-plus">+</div>
                <div class="dice-item">
                    <div class="dice-face dice-sign">${sign.symbol}</div>
                    <div class="dice-label">${sign.name}</div>
                    <div class="dice-sublabel">${sign.keywords[0]}</div>
                </div>
                <div class="dice-plus">+</div>
                <div class="dice-item">
                    <div class="dice-face dice-house">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(house.icon || 'home') : ''}</div>
                    <div class="dice-label">${house.aka}</div>
                    <div class="dice-sublabel">${house.areas[0]}</div>
                </div>
            </div>

            <!-- 命运组合 -->
            <div class="stardice-combination">
                <div class="combination-badge">${planet.name} · ${sign.name} · ${house.aka}</div>
            </div>

            <!-- 核心答案卡片 -->
            <div class="stardice-verdict-card" style="--verdict-color: ${verdict.color};">
                <div class="verdict-top">
                    <div class="verdict-icon-wrapper">
                        <span class="verdict-icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(verdict.icon) : ''}</span>
                    </div>
                    <div class="verdict-main">
                        <div class="verdict-label">星骰给出的答案</div>
                        <div class="verdict-result">${verdict.text}</div>
                    </div>
                </div>
            </div>

            <!-- 详细解读卡片 -->
            <div class="stardice-detail-cards">
                <div class="detail-card detail-card--question">
                    <div class="detail-card-header">
                        <span class="detail-card-icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('target') : ''}</span>
                        <span class="detail-card-title">关于你的问题</span>
                    </div>
                    <div class="detail-card-body">
                        <p>${planet.question || '专注当下，顺势而为。'}</p>
                    </div>
                </div>

                <div class="detail-card detail-card--example">
                    <div class="detail-card-header">
                        <span class="detail-card-icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('info') : ''}</span>
                        <span class="detail-card-title">具体场景举例</span>
                    </div>
                    <div class="detail-card-body">
                        ${formatAdviceToHTML(verdict.advice)}
                    </div>
                </div>

                <div class="detail-card detail-card--action">
                    <div class="detail-card-header">
                        <span class="detail-card-icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : ''}</span>
                        <span class="detail-card-title">行动建议</span>
                    </div>
                    <div class="detail-card-body">
                        <p>${interpretation.advice}</p>
                    </div>
                </div>
            </div>

            <!-- 深度解读 -->
            <div class="stardice-interpretation">
                <h3>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('book') : ''} 深度解读</h3>
                <div class="interpretation-content">${interpretation.detailed}</div>
            </div>

            <!-- 关键词 -->
            <div class="stardice-keywords">
                <h3>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('key') : ''} 关键词</h3>
                <div class="keywords-list">
                    ${interpretation.keywords.map(kw => `<span class="keyword-tag">${kw}</span>`).join('')}
                </div>
            </div>

            <div class="stardice-actions">
                <button onclick="shareStardiceResult()" class="btn button--primary">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('share') : ''} 分享结果</button>
                <button onclick="rollStardiceAgain()" class="btn button--secondary">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('refresh') : ''} 再投一次</button>
            </div>
        </div>
    `;
}

/**
 * 生成星骰明确判断（增强版：增加具体举例和关键词发散）
 */
function generateStardiceVerdict(planet, sign, house) {
    // 基于行星、星座、宫位的组合判断
    const planetNature = {
        sun: { type: 'positive', trait: '自我展现' },
        moon: { type: 'neutral', trait: '情感直觉' },
        mercury: { type: 'positive', trait: '沟通思考' },
        venus: { type: 'positive', trait: '价值吸引' },
        mars: { type: 'active', trait: '行动冲劲' },
        jupiter: { type: 'very-positive', trait: '扩张成长' },
        saturn: { type: 'caution', trait: '责任考验' },
        uranus: { type: 'change', trait: '变革创新' },
        neptune: { type: 'neutral', trait: '梦想灵感' },
        pluto: { type: 'transform', trait: '深层转化' },
        'north-node': { type: 'growth', trait: '未来方向' },
        'south-node': { type: 'release', trait: '放下过去' }
    };

    const info = planetNature[Object.keys(STARDICE_PLANETS).find(k => STARDICE_PLANETS[k].name === planet.name)] || {
        type: 'neutral',
        trait: '探索'
    };

    // 生成具体举例
    const examples = generateSpecificExamples(planet, sign, house, info.type);

    // 根据行星性质生成判断
    const verdicts = {
        'very-positive': {
            icon: 'check',
            text: '大好时机 - 放手去做！',
            color: '#4CAF50',
            advice: `${planet.name}在${house.aka}，配合${sign.name}的${sign.keywords[0]}特质，现在是非常有利的时机！

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：抓住这个机会，以${sign.style}行动。在${house.areas[0]}方面，现在是全力以赴的最佳时刻，不要犹豫！`
        },
        positive: {
            icon: 'star',
            text: '可以推进 - 把握机会',
            color: '#8BC34A',
            advice: `${planet.name}带来的${info.trait}能量在${house.aka}领域发挥作用。

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：${sign.name}提醒你要${sign.keywords[0]}。现在是行动的好时机，保持${sign.style}的节奏。关注${house.areas[0]}的发展，稳步前进会有好结果。`
        },
        active: {
            icon: 'arrow-right',
            text: '积极行动 - 敢于尝试',
            color: '#FF9800',
            advice: `${planet.name}在${house.aka}激发了强大的行动力！

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：${sign.name}建议你${sign.keywords[0]}地行动。在${house.areas[0]}方面需要主动出击，但要注意避免${planet.negative}。把握冲劲，但也要有策略。`
        },
        growth: {
            icon: 'aid',
            text: '成长方向 - 迈出舒适区',
            color: '#66BB6A',
            advice: `${planet.name}指向你的成长方向，在${house.aka}领域需要勇敢尝试。

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：${sign.name}提示你要${sign.keywords[0]}。这可能是挑战，但也是成长的机会。在${house.areas[0]}方面大胆前进吧，突破自己会有惊喜！`
        },
        caution: {
            icon: 'alert',
            text: '需要谨慎 - 做好准备',
            color: '#FFC107',
            advice: `${planet.name}在${house.aka}提示你需要承担责任和面对考验。

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：${sign.name}要求你${sign.keywords[0]}。在${house.areas[0]}方面，建议先做好充分准备，不要急于求成。耐心是关键，磨刀不误砍柴工。`
        },
        change: {
            icon: 'refresh',
            text: '变革来临 - 拥抱变化',
            color: '#00BCD4',
            advice: `${planet.name}在${house.aka}预示着变化即将到来！

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：${sign.name}建议你以${sign.keywords[0]}的方式适应变化。在${house.areas[0]}方面，保持开放心态，拥抱新的可能性。变化虽然带来不确定性，但往往也带来新机遇。`
        },
        transform: {
            icon: 'heart',
            text: '深层转化 - 放手重生',
            color: '#9C27B0',
            advice: `${planet.name}在${house.aka}带来深层转化的能量。

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：${sign.name}提示你要${sign.keywords[0]}。在${house.areas[0]}方面，可能需要放下旧的，迎接新的开始。这个过程虽然深刻，但会带来新生。相信自己有能力蜕变。`
        },
        release: {
            icon: 'moon',
            text: '放下过去 - 轻装前行',
            color: '#795548',
            advice: `${planet.name}提示你需要释放旧的能量，特别是在${house.aka}领域。

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：${sign.name}建议你${sign.keywords[0]}。在${house.areas[0]}方面，是时候放下过去的包袱了。只有放下旧的，才能迎接新的。轻装前行，前路会更轻松。`
        },
        neutral: {
            icon: 'scales',
            text: '保持平衡 - 顺其自然',
            color: '#607D8B',
            advice: `${planet.name}在${house.aka}带来了需要细细体会的能量。

🎯 **关于你的问题**：${planet.question}

**具体举例**：
${examples}

💡 **行动建议**：${sign.name}提醒你要${sign.keywords[0]}。在${house.areas[0]}方面，保持平常心，顺势而为。时机成熟时，一切自然会水到渠成。`
        }
    };

    return verdicts[info.type] || verdicts['neutral'];
}

/**
 * 生成具体举例（根据行星+星座+宫位组合）
 */
function generateSpecificExamples(planet, sign, house, type) {
    const planetKey = Object.keys(STARDICE_PLANETS).find(k => STARDICE_PLANETS[k].name === planet.name);
    const signKey = Object.keys(STARDICE_SIGNS).find(k => STARDICE_SIGNS[k].name === sign.name);
    const houseNum = house.name?.replace('第', '').replace('宫', '');

    // 组合关键词生成场景举例
    const examples = [];

    // 根据宫位生成领域相关举例
    const houseExamples = {
        1: {
            title: '个人与形象',
            scenarios: [
                `如果你在考虑改变形象（发型、穿搭等），${sign.name}风格会适合你`,
                `个人项目或计划可以${sign.style}推进`,
                `给别人的印象是${sign.keywords[0]}的，可以善用这个特质`
            ]
        },
        2: {
            title: '金钱与价值',
            scenarios: [
                `财务决策方面，${sign.keywords[0]}的方式会更有效`,
                `如果涉及收入，${planet.keywords[0]}会带来正面影响`,
                '购物消费时，想想这是否符合你真正的价值观'
            ]
        },
        3: {
            title: '沟通与学习',
            scenarios: [
                `与他人沟通时，${sign.style}表达会更容易被理解`,
                `如果有学习计划，${planet.keywords[0]}的能力可以帮助你`,
                `兄弟姐妹或邻居关系中，保持${sign.keywords[0]}的态度`
            ]
        },
        4: {
            title: '家庭与根基',
            scenarios: [
                `家庭事务方面，以${sign.keywords[0]}的方式处理`,
                `如果想改善居家环境，${sign.style}布置会很舒服`,
                '与家人的沟通中，多关注彼此的情感需求'
            ]
        },
        5: {
            title: '爱情与创作',
            scenarios: [
                `恋爱关系中，${planet.keywords[0]}的特质会吸引对方`,
                `创作或娱乐方面，${sign.style}表达会有好效果`,
                `如果有表白计划，${sign.keywords[0]}的方式成功率更高`
            ]
        },
        6: {
            title: '工作与健康',
            scenarios: [
                `工作方面，${sign.keywords[0]}的态度会让你更高效`,
                `健康上，注意${house.areas[0]}相关的问题`,
                `日常习惯可以${sign.style}调整，效果会更好`
            ]
        },
        7: {
            title: '伴侣与合作',
            scenarios: [
                `与伴侣/合作者的关系中，${planet.keywords[0]}很重要`,
                `沟通时保持${sign.keywords[0]}，关系会更和谐`,
                `如果是感情问题，以${sign.style}处理会化解矛盾`
            ]
        },
        8: {
            title: '共享与转化',
            scenarios: [
                `共享资源方面，要${sign.keywords[0]}地协商`,
                '如果有债务或投资，需要深入了解再决定',
                '深层的改变正在发生，信任这个过程'
            ]
        },
        9: {
            title: '学习与远方',
            scenarios: [
                `如果有学习或进修计划，${sign.keywords[0]}地探索`,
                `旅行或远方相关的事务，${planet.keywords[0]}会有帮助`,
                `对未来的规划，保持${sign.style}的心态`
            ]
        },
        10: {
            title: '事业与成就',
            scenarios: [
                `事业方面，${planet.keywords[0]}的能力是你的优势`,
                `展示${sign.keywords[0]}的一面会给领导留下好印象`,
                `长期目标可以${sign.style}规划`
            ]
        },
        11: {
            title: '社交与理想',
            scenarios: [
                `社交活动中，${sign.keywords[0]}的表现会吸引志同道合的朋友`,
                `团体或组织事务，以${planet.keywords[0]}的方式参与`,
                `理想和希望方面，${sign.style}去追求`
            ]
        },
        12: {
            title: '内心与灵性',
            scenarios: [
                '内心世界丰富，适合独处和反思',
                `${sign.keywords[0]}可以帮助你理解自己的潜意识`,
                `灵性成长方面，${planet.keywords[0]}是关键`
            ]
        }
    };

    const houseInfo = houseExamples[houseNum] || houseExamples['1'];

    // 选择2-3个相关场景
    const selectedScenarios = houseInfo.scenarios.slice(0, 2);

    let exampleText = `**${houseInfo.title}方面**：\n`;
    selectedScenarios.forEach(s => {
        exampleText += `• ${s}\n`;
    });

    // 根据行星类型添加额外举例
    if (type === 'very-positive' || type === 'positive') {
        exampleText += '\n**时机的把握**：\n';
        exampleText += `• 现在 ${planet.keywords[0]} 的能量很强，是行动的好时机\n`;
        exampleText += `• ${sign.name}建议你${sign.style}，效果会比平时更好`;
    } else if (type === 'caution') {
        exampleText += '\n**需要避免**：\n';
        exampleText += '• 不要急于做重大决定，给自己更多时间\n';
        exampleText += `• 避免${planet.negative}的倾向`;
    }

    return exampleText;
}

/**
 * 分享星骰结果
 */
function shareStardiceResult() {
    if (!stardiceState.currentResult) {
        showToast('没有可分享的结果', 'message--warning');
        return;
    }

    const result = stardiceState.currentResult;
    const planet = STARDICE_PLANETS[result.roll.planet];
    const sign = STARDICE_SIGNS[result.roll.sign];
    const house = result.interpretation.house;

    const shareText = `
🌟 星语星骰测算

${result.question ? `问题：${result.question}\n` : ''}命运组合：${planet.name}${sign.name}${house.name}

建议：${result.interpretation.advice}

✨ 来星语App测算你的命运
`.trim();

    // 复制到剪贴板
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
            .writeText(shareText)
            .then(() => {
                showToast('已复制到剪贴板', 'message--success');
            })
            .catch(() => {
                // 降级方案
                fallbackCopyTextToClipboard(shareText);
            });
    } else {
        fallbackCopyTextToClipboard(shareText);
    }
}

/**
 * 降级复制方案
 */
function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.top = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();

    try {
        document.execCommand('copy');
        showToast('已复制到剪贴板', 'message--success');
    } catch (err) {
        showToast('复制失败，请手动复制', 'message--error');
    }

    document.body.removeChild(textArea);
}

/**
 * 再投一次
 */
function rollStardiceAgain() {
    const questionInput = document.getElementById('stardice-question');
    const question = questionInput ? questionInput.value : '';

    try {
        showLoading('正在投掷星骰...');

        setTimeout(() => {
            const result = performStardiceReading(question);
            displayStardiceResult(result);
            hideLoading();
        }, 1500);
    } catch (error) {
        hideLoading();
        showToast(error.message, 'message--error');
    }
}

/**
 * 显示星骰结果
 */
function displayStardiceResult(result) {
    const resultContainer = document.getElementById('stardice-result');
    if (!resultContainer) return;

    const resultHTML = getStardiceResultHTML(result);
    // 使用安全方法设置HTML
    setSafeHTML(resultContainer, resultHTML);
    resultContainer.style.display = 'block';

    // 平滑滚动到结果
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * 获取历史记录
 */
function getStardiceHistory() {
    return stardiceState.history;
}

/**
 * 清空历史记录
 */
function clearStardiceHistory() {
    stardiceState.history = [];
    stardiceState.currentResult = null;
    showToast('历史记录已清空', 'message--success');
}

/**
 * 保存历史记录到本地存储
 */
function saveStardiceHistory() {
    saveSecureData('xingyu:stardiceHistory', stardiceState.history, false);
}

/**
 * 从本地存储加载历史记录
 */
function loadStardiceHistory() {
    const history = getSecureData('xingyu:stardiceHistory', false);
    if (history && Array.isArray(history)) {
        stardiceState.history = history;
    }
}

// ========== 页面初始化 ==========

/**
 * 初始化星骰页面
 */
function initStardicePage() {
    // 加载历史记录
    loadStardiceHistory();

    // 设置投掷按钮
    const rollBtn = document.getElementById('roll-stardice-btn');
    if (rollBtn) {
        rollBtn.addEventListener('click', handleRollStardice);
    }

    // 设置回车键投掷
    const questionInput = document.getElementById('stardice-question');
    if (questionInput) {
        questionInput.addEventListener('keypress', e => {
            if (e.key === 'Enter') {
                handleRollStardice();
            }
        });
    }
}

/**
 * 处理投掷星骰
 */
function handleRollStardice() {
    const questionInput = document.getElementById('stardice-question');
    const question = questionInput ? questionInput.value.trim() : '';

    if (!question) {
        // 没有问题也可以投掷
    }

    try {
        showLoading('星骰转动中...');

        setTimeout(() => {
            const result = performStardiceReading(question);
            displayStardiceResult(result);
            saveStardiceHistory();
            hideLoading();
        }, 1500);
    } catch (error) {
        hideLoading();
        showToast(error.message, 'message--error');
    }
}

// ========== 导出 ==========

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        rollStardice,
        performStardiceReading,
        getStardiceResultHTML,
        shareStardiceResult,
        rollStardiceAgain,
        getStardiceHistory,
        clearStardiceHistory,
        initStardicePage
    };
}
