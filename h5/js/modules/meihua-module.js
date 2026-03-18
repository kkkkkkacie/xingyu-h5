/**
 * 梅花易数模块 (Xingyu.Meihua)
 * 完全独立的梅花易数计算模块，不影响其他功能
 */
var Xingyu = Xingyu || {};

Xingyu.Meihua = (function() {
    'use strict';

    // ============================================
    // 私有常量（仅本模块使用）
    // ============================================

    const BAGUA = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

    const BAGUA_WUXING = {
        '乾': '金', '兑': '金',
        '离': '火',
        '震': '木', '巽': '木',
        '坎': '水',
        '艮': '土', '坤': '土'
    };

    const MOVING_LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

    // 64卦数据库（完整版）
    const GUAXIANG_64 = {
        '乾乾': { name: '乾为天', symbol: '䷀', nature: '天行健，君子以自强不息', ci: '元，亨，利，贞', xiang: '大哉乾元，万物资始，乃统天' },
        '兑兑': { name: '兑为泽', symbol: '䷹', nature: '丽泽兑，君子以朋友讲习', ci: '亨，利贞', xiang: '丽泽兑，君子以朋友讲习' },
        '离离': { name: '离为火', symbol: '䷝', nature: '明两作离，大人以继明照于四方', ci: '利贞，亨', xiang: '明两作离，大人以继明照于四方' },
        '震震': { name: '震为雷', symbol: '䷲', nature: '洊雷震，君子以恐惧修省', ci: '亨，震来虩虩', xiang: '洊雷震，君子以恐惧修省' },
        '巽巽': { name: '巽为风', symbol: '䷸', nature: '随风巽，君子以申命行事', ci: '小亨，利有攸往', xiang: '随风巽，君子以申命行事' },
        '坎坎': { name: '坎为水', symbol: '䷜', nature: '水洊至，习坎，君子以常德行，习教事', ci: '习坎，有孚，维心亨', xiang: '水洊至，习坎，君子以常德行，习教事' },
        '艮艮': { name: '艮为山', symbol: '䷳', nature: '兼山艮，君子以思不出其位', ci: '艮其背，不获其身', xiang: '兼山艮，君子以思不出其位' },
        '坤坤': { name: '坤为地', symbol: '䷁', nature: '地势坤，君子以厚德载物', ci: '元亨，利牝马之贞', xiang: '地势坤，君子以厚德载物' },
        '乾兑': { name: '天泽履', symbol: '䷉', nature: '上天下泽，辨上下，定民志', ci: '履虎尾，不咥人，亨', xiang: '上天下泽，履；君子以辨上下，定民志' },
        '乾离': { name: '天火同人', symbol: '䷋', nature: '天与火，同人，君子以类族辨物', ci: '同人于野，亨', xiang: '天与火，同人；君子以类族辨物' },
        '乾震': { name: '天雷无妄', symbol: '䷘', nature: '天下雷行，物与无妄，先王以茂对时育万物', ci: '元亨，利贞', xiang: '天下雷行，物与无妄；先王以茂对时育万物' },
        '乾巽': { name: '天风姤', symbol: '䷫', nature: '天下有风，姤，后以施命诰四方', ci: '女壮，勿用取女', xiang: '天下有风，姤；后以施命诰四方' },
        '乾坎': { name: '天水讼', symbol: '䷅', nature: '天与水违行，讼，君子以作事谋始', ci: '有孚，窒惕', xiang: '天与水违行，讼；君子以作事谋始' },
        '乾艮': { name: '天山遁', symbol: '䷠', nature: '天下有山，遁，君子以远小人，不恶而严', ci: '亨，小利贞', xiang: '天下有山，遁；君子以远小人，不恶而严' },
        '乾坤': { name: '天地否', symbol: '䷋', nature: '天地不交，否，君子以俭德辟难', ci: '否之匪人，不利君子贞', xiang: '天地不交，否；君子以俭德辟难' },
        '兑乾': { name: '泽天夬', symbol: '䷪', nature: '泽上于天，夬，君子以施禄及下', ci: '扬于王庭，孚号', xiang: '泽上于天，夬；君子以施禄及下' },
        '兑离': { name: '泽火革', symbol: '䷰', nature: '泽中有火，革，君子以治历明时', ci: '巳日乃孚，元亨利贞', xiang: '泽中有火，革；君子以治历明时' },
        '兑震': { name: '泽雷随', symbol: '䷐', nature: '泽中有雷，随，君子以向晦入宴息', ci: '元亨利贞，无咎', xiang: '泽中有雷，随；君子以向晦入宴息' },
        '兑巽': { name: '泽风大过', symbol: '䷛', nature: '泽灭木，大过，君子以独立不惧', ci: '栋桡，利有攸往', xiang: '泽灭木，大过；君子以独立不惧' },
        '兑坎': { name: '泽水困', symbol: '䷮', nature: '泽无水，困，君子以致命遂志', ci: '亨，贞，大人吉', xiang: '泽无水，困；君子以致命遂志' },
        '兑艮': { name: '泽山咸', symbol: '䷞', nature: '山上有泽，咸，君子以虚受人', ci: '亨，利贞，取女吉', xiang: '山上有泽，咸；君子以虚受人' },
        '兑坤': { name: '泽地萃', symbol: '䷬', nature: '泽上于地，萃，君子以除戎器，戒不虞', ci: '亨，王假有庙', xiang: '泽上于地，萃；君子以除戎器，戒不虞' },
        '离乾': { name: '火天大有', symbol: '䷍', nature: '火在天上，大有，君子以遏恶扬善', ci: '元亨', xiang: '火在天上，大有；君子以遏恶扬善' },
        '离兑': { name: '火泽睽', symbol: '䷥', nature: '火动上，泽动下，睽，君子以同而异', ci: '小事吉', xiang: '火动上，泽动下，睽；君子以同而异' },
        '离震': { name: '火雷噬嗑', symbol: '䷔', nature: '雷电噬嗑，先王以明罚敕法', ci: '亨，利用狱', xiang: '雷电噬嗑，先王以明罚敕法' },
        '离巽': { name: '火风鼎', symbol: '䷱', nature: '木上有火，鼎，君子以正位凝命', ci: '元吉，亨', xiang: '木上有火，鼎；君子以正位凝命' },
        '离坎': { name: '火水未济', symbol: '䷿', nature: '火在水上，未济，君子以慎辨物居方', ci: '亨，小狐汔济', xiang: '火在水上，未济；君子以慎辨物居方' },
        '离艮': { name: '火山旅', symbol: '䷷', nature: '山上有火，旅，君子以明慎用刑', ci: '小亨，旅贞吉', xiang: '山上有火，旅；君子以明慎用刑' },
        '离坤': { name: '火地晋', symbol: '䷢', nature: '明出地上，晋，君子以自昭明德', ci: '康侯用锡马蕃庶', xiang: '明出地上，晋；君子以自昭明德' },
        '震乾': { name: '雷天大壮', symbol: '䷡', nature: '雷在天上，大壮，君子以非礼弗履', ci: '利贞', xiang: '雷在天上，大壮；君子以非礼弗履' },
        '震兑': { name: '雷泽归妹', symbol: '䷵', nature: '泽上有雷，归妹，君子以永终知弊', ci: '征凶，无攸利', xiang: '泽上有雷，归妹；君子以永终知弊' },
        '震离': { name: '雷火丰', symbol: '䷶', nature: '雷电皆至，丰，君子以折狱致刑', ci: '亨，王假之', xiang: '雷电皆至，丰；君子以折狱致刑' },
        '震巽': { name: '雷风恒', symbol: '䷟', nature: '雷风，恒，君子以立不易方', ci: '亨，无咎，利贞', xiang: '雷风，恒；君子以立不易方' },
        '震坎': { name: '雷水解', symbol: '䷧', nature: '雷雨作解，君子以赦过宥罪', ci: '利西南', xiang: '雷雨作解，君子以赦过宥罪' },
        '震艮': { name: '雷山小过', symbol: '䷽', nature: '山上有雷，小过，君子以行过乎恭', ci: '亨，利贞', xiang: '山上有雷，小过；君子以行过乎恭' },
        '震坤': { name: '雷地豫', symbol: '䷏', nature: '雷出地奋，豫，先王以作乐崇德', ci: '利建侯行师', xiang: '雷出地奋，豫；先王以作乐崇德' },
        '巽乾': { name: '风天小畜', symbol: '䷈', nature: '风行天上，小畜，君子以懿文德', ci: '亨，密云不雨', xiang: '风行天上，小畜；君子以懿文德' },
        '巽兑': { name: '风泽中孚', symbol: '䷼', nature: '泽上有风，中孚，君子以议狱缓死', ci: '豚鱼吉，利涉大川', xiang: '泽上有风，中孚；君子以议狱缓死' },
        '巽离': { name: '风火家人', symbol: '䷤', nature: '风自火出，家人，君子以言有物而行有恒', ci: '利女贞', xiang: '风自火出，家人；君子以言有物而行有恒' },
        '巽震': { name: '风雷益', symbol: '䷩', nature: '风雷，益，君子以见善则迁', ci: '利有攸往，利涉大川', xiang: '风雷，益；君子以见善则迁' },
        '巽坎': { name: '风水涣', symbol: '䷺', nature: '风行水上，涣，先王以享于帝立庙', ci: '亨，王假有庙', xiang: '风行水上，涣；先王以享于帝立庙' },
        '巽艮': { name: '风山渐', symbol: '䷴', nature: '山上有木，渐，君子以居贤德善俗', ci: '女归吉，利贞', xiang: '山上有木，渐；君子以居贤德善俗' },
        '巽坤': { name: '风地观', symbol: '䷓', nature: '风行地上，观，先王以省方观民设教', ci: '盥而不荐', xiang: '风行地上，观；先王以省方观民设教' },
        '坎乾': { name: '水天需', symbol: '䷄', nature: '云上于天，需，君子以饮食宴乐', ci: '有孚，光亨', xiang: '云上于天，需；君子以饮食宴乐' },
        '坎兑': { name: '水泽节', symbol: '䷻', nature: '泽上有水，节，君子以制数度', ci: '亨，苦节不可贞', xiang: '泽上有水，节；君子以制数度' },
        '坎离': { name: '水火既济', symbol: '䷾', nature: '水在火上，既济，君子以思患而豫防之', ci: '亨小，利贞', xiang: '水在火上，既济；君子以思患而豫防之' },
        '坎震': { name: '水雷屯', symbol: '䷂', nature: '云雷，屯，君子以经纶', ci: '元亨，利贞', xiang: '云雷，屯；君子以经纶' },
        '坎巽': { name: '水风井', symbol: '䷯', nature: '木上有水，井，君子以劳民劝相', ci: '改邑不改井', xiang: '木上有水，井；君子以劳民劝相' },
        '坎艮': { name: '水山蹇', symbol: '䷰', nature: '山上有水，蹇，君子以反身修德', ci: '利西南，不利东北', xiang: '山上有水，蹇；君子以反身修德' },
        '坎坤': { name: '水地比', symbol: '䷇', nature: '地上有水，比，先王以建万国，亲诸侯', ci: '吉，原筮元永贞', xiang: '地上有水，比；先王以建万国，亲诸侯' },
        '艮乾': { name: '山天大畜', symbol: '䷗', nature: '天在山中，大畜，君子以多识前言往行', ci: '利贞，不家食吉', xiang: '天在山中，大畜；君子以多识前言往行' },
        '艮兑': { name: '山泽损', symbol: '䷨', nature: '山下有泽，损，君子以惩忿窒欲', ci: '有孚，元吉', xiang: '山下有泽，损；君子以惩忿窒欲' },
        '艮离': { name: '山火贲', symbol: '䷕', nature: '山下有火，贲，君子以明庶政', ci: '亨，小利有攸往', xiang: '山下有火，贲；君子以明庶政' },
        '艮震': { name: '山雷颐', symbol: '䷚', nature: '山下有雷，颐，君子以慎言语，节饮食', ci: '贞吉', xiang: '山下有雷，颐；君子以慎言语，节饮食' },
        '艮巽': { name: '山风蛊', symbol: '䷑', nature: '山下有风，蛊，君子以振民育德', ci: '元亨，利涉大川', xiang: '山下有风，蛊；君子以振民育德' },
        '艮坎': { name: '山水蒙', symbol: '䷃', nature: '山下出泉，蒙，君子以果行育德', ci: '亨，匪我求童蒙', xiang: '山下出泉，蒙；君子以果行育德' },
        '艮坤': { name: '山地剥', symbol: '䷖', nature: '山附于地，剥，上以厚下安宅', ci: '不利有攸往', xiang: '山附于地，剥；上以厚下安宅' },
        '坤乾': { name: '地天泰', symbol: '䷊', nature: '天地交，泰，后以财成天地之道', ci: '小往大来，吉亨', xiang: '天地交，泰；后以财成天地之道' },
        '坤兑': { name: '地泽临', symbol: '䷒', nature: '泽上有地，临，君子以教思无穷', ci: '元亨，利贞', xiang: '泽上有地，临；君子以教思无穷' },
        '坤离': { name: '地火明夷', symbol: '䷣', nature: '明入地中，明夷，君子以莅众', ci: '利艰贞', xiang: '明入地中，明夷；君子以莅众' },
        '坤震': { name: '地雷复', symbol: '䷗', nature: '雷在地中，复，先王以至日闭关', ci: '亨，出入无疾', xiang: '雷在地中，复；先王以至日闭关' },
        '坤巽': { name: '地风升', symbol: '䷭', nature: '地中生木，升，君子以顺德，积小以高大', ci: '元亨，用见大人', xiang: '地中生木，升；君子以顺德，积小以高大' },
        '坤坎': { name: '地水师', symbol: '䷆', nature: '地中有水，师，君子以容民畜众', ci: '贞，大人吉', xiang: '地中有水，师；君子以容民畜众' },
        '坤艮': { name: '地山谦', symbol: '䷎', nature: '地中有山，谦，君子以裒多益寡', ci: '亨，君子有终', xiang: '地中有山，谦；君子以裒多益寡' }
    };

    // ============================================
    // 辅助函数（使用 Xingyu.Core）
    // ============================================

    function seededRandom(seed) {
        return function() {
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
                verdict: '✅ 非常有利 - 时机成熟，放手去做'
            };
        } else if (Core.isSheng(wuxing1, wuxing2)) {
            return {
                text: `${wuxing1}生${wuxing2}`,
                luck: '吉（有生机）',
                verdict: '👍 可以尝试 - 需要付出努力'
            };
        } else if (wuxing1 === wuxing2) {
            return {
                text: `${wuxing1}与${wuxing2}比和`,
                luck: '平（和合）',
                verdict: '⚖️ 保持现状 - 稳中有进'
            };
        } else if (Core.isKe(wuxing1, wuxing2)) {
            return {
                text: `${wuxing1}克${wuxing2}`,
                luck: '平（主宰）',
                verdict: '⚠️ 谨慎行事 - 把握分寸'
            };
        } else if (Core.isKe(wuxing2, wuxing1)) {
            return {
                text: `${wuxing2}克${wuxing1}`,
                luck: '凶（受克制）',
                verdict: '❌ 暂不建议 - 等待时机'
            };
        } else {
            return {
                text: `${wuxing1}与${wuxing2}`,
                luck: '平（一般）',
                verdict: '⚖️ 保持观望 - 多做准备'
            };
        }
    }

    function generateSimpleAdvice(relation, guaInfo) {
        const { verdict } = relation;

        if (verdict.includes('✅')) {
            return `现在的运势非常好！${guaInfo.nature} 这是个难得的好时机，想做什么就大胆去做吧，成功的机会很大！`;
        } else if (verdict.includes('👍')) {
            return `运势不错，有发展的机会。${guaInfo.nature} 只要你肯付出努力，就能得到好的结果。建议保持积极心态，勇敢尝试！`;
        } else if (verdict.includes('⚖️')) {
            return `目前运势平稳。${guaInfo.nature} 不要急于求成，保持当前的方向稳步前进，时间会给你答案。`;
        } else if (verdict.includes('⚠️')) {
            return `运势一般，需要谨慎。${guaInfo.nature} 建议多做准备，三思而后行，不要冲动做决定。把握好分寸很重要。`;
        } else if (verdict.includes('❌')) {
            return `当前运势不佳。${guaInfo.nature} 这不是行动的好时机，建议暂时按兵不动，多观察、多反思，等待更好的机会。`;
        } else {
            return `${guaInfo.nature} 保持平常心，顺势而为，好自为之。`;
        }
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
            verdict: relation.verdict,
            nature: simpleAdvice,
            seed: result.seed,
            method: result.method
        };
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

console.log('✅ Xingyu.Meihua 模块已加载');
