# Phase 1 详细实施计划 - 核心留存功能

## 目标
在 2 周内完成核心留存功能，让用户每天有理由回来使用 App

---

## 功能 1：每日运势 🔥 优先级：P0
**预计时间**：3天
**核心价值**：日活核心，让用户每天打开 App

### 1.1 数据库设计（0.5天）

#### 创建表结构
**文件**：`backend/app/models/daily.py`

```python
from sqlalchemy import Column, Integer, String, Date, DateTime, JSON, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class DailyFortune(Base):
    """每日运势表"""
    __tablename__ = "daily_fortunes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    astrolabe_id = Column(Integer, ForeignKey("astrolabes.id"), nullable=False)
    date = Column(Date, nullable=False)  # 运势日期
    data = Column(JSON, nullable=False)  # 运势数据（JSON格式）
    created_at = Column(DateTime, default=datetime.utcnow)

    # 关联关系
    user = relationship("User", back_populates="daily_fortunes")
    astrolabe = relationship("Astrolabe")

    # 唯一约束：每个用户每天只能有一条运势记录
    __table_args__ = (
        UniqueConstraint('user_id', 'date', name='unique_user_date'),
    )
```

#### 更新 User 模型
**文件**：`backend/app/models/user.py`

```python
# 添加关系
daily_fortunes = relationship("DailyFortune", back_populates="user", cascade="all, delete-orphan")
```

#### 数据库迁移
**执行命令**：
```bash
cd backend
# 删除旧数据库（开发环境）
rm xingyu.db

# 重启后端，自动创建新表
uvicorn app.main:app --reload
```

---

### 1.2 后端 API 开发（1天）

#### 1.2.1 运势计算逻辑
**文件**：`backend/app/api/daily.py`

