#!/usr/bin/env node
/**
 * 星语H5 - 浏览器回归测试（Chrome DevTools Protocol）
 *
 * 对全部页面做真实浏览器加载测试：
 *   1. JS 未捕获异常
 *   2. 资源加载失败（404/网络错误）
 *   3. 控制台 error
 *   4. onclick 处理函数存在性（防「按钮指向不存在的函数」回归）
 *   5. 交互冒烟：触发核心测算入口，断言结果渲染
 *
 * 用法：
 *   BASE_URL=http://127.0.0.1:18890 node scripts/browser-regression.mjs
 * 依赖：本机 Chrome（CHROME_PATH 可覆盖）；Node ≥ 22（原生 WebSocket）
 */

import { spawn } from 'child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:18890').replace(/\/$/, '');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(process.env.CDP_PORT || 19222);
const PROFILE = mkdtempSync(join(tmpdir(), 'xingyu-cdp-'));

// 交互冒烟配置：action 为空 = 仅做加载与处理器检查
// strict: 断言选择器有可见内容；lenient: 仅要求无异常（表单依赖型入口）
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const ALL_PAGES = [
  { path: '/index.html', action: null },
  { path: '/profile.html', action: null },
  { path: '/vip.html', action: null },
  { path: '/login.html', action: null },
  { path: '/reset-password.html', action: null },
  { path: '/about.html', action: null },
  { path: '/privacy.html', action: null },
  { path: '/terms.html', action: null },
  { path: '/offline.html', action: null },
  { path: '/fortune/index.html', action: null },
  {
    path: '/tools/calendar.html',
    action: { expr: "typeof setToday==='function' && setToday(), true", wait: 1500 },
    strict: { selector: '.result-section', label: '黄历结果' },
  },
  {
    path: '/tools/coin.html',
    action: { expr: "document.getElementById('flip-coin-btn').click(), true", wait: 2600 },
    strict: { selector: '.coin-result-section', label: '抛硬币结果' },
  },
  {
    path: '/tools/draw.html',
    action: { expr: "typeof drawLottery==='function' && drawLottery(), true", wait: 2600 },
    strict: { selector: '.verdict-banner, .result-section', label: '抽签结果' },
  },
  {
    path: '/tools/meihua.html',
    action: { expr: "typeof startDivination==='function' && startDivination(), true", wait: 2200 },
    strict: { selector: '#luck-banner, .result-section', label: '梅花判定' },
  },
  {
    path: '/tools/prayer.html',
    action: { expr: "document.getElementById('start-prayer-btn').click(), true", wait: 3200 },
    strict: { selector: '.result-icon, .result-section', label: '祈福结果' },
  },
  {
    path: '/tools/stardice.html',
    action: { expr: "document.getElementById('roll-stardice-btn').click(), true", wait: 2200 },
    strict: { selector: '.stardice-result', label: '星骰结果' },
  },
  {
    path: '/tools/tarot.html',
    action: { expr: "typeof startReading==='function' && startReading(), true", wait: 4200 },
    strict: { selector: '#result-container .tarot-card, #result-container .verdict-banner', label: '塔罗结果' },
  },
  {
    path: '/tools/bazi.html',
    action: { expr: "typeof calculateBazi==='function' && calculateBazi(), true", wait: 1800 },
    lenient: true,
  },
  {
    path: '/tools/astro-chart.html',
    action: { expr: "typeof generateNatalChartUI==='function' && generateNatalChartUI(), true", wait: 1800 },
    lenient: true,
  },
  {
    path: '/tools/ziwei.html',
    action: { expr: "document.querySelector('form') && document.querySelector('form').requestSubmit(), true", wait: 2600 },
    lenient: true,
  },
];
const PAGES = ONLY.length ? ALL_PAGES.filter((p) => ONLY.some((o) => p.path.includes(o))) : ALL_PAGES;

// ---------------- CDP 最小封装 ----------------
const chrome = spawn(
  CHROME,
  [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--hide-scrollbars',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForDevTools() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) return;
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome DevTools 端口未就绪');
}

let ws;
let msgId = 0;
const pending = new Map();
const eventHandlers = [];

function send(method, params = {}) {
  const id = ++msgId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject, method });
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error('CDP 超时: ' + method));
      }
    }, 15000);
  });
}

function onEvent(handler) {
  eventHandlers.push(handler);
}

async function connect() {
  await waitForDevTools();
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
  const page = list.find((t) => t.type === 'page');
  if (!page) throw new Error('未找到页面 target');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => {
    ws.addEventListener('open', r);
    ws.addEventListener('error', j);
  });
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, method } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(`${method}: ${msg.error.message}`));
      else resolve(msg.result);
      return;
    }
    for (const h of eventHandlers) h(msg);
  });
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Page.enable');
}

async function navigate(url) {
  const loaded = new Promise((r) => {
    const h = (msg) => {
      if (msg.method === 'Page.loadEventFired') {
        eventHandlers.splice(eventHandlers.indexOf(h), 1);
        r();
      }
    };
    eventHandlers.push(h);
  });
  await send('Page.navigate', { url });
  await loaded;
}

async function evaluate(expression) {
  const res = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (res.exceptionDetails) {
    return { __exception: res.exceptionDetails.exception?.description || 'evaluate 异常' };
  }
  return res.result?.value;
}

// ---------------- 测试执行 ----------------
const failures = [];
const warnings = [];
let passCount = 0;

