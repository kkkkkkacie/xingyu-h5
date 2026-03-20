/**
 * Babel配置文件
 * 用于Jest测试和Vite构建
 */

module.exports = {
    presets: [
        [
            '@babel/preset-env',
            {
                targets: {
                    node: 'current'
                },
                modules: 'commonjs',
                useBuiltIns: 'usage',
                corejs: 3
            }
        ]
    ],
    plugins: [],
    env: {
        test: {
            presets: [
                [
                    '@babel/preset-env',
                    {
                        targets: {
                            node: 'current'
                        },
                        modules: 'commonjs'
                    }
                ]
            ]
        }
    },
    // 忽略node_modules
    ignore: [
        /node_modules/,
        /dist/,
        /coverage/
    ]
};
