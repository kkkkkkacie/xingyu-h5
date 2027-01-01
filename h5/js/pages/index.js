/**
 * 星语H5 - 首页脚本
 * @description 首页运势计算、用户信息管理、Service Worker注册
 */

// 页面加载时恢复用户信息
document.addEventListener('DOMContentLoaded', function () {
    try {
        loadUserInfo();
    } catch (error) {
        console.error('[首页] 加载用户信息失败:', error);
        // 重置为输入模式，避免页面卡死
        document.getElementById('fortune-input').style.display = 'block';
        document.getElementById('fortune-result').style.display = 'none';
    }
    setupBirthDateListener();
});

// 工具跳转辅助函数（带用户信息传递）
function navigateToTool(event, url) {
    if (event) event.preventDefault();

    try {
        // 获取用户信息 - 直接从localStorage读取
        let userInfo = null;
        try {
            const stored = localStorage.getItem('xingyu:userInfo');
            if (stored) {
                userInfo = JSON.parse(stored);
            }
        } catch (e) {
            console.error('读取用户信息失败:', e);
        }

        // 构建跳转URL
        if (userInfo && userInfo.birthDate) {
            const params = new URLSearchParams({
                birthDate: userInfo.birthDate,
                gender: userInfo.gender || '女',
                birthHour: userInfo.birthHour || '0',
                autoStart: 'true'
            });
            const targetUrl = url + '?' + params.toString();
            window.location.href = targetUrl;
        } else {
            window.location.href = url;
        }
    } catch (error) {
        console.error('navigateToTool出错:', error);
        window.location.href = url;
    }

    return false;
}

// 设置生日日期监听器
function setupBirthDateListener() {
    const birthDateInput = document.getElementById('birth-date');
    birthDateInput.addEventListener('change', function () {
        updateLunarDisplay();
    });
}

// 更新农历显示
function updateLunarDisplay() {
    const birthDateValue = document.getElementById('birth-date').value;
    const lunarDisplay = document.getElementById('lunar-date-display');
    const lunarText = document.getElementById('lunar-date-text');

    if (!birthDateValue) {
        lunarDisplay.style.display = 'none';
        return;
    }

    try {
        const birthDate = new Date(birthDateValue);
        const lunarInfo = solarToLunar(birthDate);

        lunarText.textContent = formatLunarDisplay(lunarInfo);
        lunarDisplay.style.display = 'block';
    } catch (e) {
        console.error('农历转换错误:', e);
        lunarText.textContent = '转换中...';
    }
}

// 加载用户信息
function loadUserInfo() {
    const userInfo = getData('userInfo');
    if (userInfo) {
        document.getElementById('birth-date').value = userInfo.birthDate || '';
        document.getElementById('gender').value = userInfo.gender || '女';
        document.getElementById('birth-hour').value = userInfo.birthHour || '';

        document.getElementById('fortune-input').style.display = 'none';
        showDailyFortune(userInfo);
    }
}

// 保存用户信息（带安全验证）
function saveUserInfo() {
    const birthDate = document.getElementById('birth-date').value;
    const gender = document.getElementById('gender').value;
    const birthHour = document.getElementById('birth-hour').value;

    const validation = validateUserInfo({
        birthDate: birthDate,
        gender: gender,
        birthHour: birthHour
    });

    if (!validation.valid) {
        showToast(validation.errors[0], 'warning');
        return;
    }

    // 计算农历信息
    let lunarInfo = null;
    try {
        const date = new Date(birthDate);
        lunarInfo = solarToLunar(date);
    } catch (e) {
        console.error('农历转换错误:', e);
    }

    const userInfo = {
        birthDate: birthDate,
        gender: gender,
        birthHour: birthHour,
        lunarInfo: lunarInfo,
        savedAt: new Date().toISOString()
    };

    saveData('userInfo', userInfo);

    document.getElementById('fortune-input').style.display = 'none';
    showDailyFortune(userInfo);
}

// 更新保存状态提示
function updateSaveStatus(message) {
    const statusEl = document.getElementById('save-status');
    statusEl.textContent = message;
    statusEl.style.color = 'var(--primary-light)';
}

