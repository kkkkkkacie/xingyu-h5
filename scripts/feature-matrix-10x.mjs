#!/usr/bin/env node
/**
 * 星语H5 - 功能矩阵 ×10 验证
 *
 * 在真实浏览器（CDP）中对每个功能连续执行 10 次随机/遍历用例，
 * 断言输出不变量（结构完整、值域合法、无异常）。
 *
 * 用法：BASE_URL=... node scripts/feature-matrix-10x.mjs
 * 输出：每功能 10/10 通过率矩阵；任一用例失败 → 退出码 1
 */

import { spawn } from 'child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const { Solar } = require(join(ROOT, 'node_modules', 'lunar-javascript'));

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:18890').replace(/\/$/, '');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(process.env.CDP_PORT || 19223);
const PROFILE = mkdtempSync(join(tmpdir(), 'xingyu-mx-'));
const RUNS = Number(process.env.FEATURE_RUNS || 10);
const PRAYER_ROUNDS = Math.ceil(RUNS / 5);

// 可复现伪随机
let seedState = Number(process.env.FEATURE_SEED || 20270101);
function rnd() {
    seedState = (seedState * 1103515245 + 12345) % 2147483648;
    return seedState / 2147483648;
}
function randInt(min, max) {
    return min + Math.floor(rnd() * (max - min + 1));
}

// Node 侧用 lunar-javascript 计算期望值
function expected(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const lunar = Solar.fromYmd(y, m, d).getLunar();
    return {
        year: lunar.getYearInGanZhi(),
        day: lunar.getDayInGanZhi(),
        animal: lunar.getYearShengXiao(),
    };
}
const DATES = Array.from({ length: RUNS }, (_, i) => {
    const y = 1950 + ((i * 7 + 3) % 76);
    const m = 3 + ((i * 5 + 2) % 10); // 3-12月：避开春节边界（本实现为公历年口径，文档已注明）
    const d = 1 + ((i * 11 + 1) % 28);
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
});
const YEARS = Array.from({ length: RUNS }, (_, i) => 1950 + ((i * 13 + 5) % 76));
const EXPECT_GANZHI = DATES.map(expected);
const EXPECT_ZODIAC = YEARS.map((y) => expected(`${y}-06-15`).animal);

