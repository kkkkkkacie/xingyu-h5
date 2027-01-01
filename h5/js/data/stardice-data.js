/**
 * 星语App - 星骰测算功能
 * 基于占星学原理的骰子占卜工具
 * 版本: 1.0.0
 * 更新: 2026-03-17
 */

// ========== 行星数据 (12个) ==========

const STARDICE_PLANETS = {
    sun: {
        name: '太阳',
        symbol: '☉',
        element: '火',
        meaning: '自我意识、核心能量、创造力、领导力',
        keywords: ['自我', '活力', '表现', '认同', '意志'],
        question: '问题的核心是什么？',
        positive: '自信、积极、有领导力',
        negative: '自负、固执、需要关注'
    },
    moon: {
        name: '月亮',
        symbol: '☽',
        element: '水',
        meaning: '情感、潜意识、直觉、安全感',
        keywords: ['情感', '直觉', '本能', '情绪', '内在'],
        question: '你的内心感受如何？',
        positive: '敏感、有同理心、直觉强',
        negative: '情绪化、缺乏安全感'
    },
    mercury: {
        name: '水星',
        symbol: '☿',
        element: '风',
        meaning: '思维、沟通、学习、信息',
        keywords: ['沟通', '思考', '学习', '信息', '逻辑'],
        question: '如何沟通和思考？',
        positive: '机智、善于表达、学习快',
        negative: '焦虑、善变、浅薄'
    },
    venus: {
        name: '金星',
        symbol: '♀',
        element: '土',
        meaning: '爱情、美、价值、和谐',
        keywords: ['爱情', '美感', '价值', '和谐', '吸引'],
        question: '你真正渴望什么？',
        positive: '有魅力、善于社交、有审美',
        negative: '虚荣、依赖、优柔寡断'
    },
    mars: {
        name: '火星',
        symbol: '♂',
        element: '火',
        meaning: '行动、欲望、冲动、竞争',
        keywords: ['行动', '欲望', '冲动', '竞争', '能量'],
        question: '你应该采取什么行动？',
        positive: '勇敢、果断、有冲劲',
        negative: '冲动、易怒、好斗'
    },
    jupiter: {
        name: '木星',
        symbol: '♃',
        element: '火',
        meaning: '扩张、成长、运气、智慧',
        keywords: ['扩张', '成长', '幸运', '智慧', '信念'],
        question: '如何扩大和成长？',
        positive: '乐观、慷慨、有远见',
        negative: '过度、浪费、盲目乐观'
    },
    saturn: {
        name: '土星',
        symbol: '♄',
        element: '土',
        meaning: '限制、责任、纪律、考验',
        keywords: ['限制', '责任', '纪律', '考验', '成熟'],
        question: '需要承担什么责任？',
        positive: '自律、可靠、有耐心',
        negative: '压抑、恐惧、僵化'
    },
    uranus: {
        name: '天王星',
        symbol: '♅',
        element: '风',
        meaning: '变革、创新、自由、意外',
        keywords: ['变革', '创新', '自由', '意外', '独立'],
        question: '如何改变现状？',
        positive: '独立、创新、有远见',
        negative: '叛逆、不稳定、古怪'
    },
    neptune: {
        name: '海王星',
        symbol: '♆',
        element: '水',
        meaning: '梦想、幻想、灵性、模糊',
        keywords: ['梦想', '幻想', '灵性', '模糊', '直觉'],
        question: '你的理想是什么？',
        positive: '有想象力、有同情心、艺术天赋',
        negative: '逃避、欺骗、困惑'
    },
    pluto: {
        name: '冥王星',
        symbol: '♇',
        element: '水',
        meaning: '转化、重生、权力、深层',
        keywords: ['转化', '重生', '权力', '深层', '秘密'],
        question: '什么需要转化？',
        positive: '有洞察力、坚韧、再生力',
        negative: '控制欲、嫉妒、破坏性'
    },
    'north-node': {
        name: '北交点',
        symbol: '☊',
        element: '火',
        meaning: '人生方向、成长目标、新课题',
        keywords: ['方向', '目标', '成长', '未来', '挑战'],
        question: '你应该朝什么方向前进？',
        positive: '明确目标、积极成长',
        negative: '迷失方向、逃避挑战'
    },
    'south-node': {
        name: '南交点',
        symbol: '☋',
        element: '土',
        meaning: '过去经验、舒适区、需要释放',
        keywords: ['过去', '经验', '舒适区', '释放', '模式'],
        question: '你需要放下什么？',
        positive: '利用过去经验',
        negative: '固守旧模式、难以改变'
    }
};

