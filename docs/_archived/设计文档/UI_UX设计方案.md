# 星语App 商业化UI/UX设计方案

> **设计版本**: v2.0
> **设计类型**: 商业化UI设计规范
> **制定时间**: 2026-03-12
> **设计目标**: 提升付费转化率至3%+

---

## 📐 Part 1: 设计系统规范

### 1.1 色彩系统（商业化扩展）

```css
/* ========== 商业化色彩系统 ========== */
:root {
  /* 会员等级色 */
  --vip-bronze: #CD7F32;    /* 青铜会员 */
  --vip-silver: #C0C0C0;    /* 白银会员 */
  --vip-gold: #FFD700;      /* 黄金会员 */
  --vip-platinum: #E5E4E2;  /* 铂金会员 */
  --vip-diamond: #B9F2FF;   /* 钻石会员 */

  /* 商业化功能色 */
  --premium-bg: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --premium-border: #FFD700;
  --premium-glow: rgba(255, 215, 0, 0.3);
  --lock-overlay: rgba(0, 0, 0, 0.6);

  /* 付费行动色 */
  --cta-primary: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
  --cta-secondary: linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%);
  --cta-urgent: linear-gradient(135deg, #FA709A 0%, #FEE140 100%);

  /* 状态标识色 */
  --badge-new: #FF4757;
  --badge-hot: #FFA502;
  --badge-vip: #FFD700;
  --badge-sale: #FF6348;
  --badge-limited: #9B59B6;

  /* 价格色 */
  --price-original: #95A5A6;
  --price-current: #E74C3C;
  --price-save: #27AE60;
  --price-free: #2ECC71;

  /* 货币色 */
  --coin-gold: linear-gradient(135deg, #F7D794 0%, #F5CD79 100%);
  --coin-silver: linear-gradient(135deg, #D7DDE8 0%, #757F9A 100%);
}
```

### 1.2 商业化组件库

```typescript
/* ========== TypeScript组件接口 ========== */

// VIP徽章组件
interface VIPBadgeProps {
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
}

// 价格标签组件
interface PriceTagProps {
  original: number;
  current: number;
  currency?: string;
  showSave?: boolean;
  size?: 'sm' | 'md' | 'lg';
  strikeOriginal?: boolean;
}

// 付费锁卡片组件
interface PremiumLockCardProps {
  title: string;
  description: string;
  price: number;
  currency?: string;
  previewContent?: React.ReactNode;
  unlockAction: () => void;
  tier?: 'paid' | 'vip';
  features?: string[];
}

// 限时优惠横幅
interface PromoBannerProps {
  type: 'new-user' | 'limited-time' | 'flash-sale' | 'seasonal';
  title: string;
  description: string;
  ctaText: string;
  endTime?: Date;
  onDismiss?: () => void;
  onAction: () => void;
}

// 新功能标识
interface NewFeatureBadgeProps {
  text?: string;
  type?: 'new' | 'hot' | 'vip' | 'sale' | 'limited';
  pulse?: boolean;
  glow?: boolean;
}
```

---

## 💎 Part 2: VIP会员UI组件设计

### 2.1 VIP徽章组件

```tsx
// frontend/src/components/VIPBadge.tsx
import React from 'react';

interface VIPBadgeProps {
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
}

const VIPBadge: React.FC<VIPBadgeProps> = ({
  tier,
  size = 'md',
  showLabel = true,
  animated = true
}) => {
  const sizeStyles = {
    sm: { width: '20px', height: '20px', fontSize: '10px' },
    md: { width: '28px', height: '28px', fontSize: '12px' },
    lg: { width: '36px', height: '36px', fontSize: '14px' }
  };

  const tierConfig = {
    bronze: {
      emoji: '🥉',
      color: '#CD7F32',
      gradient: 'linear-gradient(135deg, #CD7F32 0%, #B87333 100%)',
      label: '青铜会员'
    },
    silver: {
      emoji: '🥈',
      color: '#C0C0C0',
      gradient: 'linear-gradient(135deg, #C0C0C0 0%, #A8A8A8 100%)',
      label: '白银会员'
    },
    gold: {
      emoji: '🥇',
      color: '#FFD700',
      gradient: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
      label: '黄金会员'
    },
    platinum: {
      emoji: '💎',
      color: '#E5E4E2',
      gradient: 'linear-gradient(135deg, #E5E4E2 0%, #BCC6CC 100%)',
      label: '铂金会员'
    },
    diamond: {
      emoji: '👑',
      color: '#B9F2FF',
      gradient: 'linear-gradient(135deg, #B9F2FF 0%, #64B5F6 100%)',
      label: '钻石会员'
    }
  };

  const config = tierConfig[tier];

  return (
    <div
      className={`vip-badge vip-${tier} ${size} ${animated ? 'animate-pulse-glow' : ''}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'sm' ? '4px' : size === 'md' ? '6px' : '8px',
        padding: size === 'sm' ? '2px 6px' : size === 'md' ? '4px 8px' : '6px 12px',
        borderRadius: '20px',
        background: config.gradient,
        boxShadow: `0 2px 8px ${config.color}40`,
        border: `1px solid ${config.color}80`,
        ...sizeStyles[size]
      }}
    >
      <span className="vip-emoji">{config.emoji}</span>
      {showLabel && (
        <span
          className="vip-label"
          style={{
            color: '#fff',
            fontWeight: '600',
            fontSize: sizeStyles[size].fontSize,
            textShadow: '0 1px 2px rgba(0,0,0,0.2)'
          }}
        >
          {config.label}
        </span>
      )}
    </div>
  );
};

export default VIPBadge;
```

### 2.2 价格标签组件

```tsx
// frontend/src/components/PriceTag.tsx
import React from 'react';

interface PriceTagProps {
  original: number;
  current: number;
  currency?: string;
  showSave?: boolean;
  size?: 'sm' | 'md' | 'lg';
  strikeOriginal?: boolean;
  period?: string;
}

const PriceTag: React.FC<PriceTagProps> = ({
  original,
  current,
  currency = '¥',
  showSave = true,
  size = 'md',
  strikeOriginal = true,
  period = ''
}) => {
  const save = original - current;
  const savePercent = Math.round((save / original) * 100);

  const sizeStyles = {
    sm: {
      current: 'text-xl',
      original: 'text-sm',
      save: 'text-xs'
    },
    md: {
      current: 'text-3xl',
      original: 'text-lg',
      save: 'text-sm'
    },
    lg: {
      current: 'text-5xl',
      original: 'text-2xl',
      save: 'text-base'
    }
  };

  return (
    <div className={`price-tag price-${size}`}>
      {/* 当前价格 */}
      <div className="price-current-wrapper">
        <span className="price-currency">{currency}</span>
        <span className={`price-current ${sizeStyles[size].current}`}>
          {current}
        </span>
        {period && (
          <span className="price-period">/{period}</span>
        )}
      </div>

      {/* 原价 */}
      {original > current && strikeOriginal && (
        <div className={`price-original ${sizeStyles[size].original}`}>
          <span className="price-currency">{currency}</span>
          <span className="price-value line-through">{original}</span>
        </div>
      )}

      {/* 优惠标签 */}
      {showSave && save > 0 && (
        <div className={`price-save ${sizeStyles[size].save}`}>
          <span className="save-badge">
            省{currency}{save} ({savePercent}% off)
          </span>
        </div>
      )}
    </div>
  );
};

