/**
 * 梅花易数模块 (Xingyu.Meihua)
 * 完全独立的梅花易数计算模块，不影响其他功能
 */
var Xingyu = Xingyu || {};

Xingyu.Meihua = (function () {
    'use strict';

    // ============================================
    // 私有常量（仅本模块使用）
    // ============================================

    const BAGUA = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

    const BAGUA_WUXING = {
        乾: '金',
        兑: '金',
        离: '火',
        震: '木',
        巽: '木',
        坎: '水',
        艮: '土',
        坤: '土'
    };

    const MOVING_LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

    // 64卦数据库（完整版）
    const GUAXIANG_64 = {
        乾乾: {
            name: '乾为天',
            symbol: '䷀',
            nature: '天行健，君子以自强不息',
            ci: '元，亨，利，贞',
            xiang: '大哉乾元，万物资始，乃统天'
        },
        兑兑: {
            name: '兑为泽',
            symbol: '䷹',
            nature: '丽泽兑，君子以朋友讲习',
            ci: '亨，利贞',
            xiang: '丽泽兑，君子以朋友讲习'
        },
        离离: {
            name: '离为火',
            symbol: '䷝',
            nature: '明两作离，大人以继明照于四方',
            ci: '利贞，亨',
            xiang: '明两作离，大人以继明照于四方'
        },
        震震: {
            name: '震为雷',
            symbol: '䷲',
            nature: '洊雷震，君子以恐惧修省',
            ci: '亨，震来虩虩',
            xiang: '洊雷震，君子以恐惧修省'
        },
        巽巽: {
            name: '巽为风',
            symbol: '䷸',
            nature: '随风巽，君子以申命行事',
            ci: '小亨，利有攸往',
            xiang: '随风巽，君子以申命行事'
        },
        坎坎: {
            name: '坎为水',
            symbol: '䷜',
            nature: '水洊至，习坎，君子以常德行，习教事',
            ci: '习坎，有孚，维心亨',
            xiang: '水洊至，习坎，君子以常德行，习教事'
        },
        艮艮: {
            name: '艮为山',
            symbol: '䷳',
            nature: '兼山艮，君子以思不出其位',
            ci: '艮其背，不获其身',
            xiang: '兼山艮，君子以思不出其位'
        },
        坤坤: {
            name: '坤为地',
            symbol: '䷁',
            nature: '地势坤，君子以厚德载物',
            ci: '元亨，利牝马之贞',
            xiang: '地势坤，君子以厚德载物'
        },
        乾兑: {
            name: '天泽履',
            symbol: '䷉',
            nature: '上天下泽，辨上下，定民志',
            ci: '履虎尾，不咥人，亨',
            xiang: '上天下泽，履；君子以辨上下，定民志'
        },
        乾离: {
            name: '天火同人',
            symbol: '䷋',
            nature: '天与火，同人，君子以类族辨物',
            ci: '同人于野，亨',
            xiang: '天与火，同人；君子以类族辨物'
        },
        乾震: {
            name: '天雷无妄',
            symbol: '䷘',
            nature: '天下雷行，物与无妄，先王以茂对时育万物',
            ci: '元亨，利贞',
            xiang: '天下雷行，物与无妄；先王以茂对时育万物'
        },
        乾巽: {
            name: '天风姤',
            symbol: '䷫',
            nature: '天下有风，姤，后以施命诰四方',
            ci: '女壮，勿用取女',
            xiang: '天下有风，姤；后以施命诰四方'
        },
        乾坎: {
            name: '天水讼',
            symbol: '䷅',
            nature: '天与水违行，讼，君子以作事谋始',
            ci: '有孚，窒惕',
            xiang: '天与水违行，讼；君子以作事谋始'
        },
        乾艮: {
            name: '天山遁',
            symbol: '䷠',
            nature: '天下有山，遁，君子以远小人，不恶而严',
            ci: '亨，小利贞',
            xiang: '天下有山，遁；君子以远小人，不恶而严'
        },
        乾坤: {
            name: '天地否',
            symbol: '䷋',
            nature: '天地不交，否，君子以俭德辟难',
            ci: '否之匪人，不利君子贞',
            xiang: '天地不交，否；君子以俭德辟难'
        },
        兑乾: {
            name: '泽天夬',
            symbol: '䷪',
            nature: '泽上于天，夬，君子以施禄及下',
            ci: '扬于王庭，孚号',
            xiang: '泽上于天，夬；君子以施禄及下'
        },
        兑离: {
            name: '泽火革',
            symbol: '䷰',
            nature: '泽中有火，革，君子以治历明时',
            ci: '巳日乃孚，元亨利贞',
            xiang: '泽中有火，革；君子以治历明时'
        },
        兑震: {
            name: '泽雷随',
            symbol: '䷐',
            nature: '泽中有雷，随，君子以向晦入宴息',
            ci: '元亨利贞，无咎',
            xiang: '泽中有雷，随；君子以向晦入宴息'
        },
        兑巽: {
            name: '泽风大过',
            symbol: '䷛',
            nature: '泽灭木，大过，君子以独立不惧',
            ci: '栋桡，利有攸往',
            xiang: '泽灭木，大过；君子以独立不惧'
        },
        兑坎: {
            name: '泽水困',
            symbol: '䷮',
            nature: '泽无水，困，君子以致命遂志',
            ci: '亨，贞，大人吉',
            xiang: '泽无水，困；君子以致命遂志'
        },
        兑艮: {
            name: '泽山咸',
            symbol: '䷞',
            nature: '山上有泽，咸，君子以虚受人',
            ci: '亨，利贞，取女吉',
            xiang: '山上有泽，咸；君子以虚受人'
        },
        兑坤: {
            name: '泽地萃',
            symbol: '䷬',
            nature: '泽上于地，萃，君子以除戎器，戒不虞',
            ci: '亨，王假有庙',
            xiang: '泽上于地，萃；君子以除戎器，戒不虞'
        },
        离乾: {
            name: '火天大有',
            symbol: '䷍',
            nature: '火在天上，大有，君子以遏恶扬善',
            ci: '元亨',
            xiang: '火在天上，大有；君子以遏恶扬善'
        },
        离兑: {
            name: '火泽睽',
            symbol: '䷥',
            nature: '火动上，泽动下，睽，君子以同而异',
            ci: '小事吉',
            xiang: '火动上，泽动下，睽；君子以同而异'
        },
        离震: {
            name: '火雷噬嗑',
            symbol: '䷔',
            nature: '雷电噬嗑，先王以明罚敕法',
            ci: '亨，利用狱',
            xiang: '雷电噬嗑，先王以明罚敕法'
        },
        离巽: {
            name: '火风鼎',
            symbol: '䷱',
            nature: '木上有火，鼎，君子以正位凝命',
            ci: '元吉，亨',
            xiang: '木上有火，鼎；君子以正位凝命'
        },
        离坎: {
            name: '火水未济',
            symbol: '䷿',
            nature: '火在水上，未济，君子以慎辨物居方',
            ci: '亨，小狐汔济',
            xiang: '火在水上，未济；君子以慎辨物居方'
        },
        离艮: {
            name: '火山旅',
            symbol: '䷷',
            nature: '山上有火，旅，君子以明慎用刑',
            ci: '小亨，旅贞吉',
            xiang: '山上有火，旅；君子以明慎用刑'
        },
        离坤: {
            name: '火地晋',
            symbol: '䷢',
            nature: '明出地上，晋，君子以自昭明德',
            ci: '康侯用锡马蕃庶',
            xiang: '明出地上，晋；君子以自昭明德'
        },
        震乾: {
            name: '雷天大壮',
            symbol: '䷡',
            nature: '雷在天上，大壮，君子以非礼弗履',
            ci: '利贞',
            xiang: '雷在天上，大壮；君子以非礼弗履'
        },
        震兑: {
            name: '雷泽归妹',
            symbol: '䷵',
            nature: '泽上有雷，归妹，君子以永终知弊',
            ci: '征凶，无攸利',
            xiang: '泽上有雷，归妹；君子以永终知弊'
        },
        震离: {
            name: '雷火丰',
            symbol: '䷶',
            nature: '雷电皆至，丰，君子以折狱致刑',
            ci: '亨，王假之',
            xiang: '雷电皆至，丰；君子以折狱致刑'
        },
        震巽: {
            name: '雷风恒',
            symbol: '䷟',
            nature: '雷风，恒，君子以立不易方',
            ci: '亨，无咎，利贞',
            xiang: '雷风，恒；君子以立不易方'
        },
        震坎: {
            name: '雷水解',
            symbol: '䷧',
            nature: '雷雨作解，君子以赦过宥罪',
            ci: '利西南',
            xiang: '雷雨作解，君子以赦过宥罪'
        },
        震艮: {
            name: '雷山小过',
            symbol: '䷽',
            nature: '山上有雷，小过，君子以行过乎恭',
            ci: '亨，利贞',
            xiang: '山上有雷，小过；君子以行过乎恭'
        },
        震坤: {
            name: '雷地豫',
            symbol: '䷏',
            nature: '雷出地奋，豫，先王以作乐崇德',
            ci: '利建侯行师',
            xiang: '雷出地奋，豫；先王以作乐崇德'
        },
        巽乾: {
            name: '风天小畜',
            symbol: '䷈',
            nature: '风行天上，小畜，君子以懿文德',
            ci: '亨，密云不雨',
            xiang: '风行天上，小畜；君子以懿文德'
        },
        巽兑: {
            name: '风泽中孚',
            symbol: '䷼',
            nature: '泽上有风，中孚，君子以议狱缓死',
            ci: '豚鱼吉，利涉大川',
            xiang: '泽上有风，中孚；君子以议狱缓死'
        },
        巽离: {
            name: '风火家人',
            symbol: '䷤',
            nature: '风自火出，家人，君子以言有物而行有恒',
            ci: '利女贞',
            xiang: '风自火出，家人；君子以言有物而行有恒'
        },
        巽震: {
            name: '风雷益',
            symbol: '䷩',
            nature: '风雷，益，君子以见善则迁',
            ci: '利有攸往，利涉大川',
            xiang: '风雷，益；君子以见善则迁'
        },
        巽坎: {
            name: '风水涣',
            symbol: '䷺',
            nature: '风行水上，涣，先王以享于帝立庙',
            ci: '亨，王假有庙',
            xiang: '风行水上，涣；先王以享于帝立庙'
        },
        巽艮: {
            name: '风山渐',
            symbol: '䷴',
            nature: '山上有木，渐，君子以居贤德善俗',
            ci: '女归吉，利贞',
            xiang: '山上有木，渐；君子以居贤德善俗'
        },
        巽坤: {
            name: '风地观',
            symbol: '䷓',
            nature: '风行地上，观，先王以省方观民设教',
            ci: '盥而不荐',
            xiang: '风行地上，观；先王以省方观民设教'
        },
        坎乾: {
            name: '水天需',
            symbol: '䷄',
            nature: '云上于天，需，君子以饮食宴乐',
            ci: '有孚，光亨',
            xiang: '云上于天，需；君子以饮食宴乐'
        },
        坎兑: {
            name: '水泽节',
            symbol: '䷻',
            nature: '泽上有水，节，君子以制数度',
            ci: '亨，苦节不可贞',
            xiang: '泽上有水，节；君子以制数度'
        },
        坎离: {
            name: '水火既济',
            symbol: '䷾',
            nature: '水在火上，既济，君子以思患而豫防之',
            ci: '亨小，利贞',
            xiang: '水在火上，既济；君子以思患而豫防之'
        },
        坎震: {
            name: '水雷屯',
            symbol: '䷂',
            nature: '云雷，屯，君子以经纶',
            ci: '元亨，利贞',
            xiang: '云雷，屯；君子以经纶'
        },
        坎巽: {
            name: '水风井',
            symbol: '䷯',
            nature: '木上有水，井，君子以劳民劝相',
            ci: '改邑不改井',
            xiang: '木上有水，井；君子以劳民劝相'
        },
        坎艮: {
            name: '水山蹇',
            symbol: '䷰',
            nature: '山上有水，蹇，君子以反身修德',
            ci: '利西南，不利东北',
            xiang: '山上有水，蹇；君子以反身修德'
        },
        坎坤: {
            name: '水地比',
            symbol: '䷇',
            nature: '地上有水，比，先王以建万国，亲诸侯',
            ci: '吉，原筮元永贞',
            xiang: '地上有水，比；先王以建万国，亲诸侯'
        },
        艮乾: {
            name: '山天大畜',
            symbol: '䷗',
            nature: '天在山中，大畜，君子以多识前言往行',
            ci: '利贞，不家食吉',
            xiang: '天在山中，大畜；君子以多识前言往行'
        },
        艮兑: {
            name: '山泽损',
            symbol: '䷨',
            nature: '山下有泽，损，君子以惩忿窒欲',
            ci: '有孚，元吉',
            xiang: '山下有泽，损；君子以惩忿窒欲'
        },
        艮离: {
            name: '山火贲',
            symbol: '䷕',
            nature: '山下有火，贲，君子以明庶政',
            ci: '亨，小利有攸往',
            xiang: '山下有火，贲；君子以明庶政'
        },
        艮震: {
            name: '山雷颐',
            symbol: '䷚',
            nature: '山下有雷，颐，君子以慎言语，节饮食',
            ci: '贞吉',
            xiang: '山下有雷，颐；君子以慎言语，节饮食'
        },
        艮巽: {
            name: '山风蛊',
            symbol: '䷑',
            nature: '山下有风，蛊，君子以振民育德',
            ci: '元亨，利涉大川',
            xiang: '山下有风，蛊；君子以振民育德'
        },
        艮坎: {
            name: '山水蒙',
            symbol: '䷃',
            nature: '山下出泉，蒙，君子以果行育德',
            ci: '亨，匪我求童蒙',
            xiang: '山下出泉，蒙；君子以果行育德'
        },
        艮坤: {
            name: '山地剥',
            symbol: '䷖',
            nature: '山附于地，剥，上以厚下安宅',
            ci: '不利有攸往',
            xiang: '山附于地，剥；上以厚下安宅'
        },
        坤乾: {
            name: '地天泰',
            symbol: '䷊',
            nature: '天地交，泰，后以财成天地之道',
            ci: '小往大来，吉亨',
            xiang: '天地交，泰；后以财成天地之道'
        },
        坤兑: {
            name: '地泽临',
            symbol: '䷒',
            nature: '泽上有地，临，君子以教思无穷',
            ci: '元亨，利贞',
            xiang: '泽上有地，临；君子以教思无穷'
        },
        坤离: {
            name: '地火明夷',
            symbol: '䷣',
            nature: '明入地中，明夷，君子以莅众',
            ci: '利艰贞',
            xiang: '明入地中，明夷；君子以莅众'
        },
        坤震: {
            name: '地雷复',
            symbol: '䷗',
            nature: '雷在地中，复，先王以至日闭关',
            ci: '亨，出入无疾',
            xiang: '雷在地中，复；先王以至日闭关'
        },
        坤巽: {
            name: '地风升',
            symbol: '䷭',
            nature: '地中生木，升，君子以顺德，积小以高大',
            ci: '元亨，用见大人',
            xiang: '地中生木，升；君子以顺德，积小以高大'
        },
        坤坎: {
            name: '地水师',
            symbol: '䷆',
            nature: '地中有水，师，君子以容民畜众',
            ci: '贞，大人吉',
            xiang: '地中有水，师；君子以容民畜众'
        },
        坤艮: {
            name: '地山谦',
            symbol: '䷎',
            nature: '地中有山，谦，君子以裒多益寡',
            ci: '亨，君子有终',
            xiang: '地中有山，谦；君子以裒多益寡'
        }
    };

    // ============================================
    // 辅助函数（使用 Xingyu.Core）
    // ============================================

    function seededRandom(seed) {
        return function () {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
    }

    function getGua(number) {
        return BAGUA[number % 8];
    }

    function getWuxing(gua) {
        return BAGUA_WUXING[gua] || '未知';
    }

    function getGuaInfo(upperGua, lowerGua) {
        const key = upperGua + lowerGua;
        const defaultInfo = {
            name: '未知卦',
            symbol: '？',
            nature: '卦象未明',
            ci: '卦辞未详',
            xiang: '彖辞未详'
        };
        return GUAXIANG_64[key] || defaultInfo;
    }

    function getWuxingRelation(wuxing1, wuxing2) {
        const Core = Xingyu.Core;

        if (Core.isSheng(wuxing2, wuxing1)) {
            return {
                text: `${wuxing2}生${wuxing1}`,
                luck: '大吉（得生助）',
                tone: 'good',
                verdict: '非常有利 - 时机成熟，放手去做'
            };
        } else if (Core.isSheng(wuxing1, wuxing2)) {
            return {
                text: `${wuxing1}生${wuxing2}`,
                luck: '吉（有生机）',
                tone: 'fair',
                verdict: '可以尝试 - 需要付出努力'
            };
        } else if (wuxing1 === wuxing2) {
            return {
                text: `${wuxing1}与${wuxing2}比和`,
                luck: '平（和合）',
                tone: 'flat',
                verdict: '保持现状 - 稳中有进'
            };
        } else if (Core.isKe(wuxing1, wuxing2)) {
            return {
                text: `${wuxing1}克${wuxing2}`,
                luck: '平（主宰）',
                tone: 'caution',
                verdict: '谨慎行事 - 把握分寸'
            };
        } else if (Core.isKe(wuxing2, wuxing1)) {
            return {
                text: `${wuxing2}克${wuxing1}`,
                luck: '凶（受克制）',
                tone: 'bad',
                verdict: '暂不建议 - 等待时机'
            };
        }
        return {
            text: `${wuxing1}与${wuxing2}`,
            luck: '平（一般）',
            tone: 'flat',
            verdict: '保持观望 - 多做准备'
        };
    }

    function generateSimpleAdvice(relation, guaInfo) {
        const tone = relation.tone;

        if (tone === 'good') {
            return `现在的运势非常好！${guaInfo.nature} 这是个难得的好时机，想做什么就大胆去做吧，成功的机会很大！`;
        } else if (tone === 'fair') {
            return `运势不错，有发展的机会。${guaInfo.nature} 只要你肯付出努力，就能得到好的结果。建议保持积极心态，勇敢尝试！`;
        } else if (tone === 'flat') {
            return `目前运势平稳。${guaInfo.nature} 不要急于求成，保持当前的方向稳步前进，时间会给你答案。`;
        } else if (tone === 'caution') {
            return `运势一般，需要谨慎。${guaInfo.nature} 建议多做准备，三思而后行，不要冲动做决定。把握好分寸很重要。`;
        } else if (tone === 'bad') {
            return `当前运势不佳。${guaInfo.nature} 这不是行动的好时机，建议暂时按兵不动，多观察、多反思，等待更好的机会。`;
        }
        return `${guaInfo.nature} 保持平常心，顺势而为，好自为之。`;
    }

    // ============================================
    // 起卦函数
    // ============================================

    function timeDivination() {
        const now = new Date();
        const seed = now.getTime();

        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const day = now.getDate();
        const hour = now.getHours();

        const upper = (year + month + day) % 8;
        const lower = (year + month + day + hour) % 8;
        const moving = (year + month + day + hour) % 6;

        return {
            upperGua: getGua(upper),
            lowerGua: getGua(lower),
            movingLine: moving,
            seed: seed,
            method: 'time'
        };
    }

    function numberDivination(upperNum, lowerNum, movingNum) {
        const seed = upperNum + lowerNum * 1000 + movingNum * 1000000;

        const upper = upperNum % 8;
        const lower = lowerNum % 8;
        const moving = movingNum % 6;

        return {
            upperGua: getGua(upper),
            lowerGua: getGua(lower),
            movingLine: moving,
            seed: seed,
            method: 'number'
        };
    }

    // ============================================
    // 解卦函数
    // ============================================

    function interpretResult(result) {
        const guaInfo = getGuaInfo(result.upperGua, result.lowerGua);
        const upperWuxing = getWuxing(result.upperGua);
        const lowerWuxing = getWuxing(result.lowerGua);
        const relation = getWuxingRelation(upperWuxing, lowerWuxing);
        const simpleAdvice = generateSimpleAdvice(relation, guaInfo);

        // 计算变卦
        const biangua = calculateBiangua(result.upperGua, result.lowerGua, result.movingLine);
        const bianguaInfo = getGuaInfo(biangua.upperGua, biangua.lowerGua);

        // 获取动爻详解
        const movingLineDetail = getMovingLineDetail(result.upperGua, result.lowerGua, result.movingLine);

        // 生成详细解读
        const detailedInterpretation = generateDetailedInterpretation(
            result,
            guaInfo,
            bianguaInfo,
            relation,
            movingLineDetail
        );

        // 生成综合批语（核心新增功能）
        const comprehensiveVerdict = generateComprehensiveVerdict(
            guaInfo,
            bianguaInfo,
            relation,
            movingLineDetail,
            result
        );

        return {
            ...guaInfo,
            upperGua: result.upperGua,
            lowerGua: result.lowerGua,
            movingLine: result.movingLine,
            movingLineName: MOVING_LINE_NAMES[result.movingLine],
            upperWuxing: upperWuxing,
            lowerWuxing: lowerWuxing,
            wuxingRelation: relation.text,
            luck: relation.luck,
            tone: relation.tone,
            verdict: relation.verdict,
            comprehensiveVerdict: comprehensiveVerdict,
            nature: simpleAdvice,
            biangua: biangua,
            bianguaInfo: bianguaInfo,
            movingLineDetail: movingLineDetail,
            detailedInterpretation: detailedInterpretation,
            seed: result.seed,
            method: result.method
        };
    }

    // 生成综合批语（白话版，有明确指向性）
    function generateComprehensiveVerdict(guaInfo, bianguaInfo, relation, movingLineDetail, result) {
        // 提取吉凶等级
        let luckLevel = '中平';
        let luckIcon = 'scales'; // 线性图标名（渲染层转原创图标）
        let luckColor = '#607D8B';

        if (relation.tone === 'good') {
            luckLevel = '大吉';
            luckIcon = 'check';
            luckColor = '#4CAF50';
        } else if (relation.tone === 'fair') {
            luckLevel = '吉';
            luckIcon = 'star';
            luckColor = '#8BC34A';
        } else if (relation.tone === 'caution') {
            luckLevel = '小凶';
            luckIcon = 'alert';
            luckColor = '#FFC107';
        } else if (relation.tone === 'bad') {
            luckLevel = '凶';
            luckIcon = 'close';
            luckColor = '#F44336';
        }

        // 生成批语主体（白话版）
        let verdict = '';

        // 第一部分：简洁的总体判断
        verdict += `${luckIcon} ${luckLevel} - ${guaInfo.name}\n\n`;

        // 第二部分：核心结论（直接告诉用户能不能做）
        verdict += '【结论】\n';
        verdict += `${generateSimpleConclusion(relation, guaInfo)}\n\n`;

        // 第三部分：具体行动建议（明确的指向性）
        verdict += '【建议】\n';
        verdict += `${generateActionAdvice(relation, movingLineDetail, result)}`;

        return {
            level: luckLevel,
            icon: luckIcon,
            color: luckColor,
            text: verdict
        };
    }

    // 生成简洁结论（白话，直接告诉能不能做）
    function generateSimpleConclusion(relation, guaInfo) {
        if (relation.tone === 'good') {
            return `可以做！现在时机很好，放手去干，成功率很高。${guaInfo.name}卦象显示一切顺利，大胆行动吧。`;
        } else if (relation.tone === 'fair') {
            return `可以尝试。虽然不是最好时机，但只要你愿意努力，会有好结果。${guaInfo.name}卦提示要保持积极心态。`;
        } else if (relation.tone === 'flat') {
            return `保持现状，不要急。现在不是大动作的时候，稳住就好。${guaInfo.name}卦建议你慢慢来，别急着改变。`;
        } else if (relation.tone === 'caution') {
            return `要小心，先别急着行动。${guaInfo.name}卦提示现在风险比较大，建议多做准备，三思而后行。`;
        }
        return `暂时不要做，等等再说。${guaInfo.name}卦显示现在时机不好，建议先观望，等更好的机会。`;
    }

    // 生成行动建议（明确的指向性）
    function generateActionAdvice(relation, movingLineDetail, result) {
        let advice = '';

        if (relation.tone === 'good') {
            advice = `✓ 立即行动，不要犹豫
✓ 有什么想法就大胆去做
✓ 这是难得的好时机
✓ 主动争取，机会会来找你`;
        } else if (relation.tone === 'fair') {
            advice = `✓ 可以开始行动，但要做好准备
✓ 需要付出努力才能成功
✓ 保持积极心态很重要
✓ 遇到困难别轻易放弃`;
        } else if (relation.tone === 'flat') {
            advice = `✓ 维持现状，不要大改动
✓ 按原计划稳步进行
✓ 不急不躁，时间会给你答案
✓ 多观察，少冲动`;
        } else if (relation.tone === 'caution') {
            advice = `✓ 先做充分准备再说
✓ 避免冒险和大额投入
✓ 三思而后行，别冲动
✓ 多听取别人的意见`;
        } else {
            advice = `✓ 暂时按兵不动
✓ 先观察形势，别急着决定
✓ 利用这段时间学习、积累
✓ 等待更好的机会出现`;
        }

        // 根据动爻位置补充建议
        const lineAdvice = {
            0: '\n\n💡 补充：事情刚开始，要打好基础，别急于求成。',
            1: '\n\n💡 补充：保持耐心，一步步来，稳中求进。',
            2: '\n\n💡 补充：快到一个阶段了，注意总结和调整。',
            3: '\n\n💡 补充：会有新的变化，保持开放心态。',
            4: '\n\n💡 补充：关键时刻，把握机会争取突破。',
            5: '\n\n💡 补充：快有结果了，保持谦逊，知道收手。'
        };

        advice += lineAdvice[result.movingLine] || '';

        return advice;
    }

    // 计算变卦（根据动爻变化）
    function calculateBiangua(upperGua, lowerGua, movingLine) {
        // 将八卦转换为二进制表示（从下到上）
        const guaBinary = {
            乾: [1, 1, 1], // ☰
            兑: [1, 1, 0], // ☱
            离: [1, 0, 1], // ☲
            震: [1, 0, 0], // ☳
            巽: [0, 1, 1], // ☴
            坎: [0, 1, 0], // ☵
            艮: [0, 0, 1], // ☶
            坤: [0, 0, 0] // ☷
        };

        const binaryToGua = {
            111: '乾',
            110: '兑',
            101: '离',
            100: '震',
            '011': '巽',
            '010': '坎',
            '001': '艮',
            '000': '坤'
        };

        // 获取上下卦的二进制
        const lower = [...guaBinary[lowerGua]];
        const upper = [...guaBinary[upperGua]];

        // 根据动爻位置变换
        if (movingLine < 3) {
            // 动爻在下卦（0=初爻，1=二爻，2=三爻）
            lower[movingLine] = lower[movingLine] === 1 ? 0 : 1;
        } else {
            // 动爻在上卦（3=四爻，4=五爻，5=上爻）
            upper[movingLine - 3] = upper[movingLine - 3] === 1 ? 0 : 1;
        }

        const newLower = binaryToGua[lower.join('')];
        const newUpper = binaryToGua[upper.join('')];

        return {
            upperGua: newUpper,
            lowerGua: newLower,
            name: `${newUpper}${newLower}卦`
        };
    }

    // 获取动爻详解
    function getMovingLineDetail(upperGua, lowerGua, movingLine) {
        // 六爻详解数据库
        const lineDetails = {
            0: {
                // 初爻
                general: '初爻为根基，代表事情的开端和基础。',
                meaning: '动在初爻，说明事情刚刚起步，根基尚未稳固。此时应当脚踏实地，打好基础，切勿急于求成。',
                advice: '建议：从小事做起，稳扎稳打，循序渐进。'
            },
            1: {
                // 二爻
                general: '二爻为中位，代表事情的发展过程。',
                meaning: '动在二爻，说明事情正在发展期，需要保持耐心和恒心。中正之道，不偏不倚。',
                advice: '建议：把握机会，稳步前进，避免冒进。'
            },
            2: {
                // 三爻
                general: '三爻为下卦之终，代表阶段性成果。',
                meaning: '动在三爻，说明事情即将告一段落，但也面临转折。此时需要审时度势，做出正确判断。',
                advice: '建议：总结经验，适时调整，为下一阶段做准备。'
            },
            3: {
                // 四爻
                general: '四爻为上卦之始，代表新的开始。',
                meaning: '动在四爻，说明事情即将进入新的阶段。上卦主外，预示着外在环境的变化。',
                advice: '建议：保持开放心态，积极适应变化，把握新机遇。'
            },
            4: {
                // 五爻
                general: '五爻为君位，代表核心与权威。',
                meaning: '动在五爻，说明事情发展到了关键时期。此爻为君位，往往预示着重要的决策或贵人相助。',
                advice: '建议：把握主动权，积极争取，有望获得突破性进展。'
            },
            5: {
                // 上爻
                general: '上爻为卦终，代表事情的结局。',
                meaning: '动在上爻，说明事情即将尘埃落定。但也可能预示物极必反，需要警惕过度。',
                advice: '建议：保持谦逊，知足常乐，适时收手。'
            }
        };

        const detail = lineDetails[movingLine] || lineDetails[0];

        // 根据卦象添加具体含义
        const guaMeaning = getGuaSpecificLineMeaning(upperGua, lowerGua, movingLine);

        return {
            ...detail,
            specific: guaMeaning
        };
    }

    // 获取卦象特定的爻辞含义
    function getGuaSpecificLineMeaning(upperGua, lowerGua, line) {
        // 简化的爻辞解读
        const meanings = {
            乾: ['潜龙勿用', '见龙在田', '君子终日乾乾', '或跃在渊', '飞龙在天', '亢龙有悔'],
            坤: ['履霜坚冰至', '直方大', '含章可贞', '括囊无咎', '黄裳元吉', '龙战于野'],
            震: ['震来虩虩', '震来厉', '震苏苏', '震遂泥', '震往来厉', '震索索'],
            巽: ['进退利武人之贞', '巽在床下', '频巽吝', '悔亡田获三品', '贞吉悔亡', '巽在床下'],
            坎: ['习坎入坎', '坎有险求小得', '来之坎坎', '樽酒簋贰', '坎不盈', '系用徽纆'],
            离: ['履错然', '黄离元吉', '日昃之离', '突如其来如', '出涕沱若', '王用出征'],
            艮: ['艮其趾', '艮其腓', '艮其限', '艮其身', '艮其辅', '敦艮吉'],
            兑: ['和兑吉', '孚兑吉', '来兑凶', '商兑未宁', '孚于剥', '引兑']
        };

        // 根据动爻位置决定参考上卦还是下卦
        const gua = line < 3 ? lowerGua : upperGua;
        const guaLines = meanings[gua] || meanings['乾'];

        return {
            yaoCi: guaLines[line],
            explanation: explainYaoCi(guaLines[line], gua)
        };
    }

    // 解释爻辞
    function explainYaoCi(yaoCi, gua) {
        const explanations = {
            潜龙勿用: '龙潜伏在深渊，时机未到。现在不是行动的时候，应当韬光养晦，积蓄力量。',
            见龙在田: '龙出现在田野，机会初现。可以开始尝试，但还需谨慎。',
            君子终日乾乾: '整天勤勉努力，反复道也。保持积极进取的态度，终会有收获。',
            或跃在渊: '龙跃于深渊，进退两难。需要审时度势，把握进退之机。',
            飞龙在天: '龙飞在天，大展宏图。这是最好的时机，可以放手去做。',
            亢龙有悔: '龙飞过高，物极必反。过度强求会有后悔，应当适可而止。',
            履霜坚冰至: '踏着霜雪，坚冰将至。小事是大事的预兆，要防微杜渐。',
            直方大: '正直方正，自然广大。保持中正之道，自然会亨通。',
            含章可贞: '蕴含美质，可以守正。内在的修养会带来外在的好运。',
            龙战于野: '龙在野外交战，两败俱伤。冲突会造成损失，应当和解。'
        };

        return explanations[yaoCi] || `${yaoCi}。此爻提示您顺应时势，把握分寸。`;
    }

    // 生成详细解读
    function generateDetailedInterpretation(result, guaInfo, bianguaInfo, relation, movingLineDetail) {
        const interpretation = {
            summary: '',
            current: '',
            change: '',
            future: '',
            advice: ''
        };

        // 总体概述
        interpretation.summary = `
【卦象总述】
本卦为${guaInfo.name}（${guaInfo.symbol}），${guaInfo.xiang}

卦辞曰：「${guaInfo.ci}」

体用关系：${relation.text}，${relation.luck}
${
    movingLineDetail.specific
        ? `\n动爻：${result.movingLineName} - 「${movingLineDetail.specific.yaoCi}」
${movingLineDetail.specific.explanation}`
        : ''
}`;

        // 当前状态
        interpretation.current = `
【当前状态】
${movingLineDetail.general}
${movingLineDetail.meaning}

${movingLineDetail.advice}`;

        // 变化趋势
        interpretation.change = `
【变化趋势】
本卦${guaInfo.name}变${bianguaInfo.name}

变卦含义：${bianguaInfo.xiang}

此变化预示着：从「${guaInfo.name}」到「${bianguaInfo.name}」，说明事情的发展方向正在发生转变。`;

        // 未来展望
        interpretation.future = `
【未来展望】
根据卦象分析：
${relation.verdict}

${movingLineDetail.advice}

变卦${bianguaInfo.name}提示：${bianguaInfo.nature}`;

        // 具体建议
        interpretation.advice = generatePracticalAdvice(result, guaInfo, bianguaInfo, relation, movingLineDetail);

        return interpretation;
    }

    // 生成具体实用建议
    function generatePracticalAdvice(result, guaInfo, bianguaInfo, relation, movingLineDetail) {
        const lineAdvice = movingLineDetail ? movingLineDetail.advice : '顺应时势，把握机遇';

        let advice = `
【具体建议】

⏰ 时机判断：`;
        if (relation.tone === 'good') {
            advice += `
   当前时机极佳，适合采取行动。不必犹豫，果断出击。`;
        } else if (relation.tone === 'fair') {
            advice += `
   时机较为有利，可以尝试推进。但需做好充分准备。`;
        } else if (relation.tone === 'flat') {
            advice += `
   时机尚可，不宜急躁。建议多观察，稳步推进。`;
        } else if (relation.tone === 'caution') {
            advice += `
   时机不够成熟，建议谨慎行事。多做准备工作，不要冒险。`;
        } else {
            advice += `
   当前时机不佳，建议暂时观望。等待更好的机会出现。`;
        }

        advice += `

🎯 行动方向：
   ${guaInfo.xiang}

💡 关键提示：
   1. 本卦主旨：${guaInfo.name}
   2. 核心要义：${guaInfo.nature}
   3. 变化趋势：向${bianguaInfo.name}发展
   4. ${lineAdvice}

📋 分阶段建议：
   • 近期（1-3天）：${relation.tone === 'good' || relation.tone === 'fair' ? '积极行动，把握机会' : '多做准备，静待时机'}
   • 中期（1-2周）：${relation.tone === 'caution' || relation.tone === 'bad' ? '审慎评估，调整策略' : '稳步推进，巩固成果'}
   • 远期（1个月+）：根据变卦${bianguaInfo.name}的趋势，${bianguaInfo.nature}`;

        return advice;
    }

    // ============================================
    // 暴露公共 API
    // ============================================

    return {
        // 起卦方法
        timeDivination,
        numberDivination,

        // 解卦方法
        interpretResult,
        getGuaInfo,
        getWuxingRelation,

        // 辅助方法
        getGua,
        getWuxing,

        // 常量（只读）
        BAGUA: Object.freeze(BAGUA),
        BAGUA_WUXING: Object.freeze(BAGUA_WUXING),
        MOVING_LINE_NAMES: Object.freeze(MOVING_LINE_NAMES),
        GUAXIANG_64: Object.freeze(GUAXIANG_64)
    };
})();
