/**
 * 星语App - 星盘功能模块
 * 处理用户交互和星盘生成
 * 版本: 1.0.0
 */

// 当前选中的星盘类型
let currentChartType = 'natal';
let currentNatalChart = null;

// 城市坐标数据
const CITY_COORDINATES = {
    beijing: { latitude: 39.9, longitude: 116.4, name: '北京' },
    shanghai: { latitude: 31.2, longitude: 121.5, name: '上海' },
    guangzhou: { latitude: 23.1, longitude: 113.3, name: '广州' },
    shenzhen: { latitude: 22.5, longitude: 114.1, name: '深圳' },
    hangzhou: { latitude: 30.3, longitude: 120.2, name: '杭州' },
    chengdu: { latitude: 30.7, longitude: 104.1, name: '成都' },
    wuhan: { latitude: 30.6, longitude: 114.3, name: '武汉' },
    xian: { latitude: 34.3, longitude: 108.9, name: '西安' },
    nanjing: { latitude: 32.1, longitude: 118.8, name: '南京' }
};

/**
 * 切换星盘类型
 */
function switchChartType(type) {
    currentChartType = type;

    // 更新按钮状态
    document.querySelectorAll('.chart-type-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        }
    });

    // 隐藏结果
    const resultDiv = document.getElementById('chart-result');
    if (resultDiv) {
        resultDiv.style.display = 'none';
    }
}

/**
 * 生成本命盘（UI调用函数）
 */
function generateNatalChartUI() {
    const birthDate = document.getElementById('birth-date').value;
    const birthTime = document.getElementById('birth-time').value;
    const gender = document.getElementById('gender').value;
    const cityKey = document.getElementById('birth-city').value;

    // 验证输入
    if (!birthDate) {
        showToast('请选择出生日期', 'warning');
        return;
    }

    const city = CITY_COORDINATES[cityKey];
    if (!city) {
        showToast('请选择有效的出生城市', 'error');
        return;
    }

    // 解析日期和时间
    const [year, month, day] = birthDate.split('-').map(Number);
    const [hour, minute] = birthTime.split(':').map(Number);

    const birthData = {
        year,
        month,
        day,
        hour,
        minute,
        gender,
        latitude: city.latitude,
        longitude: city.longitude,
        city: city.name
    };

    try {
        showLoading('正在生成星盘...');

        setTimeout(() => {
            try {
                // 生成本命盘（调用calc.js中的函数）

                if (!window.generateNatalChart) {
                    console.error('window.generateNatalChart 未定义！');
                    throw new Error('星盘计算函数未找到，请检查 astro-chart-calc.js 是否正确加载');
                }

                const chart = window.generateNatalChart(birthData);

                if (!chart) {
                    throw new Error('星盘计算返回 null');
                }
                currentNatalChart = chart;

                // 显示结果
                displayNatalChart(chart);

                // 保存到历史
                saveChartToHistory(chart, 'natal');

                // 保存到统一历史记录
                try {
                    if (window.Xingyu && window.Xingyu.History) {
                        const sunSign = ASTRO_SIGNS[chart.planets.sun.sign];
                        const moonSign = ASTRO_SIGNS[chart.planets.moon.sign];
                        const ascSign = ASTRO_SIGNS[chart.ascendant.sign];
                        window.Xingyu.History.saveHistory(
                            'ASTRO',
                            {
                                birthData: chart.birthData,
                                sun: chart.planets.sun,
                                moon: chart.planets.moon,
                                ascendant: chart.ascendant
                            },
                            `星盘 | ${sunSign.name}太阳 ${moonSign.name}月亮 ${ascSign.name}上升`
                        );
                    }
                } catch (e) {
                    // 忽略非关键异常，不影响主流程
                }

                hideLoading();
            } catch (innerError) {
                console.error('星盘生成内部错误：', innerError);
                hideLoading();
                showToast('星盘生成失败：' + innerError.message, 'error');
            }
        }, 1500);
    } catch (error) {
        console.error('星盘生成外部错误：', error);
        hideLoading();
        showToast('星盘生成失败：' + error.message, 'error');
    }
}