export default PriceTag;
```

```css
/* PriceTag 组件样式 */
.price-tag {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.price-current-wrapper {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.price-currency {
  font-size: 0.7em;
  color: #E74C3C;
  font-weight: 600;
}

.price-current {
  color: #E74C3C;
  font-weight: 700;
  line-height: 1;
}

.price-period {
  font-size: 0.5em;
  color: #95A5A6;
  font-weight: 400;
}

.price-original {
  display: flex;
  align-items: baseline;
  gap: 2px;
  color: #95A5A6;
}

.price-value.line-through {
  text-decoration: line-through;
}

.price-save {
  margin-top: 4px;
}

.save-badge {
  display: inline-block;
  padding: 2px 8px;
  background: linear-gradient(135deg, #27AE60 0%, #2ECC71 100%);
  color: white;
  border-radius: 12px;
  font-weight: 600;
  box-shadow: 0 2px 4px rgba(39, 174, 96, 0.3);
}
```

### 2.3 付费锁卡片组件

```tsx
// frontend/src/components/PremiumLockCard.tsx
import React from 'react';

interface PremiumLockCardProps {
  title: string;
  description: string;
  price?: number;
  currency?: string;
  previewContent?: React.ReactNode;
  unlockAction: () => void;
  tier?: 'paid' | 'vip';
  features?: string[];
  badge?: 'new' | 'hot' | 'vip';
}

const PremiumLockCard: React.FC<PremiumLockCardProps> = ({
  title,
  description,
  price,
  currency = '¥',
  previewContent,
  unlockAction,
  tier = 'vip',
  features = [],
  badge
}) => {
  const tierConfig = {
    vip: {
      bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderColor: '#FFD700',
      btnText: '立即开通VIP',
      icon: '👑'
    },
    paid: {
      bg: 'linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%)',
      borderColor: '#4FACFE',
      btnText: '解锁功能',
      icon: '💎'
    }
  };

  const config = tierConfig[tier];

  return (
    <div className="premium-lock-card">
      {/* 头部 */}
      <div className="lock-card-header">
        {badge && (
          <span className={`feature-badge badge-${badge}`}>
            {badge === 'new' && '🎉 新功能'}
            {badge === 'hot' && '🔥 热门'}
            {badge === 'vip' && '💎 VIP专享'}
          </span>
        )}
        <div className="lock-icon">{config.icon}</div>
        <h3 className="lock-title">{title}</h3>
        <p className="lock-description">{description}</p>
      </div>

      {/* 预览内容（模糊） */}
      {previewContent && (
        <div className="lock-preview">
          <div className="preview-overlay">
            <div className="lock-icon-large">🔒</div>
            <p className="preview-text">该功能为{tier === 'vip' ? 'VIP会员' : '付费功能'}</p>
          </div>
          <div className="preview-content blurred">
            {previewContent}
          </div>
        </div>
      )}

      {/* 功能列表 */}
      {features.length > 0 && (
        <div className="lock-features">
          <h4>功能亮点</h4>
          <ul>
            {features.map((feature, index) => (
              <li key={index}>
                <span className="check-icon">✓</span>
                {feature}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 底部行动 */}
      <div className="lock-card-footer">
        {price !== undefined && (
          <div className="lock-price">
            <span className="price-currency">{currency}</span>
            <span className="price-value">{price}</span>
          </div>
        )}
        <button
          className="unlock-btn"
          onClick={unlockAction}
          style={{
            background: config.bg,
            borderColor: config.borderColor
          }}
        >
          {config.btnText}
        </button>
      </div>
    </div>
  );
};

export default PremiumLockCard;
```

```css
/* PremiumLockCard 组件样式 */
.premium-lock-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 24px;
  position: relative;
  overflow: hidden;
}

.lock-card-header {
  text-align: center;
  margin-bottom: 20px;
}

.feature-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 12px;
}

.badge-new {
  background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
  color: white;
}

.badge-hot {
  background: linear-gradient(135deg, #FA709A 0%, #FEE140 100%);
  color: white;
}

.badge-vip {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: white;
}

.lock-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.lock-title {
  font-size: 24px;
  font-weight: 700;
  color: white;
  margin-bottom: 8px;
}

.lock-description {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.lock-preview {
  position: relative;
  margin-bottom: 20px;
  border-radius: 16px;
  overflow: hidden;
  min-height: 200px;
}

.preview-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.lock-icon-large {
  font-size: 64px;
  margin-bottom: 16px;
}

.preview-text {
  font-size: 18px;
  color: white;
  text-align: center;
  padding: 0 20px;
}

.preview-content.blurred {
  filter: blur(8px);
  user-select: none;
  pointer-events: none;
}

.lock-features {
  margin-bottom: 20px;
}

.lock-features h4 {
  font-size: 16px;
  color: white;
  margin-bottom: 12px;
}

.lock-features ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.lock-features li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.check-icon {
  color: #2ECC71;
  font-weight: bold;
}

.lock-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.lock-price {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.price-currency {
  font-size: 16px;
  color: #E74C3C;
  font-weight: 600;
}

.price-value {
  font-size: 32px;
  color: #E74C3C;
  font-weight: 700;
}

.unlock-btn {
  flex: 1;
  padding: 14px 24px;
  border: 2px solid;
  border-radius: 16px;
  color: white;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.unlock-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
}

.unlock-btn:active {
  transform: translateY(0);
}
```

### 2.4 限时优惠横幅组件

```tsx
// frontend/src/components/PromoBanner.tsx
import React, { useState, useEffect } from 'react';

interface PromoBannerProps {
  type: 'new-user' | 'limited-time' | 'flash-sale' | 'seasonal';
  title: string;
  description: string;
  ctaText: string;
  endTime?: Date;
  onDismiss?: () => void;
  onAction: () => void;
}

const PromoBanner: React.FC<PromoBannerProps> = ({
  type,
  title,
  description,
  ctaText,
  endTime,
  onDismiss,
  onAction
}) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!endTime) return;

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const distance = endTime.getTime() - now;

      if (distance < 0) {
        setTimeLeft('已结束');
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${days}天${hours}时${minutes}分${seconds}秒`);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  const bannerConfig = {
    'new-user': {
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      icon: '🎁',
      bgColor: 'rgba(102, 126, 234, 0.1)'
    },
    'limited-time': {
      gradient: 'linear-gradient(135deg, #FA709A 0%, #FEE140 100%)',
      icon: '⏰',
      bgColor: 'rgba(250, 112, 154, 0.1)'
    },
    'flash-sale': {
      gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)',
      icon: '⚡',
      bgColor: 'rgba(255, 107, 107, 0.1)'
    },
    'seasonal': {
      gradient: 'linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%)',
      icon: '🎉',
      bgColor: 'rgba(79, 172, 254, 0.1)'
    }
  };

  const config = bannerConfig[type];

  return (
    <div className="promo-banner" style={{ background: config.bgColor }}>
      <div className="banner-content">
        <div className="banner-icon">{config.icon}</div>
        <div className="banner-text">
          <h3 className="banner-title">{title}</h3>
          <p className="banner-description">{description}</p>
          {endTime && (
            <div className="banner-timer">
              <span className="timer-label">剩余时间:</span>
              <span className="timer-value">{timeLeft}</span>
            </div>
          )}
        </div>
      </div>
      <div className="banner-actions">
        <button
          className="banner-cta"
          style={{ background: config.gradient }}
          onClick={onAction}
        >
          {ctaText}
        </button>
        {onDismiss && (
          <button className="banner-dismiss" onClick={onDismiss}>
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

export default PromoBanner;
```

```css
/* PromoBanner 组件样式 */
.promo-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-radius: 16px;
  margin-bottom: 20px;
  position: relative;
  overflow: hidden;
}

.promo-banner::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.1),
    transparent
  );
  animation: shimmer 3s infinite;
}

@keyframes shimmer {
  0% { left: -100%; }
  100% { left: 100%; }
}

.banner-content {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.banner-icon {
  font-size: 48px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.banner-text {
  flex: 1;
}

.banner-title {
  font-size: 18px;
  font-weight: 700;
  color: white;
  margin-bottom: 4px;
}

.banner-description {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 8px;
}

.banner-timer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.timer-label {
  color: rgba(255, 255, 255, 0.7);
}

.timer-value {
  color: #FEE140;
  font-weight: 700;
  font-family: 'Courier New', monospace;
}

.banner-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.banner-cta {
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  color: white;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.banner-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.banner-dismiss {
  width: 32px;
  height: 32px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.6);
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.banner-dismiss:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

@media (max-width: 768px) {
  .promo-banner {
    flex-direction: column;
    gap: 16px;
  }

  .banner-content {
    flex-direction: column;
    text-align: center;
  }

  .banner-actions {
    width: 100%;
  }

  .banner-cta {
    flex: 1;
  }
}
```

---

## 🏠 Part 3: 首页商业化布局设计

### 3.1 首页结构重组

```tsx
// frontend/src/pages/HomePage.tsx (商业化版本)
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import VIPBadge from '../components/VIPBadge';
import PriceTag from '../components/PriceTag';
import PremiumLockCard from '../components/PremiumLockCard';
import PromoBanner from '../components/PromoBanner';

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [showVIPModal, setShowVIPModal] = useState(false);

  const isVIP = user?.vip_expires_at && new Date(user.vip_expires_at) > new Date();

  return (
    <div className="home-page">
      {/* 顶部用户信息 */}
      <header className="home-header">
        <div className="user-info">
          <div className="user-avatar">
            <img src={user?.avatar_url || '/default-avatar.png'} alt="avatar" />
            {isVIP && <VIPBadge tier="gold" size="sm" />}
          </div>
          <div className="user-details">
            <h2>欢迎回来，{user?.nickname || '用户'}</h2>
            <div className="user-level">
              <span className="level-badge">Lv.{user?.level || 1}</span>
              <span className="level-title">{getLevelTitle(user?.level || 1)}</span>
            </div>
          </div>
        </div>
        <div className="header-actions">
          <button className="notification-btn">🔔</button>
          {!isVIP && (
            <button
              className="vip-btn"
              onClick={() => setShowVIPModal(true)}
            >
              💎 开通VIP
            </button>
          )}
        </div>
      </header>

      {/* 新人优惠横幅 */}
      {!user?.has_purchased && (
        <PromoBanner
          type="new-user"
          title="🎁 新人专享礼包"
          description="7天VIP体验卡 + 50星币"
          ctaText="立即领取 ¥6.9"
          onAction={() => setShowVIPModal(true)}
        />
      )}

      {/* 今日运势卡片 */}
      <section className="daily-fortune-section">
        <div className="section-header">
          <h2>📅 今日运势</h2>
          <button className="view-all-btn">查看详情 →</button>
        </div>
        <div className="fortune-card">
          <div className="fortune-score">
            <div className="score-value">85</div>
            <div className="score-stars">★★★★☆</div>
          </div>
          <div className="fortune-details">
            <div className="fortune-item">
              <span className="item-icon">💕</span>
              <span className="item-label">爱情</span>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '80%' }}></div>
              </div>
              <span className="item-score">80</span>
            </div>
            <div className="fortune-item">
              <span className="item-icon">💼</span>
              <span className="item-label">事业</span>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '90%' }}></div>
              </div>
              <span className="item-score">90</span>
            </div>
            <div className="fortune-item">
              <span className="item-icon">💰</span>
              <span className="item-label">财运</span>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '85%' }}></div>
              </div>
              <span className="item-score">85</span>
            </div>
          </div>
        </div>
      </section>

      {/* 命理工具网格 */}
      <section className="tools-section">
        <div className="section-header">
          <h2>🔮 命理工具</h2>
          <span className="tool-count">16种工具</span>
        </div>
        <div className="tools-grid">
          {/* 第一行：核心工具 */}
          <ToolCard
            icon="⭐"
            name="星座运势"
            badge="new"
            gradient="indigo"
            onClick={() => navigateTo('zodiac')}
          />
          <ToolCard
            icon="🐲"
            name="生肖运势"
            badge="new"
            gradient="red"
            onClick={() => navigateTo('chinese-zodiac')}
          />
          <ToolCard
            icon="🩸"
            name="血型运势"
            badge="new"
            gradient="green"
            onClick={() => navigateTo('blood-type')}
          />
          <ToolCard
            icon="🃏"
            name="塔罗占卜"
            gradient="purple"
            onClick={() => navigateTo('tarot')}
          />

          {/* 第二行：传统命理 */}
          <ToolCard
            icon="☯️"
            name="紫微斗数"
            gradient="blue"
            onClick={() => navigateTo('astrolabe')}
          />
          <ToolCard
            icon="💕"
            name="八字合婚"
            gradient="pink"
            onClick={() => navigateTo('marriage')}
          />
          <ToolCard
            icon="📊"
            name="每周一测"
            gradient="cyan"
            onClick={() => navigateTo('weekly')}
          />
          <ToolCard
            icon="📝"
            name="姓名测试"
            badge="hot"
            lockType="paid"
            price={3}
            onClick={() => showPaymentModal('name_test')}
          />

          {/* 第三行：数字测算 */}
          <ToolCard
            icon="📱"
            name="手机号测算"
            badge="new"
            lockType="paid"
            price={3}
            onClick={() => showPaymentModal('phone_test')}
          />
          <ToolCard
            icon="🔢"
            name="幸运数字"
            lockType="paid"
            price={3}
            onClick={() => showPaymentModal('lucky_number')}
          />
          <ToolCard
            icon="🎱"
            name="号码吉凶"
            lockType="paid"
            price={3}
            onClick={() => showPaymentModal('number_fortune')}
          />
          <ToolCard
            icon="⚡"
            name="每日能量"
            lockType="vip"
            onClick={() => showVIPModal('daily_energy')}
          />

          {/* 第四行：高级功能 */}
          <ToolCard
            icon="🌙"
            name="月亮星座"
            lockType="vip"
            comingSoon
          />
          <ToolCard
            icon="⬆️"
            name="上升星座"
            lockType="vip"
            comingSoon
          />
          <ToolCard
            icon="🪐"
            name="金星星座"
            lockType="vip"
            comingSoon
          />
          <ToolCard
            icon="➕"
            name="更多工具"
            action="expand"
            onClick={() => navigateTo('tools')}
          />
        </div>
      </section>

      {/* VIP会员专区 */}
      {!isVIP && (
        <section className="vip-section">
          <div className="section-header">
            <h2>👑 VIP会员尊享</h2>
            <span className="vip-count">1,280人已开通</span>
          </div>
          <div className="vip-card-grid">
            <VIPCard
              tier="trial"
              name="体验卡"
              duration="7天"
              originalPrice={16.9}
              currentPrice={6.9}
              features={[
                '全功能体验',
                'AI解读每日3次',
                '无限历史记录',
                '50星币赠送'
              ]}
              recommended={false}
              onPurchase={() => handlePurchase('trial')}
            />
            <VIPCard
              tier="monthly"
              name="月度会员"
              duration="1个月"
              originalPrice={28}
              currentPrice={18}
              features={[
                '全功能解锁',
                'AI解读每日10次',
                '无限历史记录',
                '100星币赠送',
                '去除广告'
              ]}
              recommended={false}
              onPurchase={() => handlePurchase('monthly')}
            />
            <VIPCard
              tier="quarterly"
              name="季度会员"
              duration="3个月"
              originalPrice={68}
              currentPrice={48}
              features={[
                '月度会员全部权益',
                '赠送15天',
                '500星币赠送',
                '优先客服支持',
                '专属测试报告'
              ]}
              recommended={true}
              onPurchase={() => handlePurchase('quarterly')}
            />
            <VIPCard
              tier="yearly"
              name="年度会员"
              duration="12个月"
              originalPrice={216}
              currentPrice={128}
              features={[
                '季度会员全部权益',
                '赠送2个月',
                '2000星币赠送',
                '专家咨询8折',
                '独家命理课程',
                '线下活动优先权'
              ]}
              recommended={false}
              badge="超值"
              onPurchase={() => handlePurchase('yearly')}
            />
          </div>
        </section>
      )}

      {/* 专家咨询 */}
      <section className="expert-section">
        <div className="section-header">
          <h2>👨‍🏫 专家咨询</h2>
          <button className="view-all-btn">全部专家 →</button>
        </div>
        <div className="expert-list">
          <ExpertCard
            name="玄云大师"
            rating={5}
            specialty="紫微斗数"
            price={68}
            consultCount={1280}
            avatar="/expert1.jpg"
            onBook={() => bookConsultation('expert1')}
          />
          <ExpertCard
            name="命理达人"
            rating={4}
            specialty="八字合婚"
            price={88}
            consultCount={856}
            avatar="/expert2.jpg"
            onBook={() => bookConsultation('expert2')}
          />
          <ExpertCard
            name="风水名师"
            rating={5}
            specialty="姓名测试"
            price={98}
            consultCount={2341}
            avatar="/expert3.jpg"
            onBook={() => bookConsultation('expert3')}
          />
        </div>
      </section>
    </div>
  );
};

// 工具卡片组件
interface ToolCardProps {
  icon: string;
  name: string;
  badge?: 'new' | 'hot' | 'vip';
  gradient?: string;
  lockType?: 'free' | 'paid' | 'vip';
  price?: number;
  comingSoon?: boolean;
  action?: 'expand';
  onClick: () => void;
}

const ToolCard: React.FC<ToolCardProps> = ({
  icon,
  name,
  badge,
  gradient = 'purple',
  lockType = 'free',
  price,
  comingSoon,
  action,
  onClick
}) => {
  const gradientStyles = {
    indigo: 'from-indigo-500/20 to-blue-500/20 border-indigo-400/30 hover:border-indigo-400/50',
    red: 'from-red-500/20 to-orange-500/20 border-red-400/30 hover:border-red-400/50',
    green: 'from-green-500/20 to-teal-500/20 border-green-400/30 hover:border-green-400/50',
    purple: 'from-purple-500/20 to-pink-500/20 border-purple-400/30 hover:border-purple-400/50',
    blue: 'from-blue-500/20 to-purple-500/20 border-blue-400/30 hover:border-blue-400/50',
    pink: 'from-pink-500/20 to-rose-500/20 border-pink-400/30 hover:border-pink-400/50',
    cyan: 'from-cyan-500/20 to-blue-500/20 border-cyan-400/30 hover:border-cyan-400/50',
    orange: 'from-orange-500/20 to-amber-500/20 border-orange-400/30 hover:border-orange-400/50',
  };

  const lockIcons = {
    free: '',
    paid: '💎',
    vip: '🔒'
  };

  return (
    <button
      className={`tool-card ${lockType} ${comingSoon ? 'coming-soon' : ''}`}
      onClick={onClick}
    >
      {/* 功能标签 */}
      {badge && (
        <div className={`tool-badge badge-${badge}`}>
          {badge === 'new' && '新'}
          {badge === 'hot' && '热门'}
          {badge === 'vip' && 'VIP'}
        </div>
      )}

      {/* 锁定标识 */}
      {lockType !== 'free' && (
        <div className="tool-lock">{lockIcons[lockType]}</div>
      )}

      {/* 工具图标 */}
      <div className="tool-icon">{icon}</div>

      {/* 工具名称 */}
      <div className="tool-name">{name}</div>

      {/* 价格显示 */}
      {price && !comingSoon && (
        <div className="tool-price">¥{price}</div>
      )}

      {/* 即将推出 */}
      {comingSoon && (
        <div className="tool-status">即将推出</div>
      )}

      {/* 展开标识 */}
      {action === 'expand' && (
        <div className="tool-expand">→</div>
      )}
    </button>
  );
};

// VIP卡片组件
interface VIPCardProps {
  tier: 'trial' | 'monthly' | 'quarterly' | 'yearly';
  name: string;
  duration: string;
  originalPrice: number;
  currentPrice: number;
  features: string[];
  recommended?: boolean;
  badge?: string;
  onPurchase: () => void;
}

const VIPCard: React.FC<VIPCardProps> = ({
  tier,
  name,
  duration,
  originalPrice,
  currentPrice,
  features,
  recommended,
  badge,
  onPurchase
}) => {
  const tierConfig = {
    trial: { gradient: 'from-gray-600 to-gray-700', accent: '#9CA3AF' },
    monthly: { gradient: 'from-blue-600 to-blue-700', accent: '#3B82F6' },
    quarterly: { gradient: 'from-purple-600 to-pink-600', accent: '#8B5CF6' },
    yearly: { gradient: 'from-yellow-500 to-orange-500', accent: '#F59E0B' }
  };

  const config = tierConfig[tier];
  const save = originalPrice - currentPrice;
  const savePercent = Math.round((save / originalPrice) * 100);

  return (
    <div className={`vip-card ${recommended ? 'recommended' : ''}`}>
      {badge && (
        <div className="vip-badge">{badge}</div>
      )}
      {recommended && (
        <div className="recommended-badge">推荐</div>
      )}

      <div className="vip-header" style={{ background: config.gradient }}>
        <h3 className="vip-name">{name}</h3>
        <p className="vip-duration">{duration}</p>
      </div>

      <div className="vip-pricing">
        <PriceTag
          original={originalPrice}
          current={currentPrice}
          showSave={true}
        />
      </div>

      <div className="vip-features">
        {features.map((feature, index) => (
          <div key={index} className="vip-feature">
            <span className="feature-check">✓</span>
            <span className="feature-text">{feature}</span>
          </div>
        ))}
      </div>

      <button
        className="vip-purchase-btn"
        style={{ background: config.gradient }}
        onClick={onPurchase}
      >
        立即开通
      </button>
    </div>
  );
};

export default HomePage;
```

### 3.2 工具卡片样式

```css
/* ToolCard 组件样式 */
.tool-card {
  position: relative;
  padding: 16px;
  border-radius: 16px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.tool-card:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.3);
}

.tool-card.paid {
  border-color: rgba(255, 215, 0, 0.3);
}

.tool-card.vip {
  border-color: rgba(255, 215, 0, 0.3);
  background: rgba(255, 215, 0, 0.05);
}

.tool-card.coming-soon {
  opacity: 0.5;
  cursor: not-allowed;
}

.tool-card.coming-soon:hover {
  transform: none;
}

.tool-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 700;
  color: white;
  animation: pulse 2s infinite;
}

.badge-new {
  background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
}

.badge-hot {
  background: linear-gradient(135deg, #FA709A 0%, #FEE140 100%);
}

.badge-vip {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
}

.tool-lock {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 16px;
}

.tool-icon {
  font-size: 32px;
  animation: jelly 0.6s ease;
}

.tool-name {
  font-size: 12px;
  font-weight: 500;
  color: white;
  text-align: center;
}

.tool-price {
  font-size: 14px;
  font-weight: 700;
  color: #E74C3C;
}

.tool-status {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.5);
}

.tool-expand {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.5);
}

/* VIPCard 组件样式 */
.vip-card {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.vip-card.recommended {
  border: 2px solid #FFD700;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.3);
}

.vip-card:hover {
  transform: translateY(-4px);
}

.vip-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  background: linear-gradient(135deg, #27AE60 0%, #2ECC71 100%);
  color: white;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.recommended-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 12px;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: white;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.vip-header {
  padding: 24px;
  text-align: center;
}

.vip-name {
  font-size: 24px;
  font-weight: 700;
  color: white;
  margin-bottom: 4px;
}

.vip-duration {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.vip-pricing {
  padding: 0 24px 16px;
  text-align: center;
}

.vip-features {
  padding: 0 24px 24px;
}

.vip-feature {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.vip-feature:last-child {
  border-bottom: none;
}

.feature-check {
  color: #2ECC71;
  font-weight: bold;
  font-size: 18px;
}

.feature-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.vip-purchase-btn {
  width: calc(100% - 48px);
  margin: 0 24px 24px;
  padding: 16px;
  border: none;
  border-radius: 16px;
  color: white;
  font-weight: 700;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.vip-purchase-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
}
```

---

## 💳 Part 4: VIP开通页面设计

### 4.1 VIP开通页面

```tsx
// frontend/src/pages/VIPOrderPage.tsx
import React, { useState } from 'react';

const VIPOrderPage: React.FC = () => {
  const [selectedTier, setSelectedTier] = useState<'trial' | 'monthly' | 'quarterly' | 'yearly'>('quarterly');
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay'>('wechat');

  const tiers = [
    {
      id: 'trial',
      name: '体验卡',
      duration: '7天',
      originalPrice: 16.9,
      currentPrice: 6.9,
      savePercent: 59,
      features: ['全功能体验', 'AI解读每日3次', '无限历史记录', '50星币赠送'],
      badge: '新人专享'
    },
    {
      id: 'monthly',
      name: '月度会员',
      duration: '1个月',
      originalPrice: 28,
      currentPrice: 18,
      savePercent: 36,
      features: ['全功能解锁', 'AI解读每日10次', '无限历史记录', '100星币赠送', '去除广告'],
      badge: ''
    },
    {
      id: 'quarterly',
      name: '季度会员',
      duration: '3个月',
      originalPrice: 68,
      currentPrice: 48,
      savePercent: 29,
      features: ['月度会员全部权益', '赠送15天', '500星币赠送', '优先客服支持', '专属测试报告'],
      badge: '推荐',
      recommended: true
    },
    {
      id: 'yearly',
      name: '年度会员',
      duration: '12个月',
      originalPrice: 216,
      currentPrice: 128,
      savePercent: 41,
      features: ['季度会员全部权益', '赠送2个月', '2000星币赠送', '专家咨询8折', '独家命理课程', '线下活动优先权'],
      badge: '超值',
      bestValue: true
    }
  ];

  const selectedTierData = tiers.find(t => t.id === selectedTier);

  return (
    <div className="vip-order-page">
      {/* 头部 */}
      <header className="order-header">
        <button className="back-btn">← 返回</button>
        <h1>开通VIP会员</h1>
        <button className="close-btn">✕</button>
      </header>

      {/* 社会证明 */}
      <div className="social-proof">
        <div className="proof-stats">
          <div className="stat-item">
            <div className="stat-value">1,280</div>
            <div className="stat-label">人正在开通</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">98%</div>
            <div className="stat-label">好评率</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">4.9</div>
            <div className="stat-label">用户评分</div>
          </div>
        </div>
      </div>

      {/* 会员类型选择 */}
      <section className="tier-selection">
        <h2>选择会员类型</h2>
        <div className="tier-grid">
          {tiers.map(tier => (
            <div
              key={tier.id}
              className={`tier-option ${selectedTier === tier.id ? 'selected' : ''} ${tier.recommended ? 'recommended' : ''} ${tier.bestValue ? 'best-value' : ''}`}
              onClick={() => setSelectedTier(tier.id as any)}
            >
              {tier.badge && (
                <div className={`tier-badge ${tier.badge === '推荐' ? 'recommended' : tier.badge === '超值' ? 'best-value' : ''}`}>
                  {tier.badge}
                </div>
              )}
              <div className="tier-header">
                <h3>{tier.name}</h3>
                <p>{tier.duration}</p>
              </div>
              <div className="tier-pricing">
                <PriceTag
                  original={tier.originalPrice}
                  current={tier.currentPrice}
                  showSave={true}
                />
              </div>
              <div className="tier-features">
                {tier.features.map((feature, index) => (
                  <div key={index} className="tier-feature">
                    <span className="check">✓</span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 权益详情 */}
      <section className="benefits-detail">
        <h2>VIP会员权益</h2>
        <div className="benefits-list">
          <div className="benefit-item">
            <div className="benefit-icon">🔓</div>
            <div className="benefit-content">
              <h4>解锁全部16种命理工具</h4>
              <p>包括姓名测试、手机号测算等高级功能</p>
            </div>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">🤖</div>
            <div className="benefit-content">
              <h4>AI深度解读</h4>
              <p>每日10次AI智能解读，全方位运势分析</p>
            </div>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">💾</div>
            <div className="benefit-content">
              <h4>无限历史记录</h4>
              <p>保存所有测算记录，随时查看历史运势</p>
            </div>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">🚫</div>
            <div className="benefit-content">
              <h4>去除所有广告</h4>
              <p>清爽无广告的使用体验</p>
            </div>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">👑</div>
            <div className="benefit-content">
              <h4>专属VIP标识</h4>
              <p>尊贵身份彰显，社区特权</p>
            </div>
          </div>
          <div className="benefit-item">
            <div className="benefit-icon">💬</div>
            <div className="benefit-content">
              <h4>优先客服支持</h4>
              <p>专属客服通道，优先响应</p>
            </div>
          </div>
        </div>
      </section>

      {/* 支付方式 */}
      <section className="payment-method">
        <h2>选择支付方式</h2>
        <div className="payment-options">
          <label className={`payment-option ${paymentMethod === 'wechat' ? 'selected' : ''}`}>
            <input
              type="radio"
              name="payment"
              value="wechat"
              checked={paymentMethod === 'wechat'}
              onChange={() => setPaymentMethod('wechat')}
            />
            <div className="option-content">
              <div className="option-icon">
                <img src="/wechat-pay.svg" alt="微信支付" />
              </div>
              <div className="option-info">
                <div className="option-name">微信支付</div>
                <div className="option-desc">推荐使用</div>
              </div>
              <div className="option-check">
                {paymentMethod === 'wechat' && <span>✓</span>}
              </div>
            </div>
          </label>

          <label className={`payment-option ${paymentMethod === 'alipay' ? 'selected' : ''}`}>
            <input
              type="radio"
              name="payment"
              value="alipay"
              checked={paymentMethod === 'alipay'}
              onChange={() => setPaymentMethod('alipay')}
            />
            <div className="option-content">
              <div className="option-icon">
                <img src="/alipay.svg" alt="支付宝" />
              </div>
              <div className="option-info">
                <div className="option-name">支付宝</div>
                <div className="option-desc">快捷支付</div>
              </div>
              <div className="option-check">
                {paymentMethod === 'alipay' && <span>✓</span>}
              </div>
            </div>
          </label>
        </div>
      </section>

      {/* 订单摘要 */}
      <section className="order-summary">
        <div className="summary-row">
          <span>商品名称</span>
          <span>{selectedTierData?.name}</span>
        </div>
        <div className="summary-row">
          <span>商品期限</span>
          <span>{selectedTierData?.duration}</span>
        </div>
        <div className="summary-row">
          <span>原价</span>
          <span className="line-through">¥{selectedTierData?.originalPrice}</span>
        </div>
        <div className="summary-row highlight">
          <span>实付金额</span>
          <span className="total-price">¥{selectedTierData?.currentPrice}</span>
        </div>
      </section>

      {/* 底部行动栏 */}
      <div className="order-footer">
        <div className="footer-info">
          <div className="total-amount">
            <span className="amount-label">总计:</span>
            <span className="amount-value">¥{selectedTierData?.currentPrice}</span>
          </div>
          <div className="save-amount">
            已省¥{(selectedTierData?.originalPrice || 0) - (selectedTierData?.currentPrice || 0)}
          </div>
        </div>
        <button className="submit-btn">
          立即支付
        </button>
      </div>

      {/* 安全保障 */}
      <div className="security-notes">
        <div className="security-item">
          <span>🔒</span>
          <span>SSL加密传输</span>
        </div>
        <div className="security-item">
          <span>🛡️</span>
          <span>7天无理由退款</span>
        </div>
        <div className="security-item">
          <span>✓</span>
          <span>安全支付保障</span>
        </div>
      </div>
    </div>
  );
};

export default VIPOrderPage;
```

### 4.2 VIP订单页面样式

```css
/* VIPOrderPage 组件样式 */
.vip-order-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 16px;
  padding-bottom: 100px;
}

.order-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.back-btn,
.close-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: white;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-btn:hover,
.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.order-header h1 {
  font-size: 20px;
  font-weight: 700;
  color: white;
}

.social-proof {
  margin-bottom: 24px;
}

.proof-stats {
  display: flex;
  justify-content: space-around;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 16px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #FFD700;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.tier-selection h2,
.benefits-detail h2,
.payment-method h2 {
  font-size: 18px;
  font-weight: 700;
  color: white;
  margin-bottom: 16px;
}

.tier-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.tier-option {
  position: relative;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tier-option:hover {
  transform: translateY(-2px);
}

.tier-option.selected {
  border-color: #FFD700;
  background: rgba(255, 215, 0, 0.1);
}

.tier-option.recommended {
  border-color: #8B5CF6;
}

.tier-option.best-value {
  border-color: #27AE60;
}

.tier-badge {
  position: absolute;
  top: -8px;
  right: 8px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 700;
  color: white;
}

.tier-badge.recommended {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
}

.tier-badge.best-value {
  background: linear-gradient(135deg, #27AE60 0%, #2ECC71 100%);
}

.tier-header {
  text-align: center;
  margin-bottom: 12px;
}

.tier-header h3 {
  font-size: 16px;
  font-weight: 700;
  color: white;
  margin-bottom: 4px;
}

.tier-header p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.tier-pricing {
  text-align: center;
  margin-bottom: 12px;
}

.tier-features {
  margin-top: 12px;
}

.tier-feature {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.8);
}

.tier-feature .check {
  color: #2ECC71;
  font-weight: bold;
}

.benefits-list {
  display: grid;
  gap: 12px;
  margin-bottom: 24px;
}

.benefit-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.benefit-icon {
  font-size: 24px;
}

.benefit-content h4 {
  font-size: 14px;
  font-weight: 600;
  color: white;
  margin-bottom: 4px;
}

.benefit-content p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.payment-options {
  display: grid;
  gap: 12px;
  margin-bottom: 24px;
}

.payment-option {
  position: relative;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.payment-option input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.payment-option.selected {
  border-color: #FFD700;
  background: rgba(255, 215, 0, 0.05);
}

.option-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.option-icon img {
  width: 32px;
  height: 32px;
}

.option-info {
  flex: 1;
}

.option-name {
  font-size: 16px;
  font-weight: 600;
  color: white;
  margin-bottom: 2px;
}

.option-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.option-check {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFD700;
  font-size: 18px;
  font-weight: bold;
}

.order-summary {
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  margin-bottom: 24px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.summary-row.line-through span:last-child {
  text-decoration: line-through;
}

.summary-row.highlight {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: 8px;
  padding-top: 16px;
}

.summary-row.highlight .total-price {
  font-size: 24px;
  font-weight: 700;
  color: #E74C3C;
}

.order-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  gap: 16px;
  align-items: center;
}

.footer-info {
  flex: 1;
}

.total-amount {
  margin-bottom: 4px;
}

.amount-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.amount-value {
  font-size: 28px;
  font-weight: 700;
  color: #E74C3C;
}

.save-amount {
  font-size: 12px;
  color: #27AE60;
}

.submit-btn {
  padding: 16px 32px;
  background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
  border: none;
  border-radius: 16px;
  color: white;
  font-weight: 700;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(255, 107, 107, 0.4);
}

.security-notes {
  display: flex;
  justify-content: center;
  gap: 24px;
  padding: 16px;
}

.security-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

@media (max-width: 480px) {
  .tier-grid {
    grid-template-columns: 1fr;
  }
}
```

---

## 🔓 Part 5: 付费引导组件设计

### 5.1 功能解锁弹窗

```tsx
// frontend/src/components/UnlockModal.tsx
import React from 'react';

interface UnlockModalProps {
  show: boolean;
  title: string;
  description: string;
  feature: string;
  price?: number;
  tier?: 'paid' | 'vip';
  onClose: () => void;
  onUnlock: () => void;
}

const UnlockModal: React.FC<UnlockModalProps> = ({
  show,
  title,
  description,
  feature,
  price,
  tier = 'paid',
  onClose,
  onUnlock
}) => {
  if (!show) return null;

  const tierConfig = {
    paid: {
      icon: '💎',
      btnText: price ? `解锁功能 ¥${price}` : '解锁功能',
      description: '该功能为付费功能，解锁后可永久使用'
    },
    vip: {
      icon: '👑',
      btnText: '立即开通VIP',
      description: '该功能为VIP会员专属，开通会员即可使用'
    }
  };

  const config = tierConfig[tier];

  return (
    <div className="unlock-modal-overlay" onClick={onClose}>
      <div className="unlock-modal" onClick={e => e.stopPropagation()}>
        {/* 关闭按钮 */}
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* 功能图标 */}
        <div className="modal-icon">{config.icon}</div>

        {/* 标题 */}
        <h2 className="modal-title">{title}</h2>

        {/* 描述 */}
        <p className="modal-description">{description}</p>

        {/* 功能预览 */}
        <div className="modal-preview">
          <div className="preview-label">功能预览</div>
          <div className="preview-content">{feature}</div>
        </div>

        {/* 付费信息 */}
        {tier === 'paid' && price && (
          <div className="modal-price">
            <span className="price-label">解锁价格:</span>
            <span className="price-value">¥{price}</span>
          </div>
        )}

        {/* VIP信息 */}
        {tier === 'vip' && (
          <div className="modal-vip-info">
            <div className="vip-features">
              <div className="vip-feature">✓ 全部16种命理工具</div>
              <div className="vip-feature">✓ AI深度解读每日10次</div>
              <div className="vip-feature">✓ 无限历史记录</div>
              <div className="vip-feature">✓ 去除广告</div>
            </div>
          </div>
        )}

        {/* 行动按钮 */}
        <div className="modal-actions">
          <button className="action-btn primary" onClick={onUnlock}>
            {config.btnText}
          </button>
          <button className="action-btn secondary" onClick={onClose}>
            暂不开通
          </button>
        </div>

        {/* 安全提示 */}
        <div className="modal-footer">
          <p>🔒 安全支付保障 · 7天无理由退款</p>
        </div>
      </div>
    </div>
  );
};

export default UnlockModal;
```

```css
/* UnlockModal 组件样式 */
.unlock-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.unlock-modal {
  position: relative;
  width: 90%;
  max-width: 400px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 24px;
  padding: 32px 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.6);
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.modal-icon {
  font-size: 64px;
  text-align: center;
  margin-bottom: 16px;
  animation: bounce 1s ease infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.modal-title {
  font-size: 24px;
  font-weight: 700;
  color: white;
  text-align: center;
  margin-bottom: 8px;
}

.modal-description {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  margin-bottom: 24px;
}

.modal-preview {
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  margin-bottom: 24px;
}

.preview-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 8px;
}

.preview-content {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.modal-price {
  display: flex;
  justify-content: center;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 24px;
}

.price-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.price-value {
  font-size: 32px;
  font-weight: 700;
  color: #E74C3C;
}

.modal-vip-info {
  margin-bottom: 24px;
}

.vip-features {
  display: grid;
  gap: 8px;
}

.vip-feature {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.modal-actions {
  display: grid;
  gap: 12px;
  margin-bottom: 16px;
}

.action-btn {
  padding: 16px;
  border: none;
  border-radius: 16px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn.primary {
  background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
  color: white;
}

.action-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(255, 107, 107, 0.4);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.2);
}

.modal-footer {
  text-align: center;
}

.modal-footer p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}
```

### 5.2 使用次数限制提示

```tsx
// frontend/src/components/UsageLimitPrompt.tsx
import React from 'react';

interface UsageLimitPromptProps {
  used: number;
  limit: number;
  resetTime?: Date;
  tier?: 'free' | 'vip';
  onUpgrade: () => void;
}

const UsageLimitPrompt: React.FC<UsageLimitPromptProps> = ({
  used,
  limit,
  resetTime,
  tier = 'free',
  onUpgrade
}) => {
  const isVIP = tier === 'vip';
  const remaining = limit - used;
  const percentage = (used / limit) * 100;

  return (
    <div className="usage-limit-prompt">
      <div className="limit-header">
        <div className="limit-icon">
          {isVIP ? '👑' : '💎'}
        </div>
        <div className="limit-info">
          <h3>今日AI解读次数</h3>
          <p>{isVIP ? 'VIP会员' : '免费用户'}每日{limit}次</p>
        </div>
      </div>

      {/* 进度条 */}
      <div className="limit-progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${percentage}%`,
              background: isVIP
                ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)'
                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}
          ></div>
        </div>
        <div className="progress-text">
          <span>{used}/{limit}</span>
          <span>剩余{remaining}次</span>
        </div>
      </div>

      {/* 达到限制 */}
      {remaining === 0 && (
        <div className="limit-reached">
          <div className="reached-message">
            <p>🔒 今日解读次数已用完</p>
            <p>VIP会员每日可使用10次</p>
          </div>

          {resetTime && (
            <div className="reset-time">
              <span>明日{resetTime.getHours()}:00重置</span>
            </div>
          )}

          <button className="upgrade-btn" onClick={onUpgrade}>
            立即开通VIP
          </button>
        </div>
      )}

      {/* 即将达到限制 */}
      {remaining <= 3 && remaining > 0 && (
        <div className="limit-warning">
          <p>⚠️ 今日剩余{remaining}次解读机会</p>
        </div>
      )}
    </div>
  );
};

export default UsageLimitPrompt;
```

---

## 📱 Part 6: 移动端适配优化

### 6.1 响应式设计规范

```css
/* ========== 移动端适配 ========== */

/* 基础设置 */
* {
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
}

/* 移动端容器 */
.mobile-container {
  max-width: 640px;
  margin: 0 auto;
  padding: 0 16px;
}

/* 触摸优化 */
.touch-target {
  min-height: 44px;
  min-width: 44px;
}

/* 移动端字体 */
@media (max-width: 768px) {
  html {
    font-size: 14px;
  }

  h1 { font-size: 24px; }
  h2 { font-size: 20px; }
  h3 { font-size: 18px; }
}

/* 移动端间距 */
@media (max-width: 768px) {
  .section {
    padding: 16px 0;
  }

  .card {
    padding: 16px;
    margin-bottom: 12px;
  }
}

/* 移动端网格 */
@media (max-width: 768px) {
  .grid-2 {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .grid-4 {
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
}

/* 横屏适配 */
@media (max-width: 768px) and (orientation: landscape) {
  .modal {
    max-height: 90vh;
    overflow-y: auto;
  }
}

/* iPhone X+ 适配 */
@supports (padding-top: env(safe-area-inset-top)) {
  .fixed-header {
    padding-top: env(safe-area-inset-top);
  }

  .fixed-footer {
    padding-bottom: env(safe-area-inset-bottom);
  }
}
```

### 6.2 手势交互设计

```typescript
// frontend/src/hooks/useGestures.ts
/**
 * 手势交互Hook
 */
import { useEffect, useRef } from 'react';

interface SwipeHandlers {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onTap?: () => void;
  onLongPress?: () => void;
}

export function useGestures(
  elementRef: React.RefObject<HTMLElement>,
  handlers: SwipeHandlers
) {
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    let longPressTimer: NodeJS.Timeout | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      };

      // 长按检测
      longPressTimer = setTimeout(() => {
        if (handlers.onLongPress) {
          handlers.onLongPress();
        }
      }, 500);
    };

    const handleTouchMove = () => {
      // 移动时清除长按计时器
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
      }

      const touchStart = touchStartRef.current;
      if (!touchStart) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStart.x;
      const deltaY = touch.clientY - touchStart.y;
      const deltaTime = Date.now() - touchStart.time;

      // 点击检测（移动距离小且时间短）
      if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10 && deltaTime < 200) {
        if (handlers.onTap) {
          handlers.onTap();
        }
        return;
      }

      // 滑动检测（移动距离超过阈值）
      const minSwipeDistance = 50;
      const maxSwipeTime = 300;

      if (deltaTime < maxSwipeTime) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          // 水平滑动
          if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0 && handlers.onSwipeRight) {
              handlers.onSwipeRight();
            } else if (deltaX < 0 && handlers.onSwipeLeft) {
              handlers.onSwipeLeft();
            }
          }
        } else {
          // 垂直滑动
          if (Math.abs(deltaY) > minSwipeDistance) {
            if (deltaY > 0 && handlers.onSwipeDown) {
              handlers.onSwipeDown();
            } else if (deltaY < 0 && handlers.onSwipeUp) {
              handlers.onSwipeUp();
            }
          }
        }
      }
    };

    element.addEventListener('touchstart', handleTouchStart);
    element.addEventListener('touchmove', handleTouchMove);
    element.addEventListener('touchend', handleTouchEnd);

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handlers]);
}

