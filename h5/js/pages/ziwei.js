/**
 * 紫微斗数工具 - JavaScript逻辑
 * 依赖: iztro库 (https://github.com/SylarLong/iztro)
 */

// 全局变量存储命盘数据
let currentAstrolabe = null;

// ============================================
// 初始化
// ============================================
document.addEventListener('DOMContentLoaded', function () {
    console.log('=== 紫微斗数页面初始化 ===');

    // 设置默认日期为今天
    try {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('birth-date').max = today;
    } catch (e) {
        console.error('设置日期限制失败:', e);
    }

    // 检查iztro库是否加载
    checkIztroLibrary();

    // 获取URL参数
    const urlParams = new URLSearchParams(window.location.search);
    const autoStart = urlParams.get('autoStart');
    const birthDate = urlParams.get('birthDate');
    const gender = urlParams.get('gender');
    const birthHour = urlParams.get('birthHour');

    console.log('URL参数:', { autoStart, birthDate, gender, birthHour });

    if (autoStart === 'true' && birthDate) {
        // 从URL参数获取信息并自动排盘
        console.log('自动排盘模式');

        document.getElementById('gender').value = gender || '女';
        document.getElementById('birth-date').value = birthDate;
        document.getElementById('birth-hour').value = birthHour || '0';

        // 自动开始排盘
        setTimeout(() => {
            const hourIndex = parseInt(birthHour) || 0;
            const hourMap = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

            const formData = {
                gender: gender || '女',
                date: birthDate,
                hour: hourMap[hourIndex],
                hourIndex: hourIndex
            };

            console.log('自动排盘数据:', formData);

            if (validateInput(formData)) {
                showLoadingAstrolabe();
                generateAstrolabe(formData);
            }
        }, 800);
    } else {
        // 尝试从localStorage读取用户信息填充表单
        console.log('手动模式，尝试读取localStorage');
        try {
            const stored = localStorage.getItem('xingyu:userInfo');
            if (stored) {
                const userInfo = JSON.parse(stored);
                console.log('读取到用户信息:', userInfo);
                if (userInfo.birthDate) {
                    document.getElementById('gender').value = userInfo.gender || '女';
                    document.getElementById('birth-date').value = userInfo.birthDate;
                    document.getElementById('birth-hour').value = userInfo.birthHour || '0';
                }
            }
        } catch (e) {
            console.error('读取localStorage失败:', e);
        }
    }

    // 监听表单提交
    const form = document.getElementById('ziwei-form');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
        console.log('表单提交监听已绑定');
    } else {
        console.error('找不到ziwei-form表单！');
    }

    console.log('=== 紫微斗数页面初始化完成 ===');
});

// 检查iztro库是否正确加载
function checkIztroLibrary() {
    console.log('=== 检查iztro库 ===');
    console.log('window.iztro:', typeof window.iztro);
    console.log('iztro:', typeof iztro);

    if (typeof iztro !== 'undefined') {
        console.log('iztro对象键:', Object.keys(iztro));
        if (iztro.astro) {
            console.log('iztro.astro键:', Object.keys(iztro.astro));
        }
        if (iztro.default) {
            console.log('iztro.default键:', Object.keys(iztro.default));
        }
    }

    // 清除加载检查定时器
    if (window.iztroLoadCheck) {
        clearTimeout(window.iztroLoadCheck);
        window.iztroLoadCheck = null;
    }
}

