/**
 * 求签祈福数据模块
 */

// 灵签类型
const PRAYER_TYPES = {
    yuelao: {
        name: '月老灵签',
        icon: '💑',
        description: '姻缘求签，问姻缘前程',
        color: '#FF6B9D'
    },
    caishen: {
        name: '财神灵签',
        icon: '💰',
        description: '财运求签，问事业财运',
        color: '#FFD700'
    },
    health: {
        name: '健康灵签',
        icon: '🏥',
        description: '健康求签，问身体安康',
        color: '#4CAF50'
    },
    xueye: {
        name: '学业灵签',
        icon: '📚',
        description: '学业求签，问考试升学',
        color: '#2196F3'
    },
    guanyin: {
        name: '幸福灵签',
        icon: '🙏',
        description: '幸福灵签，问家庭平安',
        color: '#9C27B0'
    }
};

// 通用灵签签文（简化版，每种20签）
const PRAYER_LOTS = {
    yuelao: [
        { number: 1, poem: '红线千条一线牵，姻缘早定在生前，佳人已约三生石，不用多求自如愿。', result: '上上签', meaning: '姻缘天定，佳人有约，心想事成。' },
        { number: 2, poem: '月下老人系良缘，千里姻缘一线牵，花好月圆人长久，白头偕老共百年。', result: '上签', meaning: '良缘已定，终成眷属，白头偕老。' },
        { number: 3, poem: '桃花盛开蝴蝶飞，佳人已向画楼归，东风若是解君意，早把真心送与伊。', result: '中平签', meaning: '缘分已至，需主动出击，真心表白。' },
        { number: 4, poem: '姻缘本是天注定，强求不得枉劳心，待到春风吹又起，自然花开遇知音。', result: '下下签', meaning: '时机未到，耐心等待，强求无益。' },
        { number: 5, poem: '千里姻缘一线牵，相逢何必曾相识，金风玉露一相逢，胜却人间无数。', result: '上上签', meaning: '美好相遇，命中注定，珍惜良缘。' },
        { number: 6, poem: '鹊桥高架银河边，织女牵牛会一年，若问良缘何处有，只在灯火阑珊处。', result: '上签', meaning: '良缘在近，留意身边，珍惜相遇。' },
        { number: 7, poem: '花开花落自有时，强求不得反成痴，顺其自然心宽广，良缘终会到身边。', result: '中平签', meaning: '缘分天定，耐心等待，不可强求。' },
        { number: 8, poem: '有缘千里来相会，无缘对面不相逢，一切随缘莫强求，良缘自会遇天公。', result: '中平签', meaning: '缘分天定，随遇而安，顺其自然。' },
        { number: 9, poem: '桃花朵朵开满枝头，蜂蝶纷纷绕花游，正是赏花好时节，莫待花落空悲秋。', result: '上签', meaning: '时机正好，把握机会，勇敢追求。' },
        { number: 10, poem: '月老红线系良缘，千里姻缘一线牵，若得佳人共白首，不负韶华不负天。', result: '上上签', meaning: '天作之合，珍惜良缘，共度一生。' }
    ],
    caishen: [
        { number: 1, poem: '财源滚滚进门庭，日进斗金利丰盈，贵人相助成大业，生意兴隆百业兴。', result: '上上签', meaning: '财运亨通，贵人相助，事业兴旺。' },
        { number: 2, poem: '东南西北处处财，八方来财聚宝盆，勤劳致富是正道，贪小失大不可为。', result: '上签', meaning: '财源广进，勤劳致富，切忌贪婪。' },
        { number: 3, poem: '求财不易得财难，守得云开见月明，若是诚心经营去，黄金满屋自然来。', result: '中平签', meaning: '求财需勤，诚心经营，终有回报。' },
        { number: 4, poem: '财运平平需守成，不可投机取巧赢，稳扎稳打慢慢来，自然财富会降临。', result: '下下签', meaning: '财运一般，谨慎投资，稳扎稳打。' },
        { number: 5, poem: '正财偏财皆可得，但需努力不蹉跎，把握时机创大业，富贵荣华指日待。', result: '上签', meaning: '财路畅通，把握时机，创造财富。' },
        { number: 6, poem: '财神今日送财来，金银满屋喜满怀，善用财富行善事，福报绵绵子孙来。', result: '上签', meaning: '财运亨通，善用财富，福泽后代。' },
        { number: 7, poem: '财运虽然有小阻，只要坚持必有功，守得云开见月明，黄金遍地自然来。', result: '中平签', meaning: '暂时受阻，坚持努力，终有收获。' },
        { number: 8, poem: '求财之路多坎坷，唯有诚心能感格，积德行善是天道，财富自然跟着来。', result: '中平签', meaning: '求财需诚，积德行善，财运自来。' },
        { number: 9, poem: '商机无限在眼前，把握时机创财富，胆大心细去开拓，财富自然滚滚来。', result: '上上签', meaning: '商机无限，勇敢开拓，财富自来。' },
        { number: 10, poem: '财气冲天喜气盈，八方来财聚门庭，贵人指引创大业，富贵荣华享一生。', result: '上上签', meaning: '财气冲天，贵人指引，富贵荣华。' }
    ],
    health: [
        { number: 1, poem: '身体康健福气来，精神饱满笑颜开，日常养生要注意，健康长寿乐开怀。', result: '上上签', meaning: '身体健康，精神饱满，注意养生。' },
        { number: 2, poem: '身体无病就是福，不要自寻烦恼多，保持心情常舒畅，健康自然跟着你。', result: '上签', meaning: '身心健康，保持乐观，健康常在。' },
        { number: 3, poem: '身体微恙需注意，及早治疗莫延迟，平时保养要重视，健康无价要珍惜。', result: '中平签', meaning: '身体小恙，及早就医，重视保养。' },
        { number: 4, poem: '健康需要靠保养，饮食起居要正常，切莫熬夜伤身体，早睡早起身体强。', result: '下签', meaning: '健康受损，需要调整，注意作息。' },
        { number: 5, poem: '身体安康福气多，注意饮食别乱吃，适当运动强体魄，健康长寿乐呵呵。', result: '上签', meaning: '身体健康，合理饮食，适当运动。' },
        { number: 6, poem: '心情舒畅是良药，乐观开朗病自消，保持心态要平和，健康自然没烦恼。', result: '上签', meaning: '心情舒畅，乐观开朗，身体健康。' },
        { number: 7, poem: '养生之道在平时，莫等病来才着急，早睡早起身体好，健康长寿百年期。', result: '中平签', meaning: '养生需平时，作息规律，健康长寿。' },
        { number: 8, poem: '身体不适莫硬撑，及早求医是正经，讳疾忌医不可取，健康第一要记清。', result: '中平签', meaning: '身体不适，及时就医，健康第一。' },
        { number: 9, poem: '身心健康福寿长，劳逸结合要适当，切莫过劳伤身体，健康无价要珍藏。', result: '上签', meaning: '身心健康，劳逸结合，珍惜健康。' },
        { number: 10, poem: '健康是福要珍惜，身体是本莫透支，平安喜乐每一天，健康长寿正当时。', result: '上上签', meaning: '健康是福，爱护身体，健康长寿。' }
    ],
    xueye: [
        { number: 1, poem: '学业进步步步高，金榜题名在今朝，勤学苦练是正道，功成名就乐逍遥。', result: '上上签', meaning: '学业进步，勤学苦练，金榜题名。' },
        { number: 2, poem: '读书破万卷，下笔如有神，今日努力苦攻读，他朝题名定中。', result: '上签', meaning: '勤学苦读，积累知识，考试成功。' },
        { number: 3, poem: '学业虽然有小挫，不要灰心再继续，只要坚持不放弃，成功就在眼前处。', result: '中平签', meaning: '暂时受挫，不要灰心，坚持努力。' },
        { number: 4, poem: '学习需要耐心和恒心，切莫急躁求速成，稳扎稳打步步进，学业有成自然成。', result: '中平签', meaning: '学习需要耐心，稳扎稳打，步步为营。' },
        { number: 5, poem: '聪明才智天赋予，勤奋学习必功成，抓住机会展才华，学业事业双丰收。', result: '上上签', meaning: '才华横溢，勤奋学习，必有大成。' },
        { number: 6, poem: '考试成绩虽未理想，但不要灰心丧气，总结经验继续努力，下次定能取得佳绩。', result: '中平签', meaning: '考试失利，总结经验，继续努力。' },
        { number: 7, poem: '学习路上有贵人，指引迷津助前行，虚心请教勤学习，学业有成谢师恩。', result: '上签', meaning: '贵人相助，虚心请教，学业进步。' },
        { number: 8, poem: '书山有路勤为径，学海无涯苦作舟，只要坚持不放弃，学海无涯任遨游。', result: '上签', meaning: '勤奋学习，坚持不懈，学海无涯。' },
        { number: 9, poem: '天赋加勤奋等于成功，发挥所长避所短，自信满满迎考试，金榜题名定成功。', result: '上上签', meaning: '天赋勤奋，发挥优势，考试必胜。' },
        { number: 10, poem: '学业有成非一日，十年寒窗苦读功，今日苦读来日方，一举成名天下知。', result: '上上签', meaning: '十年寒窗，苦读有功，一举成名。' }
    ],
    guanyin: [
        { number: 1, poem: '家庭和睦万事兴，观音保佑福满庭，心存善念积德行，平安顺遂伴终生。', result: '上上签', meaning: '家庭和睦，心存善念，观音保佑。' },
        { number: 2, poem: '观音慈悲护众生，有求必应显威灵，诚心祈祷保安康，全家福乐享太平。', result: '上签', meaning: '观音保佑，诚心祈祷，全家平安。' },
        { number: 3, poem: '家庭琐事多纷扰，保持冷静莫争吵，互相包容多理解，家和万事自然兴。', result: '中平签', meaning: '家庭琐事，冷静处理，和睦相处。' },
        { number: 4, poem: '家运平平需谨慎，防微杜渐保平安，若有矛盾早化解，家庭和睦福气来。', result: '中平签', meaning: '家运一般，谨慎处理，保持和睦。' },
        { number: 5, poem: '观音赐福到家庭，保佑全家都安宁，心存善念多积德，福泽绵长子孙兴。', result: '上上签', meaning: '观音赐福，全家安宁，福泽绵长。' },
        { number: 6, poem: '家人健康要关心，嘘寒问暖显真情，互相照顾显爱意，家庭温暖幸福临。', result: '上签', meaning: '关心家人，互相照顾，家庭幸福。' },
        { number: 7, poem: '家庭需要多沟通，理解包容是关键，坦诚相待解矛盾，家和万事自然兴。', result: '中平签', meaning: '多沟通，理解包容，解决矛盾。' },
        { number: 8, poem: '观音灵签显神威，保佑全家都顺遂，只要心存善念行，自然平安福满门。', result: '上签', meaning: '观音保佑，心存善念，全家平安。' },
        {number: 9, poem: '家庭和睦福自来，互相尊重是关键，共同经营小家庭，幸福美满乐开怀。', result: '上签', meaning: '互相尊重，共同经营，幸福美满。' },
        { number: 10, poem: '观音菩萨显神灵，保佑全家都安宁，诚心祷告保安康，福禄满堂喜盈门。', result: '上上签', meaning: '观音显灵，保佑全家，福禄满堂。' }
    ]
};

