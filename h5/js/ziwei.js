/**
 * 紫微斗数工具 - JavaScript逻辑
 * 依赖: iztro库 (https://github.com/SylarLong/iztro)
 */

// 全局变量存储命盘数据
let currentAstrolabe = null;

// ============================================
// 初始化
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // 设置默认日期为今天
    const today = formatDate(new Date());
    document.getElementById('birth-date').max = today;

    // 尝试从全局用户信息读取
    const userInfo = getData('xingyu:userInfo');
    if (userInfo && userInfo.birthDate) {
        document.getElementById('name').value = '用户';
        document.getElementById('gender').value = userInfo.gender || '女';
        document.getElementById('birth-date').value = userInfo.birthDate;
        document.getElementById('birth-hour').value = userInfo.birthHour || '';

        // 自动开始排盘
        if (userInfo.birthDate) {
            const formData = {
                name: '用户',
                gender: userInfo.gender || '女',
                date: userInfo.birthDate,
                hour: parseInt(userInfo.birthHour) || 0
            };

            if (validateInput(formData)) {
                showLoadingAstrolabe();
                setTimeout(() => {
                    generateAstrolabe(formData);
                }, 500);
            }
        }
    }

    // 监听表单提交
    document.getElementById('ziwei-form').addEventListener('submit', handleFormSubmit);
});

// ============================================
// 表单处理
// ============================================
function handleFormSubmit(e) {
    e.preventDefault();

    // 获取表单数据
    const formData = {
        name: document.getElementById('name').value.trim(),
        gender: document.getElementById('gender').value,
        date: document.getElementById('birth-date').value,
        hour: parseInt(document.getElementById('birth-hour').value)
    };

    // 验证数据
    if (!validateInput(formData)) {
        return;
    }

    // 保存到localStorage
    saveData('ziwei:lastInput', formData);

    // 显示加载状态
    showLoadingAstrolabe();

    // 排盘
    try {
        generateAstrolabe(formData);
    } catch (error) {
        console.error('排盘失败:', error);
        showToast('排盘失败，请检查输入信息', 'message--error');
    }
}

// ============================================
// 数据验证
// ============================================
function validateInput(data) {
    if (!data.name) {
        showToast('请输入姓名', 'message--warning');
        return false;
    }

    if (!data.date) {
        showToast('请选择出生日期', 'message--warning');
        return false;
    }

    if (!isValidDate(data.date)) {
        showToast('日期格式不正确', 'message--error');
        return false;
    }

    return true;
}

// ============================================
// 排盘逻辑
// ============================================
function generateAstrolabe(data) {
    // 调用iztro库进行排盘
    // bySolar(阳历日期, 时辰, 性别, 是否起运限, 语言)
    currentAstrolabe = astro.bySolar(
        data.date,
        data.hour,
        data.gender,
        true,
        'zh-CN'
    );

    if (!currentAstrolabe) {
        showToast('排盘失败，请稍后重试', 'message--error');
        return;
    }

    // 渲染命盘
    renderAstrolabe(currentAstrolabe, data);

    // 显示结果
    document.getElementById('result-container').style.display = 'block';
    document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// 渲染命盘
// ============================================
function renderAstrolabe(astrolabe, formData) {
    // 渲染基本信息
    renderBasicInfo(astrolabe, formData);

    // 渲染12宫位
    renderPalaces(astrolabe);

    // 渲染运势分析
    renderFortuneAnalysis(astrolabe);
}

// 渲染基本信息
function renderBasicInfo(astrolabe, formData) {
    document.getElementById('result-name').textContent = formData.name;
    document.getElementById('result-gender').textContent = formData.gender;

    // 农历生日
    const lunar = astrolabe.lunarCalendar;
    const lunarText = `${lunar.lunarYear}年 ${lunar.lunarMonth}月 ${lunar.lunarDay}日`;
    document.getElementById('result-lunar').textContent = lunarText;

    // 命宫主星
    const mingPalace = astrolabe.palaces.find(p => p.type === '命宫');
    if (mingPalace && mingPalace.majorStars.length > 0) {
        const majorStars = mingPalace.majorStars.map(s => s.name).join('、');
        document.getElementById('result-major-star').textContent = majorStars;
    }
}

// 渲染12宫位
function renderPalaces(astrolabe) {
    const container = document.getElementById('astrolabe-container');
    // 清空容器（安全操作）
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }

    astrolabe.palaces.forEach((palace, index) => {
        const card = createPalaceCard(palace, index);
        container.appendChild(card);
    });
}

