/**
 * 星语运势计算系统
 * 基于传统天文历法的运势计算逻辑
 * 注意：基础常量和辅助函数定义在 shared-metadata.js 中
 */

// ============================================
// 星座运势计算
// ============================================

/**
 * 计算星座运势
 * @param {string} zodiac - 星座名称
 * @param {Date} birthDate - 出生日期
 * @param {Date} targetDate - 目标日期
 * @returns {object} 运势数据
 */
function calcZodiacFortune(zodiac, birthDate, targetDate) {
    const ganzhi = getGanZhi(targetDate);

    // 基础分：日干支
    const dayGanWuxing = GAN_ELEMENT[ganzhi.day.gan];
    const zodiacElement = getElementByZodiac(zodiac);

    // 星座与当前日干五行的关系
    let baseScore = calcWuxingScore(zodiacElement, dayGanWuxing);

    // 日期影响（月初、月中、月末）
    const dayOfMonth = targetDate.getDate();
    if (dayOfMonth <= 10) baseScore += 5;
    else if (dayOfMonth >= 20) baseScore += 5;

    // 星期影响
    const dayOfWeek = targetDate.getDay();
    const weekdayBonus = [0, 3, 5, 7, 6, 4, 2][dayOfWeek]; // 周三最好
    baseScore += weekdayBonus;

    // 生成分类运势
    const categories = {
        love: {
            name: '爱情',
            icon: 'heart',
            score: normalizeScore(baseScore + randomRange(-10, 15)),
            description: getZodiacAdvice('love', baseScore)
        },
        career: {
            name: '事业',
            icon: 'briefcase',
            score: normalizeScore(baseScore + randomRange(-5, 10)),
            description: getZodiacAdvice('career', baseScore)
        },
        wealth: {
            name: '财运',
            icon: 'coin',
            score: normalizeScore(baseScore + randomRange(-15, 10)),
            description: getZodiacAdvice('wealth', baseScore)
        },
        health: {
            name: '健康',
            icon: 'aid',
            score: normalizeScore(baseScore + randomRange(-5, 10)),
            description: getZodiacAdvice('health', baseScore)
        },
        study: {
            name: '学业',
            icon: 'book',
            score: normalizeScore(baseScore + randomRange(-10, 15)),
            description: getZodiacAdvice('study', baseScore)
        }
    };

    // 总分
    const overallScore = Math.round(Object.values(categories).reduce((sum, cat) => sum + cat.score, 0) / 5);

    // 幸运指南
    const lucky = {
        color: getLuckyColor(zodiac, targetDate),
        number: getLuckyNumber(birthDate, targetDate),
        direction: getLuckyDirection(zodiac, targetDate)
    };

    return {
        symbol: ZODIAC_SYMBOLS[zodiac] || '⭐',
        name: zodiac,
        score: overallScore,
        categories,
        lucky,
        advice: getOverallAdvice(overallScore)
    };
}

// ============================================
// 生肖运势计算
// ============================================

/**
 * 计算生肖运势
 * @param {string} chineseZodiac - 生肖名称
 * @param {Date} birthDate - 出生日期
 * @param {Date} targetDate - 目标日期
 * @returns {object} 运势数据
 */
function calcChineseZodiacFortune(chineseZodiac, birthDate, targetDate) {
    const ganzhi = getGanZhi(targetDate);
    const animal = chineseZodiac.replace(/[🐭🐮🐯🐰🐲🐍🐴🐑🐵🐔🐶🐷]/gu, '');

    // 获取年份地支
    const yearZhi = ganzhi.year.zhi;

    // 生肖与年份的关系
    let baseScore = 70;

    // 三合：加分
    if (SAN_HE[animal] && SAN_HE[animal].includes(ZODIAC_ANIMALS[yearZhi].replace(/[^\u4e00-\u9fa5]/g, ''))) {
        baseScore += 20;
    }
    // 六冲：减分
    else if (LIU_CHONG[animal] === ZODIAC_ANIMALS[yearZhi].replace(/[^\u4e00-\u9fa5]/g, '')) {
        baseScore -= 15;
    }

    // 天干五行影响
    const yearGanWuxing = GAN_ELEMENT[ganzhi.year.gan];
    const animalWuxing = getAnimalWuxing(animal);
    baseScore += calcWuxingScore(animalWuxing, yearGanWuxing) - 50;

    // 生成分类运势
    const categories = {
        love: {
            name: '爱情',
            icon: 'heart',
            score: normalizeScore(baseScore + randomRange(-10, 15)),
            description: getChineseZodiacAdvice('love', baseScore)
        },
        career: {
            name: '事业',
            icon: 'briefcase',
            score: normalizeScore(baseScore + randomRange(-5, 10)),
            description: getChineseZodiacAdvice('career', baseScore)
        },
        wealth: {
            name: '财运',
            icon: 'coin',
            score: normalizeScore(baseScore + randomRange(-15, 10)),
            description: getChineseZodiacAdvice('wealth', baseScore)
        },
        health: {
            name: '健康',
            icon: 'aid',
            score: normalizeScore(baseScore + randomRange(-5, 10)),
            description: getChineseZodiacAdvice('health', baseScore)
        },
        study: {
            name: '学业',
            icon: 'book',
            score: normalizeScore(baseScore + randomRange(-10, 15)),
            description: getChineseZodiacAdvice('study', baseScore)
        }
    };

    const overallScore = Math.round(Object.values(categories).reduce((sum, cat) => sum + cat.score, 0) / 5);

    const lucky = {
        color: getLuckyColor(animal, targetDate),
        number: getLuckyNumber(birthDate, targetDate),
        direction: getLuckyDirection(animal, targetDate)
    };

    return {
        symbol: CHINESE_ZODIAC_SYMBOLS[chineseZodiac] || '🐲',
        name: chineseZodiac,
        score: overallScore,
        categories,
        lucky,
        advice: getOverallAdvice(overallScore)
    };
}

