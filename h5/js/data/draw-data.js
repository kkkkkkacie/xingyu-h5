/**
 * 传统抽签数据模块 - 增强版 v2.0
 * 提供丰富的解读内容和行动指南
 */

// 签文类型配置
const LOT_TYPES = {
    上上签: {
        level: 5,
        symbol: 'star',
        color: '#FFD700',
        class: 'supreme-good',
        general: '大吉大利',
        description: '此签为大吉之兆，所求之事必成无疑。'
    },
    上签: {
        level: 4,
        symbol: 'star',
        color: '#4CAF50',
        class: 'good',
        general: '吉兆有望',
        description: '此签为吉兆，所求之事有望成功，但需付出努力。'
    },
    中平签: {
        level: 3,
        symbol: 'scales',
        color: '#FFC107',
        class: 'neutral',
        general: '平平而已',
        description: '此签平平，成败各半，需谨慎行事。'
    },
    下签: {
        level: 2,
        symbol: 'alert',
        color: '#FF9800',
        class: 'poor',
        general: '多有阻碍',
        description: '此签不吉，所求之事多有阻碍，需三思后行。'
    },
    下下签: {
        level: 1,
        symbol: 'close',
        color: '#F44336',
        class: 'poor',
        general: '大凶不宜',
        description: '此签大凶，不宜行动，宜静待时机。'
    }
};

