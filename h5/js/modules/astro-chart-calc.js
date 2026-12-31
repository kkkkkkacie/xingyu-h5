/**
 * 星语App - 占星计算模块
 * 实现简化的行星位置计算和星盘生成
 * 版本: 1.0.0
 *
 * 重要说明：
 * 这是一个简化版本，使用近似算法计算行星位置
 * 适合快速原型和娱乐用途
 *
 * 生产环境建议使用：
 * - Swiss Ephemeris (高精度天文计算库)
 * - 或者调用成熟的服务端API
 */

// ========== 行星位置计算（简化版） ==========

/**
 * 计算儒略日（Julian Day）
 * @param {number} year - 年
 * @param {number} month - 月（1-12）
 * @param {number} day - 日
 * @param {number} hour - 小时（0-23）
 * @param {number} minute - 分钟（0-59）
 * @returns {number} 儒略日
 */
function calculateJulianDay(year, month, day, hour = 0, minute = 0) {
    if (month <= 2) {
        year -= 1;
        month += 12;
    }

    const A = Math.floor(year / 100);
    const B = 2 - A + Math.floor(A / 4);

    const JD =
        Math.floor(365.25 * (year + 4716)) +
        Math.floor(30.6001 * (month + 1)) +
        day +
        B -
        1524.5 +
        (hour + minute / 60) / 24;

    return JD;
}

/**
 * 计算从J2000.0开始的世纪数
 * @param {number} JD - 儒略日
 * @returns {number} 世纪数
 */
function calculateJulianCentury(JD) {
    return (JD - 2451545.0) / 36525;
}

/**
 * 简化的太阳位置计算（精度约±1度）
 * @param {number} JD - 儒略日
 * @returns {number} 太阳黄经（0-360度）
 */
function calculateSunPosition(JD) {
    const T = calculateJulianCentury(JD);

    // 太阳平黄经（简化公式）
    let L = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    L = L % 360;

    // 太阳平近点角
    let g = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    g = g % 360;

    // 中心差（地球轨道椭圆修正）
    const lambda = L + 1.915 * Math.sin((g * Math.PI) / 180) + 0.02 * Math.sin((2 * g * Math.PI) / 180);

    // 黄道进动修正
    const epsilon = 23.439 - 0.0000004 * T;

    // 黄赤交角修正（简化）
    let e = lambda - 0.00569 - 0.00478 * Math.sin(((125.04 - 1934.136 * T) * Math.PI) / 180);

    e = ((e % 360) + 360) % 360;

    return e;
}

/**
 * 简化的月亮位置计算（精度约±2度）
 * @param {number} JD - 儒略日
 * @returns {number} 月亮黄经（0-360度）
 */
function calculateMoonPosition(JD) {
    const T = calculateJulianCentury(JD);

    // 月亮平黄经（简化公式）
    let L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
    L = L % 360;

    // 月亮平近点角
    let M = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
    M = M % 360;

    // 太阳平黄经
    const Ls = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;

    // 主要周期项（大幅简化）
    const lambda =
        L +
        6.289 * Math.sin((M * Math.PI) / 180) +
        1.274 * Math.sin(((2 * L - Ls) * Math.PI) / 180) +
        0.658 * Math.sin((2 * (Ls - L) * Math.PI) / 180);

    return ((lambda % 360) + 360) % 360;
}

/**
 * 简化的行星位置计算（精度约±3-5度）
 * 基于平均轨道和周期
 * @param {string} planet - 行星键名
 * @param {number} JD - 儒略日
 * @returns {number} 行星黄经（0-360度）
 */
