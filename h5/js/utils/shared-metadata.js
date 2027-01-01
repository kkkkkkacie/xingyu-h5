/**
 * 星语 - 公共元数据模块
 * 统一管理天干地支、五行、星座等基础数据
 */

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

// 地支对应生肖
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

// 星座守护星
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

// 星座符号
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

// 星座五行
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

// 生肖符号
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
// 地支关系
// ============================================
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
    申: ['子', '辰'], // 申子辰合水
    子: ['申', '辰'],
    辰: ['申', '子'],
    亥: ['卯', '未'], // 亥卯未合木
    卯: ['亥', '未'],
    未: ['亥', '卯'],
    寅: ['午', '戌'], // 寅午戌合火
    午: ['寅', '戌'],
    戌: ['寅', '午'],
    巳: ['酉', '丑'], // 巳酉丑合金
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

// ============================================
// 历法计算函数
// ============================================

/**
 * 获取日期的天干地支
 */
function getGanZhi(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    // 年干支：以 1984 年（甲子年）为基准，按公历年边界（未按立春界，简化口径）
    const yearOffset = year - 1984;
    const yearGanIndex = ((yearOffset % 10) + 10) % 10;
    const yearZhiIndex = ((yearOffset % 12) + 12) % 12;
    const yearGan = TIAN_GAN[yearGanIndex];
    const yearZhi = DI_ZHI[yearZhiIndex];

    // 月干支：近似以公历月映射节令月（寅≈公历2月），月干按五虎遁
    const monthZhiIndex = month % 12;
    const monthZhiOrder = ((monthZhiIndex - 2 + 12) % 12) + 1; // 寅=1 起
    const monthGanIndex = ((((yearGanIndex + 1) * 2 + monthZhiOrder) % 10) + 9) % 10;
    const monthZhi = DI_ZHI[monthZhiIndex];
    const monthGan = TIAN_GAN[monthGanIndex];

    // 日干支：以 1970-01-01（辛巳日）为基准，按 UTC 日序连续计数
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
 * 获取生肖
 */
function getChineseZodiac(year) {
    const zhiIndex = (year - 4) % 12;
    const zhi = DI_ZHI[(zhiIndex + 12) % 12];
    return ZODIAC_ANIMALS[zhi];
}

/**
 * 获取生肖五行
 */
function getAnimalWuxing(animal) {
    // 去掉emoji，只保留中文
    const pureAnimal = animal.replace(/[^\u4e00-\u9fa5]/g, '');

    // 在 ZODIAC_ANIMALS 的值中查找
    const zhiKey = Object.keys(ZODIAC_ANIMALS).find(key => {
        const value = ZODIAC_ANIMALS[key];
        // 去掉emoji后比较
        const pureValue = value.replace(/[^\u4e00-\u9fa5]/g, '');
        return pureValue === pureAnimal;
    });

    return zhiKey ? ZHI_ELEMENT[zhiKey] : '水';
}

/**
 * 获取星座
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
 * 获取星座对应的五行
 */
function getElementByZodiac(zodiac) {
    const element = ZODIAC_ELEMENT[zodiac] || '火';
    return element === '风' ? '木' : element;
}

// ============================================
// 五行分析函数
// ============================================

/**
 * 判断五行相生
 */
function isSheng(wuxing1, wuxing2) {
    return WUXING_SHENG[wuxing1] === wuxing2;
}

/**
 * 判断五行相克
 */
function isKe(wuxing1, wuxing2) {
    return WUXING_KE[wuxing1] === wuxing2;
}

/**
 * 计算五行关系得分
 */
function calcWuxingScore(wuxing1, wuxing2) {
    if (wuxing1 === wuxing2) return 70; // 比和
    if (isSheng(wuxing1, wuxing2)) return 85; // 我生他
    if (isSheng(wuxing2, wuxing1)) return 90; // 他生我
    if (isKe(wuxing1, wuxing2)) return 65; // 我克他
    if (isKe(wuxing2, wuxing1)) return 45; // 他克我
    return 60;
}

// ============================================
// 辅助函数
// ============================================

/**
 * 标准化得分到0-100范围
 */
function normalizeScore(score) {
    return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * 随机范围
 */
function randomRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 获取幸运色
 */
function getLuckyColor(sign, date) {
    const day = date.getDate();
    const colors = ['红色', '蓝色', '绿色', '黄色', '紫色', '金色', '白色', '黑色'];
    return colors[(day + sign.length) % colors.length];
}

/**
 * 获取幸运数字
 */
function getLuckyNumber(birthDate, targetDate) {
    const diff = Math.floor((targetDate - birthDate) / 86400000);
    return (((diff % 9) + 9) % 9) + 1;
}

/**
 * 获取幸运方位
 */
function getLuckyDirection(sign, date) {
    const directions = ['东方', '南方', '西方', '北方'];
    const day = date.getDate();
    return directions[day % 4];
}

/**
 * 获取综合建议
 */
function getOverallAdvice(score) {
    if (score >= 85) return '运势大好，把握机遇！';
    if (score >= 70) return '运势良好，积极进取！';
    if (score >= 55) return '运势平稳，保持稳定！';
    if (score >= 40) return '运势一般，谨慎行事！';
    return '运势低迷，韬光养晦！';
}