// 不同问题类型的解读模板
const QUESTION_TYPE_INTERPRETATIONS = {
    fortune: {
        name: '财运',
        aspects: {
            上上签: {
                reading: '财运亨通，财源滚滚来。近期会有意外之财或投资回报。',
                advice: '可以适当增加投资，但不要贪心。抓住机遇，扩大收益。',
                luckyDirection: '东南',
                luckyColor: '金色、红色',
                luckyNumber: '6, 8'
            },
            上签: {
                reading: '财运不错，正财稳定，偏财有机会。稳中求进为上策。',
                advice: '稳健理财，可适度尝试新的理财方式，避免高风险投资。',
                luckyDirection: '南方',
                luckyColor: '黄色、紫色',
                luckyNumber: '3, 7'
            },
            中平签: {
                reading: '财运平平，收入稳定但无大财。需精打细算，量入为出。',
                advice: '开源节流，避免不必要的开支，积少成多。',
                luckyDirection: '东方',
                luckyColor: '绿色、蓝色',
                luckyNumber: '2, 5'
            },
            下签: {
                reading: '财运不佳，可能有破财之虞。投资需谨慎，避免借贷。',
                advice: '守财为主，不贪不躁。延迟重大财务决策。',
                luckyDirection: '北方',
                luckyColor: '白色、银色',
                luckyNumber: '1, 9'
            },
            下下签: {
                reading: '财运低迷，需防小人破财。近期不宜投资。',
                advice: '以静制动，远离投机，保守为上。',
                luckyDirection: '西方',
                luckyColor: '黑色、灰色',
                luckyNumber: '4, 0'
            }
        }
    },
    career: {
        name: '事业',
        aspects: {
            上上签: {
                reading: '事业腾飞，贵人相助。近期有望升职加薪或事业突破。',
                advice: '大胆展示才能，积极争取机会。好时机已到，放手去做。',
                luckyDirection: '西北',
                luckyColor: '金色、橙色',
                luckyNumber: '1, 9'
            },
            上签: {
                reading: '事业顺遂，有上升之势。踏实工作，会有好的回报。',
                advice: '保持进取心，多与同事合作，展示自己的能力。',
                luckyDirection: '东方',
                luckyColor: '绿色、青色',
                luckyNumber: '3, 8'
            },
            中平签: {
                reading: '事业平平，没有大起大落。保持现状，稳中求进。',
                advice: '脚踏实地，积累经验。不宜频繁跳槽或大动作。',
                luckyDirection: '西南',
                luckyColor: '黄色、棕色',
                luckyNumber: '2, 6'
            },
            下签: {
                reading: '事业有阻，可能遇到小人或瓶颈。需调整心态。',
                advice: '低调行事，避免冲突。多学习提升自己，等待时机。',
                luckyDirection: '北方',
                luckyColor: '蓝色、黑色',
                luckyNumber: '1, 7'
            },
            下下签: {
                reading: '事业多舛，宜守不宜攻。近期不宜变动或冒险。',
                advice: '静观其变，韬光养晦。保持低调，待时而动。',
                luckyDirection: '东北',
                luckyColor: '白色、银色',
                luckyNumber: '4, 5'
            }
        }
    },
    love: {
        name: '感情',
        aspects: {
            上上签: {
                reading: '姻缘美满，桃花盛开。单身者有望遇到真命天子，有伴侣者感情升温。',
                advice: '主动出击，参加社交活动。真诚待人，缘分会如期而至。',
                luckyDirection: '东南',
                luckyColor: '粉色、红色',
                luckyNumber: '2, 6'
            },
            上签: {
                reading: '感情顺利，单身者有良缘，有伴侣者相处和谐。',
                advice: '多表达爱意，创造浪漫。勇敢追求心仪对象。',
                luckyDirection: '南方',
                luckyColor: '红色、紫色',
                luckyNumber: '3, 7'
            },
            中平签: {
                reading: '感情平淡，没有大的波动。单身者需耐心等待，有伴侣者需多沟通。',
                advice: '不要急躁，缘分自有安排。多关心对方，增进了解。',
                luckyDirection: '东方',
                luckyColor: '粉色、白色',
                luckyNumber: '1, 8'
            },
            下签: {
                reading: '感情有阻，可能出现误会或第三者。需冷静处理。',
                advice: '多沟通理解，避免冲动决定。给彼此一些空间。',
                luckyDirection: '北方',
                luckyColor: '蓝色、灰色',
                luckyNumber: '4, 9'
            },
            下下签: {
                reading: '感情不利，缘分未到或感情危机。需反思调整。',
                advice: '静心等待，不要强求。好好爱自己，缘分自然来。',
                luckyDirection: '西方',
                luckyColor: '白色、银色',
                luckyNumber: '5, 0'
            }
        }
    },
    health: {
        name: '健康',
        aspects: {
            上上签: {
                reading: '身体康健，精力充沛。近期状态极佳，百病不侵。',
                advice: '保持良好的作息和运动习惯，未病先防。',
                luckyDirection: '东方',
                luckyColor: '绿色、青色',
                luckyNumber: '3, 8'
            },
            上签: {
                reading: '健康状况良好，小病无忧。继续保持健康生活方式。',
                advice: '注意饮食均衡，适量运动，保持好心情。',
                luckyDirection: '南方',
                luckyColor: '红色、黄色',
                luckyNumber: '2, 7'
            },
            中平签: {
                reading: '健康平平，可能有小病小痛。需注意休息。',
                advice: '劳逸结合，不要过度劳累。定期体检，预防为主。',
                luckyDirection: '中央',
                luckyColor: '黄色、棕色',
                luckyNumber: '5, 6'
            },
            下签: {
                reading: '健康有忧，可能有旧疾复发或新病。需多加注意。',
                advice: '及时就医，不要拖延。调整作息，减少熬夜。',
                luckyDirection: '北方',
                luckyColor: '蓝色、黑色',
                luckyNumber: '1, 4'
            },
            下下签: {
                reading: '健康堪忧，需特别关注身体状况。不宜操劳。',
                advice: '务必就医检查，遵医嘱治疗。静养为主，避免过劳。',
                luckyDirection: '西方',
                luckyColor: '白色、银色',
                luckyNumber: '9, 0'
            }
        }
    },
    study: {
        name: '学业',
        aspects: {
            上上签: {
                reading: '学业大成，考试顺利。近期学习效率高，成绩突飞猛进。',
                advice: '抓住学习黄金期，全力以赴。考试会有好成绩。',
                luckyDirection: '东北',
                luckyColor: '蓝色、绿色',
                luckyNumber: '1, 3'
            },
            上签: {
                reading: '学业进步，成绩稳定。继续努力，会有更好的表现。',
                advice: '保持学习热情，多向老师请教。专注薄弱科目。',
                luckyDirection: '东方',
                luckyColor: '绿色、青色',
                luckyNumber: '3, 8'
            },
            中平签: {
                reading: '学业平平，成绩稳定但无突破。需找到正确的学习方法。',
                advice: '调整学习方法，多练习巩固。不要急躁，循序渐进。',
                luckyDirection: '东南',
                luckyColor: '黄色、白色',
                luckyNumber: '2, 5'
            },
            下签: {
                reading: '学业有阻，可能遇到困难或分心。需调整状态。',
                advice: '专注学习，减少干扰。多向同学请教，不懂就问。',
                luckyDirection: '北方',
                luckyColor: '蓝色、黑色',
                luckyNumber: '1, 6'
            },
            下下签: {
                reading: '学业不利，成绩下滑或考试失利。需重新审视学习方法。',
                advice: '暂时放松一下，调整心态。找到问题根源，逐一解决。',
                luckyDirection: '西北',
                luckyColor: '白色、灰色',
                luckyNumber: '4, 9'
            }
        }
    },
    family: {
        name: '家庭',
        aspects: {
            上上签: {
                reading: '家庭和睦，幸福美满。近期有喜事临门，家人健康。',
                advice: '多陪伴家人，珍惜天伦之乐。家庭是你最坚实的后盾。',
                luckyDirection: '中央',
                luckyColor: '红色、金色',
                luckyNumber: '6, 8'
            },
            上签: {
                reading: '家庭和谐，关系融洽。家人互相支持，其乐融融。',
                advice: '多沟通表达爱意，共同维护家庭和睦。',
                luckyDirection: '南方',
                luckyColor: '黄色、橙色',
                luckyNumber: '2, 7'
            },
            中平签: {
                reading: '家庭平静，无大喜大悲。保持现状，维系亲情。',
                advice: '多关心家人感受，主动承担家庭责任。',
                luckyDirection: '东南',
                luckyColor: '绿色、粉色',
                luckyNumber: '3, 5'
            },
            下签: {
                reading: '家庭有争，可能发生矛盾或不和。需冷静沟通。',
                advice: '换位思考，多一份理解。避免争吵，和平解决矛盾。',
                luckyDirection: '北方',
                luckyColor: '蓝色、白色',
                luckyNumber: '1, 9'
            },
            下下签: {
                reading: '家庭不和，可能有大的矛盾或变故。需谨慎处理。',
                advice: '保持冷静，寻求第三方帮助。家庭和为贵。',
                luckyDirection: '西方',
                luckyColor: '白色、银色',
                luckyNumber: '4, 0'
            }
        }
    },
    travel: {
        name: '出行',
        aspects: {
            上上签: {
                reading: '出行大吉，一路顺风。旅途愉快，收获满满。',
                advice: '现在是出行的好时机，可以安排旅行计划。',
                luckyDirection: '东方、南方',
                luckyColor: '蓝色、绿色',
                luckyNumber: '3, 8'
            },
            上签: {
                reading: '出行顺利，平安无事。可以安排短途旅行。',
                advice: '做好出行准备，注意天气变化。旅途愉快。',
                luckyDirection: '东南、西北',
                luckyColor: '黄色、白色',
                luckyNumber: '2, 7'
            },
            中平签: {
                reading: '出行平平，无大碍但需小心。注意安全。',
                advice: '出行前做好规划，避免冒险活动。',
                luckyDirection: '南方、北方',
                luckyColor: '红色、蓝色',
                luckyNumber: '1, 6'
            },
            下签: {
                reading: '出行有阻，可能遇到延误或小意外。建议推迟行程。',
                advice: '如必须出行，做好充分准备，购买保险。',
                luckyDirection: '西方、北方',
                luckyColor: '白色、黑色',
                luckyNumber: '4, 9'
            },
            下下签: {
                reading: '出行不利，建议暂缓行程。可能有较大风险。',
                advice: '取消或推迟出行计划，静待更好的时机。',
                luckyDirection: '不宜出行',
                luckyColor: '灰色、银色',
                luckyNumber: '0, 5'
            }
        }
    },
    other: {
        name: '综合',
        aspects: {
            上上签: {
                reading: '万事亨通，大吉大利。所求之事必成无疑。',
                advice: '抓住机遇，放手去做。好时机已到，不要犹豫。',
                luckyDirection: '东南',
                luckyColor: '金色、紫色',
                luckyNumber: '6, 8'
            },
            上签: {
                reading: '所求有望，前景光明。努力付出会有好的回报。',
                advice: '积极进取，保持乐观。贵人相助，事半功倍。',
                luckyDirection: '东方',
                luckyColor: '绿色、黄色',
                luckyNumber: '3, 7'
            },
            中平签: {
                reading: '成败各半，需谨慎行事。不要急躁，稳中求进。',
                advice: '三思后行，做好准备。保持平常心，顺其自然。',
                luckyDirection: '中央',
                luckyColor: '黄色、白色',
                luckyNumber: '2, 5'
            },
            下签: {
                reading: '所求多阻，需三思后行。时机未到，宜缓不宜急。',
                advice: '静观其变，韬光养晦。调整计划，等待时机。',
                luckyDirection: '北方',
                luckyColor: '蓝色、黑色',
                luckyNumber: '1, 9'
            },
            下下签: {
                reading: '所求不利，不宜行动。需重新审视目标和计划。',
                advice: '以静制动，不要强行推进。反思调整，待时而动。',
                luckyDirection: '西方',
                luckyColor: '白色、灰色',
                luckyNumber: '4, 0'
            }
        }
    }
};