// ========== 星座数据 (12个) ==========

const STARDICE_SIGNS = {
    aries: {
        name: '白羊座',
        symbol: '♈',
        element: '火',
        mode: '基本',
        meaning: '主动、直接、冲动',
        keywords: ['开始', '行动', '直接', '冲动', '勇敢'],
        style: '以主动直接的方式'
    },
    taurus: {
        name: '金牛座',
        symbol: '♉',
        element: '土',
        mode: '固定',
        meaning: '稳定、务实、坚持',
        keywords: ['稳定', '务实', '坚持', '享受', '固执'],
        style: '以稳定务实的方式'
    },
    gemini: {
        name: '双子座',
        symbol: '♊',
        element: '风',
        mode: '变动',
        meaning: '灵活、好奇、多变',
        keywords: ['灵活', '好奇', '沟通', '多变', '学习'],
        style: '以灵活多变的方式'
    },
    cancer: {
        name: '巨蟹座',
        symbol: '♋',
        element: '水',
        mode: '基本',
        meaning: '敏感、保护、情感',
        keywords: ['敏感', '保护', '情感', '家庭', '直觉'],
        style: '以情感化的方式'
    },
    leo: {
        name: '狮子座',
        symbol: '♌',
        element: '火',
        mode: '固定',
        meaning: '自信、创造、表现',
        keywords: ['自信', '创造', '表现', '慷慨', '骄傲'],
        style: '以自信表现的方式'
    },
    virgo: {
        name: '处女座',
        symbol: '♍',
        element: '土',
        mode: '变动',
        meaning: '分析、服务、完美',
        keywords: ['分析', '服务', '完美', '细节', '挑剔'],
        style: '以细致分析的方式'
    },
    libra: {
        name: '天秤座',
        symbol: '♎',
        element: '风',
        mode: '基本',
        meaning: '平衡、和谐、关系',
        keywords: ['平衡', '和谐', '关系', '美感', '犹豫'],
        style: '以寻求平衡的方式'
    },
    scorpio: {
        name: '天蝎座',
        symbol: '♏',
        element: '水',
        mode: '固定',
        meaning: '深入、转化、激情',
        keywords: ['深入', '转化', '激情', '秘密', '控制'],
        style: '以深入探求的方式'
    },
    sagittarius: {
        name: '射手座',
        symbol: '♐',
        element: '火',
        mode: '变动',
        meaning: '探索、自由、乐观',
        keywords: ['探索', '自由', '乐观', '哲学', '冒险'],
        style: '以探索发现的方式'
    },
    capricorn: {
        name: '摩羯座',
        symbol: '♑',
        element: '土',
        mode: '基本',
        meaning: '野心、纪律、成就',
        keywords: ['野心', '纪律', '成就', '责任', '保守'],
        style: '以有纪律的方式'
    },
    aquarius: {
        name: '水瓶座',
        symbol: '♒',
        element: '风',
        mode: '固定',
        meaning: '独立、创新、人道',
        keywords: ['独立', '创新', '人道', '友情', '叛逆'],
        style: '以创新独立的方式'
    },
    pisces: {
        name: '双鱼座',
        symbol: '♓',
        element: '水',
        mode: '变动',
        meaning: '梦幻、同情、灵性',
        keywords: ['梦幻', '同情', '灵性', '艺术', '逃避'],
        style: '以灵感直觉的方式'
    }
};

// ========== 宫位数据 (12个) ==========