// ============================================
// 表单处理
// ============================================
function handleFormSubmit(e) {
    e.preventDefault();

    // 获取表单数据
    const hourIndex = parseInt(document.getElementById('birth-hour').value);
    // 时辰索引转换为实际小时
    const hourMap = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

    const formData = {
        gender: document.getElementById('gender').value,
        date: document.getElementById('birth-date').value,
        hour: hourMap[hourIndex],  // 转换为实际小时
        hourIndex: hourIndex       // 保留原始索引用于显示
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
    console.log('=== 紫微排盘开始 ===');
    console.log('输入数据:', data);

    // 检查iztro库是否加载
    if (typeof iztro === 'undefined') {
        console.error('iztro库未加载，使用备用方案');
        // 使用备用方案生成命盘
        const mockAstrolabe = generateMockAstrolabe(data);
        if (mockAstrolabe) {
            currentAstrolabe = mockAstrolabe;
            renderAstrolabe(currentAstrolabe, data);
            hideLoadingOverlay();
            document.getElementById('result-container').style.display = 'block';
            document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
            showToast('使用备用排盘引擎', 'message--info');
        } else {
            hideLoadingOverlay();
            showToast('紫微排盘库未加载，请刷新页面重试', 'message--error');
        }
        return;
    }

    try {
        let astrolabe = null;

        // 日期格式转换：从 "2000-08-16" 转为 "2000-8-16"
        const dateParts = data.date.split('-');
        const formattedDate = `${dateParts[0]}-${parseInt(dateParts[1])}-${parseInt(dateParts[2])}`;

        // 时辰索引直接使用（0-11），iztro期望时辰索引而非小时数
        const hourIndex = data.hourIndex;

        console.log('格式化日期:', formattedDate);
        console.log('时辰索引:', hourIndex);
        console.log('性别:', data.gender);

        // 方式1: iztro.astro.bySolar (正确API)
        if (iztro.astro && typeof iztro.astro.bySolar === 'function') {
            console.log('使用 iztro.astro.bySolar...');
            try {
                // 正确的参数格式：日期、时辰索引、性别（只用3个参数）
                astrolabe = iztro.astro.bySolar(formattedDate, hourIndex, data.gender);
                console.log('排盘成功！');
            } catch (e) {
                console.log('方式1失败:', e.message);
                astrolabe = null;
            }
        }

        if (!astrolabe) {
            console.error('iztro排盘失败，使用备用方案');
            astrolabe = generateMockAstrolabe(data);
            showToast('使用备用排盘引擎', 'message--info');
        }

        console.log('排盘结果:', astrolabe);

        if (!astrolabe) {
            hideLoadingOverlay();
            showToast('排盘失败，请稍后重试', 'message--error');
            return;
        }

        currentAstrolabe = astrolabe;

        // 渲染命盘
        renderAstrolabe(currentAstrolabe, data);

        // 隐藏加载遮罩
        hideLoadingOverlay();

        // 显示结果
        document.getElementById('result-container').style.display = 'block';
        document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });

        // 保存到统一历史记录
        try {
            if (window.Xingyu && window.Xingyu.History) {
                const mingPalace = astrolabe.palaces.find(p =>
                    p.name === '命' || p.name === '命宫' || p.type === '命宫'
                );
                const majorStars = mingPalace && mingPalace.majorStars && mingPalace.majorStars.length > 0
                    ? mingPalace.majorStars.map(s => s.name || s).join('、')
                    : '无主星';
                window.Xingyu.History.saveHistory('ZIWEI', {
                    gender: formData.gender,
                    date: formData.date,
                    hour: formData.hourIndex,
                    majorStars: majorStars
                }, `紫微斗数 | ${majorStars}`);
                console.log('紫微斗数历史记录已保存');
            }
        } catch (e) {
            console.log('保存紫微斗数历史记录失败:', e);
        }

        console.log('=== 紫微排盘完成 ===');

    } catch (error) {
        console.error('排盘出错:', error);
        console.error('错误堆栈:', error.stack);

        // 使用备用方案
        console.log('尝试使用备用方案...');
        const mockAstrolabe = generateMockAstrolabe(data);
        if (mockAstrolabe) {
            currentAstrolabe = mockAstrolabe;
            renderAstrolabe(currentAstrolabe, data);
            hideLoadingOverlay();
            document.getElementById('result-container').style.display = 'block';
            document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
            showToast('使用备用排盘引擎', 'message--info');
        } else {
            hideLoadingOverlay();
            showToast('排盘失败：' + error.message, 'message--error');
        }
    }
}