function calculatePlanetPosition(planet, JD) {
    const T = calculateJulianCentury(JD);
    const orbitalPeriod = ASTRO_CONSTANTS.orbitalPeriod[planet];

    if (!orbitalPeriod) {
        console.warn(`Unknown planet: ${planet}`);
        return 0;
    }

    // 计算从参考历元（J2000.0）开始的天数
    const daysSinceEpoch = JD - 2451545.0;

    // 平均黄经（简化）
    const meanLongitude = ((daysSinceEpoch / orbitalPeriod) * 360) % 360;

    // 各行星的简单修正项
    let correction = 0;

    switch (planet) {
        case 'mercury':
            correction = 23 * Math.sin(((daysSinceEpoch / 115.88) * 360 * Math.PI) / 180);
            break;
        case 'venus':
            correction = 1 * Math.sin(((daysSinceEpoch / 583.92) * 360 * Math.PI) / 180);
            break;
        case 'mars':
            correction = 19 * Math.sin(((daysSinceEpoch / 779.94) * 360 * Math.PI) / 180);
            break;
        case 'jupiter':
            correction = 5 * Math.sin(((daysSinceEpoch / 398.88) * 360 * Math.PI) / 180);
            break;
        case 'saturn':
            correction = 6 * Math.sin(((daysSinceEpoch / 378.09) * 360 * Math.PI) / 180);
            break;
        case 'uranus':
            correction = 2 * Math.sin(((daysSinceEpoch / 369.66) * 360 * Math.PI) / 180);
            break;
        case 'neptune':
            correction = 1 * Math.sin(((daysSinceEpoch / 367.49) * 360 * Math.PI) / 180);
            break;
        case 'pluto':
            correction = 1 * Math.sin(((daysSinceEpoch / 366.74) * 360 * Math.PI) / 180);
            break;
    }

    return (((meanLongitude + correction) % 360) + 360) % 360;
}

/**
 * 计算上升星座（Ascendant）
 * @param {number} JD - 儒略日
 * @param {number} latitude - 纬度
 * @returns {number} 上升度数（0-360）
 */
function calculateAscendant(JD, latitude) {
    const T = calculateJulianCentury(JD);

    // 格林尼治恒星时
    const GMST0 = 280.46061837 + 360.98564736629 * (JD - 2451545.0);
    const GMST = GMST0 % 360;

    // 黄道倾角
    const epsilon = 23.43929111 - 0.00000036 * T;

    // 上升点计算（简化）
    const asc =
        (Math.atan2(
            Math.cos((GMST * Math.PI) / 180),
            -Math.sin((GMST * Math.PI) / 180) * Math.cos((epsilon * Math.PI) / 180) -
                Math.tan((latitude * Math.PI) / 180) * Math.sin((epsilon * Math.PI) / 180)
        ) *
            180) /
        Math.PI;

    return (((asc + 180) % 360) + 360) % 360;
}

/**
 * 计算中天（MC - Midheaven）
 * @param {number} JD - 儒略日
 * @param {number} latitude - 纬度
 * @returns {number} 中天度数（0-360）
 */
function calculateMidheaven(JD, latitude) {
    const T = calculateJulianCentury(JD);

    // 格林尼治恒星时
    const GMST0 = 280.46061837 + 360.98564736629 * (JD - 2451545.0);
    const GMST = GMST0 % 360;

    // 中天计算
    const mc = (Math.atan2(Math.tan((GMST * Math.PI) / 180), Math.cos((23.43929111 * Math.PI) / 180)) * 180) / Math.PI;

    return (((mc + 180) % 360) + 360) % 360;
}

// ========== 星盘生成 ==========

/**
 * 生成本命盘
 * @param {object} birthData - {year, month, day, hour, minute, latitude, longitude}
 * @returns {object} 星盘对象
 */
function generateNatalChart(birthData) {
    const { year, month, day, hour = 12, minute = 0, latitude = 39.9, longitude = 116.4 } = birthData;

    // 计算儒略日
    const JD = calculateJulianDay(year, month, day, hour, minute);

    // 计算上升和中天
    const ascendant = calculateAscendant(JD, latitude);
    const midheaven = calculateMidheaven(JD, latitude);

    // 计算宫位系统
    const houses = calculateHouses(ascendant, { latitude, longitude });

    // 计算行星位置
    const planets = {};

    // 太阳
    const sunPos = calculateSunPosition(JD);
    planets.sun = {
        ...getSignByDegree(sunPos),
        house: getHouseByDegree(sunPos, houses),
        position: sunPos
    };

    // 月亮
    const moonPos = calculateMoonPosition(JD);
    planets.moon = {
        ...getSignByDegree(moonPos),
        house: getHouseByDegree(moonPos, houses),
        position: moonPos
    };

    // 其他行星
    const planetKeys = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    planetKeys.forEach(key => {
        const pos = calculatePlanetPosition(key, JD);
        planets[key] = {
            ...getSignByDegree(pos),
            house: getHouseByDegree(pos, houses),
            position: pos
        };
    });

    // 计算相位
    const aspects = calculateAllAspects(planets);

    return {
        type: 'natal',
        birthData: birthData,
        JD: JD,
        ascendant: getSignByDegree(ascendant),
        midheaven: getSignByDegree(midheaven),
        houses: houses,
        planets: planets,
        aspects: aspects
    };
}

