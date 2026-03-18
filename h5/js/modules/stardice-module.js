/**
 * 星语App - 星骰占卜模块
 * 完整的星骰投掷和解读功能
 * 版本: 1.0.0
 * 更新: 2026-03-17
 */

// 星骰状态
let stardiceState = {
    isRolling: false,
    history: [],
    currentResult: null
};

// ========== 工具函数 ==========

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
 * 执行星骰占卜
 * @param {string} question - 占卜问题（可选）
 * @returns {object} 占卜结果
 */
function performStardiceReading(question = '') {
    if (stardiceState.isRolling) {
        throw new Error('正在投掷中，请稍候...');
    }

    stardiceState.isRolling = true;

    // 投掷骰子
    const rollResult = rollStardice();

    // 生成解读
    const interpretation = generateStardiceInterpretation(
        rollResult.planet,
        rollResult.sign,
        rollResult.house
    );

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

    return result;
}

/**
 * 获取星骰结果HTML
 * @param {object} result - 星骰结果对象
 * @returns {string} HTML字符串
 */
function getStardiceResultHTML(result) {
    if (!result) return '';

    const { roll, interpretation, question } = result;
    const planet = STARDICE_PLANETS[roll.planet];
    const sign = STARDICE_SIGNS[roll.sign];
    const house = interpretation.house;

    return `
        <div class="stardice-result">
            ${question ? `<div class="stardice-question"><strong>📝 你问：</strong>${escapeHTML(question)}</div>` : ''}

            <div class="stardice-dice">
                <div class="dice-item">
                    <div class="dice-face dice-planet">${planet.symbol}</div>
                    <div class="dice-label">${planet.name}</div>
                </div>
                <div class="dice-plus">+</div>
                <div class="dice-item">
                    <div class="dice-face dice-sign">${sign.symbol}</div>
                    <div class="dice-label">${sign.name}</div>
                </div>
                <div class="dice-plus">+</div>
                <div class="dice-item">
                    <div class="dice-face dice-house">${house.icon || '🏠'}</div>
                    <div class="dice-label">${house.aka}</div>
                </div>
            </div>

            <div class="stardice-combination">
                <h3>🎲 命运组合</h3>
                <div class="combination-text">${planet.symbol} ${planet.name} × ${sign.symbol} ${sign.name} × ${house.icon || '🏠'} ${house.aka}</div>
            </div>

            <div class="stardice-score">
                <div class="score-circle">
                    <div class="score-value">${interpretation.score}</div>
                    <div class="score-label">运势指数</div>
                </div>
            </div>

            <div class="stardice-interpretation">
                <h3>📖 详细解读</h3>
                <div class="interpretation-content">
                    ${interpretation.detailed}
                </div>
            </div>

            <div class="stardice-advice">
                <h3>💡 建议</h3>
                <p>${interpretation.advice}</p>
            </div>

            <div class="stardice-keywords">
                <h3>🔑 关键词</h3>
                <div class="keywords-list">
                    ${interpretation.keywords.map(kw => `<span class="keyword-tag">${kw}</span>`).join('')}
                </div>
            </div>

            <div class="stardice-actions">
                <button onclick="shareStardiceResult()" class="btn button--primary">📤 分享结果</button>
                <button onclick="rollStardiceAgain()" class="btn button--secondary">🔄 再投一次</button>
            </div>
        </div>
    `;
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
🌟 星语星骰占卜

${result.question ? `问题：${result.question}\n` : ''}命运组合：${planet.name}${sign.name}${house.name}

建议：${result.interpretation.advice}

✨ 来星语App测算你的命运
`.trim();

    // 复制到剪贴板
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareText).then(() => {
            showToast('已复制到剪贴板', 'message--success');
        }).catch(() => {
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
    if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.setInnerHTML(resultContainer, resultHTML);
    } else {
        resultContainer.innerHTML = resultHTML;
    }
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
        questionInput.addEventListener('keypress', (e) => {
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