// 使用示例
function MyComponent() {
  const elementRef = useRef<HTMLDivElement>(null);

  useGestures(elementRef, {
    onSwipeLeft: () => console.log('向左滑动'),
    onSwipeRight: () => console.log('向右滑动'),
    onTap: () => console.log('点击'),
    onLongPress: () => console.log('长按')
  });

  return <div ref={elementRef}>支持手势的组件</div>;
}
```

---

## 🎨 Part 7: 动画效果库（商业化专用）

### 7.1 商业化动画CSS

```css
/* ========== 商业化动画效果 ========== */

/* 价格标签动画 */
@keyframes price-pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.price-pulse {
  animation: price-pulse 2s ease-in-out infinite;
}

/* 新功能闪烁 */
@keyframes new-feature-blink {
  0%, 50%, 100% {
    opacity: 1;
  }
  25%, 75% {
    opacity: 0.5;
  }
}

.new-feature-blink {
  animation: new-feature-blink 2s ease-in-out infinite;
}

/* 限时倒计时 */
@keyframes countdown-pulse {
  0% {
    text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
  }
  50% {
    text-shadow: 0 0 20px rgba(255, 215, 0, 0.8);
  }
  100% {
    text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
  }
}

.countdown-pulse {
  animation: countdown-pulse 1s ease-in-out infinite;
}