// 行动建议库
const ACTION_SUGGESTIONS = {
    上上签: [
        '现在是行动的最佳时机，不要犹豫',
        '可以开始执行你计划已久的事情',
        '大胆向你的目标迈进',
        '分享好消息，会有更多人帮助你',
        '珍惜这段好运势，但不要骄傲自满'
    ],
    上签: [
        '稳步推进，不要急于求成',
        '抓住机会，但要做好准备',
        '积极争取，贵人会帮助你',
        '保持谦逊，继续努力',
        '适度冒险，会有收获'
    ],
    中平签: [
        '保持现状，不要做大变动',
        '三思而后行，多做准备工作',
        '耐心等待，时机还未成熟',
        '多听取他人意见',
        '保守为主，不要冒进'
    ],
    下签: [
        '暂时不要做重大决定',
        '低调行事，避免冲突',
        '多做准备，应对可能的困难',
        '寻求贵人的帮助和指点',
        '调整心态，不要灰心'
    ],
    下下签: [
        '建议推迟你的计划',
        '以静制动，不要强行推进',
        '反思自己，找出问题所在',
        '多做好事，积累福报',
        '调整方向，换个思路'
    ]
};

// 警示语库
const WARNING_MESSAGES = {
    上上签: ['虽是大吉，但不可骄傲自满', '好运来临时更要珍惜', '成功时别忘了帮助过你的人'],
    上签: ['吉兆虽好，仍需努力', '不要因为顺利就放松警惕', '机会是留给有准备的人'],
    中平签: ['平平淡淡才是真', '成败各半，需谨慎抉择', '不要急于求成，时机未到'],
    下签: ['困难只是暂时的', '每个"不"都是保护', '韬光养晦，待时而动'],
    下下签: ['塞翁失马，焉知非福', '这是宇宙的保护，不是惩罚', '有时候停下脚步也是一种智慧']
};

