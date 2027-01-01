/**
 * 星语H5 - 原创图标系统「星语印谱」
 *
 * 篆刻印章风工具图标（48 网格，双线印框 + 月白卦象/星宿纹）+
 * 细线 UI 图标（24 网格，1.7px 圆头线）。
 *
 * 用法：
 *   静态占位：<span class="seal-icon" data-seal-icon="bazi"></span>
 *   JS 模板： Xingyu.Icons.seal('bazi')  /  Xingyu.Icons.line('back')
 *
 * 上色由 CSS 控制（.seal-frame / .seal-glyph / .line-icon），见 common.css 图标章节。
 */
(function () {
    'use strict';

    // ============================================
    // 印谱：12 枚工具印章纹样（48 网格，笔画区域约 12~36）
    // ============================================
    var SEALS = {
        // 生辰八字 · 四柱：四根立柱，中柱最高
        bazi: '<path d="M15 15v18M21 13v22M27 13v22M33 15v18"/>',

        // 塔罗 · 三牌扇形牌阵，中牌缀金星
        tarot:
            '<g opacity="0.45"><rect x="13" y="16" width="8" height="16" rx="1.5" transform="rotate(-14 17 24)"/></g>' +
            '<g opacity="0.45"><rect x="27" y="16" width="8" height="16" rx="1.5" transform="rotate(14 31 24)"/></g>' +
            '<rect x="19.5" y="15" width="9" height="18" rx="1.5"/>' +
            '<path d="M24 21.5l2 3-2 3-2-3z" fill="var(--accent-gold)" stroke="none"/>',

        // 梅花易数 · 一枝两花：金蕊点瓣 + 圆苞
        meihua:
            '<path d="M34.5 35c-7.5-1.5-12.5-6-14.5-13.5"/>' +
            '<circle cx="16.5" cy="13.6" r="1.5" fill="var(--seal-glyph-color)" stroke="none"/>' +
            '<circle cx="19" cy="15.4" r="1.5" fill="var(--seal-glyph-color)" stroke="none"/>' +
            '<circle cx="18.1" cy="18.4" r="1.5" fill="var(--seal-glyph-color)" stroke="none"/>' +
            '<circle cx="14.9" cy="18.4" r="1.5" fill="var(--seal-glyph-color)" stroke="none"/>' +
            '<circle cx="14" cy="15.4" r="1.5" fill="var(--seal-glyph-color)" stroke="none"/>' +
            '<circle cx="16.5" cy="16" r="1" fill="var(--accent-gold)" stroke="none"/>' +
            '<circle cx="26" cy="21.5" r="2.2"/>',

        // 综合运势 · 运势折线上扬，金星缀顶
        fortune: '<path d="M12 34l7-8 5 4 10-12"/>' + '<path d="M34 10.5v6M31 13.5h6" stroke="var(--accent-gold)"/>',

        // 桃花 · 五瓣桃花，金蕊
        peach:
            '<circle cx="24" cy="18" r="3.2"/>' +
            '<circle cx="29.8" cy="22.1" r="3.2"/>' +
            '<circle cx="27.6" cy="28.9" r="3.2"/>' +
            '<circle cx="20.4" cy="28.9" r="3.2"/>' +
            '<circle cx="18.2" cy="22.1" r="3.2"/>' +
            '<circle cx="24" cy="24" r="1.6" fill="var(--accent-gold)" stroke="none"/>',

        // 星骰 · 骰面双星点 + 中缝十字星
        stardice:
            '<rect x="14" y="14" width="20" height="20" rx="4.5"/>' +
            '<circle cx="19.5" cy="19.5" r="1.9"/>' +
            '<circle cx="28.5" cy="28.5" r="1.9"/>' +
            '<path d="M24 20.5v7M20.5 24h7" stroke="var(--accent-gold)"/>',

        // 星盘 · 六分星盘轮
        astro:
            '<circle cx="24" cy="24" r="11"/>' +
            '<path d="M13 24h22M17.5 16.5l13 15M30.5 16.5l-13 15"/>' +
            '<circle cx="24" cy="24" r="2" fill="var(--accent-gold)" stroke="none"/>',

        // 紫微斗数 · 十二宫轮 + 中央北极星
        ziwei:
            '<circle cx="24" cy="24" r="11"/>' +
            '<path d="M24 10.5v4M24 33.5v4M10.5 24h4M33.5 24h4"/>' +
            '<path d="M24 19l1.8 3.2L29 24l-3.2 1.8L24 29l-1.8-3.2L19 24l3.2-1.8z" fill="var(--accent-gold)" stroke="none"/>',

        // 抽签 · 签筒三签
        draw: '<path d="M16.5 26h15l-2 12h-11z"/>' + '<path d="M20 26l-2.5-13M24 26V11M28 26l2.5-12"/>',

        // 黄历 · 历页双耳，日辰与事记
        calendar:
            '<rect x="13" y="15" width="22" height="20" rx="3"/>' +
            '<path d="M18 12.5v5M30 12.5v5"/>' +
            '<circle cx="19.5" cy="22.5" r="2.2"/>' +
            '<path d="M25.5 21.5h6M17.5 29h13"/>',

        // 金钱卦 · 铜钱方孔
        coin: '<circle cx="24" cy="24" r="11.5"/>' + '<rect x="19.5" y="19.5" width="9" height="9"/>',

        // 祈福 · 香炉三炷香
        prayer:
            '<path d="M13 27h22"/>' +
            '<path d="M14.5 27c0 5.5 4.2 9.5 9.5 9.5s9.5-4 9.5-9.5"/>' +
            '<path d="M20 37.5h8"/>' +
            '<path d="M19 24.5V15M24 24.5V11M29 24.5V16"/>'
    };

    // ============================================
    // 线谱：UI 细线图标（24 网格）
    // ============================================
    var LINE = {
        back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
        'arrow-right': '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
        home: '<path d="M4 11l8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/>',
        user: '<circle cx="12" cy="8" r="3.4"/>' + '<path d="M5.5 19.5c1.3-3.4 3.6-5 6.5-5s5.2 1.6 6.5 5"/>',
        history: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2.5"/>',
        settings:
            '<circle cx="12" cy="12" r="3"/>' +
            '<path d="M12 4.5v2.5M12 17v2.5M4.5 12H7M17 12h2.5M6.7 6.7l1.8 1.8M15.5 15.5l1.8 1.8M17.3 6.7l-1.8 1.8M8.5 15.5l-1.8 1.8"/>',
        share:
            '<circle cx="6" cy="12" r="2.2"/><circle cx="17" cy="6" r="2.2"/><circle cx="17" cy="18" r="2.2"/>' +
            '<path d="M8.2 10.9l6.6-3.8M8.2 13.1l6.6 3.8"/>',
        star: '<path d="M12 4l2.2 4.8 5.3.6-3.9 3.6 1 5.2-4.6-2.6-4.6 2.6 1-5.2L4.5 9.4l5.3-.6z"/>',
        moon: '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5 6 6 0 0 0 19 14.5z"/>',
        calendar:
            '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/><path d="M8 14.5h5"/>',
        inbox: '<path d="M4 13.5h4.5l1.5 2.5h4l1.5-2.5H20"/><path d="M6 5.5h12l2 8v5H4v-5z"/>',
        edit: '<path d="M14.5 5.5l4 4L8 20H4v-4z"/><path d="M12.5 7.5l4 4"/>',
        bell:
            '<path d="M18 15.5H6c1-1.2 1.6-2.8 1.6-4.7V9a4.4 4.4 0 0 1 8.8 0v1.8c0 1.9.6 3.5 1.6 4.7z"/>' +
            '<path d="M10 18.5a2 2 0 0 0 4 0"/>',
        book:
            '<path d="M12 6.5c-1.5-1.2-3.5-1.8-6-1.8-0.8 0-1.5.1-2 .2V18c.5-.1 1.2-.2 2-.2 2.5 0 4.5.6 6 1.8 1.5-1.2 3.5-1.8 6-1.8.8 0 1.5.1 2 .2V4.9c-.5-.1-1.2-.2-2-.2-2.5 0-4.5.6-6 1.8z"/>' +
            '<path d="M12 6.5V19.6"/>',
        logout: '<path d="M14 8V5.5H5.5v13H14V16"/>' + '<path d="M10 12h9.5M16.5 8.5L20 12l-3.5 3.5"/>',
        check: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.2l2.6 2.6L16 9"/>',
        alert: '<path d="M12 4l9.2 16H2.8z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor" stroke="none"/>',
        scales: '<path d="M12 4.5v15M6.5 19.5h11M5 7.5h14"/><path d="M5 7.5l-2.8 6a3 3 0 0 0 5.6 0zM19 7.5l-2.8 6a3 3 0 0 0 5.6 0z"/>',
        refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>',
        copy: '<rect x="8.5" y="8.5" width="11" height="12" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
        compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2.2 4.8-4.8 2.2 2.2-4.8z"/>',
        trash: '<path d="M5 7h14M9.5 7V5h5v2M7 7l1 13h8l1-13M10.5 10.5v6M13.5 10.5v6"/>',
        key: '<circle cx="8" cy="15.5" r="3.5"/><path d="M10.8 13.2L19 5M15.5 8.5l2.5 2.5M13 11l2 2"/>',
        target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.7" fill="currentColor" stroke="none"/>',
        pin: '<path d="M12 21c4.5-4.5 7-7.8 7-11a7 7 0 1 0-14 0c0 3.2 2.5 6.5 7 11z"/><circle cx="12" cy="10" r="2.4"/>',
        briefcase:
            '<rect x="4" y="8" width="16" height="11" rx="2.5"/><path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8M4 13h16"/>',
        coin: '<circle cx="12" cy="12" r="8.5"/><rect x="10" y="10" width="4" height="4"/>',
        heart: '<path d="M12 19.5S5 15 5 9.8A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.2c0 5.2-7 9.7-7 9.7z"/>',
        aid: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
        hash: '<path d="M9.5 4.5l-1.8 15M16.3 4.5l-1.8 15M5 9h15M4 15h15"/>',
        image: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17l5-4.5 4 3.5 2.5-2 3.5 3"/>',
        close: '<path d="M6 6l12 12M18 6L6 18"/>',
        info:
            '<circle cx="12" cy="12" r="8.5"/>' +
            '<path d="M12 11v5"/>' +
            '<circle cx="12" cy="8" r="0.6" fill="currentColor" stroke="none"/>'
    };

    var LABELS = {
        bazi: '生辰八字',
        tarot: '塔罗测算',
        meihua: '梅花易数',
        fortune: '综合运势',
        peach: '桃花运势',
        stardice: '星骰测算',
        astro: '星盘分析',
        ziwei: '紫微斗数',
        draw: '每日抽签',
        calendar: '黄历查询',
        coin: '金钱卦',
        prayer: '祈福许愿'
    };

    function sealSvg(name, cls) {
        var glyph = SEALS[name];
        if (!glyph) return '';
        return (
            '<svg class="seal-svg' +
            (cls ? ' ' + cls : '') +
            '" viewBox="0 0 48 48" role="img" aria-label="' +
            (LABELS[name] || name) +
            '" aria-hidden="true">' +
            '<rect class="seal-frame" x="3.5" y="3.5" width="41" height="41" rx="8"/>' +
            '<rect class="seal-frame-inner" x="8.5" y="8.5" width="31" height="31" rx="4.5"/>' +
            '<g class="seal-glyph">' +
            glyph +
            '</g>' +
            '</svg>'
        );
    }

    function lineSvg(name, cls) {
        var glyph = LINE[name];
        if (!glyph) return '';
        return (
            '<svg class="line-svg' +
            (cls ? ' ' + cls : '') +
            '" viewBox="0 0 24 24" aria-hidden="true">' +
            '<g class="line-glyph">' +
            glyph +
            '</g>' +
            '</svg>'
        );
    }

    function hydrate(root) {
        var scope = root || document;
        var seals = scope.querySelectorAll('[data-seal-icon]');
        for (var i = 0; i < seals.length; i++) {
            var el = seals[i];
            if (el.__sealed) continue;
            el.__sealed = true;
            el.innerHTML = sealSvg(el.getAttribute('data-seal-icon'));
        }
        var lines = scope.querySelectorAll('[data-line-icon]');
        for (var j = 0; j < lines.length; j++) {
            var el2 = lines[j];
            if (el2.__lined) continue;
            el2.__lined = true;
            el2.innerHTML = lineSvg(el2.getAttribute('data-line-icon'));
        }
    }

    var Icons = {
        seal: sealSvg,
        line: lineSvg,
        hydrate: hydrate,
        SEAL_NAMES: Object.keys(SEALS),
        LINE_NAMES: Object.keys(LINE)
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = Icons;
        return;
    }

    window.Xingyu = window.Xingyu || {};
    window.Xingyu.Icons = Icons;

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function () {
                hydrate();
            });
        } else {
            hydrate();
        }
    }
})();