/**
 * 生成行运盘（UI调用函数）
 */
function generateTransitUI() {
    if (!currentNatalChart) {
        showToast('请先生成本命盘', 'warning');
        return;
    }

    try {
        showLoading('正在计算行运...');

        setTimeout(() => {
            try {
                const today = new Date();

                if (!window.generateTransitChart) {
                    throw new Error('行运计算函数未找到');
                }

                const transitChart = window.generateTransitChart(
                    currentNatalChart,
                    today.getFullYear(),
                    today.getMonth() + 1,
                    today.getDate()
                );

                if (!transitChart) {
                    throw new Error('行运计算返回 null');
                }

                displayTransitChart(transitChart);
                hideLoading();
            } catch (innerError) {
                console.error('行运计算内部错误：', innerError);
                hideLoading();
                showToast('行运计算失败：' + innerError.message, 'error');
            }
        }, 1500);
    } catch (error) {
        console.error('行运计算外部错误：', error);
        hideLoading();
        showToast('行运计算失败：' + error.message, 'error');
    }
}

/**
 * 显示本命盘结果
 */
function displayNatalChart(chart) {
    const resultDiv = document.getElementById('chart-result');
    if (!resultDiv) {
        console.error('找不到 chart-result 元素');
        return;
    }

    // 使用 window 引用确保可以访问
    const ASTRO_SIGNS = window.ASTRO_SIGNS;
    const ASTRO_PLANETS = window.ASTRO_PLANETS;
    const ASTRO_ASPECTS = window.ASTRO_ASPECTS;
    const ASTRO_HOUSES = window.ASTRO_HOUSES;

    if (!ASTRO_SIGNS || !ASTRO_PLANETS || !ASTRO_HOUSES) {
        console.error('ASTRO_SIGNS, ASTRO_PLANETS 或 ASTRO_HOUSES 未定义');
        setSafeHTML(resultDiv, '<div class="error">数据加载错误，请刷新页面重试</div>');
        resultDiv.style.display = 'block';
        return;
    }

    const sunSign = ASTRO_SIGNS[chart.planets.sun.sign];
    const moonSign = ASTRO_SIGNS[chart.planets.moon.sign];
    const ascSign = ASTRO_SIGNS[chart.ascendant.sign];

    // 获取宫位图标
    const sunHouseIcon = ASTRO_HOUSES[chart.planets.sun.house]?.icon || '🏠';
    const moonHouseIcon = ASTRO_HOUSES[chart.planets.moon.house]?.icon || '🏠';

    // 构建三巨头HTML
    const bigThreeHTML = `
        <div class="big-three-container">
            <div class="big-three-card">
                <div class="big-three-icon">☉</div>
                <div class="big-three-message--info">
                    <div class="big-three-label">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : ''} 太阳星座</div>
                    <div class="big-three-value">${sunSign.symbol} ${sunSign.name}</div>
                    <div class="big-three-house">${sunHouseIcon} ${ASTRO_HOUSES[chart.planets.sun.house]?.aka || chart.planets.sun.house + '宫'}</div>
                </div>
            </div>
            <div class="big-three-card">
                <div class="big-three-icon">☽</div>
                <div class="big-three-message--info">
                    <div class="big-three-label">🌙 月亮星座</div>
                    <div class="big-three-value">${moonSign.symbol} ${moonSign.name}</div>
                    <div class="big-three-house">${moonHouseIcon} ${ASTRO_HOUSES[chart.planets.moon.house]?.aka || chart.planets.moon.house + '宫'}</div>
                </div>
            </div>
            <div class="big-three-card">
                <div class="big-three-icon">⬆️</div>
                <div class="big-three-message--info">
                    <div class="big-three-label">⬆️ 上升星座</div>
                    <div class="big-three-value">${ascSign.symbol} ${ascSign.name}</div>
                    <div class="big-three-house">👑 命宫主</div>
                </div>
            </div>
        </div>
    `;

    // 构建行星位置HTML
    const planetsHTML = Object.entries(chart.planets)
        .map(([key, planet]) => {
            const pData = ASTRO_PLANETS[key] || ASTRO_PLANETS[key.replace('sun', 'sun').replace('moon', 'moon')];
            const sData = ASTRO_SIGNS[planet.sign];
            const hData = ASTRO_HOUSES[planet.house];
            const houseIcon = hData?.icon || '🏠';
            const houseName = hData?.aka || `${planet.house}宫`;
            return `
            <div class="planet-item">
                <span class="planet-symbol">${pData ? pData.symbol : '?'}</span>
                <span class="planet-name">${pData ? pData.name : key}</span>
                <span class="planet-sign">${sData.symbol} ${sData.name}</span>
                <span class="planet-house">${houseIcon} ${houseName}</span>
            </div>
        `;
        })
        .join('');

    // 构建相位HTML（取前5个主要相位）
    const aspectsHTML = chart.aspects
        .slice(0, 5)
        .map(aspect => {
            const p1 = ASTRO_PLANETS[aspect.planet1] || ASTRO_PLANETS['sun'];
            const p2 = ASTRO_PLANETS[aspect.planet2] || ASTRO_PLANETS['moon'];
            const aspectMeaning = aspect.meaning || ASTRO_ASPECTS[aspect.type]?.meaning || '';
            return `
            <div class="aspect-item">
                <span class="aspect-planet">${p1.symbol} ${p1.name}</span>
                <span class="aspect-type">${aspect.name}</span>
                <span class="aspect-planet">${p2.symbol} ${p2.name}</span>
                ${aspectMeaning ? `<span class="aspect-meaning">${aspectMeaning}</span>` : ''}
            </div>
        `;
        })
        .join('');

    setSafeHTML(
        resultDiv,
        `
        <h2 class="result-title">✨ 你的星盘解读</h2>
        <p class="result-subtitle">
            📅 ${chart.birthData.year}年${chart.birthData.month}月${chart.birthData.day}日
            ${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('pin') : ''} ${chart.birthData.city}
            ⏰ ${chart.birthData.hour}:${String(chart.birthData.minute).padStart(2, '0')}
        </p>

        ${bigThreeHTML}

        <!-- 整体星盘评语 -->
        <div class="chart-summary" style="background: linear-gradient(135deg, var(--bg-tertiary) 0%, var(--glass-bg) 100%); border: 1px solid var(--glass-border); border-radius: 12px; padding: 1.5rem; margin: 1.5rem 0;">
            <h3 style="color: var(--primary-color); margin-bottom: 1rem;">🔮 整体命盘解读</h3>
            <div class="summary-content" style="color: var(--text-primary); line-height: 1.8;">
                ${generateChartSummary(chart, sunSign, moonSign, ascSign)}
            </div>
        </div>

        <div class="chart-section">
            <h3>🪐 十大行星位置</h3>
            <div class="planets-list">
                ${planetsHTML}
            </div>
        </div>

        <div class="chart-section">
            <h3>🔗 主要相位解析</h3>
            <div class="aspects-list">
                ${aspectsHTML}
            </div>
        </div>

        <div class="chart-actions">
            <button onclick="switchChartType('transit'); generateTransitUI()" class="btn button--primary">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('refresh') : ''} 查看行运盘</button>
            <button onclick="shareChartResult()" class="btn button--secondary">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('share') : ''} 分享结果</button>
        </div>
    `
    );

    resultDiv.style.display = 'block';
    resultDiv.scrollIntoView({ behavior: 'smooth' });
}

