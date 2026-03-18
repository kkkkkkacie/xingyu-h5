/**
 * 黄历查询数据模块
 * 包含宜忌、冲煞、方位等数据
 */

// 天干地支
const GAN_ZHI = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const ZHI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 五行属性
const GAN_WUXING = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
    '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
};

const ZHI_WUXING = {
    '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火',
    '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水'
};

// 五行相生相克
const WUXING_SHENG = {
    '木': '火', '火': '土', '土': '金', '金': '水', '水': '木'
};

const WUXING_KE = {
    '木': '土', '土': '水', '水': '火', '火': '金', '金': '木'
};

// 宜忌事项按五行分类
const YI_JI_BY_WUXING = {
    '木': {
        yi: ['嫁娶', '出行', '移徙', '修造', '开市', '纳财', '入学', '习艺'],
        ji: ['动土', '安葬', '破土']
    },
    '火': {
        yi: ['祈福', '祭祀', '求嗣', '安机', '安香', '裁衣'],
        ji: ['安葬', '修造', '动土']
    },
    '土': {
        yi: ['动土', '修造', '安葬', '破土', '入宅', '作灶'],
        ji: ['出行', '移徙', '开市']
    },
    '金': {
        yi: ['交易', '纳财', '开市', '经络', '裁衣'],
        ji: ['嫁娶', '出行', '移徙']
    },
    '水': {
        yi: ['出行', '移徙', '纳财', '交易', '治病', '针灸'],
        ji: ['动土', '修造', '嫁娶']
    }
};

// 生肖对应
const ZODIAC_ANIMALS = {
    '子': '鼠', '丑': '牛', '寅': '虎', '卯': '兔',
    '辰': '龙', '巳': '蛇', '午': '马', '未': '羊',
    '申': '猴', '酉': '鸡', '戌': '狗', '亥': '猪'
};

// 星期对应
const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

// 节日数据
const FESTIVALS = {
    '0101': '元旦',
    '0214': '情人节',
    '0308': '妇女节',
    '0312': '植树节',
    '0401': '愚人节',
    '0501': '劳动节',
    '0504': '青年节',
    '0601': '儿童节',
    '0701': '建党节',
    '0801': '建军节',
    '0910': '教师节',
    '1001': '国庆节',
    '1225': '圣诞节',
    '1224': '平安夜',
    '0100': '除夕',
    '0101': '春节',
    '0115': '元宵节',
    '0202': '龙抬头',
    '0505': '端午节',
    '0815': '中秋节',
    '0909': '重阳节',
    '1208': '腊八节',
    '1223': '小年'
};

// 宜忌事项库
const YI_JI_ITEMS = {
    yi: [
        '嫁娶', '祭祀', '祈福', '求嗣', '动土', '移徙', '修造',
        '开市', '交易', '纳财', '安床', '作灶', '出行', '入宅',
        '安葬', '破土', '启攒', '修坟', '针灸', '治病', '纳畜',
        '牧养', '破屋', '坏垣', '开仓', '出货财', '安机', '安香',
        '入学', '习艺', '冠笄', '裁衣', '修造', '经络', '纳财'
    ],
    ji: [
        '嫁娶', '开市', '交易', '安床', '出行', '动土', '修造',
        '破土', '安葬', '启攒', '针灸', '治病', '纳畜', '牧养',
        '破屋', '坏垣', '开仓', '出货财', '造庙', '祭祀', '祈福',
        '求嗣', '入学', '习艺', '冠笄', '裁衣', '经络', '纳财'
    ]
};

// 二十八星宿
const STARS = [
    '角', '亢', '氐', '房', '心', '尾', '箕', '斗', '牛', '女',
    '虚', '危', '室', '壁', '奎', '娄', '胃', '昴', '毕', '觜',
    '参', '井', '鬼', '柳', '星', '张', '翼', '轸'
];

// 星宿吉凶
const STAR_FORTUNE = {
    '吉': ['角', '房', '心', '箕', '室', '壁', '奎', '毕', '参', '张', '翼', '轸'],
    '凶': ['亢', '氐', '尾', '斗', '牛', '虚', '危', '娄', '胃', '昴', '觜', '井', '鬼', '柳'],
    '平': ['女', '星']
};