const STARDICE_HOUSES = {
    1: {
        name: '第一宫',
        aka: '命宫',
        icon: 'user',
        meaning: '自我形象、外貌、性格、生命态度',
        areas: ['个人', '形象', '性格', '外貌', '起点'],
        focus: '关注你自己的表现和态度'
    },
    2: {
        name: '第二宫',
        aka: '财帛宫',
        icon: 'coin',
        meaning: '金钱、价值观、物质资源、收入',
        areas: ['金钱', '价值观', '收入', '物质', '资产'],
        focus: '关注你的财务和价值观'
    },
    3: {
        name: '第三宫',
        aka: '兄弟宫',
        icon: 'book',
        meaning: '沟通、学习、兄弟姐妹、短途旅行',
        areas: ['沟通', '学习', '兄弟', '邻里', '信息'],
        focus: '关注你的沟通和学习方式'
    },
    4: {
        name: '第四宫',
        aka: '家庭宫',
        icon: 'home',
        meaning: '家庭、家园、根基、私人生活',
        areas: ['家庭', '家园', '根基', '父母', '隐私'],
        focus: '关注你的家庭和内在安全感'
    },
    5: {
        name: '第五宫',
        aka: '子女宫',
        icon: 'heart',
        meaning: '爱情、创作、娱乐、子女、投机',
        areas: ['爱情', '创作', '娱乐', '子女', '恋爱'],
        focus: '关注你的快乐和创造表达'
    },
    6: {
        name: '第六宫',
        aka: '奴仆宫',
        icon: 'aid',
        meaning: '工作、健康、服务、日常事务',
        areas: ['工作', '健康', '服务', '日常', '习惯'],
        focus: '关注你的工作和健康状态'
    },
    7: {
        name: '第七宫',
        aka: '伴侣宫',
        icon: 'heart',
        meaning: '伴侣、合作、婚姻、公开对手',
        areas: ['伴侣', '合作', '婚姻', '关系', '对手'],
        focus: '关注你的人际关系和合作'
    },
    8: {
        name: '第八宫',
        aka: '疾厄宫',
        icon: 'refresh',
        meaning: '共享资源、性、转化、神秘',
        areas: ['共享', '性', '转化', '债务', '深层'],
        focus: '关注深层的转化和共享'
    },
    9: {
        name: '第九宫',
        aka: '迁移宫',
        icon: 'compass',
        meaning: '高等教育、旅行、哲学、宗教',
        areas: ['教育', '旅行', '哲学', '宗教', '远见'],
        focus: '关注你的信念和探索方向'
    },
    10: {
        name: '第十宫',
        aka: '官禄宫',
        icon: 'star',
        meaning: '事业、名誉、社会地位、成就',
        areas: ['事业', '名誉', '地位', '成就', '目标'],
        focus: '关注你的事业和人生目标'
    },
    11: {
        name: '第十一宫',
        aka: '福德宫',
        icon: 'star',
        meaning: '社交、团体、理想、朋友',
        areas: ['社交', '团体', '理想', '朋友', '希望'],
        focus: '关注你的社交和未来规划'
    },
    12: {
        name: '第十二宫',
        aka: '玄秘宫',
        icon: 'star',
        meaning: '潜意识、灵性、隐秘事物、牺牲',
        areas: ['潜意识', '灵性', '隐秘', '牺牲', '业力'],
        focus: '关注你的内在和灵性成长'
    }
};

// ========== 快速解读生成器 ==========

/**
 * 生成星骰解读
 * @param {string} planetKey - 行星键名
 * @param {string} signKey - 星座键名
 * @param {number} house - 宫位数
 * @returns {object} 解读结果
 */
function generateStardiceInterpretation(planetKey, signKey, house) {
    const planet = STARDICE_PLANETS[planetKey];
    const sign = STARDICE_SIGNS[signKey];
    const houseInfo = STARDICE_HOUSES[house];

    // 生成基础解读
    const basicReading = `${planet.name}${sign.name}${houseInfo.name}`;

    // 生成详细解读（增强版）
    const detailedReading = generateDetailedReading(planet, sign, houseInfo);

    // 生成建议
    const advice = generateAdvice(planet, sign, houseInfo);

    // 生成关键词
    const keywords = [...planet.keywords.slice(0, 2), ...sign.keywords.slice(0, 2), ...houseInfo.areas.slice(0, 2)];

    return {
        planet: planet,
        sign: sign,
        house: houseInfo,
        combination: basicReading,
        detailed: detailedReading,
        advice: advice,
        keywords: keywords
    };
}

/**
 * 生成详细解读（增强版）
 */
function generateDetailedReading(planet, sign, houseInfo) {
    // 行星在星座的表现
    const planetInSign = getPlanetInSignReading(planet, sign);

    // 行星在宫位的表现
    const planetInHouse = getPlanetInHouseReading(planet, houseInfo);

    // 组合解读
    const combination = getCombinationReading(planet, sign, houseInfo);

    return `
        <div class="reading-section">
            <strong>【行星能量】${planet.symbol} ${planet.name}</strong><br>
            ${planet.meaning}。${planet.question}
        </div>
        <div class="reading-section">
            <strong>【表现形式】${sign.symbol} ${sign.name}</strong><br>
            ${sign.meaning}。这股能量会${sign.style}展现出来。
        </div>
        <div class="reading-section">
            <strong>【影响领域】${houseInfo.icon} ${houseInfo.aka}</strong><br>
            ${houseInfo.meaning}。${houseInfo.focus}。
        </div>
        <div class="reading-section">
            <strong>【组合解读】</strong><br>
            ${planetInSign}<br>
            ${planetInHouse}<br>
            ${combination}
        </div>
    `;
}

