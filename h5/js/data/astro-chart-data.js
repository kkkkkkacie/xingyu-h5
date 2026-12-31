/**
 * 星语App - 占星数据模块
 * 提供行星、星座、宫位、相位等基础数据
 * 版本: 1.0.0
 * 注意: 这是一个简化版本，适合快速原型
 * 生产环境建议使用 Swiss Ephemeris 库
 */

// ========== 天文常数 ==========

const ASTRO_CONSTANTS = {
    // 行星轨道周期（天）
    orbitalPeriod: {
        sun: 365.25,
        moon: 27.32,
        mercury: 87.97,
        venus: 224.7,
        mars: 687,
        jupiter: 4332.59,
        saturn: 10759.22,
        uranus: 30685.4,
        neptune: 60189,
        pluto: 90560
    },

    // 行星平均每日运动（度）
    dailyMotion: {
        sun: 0.9856,
        moon: 13.1764,
        mercury: 1.0,
        venus: 0.6,
        mars: 0.5,
        jupiter: 0.083,
        saturn: 0.033,
        uranus: 0.011,
        neptune: 0.006,
        pluto: 0.004
    },

    // 星座起始度数（白羊座 = 0°）
    signStart: {
        aries: 0,
        taurus: 30,
        gemini: 60,
        cancer: 90,
        leo: 120,
        virgo: 150,
        libra: 180,
        scorpio: 210,
        sagittarius: 240,
        capricorn: 270,
        aquarius: 300,
        pisces: 330
    }
};

// ========== 行星数据 ==========

const ASTRO_PLANETS = {
    sun: {
        name: '太阳',
        symbol: '☉',
        type: 'personal',
        meaning: '自我意识、核心身份、生命力、创造力',
        keywords: ['自我', '身份', '父亲', '意志', '生命力']
    },
    moon: {
        name: '月亮',
        symbol: '☽',
        type: 'personal',
        meaning: '情感、潜意识、直觉、安全感、母亲',
        keywords: ['情感', '直觉', '母亲', '潜意识', '习惯']
    },
    mercury: {
        name: '水星',
        symbol: '☿',
        type: 'personal',
        meaning: '思维、沟通、学习、信息、逻辑',
        keywords: ['思维', '沟通', '学习', '兄弟', '信息']
    },
    venus: {
        name: '金星',
        symbol: '♀',
        type: 'personal',
        meaning: '爱情、美、价值、和谐、艺术',
        keywords: ['爱情', '美感', '价值', '和谐', '艺术']
    },
    mars: {
        name: '火星',
        symbol: '♂',
        type: 'personal',
        meaning: '行动、欲望、冲动、竞争、能量',
        keywords: ['行动', '欲望', '竞争', '冲动', '勇气']
    },
    jupiter: {
        name: '木星',
        symbol: '♃',
        type: 'social',
        meaning: '扩张、成长、运气、智慧、信念',
        keywords: ['扩张', '成长', '幸运', '智慧', '信念']
    },
    saturn: {
        name: '土星',
        symbol: '♄',
        type: 'social',
        meaning: '限制、责任、纪律、考验、成熟',
        keywords: ['限制', '责任', '纪律', '考验', '成熟']
    },
    uranus: {
        name: '天王星',
        symbol: '♅',
        type: 'generational',
        meaning: '变革、创新、自由、意外、独立',
        keywords: ['变革', '创新', '自由', '意外', '独立']
    },
    neptune: {
        name: '海王星',
        symbol: '♆',
        type: 'generational',
        meaning: '梦想、幻想、灵性、模糊、同情',
        keywords: ['梦想', '幻想', '灵性', '模糊', '艺术']
    },
    pluto: {
        name: '冥王星',
        symbol: '♇',
        type: 'generational',
        meaning: '转化、重生、权力、深层、秘密',
        keywords: ['转化', '重生', '权力', '深层', '秘密']
    }
};

// ========== 星座数据（复用 STARDICE_SIGNS） ==========

// 注意：这里复用之前星骰的星座数据
// 实际项目中应该统一到 shared-metadata.js