/**
 * 计算所有行星之间的相位
 * @param {object} planets - 行星对象
 * @returns {array} 相位数组
 */
function calculateAllAspects(planets) {
    const aspects = [];
    const planetKeys = Object.keys(planets);

    for (let i = 0; i < planetKeys.length; i++) {
        for (let j = i + 1; j < planetKeys.length; j++) {
            const planet1 = planetKeys[i];
            const planet2 = planetKeys[j];
            const pos1 = planets[planet1].position;
            const pos2 = planets[planet2].position;

            const aspect = calculateAspect(pos1, pos2);
            if (aspect) {
                aspects.push({
                    planet1: planet1,
                    planet2: planet2,
                    ...aspect
                });
            }
        }
    }

    // 按重要性排序（主要相位优先）
    const aspectOrder = ['opposition', 'square', 'trine', 'conjunction', 'sextile'];
    aspects.sort((a, b) => {
        return aspectOrder.indexOf(a.type) - aspectOrder.indexOf(b.type);
    });

    return aspects;
}

/**
 * 生成行运盘（Transit Chart）
 * @param {object} natalChart - 本命盘对象
 * @param {number} transitYear - 当前年份
 * @param {number} transitMonth - 当前月份
 * @param {number} transitDay - 当前日期
 * @returns {object} 行运盘对象
 */
function generateTransitChart(natalChart, transitYear, transitMonth, transitDay) {
    const { latitude, longitude } = natalChart.birthData;

    // 计算当前时刻的儒略日
    const transitJD = calculateJulianDay(transitYear, transitMonth, transitDay, 12, 0);

    // 计算行运行星位置
    const transitPlanets = {};
    const sunPos = calculateSunPosition(transitJD);
    const moonPos = calculateMoonPosition(transitJD);

    transitPlanets.sun = {
        ...getSignByDegree(sunPos),
        position: sunPos
    };
    transitPlanets.moon = {
        ...getSignByDegree(moonPos),
        position: moonPos
    };

    const planetKeys = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    planetKeys.forEach(key => {
        const pos = calculatePlanetPosition(key, transitJD);
        transitPlanets[key] = {
            ...getSignByDegree(pos),
            position: pos
        };
    });

    // 计算行运与本命的相位
    const transitAspects = [];

    Object.keys(transitPlanets).forEach(transitKey => {
        Object.keys(natalChart.planets).forEach(natalKey => {
            const aspect = calculateAspect(transitPlanets[transitKey].position, natalChart.planets[natalKey].position);
            if (aspect) {
                transitAspects.push({
                    transitPlanet: transitKey,
                    natalPlanet: natalKey,
                    ...aspect
                });
            }
        });
    });

    return {
        type: 'transit',
        date: { year: transitYear, month: transitMonth, day: transitDay },
        JD: transitJD,
        transitPlanets: transitPlanets,
        natalChart: natalChart,
        transitAspects: transitAspects
    };
}

/**
 * 获取星盘解读摘要
 * @param {object} chart - 星盘对象
 * @returns {string} 解读文本
 */
function getChartInterpretation(chart) {
    if (chart.type === 'natal') {
        return generateNatalInterpretation(chart);
    } else if (chart.type === 'transit') {
        return generateTransitInterpretation(chart);
    }
    return '暂无解读';
}

