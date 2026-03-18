/**
 * 星语运势模块 (Xingyu.Fortune)
 * 完全独立的运势计算模块，不影响其他功能
 */
var Xingyu = Xingyu || {};

Xingyu.Fortune = (function() {
    'use strict';

    // ============================================
    // 私有常量（仅本模块使用）
    // ============================================
    const GAN_WUXING = {
        '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
        '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
    };

    const ZHI_WUXING = {
        '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火',
        '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水'
    };

    // ============================================
    // 辅助函数（使用 Xingyu.Core）
    // ============================================

    function getGanZhi(date) {
        const Core = Xingyu.Core;
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();

        const baseYear = 2024;
        const offset = year - baseYear;

        const yearGanIndex = ((offset % 10) + 10) % 10;
        const yearZhiIndex = ((offset % 12) + 12) % 12;
        const yearGan = Core.TIAN_GAN[yearGanIndex];
        const yearZhi = Core.DI_ZHI[yearZhiIndex];

        const monthZhiIndex = (month + 1) % 12;
        const monthZhi = Core.DI_ZHI[(monthZhiIndex + 2) % 12];
        const monthGan = Core.TIAN_GAN[(yearGanIndex * 2 + month) % 10];

        const days = Math.floor(date.getTime() / 86400000);
        const dayGan = Core.TIAN_GAN[days % 10];
        const dayZhi = Core.DI_ZHI[days % 12];

        return {
            year: { gan: yearGan, zhi: yearZhi, ganzhi: yearGan + yearZhi },
            month: { gan: monthGan, zhi: monthZhi, ganzhi: monthGan + monthZhi },
            day: { gan: dayGan, zhi: dayZhi, ganzhi: dayGan + dayZhi }
        };
    }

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

    function getChineseZodiacAdvice(category, score) {
        return getZodiacAdvice(category, score);
    }

    // ============================================
    // 计算每日运势
    // ============================================

    function calcDailyFortune(birthDate, targetDate) {
        const Core = Xingyu.Core;
        const ganzhi = getGanZhi(targetDate);
        const zodiac = Core.getZodiacSign(birthDate.getMonth() + 1, birthDate.getDate());
        const chineseZodiac = Core.getChineseZodiac(birthDate.getFullYear()).replace(/[^\u4e00-\u9fa5]/g, '');

        const zodiacElement = Core.getElementByZodiac(zodiac);
        const animalWuxing = Core.getAnimalWuxing(chineseZodiac);
        const dayGanWuxing = GAN_WUXING[ganzhi.day.gan];

        let baseScore = 60;
        baseScore += Core.calcWuxingScore(zodiacElement, dayGanWuxing) - 50;
        baseScore += Core.calcWuxingScore(animalWuxing, dayGanWuxing) - 50;
        baseScore = baseScore / 2 + 10;

        const dayOfMonth = targetDate.getDate();
        if ([1, 11, 21].includes(dayOfMonth)) baseScore += 5;

        const categories = {
            love: { score: Core.normalizeScore(baseScore + Core.randomRange(-8, 12)), icon: '💕', name: '爱情' },
            career: { score: Core.normalizeScore(baseScore + Core.randomRange(-5, 10)), icon: '💼', name: '事业' },
            wealth: { score: Core.normalizeScore(baseScore + Core.randomRange(-12, 8)), icon: '💰', name: '财运' },
            health: { score: Core.normalizeScore(baseScore + Core.randomRange(-5, 10)), icon: '❤️', name: '健康' },
            study: { score: Core.normalizeScore(baseScore + Core.randomRange(-8, 12)), icon: '📚', name: '学业' },
            social: { score: Core.normalizeScore(baseScore + Core.randomRange(-10, 10)), icon: '👥', name: '人际' },
            peach: { score: Core.normalizeScore(baseScore + Core.randomRange(-10, 15)), icon: '🌸', name: '桃花' }
        };

        const overallScore = Math.round(Object.values(categories).reduce((sum, cat) => sum + cat.score, 0) / 7);

        // 基于干支计算幸运元素
        const dayGan = ganzhi.day.gan;
        const dayZhi = ganzhi.day.zhi;
        const dayZhiWuxing = ZHI_WUXING[dayZhi];

        // 幸运颜色：根据日干五行
        const wuxingColors = {
            '木': '绿色',
            '火': '红色',
            '土': '黄色',
            '金': '白色',
            '水': '蓝色'
        };

        // 幸运数字：根据日干地支计算
        const ganIndex = GAN_WUXING ? Object.keys(GAN_WUXING).indexOf(dayGan) : 0;
        const zhiIndex = dayZhi ? Core.DI_ZHI.indexOf(dayZhi) : 0;
        const luckyNumber = ((ganIndex + 1) * (zhiIndex + 1)) % 9 + 1;

        // 幸运方位：根据日支地支
        const zhiDirections = {
            '子': '正北', '丑': '东北', '寅': '东北', '卯': '正东',
            '辰': '东南', '巳': '东南', '午': '正南', '未': '西南',
            '申': '西南', '酉': '正西', '戌': '西北', '亥': '西北'
        };

        const lucky = {
            color: wuxingColors[dayGanWuxing] || '红色',
            number: luckyNumber,
            direction: zhiDirections[dayZhi] || '东方'
        };

        // 计算时辰运势
        const hourlyFortune = calcHourlyFortune(baseScore, ganzhi);

        // 计算宜忌事项
        const yiji = calcYiJi(ganzhi, dayGanWuxing);

        // 生成详细建议
        const detailedAdvice = generateDetailedAdvice(categories, overallScore, dayGanWuxing);

        return {
            birthDate,
            zodiac,
            chineseZodiac,
            overallScore: Core.normalizeScore(overallScore),
            categories,
            lucky,
            hourlyFortune,
            yiji,
            detailedAdvice,
            stars: '★'.repeat(Math.round(overallScore / 20)) + '☆'.repeat(5 - Math.round(overallScore / 20))
        };
    }

    // ============================================
    // 计算时辰运势
    // ============================================

    function calcHourlyFortune(baseScore, ganzhi) {
        const hours = [
            { name: '子时', range: '23:00-01:00', zhi: '子' },
            { name: '丑时', range: '01:00-03:00', zhi: '丑' },
            { name: '寅时', range: '03:00-05:00', zhi: '寅' },
            { name: '卯时', range: '05:00-07:00', zhi: '卯' },
            { name: '辰时', range: '07:00-09:00', zhi: '辰' },
            { name: '巳时', range: '09:00-11:00', zhi: '巳' },
            { name: '午时', range: '11:00-13:00', zhi: '午' },
            { name: '未时', range: '13:00-15:00', zhi: '未' },
            { name: '申时', range: '15:00-17:00', zhi: '申' },
            { name: '酉时', range: '17:00-19:00', zhi: '酉' },
            { name: '戌时', range: '19:00-21:00', zhi: '戌' },
            { name: '亥时', range: '21:00-23:00', zhi: '亥' }
        ];

        return hours.map(hour => {
            // 时支与日支的关系
            const dayZhi = ganzhi.day.zhi;
            const hourWuxing = ZHI_WUXING[hour.zhi];
            const dayWuxing = ZHI_WUXING[dayZhi];

            let score = baseScore;
            const Core = Xingyu.Core;

            // 相生加分
            if (Core.WUXING_SHENG[dayWuxing] === hourWuxing) {
                score += 15;
            } else if (Core.WUXING_SHENG[hourWuxing] === dayWuxing) {
                score += 10;
            }
            // 相克减分
            else if (Core.WUXING_KE[dayWuxing] === hourWuxing) {
                score -= 10;
            } else if (Core.WUXING_KE[hourWuxing] === dayWuxing) {
                score -= 15;
            }

            // 六合加分
            if (Core.LIUHE_MAP[dayZhi] === hour.zhi) {
                score += 10;
            }

            const finalScore = Core.normalizeScore(score);
            let level, advice;

            if (finalScore >= 85) {
                level = '大吉';
                advice = '运势极佳，诸事顺遂';
            } else if (finalScore >= 70) {
                level = '吉';
                advice = '运势良好，可积极行动';
            } else if (finalScore >= 55) {
                level = '平';
                advice = '运势平稳，宜保持稳定';
            } else {
                level = '凶';
                advice = '运势低迷，宜谨慎行事';
            }

            return {
                name: hour.name,
                range: hour.range,
                score: finalScore,
                level: level,
                advice: advice
            };
        });
    }

    // ============================================
    // 计算宜忌事项
    // ============================================

    function calcYiJi(ganzhi, dayWuxing) {
        const Core = Xingyu.Core;

        // 宜忌事项按五行分类
        const yijiItems = {
            '木': {
                yi: ['嫁娶', '出行', '移徙', '修造', '开市', '纳财', '入学', '习艺', '栽种'],
                ji: ['动土', '安葬', '破土', '伐木']
            },
            '火': {
                yi: ['祈福', '祭祀', '求嗣', '安机', '安香', '裁衣', '纳采'],
                ji: ['安葬', '修造', '动土', '开仓']
            },
            '土': {
                yi: ['动土', '修造', '安葬', '破土', '入宅', '作灶', '筑堤'],
                ji: ['出行', '移徙', '开市', '嫁娶']
            },
            '金': {
                yi: ['交易', '纳财', '开市', '经络', '裁衣', '纳畜'],
                ji: ['嫁娶', '出行', '移徙', '种树']
            },
            '水': {
                yi: ['出行', '移徙', '纳财', '交易', '治病', '针灸', '洗浴'],
                ji: ['动土', '修造', '嫁娶', '安葬']
            }
        };

        const items = yijiItems[dayWuxing] || yijiItems['木'];

        // 冲煞
        const chongMap = {
            '子': '冲马', '丑': '冲羊', '寅': '冲猴', '卯': '冲鸡',
            '辰': '冲狗', '巳': '冲猪', '午': '冲鼠', '未': '冲牛',
            '申': '冲虎', '酉': '冲兔', '戌': '冲龙', '亥': '冲蛇'
        };

        const shaMap = {
            '子': '煞南', '丑': '煞东', '寅': '煞北', '卯': '煞西',
            '辰': '煞东南', '巳': '煞东', '午': '煞北', '未': '煞西',
            '申': '煞南', '酉': '煞东南', '戌': '煞东', '亥': '煞北'
        };

        return {
            yi: items.yi.slice(0, 5),
            ji: items.ji.slice(0, 4),
            chong: chongMap[ganzhi.day.zhi] || '',
            sha: shaMap[ganzhi.day.zhi] || '',
            jishen: '天德', // 简化处理
            yishen: '月煞'  // 简化处理
        };
    }

    // ============================================
    // 生成详细建议
    // ============================================

    function generateDetailedAdvice(categories, overallScore, dayWuxing) {
        const advices = [];

        // 综合运势建议
        if (overallScore >= 85) {
            advices.push({
                title: '今日运势大吉',
                content: '今天是您的幸运日，各方面运势都很不错。适合开展新的计划、重要决策或推进重要事项。把握机会，积极行动！',
                tips: ['可大胆尝试新事物', '重要事情今日定', '保持自信心态']
            });
        } else if (overallScore >= 70) {
            advices.push({
                title: '今日运势良好',
                content: '今天整体运势不错，大部分事情都能顺利进行。保持积极态度，稳步推进计划即可。',
                tips: ['稳步前进', '注意细节', '保持耐心']
            });
        } else if (overallScore >= 55) {
            advices.push({
                title: '今日运势平稳',
                content: '今天运势平平，没有特别的好运也没有大的阻碍。适合处理日常事务，不宜做重大决策。',
                tips: ['保守行事', '不宜冒险', '静待时机']
            });
        } else {
            advices.push({
                title: '今日运势低迷',
                content: '今天运势较差，各方面可能不太顺利。建议保持低调，谨慎行事，避免重要决策。',
                tips: ['谨言慎行', '不宜冲动', '多思考少行动']
            });
        }

        // 各维度建议
        Object.values(categories).forEach(cat => {
            if (cat.score >= 85) {
                advices.push({
                    title: `${cat.name}运势旺盛`,
                    content: `${cat.name}方面运势极佳，${getSpecificAdvice(cat.name, 'high')}`,
                    tips: getSpecificTips(cat.name, 'high')
                });
            } else if (cat.score <= 45) {
                advices.push({
                    title: `${cat.name}需注意`,
                    content: `${cat.name}方面运势较弱，${getSpecificAdvice(cat.name, 'low')}`,
                    tips: getSpecificTips(cat.name, 'low')
                });
            }
        });

        // 五行建议
        const wuxingAdvice = {
            '木': '今日木旺，适合从事创作、教育、种植等活动。多穿绿色衣物，往东方发展有利。',
            '火': '今日火旺，适合展示自我、营销推广、文化活动。多穿红色衣物，往南方发展有利。',
            '土': '今日土旺，适合置业、理财、稳定发展。多穿黄色衣物，保持稳重为宜。',
            '金': '今日金旺，适合金融、交易、精确工作。多穿白色衣物，往西方发展有利。',
            '水': '今日水旺，适合学习、思考、灵活应变。多穿蓝色衣物，往北方发展有利。'
        };

        advices.push({
            title: '五行运势建议',
            content: wuxingAdvice[dayWuxing],
            tips: ['顺应五行', '趋吉避凶', '调和阴阳']
        });

        return advices;
    }

    function getSpecificAdvice(category, level) {
        const adviceMap = {
            love: {
                high: '感情顺利，单身者有机会遇到心仪对象，有伴侣者感情升温。',
                low: '感情方面可能出现摩擦，建议多沟通、少争执，保持冷静。'
            },
            career: {
                high: '工作顺利，容易得到上司赏识，适合展现能力、争取晋升。',
                low: '工作压力较大，建议低调行事，避免与同事发生冲突。'
            },
            wealth: {
                high: '财运亨通，可能有意外收入或投资回报，可适当理财。',
                low: '财运不佳，不宜大额消费或投资，建议理性消费、开源节流。'
            },
            health: {
                high: '精力充沛，身体状态良好，适合运动锻炼、增强体质。',
                low: '健康需要注意，避免过度劳累，注意休息和饮食。'
            },
            study: {
                high: '思维敏捷，学习效率高，适合攻克难题、考试复习。',
                low: '注意力不易集中，建议调整学习节奏，适当休息。'
            },
            social: {
                high: '人际关系和谐，容易得到他人帮助，适合社交活动。',
                low: '人际关系敏感，建议低调处理矛盾，避免卷入是非。'
            },
            peach: {
                high: '桃花旺盛，魅力四射，适合约会表白、拓展社交。',
                low: '桃花较淡，不宜强求感情，专注提升自己更有吸引力。'
            }
        };
        return adviceMap[category]?.[level] || '';
    }

    function getSpecificTips(category, level) {
        const tipsMap = {
            love: {
                high: ['主动表达', '创造浪漫', '珍惜缘分'],
                low: ['多沟通', '控制情绪', '避免争执']
            },
            career: {
                high: ['展示能力', '主动承担', '把握机会'],
                low: ['低调行事', '服从安排', '避免冲突']
            },
            wealth: {
                high: ['适当投资', '开源节流', '理性理财'],
                low: ['控制消费', '避免投资', '谨慎理财']
            },
            health: {
                high: ['坚持运动', '规律作息', '均衡饮食'],
                low: ['充分休息', '避免劳累', '注意保暖']
            },
            study: {
                high: ['集中精力', '攻克难点', '积极思考'],
                low: ['调整节奏', '适当休息', '循序渐进']
            },
            social: {
                high: ['积极参与', '真诚待人', '拓展人脉'],
                low: ['保持低调', '谨言慎行', '避免是非']
            },
            peach: {
                high: ['展现魅力', '主动出击', '把握时机'],
                low: ['专注自我', '提升内涵', '顺其自然']
            }
        };
        return tipsMap[category]?.[level] || [];
    }

    // ============================================
    // 计算星座运势
    // ============================================

    function calcZodiacFortune(zodiac, birthDate, targetDate) {
        const Core = Xingyu.Core;
        const ganzhi = getGanZhi(targetDate);
        const dayGanWuxing = GAN_WUXING[ganzhi.day.gan];
        const zodiacElement = Core.getElementByZodiac(zodiac);

        let baseScore = Core.calcWuxingScore(zodiacElement, dayGanWuxing);

        const dayOfMonth = targetDate.getDate();
        if (dayOfMonth <= 10) baseScore += 5;
        else if (dayOfMonth >= 20) baseScore += 5;

        const dayOfWeek = targetDate.getDay();
        const weekdayBonus = [0, 3, 5, 7, 6, 4, 2][dayOfWeek];
        baseScore += weekdayBonus;

        const categories = {
            love: {
                name: '爱情',
                icon: '💕',
                score: Core.normalizeScore(baseScore + Core.randomRange(-10, 15)),
                description: getZodiacAdvice('love', baseScore)
            },
            career: {
                name: '事业',
                icon: '💼',
                score: Core.normalizeScore(baseScore + Core.randomRange(-5, 10)),
                description: getZodiacAdvice('career', baseScore)
            },
            wealth: {
                name: '财运',
                icon: '💰',
                score: Core.normalizeScore(baseScore + Core.randomRange(-15, 10)),
                description: getZodiacAdvice('wealth', baseScore)
            },
            health: {
                name: '健康',
                icon: '❤️',
                score: Core.normalizeScore(baseScore + Core.randomRange(-5, 10)),
                description: getZodiacAdvice('health', baseScore)
            },
            study: {
                name: '学业',
                icon: '📚',
                score: Core.normalizeScore(baseScore + Core.randomRange(-10, 15)),
                description: getZodiacAdvice('study', baseScore)
            }
        };

        const overallScore = Math.round(Object.values(categories).reduce((sum, cat) => sum + cat.score, 0) / 5);

        const lucky = {
            color: Core.getLuckyColor(zodiac, targetDate),
            number: Core.getLuckyNumber(birthDate, targetDate),
            direction: Core.getLuckyDirection(zodiac, targetDate)
        };

        return {
            symbol: Core.ZODIAC_SYMBOLS[zodiac] || '⭐',
            name: zodiac,
            score: overallScore,
            categories,
            lucky,
            advice: Core.getOverallAdvice(overallScore)
        };
    }

    // ============================================
    // 计算生肖运势
    // ============================================

    function calcChineseZodiacFortune(chineseZodiac, birthDate, targetDate) {
        const Core = Xingyu.Core;
        const ganzhi = getGanZhi(targetDate);
        const animal = chineseZodiac.replace(/[🐭🐮🐯🐰🐲🐍🐴🐑🐵🐔🐶🐷]/g, '');
        const yearZhi = ganzhi.year.zhi;

        let baseScore = 70;

        if (Core.SAN_HE[animal] && Core.SAN_HE[animal].includes(Core.ZODIAC_ANIMALS[yearZhi].replace(/[^\u4e00-\u9fa5]/g, ''))) {
            baseScore += 20;
        }
        else if (Core.LIU_CHONG[animal] === Core.ZODIAC_ANIMALS[yearZhi].replace(/[^\u4e00-\u9fa5]/g, '')) {
            baseScore -= 15;
        }

        const yearGanWuxing = GAN_WUXING[ganzhi.year.gan];
        const animalWuxing = Core.getAnimalWuxing(animal);
        baseScore += Core.calcWuxingScore(animalWuxing, yearGanWuxing) - 50;

        const categories = {
            love: {
                name: '爱情',
                icon: '💕',
                score: Core.normalizeScore(baseScore + Core.randomRange(-10, 15)),
                description: getChineseZodiacAdvice('love', baseScore)
            },
            career: {
                name: '事业',
                icon: '💼',
                score: Core.normalizeScore(baseScore + Core.randomRange(-5, 10)),
                description: getChineseZodiacAdvice('career', baseScore)
            },
            wealth: {
                name: '财运',
                icon: '💰',
                score: Core.normalizeScore(baseScore + Core.randomRange(-15, 10)),
                description: getChineseZodiacAdvice('wealth', baseScore)
            },
            health: {
                name: '健康',
                icon: '❤️',
                score: Core.normalizeScore(baseScore + Core.randomRange(-5, 10)),
                description: getChineseZodiacAdvice('health', baseScore)
            },
            study: {
                name: '学业',
                icon: '📚',
                score: Core.normalizeScore(baseScore + Core.randomRange(-10, 15)),
                description: getChineseZodiacAdvice('study', baseScore)
            }
        };

        const overallScore = Math.round(Object.values(categories).reduce((sum, cat) => sum + cat.score, 0) / 5);

        const lucky = {
            color: Core.getLuckyColor(animal, targetDate),
            number: Core.getLuckyNumber(birthDate, targetDate),
            direction: Core.getLuckyDirection(animal, targetDate)
        };

        return {
            symbol: Core.CHINESE_ZODIAC_SYMBOLS[chineseZodiac] || '🐲',
            name: chineseZodiac,
            score: overallScore,
            categories,
            lucky,
            advice: Core.getOverallAdvice(overallScore)
        };
    }

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        calcDailyFortune,
        calcZodiacFortune,
        calcChineseZodiacFortune
    };
})();

console.log('✅ Xingyu.Fortune 模块已加载');