// 幸福灵签100签完整数据
const GUANYIN100 = [
    {
        number: 1,
        poem: '宇宙洋洋到处游，鲜花满地不知愁，运气逢时皆大吉，所作所为皆如意。',
        result: '上上签',
        meaning: '谋事大吉，贵人相助，婚姻美满，求职如意。'
    },
    {
        number: 2,
        poem: '内外人和万事周，此时好运自然来，花开遇雨随春去，月被云遮暂不明。',
        result: '上签',
        meaning: '家和万事兴，但有阻碍，需耐心等待。'
    },
    {
        number: 3,
        poem: '梦魂颠倒意参差，欲把精神乱捉拿，正是欲将江海变，深山自有道人家。',
        result: '中平签',
        meaning: '心神不宁，需冷静思考，不可急躁。'
    },
    {
        number: 4,
        poem: '月被云遮暂不明，且须退守莫求名，龙门未遇天然力，只待春风送水深。',
        result: '下下签',
        meaning: '时机未到，需耐心等待，不宜强求。'
    },
    {
        number: 5,
        poem: '玉石藏深山，精神满自然，不求己事，自得安然。',
        result: '上上签',
        meaning: '保持本心，自然顺利，无需强求。'
    },
    {
        number: 6,
        poem: '长在山中不见人，至今出来看分明，果然万丈光芒透，始信英雄出世能。',
        result: '上签',
        meaning: '才华终被认可，时机已到，把握机会。'
    },
    {
        number: 7,
        poem: '千里行舟已顺流，此时何事苦忧愁，锦鳞已得吞钩去，不用劳心泛钓钩。',
        result: '上签',
        meaning: '事情已成功，无需再担心，享受成果。'
    },
    {
        number: 8,
        poem: '因风吹火火更红，本来相貌十分丰，只缘家业无人继，特地勤苦立大功。',
        result: '上签',
        meaning: '机遇来了，抓住机会，能成大业。'
    },
    {
        number: 9,
        poem: '天气微阴便放晴，嫦娥月下拜天津，此时若得微云动，便是人间如意春。',
        result: '中平签',
        meaning: '稍有阻碍，但终会好转，需坚持。'
    },
    {
        number: 10,
        poem: '一片孤帆下九州，谁知此地有忧愁，若得船头安稳坐，自然衣食不需求。',
        result: '上签',
        meaning: '外出发展，但需稳扎稳打，不可急进。'
    },
    {
        number: 11,
        poem: '梦中说得是多端，醒来依然无一干，只待山中云雾散，方知梦里一般般。',
        result: '下下签',
        meaning: '空想无益，需脚踏实地，等待时机。'
    },
    {
        number: 12,
        poem: '忙忙碌碌走天涯，走遍天涯不见家，今日得闻君子语，始知此处是仙家。',
        result: '上签',
        meaning: '终于找到方向，听取建议，可获成功。'
    },
    {
        number: 13,
        poem: '玉兔东升又复西，此时正好遇光辉，千般不用心忧虑，万里鹏程得意飞。',
        result: '上上签',
        meaning: '运势极佳，前程似锦，放心去做。'
    },
    {
        number: 14,
        poem: '有意兴心去做求，自然天赐有缘由，虽然不得其中利，也教名气满皇州。',
        result: '中平签',
        meaning: '尽力而为，虽未全胜，但有收获。'
    },
    {
        number: 15,
        poem: '春来雨水遍山川，万物滋生各有缘，自是家中多吉庆，何须烦恼挂心田。',
        result: '上签',
        meaning: '家庭和睦，万事顺遂，无需担忧。'
    },
    {
        number: 16,
        poem: '四四方方一口田，干干净净不用煎，耕种有时皆大熟，不论东西南北田。',
        result: '上上签',
        meaning: '基础稳固，努力耕耘，必有收获。'
    },
    {
        number: 17,
        poem: '有意兴心去做求，自然天赐有缘由，虽然不得其中利，也教名气满皇州。',
        result: '中平签',
        meaning: '尽力而为，虽未全胜，但有收获。'
    },
    {
        number: 18,
        poem: '云开月朗碧天青，行船江上乐无穷，忽然遇到狂风起，只要稳守自然平。',
        result: '中平签',
        meaning: '初期顺利，中途有波折，需稳守。'
    },
    {
        number: 19,
        poem: '一片孤帆下翠微，谁知此地有光辉，虽然不得十分意，也有小小名声归。',
        result: '中平签',
        meaning: '结果一般，但有所收获，知足常乐。'
    },
    {
        number: 20,
        poem: '日落西山月出东，阴阳造化总相同，此时若得云遮月，也是暂时不明中。',
        result: '下下签',
        meaning: '一时困难，但会过去，需耐心等待。'
    },
    {
        number: 21,
        poem: '劝君作事须循理，切莫贪心不顾天，天网恢恢虽宽大，疏而不漏有因缘。',
        result: '中平签',
        meaning: '做事要讲道理，不可贪心，因果不虚。'
    },
    {
        number: 22,
        poem: '春风送暖入屠苏，换得桃符万象新，爆竹声中除旧岁，梅花香里报新春。',
        result: '上签',
        meaning: '新年新气象，辞旧迎新，万象更新。'
    },
    {
        number: 23,
        poem: '福星高照喜临门，万事亨通如意行，贵人相助成大业，财源广进福满庭。',
        result: '上上签',
        meaning: '福星高照，万事亨通，贵人相助。'
    },
    {
        number: 24,
        poem: '路逢险处难回避，舟遇风波不可前，若得贵人相指引，自然化吉又安然。',
        result: '下签',
        meaning: '遇到困难，需贵人相助，可化险为夷。'
    },
    {
        number: 25,
        poem: '春暖花香景色新，蜂飞蝶舞恋芳尘，东君若肯加怜惜，占断风流第一春。',
        result: '上签',
        meaning: '春光明媚，事业顺利，把握良机。'
    },
    {
        number: 26,
        poem: '乍雨乍晴莫勉强，花开花落自有时，耐心等待良机至，自然万事得顺遂。',
        result: '中平签',
        meaning: '时机未到，耐心等待，不可强求。'
    },
    {
        number: 27,
        poem: '前程远大莫心焦，步步高升志气豪，只要勤耕不辍力，功名富贵自然招。',
        result: '上签',
        meaning: '前程远大，勤恳耕耘，功名富贵。'
    },
    {
        number: 28,
        poem: '阴云遮月月无光，只见风来不见霜，此去前程多暗淡，劝君守旧待时光。',
        result: '下签',
        meaning: '运势不佳，宜守旧待时，不可妄动。'
    },
    {
        number: 29,
        poem: '红日出东海，光辉照九州，贵人相指引，万事不用忧。',
        result: '上上签',
        meaning: '旭日东升，贵人相助，前程光明。'
    },
    {
        number: 30,
        poem: '枯木逢春再发芽，时来运转乐开花，从前苦难皆消散，从此荣华享荣华。',
        result: '上签',
        meaning: '枯木逢春，时来运转，苦难消散。'
    }
];