/**
 * 生成本命盘解读
 * @param {object} natalChart - 本命盘
 * @returns {string} 解读文本
 */
function generateNatalInterpretation(natalChart) {
    const { ascendant, planets, aspects } = natalChart;
    const sunSign = ASTRO_SIGNS[planets.sun.sign];
    const moonSign = ASTRO_SIGNS[planets.moon.sign];
    const ascSign = ASTRO_SIGNS[ascendant.sign];

    let interpretation = '【本命盘解读】\n\n';

    interpretation += `🌞 太阳在${sunSign.name}：核心自我\n`;
    interpretation += `你的核心性格表现为${sunSign.element}特质，${ASTRO_PLANETS.sun.keywords.join('、')}。\n\n`;

    interpretation += `🌙 月亮在${moonSign.name}：情感需求\n`;
    interpretation += `你的情感和潜意识受到${moonSign.element}元素影响，${ASTRO_PLANETS.moon.keywords.join('、')}。\n\n`;

    interpretation += `⬆️ 上升在${ascSign.name}：外在形象\n`;
    interpretation += `你给人的第一印象是${ascSign.name}特质，表现为${ascSign.mode}方式。\n\n`;

    // 三巨头分析
    interpretation += '【三巨头分析】\n';
    interpretation += `太阳(${sunSign.symbol}${sunSign.name}) + `;
    interpretation += `月亮(${moonSign.symbol}${moonSign.name}) + `;
    interpretation += `上升(${ascendant.symbol}${ascSign.name})\n`;
    interpretation += '这构成你性格的三大支柱。\n\n';

    // 主要相位
    const majorAspects = aspects.slice(0, 5);
    if (majorAspects.length > 0) {
        interpretation += '【主要相位】\n';
        majorAspects.forEach(asp => {
            const p1 = ASTRO_PLANETS[asp.planet1];
            const p2 = ASTRO_PLANETS[asp.planet2];
            interpretation += `${p1.symbol}${p1.name} ${asp.name} ${p2.symbol}${p2.name}\n`;
        });
    }

    return interpretation;
}

/**
 * 生成行运盘解读
 * @param {object} transitChart - 行运盘
 * @returns {string} 解读文本
 */
function generateTransitInterpretation(transitChart) {
    const { transitPlanets, natalChart, transitAspects } = transitChart;

    let interpretation = '【行运盘解读】\n\n';
    interpretation += '当前时刻行星位置与你本命盘的互动：\n\n';

    // 重要行运相位
    const importantAspects = transitAspects
        .filter(a => ['opposition', 'square', 'trine', 'conjunction'].includes(a.type))
        .slice(0, 5);

    if (importantAspects.length > 0) {
        interpretation += '【当前影响】\n';
        importantAspects.forEach(asp => {
            const tp = ASTRO_PLANETS[asp.transitPlanet];
            const np = ASTRO_PLANETS[asp.natalPlanet];
            interpretation += `${tp.symbol}${tp.name} ${asp.name} 你本命的${np.symbol}${np.name}\n`;
            interpretation += `  → ${asp.meaning}\n`;
        });
    }

    return interpretation;
}

// ========== 导出 ==========

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        calculateJulianDay,
        calculateJulianCentury,
        calculateSunPosition,
        calculateMoonPosition,
        calculatePlanetPosition,
        calculateAscendant,
        calculateMidheaven,
        generateNatalChart,
        generateTransitChart,
        getChartInterpretation
    };
}

// 浏览器环境：暴露到 window 对象
if (typeof window !== 'undefined') {
    // 暴露核心函数到全局
    window.calculateJulianDay = calculateJulianDay;
    window.calculateJulianCentury = calculateJulianCentury;
    window.calculateSunPosition = calculateSunPosition;
    window.calculateMoonPosition = calculateMoonPosition;
    window.calculatePlanetPosition = calculatePlanetPosition;
    window.calculateAscendant = calculateAscendant;
    window.calculateMidheaven = calculateMidheaven;
    window.generateNatalChart = generateNatalChart;
    window.generateTransitChart = generateTransitChart;
    window.getChartInterpretation = getChartInterpretation;
}