/**
 * 获取行星在星座的解读
 */
function getPlanetInSignReading(planet, sign) {
    // 检查行星是否在庙旺星座
    const dignities = {
        sun: ['leo', 'aries'],
        moon: ['cancer', 'taurus'],
        mercury: ['gemini', 'virgo'],
        venus: ['taurus', 'libra', 'pisces'],
        mars: ['aries', 'scorpio', 'capricorn'],
        jupiter: ['sagittarius', 'pisces', 'cancer'],
        saturn: ['capricorn', 'aquarius', 'libra']
    };

    const planetKey = Object.keys(STARDICE_PLANETS).find(k => STARDICE_PLANETS[k].name === planet.name);
    const isDignified = dignities[planetKey]?.includes(
        Object.keys(STARDICE_SIGNS).find(k => STARDICE_SIGNS[k].name === sign.name)
    );

    if (isDignified) {
        return `${planet.name}在${sign.name}处于有利位置，能量表达顺畅，${planet.keywords[0]}的特质能够${sign.style}得到充分发挥。`;
    }

    // 检查元素匹配
    if (planet.element === sign.element) {
        return `${planet.name}与${sign.name}元素相合（同为${sign.element}元素），${planet.keywords[0]}的能量能够自然流动。`;
    }

    return `${planet.name}的${planet.keywords[0]}能量，通过${sign.name}的${sign.keywords[0]}特质表达出来。`;
}

/**
 * 获取行星在宫位的解读
 */
function getPlanetInHouseReading(planet, houseInfo) {
    const readings = {
        sun: `在${houseInfo.aka}事务中，你需要展现自我、发挥领导力，${houseInfo.areas[0]}是你发光的领域。`,
        moon: `${houseInfo.aka}与你的情感安全感密切相关，在这里你需要倾听内心的声音，关注${houseInfo.areas[0]}。`,
        mercury: `在${houseInfo.aka}方面，沟通、学习和信息收集很重要，${houseInfo.areas[0]}需要你的理性分析。`,
        venus: `${houseInfo.aka}涉及你的价值和关系，在${houseInfo.areas[0]}方面寻求和谐与美好是关键。`,
        mars: `在${houseInfo.aka}领域，你需要采取行动、投入能量，${houseInfo.areas[0]}是你展现勇气的地方。`,
        jupiter: `${houseInfo.aka}带来成长和扩张的机会，在${houseInfo.areas[0]}方面保持乐观会有收获。`,
        saturn: `${houseInfo.aka}需要你承担责任、建立纪律，${houseInfo.areas[0]}的挑战会带来成熟。`,
        uranus: `${houseInfo.aka}领域会有意想不到的变化，在${houseInfo.areas[0]}方面保持开放心态。`,
        neptune: `${houseInfo.aka}与你的梦想和灵性相关，在${houseInfo.areas[0]}方面信任你的直觉。`,
        pluto: `${houseInfo.aka}涉及深层的转化，在${houseInfo.areas[0]}方面需要面对并释放旧的能量。`,
        'north-node': `${houseInfo.aka}是你成长的direction，在${houseInfo.areas[0]}方面需要勇敢迈出舒适区。`,
        'south-node': `${houseInfo.aka}连接你的过去经验，在${houseInfo.areas[0]}方面需要注意不要重复旧模式。`
    };

    const planetKey =
        planet.name === '北交点'
            ? 'north-node'
            : planet.name === '南交点'
              ? 'south-node'
              : Object.keys(STARDICE_PLANETS).find(k => STARDICE_PLANETS[k].name === planet.name);

    return readings[planetKey] || `${planet.name}在${houseInfo.aka}，关注${houseInfo.areas[0]}。`;
}

/**
 * 获取组合解读
 */
function getCombinationReading(planet, sign, houseInfo) {
    // 基于行星的问题导向解读
    const questionGuidance = `面对你心中的疑问，${planet.name}提示你要关注"${planet.question}"这个问题。`;

    // 基于星座的行动建议
    const actionGuidance = `在行动上，${sign.name}的${sign.keywords[0]}特质建议你${sign.style}处理事情。`;

    // 基于宫位的焦点
    const focusGuidance = `当前的能量焦点在${houseInfo.aka}，${houseInfo.focus}。`;

    return `${questionGuidance} ${actionGuidance} ${focusGuidance}`;
}

