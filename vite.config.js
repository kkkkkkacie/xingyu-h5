/**
 * 星语H5 - Vite构建配置
 * @version v2.3.0
 * @description 现代化构建工具配置，支持ES模块转换、tree-shaking、压缩优化
 */

import { defineConfig } from 'vite';
import { resolve } from 'path';
import legacy from '@vitejs/plugin-legacy';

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
        // 12个工具页面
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
        terms: resolve(__dirname, 'h5/terms.html')
      },

      // 输出配置
      output: {
        // 保持IIFE兼容性
        format: 'iife',
        entryFileNames: 'js/[name]-[hash].js',
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(assetInfo.name)) {
            return 'images/[name]-[hash].[ext]';
          }
          if (/\.(woff2?|eot|ttf|otf)$/i.test(assetInfo.name)) {
            return 'fonts/[name]-[hash].[ext]';
          }
          if (ext === 'css') {
            return 'css/[name]-[hash].[ext]';
          }
          return '[ext]/[name]-[hash].[ext]';
        },
        // 手动分包
        manualChunks: {
          // 核心模块
          'core': [
            'h5/js/core/error-handler.js',
            'h5/js/core/resource-manager.js',
            'h5/js/core/core.js',
            'h5/js/core/state-manager.js',
            'h5/js/core/config.js',
            'h5/js/core/constants.js'
          ],
          // 工具模块
          'utils': [
            'h5/js/utils/common.js',
            'h5/js/utils/security.js',
            'h5/js/utils/performance.js',
            'h5/js/utils/dom-cache.js',
            'h5/js/utils/event-manager.js'
          ]
        }
      }
    },

    // 压缩配置
    minify: 'terser',
    terserOptions: {
      compress: {
        // 生产环境移除console.log
        drop_console: true,
        drop_debugger: true,
        // 保留纯函数
        pure_funcs: ['console.log', 'console.info', 'console.debug']
      },
      format: {
        // 移除注释
        comments: false
      }
    },

    // 不生成sourcemap（减少体积）
    sourcemap: false,

    // 代码分割阈值
    chunkSizeWarningLimit: 500,

    // CSS代码分割
    cssCodeSplit: true
  },

  // 插件
  plugins: [
    // 旧浏览器兼容
    legacy({
      targets: ['> 1%', 'last 2 versions', 'not dead', 'not ie <= 11'],
      additionalLegacyPolyfills: ['regenerator-runtime/runtime'],
      modernPolyfills: true
    })
  ],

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