/**
 * 显示行运盘结果
 */
function displayTransitChart(chart) {
    const resultDiv = document.getElementById('chart-result');
    if (!resultDiv) {
        console.error('找不到 chart-result 元素');
        return;
    }

    // 使用 window 引用
    const ASTRO_PLANETS = window.ASTRO_PLANETS;

    if (!ASTRO_PLANETS) {
        console.error('ASTRO_PLANETS 未定义');
        setSafeHTML(resultDiv, '<div class="message--error">数据加载错误，请刷新页面重试</div>');
        resultDiv.style.display = 'block';
        return;
    }

    // 构建行运相位HTML
    const transitAspectsHTML = chart.transitAspects
        .slice(0, 8)
        .map(aspect => {
            const tp = ASTRO_PLANETS[aspect.transitPlanet];
            const np = ASTRO_PLANETS[aspect.natalPlanet];
            const aspectMeaning = aspect.meaning || ASTRO_ASPECTS[aspect.type]?.meaning || '能量互动';
            return `
            <div class="transit-aspect-item">
                <span class="transit-planet">🌐 ${tp.symbol} ${tp.name}</span>
                <span class="transit-aspect">${aspect.name}</span>
                <span class="natal-planet">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : ''} 本命 ${np.symbol}${np.name}</span>
                <span class="aspect-meaning">💫 ${aspectMeaning}</span>
            </div>
        `;
        })
        .join('');

    setSafeHTML(
        resultDiv,
        `
        <h2 class="result-title">🌠 当前行运解读</h2>
        <p class="result-subtitle">
            📅 ${chart.date.year}年${chart.date.month}月${chart.date.day}日
            🔮 宇宙能量对你本命盘的影响
        </p>

        <div class="chart-section">
            <h3>✨ 行运相位互动</h3>
            <div class="transit-aspects-list">
                ${transitAspectsHTML || '<p style="padding: 2rem; text-align: center; color: var(--text-muted);">✨ 当前时期行运平缓，暂无重要相位影响</p>'}
            </div>
        </div>

        <div class="chart-actions">
            <button onclick="switchChartType('natal'); if(currentNatalChart) displayNatalChart(currentNatalChart)" class="btn button--secondary">← 返回本命盘</button>
            <button onclick="shareChartResult()" class="btn button--secondary">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('share') : ''} 分享结果</button>
        </div>
    `
    );

    resultDiv.style.display = 'block';
    resultDiv.scrollIntoView({ behavior: 'smooth' });
}

