/**
 * 星语H5 - Vite构建配置
 * @version v2.3.0
 * @description 现代化构建工具配置，支持ES模块转换、tree-shaking、压缩优化
 */

import { defineConfig } from 'vite';
import { resolve } from 'path';
import { cpSync, existsSync, mkdirSync } from 'fs';

/**
 * 复制 h5/assets/vendor 到 dist/assets/vendor
 * 页面以相对路径引用本地第三方库（assets/vendor/…），
 * 该路径在 dev（http.server / vite dev）与静态回退构建下均有效；
 * vite 构建时非模块 script 不会被处理，需手动同步以保证产物一致
 */
function copyVendorPlugin() {
  return {
    name: 'copy-vendor',
    apply: 'build',
    closeBundle() {
      const src = resolve(__dirname, 'h5/assets/vendor');
      const dest = resolve(__dirname, 'dist/assets/vendor');
      if (existsSync(src)) {
        mkdirSync(dest, { recursive: true });
        cpSync(src, dest, { recursive: true });
      }
    }
  };
}

export default defineConfig({
  // 根目录设置为h5
  root: 'h5',

  // 静态资源目录
  publicDir: 'assets',

  // 路径别名
  resolve: {
    alias: {
      '@': resolve(__dirname, 'h5/js'),
      '@core': resolve(__dirname, 'h5/js/core'),
      '@utils': resolve(__dirname, 'h5/js/utils'),
      '@modules': resolve(__dirname, 'h5/js/modules'),
      '@data': resolve(__dirname, 'h5/js/data'),
      '@components': resolve(__dirname, 'h5/js/components')
    }
  },

  // 构建配置
  build: {
    // 输出目录
    outDir: '../dist',
    emptyOutDir: true,

    // Rollup配置
    rollupOptions: {
      // 多页面入口
      input: {
        main: resolve(__dirname, 'h5/index.html'),
        // 工具页面
        bazi: resolve(__dirname, 'h5/tools/bazi.html'),
        tarot: resolve(__dirname, 'h5/tools/tarot.html'),
        meihua: resolve(__dirname, 'h5/tools/meihua.html'),
        stardice: resolve(__dirname, 'h5/tools/stardice.html'),
        'astro-chart': resolve(__dirname, 'h5/tools/astro-chart.html'),
        ziwei: resolve(__dirname, 'h5/tools/ziwei.html'),
        peach: resolve(__dirname, 'h5/tools/peach.html'),
        prayer: resolve(__dirname, 'h5/tools/prayer.html'),
        draw: resolve(__dirname, 'h5/tools/draw.html'),
        calendar: resolve(__dirname, 'h5/tools/calendar.html'),
        coin: resolve(__dirname, 'h5/tools/coin.html'),
        // 其他页面
        fortune: resolve(__dirname, 'h5/fortune/index.html'),
        about: resolve(__dirname, 'h5/about.html'),
        privacy: resolve(__dirname, 'h5/privacy.html'),
        terms: resolve(__dirname, 'h5/terms.html'),
        // 用户与付费核心页面
        profile: resolve(__dirname, 'h5/profile.html'),
        login: resolve(__dirname, 'h5/login.html'),
        vip: resolve(__dirname, 'h5/vip.html'),
        'reset-password': resolve(__dirname, 'h5/reset-password.html'),
        offline: resolve(__dirname, 'h5/offline.html')
      },

      // 输出配置
      output: {
        entryFileNames: 'js/[name]-[hash].js',
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const name = assetInfo.names?.[0] || assetInfo.name || 'asset';
          if (/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(name)) {
            return 'images/[name]-[hash].[ext]';
          }
          if (/\.(woff2?|eot|ttf|otf)$/i.test(name)) {
            return 'fonts/[name]-[hash].[ext]';
          }
          if (name.endsWith('.css')) {
            return 'css/[name]-[hash].[ext]';
          }
          return 'assets/[name]-[hash].[ext]';
        }
      }
    },

    // 压缩配置
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug']
      },
      format: {
        comments: false
      }
    },

    // 不生成sourcemap
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    cssCodeSplit: true
  },

  // 插件 - 构建时同步 vendor 静态库
  plugins: [copyVendorPlugin()],

  // 开发服务器
  server: {
    port: 5173,
    host: '0.0.0.0',
    open: false,
    // API代理
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api/v1')
      }
    },
    // CORS
    cors: true
  },

  // 预览服务器
  preview: {
    port: 8888,
    host: '0.0.0.0'
  },

  // CSS配置
  css: {
    devSourcemap: true,
    // CSS压缩
    minify: 'lightningcss'
  },

  // 优化配置
  optimizeDeps: {
    include: []
  }
});
