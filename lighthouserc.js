/**
 * Lighthouse CI 配置
 * @description 用于自动化性能测试
 */

module.exports = {
  ci: {
    // 收集配置
    collect: {
      // 测试URL
      url: [
        'http://localhost:8888/',
        'http://localhost:8888/tools/tarot.html',
        'http://localhost:8888/tools/bazi.html',
        'http://localhost:8888/tools/meihua.html'
      ],
      // 运行次数
      numberOfRuns: 3,
      // 设置
      settings: {
        preset: 'desktop',
        throttling: {
          rttMs: 40,
          throughputKbps: 10240,
          cpuSlowdownMultiplier: 1
        }
      }
    },

    // 断言配置
    assert: {
      // 断言级别: off, error, warn
      assertions: {
        // 性能分数
        'categories:performance': ['warn', { minScore: 0.85 }],
        // 可访问性分数
        'categories:accessibility': ['error', { minScore: 0.9 }],
        // 最佳实践分数
        'categories:best-practices': ['warn', { minScore: 0.85 }],
        // SEO分数
        'categories:seo': ['warn', { minScore: 0.9 }],
        // PWA分数
        'categories:pwa': ['warn', { minScore: 0.7 }],

        // 核心指标
        'first-contentful-paint': ['warn', { maxNumericValue: 2000 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['warn', { maxNumericValue: 300 }],

        // 资源大小
        'resource-summary:script:size': ['warn', { maxNumericValue: 512000 }],
        'resource-summary:stylesheet:size': ['warn', { maxNumericValue: 102400 }],
        'resource-summary:image:size': ['warn', { maxNumericValue: 1048576 }],

        // 可访问性
        'color-contrast': 'error',
        'document-title': 'error',
        'html-has-lang': 'error',
        'meta viewport': 'error',

        // 最佳实践
        'uses-optimized-images': 'warn',
        'uses-text-compression': 'warn',
        'uses-responsive-images': 'warn'
      }
    },

    // 上传配置
    upload: {
      target: 'temporary-public-storage'
    }
  }
};
