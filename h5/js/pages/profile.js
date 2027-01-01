// 用户中心页面逻辑
(function () {
    'use strict';

    // 登录态相关存储键（登出时清除）
    const LOGIN_STORAGE_KEYS = ['xingyu:user', 'xingyu:token', 'xingyu:userInfo'];

    // 隐私相关存储键（含生辰/提问原文，登出与清空记录时清除）
    const PRIVACY_STORAGE_KEYS = [
        'xingyu:fortuneHistory',
        'xingyu:astroHistory',
        'xingyu:stardiceHistory',
        'xingyu:coinHistory',
        // 以下三个模块经 ui-helpers 的 getData/saveData 存取，其内部会再加一次
        // 'xingyu:' 前缀，实际落盘为双前缀键（历史遗留命名，清理时两个变体都覆盖）
        'xingyu:xingyu:coinHistory',
        'xingyu:xingyu:prayerRecords',
        'xingyu:xingyu:peachFortuneRecords',
        'xingyu:errorLog'
    ];

    // 工具图标映射
    const TOOL_ICONS = {
        bazi: 'bazi',
        tarot: 'tarot',
        meihua: 'meihua',
        stardice: 'stardice',
        astrolabe: 'astro',
        ziwei: 'ziwei',
        peach: 'peach',
        prayer: 'prayer',
        draw: 'draw',
        calendar: 'calendar',
        coin: 'coin',
        daily: 'fortune',
        weekly: 'fortune',
        marriage: 'peach',
        chinese_zodiac: 'astro',
        zodiac: 'astro',
        blood_type: 'fortune'
    };

    // 工具名称映射
    const TOOL_NAMES = {
        bazi: '八字命理',
        tarot: '塔罗测算',
        meihua: '梅花易数',
        stardice: '星骰测算',
        astrolabe: '星盘分析',
        ziwei: '紫微斗数',
        peach: '桃花运势',
        prayer: '祈福许愿',
        draw: '每日抽签',
        calendar: '黄历查询',
        coin: '金钱卦',
        daily: '今日运势',
        weekly: '每周一测',
        marriage: '八字合婚',
        chinese_zodiac: '生肖运势',
        zodiac: '星座运势',
        blood_type: '血型分析'
    };

    // 时辰名称
    const HOUR_NAMES = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];

    // 格式化农历显示
    function formatLunarDisplay(lunarInfo) {
        if (!lunarInfo) return '';
        const { year, month, day, isLeap } = lunarInfo;
        const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
        const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
        const lunarMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
        const lunarDays = [
            '初一',
            '初二',
            '初三',
            '初四',
            '初五',
            '初六',
            '初七',
            '初八',
            '初九',
            '初十',
            '十一',
            '十二',
            '十三',
            '十四',
            '十五',
            '十六',
            '十七',
            '十八',
            '十九',
            '二十',
            '廿一',
            '廿二',
            '廿三',
            '廿四',
            '廿五',
            '廿六',
            '廿七',
            '廿八',
            '廿九',
            '三十'
        ];

        const yearGan = tianGan[(year - 4) % 10];
        const yearZhi = diZhi[(year - 4) % 12];
        const monthName = (isLeap ? '闰' : '') + lunarMonths[month - 1] + '月';
        const dayName = lunarDays[day - 1];

        return `${yearGan}${yearZhi}年${monthName}${dayName}`;
    }

    // 计算星座
    function getZodiac(month, day) {
        const zodiacs = [
            '摩羯座',
            '水瓶座',
            '双鱼座',
            '白羊座',
            '金牛座',
            '双子座',
            '巨蟹座',
            '狮子座',
            '处女座',
            '天秤座',
            '天蝎座',
            '射手座'
        ];
        const dates = [20, 19, 21, 20, 21, 22, 23, 23, 23, 24, 23, 22];
        const index = month - (day < dates[month - 1] ? 1 : 0);
        return zodiacs[index < 0 ? 11 : index];
    }

    // 计算生肖
    function getChineseZodiac(year) {
        const animals = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
        return animals[(year - 4) % 12];
    }

    // 加载用户数据
    function loadUserData() {
        // 从localStorage获取用户数据（兼容多种存储格式）
        const userInfo = JSON.parse(localStorage.getItem('xingyu:userInfo') || '{}');
        const userData = JSON.parse(localStorage.getItem('xingyu:user') || '{}');

        // 优先使用xingyu:userInfo（主页保存的格式）
        const birthData = userInfo.birthDate ? userInfo : null;

        // 更新用户卡片
        const userName = userData.nickname || '星语用户';
        document.getElementById('userName').textContent = userName;

        if (userData.avatar) {
            const avatarEl = document.getElementById('userAvatar');
            const sanitizedUrl =
                window.Xingyu && window.Xingyu.Security && window.Xingyu.Security.sanitizeURL
                    ? window.Xingyu.Security.sanitizeURL(userData.avatar)
                    : userData.avatar;
            // 安全创建 img 元素，避免 innerHTML XSS
            const imgEl = document.createElement('img');
            imgEl.src = sanitizedUrl;
            imgEl.alt = '头像';
            imgEl.onerror = function () {
                this.remove();
            };
            avatarEl.textContent = '';
            avatarEl.appendChild(imgEl);
        }

        // VIP状态
        const vipLevel = userData.vip_level || 0;
        updateVipStatus(vipLevel, userData.vip_expires_at);

        // 积分
        document.getElementById('userPoints').textContent = userData.points || 0;

        // 签到天数
        const checkinData = JSON.parse(localStorage.getItem('xingyu:checkin') || '{}');
        document.getElementById('checkinDays').textContent = checkinData.total_days || 0;

        // 命理信息 - 从userInfo同步
        updateDestinyInfoFromMain(userInfo);

        // 加载历史记录
        loadHistory();

        // 更新当前主题名称
        updateThemeName();
    }

    // 从主页数据同步命理信息
    function updateDestinyInfoFromMain(userInfo) {
        if (!userInfo || !userInfo.birthDate) {
            // 没有设置出生信息，显示设置提示
            setDestinyEmpty();
            return;
        }

        const birthDate = new Date(userInfo.birthDate);
        const year = birthDate.getFullYear();
        const month = birthDate.getMonth() + 1;
        const day = birthDate.getDate();

        // 计算农历
        let lunarInfo = userInfo.lunarInfo;
        if (!lunarInfo && typeof solarToLunar === 'function') {
            try {
                lunarInfo = solarToLunar(birthDate);
            } catch (e) {
                console.error('农历转换错误:', e);
            }
        }

        // 更新农历生日
        if (lunarInfo) {
            const lunarEl = document.getElementById('destinyLunar');
            lunarEl.classList.remove('destiny-item--empty');
            lunarEl.querySelector('.destiny-item__value').textContent = formatLunarDisplay(lunarInfo);
        }

        // 更新八字（简单显示年柱）
        const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
        const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
        const yearGan = tianGan[(year - 4) % 10];
        const yearZhi = diZhi[(year - 4) % 12];
        const baziEl = document.getElementById('destinyBazi');
        baziEl.classList.remove('destiny-item--empty');
        baziEl.querySelector('.destiny-item__value').textContent = `${yearGan}${yearZhi}年`;

        // 更新星座
        const zodiacEl = document.getElementById('destinyZodiac');
        zodiacEl.classList.remove('destiny-item--empty');
        zodiacEl.querySelector('.destiny-item__value').textContent = getZodiac(month, day);

        // 更新生肖（配生肖印）
        const chineseEl = document.getElementById('destinyChinese');
        chineseEl.classList.remove('destiny-item--empty');
        const zodiacAnimal = getChineseZodiac(year);
        const zodiacValueEl = chineseEl.querySelector('.destiny-item__value');
        if (window.Xingyu && window.Xingyu.Icons) {
            zodiacValueEl.innerHTML =
                window.Xingyu.Icons.seal(window.Xingyu.Icons.zodiacSeal(zodiacAnimal), 'seal-icon--xs') +
                ' ' +
                zodiacAnimal;
        } else {
            zodiacValueEl.textContent = zodiacAnimal;
        }
    }

    // 设置命理信息为空状态
    function setDestinyEmpty() {
        const items = ['destinyLunar', 'destinyBazi', 'destinyZodiac', 'destinyChinese'];
        items.forEach(id => {
            const el = document.getElementById(id);
            el.classList.add('destiny-item--empty');
            el.querySelector('.destiny-item__value').textContent = '未设置';
        });
    }

    // 更新VIP状态
    function updateVipStatus(level, expiresAt) {
        const vipEl = document.getElementById('userVip');
        const bannerEl = document.getElementById('vipBanner');

        if (level > 0) {
            const vipNames = ['', '月卡会员', '季卡会员', '年卡会员'];
            vipEl.textContent = '';
            const vipIcon = document.createElement('span');
            vipIcon.innerHTML = window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : '★';
            vipEl.appendChild(vipIcon);
            const vipName = document.createElement('span');
            vipName.textContent = vipNames[level] || 'VIP会员';
            vipEl.appendChild(vipName);
            vipEl.classList.remove('free');
            bannerEl.style.display = 'none';
        } else {
            vipEl.textContent = '';
            const freeIcon = document.createElement('span');
            freeIcon.innerHTML = window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : '';
            vipEl.appendChild(freeIcon);
            const freeName = document.createElement('span');
            freeName.textContent = '普通用户';
            vipEl.appendChild(freeName);
            vipEl.classList.add('free');
            bannerEl.style.display = 'flex';
        }
    }

    // 更新命理信息（兼容旧格式）
    function updateDestinyInfo(birthData) {
        if (birthData.lunar_date) {
            const lunarEl = document.getElementById('destinyLunar');
            lunarEl.classList.remove('destiny-item--empty');
            lunarEl.querySelector('.destiny-item__value').textContent = birthData.lunar_date;
        }

        if (birthData.bazi) {
            const baziEl = document.getElementById('destinyBazi');
            baziEl.classList.remove('destiny-item--empty');
            baziEl.querySelector('.destiny-item__value').textContent = birthData.bazi;
        }

        if (birthData.zodiac) {
            const zodiacEl = document.getElementById('destinyZodiac');
            zodiacEl.classList.remove('destiny-item--empty');
            zodiacEl.querySelector('.destiny-item__value').textContent = birthData.zodiac;
        }

        if (birthData.chinese_zodiac) {
            const chineseEl = document.getElementById('destinyChinese');
            chineseEl.classList.remove('destiny-item--empty');
            chineseEl.querySelector('.destiny-item__value').textContent = birthData.chinese_zodiac;
        }
    }

    // 加载历史记录 - 使用统一的存储键
    function loadHistory() {
        // 使用与history-module.js相同的存储键
        const history = JSON.parse(localStorage.getItem('xingyu:fortuneHistory') || '[]');
        const listEl = document.getElementById('historyList');
        const countEl = document.getElementById('historyCount');

        countEl.textContent = history.length;

        if (history.length === 0) {
            setSafeHTML(
                listEl,
                `
                <div class="history-empty">
                    <div class="history-empty__icon" data-line-icon="inbox"></div>
                    <div class="history-empty__text">暂无测算记录</div>
                </div>
            `
            );
            return;
        }

        // 只显示最近10条
        const recentHistory = history.slice(0, 10);

        setSafeHTML(
            listEl,
            recentHistory
                .map(
                    item => `
            <div class="history-item" onclick="viewHistory('${item.id}')">
                <div class="history-item__icon history-item__icon--seal">${window.Xingyu && window.Xingyu.Icons && TOOL_ICONS[item.type] ? window.Xingyu.Icons.seal(TOOL_ICONS[item.type], 'seal-icon--sm') : item.typeIcon || ''}</div>
                <div class="history-item__content">
                    <div class="history-item__header">
                        <span class="history-item__title">${item.typeName || TOOL_NAMES[item.type] || '测算'}</span>
                        <span class="history-item__date">${formatDate(item.timestamp)}</span>
                    </div>
                    <div class="history-item__summary">${item.summary || '查看详细结果'}</div>
                </div>
            </div>
        `
                )
                .join('')
        );
    }

    // 格式化日期
    function formatDate(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) return '刚刚';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
        if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;

        return `${date.getMonth() + 1}-${date.getDate()}`;
    }

    // 查看历史详情
    window.viewHistory = function (id) {
        const history = JSON.parse(localStorage.getItem('xingyu:fortuneHistory') || '[]');
        const item = history.find(h => h.id === id);
        if (!item) {
            showToast('记录不存在');
            return;
        }
        // 根据类型跳转到对应的工具页面
        const toolPages = {
            bazi: 'tools/bazi.html',
            tarot: 'tools/tarot.html',
            meihua: 'tools/meihua.html',
            ziwei: 'tools/ziwei.html',
            peach: 'tools/peach.html',
            prayer: 'tools/prayer.html',
            draw: 'tools/draw.html',
            coin: 'tools/coin.html',
            calendar: 'tools/calendar.html',
            stardice: 'tools/stardice.html',
            astrolabe: 'tools/astro-chart.html',
            daily: 'index.html',
            weekly: 'index.html'
        };
        const page = toolPages[item.type];
        if (page) {
            window.location.href = page;
        } else {
            showToast('该工具暂不支持查看详情');
        }
    };

    // 显示用户设置弹窗
    function showUserSetupModal() {
        // 获取当前保存的用户信息
        const userInfo = JSON.parse(localStorage.getItem('xingyu:userInfo') || '{}');

        // 创建弹窗
        const modal = document.createElement('div');
        modal.id = 'userSetupModal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.6);
            backdrop-filter: blur(8px);
            z-index: 1000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            animation: fadeIn 0.3s ease;
        `;

        setSafeHTML(
            modal,
            `
            <div style="
                background: var(--bg-card);
                border: 1px solid var(--glass-border);
                border-radius: 20px;
                padding: 24px;
                width: 100%;
                max-width: 360px;
                max-height: 80vh;
                overflow-y: auto;
            ">
                <h3 style="margin: 0 0 20px; color: var(--text-primary); font-size: 18px; text-align: center;">
                    👤 设置个人信息
                </h3>
                <div style="margin-bottom: 16px;">
                    <label style="display: block; color: var(--text-secondary); font-size: 14px; margin-bottom: 8px;">
                        出生日期
                    </label>
                    <input type="date" id="modalBirthDate" value="${userInfo.birthDate || ''}" style="
                        width: 100%;
                        padding: 12px;
                        border: 1px solid var(--glass-border);
                        border-radius: 10px;
                        background: var(--bg-primary);
                        color: var(--text-primary);
                        font-size: 16px;
                        box-sizing: border-box;
                    ">
                </div>
                <div style="margin-bottom: 16px;">
                    <label style="display: block; color: var(--text-secondary); font-size: 14px; margin-bottom: 8px;">
                        性别
                    </label>
                    <select id="modalGender" style="
                        width: 100%;
                        padding: 12px;
                        border: 1px solid var(--glass-border);
                        border-radius: 10px;
                        background: var(--bg-primary);
                        color: var(--text-primary);
                        font-size: 16px;
                        box-sizing: border-box;
                    ">
                        <option value="女" ${userInfo.gender !== '男' ? 'selected' : ''}>女</option>
                        <option value="男" ${userInfo.gender === '男' ? 'selected' : ''}>男</option>
                    </select>
                </div>
                <div style="margin-bottom: 24px;">
                    <label style="display: block; color: var(--text-secondary); font-size: 14px; margin-bottom: 8px;">
                        出生时辰（可选）
                    </label>
                    <select id="modalBirthHour" style="
                        width: 100%;
                        padding: 12px;
                        border: 1px solid var(--glass-border);
                        border-radius: 10px;
                        background: var(--bg-primary);
                        color: var(--text-primary);
                        font-size: 16px;
                        box-sizing: border-box;
                    ">
                        <option value="" ${userInfo.birthHour === '' || userInfo.birthHour === undefined ? 'selected' : ''}>不知道</option>
                        ${HOUR_NAMES.map((name, i) => `<option value="${i}" ${userInfo.birthHour === i ? 'selected' : ''}>${name}</option>`).join('')}
                    </select>
                </div>
                <div style="display: flex; gap: 12px;">
                    <button onclick="closeUserSetupModal()" style="
                        flex: 1;
                        padding: 14px;
                        border: 1px solid var(--glass-border);
                        border-radius: 12px;
                        background: transparent;
                        color: var(--text-secondary);
                        font-size: 15px;
                        cursor: pointer;
                    ">取消</button>
                    <button onclick="saveUserInfoFromModal()" style="
                        flex: 2;
                        padding: 14px;
                        border: none;
                        border-radius: 12px;
                        background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
                        color: white;
                        font-size: 15px;
                        font-weight: 600;
                        cursor: pointer;
                    ">保存</button>
                </div>
            </div>
        `
        );

        document.body.appendChild(modal);
        modal.addEventListener('click', function (e) {
            if (e.target === modal) closeUserSetupModal();
        });
    }

    // 关闭用户设置弹窗
    window.closeUserSetupModal = function () {
        const modal = document.getElementById('userSetupModal');
        if (modal) modal.remove();
    };

    // 从弹窗保存用户信息
    window.saveUserInfoFromModal = function () {
        const birthDate = document.getElementById('modalBirthDate').value;
        const gender = document.getElementById('modalGender').value;
        const birthHour = document.getElementById('modalBirthHour').value;

        if (!birthDate) {
            alert('请选择出生日期');
            return;
        }

        // 计算农历信息
        let lunarInfo = null;
        try {
            const date = new Date(birthDate);
            if (typeof solarToLunar === 'function') {
                lunarInfo = solarToLunar(date);
            }
        } catch (e) {
            console.error('农历转换错误:', e);
        }

        // 保存用户信息
        const userInfo = {
            birthDate: birthDate,
            gender: gender,
            birthHour: birthHour,
            lunarInfo: lunarInfo,
            savedAt: new Date().toISOString()
        };

        localStorage.setItem('xingyu:userInfo', JSON.stringify(userInfo));

        // 关闭弹窗
        closeUserSetupModal();

        // 重新加载数据
        loadUserData();

        // 显示成功提示
        showToast('信息已保存');
    };

    // 显示提示
    function showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--bg-card);
            color: var(--text-primary);
            padding: 12px 24px;
            border-radius: 20px;
            font-size: 14px;
            z-index: 2000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            animation: slideUp 0.3s ease;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }

    // 添加CSS动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes slideUp {
            from { transform: translateX(-50%) translateY(20px); opacity: 0; }
            to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    // 清空历史
    document.getElementById('clearHistory').addEventListener('click', function (e) {
        e.preventDefault();
        if (confirm('确定要清空所有测算记录吗？')) {
            PRIVACY_STORAGE_KEYS.forEach(k => localStorage.removeItem(k));
            loadHistory();
        }
    });

    // 更新主题名称
    function updateThemeName() {
        if (window.Xingyu && window.Xingyu.Theme) {
            const currentTheme = window.Xingyu.Theme.getCurrentTheme();
            const themes = window.Xingyu.Theme.getAllThemes();
            const theme = themes.find(t => t.id === currentTheme);
            if (theme) {
                document.getElementById('currentThemeName').textContent = theme.name;
            }
        }
    }

    // 监听主题变化
    window.addEventListener('themeChanged', updateThemeName);

    // 退出登录
    document.getElementById('logoutBtn').addEventListener('click', function (e) {
        e.preventDefault();
        if (confirm('确定要退出登录吗？')) {
            // 清除登录态与含生辰/提问内容的隐私数据
            LOGIN_STORAGE_KEYS.forEach(k => localStorage.removeItem(k));
            PRIVACY_STORAGE_KEYS.forEach(k => localStorage.removeItem(k));
            // 清除 Service Worker 运行时缓存（可能残留含登录态的 API 响应）
            if (window.caches && typeof caches.keys === 'function') {
                caches
                    .keys()
                    .then(keys =>
                        Promise.all(keys.filter(k => k.indexOf('xingyu-runtime') === 0).map(k => caches.delete(k)))
                    )
                    .catch(function () {
                        /* 清理失败不阻塞登出 */
                    });
            }
            location.href = 'index.html';
        }
    });

    // 点击用户卡片 - 弹出设置/登录
    document.getElementById('userCard').addEventListener('click', function () {
        showUserSetupModal();
    });

    // 点击命理信息卡片 - 也可以设置
    document.querySelector('.destiny-card').addEventListener('click', function () {
        showUserSetupModal();
    });

    // 监听 storage 变化，自动刷新历史记录
    window.addEventListener('storage', function (e) {
        if (e.key === 'xingyu:fortuneHistory' || e.key === 'xingyu:userInfo') {
            loadUserData();
        }
    });

    // 页面获得焦点时刷新数据
    window.addEventListener('focus', function () {
        loadUserData();
    });

    // 初始化
    document.addEventListener('DOMContentLoaded', loadUserData);
})();
