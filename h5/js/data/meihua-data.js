/**
 * 梅花易数 - 64卦数据库
 * 包含完整的卦名、卦辞、爻辞
 */

// 64卦数据
const GUA_DATA = {
    // 乾宫八卦
    '乾乾': {
        name: '乾为天',
        symbol: '䷀',
        ci: '元，亨，利，贞。',
        xiang: '天行健，君子以自强不息。',
        elements: { upper: '金', lower: '金' },
        nature: '刚健中正'
    },
    '乾兑': {
        name: '天泽履',
        symbol: '䷉',
        ci: '履虎尾，不咥人，亨。',
        xiang: '上天下泽，履；君子以辨上下，定民志。',
        elements: { upper: '金', lower: '金' },
        nature: '谨慎前行'
    },
    '乾离': {
        name: '天火同人',
        symbol: '䷌',
        ci: '同人于野，亨。利涉大川，利君子贞。',
        xiang: '天与火，同人；君子以类族辨物。',
        elements: { upper: '金', lower: '火' },
        nature: '团结和谐'
    },
    '乾震': {
        name: '天雷无妄',
        symbol: '䷙',
        ci: '无妄，元亨，利贞。其匪正有眚，不利有攸往。',
        xiang: '天下雷行，物与无妄；先王以茂对时，育万物。',
        elements: { upper: '金', lower: '木' },
        nature: '顺其自然'
    },
    '乾巽': {
        name: '天风姤',
        symbol: '䷫',
        ci: '姤，女壮，勿用取女。',
        xiang: '天下有风，姤；后以施命诰四方。',
        elements: { upper: '金', lower: '木' },
        nature: '不期而遇'
    },
    '乾坎': {
        name: '天水讼',
        symbol: '䷅',
        ci: '讼，有孚，窒。惕中吉。终凶。利见大人，不利涉大川。',
        xiang: '天与水违行，讼；君子以作事谋始。',
        elements: { upper: '金', lower: '水' },
        nature: '争执诉讼'
    },
    '乾艮': {
        name: '天山遁',
        symbol: '䷠',
        ci: '遁，亨，小利贞。',
        xiang: '天下有山，遁；君子以远小人，不恶而严。',
        elements: { upper: '金', lower: '土' },
        nature: '隐退避世'
    },
    '乾坤': {
        name: '天地否',
        symbol: '䷋',
        ci: '否之匪人，不利君子贞，大往小来。',
        xiang: '天地不交，否；君子以俭德辟难，不可荣以禄。',
        elements: { upper: '金', lower: '土' },
        nature: '闭塞不通'
    },

    // 兑宫八卦
    '兑乾': {
        name: '泽天夬',
        symbol: '䷪',
        ci: '夬，扬于王庭，孚号，有厉，告自邑，不利即戎，利有攸往。',
        xiang: '泽上于天，夬；君子以施禄及下，居德则忌。',
        elements: { upper: '金', lower: '金' },
        nature: '决断突破'
    },
    '兑兑': {
        name: '兑为泽',
        symbol: '䷹',
        ci: '兑，亨，利贞。',
        xiang: '丽泽，兑；君子以朋友讲习。',
        elements: { upper: '金', lower: '金' },
        nature: '喜悦沟通'
    },
    '兑离': {
        name: '泽火革',
        symbol: '䷰',
        ci: '革，巳日乃孚，元亨，利贞，悔亡。',
        xiang: '泽中有火，革；君子以治历明时。',
        elements: { upper: '金', lower: '火' },
        nature: '变革改革'
    },
    '兑震': {
        name: '泽雷随',
        symbol: '䷐',
        ci: '随，元亨，利贞，无咎。',
        xiang: '泽中有雷，随；君子以向晦入宴息。',
        elements: { upper: '金', lower: '木' },
        nature: '顺随适应'
    },
    '兑巽': {
        name: '泽风大过',
        symbol: '䷛',
        ci: '大过，栋桡，利有攸往，亨。',
        xiang: '泽灭木，大过；君子以独立不惧，遁世无闷。',
        elements: { upper: '金', lower: '木' },
        nature: '过度压力'
    },
    '兑坎': {
        name: '泽水困',
        symbol: '䷮',
        ci: '困，亨，贞，大人吉，无咎，有言不信。',
        xiang: '泽无水，困；君子以致命遂志。',
        elements: { upper: '金', lower: '水' },
        nature: '困境困顿'
    },
    '兑艮': {
        name: '泽山咸',
        symbol: '䷞',
        ci: '咸，亨，利贞，取女吉。',
        xiang: '山上有泽，咸；君子以虚受人。',
        elements: { upper: '金', lower: '土' },
        nature: '感应沟通'
    },
    '兑坤': {
        name: '泽地萃',
        symbol: '䷬',
        ci: '萃，亨。王假有庙，利见大人，亨，利贞。用大牲吉，利有攸往。',
        xiang: '泽上于地，萃；君子以除戎器，戒不虞。',
        elements: { upper: '金', lower: '土' },
        nature: '聚集汇合'
    },

    // 离宫八卦
    '离乾': {
        name: '火天大有',
        symbol: '䷍',
        ci: '大有，元亨。',
        xiang: '火在天上，大有；君子以遏恶扬善，顺天休命。',
        elements: { upper: '火', lower: '金' },
        nature: '盛大丰有'
    },
    '离兑': {
        name: '火泽睽',
        symbol: '䷥',
        ci: '睽，小事吉。',
        xiang: '上火下泽，睽；君子以同而异。',
        elements: { upper: '火', lower: '金' },
        nature: '乖离对立'
    },
    '离离': {
        name: '离为火',
        symbol: '䷝',
        ci: '离，利贞，亨。畜牝牛，吉。',
        xiang: '明两作，离；大人以继明照于四方。',
        elements: { upper: '火', lower: '火' },
        nature: '光明附丽'
    },
    '离震': {
        name: '火雷噬嗑',
        symbol: '䷔',
        ci: '噬嗑，亨。利用狱。',
        xiang: '雷电，噬嗑；先王以明罚敕法。',
        elements: { upper: '火', lower: '木' },
        nature: '咬合决断'
    },
    '离巽': {
        name: '火风鼎',
        symbol: '䷱',
        ci: '鼎，元吉，亨。',
        xiang: '木上有火，鼎；君子以正位凝命。',
        elements: { upper: '火', lower: '木' },
        nature: '鼎立革新'
    },
    '离坎': {
        name: '火水未济',
        symbol: '䷿',
        ci: '未济，亨，小狐汔济，濡其尾，无攸利。',
        xiang: '火在水上，未济；君子以慎辨物居方。',
        elements: { upper: '火', lower: '水' },
        nature: '未完成状态'
    },
    '离艮': {
        name: '火山旅',
        symbol: '䷷',
        ci: '旅，小亨，旅贞吉。',
        xiang: '山上有火，旅；君子以明慎用刑，而不留狱。',
        elements: { upper: '火', lower: '土' },
        nature: '旅行在外'
    },
    '离坤': {
        name: '火地晋',
        symbol: '䷢',
        ci: '晋，康侯用锡马蕃庶，昼日三接。',
        xiang: '明出地上，晋；君子以自昭明德。',
        elements: { upper: '火', lower: '土' },
        nature: '前进晋升'
    },

    // 震宫八卦
    '震乾': {
        name: '雷天大壮',
        symbol: '䷡',
        ci: '大壮，利贞。',
        xiang: '雷在天上，大壮；君子以非礼弗履。',
        elements: { upper: '木', lower: '金' },
        nature: '强盛壮大'
    },
    '震兑': {
        name: '雷泽归妹',
        symbol: '䷵',
        ci: '归妹，征凶，无攸利。',
        xiang: '泽上有雷，归妹；君子以永终知敝。',
        elements: { upper: '木', lower: '金' },
        nature: '少女出嫁'
    },
    '震离': {
        name: '雷火丰',
        symbol: '䷶',
        ci: '丰，亨，王假之，勿忧，宜日中。',
        xiang: '雷电皆至，丰；君子以折狱致刑。',
        elements: { upper: '木', lower: '火' },
        nature: '丰盛盈满'
    },
    '震震': {
        name: '震为雷',
        symbol: '䷲',
        ci: '震，亨。震来虩虩，笑言哑哑。震惊百里，不丧匕鬯。',
        xiang: '洊雷，震；君子以恐惧修省。',
        elements: { upper: '木', lower: '木' },
        nature: '震动奋发'
    },
    '震巽': {
        name: '雷风恒',
        symbol: '䷟',
        ci: '恒，亨，无咎，利贞，利有攸往。',
        xiang: '雷风，恒；君子以立不易方。',
        elements: { upper: '木', lower: '木' },
        nature: '恒久持久'
    },
    '震坎': {
        name: '雷水解',
        symbol: '䷧',
        ci: '解，利西南，无所往，其来复吉。有攸往，夙吉。',
        xiang: '雷雨作，解；君子以赦过宥罪。',
        elements: { upper: '木', lower: '水' },
        nature: '化解解脱'
    },
    '震艮': {
        name: '雷山小过',
        symbol: '䷽',
        ci: '小过，亨，利贞。可小事，不可大事。飞鸟遗之音，不宜上，宜下，大吉。',
        xiang: '山上有雷，小过；君子以行过乎恭，丧过乎哀，用过乎俭。',
        elements: { upper: '木', lower: '土' },
        nature: '小有过越'
    },
    '震坤': {
        name: '雷地豫',
        symbol: '䷏',
        ci: '豫，利建侯行师。',
        xiang: '雷出地奋，豫；先王以作乐崇德，殷荐之上帝，以配祖考。',
        elements: { upper: '木', lower: '土' },
        nature: '欢乐预备'
    },

    // 巽宫八卦
    '巽乾': {
        name: '风天小畜',
        symbol: '䷈',
        ci: '小畜，亨。密云不雨，自我西郊。',
        xiang: '风行天上，小畜；君子以懿文德。',
        elements: { upper: '木', lower: '金' },
        nature: '小有积蓄'
    },
    '巽兑': {
        name: '风泽中孚',
        symbol: '䷼',
        ci: '中孚，豚鱼吉，利涉大川，利贞。',
        xiang: '泽上有风，中孚；君子以议狱缓死。',
        elements: { upper: '木', lower: '金' },
        nature: '诚信中正'
    },
    '巽离': {
        name: '风火家人',
        symbol: '䷤',
        ci: '家人，利女贞。',
        xiang: '风自火出，家人；君子以言有物，而行有恒。',
        elements: { upper: '木', lower: '火' },
        nature: '家庭内部'
    },
    '巽震': {
        name: '风雷益',
        symbol: '䷩',
        ci: '益，利有攸往，利涉大川。',
        xiang: '风雷，益；君子以见善则迁，有过则改。',
        elements: { upper: '木', lower: '木' },
        nature: '增益收益'
    },
    '巽巽': {
        name: '巽为风',
        symbol: '䷥',
        ci: '巽，小亨，利有攸往，利见大人。',
        xiang: '随风，巽；君子以申命行事。',
        elements: { upper: '木', lower: '木' },
        nature: '顺从谦逊'
    },
    '巽坎': {
        name: '风水涣',
        symbol: '䷺',
        ci: '涣，亨。王假有庙，利涉大川，利贞。',
        xiang: '风行水上，涣；先王以享于帝立庙。',
        elements: { upper: '木', lower: '水' },
        nature: '离散化解'
    },
    '巽艮': {
        name: '风山渐',
        symbol: '䷴',
        ci: '渐，女归吉，利贞。',
        xiang: '山上有木，渐；君子以居贤德，善俗。',
        elements: { upper: '木', lower: '土' },
        nature: '渐进发展'
    },
    '巽坤': {
        name: '风地观',
        symbol: '䷓',
        ci: '观，盥而不荐，有孚颙若。',
        xiang: '风行地上，观；先王以省方，观民设教。',
        elements: { upper: '木', lower: '土' },
        nature: '观察瞻仰'
    },

    // 坎宫八卦
    '坎乾': {
        name: '水天需',
        symbol: '䷄',
        ci: '需，有孚，光亨，贞吉。利涉大川。',
        xiang: '云上于天，需；君子以饮食宴乐。',
        elements: { upper: '水', lower: '金' },
        nature: '等待时机'
    },
    '坎兑': {
        name: '水泽节',
        symbol: '䷬',
        ci: '节，亨。苦节不可贞。',
        xiang: '泽上有水，节；君子以制数度，议德行。',
        elements: { upper: '水', lower: '金' },
        nature: '节制节制'
    },
    '坎离': {
        name: '水火既济',
        symbol: '䷾',
        ci: '既济，亨，小利贞，初吉终乱。',
        xiang: '水在火上，既济；君子以思患而豫防之。',
        elements: { upper: '水', lower: '火' },
        nature: '完成成功'
    },
    '坎震': {
        name: '水雷屯',
        symbol: '䷂',
        ci: '屯，元亨，利贞。勿用，有攸往，利建侯。',
        xiang: '云雷，屯；君子以经纶。',
        elements: { upper: '水', lower: '木' },
        nature: '艰难初创'
    },
    '坎巽': {
        name: '水井井',
        symbol: '䷯',
        ci: '井，改邑不改井，无丧无得。',
        xiang: '木上有水，井；君子以劳民劝相。',
        elements: { upper: '水', lower: '木' },
        nature: '井养滋养'
    },
    '坎坎': {
        name: '坎为水',
        symbol: '䷜',
        ci: '习坎，有孚，维心亨，行有尚。',
        xiang: '水洊至，习坎；君子以常德行，习教事。',
        elements: { upper: '水', lower: '水' },
        nature: '险陷困境'
    },
    '坎艮': {
        name: '水山蹇',
        symbol: '䷦',
        ci: '蹇，利西南，不利东北；利见大人，贞吉。',
        xiang: '山上有水，蹇；君子以反身修德。',
        elements: { upper: '水', lower: '土' },
        nature: '艰难险阻'
    },
    '坎坤': {
        name: '水地比',
        symbol: '䷇',
        ci: '比，吉。原筮元永贞，无咎。不宁方来，后夫凶。',
        xiang: '地上有水，比；先王以建万国，亲诸侯。',
        elements: { upper: '水', lower: '土' },
        nature: '亲密比附'
    },

    // 艮宫八卦
    '艮乾': {
        name: '山天大畜',
        symbol: '䷙',
        ci: '大畜，利贞，不家食吉，利涉大川。',
        xiang: '天在山中，大畜；君子以多识前言往行，以畜其德。',
        elements: { upper: '土', lower: '金' },
        nature: '大畜积聚'
    },
    '艮兑': {
        name: '山泽损',
        symbol: '䷨',
        ci: '损，有孚，元吉，无咎，可贞，利有攸往。曷之用，二簋可用享。',
        xiang: '山下有泽，损；君子以惩忿窒欲。',
        elements: { upper: '土', lower: '金' },
        nature: '损失减少'
    },
    '艮离': {
        name: '山火贲',
        symbol: '䷕',
        ci: '贲，亨，小利有攸往。',
        xiang: '山下有火，贲；君子以明庶政，无敢折狱。',
        elements: { upper: '土', lower: '火' },
        nature: '装饰文饰'
    },
    '艮震': {
        name: '山雷颐',
        symbol: '䷚',
        ci: '颐，贞吉。观颐，自求口实。',
        xiang: '山下有雷，颐；君子以慎言语，节饮食。',
        elements: { upper: '土', lower: '木' },
        nature: '颐养生息'
    },
    '艮巽': {
        name: '山风蛊',
        symbol: '䷑',
        ci: '蛊，元亨，利涉大川。先甲三日，后甲三日。',
        xiang: '山下有风，蛊；君子以振民育德。',
        elements: { upper: '土', lower: '木' },
        nature: '蛊坏腐败'
    },
    '艮坎': {
        name: '山水蒙',
        symbol: '䷃',
        ci: '蒙，亨。匪我求童蒙，童蒙求我。初筮告，再三渎，渎则不告。利贞。',
        xiang: '山下出泉，蒙；君子以果行育德。',
        elements: { upper: '土', lower: '水' },
        nature: '蒙昧启蒙'
    },
    '艮艮': {
        name: '艮为山',
        symbol: '䷳',
        ci: '艮其背，不获其身，行其庭，不见其人，无咎。',
        xiang: '兼山，艮；君子以思不出其位。',
        elements: { upper: '土', lower: '土' },
        nature: '静止停止'
    },
    '艮坤': {
        name: '山地剥',
        symbol: '䷖',
        ci: '剥，不利有攸往。',
        xiang: '山附于地，剥；上以厚下，安宅。',
        elements: { upper: '土', lower: '土' },
        nature: '剥落剥蚀'
    },

    // 坤宫八卦
    '坤乾': {
        name: '地天泰',
        symbol: '䷊',
        ci: '泰，小往大来，吉亨。',
        xiang: '天地交，泰；后以财（裁）成天地之道，辅相天地之宜，以左右民。',
        elements: { upper: '土', lower: '金' },
        nature: '通泰安泰'
    },
    '坤兑': {
        name: '地泽临',
        symbol: '䷒',
        ci: '临，元亨，利贞。至于八月有凶。',
        xiang: '泽上有地，临；君子以教思无穷，容保民无疆。',
        elements: { upper: '土', lower: '金' },
        nature: '居高临下'
    },
    '坤离': {
        name: '地火明夷',
        symbol: '䷣',
        ci: '明夷，利艰贞。',
        xiang: '明入地中，明夷；君子以莅众，用晦而明。',
        elements: { upper: '土', lower: '火' },
        nature: '光明受损'
    },
    '坤震': {
        name: '地雷复',
        symbol: '䷗',
        ci: '复，亨。出入无疾，朋来无咎。反复其道，七日来复，利有攸往。',
        xiang: '雷在地中，复；先王以至日闭关，商旅不行，后不省方。',
        elements: { upper: '土', lower: '木' },
        nature: '复归返回'
    },
    '坤巽': {
        name: '地风升',
        symbol: '䷭',
        ci: '升，元亨，用见大人，勿恤，南征吉。',
        xiang: '木上于地，升；君子以顺德，积小以高大。',
        elements: { upper: '土', lower: '木' },
        nature: '上升发展'
    },
    '坤坎': {
        name: '地水师',
        symbol: '䷆',
        ci: '师，贞，丈人，吉无咎。',
        xiang: '地中有水，师；君子以容民畜众。',
        elements: { upper: '土', lower: '水' },
        nature: '军队师旅'
    },
    '坤艮': {
        name: '地山谦',
        symbol: '䷎',
        ci: '谦，亨，君子有终。',
        xiang: '地中有山，谦；君子以裒多益寡，称物平施。',
        elements: { upper: '土', lower: '土' },
        nature: '谦虚谦逊'
    },
    '坤坤': {
        name: '坤为地',
        symbol: '䷁',
        ci: '坤，元亨，利牝马之贞。君子有攸往，先迷后得主，利西南得朋，东北丧朋。安贞，吉。',
        xiang: '地势坤，君子以厚德载物。',
        elements: { upper: '土', lower: '土' },
        nature: '柔顺包容'
    }
};

/**
 * 获取卦象信息
 * @param {string} upperGua - 上卦
 * @param {string} lowerGua - 下卦
 * @returns {object} 卦象信息
 */
function getGuaInfo(upperGua, lowerGua) {
    const guaKey = `${upperGua}${lowerGua}`;
    return GUA_DATA[guaKey] || {
        name: '未知卦',
        symbol: '?',
        ci: '暂无卦辞',
        xiang: '暂无象辞',
        elements: { upper: '未知', lower: '未知' },
        nature: '未知'
    };
}
