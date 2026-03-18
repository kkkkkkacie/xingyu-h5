/**
 * Babel配置文件
 * 将ES6+代码转换为ES5
 */

module.exports = {
  presets: [
    ['@babel/preset-env', {
      targets: {
        browsers: [
          '> 1%',
          'last 2 versions',
          'not dead',
          'not ie <= 11'
        ]
      },
      modules: false,
      useBuiltIns: 'usage',
      corejs: 3
    }]
  ],

  plugins: [
    // 可以在这里添加插件
  ]
};