// ---------------- CDP 最小封装 ----------------
const chrome = spawn(
    CHROME,
    ['--headless', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
     `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, 'about:blank'],
    { stdio: 'ignore' }
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, msgId = 0;
const pending = new Map();
const events = [];

function send(method, params = {}) {
    const id = ++msgId;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject, method });
        setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('CDP 超时')); } }, 120000);
    });
}

async function connect() {
    for (let i = 0; i < 40; i++) {
        try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) break; } catch {}
        await sleep(250);
    }
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
    const page = list.find((t) => t.type === 'page');
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j); });
    ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && pending.has(msg.id)) {
            const { resolve, reject, method } = pending.get(msg.id);
            pending.delete(msg.id);
            msg.error ? reject(new Error(method + ': ' + msg.error.message)) : resolve(msg.result);
            return;
        }
        for (const h of events) h(msg);
    });
    await send('Runtime.enable');
    await send('Page.enable');
}

async function navigate(url) {
    const loaded = new Promise((r) => {
        const h = (msg) => {
            if (msg.method === 'Page.loadEventFired') { events.splice(events.indexOf(h), 1); r(); }
        };
        events.push(h);
    });
    await send('Page.navigate', { url });
    await loaded;
}

async function evaluate(expression) {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
        const d = res.exceptionDetails;
        return { __exception: (d.exception?.description || d.text || '异常').split('\n')[0].slice(0, 140) };
    }
    return res.result?.value;
}

// ---------------- 功能用例 ----------------
// 每个用例：在指定页面 evaluate 一段异步代码，循环 RUNS 次并返回逐次结果
const CHECKS = [
    {
        name: '干支计算（对照 lunar-javascript，年柱+日柱）',
        page: '/index.html',
        expr: `(() => {
            const dates = ${JSON.stringify(DATES)};
            const expect = ${JSON.stringify(EXPECT_GANZHI)};
            return dates.map((d, i) => {
                const [y, m, dd] = d.split('-').map(Number);
                const gz = getGanZhi(new Date(y, m - 1, dd));
                return { ok: gz.year.ganzhi === expect[i].year && gz.day.ganzhi === expect[i].day,
                         detail: d + ' 期望 ' + expect[i].year + '/' + expect[i].day + ' 实得 ' + gz.year.ganzhi + '/' + gz.day.ganzhi };
            });
        })()`,
    },
    {
        name: '生肖计算（对照 lunar-javascript）',
        page: '/index.html',
        expr: `(() => {
            const years = ${JSON.stringify(YEARS)};
            const expect = ${JSON.stringify(EXPECT_ZODIAC)};
            return years.map((y, i) => {
                const got = getChineseZodiac(y);
                return { ok: got.includes(expect[i]), detail: y + ' 期望含「' + expect[i] + '」实得「' + got + '」' };
            });
        })()`,
    },
    {
        name: '每日运势计算（结构/值域）',
        page: '/index.html',
        expr: `(async () => {
            const out = [];
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                const y = 1980 + i;
                const f = calcDailyFortune(new Date(y, i % 12, 1 + i), new Date());
                const ok = f && f.overallScore >= 0 && f.overallScore <= 100 &&
                    f.categories && Object.keys(f.categories).length >= 4 &&
                    f.lucky && f.lucky.color && f.lucky.number != null && f.lucky.direction;
                out.push({ ok: !!ok, detail: y + '年生 score=' + (f && f.overallScore) });
                await new Promise(r => setTimeout(r, 30));
            }
            return out;
        })()`,
    },
    {
        name: '梅花易数 · 时间/数字起卦（tone 语义 + 卦名）',
        page: '/tools/meihua.html',
        expr: `(async () => {
            const out = [];
            const tones = ['good', 'fair', 'flat', 'caution', 'bad'];
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                let result;
                if (i % 2 === 0) result = Xingyu.Meihua.timeDivination();
                else result = Xingyu.Meihua.numberDivination(i + 1, i + 3, i + 5);
                const r = Xingyu.Meihua.interpretResult(result);
                const rel = r && r.wuxingRelation ? String(r.wuxingRelation) : '';
                const relOk = rel.includes('克') || rel.includes('生') || rel.includes('比和');
                const ok = r && tones.includes(r.tone) && r.verdict && r.verdict.length > 4 && relOk;
                out.push({ ok: !!ok, detail: 'case' + i + ' tone=' + (r && r.tone) + ' verdict=' + (r && r.verdict && r.verdict.slice(0, 14)) });
            }
            return out;
        })()`,
    },
    {
        name: '星骰投掷（1728 组合域 + 渲染多样性）',
        page: '/tools/stardice.html',
        expr: `(async () => {
            const out = [];
            const combos = new Set();
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                const r = rollStardice();
                combos.add(r.planet + r.sign + r.house);
                const ok = typeof r.planet === 'string' && r.planet.length > 0 &&
                    typeof r.sign === 'string' && r.sign.length > 0 &&
                    r.house >= 1 && r.house <= 12;
                out.push({ ok, detail: r.planet + ' · ' + r.sign + ' · 第' + r.house + '宫' });
                await new Promise(res => setTimeout(res, 60));
            }
            return out;
        })()`,
    },
    {
        name: '抛硬币（渲染 ×N + 正反两面都出现）',
        page: '/tools/coin.html',
        expr: `(async () => {
            const out = [];
            const faces = new Set();
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                document.getElementById('flip-coin-btn').click();
                await new Promise(r => setTimeout(r, 2600));
                const sec = document.querySelector('.coin-result-section');
                const visible = sec && sec.style.display !== 'none';
                const heads = document.getElementById('summary-heads-count');
                const tails = document.getElementById('summary-tails-count');
                if (heads) faces.add('H' + heads.textContent);
                if (tails) faces.add('T' + tails.textContent);
                out.push({ ok: !!visible, detail: 'run' + (i + 1) + ' H=' + (heads && heads.textContent) + ' T=' + (tails && tails.textContent) });
            }
            out.push({ ok: faces.size >= 2, detail: '两面分布: ' + [...faces].join(',') });
            return out;
        })()`,
    },
    {
        name: '抽签（签级域 + 渲染 ×N）',
        page: '/tools/draw.html',
        expr: `(async () => {
            const out = [];
            const generals = ['大吉大利', '吉兆有望', '平平而已', '多有阻碍', '大凶不宜'];
            const seen = new Set();
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                drawLottery();
                await new Promise(r => setTimeout(r, 2600));
                const c = document.getElementById('result-container');
                const text = c ? c.innerText : '';
                const hit = generals.find(g => text.includes(g));
                seen.add(hit || '无');
                out.push({ ok: !!hit && visible(c), detail: 'run' + (i + 1) + ' 签级=' + (hit || '未命中') });
            }
            function visible(el) { return !!(el && (el.offsetWidth || el.offsetHeight)); }
            return out;
        })()`,
    },
    {
        name: '祈福 · 5 类型 × N 轮（全类型遍历）',
        page: '/tools/prayer.html',
        expr: `(async () => {
            const out = [];
            const types = ['yuelao', 'caishen', 'health', 'xueye', 'guanyin'];
            for (let round = 1; round <= ${PRAYER_ROUNDS}; round++) {
                for (const t of types) {
                    const btn = document.querySelector('.prayer-type-btn[data-type="' + t + '"]');
                    btn.click();
                    await new Promise(r => setTimeout(r, 80));
                    document.getElementById('start-prayer-btn').click();
                    await new Promise(r => setTimeout(r, 3400));
                    const icon = document.getElementById('result-icon');
                    const section = document.querySelector('.prayer-result-section');
                    const ok = section && section.style.display !== 'none' && icon && icon.innerHTML.includes('svg');
                    out.push({ ok: !!ok, detail: round + '-' + t + ' 渲染=' + !!ok });
                    document.getElementById('change-type-btn').click();
                    await new Promise(r => setTimeout(r, 100));
                }
            }
            return out;
        })()`,
    },
    {
        name: '塔罗 · 洗牌抽牌 ×N（牌数/评级域/无重复牌）',
        page: '/tools/tarot.html',
        expr: `(async () => {
            const out = [];
            const verdicts = ['强烈推荐', '可以尝试', '谨慎行事', '暂不建议'];
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                document.getElementById('question').value = '测试问题第' + (i + 1) + '次';
                startReading();
                await new Promise(r => setTimeout(r, 4200));
                const cards = document.querySelectorAll('#result-container .tarot-card');
                const text = document.getElementById('result-container').innerText;
                const verdict = verdicts.find(v => text.includes(v));
                const names = [...document.querySelectorAll('#result-container .card-name')].map(e => e.innerText.split('\\n')[0]);
                const dup = names.length !== new Set(names).size;
                out.push({ ok: cards.length >= 1 && !!verdict && !dup,
                    detail: 'run' + (i + 1) + ' 牌数=' + cards.length + ' 评级=' + (verdict || '无') + (dup ? ' 有重复牌!' : '') });
                if (typeof resetTool === 'function') resetTool();
                await new Promise(r => setTimeout(r, 200));
            }
            return out;
        })()`,
    },
    {
        name: '黄历 · 日期 ×N（宜忌/评分/干支）',
        page: '/tools/calendar.html',
        expr: `(async () => {
            const out = [];
            const dates = ${JSON.stringify(DATES.slice(0, RUNS).map(d => { const [y, m, dd] = d.split('-'); return y + '-' + m.padStart(2, '0') + '-' + dd.padStart(2, '0'); }))};
            for (const d of dates) {
                document.getElementById('query-date').value = d;
                doQueryCalendar();
                await new Promise(r => setTimeout(r, 700));
                const level = document.getElementById('fortune-level');
                const score = document.getElementById('fortune-score');
                const yi = document.querySelectorAll('.yiji-item').length;
                const section = document.querySelector('.result-section');
                const ok = level && ['大吉', '吉', '中平', '凶', '大凶'].includes(level.textContent.trim()) &&
                    score && /评分: \\d+分/.test(score.textContent) && section && visible(section);
                out.push({ ok: !!ok, detail: d + ' 等级=' + (level && level.textContent) + ' 宜忌项=' + yi });
            }
            function visible(el) { return !!(el && (el.offsetWidth || el.offsetHeight)); }
            return out;
        })()`,
    },
    {
        name: '桃花运势 ×N（等级域 + 渲染）',
        page: '/tools/peach.html',
        expr: `(async () => {
            const out = [];
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                document.querySelector('.gender-btn[data-gender="女"]').click();
                document.getElementById('birth-date').value = (1985 + i) + '-0' + ((i % 9) + 1) + '-1' + (i % 9);
                document.getElementById('check-fortune-btn').click();
                await new Promise(r => setTimeout(r, 1500));
                const name = document.getElementById('result-level-name');
                const ok = name && /桃花/.test(name.textContent);
                out.push({ ok: !!ok, detail: 'run' + (i + 1) + ' 等级=' + (name && name.textContent) });
                if (document.getElementById('retry-btn')) document.getElementById('retry-btn').click();
                await new Promise(r => setTimeout(r, 150));
            }
            return out;
        })()`,
    },
    {
        name: '紫微斗数 · 排盘 ×N（宫位解读渲染）',
        page: '/tools/ziwei.html',
        expr: `(async () => {
            const out = [];
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                document.getElementById('gender').value = i % 2 ? '男' : '女';
                document.getElementById('birth-date').value = (1975 + i) + '-0' + ((i % 9) + 1) + '-1' + ((i + 3) % 9);
                document.getElementById('birth-hour').value = String(i % 12);
                document.querySelector('form').requestSubmit();
                await new Promise(r => setTimeout(r, 1600));
                const cards = document.querySelectorAll('.interpretation-card');
                const chart = document.querySelector('.chart-result');
                out.push({ ok: cards.length >= 1 || !!(chart && chart.innerHTML.length > 40),
                    detail: 'run' + (i + 1) + ' 解读卡=' + cards.length });
            }
            return out;
        })()`,
    },
    {
        name: '八字 ×N（五行/命格渲染）',
        page: '/tools/bazi.html',
        expr: `(async () => {
            const out = [];
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                document.getElementById('gender').value = i % 2 ? '男' : '女';
                document.getElementById('birth-date').value = (1988 + i) + '-0' + ((i % 9) + 1) + '-0' + ((i % 9) + 1);
                document.getElementById('birth-hour').value = String((i + 2) % 12);
                calculateBazi();
                await new Promise(r => setTimeout(r, 1200));
                const section = document.getElementById('result-container');
                const ok = section && visible(section) && (section.innerText.includes('五行') || section.innerText.includes('命格'));
                out.push({ ok: !!ok, detail: 'run' + (i + 1) + ' 渲染=' + !!ok });
            }
            function visible(el) { return !!(el && (el.offsetWidth || el.offsetHeight)); }
            return out;
        })()`,
    },
    {
        name: '星盘 ×N（行星渲染）',
        page: '/tools/astro-chart.html',
        expr: `(async () => {
            const out = [];
            for (let i = 0; i ${'<'} ${RUNS}; i++) {
                const gd = document.getElementById('gender'); if (gd) gd.value = i % 2 ? '男' : '女';
                const bd = document.getElementById('birth-date'); if (bd) bd.value = (1990 + i) + '-06-1' + (i % 9);
                const bt = document.getElementById('birth-time'); if (bt) bt.value = '1' + (i % 10) + ':30';
                const bc = document.getElementById('birth-city'); if (bc) bc.value = '北京';
                generateNatalChartUI();
                await new Promise(r => setTimeout(r, 1800));
                const planets = document.querySelectorAll('.natal-planet').length;
                const body = document.body.innerText;
                const ok = planets >= 1 || body.includes('本命');
                out.push({ ok, detail: 'run' + (i + 1) + ' 行星数=' + planets });
            }
            return out;
        })()`,
    },
    {
        name: '历史记录 · 180 天 TTL 过期（随机年龄 ×N）',
        page: '/index.html',
        expr: `(async () => {
            const out = [];
            const KEY = 'xingyu:fortuneHistory';
            for (let round = 0; round < ${RUNS}; round++) {
                const now = Date.now();
                const ages = Array.from({ length: 5 }, (_, k) => (round * 37 + k * 89 + 5) % 420);
                const mk = (daysAgo, i) => ({ id: 't' + i, type: 'bazi', typeName: '八字', typeIcon: 'bazi',
                    data: {}, summary: '记录' + i, timestamp: new Date(now - daysAgo * 86400000).toISOString(), date: '' });
                localStorage.setItem(KEY, JSON.stringify(ages.map((a, i) => mk(a, i + 1))));
                const expectKept = ages.filter(a => a < 180);
                const list = window.Xingyu && window.Xingyu.History ? Xingyu.History.getHistory() : [];
                const after = JSON.parse(localStorage.getItem(KEY)).length;
                const ok = list.length === expectKept.length && after === expectKept.length &&
                    list.every(r => expectKept.includes(ages[Number(r.id.slice(1)) - 1]));
                out.push({ ok, detail: 'round' + (round + 1) + ' 年龄=' + ages.join(',') + ' 应留' + expectKept.length + ' 实留' + after });
                localStorage.removeItem(KEY);
            }
            return out;
        })()`,
    },
];

// ---------------- 执行 ----------------
async function runFeature(f) {
    await navigate(BASE + f.page);
    await sleep(800);
    const results = await evaluate(f.expr);
    if (results && results.__exception) {
        return { name: f.name, pass: 0, total: RUNS, cases: [{ ok: false, detail: '执行异常: ' + results.__exception }] };
    }
    const cases = Array.isArray(results) ? results : [{ ok: false, detail: '无返回' }];
    const pass = cases.filter((c) => c.ok).length;
    return { name: f.name, pass, total: cases.length, cases };
}

// ---------------- 主流程 ----------------
async function main() {
    console.log(`功能矩阵 ×${RUNS}（seed=${seedState}） → ${BASE}`);
    await connect();
    const matrix = [];
    for (const f of CHECKS) {
        let result;
        try {
            result = await runFeature(f);
        } catch (e) {
            result = { name: f.name, pass: 0, total: RUNS, cases: [{ ok: false, detail: '执行异常: ' + e.message.slice(0, 120) }] };
        }
        matrix.push(result);
        const mark = result.pass === result.total ? '✓' : '✗';
        console.log(`${mark} ${result.name}  ${result.pass}/${result.total}`);
        for (const c of result.cases) {
            if (!c.ok) console.log(`    ✗ ${c.detail}`);
        }
    }
    console.log('\n================ 功能矩阵汇总 ================');
    let allPass = true;
    for (const m of matrix) {
        const ok = m.pass === m.total;
        if (!ok) allPass = false;
        console.log(`${ok ? '✓' : '✗'} ${m.name}: ${m.pass}/${m.total}`);
    }
    const totalCases = matrix.reduce((a, m) => a + m.total, 0);
    const totalPass = matrix.reduce((a, m) => a + m.pass, 0);
    console.log(`\n合计用例: ${totalPass}/${totalCases} 通过`);
    if (!allPass) process.exitCode = 1;
}

try {
    await main();
} finally {
    try { ws && ws.close(); } catch {}
    chrome.kill();
    await sleep(300);
    try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
