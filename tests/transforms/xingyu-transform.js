/**
 * Jest 自定义 transform - 将 IIFE 全局模块转换为 CommonJS
 * 让 Istanbul 可以正确插桩并收集覆盖率
 *
 * 功能：
 * 1. 桥接 Xingyu 全局对象
 * 2. 自动将顶层声明（const/var/function）桥接到 global，模拟浏览器全局变量
 */
const babel = require('@babel/core');

module.exports = {
    process(src, filename) {
        if (filename.includes('h5/js/') && !filename.includes('node_modules')) {
            // 在文件前面注入：确保 Xingyu 指向 global.Xingyu
            const prefix = 'var Xingyu = (typeof global !== "undefined" && global.Xingyu) || (typeof window !== "undefined" && window.Xingyu) || {};\n';

            // 解析 AST 获取顶层声明名称
            let topLevelNames = [];
            try {
                const ast = babel.parseSync(src, { filename, sourceType: 'script' });
                for (const node of ast.program.body) {
                    if (node.type === 'VariableDeclaration') {
                        for (const decl of node.declarations) {
                            if (decl.id.type === 'Identifier') {
                                topLevelNames.push(decl.id.name);
                            }
                        }
                    } else if (node.type === 'FunctionDeclaration' && node.id) {
                        topLevelNames.push(node.id.name);
                    }
                }
            } catch (e) {
                // 解析失败时跳过自动桥接
            }

            // 在文件末尾注入：同步回 global
            const bridges = topLevelNames
                .filter(name => name !== 'Xingyu')
                .map(name => `if(typeof ${name}!=='undefined')global.${name}=${name};`)
                .join('');

            const suffix = `\nif(typeof global!=='undefined'){if(typeof Xingyu!=='undefined')global.Xingyu=Xingyu;${bridges}}\n`;

            src = prefix + src + suffix;
        }

        // 使用 babel 转换
        const result = babel.transformSync(src, {
            filename,
            presets: [
                ['@babel/preset-env', { targets: { node: 'current' } }]
            ],
            plugins: process.env.NODE_ENV === 'test' ? ['babel-plugin-istanbul'] : [],
            sourceMaps: 'inline'
        });

        return { code: result.code, map: result.map };
    }
};
