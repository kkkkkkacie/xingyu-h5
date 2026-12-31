#!/usr/bin/env node

/**
 * 星语H5 - vendor 库同步脚本
 *
 * 浏览器通过 <script src="assets/vendor/…"> 加载第三方库（非打包引用），
 * 本脚本从 node_modules 同步副本到 h5/assets/vendor/，并写入版本头，
 * 保证 vendor 副本与 package.json 声明的版本一致，不发生静默漂移。
 *
 * 用法: npm run sync:vendor
 */

const fs = require('fs');
const path = require('path');
const Terser = require('terser');

const ROOT = path.resolve(__dirname, '..');
const VENDOR_DIR = path.join(ROOT, 'h5', 'assets', 'vendor');

function versionOf(pkg) {
  return require(path.join(ROOT, 'node_modules', pkg, 'package.json')).version;
}

// [源文件, 目标文件, 是否压缩, 库名]
const TASKS = [
  ['lunar-javascript/lunar.js', 'lunar.min.js', true, 'lunar-javascript'],
  ['iztro/dist/iztro.min.js', 'iztro.min.js', false, 'iztro'],
  ['dompurify/dist/purify.min.js', 'dompurify.min.js', false, 'dompurify'],
  ['html2canvas/dist/html2canvas.min.js', 'html2canvas.min.js', false, 'html2canvas'],
];

async function main() {
  fs.mkdirSync(VENDOR_DIR, { recursive: true });

  for (const [src, dest, minify, pkg] of TASKS) {
    const srcPath = path.join(ROOT, 'node_modules', src);
    const destPath = path.join(VENDOR_DIR, dest);
    if (!fs.existsSync(srcPath)) {
      console.error(`[ERROR] 源文件不存在: ${src}（先 npm install）`);
      process.exitCode = 1;
      continue;
    }

    let code = fs.readFileSync(srcPath, 'utf8');
    const version = versionOf(pkg);
    const header = `/*! ${pkg}@${version} | 同步自 node_modules，勿手改；更新请运行 npm run sync:vendor */\n`;

    if (minify) {
      const originalSize = Buffer.byteLength(code);
      const result = await Terser.minify(code, {
        compress: { drop_console: false },
        mangle: true,
        ecma: 2015,
      });
      if (result.error) {
        console.warn(`[WARN] ${dest} 压缩失败，使用原文件: ${result.error.message}`);
      } else {
        code = result.code;
        const kb = (b) => (b / 1024).toFixed(1) + 'KB';
        console.log(`[INFO] ${dest}: ${kb(originalSize)} -> ${kb(Buffer.byteLength(code))}`);
      }
    }

    fs.writeFileSync(destPath, header + code);
    console.log(`[INFO] 已同步 ${pkg}@${version} -> assets/vendor/${dest}`);
  }
}

main();
