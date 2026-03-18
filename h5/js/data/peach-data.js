/**
 * 桃花运势数据模块
 * 基于传统八字桃花星计算
 */

// 八字桃花星配置（根据年支查桃花）
const BAZI_PEACH = {
    '寅': { zhi: '卯', direction: '正东', wuxing: '木', season: '春季' },  // 虎年桃花在卯
    '午': { zhi: '卯', direction: '正东', wuxing: '木', season: '春季' },  // 马年桃花在卯
    '戌': { zhi: '卯', direction: '正东', wuxing: '木', season: '春季' },  // 狗年桃花在卯
    '申': { zhi: '酉', direction: '正西', wuxing: '金', season: '秋季' },  // 猴年桃花在酉
    '子': { zhi: '酉', direction: '正西', wuxing: '金', season: '秋季' },  // 鼠年桃花在酉
    '辰': { zhi: '酉', direction: '正西', wuxing: '金', season: '秋季' },  // 龙年桃花在酉
    '巳': { zhi: '午', direction: '正南', wuxing: '火', season: '夏季' },  // 蛇年桃花在午
    '酉': { zhi: '午', direction: '正南', wuxing: '火', season: '夏季' },  // 鸡年桃花在午
    '丑': { zhi: '午', direction: '正南', wuxing: '火', season: '夏季' },  // 牛年桃花在午
    '亥': { zhi: '子', direction: '正北', wuxing: '水', season: '冬季' },  // 猪年桃花在子
    '卯': { zhi: '子', direction: '正北', wuxing: '水', season: '冬季' },  // 兔年桃花在子
    '未': { zhi: '子', direction: '正北', wuxing: '水', season: '冬季' }   // 羊年桃花在子
};

// 地支对应生肖
const ZHI_TO_ANIMAL = {
    '子': '鼠', '丑': '牛', '寅': '虎', '卯': '兔',
    '辰': '龙', '巳': '蛇', '午': '马', '未': '羊',
    '申': '猴', '酉': '鸡', '戌': '狗', '亥': '猪'
};

// 桃花类型
const PEACH_TYPES = {
    single: {
        name: '单身桃花',
        icon: '🌸',
        description: '桃花盛开，良缘可期',
        color: '#FF6B9D'
    },
    relationship: {
        name: '恋情桃花',
        icon: '💑',
        description: '感情运势，感情发展',
        color: '#FF4081'
    },
    married: {
        name: '婚姻桃花',
        icon: '💒',
        description: '婚姻运势，家庭和谐',
        color: '#E91E63'
    }
};

// 桃花等级
const PEACH_LEVELS = {
    excellent: {
        name: '桃花盛开',
        icon: '🌸🌸🌸',
        color: '#FF1493',
        score: [90, 100]
    },
    good: {
        name: '桃花朵朵',
        icon: '🌸🌸',
        color: '#FF69B4',
        score: [75, 89]
    },
    normal: {
        name: '桃花含苞',
        icon: '🌸',
        color: '#FFB6C1',
        score: [60, 74]
    },
    low: {
        name: '桃花未开',
        icon: '🥀',
        color: '#D3D3D3',
        score: [0, 59]
    }
};

// 桃花方位
const PEACH_DIRECTIONS = {
    north: { name: '正北方', color: '#2196F3' },
    south: { name: '正南方', color: '#F44336' },
    east: { name: '正东方', color: '#4CAF50' },
    west: { name: '正西方', color: '#FF9800' },
    northeast: { name: '东北方', color: '#00BCD4' },
    northwest: { name: '西北方', color: '#9C27B0' },
    southeast: { name: '东南方', color: '#00BCD4' },
    southwest: { name: '西南方', color: '#9C27B0' }
};

// 桃花颜色
const PEACH_COLORS = [
    { name: '粉色', color: '#FFC0CB', meaning: '温柔浪漫' },
    { name: '红色', color: '#FF0000', meaning: '热情似火' },
    { name: '白色', color: '#FFFFFF', meaning: '纯洁无瑕' },
    { name: '紫色', color: '#9370DB', meaning: '神秘高贵' },
    { name: '黄色', color: '#FFD700', meaning: '温暖明媚' }
];

/**
 * 计算桃花运势
 * @param {Date} birthDate - 出生日期
 * @param {string} gender - 性别
 * @param {Date} targetDate - 目标日期（默认今天）
 * @returns {object} 桃花运势结果
 */