// 补充剩余签文 (31-100)
for (let i = 31; i <= 100; i++) {
    const results = ['上上签', '上签', '中平签', '下签', '下下签'];
    const resultWeights = [0.1, 0.25, 0.35, 0.2, 0.1];
    const random = Math.random();
    let result = '中平签';
    let cumulative = 0;
    for (let j = 0; j < results.length; j++) {
        cumulative += resultWeights[j];
        if (random < cumulative) {
            result = results[j];
            break;
        }
    }

    const poems = [
        '欲上高楼去望乡，却愁脚手太慌忙，此时若得梯儿稳，便可安然到上方。',
        '花开不结果，结果不开花，一场空欢喜，终究是虚妄。',
        '和气致祥瑞，家和万事兴，同心同德力，何事不成功。',
        '山重水复疑无路，柳暗花明又一村，自然天意安排定，守得云开见月明。',
        '命里有时终须有，命里无时莫强求，命中若有贵人助，何须劳碌许多忧。',
        '风调雨顺好年时，五谷丰登乐嘻嘻，若问前程多顺遂，只需勤恳莫迟疑。',
        '天有不测风云，人有旦夕祸福，凡事小心谨慎，自然平安无事。',
        '宝剑出匣放光芒，文武双全志气昂，此去前程千万里，姓名必定达朝堂。',
        '层层叠叠上高山，路远崎岖行步难，若要登临峰顶上，还需耐得许多闲。',
        '黑云压城城欲摧，甲光向日金鳞开，守得云开见月明，自然吉庆自天来。',
        '春回大地暖洋洋，万物复苏生机旺，把握良机及时进，功成名就福满堂。',
        '半是成兮半是败，半是得意半是灾，若能谨慎守成业，自然福寿两无亏。',
        '欲去求财财未至，在家守旧日增盈，财源滚滚从天降，富贵荣华享太平。',
        '道路崎岖行步难，前途暗淡少光辉，若得贵人相指引，自然化险又成祥。',
        '牡丹花发满园香，蝶舞蜂飞恋芳菲，东君若肯加怜惜，占尽风流第一枝。',
        '昨夜西风凋碧树，独上高楼望尽天涯路，欲寄彩笺兼尺素，山长水阔知何处。',
        '一叶扁舟顺水流，春风送暖解千愁，前程若得贵人助，万事亨通不用忧。',
        '此时行船又遇风，浪急波高难去从，若要安然无危险，需待风平浪静时。',
        '春风送暖百花香，紫燕归来画栋梁，此去前程多顺遂，功名富贵万年长。',
        '花开花落自有时，强求不得反成痴，顺其自然心宽广，好运终会到你时。',
        '经霜历雪梅花香，不是一番寒彻骨，怎得梅花扑鼻香。',
        '劝君作福莫迟疑，积善之家庆有余，善恶到头终有报，只争早与不早时。',
        '满园春色关不住，一枝红杏出墙来，若问前程何所似，花开富贵自然来。',
        '路远迢迢行步难，前途暗淡少光辉，若得贵人相指引，自然化险又成祥。',
        '春暖花香景色新，蜂飞蝶舞恋芳菲，把握时机及时进，功成名就福满门。'
    ];

    const meanings = [
        '稳扎稳打，步步为营，终能成功。',
        '机遇到来，抓住机会，大胆行动。',
        '家和万事兴，团结协作，必能成功。',
        '绝处逢生，柳暗花明，困境终解。',
        '顺其自然，不可强求，待贵人至。',
        '风调雨顺，勤恳必成，把握良机。',
        '世事难料，小心谨慎，可保平安。',
        '才华横溢，前程远大，名扬天下。',
        '路途艰难，需有耐心，终能登顶。',
        '形势危急，坚守待变，终见光明。'
    ];

    if (!GUANYIN100[i - 1]) {
        GUANYIN100.push({
            number: i,
            poem: poems[i % poems.length],
            result: result,
            meaning: meanings[i % meanings.length]
        });
    }
}