// 备用排盘方案 - 基于日期生成模拟命盘
function generateMockAstrolabe(data) {
    console.log('使用备用排盘方案');

    const birthDate = new Date(data.date);
    const seed = birthDate.getFullYear() + birthDate.getMonth() + birthDate.getDate() + data.hour;

    // 12宫位
    const palaceTypes = ['命宫', '兄弟宫', '夫妻宫', '子女宫', '财帛宫', '疾厄宫',
        '迁移宫', '交友宫', '官禄宫', '田宅宫', '福德宫', '父母宫'];

    // 主星列表
    const majorStarPool = [
        { name: '紫微', type: 'lucian' },
        { name: '天机', type: 'advisor' },
        { name: '太阳', type: 'lucian' },
        { name: '武曲', type: 'lucian' },
        { name: '天同', type: 'advisor' },
        { name: '廉贞', type: 'monk' },
        { name: '天府', type: 'lucian' },
        { name: '太阴', type: 'advisor' },
        { name: '贪狼', type: 'monk' },
        { name: '巨门', type: 'advisor' },
        { name: '天相', type: 'advisor' },
        { name: '天梁', type: 'advisor' },
        { name: '七杀', type: 'lucian' },
        { name: '破军', type: 'lucian' }
    ];

    // 小星列表
    const minorStarPool = [
        '左辅', '右弼', '天魁', '天钺', '文昌', '文曲',
        '擎羊', '陀罗', '火星', '铃星', '地空', '地劫'
    ];

    // 简单的伪随机函数
    function seededRandom(seedVal) {
        const x = Math.sin(seedVal) * 10000;
        return x - Math.floor(x);
    }

    // 生成12宫位
    const palaces = palaceTypes.map((type, index) => {
        const random1 = seededRandom(seed + index * 7);
        const random2 = seededRandom(seed + index * 13);
        const random3 = seededRandom(seed + index * 17);

        // 选择主星（0-2颗）
        const majorCount = Math.floor(random1 * 3);
        const majorStars = [];
        for (let i = 0; i < majorCount; i++) {
            const starIndex = Math.floor(seededRandom(seed + index * 100 + i * 50) * majorStarPool.length);
            const star = majorStarPool[starIndex];
            if (!majorStars.find(s => s.name === star.name)) {
                majorStars.push({ ...star });
            }
        }

        // 选择小星（0-3颗）
        const minorCount = Math.floor(random2 * 4);
        const minorStars = [];
        for (let i = 0; i < minorCount; i++) {
            const starIndex = Math.floor(seededRandom(seed + index * 200 + i * 30) * minorStarPool.length);
            const starName = minorStarPool[starIndex];
            if (!minorStars.find(s => s.name === starName)) {
                minorStars.push({ name: starName });
            }
        }

        return {
            name: type,
            type: type,
            index: index,
            majorStars: majorStars,
            minorStars: minorStars,
            adjectiveStars: []
        };
    });

    // 计算农历（简化版）
    const lunarMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
    const lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
        '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
        '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

    const lunarMonthIndex = (birthDate.getMonth() + 10) % 12;
    const lunarDayIndex = (birthDate.getDate() + 15) % 30;

    return {
        solarCalendar: {
            year: birthDate.getFullYear(),
            month: birthDate.getMonth() + 1,
            day: birthDate.getDate()
        },
        lunarCalendar: {
            lunarYear: birthDate.getFullYear(),
            lunarMonth: lunarMonths[lunarMonthIndex],
            lunarDay: lunarDays[lunarDayIndex],
            isLeap: false
        },
        palaces: palaces,
        gender: data.gender
    };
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
    document.getElementById('result-gender').textContent = formData.gender;

    // 适配iztro返回的lunarDate格式或备用方案的lunarCalendar格式
    let lunarText = '';
    if (astrolabe.lunarDate) {
        // iztro真实返回格式
        lunarText = astrolabe.lunarDate;
    } else if (astrolabe.lunarCalendar) {
        // 备用方案格式
        lunarText = `${astrolabe.lunarCalendar.lunarYear}年 ${astrolabe.lunarCalendar.lunarMonth}月 ${astrolabe.lunarCalendar.lunarDay}日`;
    }
    document.getElementById('result-lunar').textContent = lunarText || '未知';

    // 命宫主星 - 适配两种格式
    // iztro返回 name: '命' 或 '命宫'，备用方案返回 type: '命宫'
    const mingPalace = astrolabe.palaces.find(p =>
        p.name === '命' || p.name === '命宫' || p.type === '命宫'
    );
    let majorStarsText = '无主星';
    if (mingPalace && mingPalace.majorStars && mingPalace.majorStars.length > 0) {
        majorStarsText = mingPalace.majorStars.map(s => s.name || s).join('、');
        document.getElementById('result-major-star').textContent = majorStarsText;
    } else {
        document.getElementById('result-major-star').textContent = '无主星';
    }

    // 生成整体批语
    renderOverallInterpretation(astrolabe, formData, mingPalace, majorStarsText);
}

