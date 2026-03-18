/**
 * ============================================
 * 塔罗小阿尔卡纳牌组数据库
 * ============================================
 *
 * 包含56张小阿尔卡纳牌：
 * - 权杖牌组（火元素）- 14张
 * - 圣杯牌组（水元素）- 14张
 * - 宝剑牌组（风元素）- 14张
 * - 星币牌组（土元素）- 14张
 *
 * @创建时间: 2026-03-17
 * @版本: 1.0.0
 * ============================================
 */

const TAROT_MINOR_ARCANA = {
    // ============================================
    // 权杖牌组 - 火元素
    // 代表：行动、激情、能量、创造力
    // ============================================
    wands: [
        {
            id: 100,
            name: '权杖王牌',
            suit: '权杖',
            number: 1,
            element: '火',
            keywords: ['新开始', '灵感', '行动力', '潜力'],
            meaning: '新的创意火花，充满激情的开始。现在是行动的最佳时机，你的创意将付诸实践。',
            meaningReversed: '延迟，缺乏行动力，或是开始过于仓促。',
            advice: '抓住这个灵感，立即行动！',
            areas: ['新项目', '创意', '创业'],
            score: 85
        },
        {
            id: 101,
            name: '权杖二',
            suit: '权杖',
            number: 2,
            element: '火',
            keywords: ['规划', '决策', '未来', '选择'],
            meaning: '你在规划未来，权衡不同的选择。现在需要耐心评估各种可能性。',
            meaningReversed: '对未来感到不确定，恐惧未知，缺乏清晰计划。',
            advice: '仔细评估你的选项，做出明智的选择。',
            areas: ['决策', '规划', '选择'],
            score: 70
        },
        {
            id: 102,
            name: '权杖三',
            suit: '权杖',
            number: 3,
            element: '火',
            keywords: ['扩张', '远见', '领导力', '合作'],
            meaning: '你的计划正在扩张，前景广阔。是时候展望未来，准备迎接更大的挑战。',
            meaningReversed: '缺乏远见，过度扩张，或阻碍你的进步。',
            advice: '保持远见，但也注意脚踏实地。',
            areas: ['扩展', '合作', '领导'],
            score: 80
        },
        {
            id: 103,
            name: '权杖四',
            suit: '权杖',
            number: 4,
            element: '火',
            keywords: ['庆祝', '和谐', '稳定', '成就'],
            meaning: '庆祝你的成就！这是稳定和和谐的时刻，享受成功的喜悦。',
            meaningReversed: '缺乏稳定，庆祝过早，或基础不牢固。',
            advice: '好好享受这个时刻，这是你应得的。',
            areas: ['庆祝', '成就', '稳定'],
            score: 85
        },
        {
            id: 104,
            name: '权杖五',
            suit: '权杖',
            number: 5,
            element: '火',
            keywords: ['冲突', '竞争', '分歧', '挑战'],
            meaning: '面临竞争和挑战，需要坚持自己的立场。不要放弃，但也要懂得适时妥协。',
            meaningReversed: '避免冲突，或是内耗严重，精力分散。',
            advice: '选择你的战场，不是每个战斗都值得。',
            areas: ['竞争', '冲突', '挑战'],
            score: 60
        },
        {
            id: 105,
            name: '权杖六',
            suit: '权杖',
            number: 6,
            element: '火',
            keywords: ['胜利', '成功', '自信', '认可'],
            meaning: '胜利在望！你的努力得到认可，继续保持前进的势头。',
            meaningReversed: '虚假的成功，缺乏自信，或是胜利需要付出更大代价。',
            advice: '相信自己，你即将到达终点。',
            areas: ['成功', '胜利', '认可'],
            score: 90
        },
        {
            id: 106,
            name: '权杖七',
            suit: '权杖',
            number: 7,
            element: '火',
            keywords: ['挑战', '坚持', '勇气', '防御'],
            meaning: '面对挑战，保持坚定。你正在为保卫自己的立场而战，坚持下去。',
            meaningReversed: '感到不知所措，放弃太快，或是不战而退。',
            advice: '坚持你的立场，但也要知道何时该撤退。',
            areas: ['挑战', '坚持', '防御'],
            score: 65
        },
        {
            id: 107,
            name: '权杖八',
            suit: '权杖',
            number: 8,
            element: '火',
            keywords: ['速度', '行动', '进展', '效率'],
            meaning: '快速进展！事情正在加速发展，抓住这波势头。',
            meaningReversed: '匆忙，缺乏方向，或是进展不如预期。',
            advice: '全速前进，但不要迷失方向。',
            areas: ['速度', '进展', '行动'],
            score: 82
        },
        {
            id: 108,
            name: '权杖九',
            suit: '权杖',
            number: 9,
            element: '火',
            keywords: ['坚持', '韧性', '纪律', '耐力'],
            meaning: '即使困难重重，你依然坚持不懈。成功就在眼前，不要放弃。',
            meaningReversed: '疲惫不堪，缺乏纪律，或是接近放弃。',
            advice: '再坚持一下，你比想象中更坚强。',
            areas: ['坚持', '韧性', '耐力'],
            score: 75
        },
        {
            id: 109,
            name: '权杖十',
            suit: '权杖',
            number: 10,
            element: '火',
            keywords: ['负担', '责任', '压力', '完成'],
            meaning: '你承担了太多，快到极限了。学会放下一些负担，或寻求帮助。',
            meaningReversed: '释放负担，学会委托，或是即将完成漫长旅程。',
            advice: '你不需要独自承担一切，寻求帮助吧。',
            areas: ['负担', '责任', '压力'],
            score: 55
        },
        {
            id: 110,
            name: '权杖侍从',
            suit: '权杖',
            number: 11,
            element: '火',
            keywords: ['热情', '探险', '新消息', '创意'],
            meaning: '新的机会或消息即将到来，保持热情和开放的心态。',
            meaningReversed: '拖延，缺乏热情，或是坏消息。',
            advice: '准备好迎接新的冒险！',
            areas: ['消息', '创意', '探险'],
            score: 70
        },
        {
            id: 111,
            name: '权杖骑士',
            suit: '权杖',
            number: 12,
            element: '火',
            keywords: ['行动', '冒险', '冲动', '热情'],
            meaning: '全速前进！你的热情和行动力将带你到达目的地。',
            meaningReversed: '冲动，鲁莽，或是缺乏方向感。',
            advice: '保持热情，但也要三思而后行。',
            areas: ['行动', '冒险', '冲劲'],
            score: 78
        },
        {
            id: 112,
            name: '权杖王后',
            suit: '权杖',
            number: 13,
            element: '火',
            keywords: ['热情', '自信', '领导力', '社交'],
            meaning: '你充满魅力和领导力，用热情感染他人，实现共同目标。',
            meaningReversed: '过于强势，固执，或是缺乏自信。',
            advice: '用你的热情和魅力去激励他人。',
            areas: ['领导', '社交', '魅力'],
            score: 88
        },
        {
            id: 113,
            name: '权杖国王',
            suit: '权杖',
            number: 14,
            element: '火',
            keywords: ['领导', '权威', '创造力', '行动'],
            meaning: '天生的领导者，你的愿景和行动力将带领团队走向成功。',
            meaningReversed: '专制，冲动，或是滥用权力。',
            advice: '发挥你的领导力，但也要倾听他人的意见。',
            areas: ['领导', '权威', '愿景'],
            score: 92
        }
    ],

    // ============================================
    // 圣杯牌组 - 水元素
    // 代表：情感、关系、直觉、爱
    // ============================================
    cups: [
        {
            id: 200,
            name: '圣杯王牌',
            suit: '圣杯',
            number: 1,
            element: '水',
            keywords: ['新情感', '爱', '直觉', '关系'],
            meaning: '新的情感或关系开始，充满爱和喜悦。打开心扉，迎接新的情感体验。',
            meaningReversed: '情感阻塞，拒绝爱，或是关系开始得不好。',
            advice: '敞开心扉，爱正在向你走来。',
            areas: ['新感情', '爱', '直觉'],
            score: 90
        },
        {
            id: 201,
            name: '圣杯二',
            suit: '圣杯',
            number: 2,
            element: '水',
            keywords: ['伙伴关系', '和谐', '连接', '爱情'],
            meaning: '美好的连接和合作关系，无论是爱情还是友谊，都充满和谐。',
            meaningReversed: '关系失衡，沟通不畅，或是单方面的付出。',
            advice: '珍惜这段美好的关系。',
            areas: ['爱情', '友谊', '合作'],
            score: 88
        },
        {
            id: 202,
            name: '圣杯三',
            suit: '圣杯',
            number: 3,
            element: '水',
            keywords: ['庆祝', '友谊', '社群', '喜悦'],
            meaning: '与朋友一起庆祝！这是社交和欢乐的时刻，享受人际关系带来的喜悦。',
            meaningReversed: '过度社交，孤独，或是社交场合的不快。',
            advice: '走出去，和朋友一起庆祝吧！',
            areas: ['社交', '友谊', '庆祝'],
            score: 85
        },
        {
            id: 203,
            name: '圣杯四',
            suit: '圣杯',
            number: 4,
            element: '水',
            keywords: ['冷漠', '不满', '退缩', '机会'],
            meaning: '感到不满和冷漠，但这只是暂时的。重新评估你的需求，机会就在眼前。',
            meaningReversed: '重新连接，打破冷漠，或是找到了新的方向。',
            advice: '不要让不满持续太久，机会在等你。',
            areas: ['不满', '机会', '反思'],
            score: 65
        },
        {
            id: 204,
            name: '圣杯五',
            suit: '圣杯',
            number: 5,
            element: '水',
            keywords: ['失落', '悲伤', '拒绝', '失望'],
            meaning: '感到失落和悲伤，这是疗愈过程的一部分。允许自己感受这些情绪。',
            meaningReversed: '走出悲伤，接受现实，或是开始疗愈。',
            advice: '允许自己悲伤，但不要沉溺其中。',
            areas: ['失落', '疗愈', '接受'],
            score: 50
        },
        {
            id: 205,
            name: '圣杯六',
            suit: '圣杯',
            number: 6,
            element: '水',
            keywords: ['回忆', '童年', '幸福', '过去'],
            meaning: '美好的回忆带来温暖，过去的幸福为现在提供支持。',
            meaningReversed: '困在过去，怀旧阻碍前进，或是童年阴影。',
            advice: '珍惜美好的回忆，但也要活在当下。',
            areas: ['回忆', '疗愈', '家庭'],
            score: 75
        },
        {
            id: 206,
            name: '圣杯七',
            suit: '圣杯',
            number: 7,
            element: '水',
            keywords: ['选择', '幻想', '机会', '迷惑'],
            meaning: '面对多种选择，不要被幻想迷惑。选择真实可行的路径。',
            meaningReversed: '做出选择，打破幻想，或是看到现实。',
            advice: '选择实际可行的那条路。',
            areas: ['选择', '幻想', '决策'],
            score: 70
        },
        {
            id: 207,
            name: '圣杯八',
            suit: '圣杯',
            number: 8,
            element: '水',
            keywords: ['离开', '前行', '放弃', '新开始'],
            meaning: '是时候离开不再让你成长的情况，迈向更好的未来。',
            meaningReversed: '不愿离开，困在原地，或是离开后感到迷茫。',
            advice: '勇敢离开，前方有更好的等待。',
            areas: ['离开', '前行', '新开始'],
            score: 72
        },
        {
            id: 208,
            name: '圣杯九',
            suit: '圣杯',
            number: 9,
            element: '水',
            keywords: ['满足', '愿望', '幸福', '感恩'],
            meaning: '满足和感恩的时刻！你的愿望正在实现，享受这份幸福。',
            meaningReversed: '过度满足，缺乏追求，或是愿望不切实际。',
            advice: '享受这份满足，但也要记得感恩。',
            areas: ['满足', '愿望', '幸福'],
            score: 92
        },
        {
            id: 209,
            name: '圣杯十',
            suit: '圣杯',
            number: 10,
            element: '水',
            keywords: ['圆满', '家庭', '情感满足', '幸福'],
            meaning: '情感上的圆满和幸福，家庭和谐，人际关系美好。',
            meaningReversed: '情感失衡，家庭矛盾，或是表面和谐。',
            advice: '珍惜这份幸福，分享给他人。',
            areas: ['圆满', '家庭', '幸福'],
            score: 95
        },
        {
            id: 210,
            name: '圣杯侍从',
            suit: '圣杯',
            number: 11,
            element: '水',
            keywords: ['情感消息', '直觉', '学习', '新感情'],
            meaning: '新的情感消息或学习机会，跟随你的直觉。',
            meaningReversed: '情感不成熟，坏消息，或是忽视直觉。',
            advice: '相信你的直觉，好消息即将到来。',
            areas: ['消息', '直觉', '学习'],
            score: 70
        },
        {
            id: 211,
            name: '圣杯骑士',
            suit: '圣杯',
            number: 12,
            element: '水',
            keywords: ['浪漫', '追求', '理想主义', '情感'],
            meaning: '充满浪漫和理想主义，追求你心中的真爱。',
            meaningReversed: '不切实际，情感不成熟，或是理想破灭。',
            advice: '保持浪漫，但也要面对现实。',
            areas: ['浪漫', '追求', '爱情'],
            score: 80
        },
        {
            id: 212,
            name: '圣杯王后',
            suit: '圣杯',
            number: 13,
            element: '水',
            keywords: ['情感成熟', '直觉', '同情', '爱'],
            meaning: '情感成熟，充满同情和爱，是情感上的导师和治愈者。',
            meaningReversed: '情感依赖，过度敏感，或是缺乏边界。',
            advice: '用你的爱去治愈他人。',
            areas: ['成熟', '爱', '治愈'],
            score: 90
        },
        {
            id: 213,
            name: '圣杯国王',
            suit: '圣杯',
            number: 14,
            element: '水',
            keywords: ['情感控制', '智慧', '平衡', '爱'],
            meaning: '情感上的智慧与平衡，用爱和理解去领导他人。',
            meaningReversed: '情感压抑，控制欲强，或是情感冷漠。',
            advice: '用你的情感智慧去帮助他人。',
            areas: ['智慧', '平衡', '领导'],
            score: 88
        }
    ],

    // ============================================
    // 宝剑牌组 - 风元素
    // 代表：思想、理智、冲突、真相
    // ============================================
    swords: [
        {
            id: 300,
            name: '宝剑王牌',
            suit: '宝剑',
            number: 1,
            element: '风',
            keywords: ['新想法', '清晰', '突破', '真相'],
            meaning: '思维突破，新的洞察力。用清晰的思维斩断困惑。',
            meaningReversed: '思维混乱，缺乏清晰度，或是错误的决定。',
            advice: '保持头脑清晰，真相即将揭晓。',
            areas: ['新想法', '清晰', '突破'],
            score: 80
        },
        {
            id: 301,
            name: '宝剑二',
            suit: '宝剑',
            number: 2,
            element: '风',
            keywords: ['犹豫', '选择', '拖延', '困境'],
            meaning: '陷入困境，难以做出选择。需要克服恐惧，相信直觉。',
            meaningReversed: '打破僵局，做出选择，或是看到新的路径。',
            advice: '拖延不会解决问题，做出选择吧。',
            areas: ['决策', '困境', '犹豫'],
            score: 55
        },
        {
            id: 302,
            name: '宝剑三',
            suit: '宝剑',
            number: 3,
            element: '风',
            keywords: ['心碎', '悲伤', '痛苦', '疗愈'],
            meaning: '经历痛苦和失落，但这也是成长和疗愈的机会。',
            meaningReversed: '走出痛苦，恢复中，或是继续受苦。',
            advice: '允许自己疗愈，时间会治愈一切。',
            areas: ['痛苦', '疗愈', '恢复'],
            score: 45
        },
        {
            id: 303,
            name: '宝剑四',
            suit: '宝剑',
            number: 4,
            element: '风',
            keywords: ['休息', '恢复', '退隐', '疗愈'],
            meaning: '需要休息和恢复。暂时退隐，给自己时间和空间疗愈。',
            meaningReversed: '回到现实，结束休息，或是过度退隐。',
            advice: '给自己时间休息，疗愈需要时间。',
            areas: ['休息', '恢复', '疗愈'],
            score: 70
        },
        {
            id: 304,
            name: '宝剑五',
            suit: '宝剑',
            number: 5,
            element: '风',
            keywords: ['冲突', '空虚', '背叛', '放弃'],
            meaning: '经历冲突和背叛，感觉一切皆空。但这也许是重新开始的机会。',
            meaningReversed: '走出冲突，恢复中，或是继续战斗。',
            advice: '不是所有的战斗都值得，有时放手更好。',
            areas: ['冲突', '背叛', '恢复'],
            score: 50
        },
        {
            id: 305,
            name: '宝剑六',
            suit: '宝剑',
            number: 6,
            element: '风',
            keywords: ['过渡', '离开', '移动', '旅行'],
            meaning: '离开困境，向更好的方向移动。这是一个过渡期。',
            meaningReversed: '困在原地，不愿离开，或是过渡不顺。',
            advice: '是时候向前看了，更好的在等待。',
            areas: ['过渡', '离开', '移动'],
            score: 68
        },
        {
            id: 306,
            name: '宝剑七',
            suit: '宝剑',
            number: 7,
            element: '风',
            keywords: ['欺骗', '策略', '逃离', '智取'],
            meaning: '需要智慧和策略。有时需要绕过障碍，而不是硬碰硬。',
            meaningReversed: '被抓到，计划失败，或是诚实面对。',
            advice: '用智慧而不是力量解决问题。',
            areas: ['策略', '智慧', '逃离'],
            score: 60
        },
        {
            id: 307,
            name: '宝剑八',
            suit: '宝剑',
            number: 8,
            element: '风',
            keywords: ['束缚', '限制', '无助', '受害者'],
            meaning: '感到被困和限制，但只有你自己能让自己自由。',
            meaningReversed: '打破束缚，重获自由，或是自我限制。',
            advice: '只有你能解放自己，行动起来。',
            areas: ['束缚', '自由', '突破'],
            score: 52
        },
        {
            id: 308,
            name: '宝剑九',
            suit: '宝剑',
            number: 9,
            element: '风',
            keywords: ['焦虑', '担忧', '噩梦', '恐惧'],
            meaning: '被焦虑和担忧困扰，但大多数恐惧都是想象出来的。',
            meaningReversed: '克服焦虑，恢复平静，或是继续担忧。',
            advice: '不要让恐惧控制你，现实没那么可怕。',
            areas: ['焦虑', '担忧', '恐惧'],
            score: 48
        },
        {
            id: 309,
            name: '宝剑十',
            suit: '宝剑',
            number: 10,
            element: '风',
            keywords: ['结局', '痛苦结束', '重生', '新开始'],
            meaning: '痛苦即将结束，黎明就在眼前。这是重生的时刻。',
            meaningReversed: '推迟结束，恢复缓慢，或是痛苦继续。',
            advice: '最坏的已经过去，准备好迎接新的开始。',
            areas: ['结局', '重生', '新开始'],
            score: 60
        },
        {
            id: 310,
            name: '宝剑侍从',
            suit: '宝剑',
            number: 11,
            element: '风',
            keywords: ['好奇心', '新想法', '监视', '消息'],
            meaning: '保持好奇心和警惕。新的消息或想法即将到来。',
            meaningReversed: '缺乏警惕，偷窥，或是坏消息。',
            advice: '保持警觉，信息就是力量。',
            areas: ['消息', '好奇', '监视'],
            score: 65
        },
        {
            id: 311,
            name: '宝剑骑士',
            suit: '宝剑',
            number: 12,
            element: '风',
            keywords: ['雄心', '行动', '追求', '速度'],
            meaning: '充满雄心和行动力，追求目标。但要注意平衡思考和行为。',
            meaningReversed: '鲁莽，缺乏方向，或是过度思考导致不行动。',
            advice: '保持目标清晰，但也要注意方式方法。',
            areas: ['雄心', '行动', '追求'],
            score: 72
        },
        {
            id: 312,
            name: '宝剑王后',
            suit: '宝剑',
            number: 13,
            element: '风',
            keywords: ['独立', '清晰', '边界', '真相'],
            meaning: '独立思考，追求真相。你有能力看清事物的本质。',
            meaningReversed: '冷漠，严厉，或是缺乏同情心。',
            advice: '用你的清晰思维去寻找真相。',
            areas: ['独立', '清晰', '真相'],
            score: 82
        },
        {
            id: 313,
            name: '宝剑国王',
            suit: '宝剑',
            number: 14,
            element: '风',
            keywords: ['理智', '权威', '伦理', '判断'],
            meaning: '用理智和伦理进行判断。你的思维清晰，决策明智。',
            meaningReversed: '操控，冷酷，或是缺乏道德。',
            advice: '用你的智慧去做出明智的决定。',
            areas: ['理智', '权威', '判断'],
            score: 85
        }
    ],

    // ============================================
    // 星币牌组 - 土元素
    // 代表：物质、财富、现实、工作
    // ============================================
    pentacles: [
        {
            id: 400,
            name: '星币王牌',
            suit: '星币',
            number: 1,
            element: '土',
            keywords: ['新机会', '财富', '物质', '现实'],
            meaning: '新的物质机会开始，无论是财务、工作还是现实层面都有新起点。',
            meaningReversed: '错失机会，财务问题，或是开始不佳。',
            advice: '抓住这个物质机会，实实在在的收获。',
            areas: ['新机会', '财富', '工作'],
            score: 82
        },
        {
            id: 401,
            name: '星币二',
            suit: '星币',
            number: 2,
            element: '土',
            keywords: ['平衡', '适应', '灵活', '资源管理'],
            meaning: '在多个选择或责任间保持平衡。灵活应对，管理好你的资源。',
            meaningReversed: '失衡，负担过重，或是缺乏灵活性。',
            advice: '找到平衡点，不要过度承担。',
            areas: ['平衡', '管理', '适应'],
            score: 70
        },
        {
            id: 402,
            name: '星币三',
            suit: '星币',
            number: 3,
            element: '土',
            keywords: ['团队合作', '技能', '学习', '成长'],
            meaning: '在团队中工作，学习新技能，共同实现目标。',
            meaningReversed: '缺乏合作，技能不足，或是团队问题。',
            advice: '团队合作能让你走得更远。',
            areas: ['团队', '学习', '成长'],
            score: 75
        },
        {
            id: 403,
            name: '星币四',
            suit: '星币',
            number: 4,
            element: '土',
            keywords: ['占有', '保守', '控制', '稳定'],
            meaning: '重视稳定和控制，不愿改变。但也可能过于固守。',
            meaningReversed: '放手，失去控制，或是变得开放。',
            advice: '稳定是好事，但不要过于固守。',
            areas: ['占有', '稳定', '控制'],
            score: 65
        },
        {
            id: 404,
            name: '星币五',
            suit: '星币',
            number: 5,
            element: '土',
            keywords: ['困难', '贫困', '失落', '苦难'],
            meaning: '经历物质困难，但这也许是重新评估价值观的机会。',
            meaningReversed: '恢复中，走出困境，或是继续困难。',
            advice: '这是暂时的，你会度过这个难关。',
            areas: ['困难', '贫困', '恢复'],
            score: 45
        },
        {
            id: 405,
            name: '星币六',
            suit: '星币',
            number: 6,
            element: '土',
            keywords: ['慷慨', '分享', '财富', '成功'],
            meaning: '财富和成功，学会慷慨分享，帮助他人。',
            meaningReversed: '贪婪，吝啬，或是财富流失。',
            advice: '分享你的财富，善有善报。',
            areas: ['慷慨', '分享', '成功'],
            score: 88
        },
        {
            id: 406,
            name: '星币七',
            suit: '星币',
            number: 7,
            element: '土',
            keywords: ['耐心', '等待', '评估', '成长'],
            meaning: '耐心等待结果，你的努力正在成长中。不要急于求成。',
            meaningReversed: '缺乏耐心，结果不如预期，或是评估错误。',
            advice: '好事多磨，继续努力。',
            areas: ['耐心', '等待', '成长'],
            score: 68
        },
        {
            id: 407,
            name: '星币八',
            suit: '星币',
            number: 8,
            element: '土',
            keywords: ['学徒', '技能', '细节', '专注'],
            meaning: '在学习和精进技能上投入努力，注重细节和质量。',
            meaningReversed: '缺乏技能，粗心，或是学习受阻。',
            advice: '精益求精，技能是最好的投资。',
            areas: ['学习', '技能', '精进'],
            score: 78
        },
        {
            id: 408,
            name: '星币九',
            suit: '星币',
            number: 9,
            element: '土',
            keywords: ['成就', '独立', '成功', '享受'],
            meaning: '享受你的成功和独立。你通过努力取得了成就，值得骄傲。',
            meaningReversed: '成功不完整，过度工作，或是缺乏享受。',
            advice: '享受你的成功，这是你应得的。',
            areas: ['成就', '成功', '享受'],
            score: 90
        },
        {
            id: 409,
            name: '星币十',
            suit: '星币',
            number: 10,
            element: '土',
            keywords: ['财富', '家族', '传承', '完整'],
            meaning: '物质上的圆满和富足，家族财富和传承，完整的生活。',
            meaningReversed: '财务问题，家族矛盾，或是虚假的财富。',
            advice: '珍惜你的财富，做好财务规划。',
            areas: ['财富', '家族', '圆满'],
            score: 95
        },
        {
            id: 410,
            name: '星币侍从',
            suit: '星币',
            number: 11,
            element: '土',
            keywords: ['学习', '务实', '新消息', '财务消息'],
            meaning: '务实学习，关注物质层面的成长。新的财务消息即将到来。',
            meaningReversed: '学习不力，财务坏消息，或是缺乏务实。',
            advice: '保持务实，稳步前进。',
            areas: ['学习', '务实', '消息'],
            score: 68
        },
        {
            id: 411,
            name: '星币骑士',
            suit: '星币',
            number: 12,
            element: '土',
            keywords: ['稳健', '可靠', '勤奋', '渐进'],
            meaning: '稳步前进，勤奋可靠。你的坚持将带来持久的成功。',
            meaningReversed: '固执，缺乏进展，或是过于谨慎。',
            advice: '保持稳健，但也要敢于抓住机会。',
            areas: ['稳健', '勤奋', '可靠'],
            score: 75
        },
        {
            id: 412,
            name: '星币王后',
            suit: '星币',
            number: 13,
            element: '土',
            keywords: ['富足', '慷慨', '滋养', '务实'],
            meaning: '物质富足，慷慨滋养他人。用你的资源帮助他人。',
            meaningReversed: '贪婪，过度消费，或是缺乏安全感。',
            advice: '享受富足，但也要慷慨分享。',
            areas: ['富足', '慷慨', '滋养'],
            score: 88
        },
        {
            id: 413,
            name: '星币国王',
            suit: '星币',
            number: 14,
            element: '土',
            keywords: ['财富', '成功', '稳定', '企业家'],
            meaning: '物质成功的典范。财富、稳定和事业的完美结合。',
            meaningReversed: '贪婪，控制欲强，或是财务问题。',
            advice: '用你的财富创造价值。',
            areas: ['财富', '成功', '稳定'],
            score: 92
        }
    ]
};

// 将所有小阿尔卡纳牌合并为一个数组
const MINOR_ARCANA_CARDS = [
    ...TAROT_MINOR_ARCANA.wands,
    ...TAROT_MINOR_ARCANA.cups,
    ...TAROT_MINOR_ARCANA.swords,
    ...TAROT_MINOR_ARCANA.pentacles
];

// ============================================
// 导出数据供外部使用
// ============================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        TAROT_MINOR_ARCANA,
        MINOR_ARCANA_CARDS
    };
}

// 浏览器环境：挂载到全局对象
if (typeof window !== 'undefined') {
    window.TAROT_MINOR_ARCANA = TAROT_MINOR_ARCANA;
    window.MINOR_ARCANA_CARDS = MINOR_ARCANA_CARDS;
}
