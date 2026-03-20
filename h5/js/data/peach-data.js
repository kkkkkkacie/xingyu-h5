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
    return function () {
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
 * 生成桃花建议（增强版 - 更多感情相关评语）
 */
function generatePeachAdvice(score, gender, peachInfo) {
    const genderMap = {
        '女': {
            high: [
                '🌸 今天桃花运爆棚！你浑身上下散发着迷人的魅力，走在街上都可能收获回头率翻倍。建议精心打扮，多参加社交活动，真爱可能就在转角处等你！已有对象的你，今天适合制造浪漫惊喜，感情会快速升温。',
                '💕 桃花盛开的好日子！单身者今天非常适合主动出击，向心仪的人表达心意，成功概率极高。有伴者今天适合安排浪漫约会，你们的感情会更加甜蜜。',
                '💖 魅力值达到巅峰！今天的你让人难以抗拒，无论是外表还是谈吐都格外吸引人。建议多在社交场合露面，把握这个扩大朋友圈、结识新人的好机会。已有暧昧对象？今天是表白的好时机！'
            ],
            medium: [
                '🌹 桃花运势平稳向好，保持自信和真诚是关键。建议多与朋友聚会，在轻松的氛围中更容易遇到合眼缘的人。有伴者适合与另一半进行深入沟通，增进了解。',
                '💝 感情上虽不是大爆发的日子，但稳中有进。保持开放的心态，对周围的人多展现微笑。已处对象的人，今天适合讨论未来规划，拉近彼此的距离。',
                '🌺 桃花含苞待放，需要你主动浇灌。今天的社交运势不错，不妨主动发起邀约或参加活动。已有另一半的话，小小的关心和体贴会让对方非常感动。'
            ],
            low: [
                '🌷 桃花虽然暂未盛开，但这正是沉淀自己的好时机。与其焦虑等待，不如把精力放在提升自己上——学习新技能、培养新爱好，优秀的你自然会吸引对的人。',
                '🌼 今天适合独处充电，不必强求社交。感情这种事急不来，静待花开是最好的选择。已有对象的你，今天适合给彼此一点私人空间，距离产生美。',
                '💐 桃花运暂时低迷，但这不代表没有希望。把注意力放在事业和兴趣上，好的感情往往在你不经意间降临。单身不是问题，问题是没有好好享受单身。'
            ]
        },
        '男': {
            high: [
                '🔥 今天桃花运大爆发！你的魅力让人无法抗拒，无论走到哪里都是焦点。单身者勇敢追求心仪对象，成功率极高！有伴者今天适合给TA一个惊喜，感情会急速升温。',
                '💫 魅力四射的一天！今天你散发的自信和阳光气质特别吸引异性。建议精心打理形象，主动出击把握机会。已有对象的，今天安排一次浪漫约会会让TA对你更心动。',
                '⚡ 桃花能量满满！今天的你特别有女人缘，无论是社交场合还是工作环境，都可能遇到让你心动的人。有目标的就大胆表白吧，没有目标的就多出去走走！'
            ],
            medium: [
                '🌟 桃花运势稳中向好，保持真诚和自信是关键。今天的你给人的感觉很可靠，这正是吸引异性的重要因素。有伴者适合与另一半分享你的想法和计划。',
                '✨ 感情上有进展的机会，但需要你主动创造。建议多参加社交活动，展现你幽默风趣的一面。已有对象的，今天适合安排一场约会，重温恋爱时的甜蜜。',
                '💝 今天的桃花运虽然不是大旺，但稳定的氛围让人安心。保持开放心态，对感兴趣的人多表达关心。有伴的你，一句贴心的问候会让感情更加稳固。'
            ],
            low: [
                '🌿 桃花暂未绽放，不如把精力放在事业上。优秀的男人先成就自己，当你足够优秀时，自然会有好姻缘。今天适合专注工作或学习新技能。',
                '🍀 感情运势平淡，但这不是坏事。享受独处的时光，思考自己真正想要的是什么。有伴的你，今天适合给对方一些空间，互相尊重是感情长久的秘诀。',
                '🌾 桃花运不强时，正是修炼内功的好时机。提升自己的能力和魅力，比主动追求更有效。记住：对的人会在对的时间出现，不必急于一时。'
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
    advice += `\n\n🧭 桃花方位提示：你的八字桃花在${peachInfo.direction}，可以多往这个方向发展，或将床头、办公桌朝向此方位，有助于增强桃花运势。`;

    // 根据桃花五行添加建议
    const wuxingAdvice = {
        '木': '💚 桃花五行属木，建议多穿绿色系服装，或在东方摆放绿植，有助于感情运。',
        '火': '❤️ 桃花五行属火，红色、橙色系的配饰能增强你的魅力值，南方是旺运方位。',
        '土': '💛 桃花五行属土，黄色、棕色系的穿搭能提升你的稳重感，更容易获得异性的信任。',
        '金': '🤍 桃花五行属金，白色、银色的饰品能提升你的气质，西方是桃花方位。',
        '水': '💙 桃花五行属水，蓝色、黑色系的搭配能增添神秘感，北方是桃花旺地。'
    };
    advice += '\n' + (wuxingAdvice[peachInfo.wuxing] || '');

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
