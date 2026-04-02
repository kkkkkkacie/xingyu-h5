#!/usr/bin/env node

/**
 * 星语H5 - 构建脚本
 * 基于 Vite 构建或纯静态文件压缩
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const H5_DIR = path.join(ROOT, 'h5');
const DIST_DIR = path.join(ROOT, 'dist');

// 颜色输出
const log = {
  info: (msg) => console.log(`\x1b[32m[INFO]\x1b[0m ${msg}`),
  warn: (msg) => console.log(`\x1b[33m[WARN]\x1b[0m ${msg}`),
  error: (msg) => console.log(`\x1b[31m[ERROR]\x1b[0m ${msg}`),
};

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// 收集所有 JS 文件（含子目录）
function collectFiles(dir, ext) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath, ext));
    } else if (entry.name.endsWith(ext) && !entry.name.endsWith('.min.js') && !entry.name.endsWith('.min.css')) {
      results.push(fullPath);
    }
  }
  return results;
}

function buildWithTerser() {
  log.info('使用 terser + clean-css 进行纯静态构建...');

  // 检查依赖
  try {
    require.resolve('terser');
  } catch {
    log.info('安装构建依赖...');
    execSync('npm install --save-dev terser clean-css-cli', { cwd: ROOT, stdio: 'inherit' });
  }

  const CleanCSS = require('clean-css');
  const cleanCss = new CleanCSS({ level: 2 });

  // 清理 dist
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true });
  }

  // 复制 h5 目录结构
  log.info('复制源文件...');
  copyDirSync(H5_DIR, DIST_DIR, {
    skip: ['tests/', 'docs/', 'scripts/', 'tests/'],
  });

  let totalOriginal = 0;
  let totalCompressed = 0;

  // 压缩 JS
  log.info('压缩 JS 文件...');
  const jsFiles = collectFiles(path.join(DIST_DIR, 'js'), '.js');
  const Terser = require('terser');

  for (const file of jsFiles) {
    try {
      const code = fs.readFileSync(file, 'utf8');
      const originalSize = Buffer.byteLength(code);
      const result = Terser.minify(code, {
        compress: { drop_console: true },
        mangle: true,
        ecma: 2015,
      });

      if (result.error) {
        log.warn(`跳过: ${path.relative(DIST_DIR, file)} (${result.error.message})`);
        continue;
      }

      fs.writeFileSync(file, result.code);
      const compressedSize = Buffer.byteLength(result.code);
      totalOriginal += originalSize;
      totalCompressed += compressedSize;

      const reduction = Math.round((1 - compressedSize / originalSize) * 100);
      log.info(`  ${path.relative(DIST_DIR, file)}: ${formatBytes(originalSize)} -> ${formatBytes(compressedSize)} (-${reduction}%)`);
    } catch (e) {
      log.warn(`跳过: ${path.relative(DIST_DIR, file)} (${e.message})`);
    }
  }

  // 压缩 CSS
  log.info('压缩 CSS 文件...');
  const cssFiles = collectFiles(path.join(DIST_DIR, 'css'), '.css');

  for (const file of cssFiles) {
    try {
      const input = fs.readFileSync(file, 'utf8');
      const originalSize = Buffer.byteLength(input);
      const output = cleanCss.minify(input);

      if (output.errors.length > 0) {
        log.warn(`跳过: ${path.relative(DIST_DIR, file)}`);
        continue;
      }

      fs.writeFileSync(file, output.styles);
      const compressedSize = Buffer.byteLength(output.styles);
      totalOriginal += originalSize;
      totalCompressed += compressedSize;

      const reduction = Math.round((1 - compressedSize / originalSize) * 100);
      log.info(`  ${path.relative(DIST_DIR, file)}: ${formatBytes(originalSize)} -> ${formatBytes(compressedSize)} (-${reduction}%)`);
    } catch (e) {
      log.warn(`跳过: ${path.relative(DIST_DIR, file)} (${e.message})`);
    }
  }

  // 清理 tests 目录
  const distTests = path.join(DIST_DIR, 'tests');
  if (fs.existsSync(distTests)) {
    fs.rmSync(distTests, { recursive: true });
  }

  const totalReduction = totalOriginal > 0 ? Math.round((1 - totalCompressed / totalOriginal) * 100) : 0;
  log.info(`构建完成! 总压缩: ${totalReduction}%, 节省: ${formatBytes(totalOriginal - totalCompressed)}`);
  log.info(`输出目录: ${DIST_DIR}`);
}

function copyDirSync(src, dest, options = {}) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (options.skip?.some(s => srcPath.includes(s))) continue;

    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath, options);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 主入口
log.info('星语H5 - 开始构建...');

// 优先尝试 Vite 构建
const viteConfig = path.join(ROOT, 'vite.config.js');
if (fs.existsSync(viteConfig)) {
  try {
    log.info('检测到 vite.config.js，尝试 Vite 构建...');
    execSync('npx vite build', { cwd: ROOT, stdio: 'inherit' });
    log.info('Vite 构建完成!');
  } catch (e) {
    log.warn('Vite 构建失败，回退到静态压缩模式...');
    buildWithTerser();
  }
} else {
  buildWithTerser();
}