**核心算法**：
```python
from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session
from app.models import DailyFortune, Astrolabe
import calendar

def calculate_daily_fortune(astrolabe: Astrolabe, target_date: date) -> dict:
    """
    基于紫微斗数计算每日运势

    算法逻辑：
    1. 获取命盘基本信息（命宫主星、出生日期）
    2. 计算目标日期的天干地支
    3. 根据命宫主星 + 当日干支 推算12宫位运势
    4. 生成开运建议（方位、颜色、数字）
    """

    # 1. 基础信息
    birth_date = datetime.strptime(astrolabe.birthday, "%Y-%m-%d")
    birth_hour = astrolabe.hour
    gender = astrolabe.gender

    # 2. 计算当日干支
    year_gan_zhi = get_year_gan_zhi(target_date.year)
    month_gan_zhi = get_month_gan_zhi(target_date.year, target_date.month)
    day_gan_zhi = get_day_gan_zhi(target_date)

    # 3. 计算今日流年流月
    liu_nian = calculate_liu_nian(birth_date, target_date)
    liu_yue = calculate_liu_yue(birth_date, target_date)

    # 4. 12宫位运势计算（简化版，实际需要复杂推算）
    palace_fortunes = {}
    base_score = 70  # 基础分数

    # 基于日期和命盘计算运势波动
    date_factor = (target_date.day + target_date.month) % 20 - 10

    palaces = ["命宫", "兄弟", "夫妻", "子女", "财帛", "疾厄",
               "迁移", "交友", "官禄", "田宅", "福德", "父母"]

    for palace in palaces:
        # 每个宫位的基础分数 + 波动
        palace_score = base_score + date_factor + (hash(palace + str(target_date)) % 20 - 10)
        palace_score = max(50, min(99, palace_score))  # 限制在50-99

        palace_fortunes[palace] = {
            "score": palace_score,
            "level": get_fortune_level(palace_score),
            "advice": get_palace_advice(palace, palace_score)
        }

    # 5. 计算整体运势
    overall_score = sum(f["score"] for f in palace_fortunes.values()) // 12

    # 6. 开运建议
    fortune_direction = get_fortune_direction(day_gan_zhi, birth_hour)
    lucky_color = get_lucky_color(day_gan_zhi[0])
    lucky_number = get_lucky_number(target_date)
    lucky_star = get_lucky_star(astrolabe, target_date)
    avoid_star = get_avoid_star(astrolabe, target_date)

    return {
        "date": target_date.isoformat(),
        "overall_score": overall_score,
        "overall_level": get_fortune_level(overall_score),
        "year_gan_zhi": year_gan_zhi,
        "month_gan_zhi": month_gan_zhi,
        "day_gan_zhi": day_gan_zhi,
        "liu_nian": liu_nian,
        "liu_yue": liu_yue,
        "palace_fortunes": palace_fortunes,
        "fortune_direction": fortune_direction,
        "lucky_color": lucky_color,
        "lucky_number": lucky_number,
        "lucky_star": lucky_star,
        "avoid_star": avoid_star,
        "today_tip": get_today_tip(overall_score, day_gan_zhi)
    }


# 辅助函数
def get_year_gan_zhi(year: int) -> str:
    """计算年份干支"""
    gan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]
    zhi = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

    gan_index = (year - 4) % 10
    zhi_index = (year - 4) % 12

    return gan[gan_index] + zhi[zhi_index]


def get_month_gan_zhi(year: int, month: int) -> str:
    """计算月份干支"""
    zhi = ["寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑"]
    gan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]

    # 月支是固定的
    zhi_index = (month - 1 + 2) % 12  # 从寅月开始
    month_zhi = zhi[zhi_index]

    # 月干根据年干推算
    year_gan_index = (year - 4) % 10
    base_gan_index = (year_gan_index * 2 + 1) % 10  # 甲己之年丙作首
    gan_index = (base_gan_index + month - 1) % 10

    return gan[gan_index] + month_zhi


def get_day_gan_zhi(target_date: date) -> str:
    """计算日干支（基于公式）"""
    # 简化计算：以2024-01-01为基准（甲辰年 甲子月 甲午日）
    base_date = date(2024, 1, 1)
    days_diff = (target_date - base_date).days

    gan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]
    zhi = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

    # 甲午日：甲是第0个，午是第6个
    base_gan_index = 0
    base_zhi_index = 6

    gan_index = (base_gan_index + days_diff) % 10
    zhi_index = (base_zhi_index + days_diff) % 12

    return gan[gan_index] + zhi[zhi_index]


def get_fortune_level(score: int) -> str:
    """根据分数返回运势等级"""
    if score >= 90:
        return "大吉"
    elif score >= 80:
        return "吉"
    elif score >= 70:
        return "中平"
    elif score >= 60:
        return "小凶"
    else:
        return "凶"


def get_palace_advice(palace: str, score: int) -> str:
    """根据宫位和分数给出建议"""
    advices = {
        "命宫": {
            "high": "今日精力充沛，适合开展新计划",
            "mid": "保持平和心态，稳中求进",
            "low": "今日宜静不宜动，多休息为宜"
        },
        "财帛": {
            "high": "财运亨通，适合投资理财",
            "mid": "财运平稳，不宜大额支出",
            "low": "谨防破财，避免不必要的开支"
        },
        "官禄": {
            "high": "事业运势上升，争取表现机会",
            "mid": "按部就班，完成任务即可",
            "low": "低调行事，避免与上司冲突"
        },
        "夫妻": {
            "high": "感情和谐，适合表达爱意",
            "mid": "平淡温馨，多沟通理解",
            "low": "避免争吵，给对方一些空间"
        },
        # ... 其他宫位建议
    }

    level = "high" if score >= 80 else "mid" if score >= 60 else "low"
    return advices.get(palace, {}).get(level, "保持平常心")


def get_fortune_direction(day_gan_zhi: str, birth_hour: int) -> str:
    """计算开运方位"""
    directions = ["正东", "东南", "正南", "西南", "正西", "西北", "正北", "东北"]
    index = (ord(day_gan_zhi[0]) + birth_hour) % 8
    return directions[index]


def get_lucky_color(day_gan: str) -> str:
    """根据天干计算幸运颜色"""
    color_map = {
        "甲": "绿色", "乙": "青色",
        "丙": "红色", "丁": "紫色",
        "戊": "黄色", "己": "褐色",
        "庚": "白色", "辛": "金色",
        "壬": "蓝色", "癸": "黑色"
    }
    return color_map.get(day_gan, "红色")


def get_lucky_number(target_date: date) -> int:
    """计算幸运数字"""
    return (target_date.day % 9) + 1


def get_lucky_star(astrolabe: Astrolabe, target_date: date) -> str:
    """计算今日吉星"""
    lucky_stars = ["紫微", "天府", "太阳", "太阴", "贪狼", "天相", "天梁"]
    index = (target_date.day + astrolabe.hour) % len(lucky_stars)
    return lucky_stars[index]


def get_avoid_star(astrolabe: Astrolabe, target_date: date) -> str:
    """计算今日凶星"""
    tough_stars = ["擎羊", "陀罗", "火星", "铃星", "地空", "地劫"]
    index = (target_date.day + astrolabe.hour) % len(tough_stars)
    return tough_stars[index]


def get_today_tip(score: int, day_gan_zhi: str) -> str:
    """获取今日运势提示"""
    tips = [
        f"今日{day_gan_zhi}日，宜积极进取",
        f"今日{day_gan_zhi}日，宜谨慎行事",
        f"今日{day_gan_zhi}日，宜静思己过",
        f"今日{day_gan_zhi}日，宜广结善缘"
    ]
    return tips[score % 4]


def calculate_liu_nian(birth_date: datetime, target_date: date) -> str:
    """计算流年"""
    age = target_date.year - birth_date.year
    # 简化计算：实际需要根据命宫推算
    branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]
    return branches[age % 12]


def calculate_liu_yue(birth_date: datetime, target_date: date) -> str:
    """计算流月"""
    # 简化计算
    branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]
    return branches[target_date.month % 12]
```

#### 1.2.2 API 路由
**文件**：`backend/app/api/daily.py`（续）

