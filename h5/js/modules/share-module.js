/**
 * 星语App - 分享功能模块
 * 版本: 1.0.0
 * 功能：海报生成、图片保存、微信分享
 */

(function (window) {
    'use strict';

    // ========== 配置 ==========

    const SHARE_CONFIG = {
        // 品牌信息
        brand: {
            name: '星语',
            slogan: '专业命理测算工具',
            logo: 'images/logo.png'
        },

        // 海报配置
        poster: {
            width: 900,
            height: 1600,
            backgroundColor: '#FFFFFF',
            gradientStart: '#667eea',
            gradientEnd: '#764ba2'
        },

        // 朋友圈分享图配置（正方形800x800）
        moments: {
            width: 800,
            height: 800,
            backgroundColor: '#1A1A2E'
        },

        // 微信配置（需要后端提供签名）
        wechat: {
            appId: '', // 需要替换
            apiBaseUrl: '/api/wechat'
        }
    };

    // ========== 工具函数 ==========

    /**
     * 生成随机字符串
     */
    function generateNonceStr() {
        return Math.random().toString(36).substr(2, 15);
    }

    /**
     * 生成时间戳
     */
    function generateTimestamp() {
        return Math.floor(Date.now() / 1000);
    }

    /**
     * 检查是否在微信环境中
     */
    function isWeChat() {
        return /micromessenger/i.test(navigator.userAgent);
    }

    /**
     * 显示加载提示
     */
    function showLoading(message) {
        if (window.showLoading) {
            window.showLoading(message || '生成中...');
        } else {
            // 简单的loading实现
            const existing = document.querySelector('.share-loading');
            if (existing) return;

            const loading = document.createElement('div');
            loading.className = 'share-loading';
            const loadingHTML = `
                <div class="share-loading__spinner"></div>
                <div class="share-loading__text">${message || '生成中...'}</div>
            `;
            // 使用安全方法设置HTML
            setSafeHTML(loading, loadingHTML);
            document.body.appendChild(loading);
        }
    }

    /**
     * 隐藏加载提示
     */
    function hideLoading() {
        if (window.hideLoading) {
            window.hideLoading();
        } else {
            const loading = document.querySelector('.share-loading');
            if (loading) {
                loading.remove();
            }
        }
    }

    // ========== 海报生成 ==========

    /**
     * 生成测算结果海报
     * @param {string} type - 测算类型（bazi/tarot/meihua/stardice/ziwei/astro-chart）
     * @param {Object} result - 测算结果数据
     * @param {Object} options - 配置选项
     * @returns {Promise<string>} 返回图片DataURL
     */
    async function generatePoster(type, result, options = {}) {
        showLoading('生成海报中...');

        try {
            // 检查html2canvas是否已加载
            if (typeof html2canvas === 'undefined') {
                throw new Error('html2canvas未加载，请先引入html2canvas库');
            }

            // 生成海报ID
            const posterId = 'poster-' + Date.now();

            // 创建海报DOM元素
            const posterElement = createPosterElement(type, result, posterId, options);

            // 添加到body（临时）
            document.body.appendChild(posterElement);

            // 等待元素渲染
            await new Promise(resolve => setTimeout(resolve, 100));

            // 使用html2canvas转换
            const canvas = await html2canvas(posterElement, {
                scale: 2, // 提高清晰度
                useCORS: true, // 允许跨域图片
                allowTaint: true,
                backgroundColor: null,
                width: SHARE_CONFIG.poster.width,
                height: SHARE_CONFIG.poster.height,
                logging: false
            });

            // 移除临时DOM
            document.body.removeChild(posterElement);

            // 转换为DataURL
            const dataUrl = canvas.toDataURL('image/png', 0.9);

            hideLoading();
            return dataUrl;
        } catch (error) {
            hideLoading();
            console.error('生成海报失败:', error);
            throw error;
        }
    }

    /**
     * 创建海报DOM元素
     */
    function createPosterElement(type, result, id, options) {
        const container = document.createElement('div');
        container.id = id;
        container.className = 'share-poster';
        container.style.cssText = `
            position: fixed;
            top: -9999px;
            left: -9999px;
            width: ${SHARE_CONFIG.poster.width}px;
            height: ${SHARE_CONFIG.poster.height}px;
            background: linear-gradient(135deg, ${SHARE_CONFIG.poster.gradientStart} 0%, ${SHARE_CONFIG.poster.gradientEnd} 100%);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            overflow: hidden;
        `;

        // 生成海报内容
        const content = generatePosterContent(type, result, options);

        // 品牌印水印（星语印谱 · 北极星印）
        const brandSeal = window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.seal('ziwei') : '';

        const posterHTML = `
            <div class="share-poster__watermark">${brandSeal}</div>
            <div class="share-poster__header">
                <div class="share-poster__seal">${brandSeal}</div>
                <div class="share-poster__brand">${SHARE_CONFIG.brand.name}</div>
                <div class="share-poster__slogan">${SHARE_CONFIG.brand.slogan}</div>
            </div>
            <div class="share-poster__content">
                ${content}
            </div>
            <div class="share-poster__footer">
                <div class="share-poster__qr-frame">
                    <span class="share-poster__qr-corner share-poster__qr-corner--tl"></span>
                    <span class="share-poster__qr-corner share-poster__qr-corner--tr"></span>
                    <span class="share-poster__qr-corner share-poster__qr-corner--bl"></span>
                    <span class="share-poster__qr-corner share-poster__qr-corner--br"></span>
                    <div class="share-poster__qrcode">
                        <img src="${options.qrCode || generateQRCode()}" alt="二维码" />
                    </div>
                </div>
                <div class="share-poster__tip">长按识别二维码</div>
                <div class="share-poster__copyright">© ${SHARE_CONFIG.brand.name}</div>
            </div>
            <style>
                .share-poster {
                    display: flex;
                    flex-direction: column;
                    padding: 40px;
                    box-sizing: border-box;
                    position: relative;
                }
                .share-poster__seal {
                    width: 64px;
                    height: 64px;
                    margin: 0 auto 12px;
                }
                .share-poster__seal svg,
                .share-poster__watermark svg {
                    width: 100%;
                    height: 100%;
                    display: block;
                }
                .share-poster__watermark {
                    position: absolute;
                    right: 26px;
                    bottom: 22px;
                    width: 120px;
                    height: 120px;
                    opacity: 0.16;
                    z-index: 0;
                    pointer-events: none;
                }
                .share-poster__header {
                    text-align: center;
                    margin-bottom: 30px;
                    color: #FFFFFF;
                }
                .share-poster__brand {
                    font-size: 36px;
                    font-weight: bold;
                    margin-bottom: 10px;
                }
                .share-poster__slogan {
                    font-size: 20px;
                    opacity: 0.9;
                }
                .share-poster__content {
                    flex: 1;
                    background: #FFFFFF;
                    border-radius: 20px;
                    padding: 30px;
                    margin-bottom: 30px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                }
                .share-poster__result-title {
                    font-size: 32px;
                    font-weight: bold;
                    color: #1F2937;
                    text-align: center;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 2px solid #E5E7EB;
                }
                .share-poster__result-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 15px 0;
                    border-bottom: 1px solid #F3F4F6;
                }
                .share-poster__result-label {
                    font-size: 24px;
                    color: #6B7280;
                }
                .share-poster__result-value {
                    font-size: 24px;
                    font-weight: bold;
                    color: #1F2937;
                }
                .share-poster__result-advice {
                    margin-top: 20px;
                    padding: 20px;
                    background: #FEF3C7;
                    border-radius: 10px;
                    font-size: 22px;
                    color: #92400E;
                    line-height: 1.6;
                }
                .share-poster__footer {
                    text-align: center;
                    color: #FFFFFF;
                }
                /* 二维码印框：鎏金双线框 + 四角回纹（印谱制式） */
                .share-poster__qr-frame {
                    position: relative;
                    width: 236px;
                    margin: 0 auto 20px;
                    padding: 6px;
                    border: 2px solid rgba(212, 175, 55, 0.9);
                    border-radius: 14px;
                    box-shadow: inset 0 0 0 1px rgba(212, 175, 55, 0.35);
                }
                .share-poster__qr-corner {
                    position: absolute;
                    width: 16px;
                    height: 16px;
                    border-color: #e8c96a;
                    border-style: solid;
                    border-width: 0;
                }
                .share-poster__qr-corner--tl {
                    top: -6px;
                    left: -6px;
                    border-top-width: 3px;
                    border-left-width: 3px;
                    border-top-left-radius: 8px;
                }
                .share-poster__qr-corner--tr {
                    top: -6px;
                    right: -6px;
                    border-top-width: 3px;
                    border-right-width: 3px;
                    border-top-right-radius: 8px;
                }
                .share-poster__qr-corner--bl {
                    bottom: -6px;
                    left: -6px;
                    border-bottom-width: 3px;
                    border-left-width: 3px;
                    border-bottom-left-radius: 8px;
                }
                .share-poster__qr-corner--br {
                    bottom: -6px;
                    right: -6px;
                    border-bottom-width: 3px;
                    border-right-width: 3px;
                    border-bottom-right-radius: 8px;
                }
                .share-poster__qrcode {
                    width: 200px;
                    height: 200px;
                    margin: 0 auto;
                    background: #FFFFFF;
                    padding: 10px;
                    border-radius: 8px;
                    box-sizing: content-box;
                }
                .share-poster__qrcode img {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                }
                .share-poster__tip {
                    font-size: 20px;
                    margin-bottom: 10px;
                    opacity: 0.9;
                }
                .share-poster__copyright {
                    font-size: 16px;
                    opacity: 0.7;
                }
            </style>
        `;

        // 使用安全方法设置HTML
        setSafeHTML(container, posterHTML);

        return container;
    }

    /**
     * 生成海报内容
     */
    function generatePosterContent(type, result, options) {
        const typeNames = {
            bazi: '八字命盘分析',
            tarot: '塔罗测算结果',
            meihua: '梅花易数卦象',
            stardice: '星骰测算结果',
            ziwei: '紫微斗数命盘',
            'astro-chart': '星盘分析报告'
        };

        const title = options.title || typeNames[type] || '测算结果';

        let contentHtml = `
            <div class="share-poster__result-title">${title}</div>
        `;

        // 根据不同类型生成不同的内容
        if (type === 'bazi') {
            contentHtml += `
                <div class="share-poster__result-item">
                    <span class="share-poster__result-label">生肖</span>
                    <span class="share-poster__result-value">${result.zodiac || '-'}</span>
                </div>
                <div class="share-poster__result-item">
                    <span class="share-poster__result-label">五行</span>
                    <span class="share-poster__result-value">${result.wuxing || '-'}</span>
                </div>
                <div class="share-poster__result-item">
                    <span class="share-poster__result-label">运势</span>
                    <span class="share-poster__result-value">${result.score ? result.score + '分' : '-'}</span>
                </div>
            `;
        } else if (type === 'astro-chart') {
            contentHtml += `
                <div class="share-poster__result-item">
                    <span class="share-poster__result-label">太阳</span>
                    <span class="share-poster__result-value">${result.sunSign || '-'}</span>
                </div>
                <div class="share-poster__result-item">
                    <span class="share-poster__result-label">月亮</span>
                    <span class="share-poster__result-value">${result.moonSign || '-'}</span>
                </div>
                <div class="share-poster__result-item">
                    <span class="share-poster__result-label">上升</span>
                    <span class="share-poster__result-value">${result.risingSign || '-'}</span>
                </div>
            `;
        } else if (type === 'tarot') {
            contentHtml += `
                <div class="share-poster__result-item">
                    <span class="share-poster__result-label">抽中牌</span>
                    <span class="share-poster__result-value">${result.card || '-'}</span>
                </div>
                <div class="share-poster__result-item">
                    <span class="share-poster__result-label">牌义</span>
                    <span class="share-poster__result-value">${result.meaning || '-'}</span>
                </div>
            `;
        } else {
            // 通用格式
            if (result.title) {
                contentHtml += `
                    <div class="share-poster__result-item">
                        <span class="share-poster__result-label">标题</span>
                        <span class="share-poster__result-value">${result.title}</span>
                    </div>
                `;
            }
            if (result.content) {
                contentHtml += `
                    <div class="share-poster__result-item">
                        <span class="share-poster__result-label">结果</span>
                        <span class="share-poster__result-value">${result.content}</span>
                    </div>
                `;
            }
        }

        // 添加建议
        if (result.advice || result.description) {
            contentHtml += `
                <div class="share-poster__result-advice">
                    ${result.advice || result.description}
                </div>
            `;
        }

        return contentHtml;
    }

    /**
     * 生成二维码（占位符）
     */
    function generateQRCode() {
        // 这里应该使用qrcode.js生成真实的二维码
        // 暂时返回占位图URL
        return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI0U1RTdFQiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOUI3QjdEIj7kuozlvIDlm73ogZTnoJfmnI3lvzwvdGV4dD48L3N2Zz4=';
    }

    // ========== 朋友圈分享图生成 ==========

    /**
     * 生成朋友圈分享图（800x800正方形）
     * @param {string} type - 测算类型
     * @param {Object} result - 测算结果数据
     * @param {Object} options - 配置选项
     * @returns {Promise<string>} 返回图片DataURL
     */
    async function generateMomentsImage(type, result, options = {}) {
        showLoading('生成分享图中...');

        try {
            if (typeof html2canvas === 'undefined') {
                throw new Error('html2canvas未加载');
            }

            const imageId = 'moments-' + Date.now();
            const element = createMomentsElement(type, result, imageId, options);

            document.body.appendChild(element);
            await new Promise(resolve => setTimeout(resolve, 100));

            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: null,
                width: SHARE_CONFIG.moments.width,
                height: SHARE_CONFIG.moments.height,
                logging: false
            });

            document.body.removeChild(element);
            const dataUrl = canvas.toDataURL('image/png', 0.95);

            hideLoading();
            return dataUrl;
        } catch (error) {
            hideLoading();
            console.error('生成分享图失败:', error);
            throw error;
        }
    }

    /**
     * 创建朋友圈分享图DOM元素
     */
    function createMomentsElement(type, result, id, options) {
        const container = document.createElement('div');
        container.id = id;
        container.className = 'moments-share';

        // 根据类型获取图标和颜色
        const typeConfig = {
            bazi: { icon: 'bazi', name: '生辰八字', color: '#8B5CF6' },
            tarot: { icon: 'tarot', name: '塔罗测算', color: '#EC4899' },
            meihua: { icon: 'meihua', name: '梅花易数', color: '#10B981' },
            stardice: { icon: 'stardice', name: '星骰测算', color: '#9C27B0' },
            ziwei: { icon: 'ziwei', name: '紫微斗数', color: '#7B1FA2' },
            'astro-chart': { icon: 'astro', name: '星盘分析', color: '#4FC3F7' },
            fortune: { icon: 'fortune', name: '综合运势', color: '#F59E0B' },
            peach: { icon: 'peach', name: '桃花运势', color: '#FF69B4' },
            prayer: { icon: 'prayer', name: '求签祈福', color: '#E91E63' },
            draw: { icon: 'draw', name: '传统抽签', color: '#FFB300' },
            calendar: { icon: 'calendar', name: '黄历查询', color: '#FF5722' },
            coin: { icon: 'coin', name: '抛硬币', color: '#FFD700' }
        };

        const config = typeConfig[type] || { icon: 'ziwei', name: '测算结果', color: '#8B5CF6' };
        const accentColor = options.color || config.color;

        container.style.cssText = `
            position: fixed;
            top: -9999px;
            left: -9999px;
            width: ${SHARE_CONFIG.moments.width}px;
            height: ${SHARE_CONFIG.moments.height}px;
            background: linear-gradient(135deg, #1A1A2E 0%, #0F0F1A 100%);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            overflow: hidden;
            padding: 40px;
            box-sizing: border-box;
        `;

        // 生成内容摘要
        const summary = generateMomentsSummary(type, result);

        const elementHTML = `
            <div style="
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%);
                border-radius: 20px;
                border: 2px solid ${accentColor};
                padding: 30px;
                box-sizing: border-box;
            ">
                <!-- 顶部标识 -->
                <div style="
                    display: flex;
                    align-items: center;
                    margin-bottom: 20px;
                ">
                    <div style="
                        width: 52px;
                        height: 52px;
                        margin-right: 15px;
                        flex-shrink: 0;
                    ">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.seal(config.icon) : ''}</div>
                    <div>
                        <div style="font-size: 28px; font-weight: bold; color: #FFFFFF;">${config.name}</div>
                        <div style="font-size: 16px; color: rgba(255,255,255,0.6);">星语 · 专业命理测算</div>
                    </div>
                </div>

                <!-- 主要内容区 -->
                <div style="
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                ">
                    <!-- 核心结果 -->
                    <div style="
                        text-align: center;
                        margin-bottom: 25px;
                    ">
                        <div style="
                            font-size: 60px;
                            margin-bottom: 10px;
                        ">${options.mainIcon || config.icon}</div>
                        <div style="
                            font-size: 36px;
                            font-weight: bold;
                            color: ${accentColor};
                            margin-bottom: 15px;
                        ">${options.mainResult || summary.title}</div>
                        <div style="
                            font-size: 22px;
                            color: rgba(255,255,255,0.8);
                            line-height: 1.6;
                        ">${summary.content}</div>
                    </div>

                    <!-- 详情标签 -->
                    <div style="
                        display: flex;
                        flex-wrap: wrap;
                        justify-content: center;
                        gap: 10px;
                        margin-top: 15px;
                    ">
                        ${summary.tags
                            .map(
                                tag => `
                            <div style="
                                background: rgba(255,255,255,0.1);
                                border: 1px solid rgba(255,255,255,0.2);
                                border-radius: 20px;
                                padding: 8px 16px;
                                font-size: 16px;
                                color: rgba(255,255,255,0.9);
                            ">${tag}</div>
                        `
                            )
                            .join('')}
                    </div>
                </div>

                <!-- 底部品牌 -->
                <div style="
                    text-align: center;
                    padding-top: 20px;
                    border-top: 1px solid rgba(255,255,255,0.1);
                ">
                    <div style="
                        font-size: 18px;
                        color: ${accentColor};
                        font-weight: bold;
                    ">🌟 星语 - 专业命理测算平台</div>
                    <div style="
                        font-size: 14px;
                        color: rgba(255,255,255,0.5);
                        margin-top: 5px;
                    ">扫码体验更多测算工具</div>
                </div>
            </div>
        `;

        setSafeHTML(container, elementHTML);

        return container;
    }

    /**
     * 生成朋友圈分享内容摘要
     */
    function generateMomentsSummary(type, result) {
        const summaries = {
            bazi: {
                title: result.mingge || '命格分析',
                content: `五行${result.wuxing || '均衡'}，生肖${result.zodiac || '未知'}`,
                tags: [result.zodiac, result.wuxing, result.dayGan].filter(Boolean)
            },
            tarot: {
                title: result.card || '塔罗牌',
                content: result.meaning || '揭示命运的指引',
                tags: [result.orientation, result.position].filter(Boolean)
            },
            meihua: {
                title: result.guaName || '卦象',
                content: result.meaning || '易数玄机',
                tags: [result.guaType, result.biangua].filter(Boolean)
            },
            stardice: {
                title: result.combination || '星骰组合',
                content: result.meaning || '宇宙的启示',
                tags: [result.planet, result.sign, result.house].filter(Boolean)
            },
            ziwei: {
                title: result.majorStar || '命宫主星',
                content: result.summary || '紫微命盘解析',
                tags: result.stars ? result.stars.slice(0, 3) : ['紫微', '斗数']
            },
            'astro-chart': {
                title: `${result.sunSign || '太阳'}座`,
                content: `上升${result.risingSign || '未知'}`,
                tags: [result.sunSign, result.moonSign, result.risingSign].filter(Boolean)
            },
            fortune: {
                title: `${result.score || '85'}分`,
                content: result.advice || '今日运势良好',
                tags: [result.zodiac, result.chineseZodiac].filter(Boolean)
            },
            peach: {
                title: result.level || '桃花运',
                content: result.advice || '姻缘运势分析',
                tags: [result.score ? `${result.score}分` : '姻缘', result.status].filter(Boolean)
            },
            prayer: {
                title: result.level || '灵签',
                content: result.poem || '祈福灵签',
                tags: [result.type, result.level].filter(Boolean)
            },
            draw: {
                title: `第${result.number || '1'}签`,
                content: result.level || '观音灵签',
                tags: [result.level, `第${result.number}签`].filter(Boolean)
            },
            calendar: {
                title: result.date || '今日',
                content: result.yi ? `宜：${result.yi.slice(0, 3).join('、')}` : '黄道吉日',
                tags: result.yi ? result.yi.slice(0, 3) : ['宜', '祭祀', '祈福']
            },
            coin: {
                title: result.result || '正面',
                content: '命运的抉择',
                tags: [result.result, `共抛${result.count || 1}次`].filter(Boolean)
            }
        };

        return (
            summaries[type] || {
                title: '测算结果',
                content: '命运的指引',
                tags: ['星语', '命理']
            }
        );
    }

    // ========== 图片保存 ==========

    /**
     * 保存图片到相册
     * @param {string} dataUrl - 图片DataURL
     * @param {string} filename - 文件名
     */
    function saveImage(dataUrl, filename) {
        filename = filename || 'xingyu-result-' + Date.now() + '.png';

        // 创建下载链接
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;

        // 触发下载
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // 显示成功提示
        if (window.toastInfo) {
            window.toastInfo('图片已保存');
        } else {
            alert('图片已保存');
        }
    }

    // ========== 微信分享 ==========

    /**
     * 初始化微信分享
     * @param {Object} config - 微信配置
     */
    function initWeChatShare(config) {
        if (!isWeChat()) {
            return;
        }

        if (typeof wx === 'undefined') {
            console.warn('微信JSSDK未加载');
            return;
        }

        wx.config({
            debug: false,
            appId: config.appId,
            timestamp: config.timestamp,
            nonceStr: config.nonceStr,
            signature: config.signature,
            jsApiList: [
                'updateAppMessageShareData',
                'updateTimelineShareData',
                'onMenuShareAppMessage',
                'onMenuShareTimeline'
            ]
        });

        wx.ready(() => {});

        wx.error(res => {
            console.error('微信JSSDK初始化失败:', res);
        });
    }

    /**
     * 设置微信分享内容
     * @param {Object} shareData - 分享数据
     */
    function setWeChatShare(shareData) {
        if (!isWeChat() || typeof wx === 'undefined') {
            return;
        }

        wx.ready(() => {
            // 分享给朋友
            wx.updateAppMessageShareData({
                title: shareData.title || SHARE_CONFIG.brand.name,
                desc: shareData.description || SHARE_CONFIG.brand.slogan,
                link: shareData.link || window.location.href,
                imgUrl: shareData.imageUrl || '',
                success: () => {
                    if (shareData.onSuccess) {
                        shareData.onSuccess();
                    }
                },
                cancel: () => {
                    if (shareData.onCancel) {
                        shareData.onCancel();
                    }
                }
            });

            // 分享到朋友圈
            wx.updateTimelineShareData({
                title: shareData.title || SHARE_CONFIG.brand.name,
                link: shareData.link || window.location.href,
                imgUrl: shareData.imageUrl || '',
                success: () => {
                    if (shareData.onSuccess) {
                        shareData.onSuccess();
                    }
                },
                cancel: () => {
                    if (shareData.onCancel) {
                        shareData.onCancel();
                    }
                }
            });
        });
    }

    /**
     * 获取微信签名（需要后端接口）
     * @param {string} url - 当前页面URL
     */
    async function fetchWeChatSignature(url) {
        try {
            const response = await fetch(SHARE_CONFIG.wechat.apiBaseUrl + '/signature?url=' + encodeURIComponent(url));
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('获取微信签名失败:', error);
            return null;
        }
    }

    // ========== 分享按钮处理 ==========

    /**
     * 显示分享面板
     * @param {Object} shareData - 分享数据
     */
    function showSharePanel(shareData) {
        // 移除已有的分享面板
        const existing = document.querySelector('.share-panel');
        if (existing) {
            existing.remove();
        }

        // 创建分享面板
        const panel = document.createElement('div');
        panel.className = 'share-panel';
        const panelHTML = `
            <div class="share-panel__overlay"></div>
            <div class="share-panel__content">
                <div class="share-panel__header">
                    <div class="share-panel__title">分享到</div>
                    <button class="share-panel__close">&times;</button>
                </div>
                <div class="share-panel__options">
                    <button class="share-panel__option share-panel__option--poster">
                        <div class="share-panel__icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('image') : ''}</div>
                        <div class="share-panel__label">生成海报</div>
                    </button>
                    ${
                        isWeChat()
                            ? `
                    <button class="share-panel__option share-panel__option--wechat">
                        <div class="share-panel__icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('share') : ''}</div>
                        <div class="share-panel__label">微信好友</div>
                    </button>
                    <button class="share-panel__option share-panel__option--timeline">
                        <div class="share-panel__icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : ''}</div>
                        <div class="share-panel__label">朋友圈</div>
                    </button>
                    `
                            : ''
                    }
                    <button class="share-panel__option share-panel__option--link">
                        <div class="share-panel__icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('copy') : ''}</div>
                        <div class="share-panel__label">复制链接</div>
                    </button>
                </div>
            </div>
        `;

        // 使用安全方法设置HTML
        setSafeHTML(panel, panelHTML);

        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .share-panel {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 10000;
            }
            .share-panel__overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
            }
            .share-panel__content {
                position: absolute;
                bottom: 0;
                left: 0;
                right: 0;
                background: white;
                border-radius: 20px 20px 0 0;
                padding: 20px;
                padding-bottom: max(20px, env(safe-area-inset-bottom));
                animation: slideUp 0.3s ease-out;
            }
            @keyframes slideUp {
                from { transform: translateY(100%); }
                to { transform: translateY(0); }
            }
            .share-panel__header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 1px solid #E5E7EB;
            }
            .share-panel__title {
                font-size: 18px;
                font-weight: bold;
                color: #1F2937;
            }
            .share-panel__close {
                font-size: 32px;
                background: none;
                border: none;
                color: #9CA3AF;
                cursor: pointer;
                padding: 0;
                width: 40px;
                height: 40px;
            }
            .share-panel__options {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 15px;
            }
            .share-panel__option {
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: 15px 10px;
                background: #F9FAFB;
                border: none;
                border-radius: 10px;
                cursor: pointer;
                transition: all 0.2s;
            }
            .share-panel__option:hover {
                background: #E5E7EB;
            }
            .share-panel__option:active {
                transform: scale(0.95);
            }
            .share-panel__icon {
                font-size: 32px;
                margin-bottom: 8px;
            }
            .share-panel__label {
                font-size: 14px;
                color: #4B5563;
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(panel);

        // 绑定事件
        const overlay = panel.querySelector('.share-panel__overlay');
        const closeBtn = panel.querySelector('.share-panel__close');
        const posterBtn = panel.querySelector('.share-panel__option--poster');
        const wechatBtn = panel.querySelector('.share-panel__option--wechat');
        const timelineBtn = panel.querySelector('.share-panel__option--timeline');
        const linkBtn = panel.querySelector('.share-panel__option--link');

        // 关闭面板
        const closePanel = () => panel.remove();
        overlay.addEventListener('click', closePanel);
        closeBtn.addEventListener('click', closePanel);

        // 生成海报
        posterBtn.addEventListener('click', async () => {
            closePanel();
            try {
                showLoading('生成海报中...');
                const dataUrl = await generatePoster(shareData.type, shareData.result, shareData.options);
                hideLoading();

                // 显示海报预览
                showPosterPreview(dataUrl, shareData);
            } catch (error) {
                hideLoading();
                console.error('生成海报失败:', error);
                if (window.toastError) {
                    window.toastError('生成海报失败');
                }
            }
        });

        // 微信好友分享
        if (wechatBtn) {
            wechatBtn.addEventListener('click', () => {
                closePanel();
                setWeChatShare({
                    ...shareData,
                    link: shareData.link || window.location.href
                });
                if (window.toastInfo) {
                    window.toastInfo('请点击右上角菜单分享');
                }
            });
        }

        // 朋友圈分享
        if (timelineBtn) {
            timelineBtn.addEventListener('click', () => {
                closePanel();
                setWeChatShare({
                    ...shareData,
                    title: shareData.title, // 朋友圈只显示标题
                    link: shareData.link || window.location.href
                });
                if (window.toastInfo) {
                    window.toastInfo('请点击右上角菜单分享');
                }
            });
        }

        // 复制链接
        linkBtn.addEventListener('click', () => {
            closePanel();
            const link = shareData.link || window.location.href;

            // 复制到剪贴板
            if (navigator.clipboard) {
                navigator.clipboard.writeText(link).then(() => {
                    if (window.toastInfo) {
                        window.toastInfo('链接已复制');
                    }
                });
            } else {
                // 降级方案
                const input = document.createElement('input');
                input.value = link;
                document.body.appendChild(input);
                input.select();
                document.execCommand('copy');
                document.body.removeChild(input);
                if (window.toastInfo) {
                    window.toastInfo('链接已复制');
                }
            }
        });
    }

    /**
     * 显示海报预览
     */
    function showPosterPreview(dataUrl, shareData) {
        // 移除已有的预览
        const existing = document.querySelector('.poster-preview');
        if (existing) {
            existing.remove();
        }

        // 创建预览面板
        const preview = document.createElement('div');
        preview.className = 'poster-preview';
        const previewHTML = `
            <div class="poster-preview__overlay"></div>
            <div class="poster-preview__content">
                <div class="poster-preview__header">
                    <div class="poster-preview__title">海报预览</div>
                    <button class="poster-preview__close">&times;</button>
                </div>
                <div class="poster-preview__image">
                    <img src="${dataUrl}" alt="测算结果海报" />
                </div>
                <div class="poster-preview__actions">
                    <button class="poster-preview__btn poster-preview__btn--save">保存图片</button>
                    ${isWeChat() ? '<button class="poster-preview__btn poster-preview__btn--share">分享给朋友</button>' : ''}
                </div>
            </div>
        `;

        // 使用安全方法设置HTML
        setSafeHTML(preview, previewHTML);

        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .poster-preview {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 10001;
            }
            .poster-preview__overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.8);
            }
            .poster-preview__content {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 90%;
                max-width: 500px;
                background: white;
                border-radius: 20px;
                padding: 20px;
                max-height: 80vh;
                overflow-y: auto;
            }
            .poster-preview__header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 15px;
            }
            .poster-preview__title {
                font-size: 18px;
                font-weight: bold;
                color: #1F2937;
            }
            .poster-preview__close {
                font-size: 32px;
                background: none;
                border: none;
                color: #9CA3AF;
                cursor: pointer;
                padding: 0;
                width: 40px;
                height: 40px;
            }
            .poster-preview__image {
                margin-bottom: 20px;
                text-align: center;
            }
            .poster-preview__image img {
                max-width: 100%;
                height: auto;
                border-radius: 10px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            }
            .poster-preview__actions {
                display: flex;
                gap: 10px;
            }
            .poster-preview__btn {
                flex: 1;
                padding: 15px;
                border: none;
                border-radius: 10px;
                font-size: 16px;
                font-weight: bold;
                cursor: pointer;
                transition: all 0.2s;
            }
            .poster-preview__btn--save {
                background: #8B5CF6;
                color: white;
            }
            .poster-preview__btn--share {
                background: #10B981;
                color: white;
            }
            .poster-preview__btn:hover {
                opacity: 0.9;
            }
            .poster-preview__btn:active {
                transform: scale(0.98);
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(preview);

        // 绑定事件
        const overlay = preview.querySelector('.poster-preview__overlay');
        const closeBtn = preview.querySelector('.poster-preview__close');
        const saveBtn = preview.querySelector('.poster-preview__btn--save');
        const shareBtn = preview.querySelector('.poster-preview__btn--share');

        // 关闭预览
        const closePreview = () => preview.remove();
        overlay.addEventListener('click', closePreview);
        closeBtn.addEventListener('click', closePreview);

        // 保存图片
        saveBtn.addEventListener('click', () => {
            saveImage(dataUrl);
        });

        // 微信分享
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                // 先保存图片，然后提示用户分享
                saveImage(dataUrl);
                closePreview();
                if (window.toastInfo) {
                    setTimeout(() => {
                        window.toastInfo('图片已保存，请从相册选择分享');
                    }, 500);
                }
            });
        }
    }

    // ========== 导出公共API ==========

    const ShareModule = {
        // 配置
        config: SHARE_CONFIG,

        // 核心功能
        generatePoster,
        generateMomentsImage,
        saveImage,
        initWeChatShare,
        setWeChatShare,
        showSharePanel,

        // 工具函数
        isWeChat,
        generateQRCode
    };

    // 导出到全局
    window.ShareModule = ShareModule;
})(window);