// ============================================
// 每日运势计算
// ============================================

/**
 * 计算每日运势
 * @param {Date} birthDate - 出生日期
 * @param {Date} targetDate - 目标日期
 * @returns {object} 运势数据
 */
function calcDailyFortune(birthDate, targetDate) {
    const ganzhi = getGanZhi(targetDate);
    const zodiac = getZodiacSign(birthDate.getMonth() + 1, birthDate.getDate());
    const chineseZodiac = getChineseZodiac(birthDate.getFullYear()).replace(/[^\u4e00-\u9fa5]/g, '');

    // 综合星座和生肖的五行
    const zodiacElement = getElementByZodiac(zodiac);
    const animalWuxing = getAnimalWuxing(chineseZodiac);

    // 日干五行
    const dayGanWuxing = GAN_ELEMENT[ganzhi.day.gan];

    // 计算综合得分
    let baseScore = 60;
    baseScore += calcWuxingScore(zodiacElement, dayGanWuxing) - 50;
    baseScore += calcWuxingScore(animalWuxing, dayGanWuxing) - 50;
    baseScore = baseScore / 2 + 10; // 平均并调整

    // 日期影响
    const dayOfMonth = targetDate.getDate();
    if ([1, 11, 21].includes(dayOfMonth)) baseScore += 5; // 换日

    // 生成分类运势
    const categories = {
        love: { score: normalizeScore(baseScore + randomRange(-8, 12)), icon: 'heart', name: '爱情' },
        career: { score: normalizeScore(baseScore + randomRange(-5, 10)), icon: 'briefcase', name: '事业' },
        wealth: { score: normalizeScore(baseScore + randomRange(-12, 8)), icon: 'coin', name: '财运' },
        health: { score: normalizeScore(baseScore + randomRange(-5, 10)), icon: 'aid', name: '健康' },
        study: { score: normalizeScore(baseScore + randomRange(-8, 12)), icon: 'book', name: '学业' }
    };

    const overallScore = Math.round(Object.values(categories).reduce((sum, cat) => sum + cat.score, 0) / 5);

    const lucky = {
        color: ['红色', '蓝色', '绿色', '黄色', '紫色', '金色'][Math.floor(Math.random() * 6)],
        number: Math.floor(Math.random() * 9) + 1,
        direction: ['东方', '南方', '西方', '北方'][Math.floor(Math.random() * 4)]
    };

    return {
        birthDate,
        zodiac,
        chineseZodiac,
        overallScore: normalizeScore(overallScore),
        categories,
        lucky,
        stars: '★'.repeat(Math.round(overallScore / 20)) + '☆'.repeat(5 - Math.round(overallScore / 20))
    };
}

// ============================================
// 建议函数
// ============================================

/**
 * 获取星座建议
 * @param {string} category - 分类
 * @param {number} score - 得分
 * @returns {string} 建议
 */
function getZodiacAdvice(category, score) {
    const advices = {
        love: score >= 80 ? '感情运势旺，适合表达心意' : score >= 60 ? '感情平稳，保持沟通' : '注意情绪，避免冲突',
        career: score >= 80 ? '事业顺利，把握机会' : score >= 60 ? '工作平稳，稳步前进' : '谨慎行事，避免冲动',
        wealth: score >= 80 ? '财运亨通，可适当投资' : score >= 60 ? '财运平稳，宜守不宜攻' : '注意开支，节约为上',
        health: score >= 80 ? '精力充沛，状态良好' : score >= 60 ? '健康状况佳，注意休息' : '注意休息，避免劳累',
        study: score >= 80 ? '思维敏捷，学习效率高' : score >= 60 ? '学习平稳，需要专注' : '调整状态，提高效率'
    };
    return advices[category] || '运势平稳';
}

/**
 * 获取生肖建议
 * @param {string} category - 分类
 * @param {number} score - 得分
 * @returns {string} 建议
 */
function getChineseZodiacAdvice(category, score) {
    return getZodiacAdvice(category, score);
}