// 显示今日运势
function showDailyFortune(userInfo) {
    try {
        const birthDate = new Date(userInfo.birthDate);
        if (isNaN(birthDate.getTime())) {
            // 出生日期无效，重置
            document.getElementById('fortune-input').style.display = 'block';
            return;
        }
        const today = new Date();

        const dailyFortune = calcDailyFortune(birthDate, today);

        const resultDiv = document.getElementById('fortune-result');
        resultDiv.style.display = 'block';

        const fortuneDate = formatDate(today, 'YYYY年MM月DD日');

        const lunarDisplay = userInfo.lunarInfo ? formatLunarDisplay(userInfo.lunarInfo) : '';
        const hourDisplay =
            userInfo.birthHour !== ''
                ? ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'][
                      parseInt(userInfo.birthHour)
                  ]
                : '';

        setSafeHTML(
            resultDiv,
            `
            <div class="fortune-result" style="text-align:center;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem;">
                    <h3 style="margin:0;color:var(--text-primary);font-size:1rem;">📅 ${fortuneDate}</h3>
                    <button onclick="editUserInfo()" class="btn button--secondary" style="padding:0.3rem 0.6rem;font-size:0.75rem;"><span data-line-icon="edit" aria-hidden="true"></span> 修改</button>
                </div>
                <div style="font-size:2.5rem;font-weight:700;color:var(--accent-color);margin:0.3rem 0;">${dailyFortune.overallScore}分</div>
                <div style="font-size:1.1rem;color:var(--primary-light);margin-bottom:1rem;">${dailyFortune.stars}</div>
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.5rem;margin-bottom:1rem;">
                    ${Object.values(dailyFortune.categories)
                        .map(
                            cat => `
                        <div style="background:var(--glass-bg);padding:0.6rem;border-radius:var(--radius-md);">
                            <div class="fortune-cat-icon">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line(cat.icon) : ''}</div>
                            <div style="font-size:0.75rem;color:var(--text-secondary);">${cat.name}</div>
                            <div style="font-size:1rem;font-weight:600;color:var(--text-primary);">${cat.score}</div>
                        </div>
                    `
                        )
                        .join('')}
                </div>
                <div style="background:var(--glass-bg);padding:0.8rem;border-radius:var(--radius-md);margin-bottom:1rem;">
                    <div style="display:flex;justify-content:space-around;">
                        <span>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('star') : ''} ${dailyFortune.lucky.color}</span>
                        <span>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('hash') : ''} ${dailyFortune.lucky.number}</span>
                        <span>${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('compass') : ''} ${dailyFortune.lucky.direction}</span>
                    </div>
                </div>
                <div class="fortune-advice" style="background:linear-gradient(135deg,rgba(var(--primary-rgb),0.1),rgba(var(--accent-rgb),0.1));padding:0.8rem;border-radius:var(--radius-md);">
                    <p style="margin:0;color:var(--text-primary);font-size:0.9rem;">${window.Xingyu && window.Xingyu.Icons ? window.Xingyu.Icons.line('info') : ''} ${getOverallAdvice(dailyFortune.overallScore)}</p>
                </div>
                <div style="margin-top:0.8rem;padding-top:0.8rem;border-top:1px solid var(--glass-border);font-size:0.8rem;color:var(--text-muted);">
                    <span>${dailyFortune.zodiac}</span> · <span>${dailyFortune.chineseZodiac}</span>
                    ${lunarDisplay ? ` · <span>${lunarDisplay}</span>` : ''}
                    ${hourDisplay ? ` · <span>${hourDisplay}生</span>` : ''}
                </div>
            </div>
        `
        );

        resultDiv.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('[首页] 显示运势失败:', error);
        document.getElementById('fortune-input').style.display = 'block';
        document.getElementById('fortune-result').style.display = 'none';
    }
}

// 编辑用户信息
function editUserInfo() {
    document.getElementById('fortune-input').style.display = 'block';
    document.getElementById('fortune-result').style.display = 'none';
    document.getElementById('fortune-input').scrollIntoView({ behavior: 'smooth' });
}

function getOverallAdvice(score) {
    if (score >= 85) return '运势大好，把握机遇！';
    if (score >= 70) return '运势良好，积极进取！';
    if (score >= 55) return '运势平稳，保持稳定！';
    if (score >= 40) return '运势一般，谨慎行事！';
    return '运势低迷，韬光养晦！';
}

// Service Worker 注册 (PWA离线支持)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('/sw.js')
            .then(registration => {
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // 新版本可用，可提示用户刷新
                        }
                    });
                });
            })
            .catch(error => {
                // SW注册失败，不影响正常使用
            });
    });
}
