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
        {
            number: 1,
            poem: '红线千条一线牵，姻缘早定在生前，佳人已约三生石，不用多求自如愿。',
            result: '上上签',
            meaning: '姻缘天定，佳人有约，心想事成。'
        },
        {
            number: 2,
            poem: '月下老人系良缘，千里姻缘一线牵，花好月圆人长久，白头偕老共百年。',
            result: '上签',
            meaning: '良缘已定，终成眷属，白头偕老。'
        },
        {
            number: 3,
            poem: '桃花盛开蝴蝶飞，佳人已向画楼归，东风若是解君意，早把真心送与伊。',
            result: '中平签',
            meaning: '缘分已至，需主动出击，真心表白。'
        },
        {
            number: 4,
            poem: '姻缘本是天注定，强求不得枉劳心，待到春风吹又起，自然花开遇知音。',
            result: '下下签',
            meaning: '时机未到，耐心等待，强求无益。'
        },
        {
            number: 5,
            poem: '千里姻缘一线牵，相逢何必曾相识，金风玉露一相逢，胜却人间无数。',
            result: '上上签',
            meaning: '美好相遇，命中注定，珍惜良缘。'
        },
        {
            number: 6,
            poem: '鹊桥高架银河边，织女牵牛会一年，若问良缘何处有，只在灯火阑珊处。',
            result: '上签',
            meaning: '良缘在近，留意身边，珍惜相遇。'
        },
        {
            number: 7,
            poem: '花开花落自有时，强求不得反成痴，顺其自然心宽广，良缘终会到身边。',
            result: '中平签',
            meaning: '缘分天定，耐心等待，不可强求。'
        },
        {
            number: 8,
            poem: '有缘千里来相会，无缘对面不相逢，一切随缘莫强求，良缘自会遇天公。',
            result: '中平签',
            meaning: '缘分天定，随遇而安，顺其自然。'
        },
        {
            number: 9,
            poem: '桃花朵朵开满枝头，蜂蝶纷纷绕花游，正是赏花好时节，莫待花落空悲秋。',
            result: '上签',
            meaning: '时机正好，把握机会，勇敢追求。'
        },
        {
            number: 10,
            poem: '月老红线系良缘，千里姻缘一线牵，若得佳人共白首，不负韶华不负天。',
            result: '上上签',
            meaning: '天作之合，珍惜良缘，共度一生。'
        }
    ],
    caishen: [
        {
            number: 1,
            poem: '财源滚滚进门庭，日进斗金利丰盈，贵人相助成大业，生意兴隆百业兴。',
            result: '上上签',
            meaning: '财运亨通，贵人相助，事业兴旺。'
        },
        {
            number: 2,
            poem: '东南西北处处财，八方来财聚宝盆，勤劳致富是正道，贪小失大不可为。',
            result: '上签',
            meaning: '财源广进，勤劳致富，切忌贪婪。'
        },
        {
            number: 3,
            poem: '求财不易得财难，守得云开见月明，若是诚心经营去，黄金满屋自然来。',
            result: '中平签',
            meaning: '求财需勤，诚心经营，终有回报。'
        },
        {
            number: 4,
            poem: '财运平平需守成，不可投机取巧赢，稳扎稳打慢慢来，自然财富会降临。',
            result: '下下签',
            meaning: '财运一般，谨慎投资，稳扎稳打。'
        },
        {
            number: 5,
            poem: '正财偏财皆可得，但需努力不蹉跎，把握时机创大业，富贵荣华指日待。',
            result: '上签',
            meaning: '财路畅通，把握时机，创造财富。'
        },
        {
            number: 6,
            poem: '财神今日送财来，金银满屋喜满怀，善用财富行善事，福报绵绵子孙来。',
            result: '上签',
            meaning: '财运亨通，善用财富，福泽后代。'
        },
        {
            number: 7,
            poem: '财运虽然有小阻，只要坚持必有功，守得云开见月明，黄金遍地自然来。',
            result: '中平签',
            meaning: '暂时受阻，坚持努力，终有收获。'
        },
        {
            number: 8,
            poem: '求财之路多坎坷，唯有诚心能感格，积德行善是天道，财富自然跟着来。',
            result: '中平签',
            meaning: '求财需诚，积德行善，财运自来。'
        },
        {
            number: 9,
            poem: '商机无限在眼前，把握时机创财富，胆大心细去开拓，财富自然滚滚来。',
            result: '上上签',
            meaning: '商机无限，勇敢开拓，财富自来。'
        },
        {
            number: 10,
            poem: '财气冲天喜气盈，八方来财聚门庭，贵人指引创大业，富贵荣华享一生。',
            result: '上上签',
            meaning: '财气冲天，贵人指引，富贵荣华。'
        }
    ],
    health: [
        {
            number: 1,
            poem: '身体康健福气来，精神饱满笑颜开，日常养生要注意，健康长寿乐开怀。',
            result: '上上签',
            meaning: '身体健康，精神饱满，注意养生。'
        },
        {
            number: 2,
            poem: '身体无病就是福，不要自寻烦恼多，保持心情常舒畅，健康自然跟着你。',
            result: '上签',
            meaning: '身心健康，保持乐观，健康常在。'
        },
        {
            number: 3,
            poem: '身体微恙需注意，及早治疗莫延迟，平时保养要重视，健康无价要珍惜。',
            result: '中平签',
            meaning: '身体小恙，及早就医，重视保养。'
        },
        {
            number: 4,
            poem: '健康需要靠保养，饮食起居要正常，切莫熬夜伤身体，早睡早起身体强。',
            result: '下签',
            meaning: '健康受损，需要调整，注意作息。'
        },
        {
            number: 5,
            poem: '身体安康福气多，注意饮食别乱吃，适当运动强体魄，健康长寿乐呵呵。',
            result: '上签',
            meaning: '身体健康，合理饮食，适当运动。'
        },
        {
            number: 6,
            poem: '心情舒畅是良药，乐观开朗病自消，保持心态要平和，健康自然没烦恼。',
            result: '上签',
            meaning: '心情舒畅，乐观开朗，身体健康。'
        },
        {
            number: 7,
            poem: '养生之道在平时，莫等病来才着急，早睡早起身体好，健康长寿百年期。',
            result: '中平签',
            meaning: '养生需平时，作息规律，健康长寿。'
        },
        {
            number: 8,
            poem: '身体不适莫硬撑，及早求医是正经，讳疾忌医不可取，健康第一要记清。',
            result: '中平签',
            meaning: '身体不适，及时就医，健康第一。'
        },
        {
            number: 9,
            poem: '身心健康福寿长，劳逸结合要适当，切莫过劳伤身体，健康无价要珍藏。',
            result: '上签',
            meaning: '身心健康，劳逸结合，珍惜健康。'
        },
        {
            number: 10,
            poem: '健康是福要珍惜，身体是本莫透支，平安喜乐每一天，健康长寿正当时。',
            result: '上上签',
            meaning: '健康是福，爱护身体，健康长寿。'
        }
    ],
    xueye: [
        {
            number: 1,
            poem: '学业进步步步高，金榜题名在今朝，勤学苦练是正道，功成名就乐逍遥。',
            result: '上上签',
            meaning: '学业进步，勤学苦练，金榜题名。'
        },
        {
            number: 2,
            poem: '读书破万卷，下笔如有神，今日努力苦攻读，他朝题名定中。',
            result: '上签',
            meaning: '勤学苦读，积累知识，考试成功。'
        },
        {
            number: 3,
            poem: '学业虽然有小挫，不要灰心再继续，只要坚持不放弃，成功就在眼前处。',
            result: '中平签',
            meaning: '暂时受挫，不要灰心，坚持努力。'
        },
        {
            number: 4,
            poem: '学习需要耐心和恒心，切莫急躁求速成，稳扎稳打步步进，学业有成自然成。',
            result: '中平签',
            meaning: '学习需要耐心，稳扎稳打，步步为营。'
        },
        {
            number: 5,
            poem: '聪明才智天赋予，勤奋学习必功成，抓住机会展才华，学业事业双丰收。',
            result: '上上签',
            meaning: '才华横溢，勤奋学习，必有大成。'
        },
        {
            number: 6,
            poem: '考试成绩虽未理想，但不要灰心丧气，总结经验继续努力，下次定能取得佳绩。',
            result: '中平签',
            meaning: '考试失利，总结经验，继续努力。'
        },
        {
            number: 7,
            poem: '学习路上有贵人，指引迷津助前行，虚心请教勤学习，学业有成谢师恩。',
            result: '上签',
            meaning: '贵人相助，虚心请教，学业进步。'
        },
        {
            number: 8,
            poem: '书山有路勤为径，学海无涯苦作舟，只要坚持不放弃，学海无涯任遨游。',
            result: '上签',
            meaning: '勤奋学习，坚持不懈，学海无涯。'
        },
        {
            number: 9,
            poem: '天赋加勤奋等于成功，发挥所长避所短，自信满满迎考试，金榜题名定成功。',
            result: '上上签',
            meaning: '天赋勤奋，发挥优势，考试必胜。'
        },
        {
            number: 10,
            poem: '学业有成非一日，十年寒窗苦读功，今日苦读来日方，一举成名天下知。',
            result: '上上签',
            meaning: '十年寒窗，苦读有功，一举成名。'
        }
    ],
    guanyin: [
        {
            number: 1,
            poem: '家庭和睦万事兴，观音保佑福满庭，心存善念积德行，平安顺遂伴终生。',
            result: '上上签',
            meaning: '家庭和睦，心存善念，观音保佑。'
        },
        {
            number: 2,
            poem: '观音慈悲护众生，有求必应显威灵，诚心祈祷保安康，全家福乐享太平。',
            result: '上签',
            meaning: '观音保佑，诚心祈祷，全家平安。'
        },
        {
            number: 3,
            poem: '家庭琐事多纷扰，保持冷静莫争吵，互相包容多理解，家和万事自然兴。',
            result: '中平签',
            meaning: '家庭琐事，冷静处理，和睦相处。'
        },
        {
            number: 4,
            poem: '家运平平需谨慎，防微杜渐保平安，若有矛盾早化解，家庭和睦福气来。',
            result: '中平签',
            meaning: '家运一般，谨慎处理，保持和睦。'
        },
        {
            number: 5,
            poem: '观音赐福到家庭，保佑全家都安宁，心存善念多积德，福泽绵长子孙兴。',
            result: '上上签',
            meaning: '观音赐福，全家安宁，福泽绵长。'
        },
        {
            number: 6,
            poem: '家人健康要关心，嘘寒问暖显真情，互相照顾显爱意，家庭温暖幸福临。',
            result: '上签',
            meaning: '关心家人，互相照顾，家庭幸福。'
        },
        {
            number: 7,
            poem: '家庭需要多沟通，理解包容是关键，坦诚相待解矛盾，家和万事自然兴。',
            result: '中平签',
            meaning: '多沟通，理解包容，解决矛盾。'
        },
        {
            number: 8,
            poem: '观音灵签显神威，保佑全家都顺遂，只要心存善念行，自然平安福满门。',
            result: '上签',
            meaning: '观音保佑，心存善念，全家平安。'
        },
        {
            number: 9,
            poem: '家庭和睦福自来，互相尊重是关键，共同经营小家庭，幸福美满乐开怀。',
            result: '上签',
            meaning: '互相尊重，共同经营，幸福美满。'
        },
        {
            number: 10,
            poem: '观音菩萨显神灵，保佑全家都安宁，诚心祷告保安康，福禄满堂喜盈门。',
            result: '上上签',
            meaning: '观音显灵，保佑全家，福禄满堂。'
        }
    ]
};