function calcPeachFortune(birthDate, gender, targetDate = new Date()) {
    // 使用种子随机确保同一天结果一致
    const seed = generateSeed(birthDate, targetDate);
    const random = seededRandom(seed);

    // 计算生辰八字年支（使用正确的生肖计算方法）
    // 生肖计算：以公元4年（甲子年）为基准
    // 例如：2024年 = (2024-4)%12 = 4 -> 辰（龙）
    const year = birthDate.getFullYear();
    const zhiIndex = (year - 4) % 12;
    const zhiOrder = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    const yearZhi = zhiOrder[(zhiIndex + 12) % 12];

    // 根据八字年支获取桃花星信息
    const peachInfo = BAZI_PEACH[yearZhi];

    // 计算基础分数（根据八字桃花）
    let baseScore = 60;

    // 判断是否有桃花星入命（根据出生月份和日期）
    const birthMonth = birthDate.getMonth() + 1;
    const birthDay = birthDate.getDate();

    // 如果出生月份或日期碰上桃花地支，加分
    const peachZhiIndex = zhiOrder.indexOf(peachInfo.zhi);
    const monthZhiIndex = (birthMonth - 3 + 12) % 12; // 简化计算
    const dayZhiIndex = birthDay % 12;

    if (monthZhiIndex === peachZhiIndex || dayZhiIndex === peachZhiIndex) {
        baseScore += 25; // 命带桃花，加分
    }

    // 根据性别调整
    if (gender === '女') {
        // 女性桃花评分稍高
        baseScore += 5;
    }

    // 根据当前日期是否为桃花季节调整
    const peachSeasons = {
        '春季': [3, 4, 5],
        '夏季': [6, 7, 8],
        '秋季': [9, 10, 11],
        '冬季': [12, 1, 2]
    };

    const currentMonth = targetDate.getMonth() + 1;
    if (peachSeasons[peachInfo.season].includes(currentMonth)) {
        baseScore += 10; // 桃花季节加分
    }

    // 加入小幅随机波动（±5分）
    baseScore += Math.floor(random() * 11) - 5;
    const finalScore = Math.min(100, Math.max(40, baseScore));

    // 获取桃花等级
    const level = getPeachLevel(finalScore);

    // 桃花方位：使用八字桃花方位
    const direction = {
        name: peachInfo.direction,
        color: getPeachDirectionColor(peachInfo.direction)
    };

    // 桃花颜色：根据桃花五行
    const wuxingColors = {
        '木': { name: '粉色', color: '#FFC0CB', meaning: '温柔浪漫' },
        '火': { name: '红色', color: '#FF0000', meaning: '热情似火' },
        '土': { name: '黄色', color: '#FFD700', meaning: '温暖明媚' },
        '金': { name: '白色', color: '#FFFFFF', meaning: '纯洁高贵' },
        '水': { name: '蓝色', color: '#2196F3', meaning: '温柔如水' }
    };
    const color = wuxingColors[peachInfo.wuxing];

    // 生成桃花建议
    const advice = generatePeachAdvice(finalScore, gender, peachInfo);

    // 生成桃花诗句
    const poem = generatePeachPoem(finalScore);

    // 获取生肖信息
    const chineseZodiac = ZHI_TO_ANIMAL[yearZhi];

    return {
        score: finalScore,
        level: level,
        direction: direction,
        color: color,
        advice: advice,
        poem: poem,
        zodiac: getZodiacSign(birthDate.getMonth() + 1, birthDate.getDate()),
        chineseZodiac: chineseZodiac,
        peachBlossom: peachInfo,  // 八字桃花信息
        date: targetDate
    };
}

/**
 * 获取方位颜色
 */
function getPeachDirectionColor(direction) {
    const colors = {
        '正东': '#4CAF50',
        '正西': '#FF9800',
        '正南': '#F44336',
        '正北': '#2196F3'
    };
    return colors[direction] || '#9C27B0';
}

/**
 * 生成种子
 */
function generateSeed(birthDate, targetDate) {
    const birthStr = formatDate(birthDate, 'YYYYMMDD');
    const targetStr = formatDate(targetDate, 'YYYYMMDD');
    return parseInt(birthStr + targetStr);
}

/**
 * 种子随机数生成器
 */
function seededRandom(seed) {
    return function() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    };
}

/**
 * 获取星座桃花加成
 */
function getZodiacPeachBonus(zodiac) {
    const bonusMap = {
        '白羊座': 5,   // 热情主动
        '金牛座': 0,   // 稳重保守
        '双子座': 8,   // 社交活跃
        '巨蟹座': 3,   // 内向害羞
        '狮子座': 10,  // 魅力四射
        '处女座': -2,  // 挑剔完美
        '天秤座': 12,  // 浪漫优雅
        '天蝎座': 6,   // 神秘吸引
        '射手座': 7,   // 自由奔放
        '摩羯座': -3,  // 谨慎务实
        '水瓶座': 4,   // 特立独行
        '双鱼座': 15   // 浪漫多情
    };
    return bonusMap[zodiac] || 0;
}

/**
 * 获取桃花等级
 */
function getPeachLevel(score) {
    for (const [key, level] of Object.entries(PEACH_LEVELS)) {
        if (score >= level.score[0] && score <= level.score[1]) {
            return level;
        }
    }
    return PEACH_LEVELS.normal;
}

/**
 * 获取桃花方位
 */
function getPeachDirection(seed) {
    const directions = Object.keys(PEACH_DIRECTIONS);
    const index = Math.floor(seededRandom(seed + 1)() * directions.length);
    return PEACH_DIRECTIONS[directions[index]];
}

/**
 * 获取桃花颜色
 */
function getPeachColor(seed) {
    const index = Math.floor(seededRandom(seed + 2)() * PEACH_COLORS.length);
    return PEACH_COLORS[index];
}

/**
 * 生成桃花建议
 */
