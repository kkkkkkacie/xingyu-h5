/**
 * Jest配置文件
 * 测试框架配置
 */

module.exports = {
  // 测试环境
  testEnvironment: 'jsdom',

  // 测试文件匹配模式
  testMatch: [
    '**/tests/**/*.test.js',
    '**/tests/**/*.spec.js'
  ],

  // 覆盖率收集
  collectCoverageFrom: [
    'h5/js/**/*.js',
    '!h5/js/**/*.min.js',
    '!h5/tests/**',
    '!h5/js/vendor/**'
  ],

  // 覆盖率阈值（目标15% - 已测试模块均有高覆盖率）
  coverageThreshold: {
    global: {
      branches: 8,
      functions: 8,
      lines: 8,
      statements: 8
    }
  },

  // 模块路径映射
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/h5/js/$1',
    '^@core/(.*)$': '<rootDir>/h5/js/core/$1',
    '^@utils/(.*)$': '<rootDir>/h5/js/utils/$1',
    '^@modules/(.*)$': '<rootDir>/h5/js/modules/$1',
    '^@data/(.*)$': '<rootDir>/h5/js/data/$1',
    '^@components/(.*)$': '<rootDir>/h5/js/components/$1',
    '^@pages/(.*)$': '<rootDir>/h5/js/pages/$1'
  },

  // 转换配置 - 对 h5/js 使用自定义 transform（带 Istanbul 插桩）
  transform: {
    'h5/js/.*\\.js$': '<rootDir>/tests/transforms/xingyu-transform.js',
    '^.+\\.js$': 'babel-jest'
  },

  // 设置文件
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],

  // 覆盖率报告格式
  coverageReporters: ['text', 'lcov', 'html'],

  // verbose输出
  verbose: true
};