const ASTRO_SIGNS = {
    aries: { name: '白羊座', symbol: '♈', element: '火', mode: '基本' },
    taurus: { name: '金牛座', symbol: '♉', element: '土', mode: '固定' },
    gemini: { name: '双子座', symbol: '♊', element: '风', mode: '变动' },
    cancer: { name: '巨蟹座', symbol: '♋', element: '水', mode: '基本' },
    leo: { name: '狮子座', symbol: '♌', element: '火', mode: '固定' },
    virgo: { name: '处女座', symbol: '♍', element: '土', mode: '变动' },
    libra: { name: '天秤座', symbol: '♎', element: '风', mode: '基本' },
    scorpio: { name: '天蝎座', symbol: '♏', element: '水', mode: '固定' },
    sagittarius: { name: '射手座', symbol: '♐', element: '火', mode: '变动' },
    capricorn: { name: '摩羯座', symbol: '♑', element: '土', mode: '基本' },
    aquarius: { name: '水瓶座', symbol: '♒', element: '风', mode: '固定' },
    pisces: { name: '双鱼座', symbol: '♓', element: '水', mode: '变动' }
};

// ========== 宫位数据（复用 STARDICE_HOUSES） ==========

const ASTRO_HOUSES = {
    1: { name: '第一宫', aka: '命宫', meaning: '自我、性格、外貌', icon: '👤' },
    2: { name: '第二宫', aka: '财帛宫', meaning: '金钱、价值观、物质', icon: '💰' },
    3: { name: '第三宫', aka: '兄弟宫', meaning: '沟通、学习、兄弟', icon: '📚' },
    4: { name: '第四宫', aka: '田宅宫', meaning: '家庭、家园、根基', icon: '🏡' },
    5: { name: '第五宫', aka: '子女宫', meaning: '爱情、创作、娱乐', icon: '💕' },
    6: { name: '第六宫', aka: '奴仆宫', meaning: '工作、健康、服务', icon: '💪' },
    7: { name: '第七宫', aka: '伴侣宫', meaning: '伴侣、合作、婚姻', icon: '💑' },
    8: { name: '第八宫', aka: '疾厄宫', meaning: '共享、转化、性', icon: '🔄' },
    9: { name: '第九宫', aka: '迁移宫', meaning: '旅行、教育、哲学', icon: '✈️' },
    10: { name: '第十宫', aka: '官禄宫', meaning: '事业、名誉、成就', icon: '🏆' },
    11: { name: '第十一宫', aka: '福德宫', meaning: '社交、团体、理想', icon: '🎉' },
    12: { name: '第十二宫', aka: '玄秘宫', meaning: '潜意识、灵性、隐秘', icon: '🔮' }
};

// ========== 相位数据 ==========

const ASTRO_ASPECTS = {
    conjunction: {
        name: '合相',
        angle: 0,
        orb: 10,
        meaning: '融合、强化、新的开始',
        nature: 'hard'
    },
    semisextile: {
        name: '半六分',
        angle: 30,
        orb: 2,
        meaning: '温和的激励、轻微的不适',
        nature: 'minor'
    },
    sextile: {
        name: '六分相',
        angle: 60,
        orb: 6,
        meaning: '机会、和谐、积极',
        nature: 'soft'
    },
    square: {
        name: '四分相',
        angle: 90,
        orb: 8,
        meaning: '冲突、挑战、张力',
        nature: 'hard'
    },
    trine: {
        name: '三分相',
        angle: 120,
        orb: 8,
        meaning: '和谐、顺利、天赋',
        nature: 'soft'
    },
    opposition: {
        name: '对分相',
        angle: 180,
        orb: 10,
        meaning: '对立、平衡、关系',
        nature: 'hard'
    },
    quincunx: {
        name: '梅花相位',
        angle: 150,
        orb: 3,
        meaning: '调整、适应、不协调',
        nature: 'minor'
    }
};

// ========== 宫位系统（Placidus简化版） ==========

/**
 * 计算Placidus宫位系统
 * 注意：这是简化版本，精确计算需要复杂的天文算法
 * @param {number} ascendant - 上升星座度数
 * @param {object} location - 地理位置 {latitude, longitude}
 * @returns {object} 宫位CUSP度数
 */