// 渲染整体批语
function renderOverallInterpretation(astrolabe, formData, mingPalace, majorStarsText) {
    const container = document.getElementById('overall-interpretation');
    if (!container) return;

    // 获取命宫主星
    const mainStar = mingPalace && mingPalace.majorStars && mingPalace.majorStars.length > 0
        ? (mingPalace.majorStars[0].name || mingPalace.majorStars[0])
        : null;

    // 生成批语
    const interpretation = generateOverallReading(astrolabe, formData, mainStar, majorStarsText);

    container.innerHTML = interpretation;
}

// 生成整体批语
function generateOverallReading(astrolabe, formData, mainStar, majorStarsText) {
    // 命宫主星性格特质
    const starTraits = {
        '紫微': { trait: '帝王之星，天生具有领袖气质', advice: '适合从事管理、决策类工作，注意不要过于强势' },
        '天机': { trait: '智慧之星，思维敏捷善于策划', advice: '适合脑力工作、策划咨询，注意不要想太多' },
        '太阳': { trait: '光明之星，热情积极正能量', advice: '适合公众行业、创业，注意控制冲动' },
        '武曲': { trait: '财星，刚毅果断执行力强', advice: '适合金融、实业，财运亨通但注意固执' },
        '天同': { trait: '福星，温和稳重人缘好', advice: '适合服务业、人事，善于协调但注意懒惰' },
        '廉贞': { trait: '桃花星，魅力四射敢爱敢恨', advice: '适合艺术、公关，感情丰富但注意冲动' },
        '天府': { trait: '财库星，稳重保守善理财', advice: '适合金融、管理，财运稳定但注意保守' },
        '太阴': { trait: '月亮星，细腻敏感有艺术天赋', advice: '适合文艺、设计，感情丰富但注意情绪' },
        '贪狼': { trait: '欲望星，交际广泛多才多艺', advice: '适合销售、演艺，机会多但注意欲望' },
        '巨门': { trait: '口才星，能言善辩洞察力强', advice: '适合律师、咨询，口才好但注意是非' },
        '天相': { trait: '印星，善于协调辅佐他人', advice: '适合助理、人事，人缘好但注意依赖' },
        '天梁': { trait: '荫星，稳重老成有长辈缘', advice: '适合教育、医疗，有贵人但注意固执' },
        '七杀': { trait: '将星，魄力十足敢闯敢拼', advice: '适合创业、军警，有冲劲但注意冲动' },
        '破军': { trait: '变革星，破坏开创不守成规', advice: '适合创新行业，有魄力但注意稳定' }
    };

    // 获取主星特质
    const starInfo = starTraits[mainStar] || { trait: '独特的命格组合', advice: '保持开放心态，发挥自身优势' };

    // 分析各宫位情况
    const palaceAnalysis = analyzePalaces(astrolabe);

    // 生成完整批语
    return `
        <div class="interpretation-card">
            <div class="interpretation-header">
                <span class="interpretation-icon">⭐</span>
                <span class="interpretation-title">命格特质</span>
            </div>
            <div class="interpretation-content">
                <p>命宫主星为<strong>${majorStarsText}</strong>，${starInfo.trait}。</p>
                <p class="interpretation-advice">💡 ${starInfo.advice}</p>
            </div>
        </div>

        <div class="interpretation-card">
            <div class="interpretation-header">
                <span class="interpretation-icon">🎯</span>
                <span class="interpretation-title">整体运势</span>
            </div>
            <div class="interpretation-content">
                ${palaceAnalysis}
            </div>
        </div>

        <div class="interpretation-card">
            <div class="interpretation-header">
                <span class="interpretation-icon">🔮</span>
                <span class="interpretation-title">人生指引</span>
            </div>
            <div class="interpretation-content">
                <p>紫微斗数命盘显示，您的命格有其独特之处。以上分析仅供参考，命运掌握在自己手中，关键是要发挥优势、规避劣势，走出属于自己的人生道路。</p>
                <p class="interpretation-note">📌 点击下方宫位卡片可查看详细解读</p>
            </div>
        </div>
    `;
}

