/**
 * 星语核心模块 (Xingyu.Core)
 * 提供只读的基础数据，所有模块共享
 *
 * 注意：此模块只包含常量数据，不包含可变状态
 * 确保不同功能模块之间完全隔离
 */
var Xingyu = Xingyu || {};

Xingyu.Core = (function () {
    'use strict';

    // ============================================
    // 天干地支
    // ============================================
    const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

    // 生肖对应地支
    const ZODIAC_ANIMALS = {
        子: '🐭鼠',
        丑: '🐮牛',
        寅: '🐯虎',
        卯: '🐰兔',
        辰: '🐲龙',
        巳: '🐍蛇',
        午: '🐴马',
        未: '🐑羊',
        申: '🐵猴',
        酉: '🐔鸡',
        戌: '🐶狗',
        亥: '🐷猪'
    };

    // 地支对应生肖（纯中文）
    const ZHI_ANIMALS = {
        子: '鼠',
        丑: '牛',
        寅: '虎',
        卯: '兔',
        辰: '龙',
        巳: '蛇',
        午: '马',
        未: '羊',
        申: '猴',
        酉: '鸡',
        戌: '狗',
        亥: '猪'
    };

    // ============================================
    // 五行属性
    // ============================================
    const GAN_ELEMENT = {
        甲: '木',
        乙: '木',
        丙: '火',
        丁: '火',
        戊: '土',
        己: '土',
        庚: '金',
        辛: '金',
        壬: '水',
        癸: '水'
    };

    const ZHI_ELEMENT = {
        子: '水',
        丑: '土',
        寅: '木',
        卯: '木',
        辰: '土',
        巳: '火',
        午: '火',
        未: '土',
        申: '金',
        酉: '金',
        戌: '土',
        亥: '水'
    };

    const ELEMENT_COLORS = {
        木: '#4CAF50',
        火: '#F44336',
        土: '#FF9800',
        金: '#FFC107',
        水: '#2196F3'
    };

    const WUXING_NAMES = {
        金: '金',
        木: '木',
        水: '水',
        火: '火',
        土: '土'
    };

    // 五行相生
    const WUXING_SHENG = {
        木: '火',
        火: '土',
        土: '金',
        金: '水',
        水: '木'
    };

    // 五行相克
    const WUXING_KE = {
        木: '土',
        土: '水',
        水: '火',
        火: '金',
        金: '木'
    };

    // 生肖三合
    const SAN_HE = {
        鼠: ['龙', '猴'],
        龙: ['鼠', '猴'],
        猴: ['鼠', '龙'],
        牛: ['蛇', '鸡'],
        蛇: ['牛', '鸡'],
        鸡: ['牛', '蛇'],
        虎: ['马', '狗'],
        马: ['虎', '狗'],
        狗: ['虎', '马'],
        兔: ['羊', '猪'],
        羊: ['兔', '猪'],
        猪: ['兔', '羊']
    };

    // 生肖六冲
    const LIU_CHONG = {
        鼠: '马',
        马: '鼠',
        牛: '羊',
        羊: '牛',
        虎: '猴',
        猴: '虎',
        兔: '鸡',
        鸡: '兔',
        龙: '狗',
        狗: '龙',
        蛇: '猪',
        猪: '蛇'
    };

    // 地支关系
    const LIUCHONG_MAP = {
        子: '午',
        午: '子',
        丑: '未',
        未: '丑',
        寅: '申',
        申: '寅',
        卯: '酉',
        酉: '卯',
        辰: '戌',
        戌: '辰',
        巳: '亥',
        亥: '巳'
    };

    const LIUHE_MAP = {
        子: '丑',
        丑: '子',
        寅: '亥',
        亥: '寅',
        卯: '戌',
        戌: '卯',
        辰: '酉',
        酉: '辰',
        巳: '申',
        申: '巳',
        午: '未',
        未: '午'
    };

    const SANHE_MAP = {
        申: ['子', '辰'],
        子: ['申', '辰'],
        辰: ['申', '子'],
        亥: ['卯', '未'],
        卯: ['亥', '未'],
        未: ['亥', '卯'],
        寅: ['午', '戌'],
        午: ['寅', '戌'],
        戌: ['寅', '午'],
        巳: ['酉', '丑'],
        酉: ['巳', '丑'],
        丑: ['巳', '酉']
    };

    const XIANHAI_MAP = {
        子: '未',
        未: '子',
        丑: '午',
        午: '丑',
        寅: '巳',
        巳: '寅',
        卯: '辰',
        辰: '卯',
        申: '亥',
        亥: '申',
        酉: '戌',
        戌: '酉'
    };

    // ============================================
    // 星座数据
    // ============================================
    const ZODIAC_DATES = {
        摩羯座: { start: { month: 12, day: 22 }, end: { month: 1, day: 19 } },
        水瓶座: { start: { month: 1, day: 20 }, end: { month: 2, day: 18 } },
        双鱼座: { start: { month: 2, day: 19 }, end: { month: 3, day: 20 } },
        白羊座: { start: { month: 3, day: 21 }, end: { month: 4, day: 19 } },
        金牛座: { start: { month: 4, day: 20 }, end: { month: 5, day: 20 } },
        双子座: { start: { month: 5, day: 21 }, end: { month: 6, day: 21 } },
        巨蟹座: { start: { month: 6, day: 22 }, end: { month: 7, day: 22 } },
        狮子座: { start: { month: 7, day: 23 }, end: { month: 8, day: 22 } },
        处女座: { start: { month: 8, day: 23 }, end: { month: 9, day: 22 } },
        天秤座: { start: { month: 9, day: 23 }, end: { month: 10, day: 23 } },
        天蝎座: { start: { month: 10, day: 24 }, end: { month: 11, day: 22 } },
        射手座: { start: { month: 11, day: 23 }, end: { month: 12, day: 21 } }
    };

    const ZODIAC_RULERS = {
        白羊座: '火星',
        金牛座: '金星',
        双子座: '水星',
        巨蟹座: '月亮',
        狮子座: '太阳',
        处女座: '水星',
        天秤座: '金星',
        天蝎座: '冥王星',
        射手座: '木星',
        摩羯座: '土星',
        水瓶座: '天王星',
        双鱼座: '海王星'
    };

    const ZODIAC_SYMBOLS = {
        白羊座: '♈',
        金牛座: '♉',
        双子座: '♊',
        巨蟹座: '♋',
        狮子座: '♌',
        处女座: '♍',
        天秤座: '♎',
        天蝎座: '♏',
        射手座: '♐',
        摩羯座: '♑',
        水瓶座: '♒',
        双鱼座: '♓'
    };

    const ZODIAC_ELEMENT = {
        白羊座: '火',
        狮子座: '火',
        射手座: '火',
        金牛座: '土',
        处女座: '土',
        摩羯座: '土',
        双子座: '风',
        天秤座: '风',
        水瓶座: '风',
        巨蟹座: '水',
        天蝎座: '水',
        双鱼座: '水'
    };

    const CHINESE_ZODIAC_SYMBOLS = {
        '🐭鼠': '🐭',
        '🐮牛': '🐮',
        '🐯虎': '🐯',
        '🐰兔': '🐰',
        '🐲龙': '🐲',
        '🐍蛇': '🐍',
        '🐴马': '🐴',
        '🐑羊': '🐑',
        '🐵猴': '🐵',
        '🐔鸡': '🐔',
        '🐶狗': '🐶',
        '🐷猪': '🐷',
        鼠: '🐭',
        牛: '🐮',
        虎: '🐯',
        兔: '🐰',
        龙: '🐲',
        蛇: '🐍',
        马: '🐴',
        羊: '🐑',
        猴: '🐵',
        鸡: '🐔',
        狗: '🐶',
        猪: '🐷'
    };

    // ============================================
    // 历法计算函数
    // ============================================

    /**
     * 计算指定日期的天干地支
     *
     * @description 根据公历日期计算对应的天干地支，包括年柱、月柱、日柱
     * 注意：月柱的计算为简化版本，精确计算需要使用节气
     *
     * @param {Date} date - 公历日期对象
     * @returns {GanZhiResult} 天干地支结果对象
     * @returns {Object} returns.year - 年柱对象 {gan: string, zhi: string, ganzhi: string}
     * @returns {Object} returns.month - 月柱对象 {gan: string, zhi: string, ganzhi: string}
     * @returns {Object} returns.day - 日柱对象 {gan: string, zhi: string, ganzhi: string}
     *
     * @example
     * const date = new Date('2024-03-18');
     * const ganzhi = getGanZhi(date);
     * console.log(ganzhi.year.ganzhi); // "甲辰"
     */
    function getGanZhi(date) {
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();

        // 年柱：以 1984 年（甲子年）为基准，按公历年边界（未按立春界，简化口径）
        const yearOffset = year - 1984;
        const yearGanIndex = ((yearOffset % 10) + 10) % 10;
        const yearZhiIndex = ((yearOffset % 12) + 12) % 12;
        const yearGan = TIAN_GAN[yearGanIndex];
        const yearZhi = DI_ZHI[yearZhiIndex];

        // 月柱：近似以公历月映射节令月（寅≈公历2月，各月误差约±5天），
        // 月干按五虎遁：月干序 = (年干序 × 2 + 月支序) mod 10
        const monthZhiIndex = month % 12;
        const monthZhiOrder = ((monthZhiIndex - 2 + 12) % 12) + 1; // 寅=1 起
        const monthGanIndex = ((((yearGanIndex + 1) * 2 + monthZhiOrder) % 10) + 9) % 10;
        const monthZhi = DI_ZHI[monthZhiIndex];
        const monthGan = TIAN_GAN[monthGanIndex];

        // 日柱：以 1970-01-01（辛巳日）为基准，按 UTC 日序连续计数
        const days = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
        const dayGan = TIAN_GAN[((((days % 10) + 10) % 10) + 7) % 10];
        const dayZhi = DI_ZHI[((((days % 12) + 12) % 12) + 5) % 12];

        return {
            year: { gan: yearGan, zhi: yearZhi, ganzhi: yearGan + yearZhi },
            month: { gan: monthGan, zhi: monthZhi, ganzhi: monthGan + monthZhi },
            day: { gan: dayGan, zhi: dayZhi, ganzhi: dayGan + dayZhi }
        };
    }

    /**
     * 计算指定年份的中国生肖
     *
     * @description 根据年份计算对应的中国生肖（鼠、牛、虎、兔等）
     * 生肖按照农历春节计算，这里使用简化算法（以2024年龙年为准）
     *
     * @param {number} year - 年份（1900-2100）
     * @returns {string} 生肖名称（带emoji，如"🐲龙"）
     *
     * @example
     * getChineseZodiac(2024); // "🐲龙"
     * getChineseZodiac(2000); // "🐲龙"
     */
    function getChineseZodiac(year) {
        const zhiIndex = (year - 4) % 12;
        const zhi = DI_ZHI[(zhiIndex + 12) % 12];
        return ZODIAC_ANIMALS[zhi];
    }

    /**
     * 获取生肖对应的五行
     *
     * @description 返回指定生肖的五行属性
     * 支持纯中文或带emoji的生肖名称
     *
     * @param {string} animal - 生肖名称（如"龙"、"🐲龙"）
     * @returns {string} 五行名称（木火土金水）
     *
     * @example
     * getAnimalWuxing('龙'); // "土"
     * getAnimalWuxing('🐲龙'); // "土"
     * getAnimalWuxing('虎'); // "木"
     */
    function getAnimalWuxing(animal) {
        const pureAnimal = animal.replace(/[^\u4e00-\u9fa5]/g, '');
        const zhiKey = Object.keys(ZODIAC_ANIMALS).find(key => {
            const value = ZODIAC_ANIMALS[key];
            const pureValue = value.replace(/[^\u4e00-\u9fa5]/g, '');
            return pureValue === pureAnimal;
        });
        return zhiKey ? ZHI_ELEMENT[zhiKey] : '水';
    }

    /**
     * 根据月份和日期计算星座
     *
     * @description 根据公历月份和日期计算西方星座
     * 星座日期参考标准西方占星学划分
     *
     * @param {number} month - 月份（1-12）
     * @param {number} day - 日期（1-31）
     * @returns {string} 星座名称（中文，如"白羊座"）
     *
     * @example
     * getZodiacSign(3, 21); // "白羊座"
     * getZodiacSign(4, 20); // "白羊座"
     * getZodiacSign(8, 8); // "狮子座"
     */
    function getZodiacSign(month, day) {
        for (const [sign, dates] of Object.entries(ZODIAC_DATES)) {
            if (dates.start.month === month) {
                if (day >= dates.start.day) return sign;
            } else if (dates.end.month === month) {
                if (day <= dates.end.day) return sign;
            }
        }
        return '摩羯座';
    }

    /**
     * 获取星座对应的五行元素
     *
     * @description 返回指定星座的五行属性
     * 注意：西方占星学的"风"元素对应中国五行的"木"
     *
     * @param {string} zodiac - 星座名称（中文）
     * @returns {string} 五行名称（木火土金水）
     *
     * @example
     * getElementByZodiac('白羊座'); // "火"
     * getElementByZodiac('金牛座'); // "土"
     * getElementByZodiac('水瓶座'); // "木"（风转换为木）
     */
    function getElementByZodiac(zodiac) {
        const element = ZODIAC_ELEMENT[zodiac] || '火';
        return element === '风' ? '木' : element;
    }

    /**
     * 判断两个五行是否相生
     *
     * @description 检查第一个五行是否生第二个五行
     * 相生关系：木生火、火生土、土生金、金生水、水生木
     *
     * @param {string} wuxing1 - 第一个五行（木火土金水）
     * @param {string} wuxing2 - 第二个五行
     * @returns {boolean} 是否相生（wuxing1生wuxing2）
     *
     * @example
     * isSheng('木', '火'); // true（木生火）
     * isSheng('火', '水'); // false
     * isSheng('水', '木'); // true（水生木）
     */
    function isSheng(wuxing1, wuxing2) {
        return WUXING_SHENG[wuxing1] === wuxing2;
    }

    /**
     * 判断两个五行是否相克
     *
     * @description 检查第一个五行是否克第二个五行
     * 相克关系：木克土、土克水、水克火、火克金、金克木
     *
     * @param {string} wuxing1 - 第一个五行（木火土金水）
     * @param {string} wuxing2 - 第二个五行
     * @returns {boolean} 是否相克（wuxing1克wuxing2）
     *
     * @example
     * isKe('木', '土'); // true（木克土）
     * isKe('土', '金'); // false
     * isKe('金', '木'); // true（金克木）
     */
    function isKe(wuxing1, wuxing2) {
        return WUXING_KE[wuxing1] === wuxing2;
    }

    /**
     * 计算五行关系得分
     *
     * @description 计算两个五行之间的生克关系得分
     * 得分规则：相同70分、我生他85分、他生我90分、我克他65分、他克我45分、无关60分
     *
     * @param {string} wuxing1 - 第一个五行
     * @param {string} wuxing2 - 第二个五行
     * @returns {number} 得分（45-90）
     *
     * @example
     * calcWuxingScore('木', '木'); // 70（相同）
     * calcWuxingScore('木', '火'); // 85（木生火）
     * calcWuxingScore('水', '木'); // 90（水生木，被生）
     * calcWuxingScore('木', '土'); // 65（木克土）
     * calcWuxingScore('金', '木'); // 45（金克木，被克）
     */
    function calcWuxingScore(wuxing1, wuxing2) {
        if (wuxing1 === wuxing2) return 70;
        if (isSheng(wuxing1, wuxing2)) return 85;
        if (isSheng(wuxing2, wuxing1)) return 90;
        if (isKe(wuxing1, wuxing2)) return 65;
        if (isKe(wuxing2, wuxing1)) return 45;
        return 60;
    }

    /**
     * 归一化得分到0-100范围
     *
     * @description 将任意得分限制到0-100范围内并四舍五入
     * 用于确保运势得分始终在有效范围内
     *
     * @param {number} score - 原始得分
     * @returns {number} 归一化后的得分（0-100的整数）
     *
     * @example
     * normalizeScore(85); // 85
     * normalizeScore(-10); // 0
     * normalizeScore(150); // 100
     * normalizeScore(75.5); // 76（四舍五入）
     */
    function normalizeScore(score) {
        return Math.max(0, Math.min(100, Math.round(score)));
    }

    /**
     * 生成指定范围内的随机数
     *
     * @description 返回[min, max]范围内的随机整数（包含边界值）
     *
     * @param {number} min - 最小值（包含）
     * @param {number} max - 最大值（包含）
     * @returns {number} 随机整数
     *
     * @example
     * randomRange(1, 10); // 1-10之间的随机整数
     * randomRange(0, 1); // 0或1
     */
    function randomRange(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * 获取幸运颜色
     *
     * @description 根据星座和日期获取幸运颜色
     * 颜色根据日期和星座名称计算得出
     *
     * @param {string} sign - 星座名称或五行属性
     * @param {Date} date - 日期对象
     * @returns {string} 颜色名称（中文，如"红色"、"蓝色"）
     *
     * @example
     * getLuckyColor('木', new Date('2024-03-18')); // "红色"（示例）
     * getLuckyColor('火', new Date()); // 根据日期计算
     */
    function getLuckyColor(sign, date) {
        const day = date.getDate();
        const colors = ['红色', '蓝色', '绿色', '黄色', '紫色', '金色', '白色', '黑色'];
        return colors[(day + sign.length) % colors.length];
    }

    /**
     * 获取幸运数字
     *
     * @description 根据生日和目标日期计算幸运数字
     * 基于两个日期之间的天数差计算
     *
     * @param {Date} birthDate - 出生日期
     * @param {Date} targetDate - 目标日期
     * @returns {number} 幸运数字（1-9）
     *
     * @example
     * const birthday = new Date('1990-06-15');
     * const today = new Date();
     * getLuckyNumber(birthday, today); // 1-9之间的数字
     */
    function getLuckyNumber(birthDate, targetDate) {
        const diff = Math.floor((targetDate - birthDate) / 86400000);
        return (((diff % 9) + 9) % 9) + 1;
    }

    /**
     * 获取幸运方位
     *
     * @description 根据星座和日期计算幸运方位
     * 基于日期计算得出四个基本方位之一
     *
     * @param {string} sign - 星座名称或方位
     * @param {Date} date - 日期对象
     * @returns {string} 方位名称（"东方"、"南方"、"西方"、"北方"之一）
     *
     * @example
     * getLuckyDirection('东方', new Date('2024-03-18')); // "东方"（示例）
     * getLuckyDirection('南方', new Date()); // 根据日期计算
     */
    function getLuckyDirection(sign, date) {
        const directions = ['东方', '南方', '西方', '北方'];
        const day = date.getDate();
        return directions[day % 4];
    }

    /**
     * 根据分数获取综合建议
     *
     * @description 根据运势分数返回对应的建议文案
     * 得分等级：大吉(85+)、吉(70+)、平(55+)、小凶(40+)、凶(<40)
     *
     * @param {number} score - 运势分数（0-100）
     * @returns {string} 建议文案
     *
     * @example
     * getOverallAdvice(90); // "运势大好，把握机遇！"
     * getOverallAdvice(75); // "运势良好，积极进取！"
     * getOverallAdvice(60); // "运势平稳，保持稳定！"
     * getOverallAdvice(45); // "运势一般，谨慎行事！"
     * getOverallAdvice(30); // "运势低迷，韬光养晦！"
     */
    function getOverallAdvice(score) {
        if (score >= 85) return '运势大好，把握机遇！';
        if (score >= 70) return '运势良好，积极进取！';
        if (score >= 55) return '运势平稳，保持稳定！';
        if (score >= 40) return '运势一般，谨慎行事！';
        return '运势低迷，韬光养晦！';
    }

    // 暴露公共 API（只读，不可修改）
    return Object.freeze({
        // 常量（只读）
        TIAN_GAN: Object.freeze(TIAN_GAN),
        DI_ZHI: Object.freeze(DI_ZHI),
        ZODIAC_ANIMALS: Object.freeze(ZODIAC_ANIMALS),
        ZHI_ANIMALS: Object.freeze(ZHI_ANIMALS),
        GAN_ELEMENT: Object.freeze(GAN_ELEMENT),
        ZHI_ELEMENT: Object.freeze(ZHI_ELEMENT),
        ELEMENT_COLORS: Object.freeze(ELEMENT_COLORS),
        WUXING_NAMES: Object.freeze(WUXING_NAMES),
        WUXING_SHENG: Object.freeze(WUXING_SHENG),
        WUXING_KE: Object.freeze(WUXING_KE),
        SAN_HE: Object.freeze(SAN_HE),
        LIU_CHONG: Object.freeze(LIU_CHONG),
        LIUCHONG_MAP: Object.freeze(LIUCHONG_MAP),
        LIUHE_MAP: Object.freeze(LIUHE_MAP),
        SANHE_MAP: Object.freeze(SANHE_MAP),
        XIANHAI_MAP: Object.freeze(XIANHAI_MAP),
        ZODIAC_DATES: Object.freeze(ZODIAC_DATES),
        ZODIAC_RULERS: Object.freeze(ZODIAC_RULERS),
        ZODIAC_SYMBOLS: Object.freeze(ZODIAC_SYMBOLS),
        ZODIAC_ELEMENT: Object.freeze(ZODIAC_ELEMENT),
        CHINESE_ZODIAC_SYMBOLS: Object.freeze(CHINESE_ZODIAC_SYMBOLS),

        // 函数
        getGanZhi,
        getChineseZodiac,
        getAnimalWuxing,
        getZodiacSign,
        getElementByZodiac,
        isSheng,
        isKe,
        calcWuxingScore,
        normalizeScore,
        randomRange,
        getLuckyColor,
        getLuckyNumber,
        getLuckyDirection,
        getOverallAdvice
    });
})();
