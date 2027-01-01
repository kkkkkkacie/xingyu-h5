/**
 * 星语App - 分享功能集成脚本
 * 为各个测算页面添加分享功能
 * 使用方法：在HTML中引入此脚本，配置页面类型和结果获取函数
 */

(function (window) {
    'use strict';

    // ========== 页面配置 ==========

    /**
     * 为页面注册分享功能
     * @param {string} pageType - 页面类型（bazi/tarot/meihua/stardice/ziwei/astro-chart）
     * @param {Function} getResultFn - 获取测算结果的函数
     * @param {Object} options - 配置选项
     */
    function setupShareButton(pageType, getResultFn, options = {}) {
        // 等待DOM加载完成
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => initShare(pageType, getResultFn, options));
        } else {
            initShare(pageType, getResultFn, options);
        }
    }

    /**
     * 初始化分享功能
     */
    function initShare(pageType, getResultFn, options) {
        // 保存结果获取函数
        window._shareGetResult = getResultFn;
        window._sharePageType = pageType;
        window._shareOptions = options;

        // 监听结果渲染完成
        observeResultContainer(options);
    }

    /**
     * 监听结果容器变化，自动添加分享按钮
     */
    function observeResultContainer(options) {
        const resultSelector = options.resultSelector || '#result-container, .result-container, [class*="result"]';

        // 使用MutationObserver监听DOM变化
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                if (mutation.type === 'childList' || mutation.type === 'characterData') {
                    checkAndAddShareButton();
                }
            });
        });

        // 开始观察
        const targetNode = document.body;
        observer.observe(targetNode, {
            childList: true,
            subtree: true
        });

        // 立即检查一次
        setTimeout(checkAndAddShareButton, 1000);
    }

    /**
     * 检查并添加分享按钮
     */
    function checkAndAddShareButton() {
        // 查找结果显示区域
        const resultContainer = document.querySelector('#result-container, .result-container, [class*="-result"]');
        if (!resultContainer || resultContainer.style.display === 'none') {
            return;
        }

        // 检查是否已有分享按钮
        if (resultContainer.querySelector('.share-button-container')) {
            return;
        }

        // 查找操作按钮区域
        let actionsContainer = resultContainer.querySelector('.result-actions, [class*="actions"]');

        if (!actionsContainer) {
            // 创建操作按钮区域
            actionsContainer = document.createElement('div');
            actionsContainer.className = 'result-actions';
            actionsContainer.style.cssText = `
                margin-top: 20px;
                display: flex;
                gap: 10px;
                justify-content: center;
            `;
            resultContainer.appendChild(actionsContainer);
        }

        // 添加分享按钮
        const shareButton = createShareButton();
        actionsContainer.appendChild(shareButton);
    }

    /**
     * 创建分享按钮
     */
    function createShareButton() {
        const button = document.createElement('button');
        button.className = 'share-button btn button--primary';
        setSafeHTML(
            button,
            (window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('share') : '') + ' 分享结果'
        );
        button.style.cssText = `
            padding: 12px 24px;
            font-size: 16px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
        `;

        button.addEventListener('click', handleShareClick);
        return button;
    }

    /**
     * 处理分享按钮点击
     */
    async function handleShareClick() {
        try {
            // 获取测算结果
            let result = null;

            if (typeof window._shareGetResult === 'function') {
                result = window._shareGetResult();
            } else {
                // 尝试从全局变量获取
                const possibleVars = ['currentResult', 'result', 'calculationResult', 'tarotResult', 'baziResult'];
                for (const varName of possibleVars) {
                    if (window[varName] && typeof window[varName] === 'object') {
                        result = window[varName];
                        break;
                    }
                }
            }

            if (!result) {
                if (window.toastWarning) {
                    window.toastWarning('请先进行测算');
                } else {
                    alert('请先进行测算');
                }
                return;
            }

            // 准备分享数据
            const shareData = prepareShareData(window._sharePageType, result, window._shareOptions);

            // 显示分享面板
            if (typeof ShareModule !== 'undefined' && ShareModule.showSharePanel) {
                ShareModule.showSharePanel(shareData);
            } else {
                // 降级方案
                fallbackShare(shareData);
            }
        } catch (error) {
            console.error('分享失败:', error);
            if (window.toastError) {
                window.toastError('分享功能暂时不可用');
            }
        }
    }

    /**
     * 准备分享数据
     */
    function prepareShareData(pageType, result, options) {
        const typeNames = {
            bazi: '八字命盘',
            tarot: '塔罗测算',
            meihua: '梅花易数',
            stardice: '星骰测算',
            ziwei: '紫微斗数',
            'astro-chart': '星盘分析'
        };

        const title = options.title || `我的${typeNames[pageType]}`;
        const link = options.link || window.location.href;

        // 根据不同类型提取数据
        const extractedData = extractResultData(pageType, result);

        return {
            type: pageType,
            title: title,
            description: extractedData.description,
            link: link,
            result: extractedData.result,
            options: {
                title: extractedData.resultTitle,
                qrCode: link
            }
        };
    }

    /**
     * 从结果中提取数据
     */
    function extractResultData(pageType, result) {
        let description = '';
        let resultData = {};
        let resultTitle = '';

        switch (pageType) {
            case 'bazi':
                resultTitle = result.mingge?.name || '八字命盘';
                description = `生肖：${result.wuxingResult?.zodiacAnimal || '-'} | 五行：${
                    result.wuxingResult?.wuxingObj
                        ?.map((w, i) => {
                            const elements = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
                            return w.count > 0 ? elements[i] : '';
                        })
                        .filter(Boolean)
                        .join('') || '-'
                }`;
                resultData = {
                    zodiac: result.wuxingResult?.zodiacAnimal,
                    wuxing: result.wuxingResult?.wuxingObj
                        ?.map((w, i) => {
                            const elements = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
                            return w.count > 0 ? elements[i] : '';
                        })
                        .filter(Boolean)
                        .join(''),
                    score: result.wuxingResult?.isBalanced ? 85 : 65,
                    advice: result.wuxingResult?.isBalanced ? '五行均衡' : '五行需调和'
                };
                break;

            case 'astro-chart':
                resultTitle = '星盘分析';
                description = `太阳：${result.sunSign || result.sun?.sign || '-'} | 月亮：${result.moonSign || result.moon?.sign || '-'} | 上升：${result.risingSign || result.rising?.sign || '-'}`;
                resultData = {
                    sunSign: result.sunSign || result.sun?.sign,
                    moonSign: result.moonSign || result.moon?.sign,
                    risingSign: result.risingSign || result.rising?.sign
                };
                break;

            case 'tarot':
                resultTitle = result.cardName || result.card || '塔罗测算';
                description = `抽中：${result.cardName || result.card || '-'} | 牌义：${result.meaning || result.cardMeaning || '-'}`;
                resultData = {
                    card: result.cardName || result.card,
                    meaning: result.meaning || result.cardMeaning,
                    score: result.score || 75
                };
                break;

            case 'meihua':
                resultTitle = result.guaName || result.hexagram || '梅花易数';
                description = `卦象：${result.guaName || result.hexagram || '-'} | 解读：${result.interpretation || result.meaning || '-'}`;
                resultData = {
                    gua: result.guaName || result.hexagram,
                    interpretation: result.interpretation || result.meaning,
                    score: result.score || 70
                };
                break;

            case 'stardice':
                resultTitle = '星骰测算';
                description = `骰子组合：${result.combination || result.diceCombo || '-'} | 解读：${result.interpretation || result.reading || '-'}`;
                resultData = {
                    combination: result.combination || result.diceCombo,
                    interpretation: result.interpretation || result.reading,
                    score: result.score || 75
                };
                break;

            case 'ziwei':
                resultTitle = '紫微斗数';
                description = `命盘主星：${result.mainStar || result.primaryStar || '-'} | 命格：${result.mingge || result.lifePattern || '-'}`;
                resultData = {
                    mainStar: result.mainStar || result.primaryStar,
                    mingge: result.mingge || result.lifePattern,
                    score: result.score || 75
                };
                break;

            default:
                resultTitle = '测算结果';
                description = '点击查看详情';
                resultData = {
                    title: result.title || '测算结果',
                    content: result.content || result.description || ''
                };
        }

        return { description, result: resultData, resultTitle };
    }

    /**
     * 降级分享方案
     */
    function fallbackShare(shareData) {
        const text = `${shareData.title}\n${shareData.description}\n${shareData.link}`;

        // 复制到剪贴板
        if (navigator.clipboard) {
            navigator.clipboard
                .writeText(text)
                .then(() => {
                    if (window.toastInfo) {
                        window.toastInfo('结果已复制到剪贴板');
                    } else {
                        alert('结果已复制到剪贴板');
                    }
                })
                .catch(() => {
                    // 降级到手动复制
                    prompt('请复制以下内容：', text);
                });
        } else {
            prompt('请复制以下内容：', text);
        }
    }

    // ========== 导出 ==========

    /**
     * 为页面设置分享按钮
     *
     * 使用示例：
     * setupShareButton('bazi', () => currentResult, {
     *     title: '我的八字命盘',
     *     resultSelector: '#result-container'
     * });
     */
    window.setupShareButton = setupShareButton;
})(window);