/**
 * 生成建议（增强版）
 */
function generateAdvice(planet, sign, houseInfo) {
    const advices = {
        sun: [
            `在${houseInfo.aka}相关的事务中，以${sign.style}展现自我，发挥你的${planet.keywords[0]}特质。`,
            `关注你在${houseInfo.areas[0]}方面的核心需求，${sign.keywords[0]}是关键。保持自信但避免${planet.negative}。`
        ],
        moon: [
            `倾听你关于${houseInfo.areas[0]}的内心感受，${sign.style}处理会让你更安心。`,
            `在${houseInfo.aka}方面，重视你的直觉和情感需求。你的${planet.keywords[0]}正在指引你。`
        ],
        mercury: [
            `通过${sign.keywords[0]}的方式沟通，特别是关于${houseInfo.areas[0]}的话题。`,
            `收集${houseInfo.areas[0]}相关的信息，以${sign.style}分析会很有帮助。保持理性思考。`
        ],
        venus: [
            `在${houseInfo.aka}方面，以${sign.style}追求和谐与美好。你的${planet.keywords[0]}会带来吸引力。`,
            `关注你在${houseInfo.areas[0]}方面的真正价值，用${sign.keywords[0]}的方式表达你的感受。`
        ],
        mars: [
            `在${houseInfo.aka}相关事务上，以${sign.style}采取行动。将你的${planet.keywords[0]}能量用于${houseInfo.areas[0]}。`,
            `勇敢但不要冲动，${sign.name}提醒你要${sign.keywords[0]}。`
        ],
        jupiter: [
            `在${houseInfo.aka}领域，以${sign.style}寻求成长和扩张。保持${planet.keywords[0]}的心态。`,
            `${houseInfo.areas[0]}方面有幸运的机会，但也要避免${planet.negative}。`
        ],
        saturn: [
            `在${houseInfo.aka}方面需要建立纪律，以${sign.style}承担责任。${planet.keywords[0]}是你的功课。`,
            `面对${houseInfo.areas[0]}的挑战，${sign.keywords[0]}的态度会帮助你成熟。耐心是关键。`
        ],
        uranus: [
            `在${houseInfo.aka}方面寻求改变，以${sign.style}突破现状。拥抱${planet.keywords[0]}。`,
            `在${houseInfo.areas[0]}领域尝试创新，保持开放心态面对意想不到的变化。`
        ],
        neptune: [
            `在${houseInfo.aka}方面保持理想，但要以${sign.style}面对现实。相信你的${planet.keywords[0]}。`,
            `关于${houseInfo.areas[0]}，信任你的直觉和灵感，但也要避免${planet.negative}。`
        ],
        pluto: [
            `在${houseInfo.aka}领域寻求深层转化，以${sign.style}面对重生。${planet.keywords[0]}是力量所在。`,
            `在${houseInfo.areas[0]}方面，放手旧的，迎接新的开始。转化虽然深刻但会有新生。`
        ],
        'north-node': [
            `朝着${houseInfo.aka}方向成长，以${sign.style}迎接新的挑战。这是你的${planet.keywords[0]}方向。`,
            `在${houseInfo.areas[0]}方面，走出舒适区，拥抱新的可能性。`
        ],
        'south-node': [
            `在${houseInfo.aka}方面，注意不要陷入旧的${sign.keywords[0]}模式。${planet.keywords[0]}需要释放。`,
            `关于${houseInfo.areas[0]}，善用过去的经验但不要被其束缚。`
        ]
    };

    const planetKey =
        planet.name === '北交点'
            ? 'north-node'
            : planet.name === '南交点'
              ? 'south-node'
              : Object.keys(STARDICE_PLANETS).find(k => STARDICE_PLANETS[k].name === planet.name);

    const planetAdvices = advices[planetKey];

    return planetAdvices
        ? planetAdvices[Math.floor(Math.random() * planetAdvices.length)]
        : `在${houseInfo.aka}相关事务上，${planet.keywords[0]}以${sign.style}处理。`;
}

// ========== 导出 ==========

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        STARDICE_PLANETS,
        STARDICE_SIGNS,
        STARDICE_HOUSES,
        generateStardiceInterpretation
    };
}