```python
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.models import User, Astrolabe, DailyFortune

router = APIRouter()


@router.get("/daily")
def get_daily_fortune(
    date: Optional[str] = Query(default=None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    获取每日运势

    参数：
    - date: 可选，格式 YYYY-MM-DD，默认今天

    返回：
    - 运势数据（如果已计算则返回缓存，否则计算新运势）
    """
    # 确定查询日期
    target_date = date
    if not target_date:
        target_date = date.today().isoformat()
    else:
        # 验证日期格式
        try:
            datetime.strptime(target_date, "%Y-%m-%d")
        except ValueError:
            raise HTTPException(status_code=400, detail="日期格式错误，应为 YYYY-MM-DD")

    # 尝试从数据库获取已计算的运势
    existing = db.query(DailyFortune).filter(
        DailyFortune.user_id == current_user.id,
        DailyFortune.date == target_date
    ).first()

    if existing:
        return existing.data

    # 获取用户的命盘
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.user_id == current_user.id
    ).first()

    if not astrolabe:
        raise HTTPException(
            status_code=404,
            detail="请先创建命盘"
        )

    # 计算新运势
    fortune_data = calculate_daily_fortune(astrolabe, date.fromisoformat(target_date))

    # 保存到数据库
    daily_fortune = DailyFortune(
        user_id=current_user.id,
        astrolabe_id=astrolabe.id,
        date=target_date,
        data=fortune_data
    )
    db.add(daily_fortune)
    db.commit()

    return fortune_data


@router.get("/daily/week")
def get_weekly_fortune(
    start_date: Optional[str] = Query(default=None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    获取一周运势

    参数：
    - start_date: 可选，周起始日期，默认本周一

    返回：
    - 7天运势数据
    """
    # 计算本周一
    if not start_date:
        today = date.today()
        start = today - timedelta(days=today.weekday())
    else:
        start = date.fromisoformat(start_date)

    # 获取7天运势
    week_fortunes = []
    for i in range(7):
        day = start + timedelta(days=i)
        # 复用每日运势逻辑
        daily = get_daily_fortune_internal(current_user.id, day, db)
        week_fortunes.append(daily)

    return week_fortunes


def get_daily_fortune_internal(user_id: int, target_date: date, db: Session) -> dict:
    """内部函数：获取或计算每日运势"""
    # 尝试从数据库获取
    existing = db.query(DailyFortune).filter(
        DailyFortune.user_id == user_id,
        DailyFortune.date == target_date.isoformat()
    ).first()

    if existing:
        return existing.data

    # 计算新运势
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.user_id == user_id
    ).first()

    if not astrolabe:
        return None

    fortune_data = calculate_daily_fortune(astrolabe, target_date)

    # 保存
    daily_fortune = DailyFortune(
        user_id=user_id,
        astrolabe_id=astrolabe.id,
        date=target_date.isoformat(),
        data=fortune_data
    )
    db.add(daily_fortune)
    db.commit()

    return fortune_data
```

#### 1.2.3 注册路由
**文件**：`backend/app/main.py`

```python
from app.api import daily

# 在路由注册部分添加
app.include_router(daily.router, prefix="/api/v1/daily", tags=["daily"])
```

---

### 1.3 前端页面开发（1天）

#### 1.3.1 创建每日运势页面
**文件**：`frontend/src/pages/DailyFortunePage.tsx`