function calculateHouses(ascendant, location) {
    // 简化算法：基于Placidus的近似计算
    // 生产环境应使用 Swiss Ephemeris 的精确计算

    const latitude = location.latitude;
    const ramc = ascendant; // 赤经中天（简化为上升度数）

    const houses = {};

    // 各宫位的宫头（简化的Placidus计算）
    const houseFactors = {
        1: 0,
        2: 30,
        3: 60,
        4: 90,
        5: 120,
        6: 150,
        7: 180,
        8: 210,
        9: 240,
        10: 270,
        11: 300,
        12: 330
    };

    // 纬度修正
    const latFactor = Math.sin((latitude * Math.PI) / 180) * 10;

    for (let i = 1; i <= 12; i++) {
        if (i <= 6) {
            houses[i] = (ascendant + houseFactors[i] + latFactor * (i % 3)) % 360;
        } else {
            houses[i] = (ascendant + houseFactors[i] - latFactor * (i % 3)) % 360;
        }
    }

    return houses;
}

/**
 * 根据度数获取星座
 * @param {number} degree - 0-360度
 * @returns {object} {sign, degreeInSign}
 */
function getSignByDegree(degree) {
    const normalizedDegree = ((degree % 360) + 360) % 360;
    const signIndex = Math.floor(normalizedDegree / 30);
    const degreeInSign = normalizedDegree % 30;

    const signKeys = Object.keys(ASTRO_SIGNS);
    const signKey = signKeys[signIndex];

    return {
        sign: signKey,
        degreeInSign: degreeInSign,
        degree: normalizedDegree
    };
}

/**
 * 根据度数获取宫位
 * @param {number} degree - 0-360度
 * @param {object} houses - 宫位对象
 * @returns {number} 宫位数（1-12）
 */
function getHouseByDegree(degree, houses) {
    const normalizedDegree = ((degree % 360) + 360) % 360;

    for (let i = 1; i <= 12; i++) {
        const currentHouse = houses[i] % 360;
        const nextHouse = houses[(i % 12) + 1] % 360;

        if (nextHouse > currentHouse) {
            if (normalizedDegree >= currentHouse && normalizedDegree < nextHouse) {
                return i;
            }
        } else {
            // 跨越0度
            if (normalizedDegree >= currentHouse || normalizedDegree < nextHouse) {
                return i;
            }
        }
    }

    return 1; // 默认返回第一宫
}

/**
 * 计算两个行星的相位
 * @param {number} degree1 - 行星1度数
 * @param {number} degree2 - 行星2度数
 * @returns {object|null} 相位对象或null
 */
function calculateAspect(degree1, degree2) {
    const diff = Math.abs(degree1 - degree2);
    const normalizedDiff = Math.min(diff, 360 - diff);

    for (const [key, aspect] of Object.entries(ASTRO_ASPECTS)) {
        if (Math.abs(normalizedDiff - aspect.angle) <= aspect.orb) {
            return {
                type: key,
                ...aspect,
                actualAngle: normalizedDiff,
                orbDiff: Math.abs(normalizedDiff - aspect.angle)
            };
        }
    }

    return null;
}

// ========== 导出 ==========

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ASTRO_CONSTANTS,
        ASTRO_PLANETS,
        ASTRO_SIGNS,
        ASTRO_HOUSES,
        ASTRO_ASPECTS,
        calculateHouses,
        getSignByDegree,
        getHouseByDegree,
        calculateAspect
    };
}

// 浏览器环境：暴露数据到全局
if (typeof window !== 'undefined') {
    // 暴露常量
    window.ASTRO_CONSTANTS = ASTRO_CONSTANTS;
    window.ASTRO_PLANETS = ASTRO_PLANETS;
    window.ASTRO_SIGNS = ASTRO_SIGNS;
    window.ASTRO_HOUSES = ASTRO_HOUSES;
    window.ASTRO_ASPECTS = ASTRO_ASPECTS;

    // 暴露函数
    window.calculateHouses = calculateHouses;
    window.getSignByDegree = getSignByDegree;
    window.getHouseByDegree = getHouseByDegree;
    window.calculateAspect = calculateAspect;
}
