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

  // 覆盖率阈值（目标30%）
  coverageThreshold: {
    global: {
      branches: 30,
      functions: 30,
      lines: 30,
      statements: 30
    }
  },

  // 模块路径映射
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/h5/js/$1'
  },

  // 转换配置
  transform: {
    '^.+\\.js$': 'babel-jest'
  },

  // 设置文件
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],

  // 覆盖率报告格式
  coverageReporters: ['text', 'lcov', 'html'],

  // verbose输出
  verbose: true
};