/**
 * 生成整体星盘评语
 */
function generateChartSummary(chart, sunSign, moonSign, ascSign) {
    const ASTRO_PLANETS = window.ASTRO_PLANETS;
    const ASTRO_HOUSES = window.ASTRO_HOUSES;

    // 收集关键信息
    const sunHouse = ASTRO_HOUSES[chart.planets.sun.house];
    const moonHouse = ASTRO_HOUSES[chart.planets.moon.house];

    // 根据太阳、月亮、上升组合生成评语
    let summary = '';

    // 1. 核心性格分析
    summary +=
        '<p style="margin-bottom: 1rem;"><strong>' +
        (window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('target') : '') +
        ' 核心性格：</strong>';
    summary += `你的太阳${sunSign.symbol}${sunSign.name}赋予你${sunSign.trait || '独特的个性'}，`;
    summary += `月亮${moonSign.symbol}${moonSign.name}让你内在${moonSign.trait || '情感丰富'}，`;
    summary += `上升${ascSign.symbol}${ascSign.name}则塑造了你给他人的第一印象——${ascSign.trait || '独特魅力'}。</p>`;

    // 2. 人生重点领域
    summary += '<p style="margin-bottom: 1rem;"><strong>🌟 人生重点：</strong>';
    if (sunHouse) {
        summary += `太阳落在${sunHouse.aka}，说明你的人生重心在"${sunHouse.areas ? sunHouse.areas[0] : '自我发展'}"领域。`;
    }
    if (moonHouse) {
        summary += `月亮在${moonHouse.aka}，情感安全感来源于"${moonHouse.areas ? moonHouse.areas[0] : '内心需求'}"。`;
    }
    summary += '</p>';

    // 3. 能量模式分析
    const elementCount = { 火: 0, 土: 0, 风: 0, 水: 0 };
    Object.values(chart.planets).forEach(p => {
        if (p && p.sign && window.ASTRO_SIGNS && window.ASTRO_SIGNS[p.sign]) {
            const el = window.ASTRO_SIGNS[p.sign].element;
            if (el) elementCount[el]++;
        }
    });

    const dominantElements = Object.entries(elementCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .filter(e => e[1] > 0);

    summary +=
        '<p style="margin-bottom: 1rem;"><strong>' +
        (window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('scales') : '') +
        ' 能量模式：</strong>';
    if (dominantElements.length > 0) {
        const elementTraits = {
            火: '热情、行动力强、直觉敏锐',
            土: '务实、稳重、有耐心',
            风: '理性、善于沟通、思维活跃',
            水: '感性、直觉强、情感丰富'
        };
        summary += `你的星盘以${dominantElements.map(e => e[0]).join('、')}元素为主，`;
        summary += `表现为${dominantElements.map(e => elementTraits[e[0]]).join('与')}。`;
    }
    summary += '</p>';

    // 4. 综合建议
    summary +=
        '<p><strong>' +
        (window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('info') : '') +
        ' 成长建议：</strong>';
    summary += `发挥${sunSign.name}的${sunSign.strength || '优势'}，`;
    summary += `平衡${moonSign.name}的情感需求，`;
    summary += `用${ascSign.name}的方式与世界互动，你将在人生道路上越走越顺！</p>`;

    return summary;
}

/**
 * 分享星盘结果
 */
function shareChartResult() {
    if (!currentNatalChart) {
        showToast('请先生成星盘', 'warning');
        return;
    }

    const chart = currentNatalChart;
    // 使用 window 引用
    const ASTRO_SIGNS = window.ASTRO_SIGNS;

    const sunSign = ASTRO_SIGNS[chart.planets.sun.sign];
    const moonSign = ASTRO_SIGNS[chart.planets.moon.sign];
    const ascSign = ASTRO_SIGNS[chart.ascendant.sign];

    const shareText = `
🌟 星语App - 我的星盘

☉ 太阳：${sunSign.symbol} ${sunSign.name}
☽ 月亮：${moonSign.symbol} ${moonSign.name}
⬆️ 上升：${ascSign.symbol} ${ascSign.name}

🎂 出生：${chart.birthData.year}年${chart.birthData.month}月${chart.birthData.day}日 ${chart.birthData.city}

来星语App测算你的专属星盘
`.trim();

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
            .writeText(shareText)
            .then(() => {
                showToast('已复制到剪贴板', 'message--success');
            })
            .catch(() => {
                fallbackCopyTextToClipboard(shareText);
            });
    } else {
        fallbackCopyTextToClipboard(shareText);
    }
}