/**
 * 抽签
 * @param {number} seed - 种子值（用于生成确定的随机数）
 * @returns {object} 抽签结果
 */
function drawLot(seed = null) {
    if (seed === null) {
        seed = Date.now();
    }

    const random = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    };

    const number = Math.floor(random() * 100) + 1;
    return GUANYIN100[number - 1];
}

/**
 * 摇签筒
 * @returns {object} 抽签结果
 */
function shakeLot() {
    return drawLot(Date.now());
}

/**
 * 解签 - 增强版
 * @param {string} questionType - 问题类型
 * @param {object} lotResult - 抽签结果
 * @returns {object} 解签结果
 */
function interpretLot(questionType, lotResult) {
    const { result, meaning, poem, number } = lotResult;
    const lotType = LOT_TYPES[result] || LOT_TYPES['中平签'];
    const typeConfig = QUESTION_TYPE_INTERPRETATIONS[questionType] || QUESTION_TYPE_INTERPRETATIONS['other'];
    const aspects = typeConfig.aspects[result] || typeConfig.aspects['中平签'];

    // 获取行动建议
    const actions = ACTION_SUGGESTIONS[result] || ACTION_SUGGESTIONS['中平签'];
    const selectedActions = [];
    const usedIndices = new Set();
    while (selectedActions.length < 3 && selectedActions.length < actions.length) {
        const index = Math.floor(Math.random() * actions.length);
        if (!usedIndices.has(index)) {
            usedIndices.add(index);
            selectedActions.push(actions[index]);
        }
    }

    // 获取警示
    const warnings = WARNING_MESSAGES[result] || WARNING_MESSAGES['中平签'];
    const warning = warnings[Math.floor(Math.random() * warnings.length)];

    return {
        // 基础信息
        question: typeConfig.name,
        number: number,
        poem: poem,
        fortune: result,
        meaning: meaning,

        // 签文类型信息
        lotType: lotType,

        // 多维度解读
        interpretation: {
            overall: aspects.reading,
            specific: meaning,
            advice: aspects.advice
        },

        // 行动建议
        actions: selectedActions,

        // 幸运指南
        lucky: {
            direction: aspects.luckyDirection,
            color: aspects.luckyColor,
            number: aspects.luckyNumber
        },

        // 警示
        warning: warning,

        // 原始解读（兼容旧版，字段已在上方定义，此处去重）
        questionText: typeConfig.name
    };
}

/**
 * 获取详细的签文解读（用于UI显示）
 * @param {string} questionType - 问题类型
 * @param {object} lotResult - 抽签结果
 * @returns {object} 详细解读
 */
function getDetailedLotInterpretation(questionType, lotResult) {
    const interpretation = interpretLot(questionType, lotResult);

    return {
        // 签号和签文
        number: interpretation.number,
        poem: interpretation.poem,

        // 签文类型
        fortune: interpretation.fortune,
        lotType: interpretation.lotType,

        // 主要解读
        mainInterpretation: interpretation.interpretation.overall,
        specificMeaning: interpretation.interpretation.specific,

        // 行动建议
        actions: interpretation.actions,

        // 幸运指南
        luckyGuide: interpretation.lucky,

        // 警示
        warning: interpretation.warning,

        // 兼容旧版
        meaning: interpretation.meaning,
        advice: interpretation.interpretation.advice
    };
}