/**
 * 获取指定类型的灵签
 * @param {string} type - 灵签类型
 * @param {number} number - 签号（可选）
 * @returns {object} 抽签结果
 */
function drawPrayer(type, number = null) {
    type = PRAYER_TYPES[type] ? type : 'yuelao'; // 防御：未知类型回退月老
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

// 问题类型关键词映射（更细粒度）
const QUESTION_KEYWORDS = {
    yuelao: {
        姻缘: ['姻缘', '缘分', '正缘', '婚姻', '结婚'],
        感情: ['感情', '恋爱', '恋情', '对象'],
        桃花: ['桃花', '脱单', '单身', '追求'],
        复合: ['复合', '和好', '挽回', '分手'],
        表白: ['表白', '告白', '在一起']
    },
    caishen: {
        事业: ['事业', '工作', '升职', '跳槽', '面试'],
        财运: ['财运', '赚钱', '发财', '收入'],
        投资: ['投资', '理财', '股票', '基金'],
        生意: ['生意', '经营', '开店', '创业', '销售'],
        债务: ['债务', '欠款', '还钱', '借贷']
    },
    health: {
        身体: ['身体', '健康', '体质', '免疫力'],
        疾病: ['疾病', '病情', '治疗', '手术', '病症'],
        心理: ['心理', '焦虑', '压力', '抑郁', '失眠'],
        养生: ['养生', '保健', '调理', '作息']
    },
    xueye: {
        考试: ['考试', '高考', '考研', '考级', '考证'],
        学习: ['学习', '成绩', '进步', '知识'],
        升学: ['升学', '入学', '录取', '面试'],
        毕业: ['毕业', '论文', '答辩', '就业']
    },
    guanyin: {
        家庭: ['家庭', '家人', '亲人', '父母', '孩子'],
        平安: ['平安', '安全', '顺利', '无灾'],
        运势: ['运势', '运气', '福气', '转运'],
        愿望: ['愿望', '心愿', '祈求', '希望']
    }
};

// 问题类型的个性化解读模板
const QUESTION_TYPE_INTERPRETATIONS = {
    yuelao: {
        姻缘: {
            prefix: '【姻缘运解析】',
            focus: 'singles,couples,marriage'
        },
        感情: {
            prefix: '【感情运解析】',
            focus: 'singles,couples'
        },
        桃花: {
            prefix: '【桃花运解析】',
            focus: 'singles'
        },
        复合: {
            prefix: '【复合运解析】',
            focus: 'couples'
        },
        表白: {
            prefix: '【表白运解析】',
            focus: 'singles,couples'
        }
    },
    caishen: {
        事业: {
            prefix: '【事业运解析】',
            focus: 'career'
        },
        财运: {
            prefix: '【财运解析】',
            focus: 'career,investment'
        },
        投资: {
            prefix: '【投资运解析】',
            focus: 'investment'
        },
        生意: {
            prefix: '【生意运解析】',
            focus: 'business'
        },
        债务: {
            prefix: '【财务状况解析】',
            focus: 'career,business'
        }
    },
    health: {
        身体: {
            prefix: '【身体健康解析】',
            focus: 'physical'
        },
        疾病: {
            prefix: '【疾病康复解析】',
            focus: 'physical,lifestyle'
        },
        心理: {
            prefix: '【心理健康解析】',
            focus: 'mental'
        },
        养生: {
            prefix: '【养生建议解析】',
            focus: 'lifestyle,physical'
        }
    },
    xueye: {
        考试: {
            prefix: '【考试运解析】',
            focus: 'exam'
        },
        学习: {
            prefix: '【学习运解析】',
            focus: 'study'
        },
        升学: {
            prefix: '【升学运解析】',
            focus: 'exam,career'
        },
        毕业: {
            prefix: '【毕业就业解析】',
            focus: 'career'
        }
    },
    guanyin: {
        家庭: {
            prefix: '【家庭运解析】',
            focus: 'family,parents'
        },
        平安: {
            prefix: '【平安运解析】',
            focus: 'harmony'
        },
        运势: {
            prefix: '【综合运势解析】',
            focus: 'family,harmony'
        },
        愿望: {
            prefix: '【愿望实现解析】',
            focus: 'family,harmony'
        }
    }
};

/**
 * 检测用户问题的具体类型
 */
function detectQuestionType(type, question) {
    if (!question) return null;

    const keywords = QUESTION_KEYWORDS[type];
    if (!keywords) return null;

    for (const [qType, words] of Object.entries(keywords)) {
        if (words.some(word => question.includes(word))) {
            return qType;
        }
    }
    return null;
}

/**
 * 解签（增强版 - 包含专业化解读和问题针对性分析）
 */
function interpretPrayer(type, lot, question = '') {
    type = PRAYER_TYPES[type] ? type : 'yuelao'; // 防御：未知类型回退月老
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

    // 检测具体问题类型
    const questionType = detectQuestionType(type, question);

    // 获取专业化解读
    const specialized = SPECIALIZED_INTERPRETATIONS[type]?.[lot.result];
    let detailedInterpretation = '';
    const aspects = {};
    let actions = [];

    if (specialized) {
        // 如果检测到具体问题类型，优先展示相关解读
        if (questionType && QUESTION_TYPE_INTERPRETATIONS[type]?.[questionType]) {
            const qTypeConfig = QUESTION_TYPE_INTERPRETATIONS[type][questionType];
            const focusKeys = qTypeConfig.focus.split(',');

            // 添加问题类型前缀
            detailedInterpretation = `${qTypeConfig.prefix} ${specialized.summary}\n\n`;
            detailedInterpretation += `您问的是关于「${questionType}」的问题，以下是针对性的签文解读：\n\n`;

            // 优先展示与问题相关的方面
            if (specialized.aspects) {
                // 先展示相关的
                focusKeys.forEach(key => {
                    if (specialized.aspects[key]) {
                        aspects[key] = specialized.aspects[key];
                        detailedInterpretation += specialized.aspects[key] + '\n\n';
                    }
                });

                // 再展示其他的作为补充
                const otherAspects = {};
                Object.entries(specialized.aspects).forEach(([key, value]) => {
                    if (!focusKeys.includes(key)) {
                        otherAspects[key] = value;
                        detailedInterpretation += value + '\n\n';
                    }
                });
                Object.assign(aspects, otherAspects);
            }
        } else {
            // 没有检测到具体类型，展示全部解读
            detailedInterpretation = `【签文总解】${specialized.summary}\n\n`;
            if (specialized.aspects) {
                Object.entries(specialized.aspects).forEach(([key, aspect]) => {
                    aspects[key] = aspect;
                    detailedInterpretation += aspect + '\n\n';
                });
            }
        }
        actions = specialized.actions || [];
    }

    // 生成问题相关的个性化解读
    let personalInterpretation = '';
    if (question) {
        personalInterpretation = generatePersonalizedInterpretation(type, lot, question, questionType);
    }

    return {
        type: typeInfo.name,
        icon: typeInfo.icon,
        lot: lot,
        interpretation: isRelevant ? `关于${question}，${lot.meaning}` : lot.meaning,
        detailedInterpretation: detailedInterpretation.trim(),
        personalInterpretation: personalInterpretation,
        aspects: aspects,
        actions: actions,
        advice: getPrayerAdvice(type, lot.result),
        questionType: questionType,
        isRelevant: isRelevant
    };
}

/**
 * 生成个性化解读（根据用户问题生成针对性评语）
 */
function generatePersonalizedInterpretation(type, lot, question, questionType) {
    const fortune = lot.result;
    const fortuneLevel = getFortuneLevel(fortune);

    // 问题相关的个性化评语模板
    const personalTemplates = {
        yuelao: {
            high: [
                `从签文来看，您问的"${question}"有非常好的兆头！月老已经为您准备好了良缘，只需保持积极乐观的心态，真爱即将降临。`,
                `签文显示您的姻缘运势极佳！关于"${question}"，现在是行动的最佳时机，勇敢追求心中所想，幸福就在眼前。`,
                `恭喜您抽到上上签！关于"${question}"，天时地利人和都已具备，这是命中注定的好机缘，珍惜眼前人。`
            ],
            medium: [
                `签文显示，关于"${question}"，目前运势平稳向好。缘分需要时间培养，耐心等待的同时也要主动创造机会。`,
                `从签文来看，"${question}"的运势处于积累期。保持真诚和耐心，该来的缘分终会到来。`,
                `签文提示，关于"${question}"，现在不是急于求成的时候。静心等待，顺其自然，好运会来敲门。`
            ],
            low: [
                `签文提示，关于"${question}"，目前时机尚未成熟。建议先专注于自我提升，当你变得更好时，缘分自然会来。`,
                `从签文来看，"${question}"暂时受阻。不必灰心，这也许是上天在考验你的耐心，静待时机会有转机。`,
                `签文显示当前运势偏低，关于"${question}"，建议暂缓行动，多反思自己，修身养性等待时机。`
            ]
        },
        caishen: {
            high: [
                `签文显示，关于"${question}"，财运亨通！现在是把握机会的最佳时机，大胆行动必有丰厚回报。`,
                `从签文来看，"${question}"的财运非常好！财神爷已经为您打开了财富之门，抓住机会创造财富。`,
                `恭喜您！关于"${question}"，签文预示着丰收在望。无论是正财还是偏财，都有可观的收获。`
            ],
            medium: [
                `签文显示，关于"${question}"，财运平稳。建议稳扎稳打，通过努力工作获得稳定收入，不宜冒险。`,
                `从签文来看，"${question}"的财运处于积累期。保持现状的同时，可以适度规划未来，稳步前进。`,
                `签文提示，关于"${question}"，需要耐心经营。财不进急门，稳中求进才是正道。`
            ],
            low: [
                `签文显示，关于"${question}"，财运暂时低迷。建议保守理财，控制开支，等待时机好转。`,
                `从签文来看，"${question}"近期需要谨慎。不宜进行大额投资或借贷，守成为上。`,
                `签文提示，关于"${question}"，需要格外小心财务问题。检查开支，避免不必要的花费。`
            ]
        },
        health: {
            high: [
                `签文显示，关于"${question}"，身体健康状况良好！继续保持健康的生活方式，福寿绵长。`,
                `从签文来看，"${question}"的运势很好！身体状况稳定，精神饱满，是调养的好时机。`,
                `恭喜您！关于"${question}"，签文预示着安康顺遂。保持乐观心态，健康自然常伴左右。`
            ],
            medium: [
                `签文显示，关于"${question}"，需要注意调养。虽然无大碍，但也要重视身体发出的信号。`,
                `从签文来看，"${question}"需要适当关注。调整作息，保持良好习惯，身体会逐渐好转。`,
                `签文提示，关于"${question}"，现在是养生调理的时机。注意饮食起居，预防胜于治疗。`
            ],
            low: [
                `签文显示，关于"${question}"，健康需要重视。建议尽快就医检查，不要讳疾忌医。`,
                `从签文来看，"${question}"需要及时调理。身体是革命的本钱，请务必重视，早日康复。`,
                `签文提示，关于"${question}"，健康运势偏低。请放慢脚步，多休息，必要时寻求医疗帮助。`
            ]
        },
        xueye: {
            high: [
                `签文显示，关于"${question}"，学业运势极佳！现在努力必有回报，金榜题名指日可待。`,
                `从签文来看，"${question}"的前景光明！学习效率高，考试发挥好，继续保持。`,
                `恭喜您！关于"${question}"，签文预示着学业大成。相信自己的能力，勇攀高峰！`
            ],
            medium: [
                `签文显示，关于"${question}"，学业运势平稳。需要调整学习方法，坚持不懈终会有收获。`,
                `从签文来看，"${question}"需要更多努力。找到适合自己的学习方式，稳步前进。`,
                `签文提示，关于"${question}"，现在是积累期。脚踏实地，一步一个脚印，成功属于有准备的人。`
            ],
            low: [
                `签文显示，关于"${question}"，学业遇到瓶颈。不要气馁，调整方法，寻求帮助，会迎来转机。`,
                `从签文来看，"${question}"需要重新规划。反思学习方法，找出问题所在，加倍努力。`,
                `签文提示，关于"${question}"，暂时会有挑战。保持信心，失败是成功之母，坚持就是胜利。`
            ]
        },
        guanyin: {
            high: [
                `签文显示，关于"${question}"，观音菩萨已经听到了您的祈愿，福泽将至，心想事成！`,
                `从签文来看，"${question}"的运势非常好！观音庇佑，平安顺遂，万事如意。`,
                `恭喜您！关于"${question}"，签文预示着福报来临。心诚则灵，您的祈愿将得到回应。`
            ],
            medium: [
                `签文显示，关于"${question}"，诚心祈祷必有回应。保持善念，多行善事，福报自来。`,
                `从签文来看，"${question}"需要耐心等待。观音菩萨会保佑您，但需要时间和善缘的积累。`,
                `签文提示，关于"${question}"，现在是修身积德的时机。心善福至，善念会带来好运。`
            ],
            low: [
                `签文显示，关于"${question}"，需要多积福德。多行善事，修身养性，困难终将过去。`,
                `从签文来看，"${question}"暂时有小阻碍。保持正念，真诚待人，自会有贵人相助。`,
                `签文提示，关于"${question}"，需要诚心祈福。观音大士慈悲为怀，心诚则灵，困难会化解。`
            ]
        }
    };

    const templates = personalTemplates[type]?.[fortuneLevel] || [];
    if (templates.length === 0) return '';

    // 使用种子随机选择一个模板
    const seed = (question.length * 17 + lot.number * 31) % templates.length;
    return templates[seed] || templates[0];
}

/**
 * 获取运势等级
 */
function getFortuneLevel(fortune) {
    if (fortune === '上上签') return 'high';
    if (fortune === '上签') return 'high';
    if (fortune === '中平签') return 'medium';
    if (fortune === '下签') return 'low';
    if (fortune === '下下签') return 'low';
    return 'medium';
}

// 专业化解读数据 - 按签类型和签等级细分
const SPECIALIZED_INTERPRETATIONS = {
    yuelao: {
        上上签: {
            summary: '姻缘天定，佳偶天成',
            aspects: {
                singles:
                    '🌹 单身者：真爱即将降临，近期社交活动中可能遇到心仪对象，对方与你命中注定，把握相遇的每一刻。',
                couples: '💕 有伴者：感情升温，是确定关系、求婚或步入婚姻殿堂的最佳时机，两人心心相印。',
                marriage: '💒 婚姻：夫妻恩爱，家庭和睦，适合添丁或家庭旅行，感情更加稳固。'
            },
            actions: ['多参加社交活动', '主动表达心意', '精心准备浪漫约会', '佩戴粉色饰品增缘']
        },
        上签: {
            summary: '良缘可期，用心经营',
            aspects: {
                singles: '🌸 单身者：桃花运旺，有机会认识优秀的异性，但需要主动出击，展现真实自我。',
                couples: '💖 有伴者：感情稳定发展，可以计划未来，增进了解和信任。',
                marriage: '🏠 婚姻：家庭生活和谐，适合共同规划未来，商议重要决定。'
            },
            actions: ['保持积极心态', '注意个人形象', '真诚沟通交流', '珍惜相处时光']
        },
        中平签: {
            summary: '缘分未到，耐心等待',
            aspects: {
                singles: '🌱 单身者：缘分还在路上，不必焦虑，先提升自己，最好的总会迟到。',
                couples: '❤️ 有伴者：感情进入平淡期，需要共同努力经营，用心创造小惊喜。',
                marriage: '🏡 婚姻：家庭琐事较多，需要多沟通理解，避免因小事产生隔阂。'
            },
            actions: ['专注自我提升', '保持耐心和信心', '多与朋友交流', '不要急于求成']
        },
        下签: {
            summary: '时机未至，静待良缘',
            aspects: {
                singles: '🍂 单身者：暂时不宜主动追求，先修身养性，提升内在魅力。',
                couples: '💔 有伴者：感情可能面临考验，需要冷静沟通，避免冲动行事。',
                marriage: '⚠️ 婚姻：家庭可能有小摩擦，需要多包容理解，以和为贵。'
            },
            actions: ['反省自身不足', '学会独处与成长', '避免感情纠葛', '静待时机转变']
        },
        下下签: {
            summary: '情路坎坷，谨慎行事',
            aspects: {
                singles: '🌑 单身者：近期不宜强求姻缘，专注事业或其他领域，待时机成熟。',
                couples: '⚡ 有伴者：感情危机潜伏，需要认真对待问题，冷静思考是否适合。',
                marriage: '🔴 婚姻：家庭矛盾可能激化，需要冷静处理，必要时寻求帮助。'
            },
            actions: ['暂缓感情决定', '理性分析问题', '寻求长辈建议', '做好心理准备']
        }
    },
    caishen: {
        上上签: {
            summary: '财运亨通，八方来财',
            aspects: {
                career: '💼 事业：工作顺利，有升职加薪的机会，贵人相助，项目推进顺利。',
                investment: '📈 投资：投资眼光精准，适合进行长期投资，回报丰厚。',
                business: '🏪 生意：客源不断，业绩飙升，适合开拓新市场或扩大经营。'
            },
            actions: ['把握商业机会', '大胆投资理财', '扩展人脉资源', '做好资金规划']
        },
        上签: {
            summary: '财运上升，稳中求进',
            aspects: {
                career: '💼 事业：工作稳定发展，有加薪或奖金的机会，继续努力会有回报。',
                investment: '📊 投资：适合稳健型投资，选择熟悉的领域，收益可期。',
                business: '🏬 生意：经营状况良好，可以尝试新的营销策略增加收入。'
            },
            actions: ['努力工作创收', '合理配置资产', '学习理财知识', '开拓副业渠道']
        },
        中平签: {
            summary: '财运平稳，守成为上',
            aspects: {
                career: '💼 事业：工作按部就班，收入稳定但增幅有限，不宜跳槽。',
                investment: '📉 投资：投资需谨慎，不宜冒险，以保本为主。',
                business: '🏪 生意：经营平稳，维持现状为主，不宜扩大投资。'
            },
            actions: ['量入为出', '控制开支', '储蓄备用', '避免投机']
        },
        下签: {
            summary: '财运低迷，谨慎理财',
            aspects: {
                career: '💼 事业：工作可能遇到阻碍，收入不稳定，需要谨慎应对。',
                investment: '⚠️ 投资：投资风险较大，建议观望，避免大额投资。',
                business: '🏪 生意：生意可能下滑，需要节省开支，寻找转机。'
            },
            actions: ['减少不必要开支', '不借钱投资', '保守理财', '等待时机']
        },
        下下签: {
            summary: '财运受阻，防破财损',
            aspects: {
                career: '💼 事业：事业可能遇到重大挫折，需要做好心理准备。',
                investment: '🚫 投资：投资极易亏损，务必避免任何投机行为。',
                business: '🏪 生意：经营困难，可能面临亏损，需要及时止损。'
            },
            actions: ['严控支出', '检查财务漏洞', '避免借贷', '寻求专业建议']
        }
    },
    health: {
        上上签: {
            summary: '身体康健，福寿绵长',
            aspects: {
                physical: '💪 身体：精力充沛，免疫力强，是调养身体的好时机。',
                mental: '🧠 心理：心情愉悦，心态平和，精神状态极佳。',
                lifestyle: '🏃 生活：作息规律，饮食健康，适合制定长期健康计划。'
            },
            actions: ['保持良好习惯', '适度运动锻炼', '定期体检', '保持乐观心态']
        },
        上签: {
            summary: '健康良好，注意保养',
            aspects: {
                physical: '💪 身体：整体健康，偶尔小恙不影响生活，注意预防。',
                mental: '😊 心理：情绪稳定，压力可控，学会释放负面情绪。',
                lifestyle: '🥗 生活：注意饮食均衡，适当运动，保持作息规律。'
            },
            actions: ['均衡营养饮食', '坚持运动习惯', '保证充足睡眠', '注意季节变化']
        },
        中平签: {
            summary: '身体一般，需调养',
            aspects: {
                physical: '💪 身体：有些小毛病，需要重视，不要忽视身体信号。',
                mental: '😔 心理：可能有些焦虑或压力，需要学会调节情绪。',
                lifestyle: '💤 生活：作息可能不规律，需要调整，改善生活习惯。'
            },
            actions: ['调整作息时间', '减少熬夜', '注意饮食清淡', '适当休息放松']
        },
        下签: {
            summary: '健康受损，及时调治',
            aspects: {
                physical: '💪 身体：身体有不适症状，需要及时就医检查。',
                mental: '😰 心理：心理压力较大，可能影响睡眠和食欲。',
                lifestyle: '⚠️ 生活：生活习惯需要改善，避免过度劳累。'
            },
            actions: ['尽快就医检查', '遵医嘱用药', '减少工作强度', '多休息多睡眠']
        },
        下下签: {
            summary: '健康堪忧，务必重视',
            aspects: {
                physical: '💪 身体：健康问题严重，必须尽快就医，不可拖延。',
                mental: '😢 心理：心理状态较差，可能需要专业帮助。',
                lifestyle: '🚨 生活：需要彻底改变生活方式，听从医生建议。'
            },
            actions: ['立即就医', '全面体检', '暂停工作休养', '寻求家人支持']
        }
    },
    xueye: {
        上上签: {
            summary: '学业有成，金榜题名',
            aspects: {
                study: '📚 学习：学习效率极高，知识点掌握牢固，成绩突飞猛进。',
                exam: '📝 考试：考试运极佳，发挥出色，容易取得理想成绩。',
                career: '🎓 事业：学业或事业发展顺利，有望获得重要机会或认可。'
            },
            actions: ['保持学习热情', '制定学习计划', '多与优秀者交流', '把握竞赛机会']
        },
        上签: {
            summary: '学业进步，继续努力',
            aspects: {
                study: '📚 学习：学习状态良好，进步明显，继续保持。',
                exam: '📝 考试：考试发挥正常，成绩符合预期或略超。',
                career: '💼 事业：工作或学业稳定发展，有机会获得提升。'
            },
            actions: ['坚持每日学习', '总结学习经验', '查漏补缺', '保持自信']
        },
        中平签: {
            summary: '学业平稳，需找方法',
            aspects: {
                study: '📚 学习：学习进度一般，可能遇到瓶颈，需要调整方法。',
                exam: '📝 考试：考试成绩中等，有提升空间。',
                career: '💼 事业：发展平稳，需要寻找突破口。'
            },
            actions: ['调整学习方法', '寻求帮助指导', '制定明确目标', '坚持不懈努力']
        },
        下签: {
            summary: '学业受挫，调整心态',
            aspects: {
                study: '📚 学习：学习遇到困难，可能产生厌学情绪。',
                exam: '📝 考试：考试成绩不理想，需要分析原因。',
                career: '💼 事业：发展受阻，可能需要重新规划方向。'
            },
            actions: ['找出薄弱环节', '调整学习方法', '寻求帮助', '保持积极心态']
        },
        下下签: {
            summary: '学业困境，需大调整',
            aspects: {
                study: '📚 学习：学习严重受阻，可能需要重新规划方向。',
                exam: '📝 考试：考试失利风险大，需要加倍努力。',
                career: '💼 事业：事业发展困难，需要认真反思调整。'
            },
            actions: ['重新评估目标', '寻求专业指导', '调整学习方向', '加强基础训练']
        }
    },
    guanyin: {
        上上签: {
            summary: '观音庇佑，福泽满堂',
            aspects: {
                family: '👨‍👩‍👧‍👦 家庭：家庭和睦美满，亲人健康平安，家运昌隆。',
                parents: '👴👵 父母：父母长辈身体安康，心情愉悦。',
                harmony: '🏠 和谐：家庭氛围融洽，成员之间互敬互爱。'
            },
            actions: ['常回家看看', '关心家人健康', '家庭团聚活动', '多行善积德']
        },
        上签: {
            summary: '观音保佑，平安顺遂',
            aspects: {
                family: '👨‍👩‍👧‍👦 家庭：家庭整体平安，偶有小摩擦但能化解。',
                parents: '👴👵 父母：父母状况良好，需要多关心陪伴。',
                harmony: '🏠 和谐：家庭关系稳定，适合增进感情。'
            },
            actions: ['多与家人沟通', '安排家庭活动', '表达对家人的爱', '保持善念']
        },
        中平签: {
            summary: '诚心祈祷，必有回应',
            aspects: {
                family: '👨‍👩‍👧‍👦 家庭：家庭运势平稳，需要用心经营。',
                parents: '👴👵 父母：父母需要注意健康，多加关心。',
                harmony: '🏠 和谐：家庭可能有琐事需要处理，保持耐心。'
            },
            actions: ['保持家庭和睦', '多关心长辈', '解决家庭问题', '积德行善']
        },
        下签: {
            summary: '多行善事，静待佳音',
            aspects: {
                family: '👨‍👩‍👧‍👦 家庭：家庭可能有小矛盾，需要耐心化解。',
                parents: '👴👵 父母：需要特别关注父母健康和安全。',
                harmony: '🏠 和谐：家庭氛围需要改善，多沟通理解。'
            },
            actions: ['化解家庭矛盾', '关心父母健康', '多做善事', '保持耐心']
        },
        下下签: {
            summary: '积德修身，化解困难',
            aspects: {
                family: '👨‍👩‍👧‍👦 家庭：家庭可能面临挑战，需要共同面对。',
                parents: '👴👵 父母：父母健康需要特别关注，尽孝在当下。',
                harmony: '🏠 和谐：家庭矛盾可能激化，需要智慧和耐心处理。'
            },
            actions: ['真诚对待家人', '及时解决问题', '寻求长辈建议', '多积福德']
        }
    }
};

/**
 * 获取祈福建议（增强版）
 */
function getPrayerAdvice(type, fortune) {
    const advices = {
        yuelao: {
            上上签: '💑 姻缘天赐，真爱降临！勇敢表白，把握幸福，月老已为你系好红线！',
            上签: '💕 良缘在望，用心经营！展现真诚自我，美好姻缘正在靠近。',
            中平签: '🌸 缘分未至，耐心等待。专注提升自己，最好的总会在对的时间出现。',
            下签: '🌱 感情暂缓，修身养性。先成为更好的自己，才能遇见更好的Ta。',
            下下签: '🍂 情路多舛，谨慎行事。暂时不宜主动，静待时机转变。'
        },
        caishen: {
            上上签: '💰 财运亨通，八方进宝！把握商机，大胆投资，财神爷亲自送财！',
            上签: '💎 财运上升，稳中求进！努力工作必有回报，投资理财可适度进行。',
            中平签: '📊 财运平稳，守成为上。量入为出，储蓄备用，不宜冒险投资。',
            下签: '⚠️ 财运低迷，谨慎理财。控制开支，避免投机，等待时机好转。',
            下下签: '🚫 财运受阻，严防破财。减少一切不必要开支，检查财务安全。'
        },
        health: {
            上上签: '💪 身体康健，福寿绵长！保持良好习惯，健康就是最大的财富！',
            上签: '🏃 健康良好，注意保养。均衡饮食，适度运动，保持乐观心态。',
            中平签: '🏥 身体一般，需要调养。注意作息规律，减少熬夜，适当休息。',
            下签: '💊 健康受损，及时调治。身体发出信号，尽快就医检查。',
            下下签: '🚨 健康堪忧，务必重视！立即就医，全面检查，暂停工作休养。'
        },
        xueye: {
            上上签: '🏆 学业大成，金榜题名！学习效率极高，考试发挥出色，前程似锦！',
            上签: '📚 学业进步，继续努力！保持学习热情，成绩稳步提升。',
            中平签: '📖 学业平稳，调整方法。寻找适合自己的学习方式，坚持不懈。',
            下签: '📉 学业受挫，调整心态。找出问题所在，寻求帮助，不要放弃。',
            下下签: '⚠️ 学业困境，重新规划。可能需要调整方向，加强基础训练。'
        },
        guanyin: {
            上上签: '🙏 观音庇佑，福泽满堂！家庭和睦美满，亲人平安健康，心想事成！',
            上签: '🌸 观音保佑，平安顺遂。诚心祈祷，多行善事，必有福报。',
            中平签: '🕊️ 保持善念，诚心祈祷。家庭需要用心经营，和睦需要共同努力。',
            下签: '🕯️ 多行善事，积德修身。关心家人，化解矛盾，静待佳音。',
            下下签: '🙏 积德祈福，化解困难。真诚对待家人，困难终将过去。'
        }
    };

    return advices[type][fortune] || '🙏 保持善念，诚心祈祷，自有福报。';
}