/* 金币旋转 */
@keyframes coin-rotate {
  0% {
    transform: rotateY(0deg);
  }
  100% {
    transform: rotateY(360deg);
  }
}

.coin-rotate {
  animation: coin-rotate 2s linear infinite;
}

/* 解锁弹窗进入 */
@keyframes unlock-slide-in {
  0% {
    opacity: 0;
    transform: scale(0.8) translateY(20px);
  }
  60% {
    transform: scale(1.05) translateY(-5px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.unlock-slide-in {
  animation: unlock-slide-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* VIP光环 */
@keyframes vip-glow {
  0%, 100% {
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.3);
  }
  50% {
    box-shadow: 0 0 40px rgba(255, 215, 0, 0.6);
  }
}

.vip-glow {
  animation: vip-glow 2s ease-in-out infinite;
}

/* 购买按钮悬停 */
@keyframes buy-button-shine {
  0% {
    background-position: -200% center;
  }
  100% {
    background-position: 200% center;
  }
}

.buy-button-shine {
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.3) 50%,
    transparent 100%
  );
  background-size: 200% 100%;
  animation: buy-button-shine 2s linear infinite;
}

/* 优惠标签弹出 */
@keyframes badge-pop {
  0% {
    transform: scale(0) rotate(-12deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.2) rotate(6deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

.badge-pop {
  animation: badge-pop 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

/* 进度条动画 */
@keyframes progress-grow {
  0% {
    width: 0%;
  }
}

.progress-grow {
  animation: progress-grow 1s ease-out;
}

/* 数字滚动 */
@keyframes number-scroll {
  0% {
    transform: translateY(-100%);
  }
  100% {
    transform: translateY(0);
  }
}

.number-scroll {
  animation: number-scroll 0.5s ease-out;
}

/* 震动提醒 */
@keyframes shake-notify {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-4px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(4px);
  }
}

.shake-notify {
  animation: shake-notify 0.8s ease-in-out;
}

/* 呼吸灯效果 */
@keyframes breathing-light {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 1;
  }
}

.breathing-light {
  animation: breathing-light 3s ease-in-out infinite;
}

/* 星星闪烁 */
@keyframes star-twinkle {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.3;
    transform: scale(0.8);
  }
}

.star-twinkle {
  animation: star-twinkle 2s ease-in-out infinite;
}

/* 光芒扫过 */
@keyframes light-sweep {
  0% {
    transform: translateX(-100%) rotate(45deg);
  }
  100% {
    transform: translateX(200%) rotate(45deg);
  }
}

.light-sweep::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.1),
    transparent
  );
  animation: light-sweep 3s linear infinite;
}