```typescript
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface PalaceFortune {
  score: number;
  level: string;
  advice: string;
}

interface DailyFortuneData {
  date: string;
  overall_score: number;
  overall_level: string;
  year_gan_zhi: string;
  month_gan_zhi: string;
  day_gan_zhi: string;
  liu_nian: string;
  liu_yue: string;
  palace_fortunes: Record<string, PalaceFortune>;
  fortune_direction: string;
  lucky_color: string;
  lucky_number: number;
  lucky_star: string;
  avoid_star: string;
  today_tip: string;
}

export default function DailyFortunePage() {
  const { token, isAuthenticated } = useAuth();
  const [fortuneData, setFortuneData] = useState<DailyFortuneData | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 获取每日运势
  const fetchDailyFortune = async (date?: string) => {
    if (!isAuthenticated) {
      setError('请先登录');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const url = date
        ? `http://localhost:8000/api/v1/daily?date=${date}`
        : `http://localhost:8000/api/v1/daily`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('获取运势失败');
      }

      const data = await response.json();
      setFortuneData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取运势失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    fetchDailyFortune(selectedDate);
  }, [isAuthenticated]);

  // 日期变化
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    fetchDailyFortune(newDate);
  };

  // 获取运势等级颜色
  const getLevelColor = (level: string) => {
    switch (level) {
      case '大吉': return 'text-red-400';
      case '吉': return 'text-pink-400';
      case '中平': return 'text-yellow-400';
      case '小凶': return 'text-gray-400';
      case '凶': return 'text-gray-500';
      default: return 'text-white';
    }
  };

  // 获取分数颜色
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'from-red-500 to-pink-500';
    if (score >= 80) return 'from-pink-500 to-purple-500';
    if (score >= 70) return 'from-yellow-500 to-orange-500';
    if (score >= 60) return 'from-gray-400 to-gray-500';
    return 'from-gray-600 to-gray-700';
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🔐</div>
        <p className="text-white/70">请先登录查看每日运势</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* 标题 */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent mb-2">
          每日运势
        </h1>
        <p className="text-white/60">基于紫微斗数，推算每日运势</p>
      </div>

      {/* 日期选择 */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 mb-6">
        <label className="block text-white/80 mb-2 text-sm">选择日期</label>
        <input
          type="date"
          value={selectedDate}
          onChange={handleDateChange}
          className="w-full px-4 py-3 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-purple-400"
          style={{ colorScheme: 'dark' }}
        />
      </div>

      {/* 加载状态 */}
      {loading && (
        <div className="text-center py-20">
          <div className="animate-spin text-6xl mb-4">⏳</div>
          <p className="text-white/70">正在计算运势...</p>
        </div>
      )}

      {/* 错误状态 */}
      {error && (
        <div className="bg-red-500/20 border border-red-400/30 rounded-2xl p-6 text-center mb-6">
          <div className="text-4xl mb-2">⚠️</div>
          <p className="text-red-300">{error}</p>
        </div>
      )}

      {/* 运势数据 */}
      {fortuneData && !loading && (
        <div className="space-y-6">
          {/* 整体运势卡片 */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">整体运势</h2>
              <span className={`text-2xl font-bold ${getLevelColor(fortuneData.overall_level)}`}>
                {fortuneData.overall_level}
              </span>
            </div>

            {/* 运势分数仪表盘 */}
            <div className="flex justify-center mb-6">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-white/10"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${fortuneData.overall_score * 5.53} 553`}
                    className={`text-gradient-to-r ${getScoreColor(fortuneData.overall_score)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-bold text-white">{fortuneData.overall_score}</span>
                  <span className="text-white/60 text-sm">分</span>
                </div>
              </div>
            </div>

            {/* 今日提示 */}
            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-4 mb-4">
              <p className="text-white text-center">{fortuneData.today_tip}</p>
            </div>

            {/* 时间信息 */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-white/60 text-xs mb-1">年份</div>
                <div className="text-white font-semibold">{fortuneData.year_gan_zhi}</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-white/60 text-xs mb-1">月份</div>
                <div className="text-white font-semibold">{fortuneData.month_gan_zhi}</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-white/60 text-xs mb-1">日期</div>
                <div className="text-white font-semibold">{fortuneData.day_gan_zhi}</div>
              </div>
            </div>
          </div>

          {/* 开运信息 */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">开运指南</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🧭</span>
                  <span className="text-white/60 text-sm">开运方位</span>
                </div>
                <div className="text-white font-bold text-lg">{fortuneData.fortune_direction}</div>
              </div>
              <div className="bg-gradient-to-br from-pink-500/20 to-red-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🎨</span>
                  <span className="text-white/60 text-sm">幸运颜色</span>
                </div>
                <div className="text-white font-bold text-lg">{fortuneData.lucky_color}</div>
              </div>
              <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🔢</span>
                  <span className="text-white/60 text-sm">幸运数字</span>
                </div>
                <div className="text-white font-bold text-lg">{fortuneData.lucky_number}</div>
              </div>
              <div className="bg-gradient-to-br from-green-500/20 to-blue-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">⭐</span>
                  <span className="text-white/60 text-sm">吉星</span>
                </div>
                <div className="text-white font-bold text-lg">{fortuneData.lucky_star}</div>
              </div>
            </div>
            <div className="mt-4 bg-gradient-to-br from-red-500/20 to-orange-500/20 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">⚠️</span>
                <span className="text-white/60 text-sm">今日凶星（宜注意）</span>
              </div>
              <div className="text-white font-bold text-lg">{fortuneData.avoid_star}</div>
            </div>
          </div>

          {/* 12宫位运势 */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">12宫位运势</h2>
            <div className="space-y-3">
              {Object.entries(fortuneData.palace_fortunes).map(([palace, fortune]) => (
                <div key={palace} className="bg-white/5 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-white font-semibold">{palace}</h3>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-bold ${getLevelColor(fortune.level)}`}>
                        {fortune.level}
                      </span>
                      <span className="text-white font-bold">{fortune.score}分</span>
                    </div>
                  </div>
                  {/* 分数条 */}
                  <div className="w-full bg-white/10 rounded-full h-2 mb-2">
                    <div
                      className={`h-2 rounded-full bg-gradient-to-r ${getScoreColor(fortune.score)}`}
                      style={{ width: `${fortune.score}%` }}
                    />
                  </div>
                  <p className="text-white/70 text-sm">{fortune.advice}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

#### 1.3.2 添加路由
**文件**：`frontend/src/App.tsx`

```typescript
// 添加导入
import DailyFortunePage from './pages/DailyFortunePage';

// 更新 PageType
type PageType = 'home' | 'astrolabe' | 'community' | 'profile' | 'detail' | 'form' | 'daily';

// 添加路由
{currentPage === 'daily' && <DailyFortunePage />}
```

#### 1.3.3 添加导航入口
**文件**：`frontend/src/pages/HomePage.tsx`

在首页添加"每日运势"入口：

```typescript
// 在运势分数卡片下方添加
<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-6">
  <div className="flex items-center justify-between">
    <div>
      <h3 className="text-xl font-bold text-white mb-2">查看每日运势</h3>
      <p className="text-white/60">基于紫微斗数，精准推算</p>
    </div>
    <button
      onClick={() => onPageChange('daily')}
      className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold hover:scale-105 transition-transform"
    >
      立即查看
    </button>
  </div>
</div>
```

---

### 1.4 测试与优化（0.5天）

#### 测试清单
- [ ] 登录用户能正常查看今日运势
- [ ] 日期选择器能正确切换日期
- [ ] 12宫位运势显示完整
- [ ] 开运信息显示正确
- [ ] 未登录用户看到登录提示
- [ ] 响应式布局在手机端正常显示

#### 性能优化
- [ ] 添加 API 请求缓存
- [ ] 优化 SVG 动画性能
- [ ] 添加加载骨架屏

---

## 功能 2：命盘历史记录 🔥 优先级：P0
**预计时间**：1天
**核心价值**：方便用户管理和查看历史命盘

### 2.1 后端优化（0.5天）

#### 2.1.1 优化命盘列表 API
**文件**：`backend/app/api/astrolabe.py`

现有的 `GET /astrolabe` 已经支持获取用户所有命盘，需要添加：
1. 排序功能（按创建时间倒序）
2. 分页功能（如果命盘过多）
3. 搜索功能（按名称搜索）

```python
from fastapi import Query

@router.get("/", response_model=List[AstrolabeResponse])
def get_astrolabes(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    search: Optional[str] = Query(None)
):
    """获取用户的所有命盘（支持分页和搜索）"""
    # 尝试从缓存获取
    cache_key = f"astrolabes:{current_user.id}:{skip}:{limit}:{search or 'all'}"
    cached_result = cache_manager.get(cache_key)
    if cached_result is not None:
        return cached_result

    # 构建查询
    query = db.query(Astrolabe).filter(Astrolabe.user_id == current_user.id)

    # 搜索过滤
    if search:
        query = query.filter(Astrolabe.name.contains(search))

    # 排序和分页
    query = query.order_by(Astrolabe.created_at.desc())
    astrolabes = query.offset(skip).limit(limit).all()

    # 存入缓存（1小时）
    cache_manager.set(cache_key, astrolabes, ttl=3600)

    return astrolabes


@router.get("/count")
def get_astrolabes_count(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """获取用户命盘总数"""
    count = db.query(Astrolabe).filter(
        Astrolabe.user_id == current_user.id
    ).count()

    return {"count": count}
```

---

### 2.2 前端页面开发（0.5天）

#### 2.2.1 创建命盘历史页面
**文件**：`frontend/src/pages/HistoryPage.tsx`

```typescript
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface Astrolabe {
  id: number;
  name: string;
  birthday: string;
  hour: number;
  gender: string;
  created_at: string;
}

export default function HistoryPage() {
  const { token, isAuthenticated } = useAuth();
  const [astrolabes, setAstrolabes] = useState<Astrolabe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // 获取命盘列表
  const fetchAstrolabes = async () => {
    if (!isAuthenticated) {
      setError('请先登录');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const url = searchQuery
        ? `http://localhost:8000/api/v1/astrolabe?search=${encodeURIComponent(searchQuery)}`
        : `http://localhost:8000/api/v1/astrolabe`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('获取命盘失败');
      }

      const data = await response.json();
      setAstrolabes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取命盘失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    fetchAstrolabes();
  }, [isAuthenticated]);

  // 搜索防抖
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== undefined) {
        fetchAstrolabes();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // 删除命盘
  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个命盘吗？')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:8000/api/v1/astrolabe/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('删除失败');
      }

      // 从列表中移除
      setAstrolabes(astrolabes.filter(a => a.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : '删除失败');
    }
  };

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🔐</div>
        <p className="text-white/70">请先登录查看命盘历史</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* 标题 */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent mb-2">
          我的命盘
        </h1>
        <p className="text-white/60">管理和查看您的所有命盘</p>
      </div>

      {/* 搜索框 */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 mb-6">
        <input
          type="text"
          placeholder="搜索命盘名称..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-3 bg-white/5 border border-white/15 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-purple-400"
        />
      </div>

      {/* 加载状态 */}
      {loading && (
        <div className="text-center py-20">
          <div className="animate-spin text-6xl mb-4">⏳</div>
          <p className="text-white/70">加载中...</p>
        </div>
      )}

      {/* 错误状态 */}
      {error && (
        <div className="bg-red-500/20 border border-red-400/30 rounded-2xl p-6 text-center mb-6">
          <div className="text-4xl mb-2">⚠️</div>
          <p className="text-red-300">{error}</p>
        </div>
      )}

      {/* 命盘列表 */}
      {!loading && !error && (
        <>
          {astrolabes.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">📜</div>
              <p className="text-white/70 mb-4">还没有创建任何命盘</p>
              <button
                onClick={() => window.location.href = '/form'}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold hover:scale-105 transition-transform"
              >
                立即创建
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {astrolabes.map((astrolabe) => (
                <div
                  key={astrolabe.id}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-2">{astrolabe.name}</h3>
                      <div className="space-y-1 text-white/60 text-sm">
                        <p>📅 出生日期：{astrolabe.birthday}</p>
                        <p>🕐 出生时辰：{['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'][astrolabe.hour]}时</p>
                        <p>🧘 性别：{astrolabe.gender}</p>
                        <p>⏰ 创建时间：{formatDate(astrolabe.created_at)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => window.location.href = `/detail/${astrolabe.id}`}
                        className="px-4 py-2 bg-purple-500/20 border border-purple-400/30 rounded-xl text-purple-300 hover:bg-purple-500/30 transition-colors"
                      >
                        查看详情
                      </button>
                      <button
                        onClick={() => handleDelete(astrolabe.id)}
                        className="px-4 py-2 bg-red-500/20 border border-red-400/30 rounded-xl text-red-300 hover:bg-red-500/30 transition-colors"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
```

#### 2.2.2 添加路由
**文件**：`frontend/src/App.tsx`

```typescript
// 添加导入
import HistoryPage from './pages/HistoryPage';

// 更新 PageType
type PageType = 'home' | 'astrolabe' | 'community' | 'profile' | 'detail' | 'form' | 'daily' | 'history';

// 添加路由
{currentPage === 'history' && <HistoryPage />}
```

#### 2.2.3 添加底部导航
**文件**：`frontend/src/components/BottomNav.tsx`

在底部导航添加"我的命盘"入口：

```typescript
const navItems = [
  { id: 'home', label: '首页', icon: '🏠' },
  { id: 'daily', label: '每日运势', icon: '📅' },
  { id: 'history', label: '我的命盘', icon: '📜' },
  { id: 'community', label: '社区', icon: '👥' },
  { id: 'profile', label: '我的', icon: '👤' },
];
```

---

## 功能 3：当前功能优化 🔧 优先级：P0
**预计时间**：3天
**核心价值**：完善现有功能，提升用户体验

### 3.1 添加命盘解释说明（1天）

#### 3.1.1 后端添加解释数据
**文件**：`backend/app/data/astro_explanations.json`

```json
{
  "stars": {
    "紫微": {
      "type": "帝星",
      "description": "紫微星是十四主星之首，代表尊贵、权威、领导力。命宫有紫微星的人，天生具有领导才能，适合从事管理工作。",
      "positive": "天赋异禀，有领导才能，受人尊重",
      "negative": "过于强势，缺乏灵活性，容易孤独"
    },
    "天机": {
      "type": "智星",
      "description": "天机星代表智慧、谋划、机动。命宫有天机星的人，聪明机智，善于思考分析。",
      "positive": "聪明智慧，善于策划，反应敏捷",
      "negative": "想得太多，容易焦虑，优柔寡断"
    },
    "太阳": {
      "type": "贵星",
      "description": "太阳星代表光明、热情、慷慨。命宫有太阳星的人，性格开朗，乐于助人。",
      "positive": "热情大方，乐于助人，人缘好",
      "negative": "过于直率，容易得罪人，脾气急躁"
    },
    "武曲": {
      "type": "财星",
      "description": "武曲星代表财富、行动力、刚毅。命宫有武曲星的人，行动力强，适合创业经商。",
      "positive": "行动力强，善于理财，意志坚定",
      "negative": "过于固执，缺乏变通，容易冲动"
    },
    "天同": {
      "type": "福星",
      "description": "天同星代表福气、温和、协调。命宫有天同星的人，性格温和，人际关系好。",
      "positive": "性格温和，人缘好，有福气",
      "negative": "缺乏进取心，容易依赖他人"
    },
    "廉贞": {
      "type": "杀星",
      "description": "廉贞星代表自律、精密、创新。命宫有廉贞星的人，追求完美，注重细节。",
      "positive": "追求完美，自律严谨，创新能力强",
      "negative": "过于挑剔，容易钻牛角尖"
    },
    "天府": {
      "type": "库星",
      "description": "天府星代表财富、稳重、管理。命宫有天府星的人，稳重可靠，善于管理。",
      "positive": "稳重可靠，善于理财管理，有福气",
      "negative": "过于保守，缺乏创新，安于现状"
    },
    "太阴": {
      "type": "富星",
      "description": "太阴星代表财富、温柔、内涵。命宫有太阴星的人，性格温柔，内心丰富。",
      "positive": "温柔体贴，内心丰富，财运亨通",
      "negative": "过于敏感，容易多愁善感"
    },
    "贪狼": {
      "type": "桃花星",
      "description": "贪狼代表欲望、魅力、多才多艺。命宫有贪狼星的人，多才多艺，魅力十足。",
      "positive": "多才多艺，魅力十足，善于交际",
      "negative": "欲望过多，容易放纵，桃花多"
    },
    "巨门": {
      "type": "暗星",
      "description": "巨门代表口才、怀疑、分析。命宫有巨门星的人，口才好，善于分析研究。",
      "positive": "口才好，善于分析，钻研精神强",
      "negative": "容易怀疑他人，说话太直，容易得罪人"
    },
    "天相": {
      "type": "印星",
      "description": "天相代表辅佐、公正、智慧。命宫有天相星的人，公正无私，善于辅助他人。",
      "positive": "公正无私，智慧高，善于辅助",
      "negative": "过于依赖他人，缺乏主见"
    },
    "天梁": {
      "type": "荫星",
      "description": "天梁代表慈悲、耐心、老人。命宫有天梁星的人，有慈悲心，有长辈缘。",
      "positive": "有慈悲心，有耐心，受人尊敬",
      "negative": "过于唠叨，容易操心"
    },
    "七杀": {
      "type": "将星",
      "description": "七杀代表行动、创业、权威。命宫有七杀星的人，行动力强，适合创业。",
      "positive": "行动力强，有创业精神，敢作敢为",
      "negative": "过于冲动，容易冒险，脾气暴躁"
    },
    "破军": {
      "type": "破坏星",
      "description": "破军代表突破、创新、冒险。命宫有破军星的人，喜欢突破，勇于创新。",
      "positive": "勇于创新，敢于突破，不甘平庸",
      "negative": "过于冲动，缺乏稳定性"
    }
  },
  "palaces": {
    "命宫": {
      "name": "命宫",
      "meaning": "主宰一生运势的宫位，主性格、天赋、命运",
      "focus": "性格特点、天赋能力、人生方向"
    },
    "兄弟": {
      "name": "兄弟宫",
      "meaning": "看兄弟姐妹、朋友同事、合作伙伴关系",
      "focus": "兄弟情谊、朋友关系、合作运"
    },
    "夫妻": {
      "name": "夫妻宫",
      "meaning": "看婚姻感情、恋爱关系、配偶情况",
      "focus": "婚姻感情、恋爱运、配偶特点"
    },
    "子女": {
      "name": "子女宫",
      "meaning": "看子女运、晚辈关系、生殖能力",
      "focus": "子女情况、晚辈关系、子女运"
    },
    "财帛": {
      "name": "财帛宫",
      "meaning": "看财运、收入来源、理财能力",
      "focus": "财运收入、理财方式、财富积累"
    },
    "疾厄": {
      "name": "疾厄宫",
      "meaning": "看健康、疾病、意外灾害",
      "focus": "身体健康、疾病预防、养生方式"
    },
    "迁移": {
      "name": "迁移宫",
      "meaning": "看出行、迁移、人际关系",
      "focus": "外出运、人际关系、社交能力"
    },
    "交友": {
      "name": "交友宫",
      "meaning": "看朋友、同事、下属关系",
      "focus": "朋友关系、同事相处、下属管理"
    },
    "官禄": {
      "name": "官禄宫",
      "meaning": "看事业、工作、上司关系",
      "focus": "事业发展、工作表现、上司关系"
    },
    "田宅": {
      "name": "田宅宫",
      "meaning": "看房产、不动产、家庭环境",
      "focus": "房产运、不动产、家庭环境"
    },
    "福德": {
      "name": "福德宫",
      "meaning": "看精神享受、道德修养、私生活",
      "focus": "精神生活、道德修养、私生活"
    },
    "父母": {
      "name": "父母宫",
      "meaning": "看父母关系、长辈运势、家族背景",
      "focus": "父母关系、长辈运势、家族背景"
    }
  }
}
```

#### 3.1.2 添加解释API
**文件**：`backend/app/api/explanation.py`

```python
from fastapi import APIRouter
import json
from pathlib import Path

router = APIRouter()

# 加载解释数据
EXPLANATION_FILE = Path(__file__).parent.parent / "data" / "astro_explanations.json"

def load_explanations():
    with open(EXPLANATION_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

@router.get("/stars")
def get_all_stars():
    """获取所有星曜解释"""
    data = load_explanations()
    return data["stars"]

@router.get("/stars/{star_name}")
def get_star_explanation(star_name: str):
    """获取单个星曜解释"""
    data = load_explanations()
    stars = data["stars"]
    if star_name not in stars:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="星曜不存在")
    return stars[star_name]

@router.get("/palaces")
def get_all_palaces():
    """获取所有宫位解释"""
    data = load_explanations()
    return data["palaces"]

@router.get("/palaces/{palace_name}")
def get_palace_explanation(palace_name: str):
    """获取单个宫位解释"""
    data = load_explanations()
    palaces = data["palaces"]
    if palace_name not in palaces:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="宫位不存在")
    return palaces[palace_name]
```

#### 3.1.3 注册路由
**文件**：`backend/app/main.py`

```python
from app.api import explanation

app.include_router(explanation.router, prefix="/api/v1/explanation", tags=["explanation"])
```

#### 3.1.4 前端添加解释显示
**文件**：`frontend/src/pages/AstrolabeDetailPage.tsx`

在每个宫位卡片中添加星曜解释：

```typescript
const [starExplanations, setStarExplanations] = useState<Record<string, StarExplanation>>({});

// 获取星曜解释
useEffect(() => {
  const fetchExplanations = async () => {
    const response = await fetch('http://localhost:8000/api/v1/explanation/stars');
    const data = await response.json();
    setStarExplanations(data);
  };
  fetchExplanations();
}, []);

// 在宫位卡片中显示
<div className="space-y-2 mb-4">
  {palace.stars.map((star, starIndex) => (
    <div key={starIndex} className="bg-white/5 rounded-xl p-3">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg font-semibold text-white">{star.name}</span>
        <StarTypeBadge type={star.type} />
      </div>
      {starExplanations[star.name] && (
        <div className="text-white/70 text-sm">
          {starExplanations[star.name].description}
        </div>
      )}
    </div>
  ))}
</div>
```

---

### 3.2 移动端显示优化（1天）

#### 3.2.1 响应式字体调整
**文件**：`frontend/src/pages/HomePage.tsx`

```css
/* 添加响应式字体大小 */
<h1 className="text-2xl sm:text-3xl font-bold ...">  {/* 小屏2xl，大屏3xl */}
<p className="text-sm sm:text-base ...">  {/* 小屏sm，大屏base */}
```

#### 3.2.2 触摸优化
```typescript
// 增大点击区域
<button className="min-h-[44px] min-w-[44px] ...">  {/* iOS推荐最小44px */}

// 添加触摸反馈
<button
  onTouchStart={() => setActive(true)}
  onTouchEnd={() => setActive(false)}
  className={active ? 'scale-95' : ''}
>
```

#### 3.2.3 滚动优化
```css
/* 添加平滑滚动 */
.overflow-y-auto {
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;  /* iOS平滑滚动 */
}
```

---

### 3.3 清理调试代码和优化性能（1天）

#### 3.3.1 移除调试日志
**文件**：`frontend/src/pages/AstrolabeFormPage.tsx`

```typescript
// 移除所有 console.log
// console.log('🚀 开始排盘计算，发送请求:', { birthday, hour, gender });  ❌
```

#### 3.3.2 优化API请求
**文件**：`frontend/src/utils/api.ts`

添加请求重试和超时：

```typescript
export async function calculateAstrolabe(request: AstrolabeRequest): Promise<AstrolabeResponse> {
  const url = `${API_BASE_URL}/astrolabe/calculate`;
  const MAX_RETRIES = 3;
  const TIMEOUT = 10000;  // 10秒

  for (let i = 0; i < MAX_RETRIES; i++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT);

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`计算失败: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (i === MAX_RETRIES - 1) throw error;
      // 等待1秒后重试
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  throw new Error('请求失败');
}
```

#### 3.3.3 添加加载骨架屏
**文件**：`frontend/src/components/Skeleton.tsx`

```typescript
export function AstrolabeSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(12)].map((_, i) => (
        <div key={i} className="bg-white/5 rounded-2xl p-5 animate-pulse">
          <div className="h-6 bg-white/10 rounded mb-3"></div>
          <div className="h-4 bg-white/10 rounded w-2/3"></div>
        </div>
      ))}
    </div>
  );
}
```

---

## 📅 Phase 1 时间规划

| 任务 | 预计时间 | 优先级 |
|------|---------|--------|
| **每日运势** | | |
| - 数据库设计 | 0.5天 | P0 |
| - 后端API开发 | 1天 | P0 |
| - 前端页面开发 | 1天 | P0 |
| - 测试与优化 | 0.5天 | P0 |
| **命盘历史** | | |
| - 后端优化 | 0.5天 | P0 |
| - 前端页面开发 | 0.5天 | P0 |
| **功能优化** | | |
| - 添加命盘解释 | 1天 | P0 |
| - 移动端优化 | 1天 | P0 |
| - 清理和性能优化 | 1天 | P0 |
| **总计** | **~8天** | |

---

## ✅ 完成标准

### 每日运势
- [x] 用户能查看今日运势
- [x] 支持12宫位运势显示
- [x] 开运信息准确显示
- [x] 日期切换功能正常
- [x] 移动端显示流畅

### 命盘历史
- [x] 显示所有历史命盘
- [x] 支持搜索功能
- [x] 支持删除命盘
- [x] 点击查看详情

### 功能优化
- [x] 命盘有详细解释
- [x] 移动端体验良好
- [x] 无调试日志
- [x] 性能流畅

---

肉肉，这个详细的 Phase 1 实施计划怎么样？需要我开始实现哪个功能？