async function testPage(cfg) {
  const name = cfg.path;
  const errors = [];
  const badResources = [];

  const onRuntime = (msg) => {
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      const frames = (d.stackTrace?.callFrames || [])
        .slice(0, 3)
        .map((f) => `${f.functionName || '?'}@${(f.url || '').split('/').pop()}:${f.lineNumber + 1}`)
        .join(' <- ');
      errors.push(((d.exception?.description || d.text || 'exception').split('\n')[0].slice(0, 140)) + (frames ? '  [' + frames + ']' : ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      const t = (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      errors.push('console.error: ' + t.slice(0, 160));
    }
  };
  const onLog = (msg) => {
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      const e = msg.params.entry;
      if (e.source === 'network') badResources.push(`${e.url} (${e.text})`);
      else errors.push('log: ' + e.text.slice(0, 140));
    }
  };
  const onNetwork = (msg) => {
    if (msg.method === 'Network.responseReceived') {
      const { status, url } = msg.params.response;
      if (status >= 400 && !url.includes('favicon')) badResources.push(`${status} ${url}`);
    }
  };
  eventHandlers.push(onRuntime, onLog, onNetwork);

  await navigate(BASE + cfg.path);
  await sleep(900);

  // 1) onclick 处理函数存在性
  const missingHandlers = (await evaluate(`(() => {
    const missing = [];
    document.querySelectorAll('[onclick]').forEach(el => {
      const expr = el.getAttribute('onclick') || '';
      const m = expr.match(/^\\s*([A-Za-z_$][\\w$.]*)\\s*\\(/);
      if (!m) return;
      let v;
      try { v = m[1].split('.').reduce((o, k) => (o == null ? o : o[k]), window); } catch (e) { v = undefined; }
      if (typeof v !== 'function') missing.push(expr.trim().slice(0, 60));
    });
    return missing;
  })()`)) || [];

  // 2) 交互冒烟
  let smokeOk = true;
  let smokeNote = '';
  if (cfg.action) {
    const r = await evaluate(cfg.action.expr);
    if (r && r.__exception) {
      smokeOk = false;
      smokeNote = '入口异常: ' + r.__exception.slice(0, 120);
    } else {
      await sleep(cfg.action.wait || 1500);
      if (cfg.strict) {
        const check = await evaluate(`(() => {
          const el = document.querySelector('${cfg.strict.selector}');
          if (!el) return { ok: false, why: '选择器未命中: ${cfg.strict.selector}' };
          const visible = !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
          const rich = (el.innerHTML || '').length > 40;
          return { ok: visible && rich, why: visible ? '内容过少' : '不可见' };
        })()`);
        if (!check || !check.ok) {
          smokeOk = false;
          smokeNote = `${cfg.strict.label}未渲染（${(check && check.why) || '未知'}）`;
        }
      }
    }
  }

  eventHandlers.splice(
    eventHandlers.indexOf(onRuntime),
    eventHandlers.indexOf(onRuntime) + 3
  );

  // 汇总
  const pageErrors = [];
  for (const e of errors) {
    // 已知豁免：第三方/历史遗留的控制台噪音
    if (e.includes('Failed to load resource') && e.includes('favicon')) continue;
    if (e.includes('Manifest: Line')) continue;
    if (e.includes('Deprecated API')) continue;
    pageErrors.push(e);
  }
  const pageBad = badResources.filter(
    (u) => !u.includes('favicon') && !u.includes('/api/') && !u.includes('fonts.gstatic')
  );

  const problems = [];
  if (pageErrors.length) problems.push(...pageErrors.map((e) => 'JS错误: ' + e));
  if (pageBad.length) problems.push(...pageBad.map((e) => '资源失败: ' + e));
  if (missingHandlers.length)
    problems.push(...missingHandlers.map((h) => 'onclick 指向不存在: ' + h));
  if (cfg.strict && !smokeOk) problems.push('交互冒烟: ' + smokeNote);
  else if (cfg.lenient && smokeNote) warnings.push(`${name} → ${smokeNote}`);

  if (problems.length) {
    console.log(`✗ ${name}`);
    for (const p of problems) console.log(`    - ${p}`);
    failures.push({ name, problems });
  } else {
    passCount++;
    console.log(`✓ ${name}${smokeNote ? '（宽松通过: ' + smokeNote + '）' : ''}`);
  }
}

// ---------------- 主流程 ----------------
try {
  console.log(`浏览器回归测试 → ${BASE}`);
  await connect();
  for (const cfg of PAGES) {
    try {
      await testPage(cfg);
    } catch (e) {
      console.log(`✗ ${cfg.path}`);
      console.log('    - 测试执行异常: ' + e.message.slice(0, 160));
      failures.push({ name: cfg.path, problems: [e.message] });
    }
  }
  console.log('\n================ 汇总 ================');
  console.log(`通过页面: ${passCount}/${PAGES.length}`);
  if (warnings.length) {
    console.log('宽松警告:');
    warnings.forEach((w) => console.log('  - ' + w));
  }
  if (failures.length) {
    console.log(`失败页面: ${failures.length}`);
    process.exitCode = 1;
  } else {
    console.log('全部通过 ✓');
  }
} finally {
  try {
    ws && ws.close();
  } catch {}
  chrome.kill();
  await sleep(300);
  try {
    rmSync(PROFILE, { recursive: true, force: true });
  } catch {}
}