/**
 * 获取指定类型的灵签
 * @param {string} type - 灵签类型
 * @param {number} number - 签号（可选）
 * @returns {object} 抽签结果
 */
function drawPrayer(type, number = null) {
    const lots = PRAYER_LOTS[type];
    if (!lots) {
        // 生成随机签
        return generateRandomLot(type);
    }

    if (number) {
        return lots[number - 1];
    }

    // 随机抽取
    const index = Math.floor(Math.random() * lots.length);
    return lots[index];
}

/**
 * 生成随机签文（备用）
 */
function generateRandomLot(type) {
    const typeInfo = PRAYER_TYPES[type];
    const number = Math.floor(Math.random() * 10) + 1;

    const poems = {
        yuelao: [
            '千里姻缘一线牵，相逢何必曾相识。',
            '月老红线系良缘，佳偶天成共百年。',
            '桃花运开正当时，把握机缘遇良缘。'
        ],
        caishen: [
            '财源滚滚进门庭，日进斗金利丰盈。',
            '财神今日送财来，金银满屋喜满怀。',
            '商机无限在眼前，把握时机创财富。'
        ],
        health: [
            '身体康健福气来，精神饱满笑颜开。',
            '健康无价要珍惜，养生有道福寿来。',
            '身心健康福寿长，平安喜乐每一天。'
        ],
        xueye: [
            '学业进步步步高，金榜题名在今朝。',
            '书山有路勤为径，学海无涯苦作舟。',
            '勤学苦练是正道，功成名就乐逍遥。'
        ],
        guanyin: [
            '观音慈悲护众生，有求必应显威灵。',
            '观音赐福到家庭，保佑全家都安宁。',
            '观音灵签显神威，保佑全家都顺遂。'
        ]
    };

    const fortunes = ['上上签', '上签', '中平签'];
    const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];

    return {
        number,
        poem: poems[type][Math.floor(Math.random() * poems[type].length)],
        result: fortune,
        meaning: typeInfo.description + '，' + fortune
    };
}