// 冲煞对应
const CHONG_SHA = {
    '子': '冲马',
    '丑': '冲羊',
    '寅': '冲猴',
    '卯': '冲鸡',
    '辰': '冲狗',
    '巳': '冲猪',
    '午': '冲鼠',
    '未': '冲牛',
    '申': '冲虎',
    '酉': '冲兔',
    '戌': '冲龙',
    '亥': '冲蛇'
};

// 煞神对应
const SHA_SHEN = {
    '子': '煞南',
    '丑': '煞东',
    '寅': '煞北',
    '卯': '煞西',
    '辰': '煞东南',
    '巳': '煞东',
    '午': '煞北',
    '未': '煞西',
    '申': '煞南',
    '酉': '煞东南',
    '戌': '煞东',
    '亥': '煞北'
};

/**
 * 获取日期的干支
 */
function getDateGanZhi(date) {
    const baseDate = new Date('2024-01-01'); // 甲辰年
    const offset = Math.floor((date - baseDate) / (1000 * 60 * 60 * 24));

    // 简化计算
    const ganIndex = ((offset) % 10 + 10) % 10;
    const zhiIndex = ((offset) % 12 + 12) % 12;

    return {
        gan: GAN_ZHI[ganIndex],
        zhi: ZHI_ZHI[zhiIndex],
        ganzhi: GAN_ZHI[ganIndex] + ZHI_ZHI[zhiIndex]
    };
}

/**
 * 获取农历信息（简化版）
 */
function getLunarInfo(date) {
    // 这里使用简化算法，实际项目应使用专业农历库
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    // 简化的生肖计算
    const zodiacIndex = (year - 4) % 12;
    const zodiac = ZODIAC_ANIMALS[ZHI_ZHI[zodiacIndex >= 0 ? zodiacIndex : zodiacIndex + 12]];

    // 简化的节日判断
    const monthDay = String(month).padStart(2, '0') + String(day).padStart(2, '0');
    const festival = FESTIVALS[monthDay] || null;

    return {
        year,
        month,
        day,
        zodiac,
        festival,
        ganzhiYear: GAN_ZHI[(year - 4) % 10] + ZHI_ZHI[(year - 4) % 12] + '年'
    };
}

/**
 * 获取星期
 */
function getWeekday(date) {
    return WEEKDAYS[date.getDay()];
}

/**
 * 获取二十八星宿
 */
function getStarOfDay(date) {
    const baseDate = new Date('2024-01-01');
    const offset = Math.floor((date - baseDate) / (1000 * 60 * 60 * 24));
    const starIndex = offset % 28;
    return STARS[starIndex];
}

/**
 * 获取星宿吉凶
 */
function getStarFortune(star) {
    if (STAR_FORTUNE.吉.includes(star)) return '吉';
    if (STAR_FORTUNE.凶.includes(star)) return '凶';
    return '平';
}

/**
 * 根据日期生成宜忌（基于干支五行）
 */
function generateYiJi(date) {
    const ganzhi = getDateGanZhi(date);
    const dayWuxing = GAN_WUXING[ganzhi.gan];
    const zhiWuxing = ZHI_WUXING[ganzhi.zhi];

    // 判断五行强弱
    const shengWuxing = WUXING_SHENG[dayWuxing]; // 日干所生
    const beiShengWuxing = Object.keys(WUXING_SHENG).find(k => WUXING_SHENG[k] === dayWuxing); // 生日干的
    const keWuxing = WUXING_KE[dayWuxing]; // 日干所克
    const beiKeWuxing = Object.keys(WUXING_KE).find(k => WUXING_KE[k] === dayWuxing); // 克日干的

    // 宜事：选择与日干相生或比和五行的事项
    const yi = [];

    // 1. 生日干的五行（吉）
    if (beiShengWuxing) {
        const yiItems = YI_JI_BY_WUXING[beiShengWuxing].yi;
        yi.push(...yiItems.slice(0, 3));
    }

    // 2. 日支的五行（考虑）
    const zhiYiItems = YI_JI_BY_WUXING[zhiWuxing].yi;
    yi.push(...zhiYiItems.slice(0, 2));

    // 3. 去重并限制数量
    const uniqueYi = [...new Set(yi)].slice(0, 5);

    // 忌事：选择与日干相克五行的事项
    const ji = [];

    // 1. 克日干的五行（凶）
    if (beiKeWuxing) {
        const jiItems = YI_JI_BY_WUXING[beiKeWuxing].ji;
        ji.push(...jiItems.slice(0, 2));
    }

    // 2. 日干所克的五行（不宜）
    const keJiItems = YI_JI_BY_WUXING[keWuxing].ji;
    ji.push(...keJiItems.slice(0, 2));

    // 3. 去重并限制数量
    const uniqueJi = [...new Set(ji)].slice(0, 4);

    return { yi: uniqueYi, ji: uniqueJi };
}