// 创建宫位卡片
function createPalaceCard(palace, index) {
    const card = document.createElement('div');
    card.className = 'palace-card';
    card.onclick = () => showPalaceDetail(palace);

    // 宫位名称
    const palaceName = palace.name;

    // 主星
    let majorStarsHtml = '';
    if (palace.majorStars.length > 0) {
        majorStarsHtml = '<div class="palace-major-stars">';
        palace.majorStars.forEach(star => {
            let starClass = 'major-star';
            if (star.type === 'lucian') starClass += ' lucian';
            else if (star.type === 'advisor') starClass += ' advisor';
            else if (star.type === 'monk') starClass += ' monk';
            majorStarsHtml += `<span class="${starClass}">${star.name}</span>`;
        });
        majorStarsHtml += '</div>';
    }

    // 小星
    let minorStarsHtml = '';
    if (palace.minorStars.length > 0) {
        minorStarsHtml = '<div class="minor-stars">';
        palace.minorStars.forEach(star => {
            minorStarsHtml += `<span class="minor-star">${star.name}</span>`;
        });
        minorStarsHtml += '</div>';
    }

    // 杂耀
    let decorationHtml = '';
    if (palace.decorationStars.length > 0) {
        decorationHtml = '<div class="palace-decoration">';
        palace.decorationStars.forEach(star => {
            decorationHtml += `<span class="decoration-item">${star.name}</span>`;
        });
        decorationHtml += '</div>';
    }

    const cardHTML = `
        <div class="palace-header">
            <span class="palace-name">${palaceName}</span>
            <span class="palace-position">${palace.type}</span>
        </div>
        ${majorStarsHtml}
        ${minorStarsHtml}
        ${decorationHtml}
    `;

    // 使用安全方法设置HTML
    if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.setInnerHTML(card, cardHTML);
    } else {
        card.innerHTML = cardHTML;
    }

    return card;
}

// 渲染运势分析
function renderFortuneAnalysis(astrolabe) {
    const container = document.getElementById('fortune-analysis');
    // 清空容器（安全操作）
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }

    const fortunes = [
        {
            icon: '💼',
            label: '事业运势',
            palace: '官禄宫',
            getStars: (p) => p.majorStars.map(s => s.name).join('、')
        },
        {
            icon: '💰',
            label: '财富运势',
            palace: '财帛宫',
            getStars: (p) => p.majorStars.map(s => s.name).join('、')
        },
        {
            icon: '💖',
            label: '爱情运势',
            palace: '夫妻宫',
            getStars: (p) => p.majorStars.map(s => s.name).join('、')
        },
        {
            icon: '🏥',
            label: '健康运势',
            palace: '疾厄宫',
            getStars: (p) => p.majorStars.map(s => s.name).join('、')
        }
    ];

    fortunes.forEach(fortune => {
        const palace = astrolabe.palaces.find(p => p.type === fortune.palace);
        if (palace) {
            const item = createFortuneItem(fortune, palace);
            container.appendChild(item);
        }
    });
}

// 创建运势项
function createFortuneItem(fortune, palace) {
    const div = document.createElement('div');
    div.className = 'fortune-item';

    // 计算星级（简化版）
    const stars = calculateFortuneStars(palace);

    // 解读
    const desc = getPalaceInterpretation(palace);

    const divHTML = `
        <div class="fortune-icon">${fortune.icon}</div>
        <div class="fortune-content">
            <div class="fortune-label">${fortune.label}</div>
            <div class="fortune-stars">${stars}</div>
            <div class="fortune-desc">${desc}</div>
        </div>
    `;

    // 使用安全方法设置HTML
    if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.setInnerHTML(div, divHTML);
    } else {
        div.innerHTML = divHTML;
    }

    return div;
}

// ============================================
// 运势计算
// ============================================
function calculateFortuneStars(palace) {
    let score = 3;

    // 根据主星类型评分
    palace.majorStars.forEach(star => {
        if (star.type === 'lucian') score += 1;
        else if (star.type === 'advisor') score += 0.5;
        else if (star.type === 'monk') score += 0.5;
    });

    // 吉星加分
    palace.minorStars.forEach(star => {
        if (['左辅', '右弼', '天魁', '天钺', '文昌', '文曲'].includes(star.name)) {
            score += 0.5;
        }
    });

    // 限制在1-5星
    score = Math.max(1, Math.min(5, Math.round(score)));

    return '★'.repeat(score) + '☆'.repeat(5 - score);
}

// 获取宫位解读（增强版）
function getPalaceInterpretation(palace) {
    const majorStars = palace.majorStars.map(s => s.name);
    const minorStars = palace.minorStars.map(s => s.name);
    const interpretations = [];

    // 根据主星给出解读
    majorStars.forEach(starName => {
        const interpretation = getStarInterpretation(starName, palace.type);
        if (interpretation) {
            interpretations.push(interpretation);
        }
    });

    // 添加辅星的影响分析
    let minorStarsInfluence = '';
    if (minorStars.length > 0) {
        // 吉星
        const luckyStars = minorStars.filter(s =>
            ['左辅', '右弼', '天魁', '天钺', '文昌', '文曲'].includes(s)
        );
        // 煞星
        const badStars = minorStars.filter(s =>
            ['擎羊', '陀罗', '火星', '铃星', '地空', '地劫'].includes(s)
        );

        if (luckyStars.length > 0 && badStars.length === 0) {
            minorStarsInfluence = '得${luckyStars.join('、')}助力，运势增强。'.replace('${luckyStars.join('、')}', luckyStars.join('、'));
        } else if (badStars.length > 0 && luckyStars.length === 0) {
            minorStarsInfluence = `需注意${badStars.join('、')}的影响，谨慎行事。`;
        } else if (luckyStars.length > 0 && badStars.length > 0) {
            minorStarsInfluence = `吉凶参半，有${luckyStars.join('、')}相助，但也受${badStars.join('、')}影响。`;
        }
    }

    // 组合解读
    let result = interpretations.join('；') || '此宫位平顺。';
    if (minorStarsInfluence) {
        result += ' ' + minorStarsInfluence;
    }

    return result;
}