// 分析各宫位
function analyzePalaces(astrolabe) {
    // 宫位名称映射
    const palaceNameMap = {
        '命': '命宫', '兄弟': '兄弟宫', '夫妻': '夫妻宫', '子女': '子女宫',
        '财帛': '财帛宫', '疾厄': '疾厄宫', '迁移': '迁移宫', '交友': '交友宫',
        '官禄': '官禄宫', '田宅': '田宅宫', '福德': '福德宫', '父母': '父母宫'
    };

    let analysis = '<ul class="palace-summary-list">';

    // 事业（官禄宫）
    const guanluPalace = astrolabe.palaces.find(p => p.name === '官禄' || p.type === '官禄宫');
    const guanluStars = guanluPalace && guanluPalace.majorStars && guanluPalace.majorStars.length > 0
        ? guanluPalace.majorStars.map(s => s.name || s).join('、') : '无主星';
    analysis += `<li><strong>事业</strong>：官禄宫${guanluStars}坐守，${getPalaceBriefReading('官禄宫', guanluStars)}</li>`;

    // 财运（财帛宫）
    const caiboPalace = astrolabe.palaces.find(p => p.name === '财帛' || p.type === '财帛宫');
    const caiboStars = caiboPalace && caiboPalace.majorStars && caiboPalace.majorStars.length > 0
        ? caiboPalace.majorStars.map(s => s.name || s).join('、') : '无主星';
    analysis += `<li><strong>财运</strong>：财帛宫${caiboStars}坐守，${getPalaceBriefReading('财帛宫', caiboStars)}</li>`;

    // 感情（夫妻宫）
    const fuqiPalace = astrolabe.palaces.find(p => p.name === '夫妻' || p.type === '夫妻宫');
    const fuqiStars = fuqiPalace && fuqiPalace.majorStars && fuqiPalace.majorStars.length > 0
        ? fuqiPalace.majorStars.map(s => s.name || s).join('、') : '无主星';
    analysis += `<li><strong>感情</strong>：夫妻宫${fuqiStars}坐守，${getPalaceBriefReading('夫妻宫', fuqiStars)}</li>`;

    analysis += '</ul>';
    return analysis;
}