/**
 * 获取冲煞
 */
function getChongSha(ganzhi) {
    return {
        chong: CHONG_SHA[ganzhi.zhi],
        sha: SHA_SHEN[ganzhi.zhi]
    };
}

/**
 * 获取五方财神方位
 */
function getWealthDirection(date) {
    const days = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
    const weekday = date.getDay();

    const directions = {
        1: '正北',
        2: '正东',
        3: '正南',
        4: '正西',
        5: '东南',
        6: '西南',
        0: '正北'
    };

    return directions[weekday];
}

/**
 * 获取时辰吉凶
 */
function getHourFortune(hour) {
    const hours = [
        { name: '子时', range: '23:00-01:00', fortune: '吉' },
        { name: '丑时', range: '01:00-03:00', fortune: '凶' },
        { name: '寅时', range: '03:00-05:00', fortune: '吉' },
        { name: '卯时', range: '05:00-07:00', fortune: '凶' },
        { name: '辰时', range: '07:00-09:00', fortune: '吉' },
        { name: '巳时', range: '09:00-11:00', fortune: '凶' },
        { name: '午时', range: '11:00-13:00', fortune: '吉' },
        { name: '未时', range: '13:00-15:00', fortune: '凶' },
        { name: '申时', range: '15:00-17:00', fortune: '吉' },
        { name: '酉时', range: '17:00-19:00', fortune: '凶' },
        { name: '戌时', range: '19:00-21:00', fortune: '平' },
        { name: '亥时', range: '21:00-23:00', fortune: '平' }
    ];

    for (const h of hours) {
        const [start, end] = h.range.split('-').map(t => {
            const [h, m] = t.split(':').map(Number);
            if (h === 23) return 23;
            if (h === 0 || h === 1) return h;
            return h;
        });

        if (hour >= start || hour < end) {
            return h;
        }
    }

    return hours[0];
}

/**
 * 查询黄历
 * @param {Date|string} date - 日期
 * @returns {object} 黄历信息
 */
function queryCalendar(date) {
    if (typeof date === 'string') {
        date = new Date(date);
    }

    if (!(date instanceof Date) || isNaN(date)) {
        date = new Date();
    }

    const ganzhi = getDateGanZhi(date);
    const lunar = getLunarInfo(date);
    const weekday = getWeekday(date);
    const star = getStarOfDay(date);
    const starFortune = getStarFortune(star);
    const yiji = generateYiJi(date);
    const chongsha = getChongSha(ganzhi);
    const wealthDirection = getWealthDirection(date);

    return {
        date: {
            year: date.getFullYear(),
            month: date.getMonth() + 1,
            day: date.getDate(),
            weekday: weekday,
            dateString: `${date.getMonth() + 1}月${date.getDate()}日`
        },
        ganzhi: {
            year: lunar.ganzhiYear,
            month: ganzhi.ganzhi,
            day: ganzhi.ganzhi
        },
        lunar: lunar,
        star: {
            name: star,
            fortune: starFortune
        },
        yiji: yiji,
        chongsha: {
            chong: chongsha.chong,
            sha: chongsha.sha
        },
        wealth: {
            direction: wealthDirection
        },
        advice: generateDailyAdvice(yiji, starFortune)
    };
}

/**
 * 生成每日建议
 */
function generateDailyAdvice(yiji, starFortune) {
    const fortune = starFortune === '吉' ? '好' : starFortune === '凶' ? '一般' : '平';

    if (yiji.yi.includes('出行') || yiji.yi.includes('嫁娶')) {
        return `今日${fortune}，宜积极行动，把握机会。`;
    } else if (yiji.ji.length > 4) {
        return `今日宜静不宜动，谨慎行事为佳。`;
    } else {
        return `今日运势${fortune}，平常心对待一切。`;
    }
}