/**
 * 解签
 */
function interpretPrayer(type, lot, question = '') {
    const typeInfo = PRAYER_TYPES[type];
    const questions = {
        yuelao: ['姻缘', '感情', '爱情', '婚姻', '桃花'],
        caishen: ['财运', '生意', '投资', '工作', '收入'],
        health: ['健康', '身体', '病情', '养生', '锻炼'],
        xueye: ['学业', '考试', '学习', '升学', '成绩'],
        guanyin: ['平安', '家庭', '安全', '顺遂', '祈福']
    };

    const relevantQuestions = questions[type] || [];
    const isRelevant = question && relevantQuestions.some(q => question.includes(q));

    return {
        type: typeInfo.name,
        icon: typeInfo.icon,
        lot: lot,
        interpretation: isRelevant
            ? `关于${question}，${lot.meaning}`
            : lot.meaning,
        advice: getPrayerAdvice(type, lot.result)
    };
}

/**
 * 获取祈福建议
 */
function getPrayerAdvice(type, fortune) {
    const advices = {
        yuelao: {
            '上上签': '姻缘大好，把握机会，勇敢表白！',
            '上签': '感情顺利，积极经营，良缘可期。',
            '中平签': '感情平稳，耐心等待，顺其自然。',
            '下签': '感情受阻，暂缓行动，修身养性。'
        },
        caishen: {
            '上上签': '财运亨通，把握商机，大胆投资！',
            '上签': '财运不错，努力经营，必有收获。',
            '中平签': '财运平稳，谨慎投资，稳扎稳打。',
            '下签': '财运不佳，保守行事，等待时机。'
        },
        health: {
            '上上签': '身体康健，保持现状，继续加油！',
            '上签': '健康状况良好，注意保养，保持乐观。',
            '中平签': '身体一般，注意休息，调整作息。',
            '下签': '健康受损，及早就医，好好休息。'
        },
        xueye: {
            '上上签': '学业大进，保持势头，再接再厉！',
            '上签': '学业顺利，继续努力，必有收获。',
            '中平签': '学业平稳，调整方法，稳步前进。',
            '下签': '学业受挫，调整心态，寻求帮助。'
        },
        guanyin: {
            '上上签': '观音保佑，心愿可达，心想事成！',
            '上签': '观音庇佑，平安顺遂，福泽绵长。',
            '中平签': '保持善念，诚心祈祷，必有回应。',
            '下签': '多行善事，积德修身，静待佳音。'
        }
    };

    return advices[type][fortune] || '保持善念，诚心祈祷。';
}