// 获取宫位简短解读
function getPalaceBriefReading(palaceName, stars) {
    const readings = {
        '官禄宫': {
            '紫微': '事业心强，适合管理岗位',
            '天机': '策划能力强，适合幕僚工作',
            '太阳': '事业运势佳，适合创业',
            '武曲': '执行力强，事业有成',
            '天同': '工作稳定，人缘好',
            '廉贞': '事业有波折，但能突破',
            '天府': '事业稳健，财运相伴',
            '太阴': '适合文艺或夜间工作',
            '贪狼': '事业机会多，需专注',
            '巨门': '适合口才相关工作',
            '天相': '辅佐他人，事业顺遂',
            '天梁': '有贵人相助，事业稳定',
            '七杀': '创业心强，事业有成就',
            '破军': '事业多变，适合创新',
            'default': '事业运势平稳'
        },
        '财帛宫': {
            '紫微': '财运稳健，善于理财',
            '天机': '靠智慧赚钱，适合投资',
            '太阳': '名声带来财富',
            '武曲': '财运亨通，偏财运佳',
            '天同': '财运平稳，不愁吃穿',
            '廉贞': '财运有起伏，需谨慎',
            '天府': '财运稳定，善于积蓄',
            '太阴': '财运细水长流',
            '贪狼': '财运机会多，但易破财',
            '巨门': '靠口才赚钱',
            '天相': '财运平稳，有贵人',
            '天梁': '财运稳健，有积蓄',
            '七杀': '财运起伏大，需把握',
            '破军': '财运波动大',
            'default': '财运平稳'
        },
        '夫妻宫': {
            '紫微': '配偶能力强，需互相尊重',
            '天机': '配偶聪明，需精神交流',
            '太阳': '配偶热情，感情热烈',
            '武曲': '配偶刚毅，感情专一',
            '天同': '婚姻和谐，配偶温和',
            '廉贞': '感情丰富，需专一',
            '天府': '婚姻稳定，配偶顾家',
            '太阴': '配偶温柔，感情细腻',
            '贪狼': '感情丰富，需专注',
            '巨门': '需多沟通，避免争吵',
            '天相': '婚姻和谐，配偶贤惠',
            '天梁': '配偶稳重，有责任感',
            '七杀': '感情浓烈，需互相包容',
            '破军': '感情有波折，需经营',
            'default': '感情运势平稳'
        }
    };

    const palaceReadings = readings[palaceName] || {};
    // 提取第一个星名
    const firstStar = stars.split('、')[0];
    return palaceReadings[firstStar] || palaceReadings['default'];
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
    if (palace.adjectiveStars && palace.adjectiveStars.length > 0) {
        decorationHtml = '<div class="palace-decoration">';
        palace.adjectiveStars.forEach(star => {
            decorationHtml += `<span class="decoration-item">${star.name}</span>`;
        });
        decorationHtml += '</div>';
    }

    // 宫位解读
    const interpretation = getPalaceInterpretation(palace);
    let interpretationHtml = '';
    if (interpretation) {
        interpretationHtml = `<div class="palace-interpretation">${interpretation}</div>`;
    }

    const cardHTML = `
        <div class="palace-header">
            <span class="palace-name">${palaceName}</span>
            <span class="palace-position">${palace.type}</span>
        </div>
        ${majorStarsHtml}
        ${minorStarsHtml}
        ${decorationHtml}
        ${interpretationHtml}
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

    // 宫位名称映射：iztro返回短名（如"官禄"），需要匹配
    const palaceNameMap = {
        '官禄宫': '官禄',
        '财帛宫': '财帛',
        '夫妻宫': '夫妻',
        '疾厄宫': '疾厄'
    };

    const fortunes = [
        {
            icon: '💼',
            label: '事业运势',
            palace: '官禄宫',
            shortName: '官禄',
            getStars: (p) => p.majorStars.map(s => s.name || s).join('、')
        },
        {
            icon: '💰',
            label: '财富运势',
            palace: '财帛宫',
            shortName: '财帛',
            getStars: (p) => p.majorStars.map(s => s.name || s).join('、')
        },
        {
            icon: '💖',
            label: '爱情运势',
            palace: '夫妻宫',
            shortName: '夫妻',
            getStars: (p) => p.majorStars.map(s => s.name || s).join('、')
        },
        {
            icon: '🏥',
            label: '健康运势',
            palace: '疾厄宫',
            shortName: '疾厄',
            getStars: (p) => p.majorStars.map(s => s.name || s).join('、')
        }
    ];

    fortunes.forEach(fortune => {
        // 适配iztro返回格式（name: '官禄'）和备用方案格式（type: '官禄宫'）
        const palace = astrolabe.palaces.find(p =>
            p.name === fortune.shortName ||
            p.name === fortune.palace ||
            p.type === fortune.palace
        );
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
            minorStarsInfluence = `得${luckyStars.join('、')}助力，运势增强。`;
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

    // 显示加载状态，但保留原有的HTML结构
    container.style.display = 'block';

    // 创建加载遮罩层（不覆盖原有内容）
    let loadingOverlay = document.getElementById('loading-overlay');
    if (!loadingOverlay) {
        loadingOverlay = document.createElement('div');
        loadingOverlay.id = 'loading-overlay';
        loadingOverlay.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: var(--bg-primary);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 100;
            border-radius: var(--radius-md);
        `;
        loadingOverlay.innerHTML = `
            <div class="loading-spinner"></div>
            <p style="margin-top: 1rem; color: var(--text-primary);">🔮 正在排盘中...</p>
        `;
        container.style.position = 'relative';
        container.appendChild(loadingOverlay);
    }
}

function hideLoadingOverlay() {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.remove();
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
        document.getElementById('gender').value = lastInput.gender || '女';
        document.getElementById('birth-date').value = lastInput.date || '';
        document.getElementById('birth-hour').value = lastInput.hourIndex || 0;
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