function generatePeachAdvice(score, gender, peachInfo) {
    const genderMap = {
        '女': {
            high: [
                '今天桃花运大旺，出门记得打扮漂亮，可能会遇到心仪的人哦！',
                '桃花运爆棚，多参加社交活动，良缘可能就在转角处！',
                '魅力值爆表的一天，自信展现最美的自己！'
            ],
            medium: [
                '桃花运平稳，保持自信，机会自然会来。',
                '感情运势不错，可以主动一点，把握机会。',
                '适合与朋友聚会，扩大社交圈。'
            ],
            low: [
                '今天桃花运一般，专注于提升自己，静待花开。',
                '不宜强求感情，先做好自己，该来的总会来。',
                '适合宅家休息，沉淀自己也是不错的选择。'
            ]
        },
        '男': {
            high: [
                '今天桃花运大旺，展现绅士风度，吸引异性注意！',
                '魅力四射的一天，勇敢表达心意，成功率高！',
                '适合约会或表白，好运气加持！'
            ],
            medium: [
                '桃花运平稳，保持真诚，感情自然顺利。',
                '适合与心仪对象约会，展现真实的一面。',
                '多参加运动或社交，提升个人魅力。'
            ],
            low: [
                '今天桃花运一般，专注于事业或学习也是不错的选择。',
                '感情上不宜急进，稳扎稳打更稳妥。',
                '适合独处思考，规划未来方向。'
            ]
        }
    };

    const genderAdvice = genderMap[gender] || genderMap['女'];
    let adviceLevel;

    if (score >= 85) {
        adviceLevel = 'high';
    } else if (score >= 70) {
        adviceLevel = 'medium';
    } else {
        adviceLevel = 'low';
    }

    const advices = genderAdvice[adviceLevel];
    let advice = advices[Math.floor(seededRandom(score)() * advices.length)];

    // 根据八字桃花方位添加建议
    advice += ` 八字桃花在${peachInfo.direction}，多留意这个方位。`;

    return advice;
}

/**
 * 生成桃花诗句
 */
function generatePeachPoem(score) {
    const poems = {
        high: [
            '桃花坞里桃花庵，桃花庵下桃花仙。桃花仙人种桃树，又摘桃花换酒钱。',
            '去年今日此门中，人面桃花相映红。人面不知何处去，桃花依旧笑春风。',
            '桃之夭夭，灼灼其华。之子于归，宜其室家。',
            '春风十里扬州路，卷上珠帘总不如。'
        ],
        medium: [
            '人间四月芳菲尽，山寺桃花始盛开。',
            '桃花浅深处，似匀深浅妆。',
            '种桃道士归何处，前度刘郎今又来。',
            '桃花一簇开无主，可爱深红爱浅红。'
        ],
        low: [
            '花开堪折直须折，莫待无花空折枝。',
            '春宵一刻值千金，花有清香月有阴。',
            '落花有意随流水，流水无心恋落花。',
            '待到山花烂漫时，她在丛中笑。'
        ]
    };

    let poemLevel;
    if (score >= 85) {
        poemLevel = 'high';
    } else if (score >= 70) {
        poemLevel = 'medium';
    } else {
        poemLevel = 'low';
    }

    const levelPoems = poems[poemLevel];
    return levelPoems[Math.floor(seededRandom(score + 1)() * levelPoems.length)];
}

/**
 * 解析桃花运势
 */
function interpretPeachFortune(fortune, type = 'single') {
    const typeInfo = PEACH_TYPES[type];

    let interpretation = `您的${typeInfo.name}运势评分是 <strong>${fortune.score}</strong> 分。\n\n`;
    interpretation += `${fortune.level.icon} <strong>${fortune.level.name}</strong> - ${fortune.level.name === '桃花盛开' ? '运势大旺' : fortune.level.name === '桃花朵朵' ? '运势不错' : fortune.level.name === '桃花含苞' ? '运势平稳' : '运势低迷'}\n\n`;
    interpretation += `🧭 桃花方位：<strong>${fortune.direction.name}</strong>\n`;
    interpretation += `🎨 桃花颜色：<strong>${fortune.color.name}</strong>（${fortune.color.meaning}）\n\n`;
    interpretation += `<strong>桃花诗句：</strong>\n${fortune.poem}\n\n`;
    interpretation += `<strong>运势建议：</strong>\n${fortune.advice}`;

    return interpretation;
}

/**
 * 获取桃花建议（按等级）
 */
function getPeachAdviceByLevel(level, gender = '女') {
    const advices = {
        excellent: {
            女: '桃花大旺，把握机会，勇敢追求！',
            男: '魅力四射，主动出击，良缘可期！'
        },
        good: {
            女: '桃花运不错，保持自信，积极社交。',
            男: '运势良好，展现魅力，把握时机。'
        },
        normal: {
            女: '桃花平稳，修身养性，静待花开。',
            男: '运势平稳，稳扎稳打，顺其自然。'
        },
        low: {
            女: '桃花低迷，专注自己，提升魅力。',
            男: '运势低迷，韬光养晦，静待时机。'
        }
    };

    return advices[level][gender] || advices[level]['女'];
}