/* 脉冲环 */
@keyframes pulse-ring {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

.pulse-ring::before {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: inherit;
  border: 2px solid currentColor;
  animation: pulse-ring 2s ease-out infinite;
}

/* 漂浮 */
@keyframes float-3d {
  0%, 100% {
    transform: translateY(0) rotateX(0deg) rotateY(0deg);
  }
  25% {
    transform: translateY(-10px) rotateX(5deg) rotateY(5deg);
  }
  50% {
    transform: translateY(0) rotateX(0deg) rotateY(0deg);
  }
  75% {
    transform: translateY(-5px) rotateX(-5deg) rotateY(-5deg);
  }
}

.float-3d {
  animation: float-3d 4s ease-in-out infinite;
  transform-style: preserve-3d;
}

/* 文字渐变动画 */
@keyframes text-gradient-shift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.text-gradient-animated {
  background: linear-gradient(
    90deg,
    #FFD700,
    #FFA500,
    #FF8C00,
    #FFD700
  );
  background-size: 300% 300%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: text-gradient-shift 4s ease infinite;
}
```

---

## 📐 Part 8: 设计规范文档

### 8.1 组件使用规范

| 组件名称 | 使用场景 | 设计要点 |
|---------|---------|---------|
| VIPBadge | 用户VIP标识 | 等级色彩明确，尺寸适配 |
| PriceTag | 价格展示 | 原价删除，优惠突出 |
| PremiumLockCard | 功能锁定 | 预览模糊，价值明确 |
| PromoBanner | 限时优惠 | 紧迫感，行动号召 |
| UnlockModal | 付费引导 | 清晰价值，低摩擦 |
| UsageLimitPrompt | 次数限制 | 进度清晰，升级路径 |

### 8.2 色彩使用规范

```css
/* 商业化色彩使用指南 */

/* VIP等级色 - 仅用于会员标识 */
.vip-bronze { color: #CD7F32; }    /* 青铜会员 */
.vip-silver { color: #C0C0C0; }    /* 白银会员 */
.vip-gold { color: #FFD700; }      /* 黄金会员 */
.vip-platinum { color: #E5E4E2; }  /* 铂金会员 */
.vip-diamond { color: #B9F2FF; }   /* 钻石会员 */

/* CTA按钮色 - 仅用于主要行动 */
.cta-primary { background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%); }
.cta-secondary { background: linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%); }
.cta-urgent { background: linear-gradient(135deg, #FA709A 0%, #FEE140 100%); }

/* 标签色 - 仅用于功能标识 */
.badge-new { background: #FF4757; }    /* 新功能 */
.badge-hot { background: #FFA502; }    /* 热门 */
.badge-vip { background: #FFD700; }    /* VIP专享 */
.badge-sale { background: #FF6348; }   /* 促销 */
.badge-limited { background: #9B59B6; } /* 限时 */

/* 价格色 - 仅用于价格展示 */
.price-original { color: #95A5A6; text-decoration: line-through; }
.price-current { color: #E74C3C; font-weight: 700; }
.price-save { color: #27AE60; font-weight: 600; }
.price-free { color: #2ECC71; font-weight: 700; }
```

### 8.3 间距规范

```css
/* ========== 间距系统 ========== */
.spacing-xs { padding: 4px 8px; }    /* 极小间距 */
.spacing-sm { padding: 8px 16px; }   /* 小间距 */
.spacing-md { padding: 16px 24px; }  /* 中等间距 */
.spacing-lg { padding: 24px 32px; }  /* 大间距 */
.spacing-xl { padding: 32px 48px; }  /* 超大间距 */

/* 卡片内边距 */
.card-inner { padding: 16px; }        /* 默认卡片 */
.card-compact { padding: 12px; }      /* 紧凑卡片 */
.card-spacious { padding: 24px; }     /* 宽松卡片 */
```

### 8.4 字体规范

```css
/* ========== 字体系统 ========== */

/* 商业化字体 */
.price-primary {
  font-family: 'DIN Alternate', 'Roboto', sans-serif;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.price-secondary {
  font-family: 'Roboto', sans-serif;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.cta-text {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.body-text {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif;
  font-weight: 400;
  line-height: 1.6;
}
```

---

*UI/UX设计方案 v2.0*
*设计完成时间: 2026-03-12*
*下一步: 开始实施UI组件*