// 获取星曜解读（增强版）
function getStarInterpretation(starName, palaceType) {
    // 使用扩展的星性数据库
    if (typeof ZIWEI_MAJOR_STARS !== 'undefined' && ZIWEI_MAJOR_STARS[starName]) {
        const starData = ZIWEI_MAJOR_STARS[starName];

        // 如果该星有特定宫位的解读，使用它；否则使用通用解读
        if (starData.宫位解读 && starData.宫位解读[palaceType]) {
            return starData.宫位解读[palaceType];
        }

        // 组合该星的优点和事业建议
        const strengths = starData.优点.slice(0, 2).join('、');
        return `${strengths}，${starData.事业[0]}`;
    }

    // 降级到旧的简化解读
    const interpretations = {
        '紫微': '主星坐守，有领导才能，适合主导发展',
        '天机': '智慧机敏，善于策划，宜用心智发展',
        '太阳': '积极进取，能量充沛，适合展现实力',
        '武曲': '刚毅果断，执行力强，财运亨通',
        '天同': '温和福气，人缘极佳，顺遂安稳',
        '廉贞': '积极主动，敢冲敢闯，需注意冲动',
        '天府': '稳重保守，善于理财，财运稳定',
        '太阴': '细腻敏感，情感丰富，适合文艺发展',
        '贪狼': '欲望强烈，交际广泛，机遇颇多',
        '巨门': '口才出众，善于分析，宜从事咨询',
        '天相': '辅佐之星，善于协调，适合管理',
        '天梁': '稳重老成，有长辈缘，适合教育',
        '七杀': '魄力十足，敢冒险，创业之星',
        '破军': '破坏开创，不守成规，适合创新'
    };

    return interpretations[starName] || '';
}

// ============================================
// 显示宫位详情
// ============================================
function showPalaceDetail(palace) {
    const detail = `
宫位：${palace.name} (${palace.type})

主星：${palace.majorStars.map(s => s.name).join('、') || '无'}

小星：${palace.minorStars.map(s => s.name).join('、') || '无'}

解读：${getPalaceInterpretation(palace)}
    `;

    alert(detail.trim());
}

// ============================================
// 加载状态
// ============================================
function showLoadingAstrolabe() {
    const container = document.getElementById('result-container');
    container.style.display = 'block';
    const loadingHTML = `
        <div class="loading-astrolabe">
            <div class="loading-spinner"></div>
            <p style="margin-top: 1rem;">正在排盘中...</p>
        </div>
    `;
    // 使用安全方法设置HTML
    if (window.Xingyu && window.Xingyu.SecurityUtil) {
        window.Xingyu.SecurityUtil.setInnerHTML(container, loadingHTML);
    } else {
        container.innerHTML = loadingHTML;
    }
}

// ============================================
// 功能函数
// ============================================

// 分享结果
function shareResult() {
    if (!currentAstrolabe) {
        showToast('请先进行排盘', 'message--warning');
        return;
    }

    const url = window.location.href.split('?')[0];
    copyLink(url);
    showToast('链接已复制，可分享给朋友', 'message--success');
}

// 保存结果
function saveResult() {
    if (!currentAstrolabe) {
        showToast('请先进行排盘', 'message--warning');
        return;
    }

    const data = {
        astrolabe: currentAstrolabe,
        createdAt: new Date().toISOString()
    };

    saveData('ziwei:lastResult', data);
    showToast('命盘已保存', 'message--success');
}

// 重置工具
function resetTool() {
    document.getElementById('result-container').style.display = 'none';
    document.getElementById('ziwei-form').reset();
    currentAstrolabe = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 加载上次输入
function loadLastInput() {
    const lastInput = getData('ziwei:lastInput');
    if (lastInput) {
        document.getElementById('name').value = lastInput.name || '';
        document.getElementById('gender').value = lastInput.gender || '女';
        document.getElementById('birth-date').value = lastInput.date || '';
        document.getElementById('birth-hour').value = lastInput.hour || 0;
    }
}

// ============================================
// 导出
// ============================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateAstrolabe,
        renderAstrolabe,
        calculateFortuneStars,
        getPalaceInterpretation
    };
}