/**
 * 保存星盘到历史记录
 */
function saveChartToHistory(chart, type) {
    const history = JSON.parse(localStorage.getItem('xingyu:astroHistory') || '[]');
    history.unshift({
        type,
        chart,
        timestamp: new Date().toISOString()
    });

    // 只保留最近20次
    if (history.length > 20) {
        history.pop();
    }

    localStorage.setItem('xingyu:astroHistory', JSON.stringify(history));
}

/**
 * 降级复制到剪贴板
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
        showToast('已复制到剪贴板', 'success');
    } catch (err) {
        showToast('复制失败，请手动复制', 'error');
    }

    document.body.removeChild(textArea);
}

/**
 * 页面初始化
 */
document.addEventListener('DOMContentLoaded', function () {
    // 设置默认出生日期
    const birthDateInput = document.getElementById('birth-date');
    if (birthDateInput) {
        // 默认设置为1990年1月1日
        birthDateInput.value = '1990-01-01';
    }

    // 从localStorage恢复用户信息
    try {
        const userInfo = getData('userInfo');
        if (userInfo && userInfo.birthDate) {
            birthDateInput.value = userInfo.birthDate;
        }
    } catch (e) {
        // 忽略非关键异常，不影响主流程
    }
});

// 导出函数到 window 对象
if (typeof window !== 'undefined') {
    window.switchChartType = switchChartType;
    window.generateNatalChartUI = generateNatalChartUI;
    window.generateTransitUI = generateTransitUI;
    window.displayNatalChart = displayNatalChart;
    window.displayTransitChart = displayTransitChart;
    window.shareChartResult = shareChartResult;
    window.saveChartToHistory = saveChartToHistory;
}
