# Phase 2 详细实施计划 - 差异化功能

## 目标
在 6 周内完成差异化功能，与测测形成明显区别，建立中式命理的专业壁垒

---

## Phase 2 功能概览

### 核心差异化
- **测测**：心理测试 + 情感陪伴 + 西方心理学
- **星语App**：紫微斗数 + 八字合婚 + 中式玄学知识库

---

## 功能 1：紫微斗数百科全书 📚 优先级：P1
**预计时间**：5天
**核心价值**：专业知识壁垒，用户学习和查询

### 1.1 数据库扩展（1天）

#### 星曜组合解释
**文件**：`backend/app/data/star_combinations.json`

```json
{
  "combinations": [
    {
      "stars": ["紫微", "天机"],
      "name": "紫微天机",
      "description": "紫微遇天机，化帝坐权，主贵显，有智慧",
      "positive": "领导力与智慧并重，适合管理层",
      "negative": "容易思虑过多",
      "suitable_career": ["管理", "策划", "教育"]
    },
    {
      "stars": ["太阳", "太阴"],
      "name": "日月同宫",
      "description": "日月同宫，主富贵，男命吉，女命更吉",
      "positive": "阴阳调和，事业财富双收",
      "negative": "容易操劳",
      "suitable_career": ["商业", "艺术", "公关"]
    },
    {
      "stars": ["七杀", "贪狼"],
      "name": "七杀贪狼",
      "description": "七杀遇贪狼，桃花旺盛，创业命",
      "positive": "创业能力强，人际关系广",
      "negative": "桃花多，需防烂桃花",
      "suitable_career": ["创业", "销售", "娱乐"]
    }
    // ... 更多组合
  ]
}
```

#### 四化解释
**文件**：`backend/app/data/transformations.json`

```json
{
  "transformations": {
    "化禄": {
      "name": "化禄",
      "meaning": "主财运、福气、顺利",
      "description": "化禄星入命，主一生财运亨通，有贵人相助",
      "effect": "增强宫位吉运"
    },
    "化权": {
      "name": "化权",
      "meaning": "主权势、掌管、竞争",
      "description": "化权星入命，主有权柄，适合管理",
      "effect": "增强控制力和影响力"
    },
    "化科": {
      "name": "化科",
      "meaning": "主名声、科甲、贵人",
      "description": "化科星入命，主有名望，适合学术",
      "effect": "增强名声和贵人运"
    },
    "化忌": {
      "name": "化忌",
      "meaning": "主欠债、变动、是非",
      "description": "化忌星入命，主多波折，需谨慎",
      "effect": "增加挑战和变数"
    }
  }
}
```

### 1.2 后端 API 开发（1天）

#### 星曜组合 API
**文件**：`backend/app/api/encyclopedia.py`

```python
@router.get("/star-combinations")
def get_star_combinations():
    """获取所有星曜组合解释"""
    combinations_file = Path(__file__).parent.parent / "data" / "star_combinations.json"
    with open(combinations_file, 'r', encoding='utf-8') as f:
        return json.load(f)["combinations"]

@router.get("/star-combinations/{star1}/{star2}")
def get_star_combination(star1: str, star2: str):
    """获取两个星曜的组合解释"""
    combinations_file = Path(__file__).parent.parent / "data" / "star_combinations.json"
    with open(combinations_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
        for combo in data["combinations"]:
            if set(combo["stars"]) == {star1, star2}:
                return combo
        raise HTTPException(status_code=404, detail="未找到该组合解释")
```

#### 四化 API
```python
@router.get("/transformations")
def get_transformations():
    """获取四化解释"""
    from app.data.transformations import TRANSFORMATIONS
    return TRANSFORMATIONS
```

### 1.3 前端页面开发（2天）

#### 百科首页
**文件**：`frontend/src/pages/EncyclopediaPage.tsx`

```typescript
export default function EncyclopediaPage() {
  return (
    <div>
      <Tabs>
        <Tab label="14主星">
          <StarList />
        </Tab>
        <Tab label="12宫位">
          <PalaceList />
        </Tab>
        <Tab label="星曜组合">
          <StarCombinations />
        </Tab>
        <Tab label="四化">
          <Transformations />
        </Tab>
      </Tabs>
    </div>
  );
}
```

#### 星曜卡片组件
**文件**：`frontend/src/components/StarCard.tsx`

```typescript
interface StarCardProps {
  name: string;
  type: string;
  description: string;
  positive: string;
  negative: string;
}

export function StarCard({ name, type, description, positive, negative }: StarCardProps) {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
      <div className="flex items-center gap-4 mb-4">
        <div className="text-4xl">⭐</div>
        <div>
          <h3 className="text-2xl font-bold text-white">{name}</h3>
          <span className="text-purple-300">{type}</span>
        </div>
      </div>
      <p className="text-white/80 mb-4">{description}</p>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-500/20 rounded-xl p-4">
          <div className="text-green-300 font-semibold mb-2">✅ 优点</div>
          <p className="text-white/70 text-sm">{positive}</p>
        </div>
        <div className="bg-red-500/20 rounded-xl p-4">
          <div className="text-red-300 font-semibold mb-2">⚠️ 注意</div>
          <p className="text-white/70 text-sm">{negative}</p>
        </div>
      </div>
    </div>
  );
}
```

### 1.4 测试与优化（1天）

---

## 功能 2：AI命理解读 🤖 优先级：P1
**预计时间**：4天
**核心价值**：商业化核心，付费功能

### 2.1 AI服务集成（1天）

#### 智谱AI配置
**文件**：`backend/app/core/ai.py`

```python
from zhipuai import ZhipuAI

class AIService:
    def __init__(self):
        self.client = ZhipuAI(api_key=settings.ZHIPUAI_API_KEY)

    def generate_interpretation(self, astrolabe_data: dict, user_name: str) -> str:
        """生成命盘解读"""

        prompt = f"""
你是一位精通紫微斗数的命理大师。请根据以下命盘进行专业解读：

【命盘信息】
- 姓名：{user_name}
- 出生日期：{astrolabe_data['birthday']}
- 出生时辰：{astrolabe_data['hour']}时
- 性别：{astrolabe_data['gender']}

【命宫主星】
{self._format_stars(astrolabe_data.get('mingong_stars', []))}

【财帛宫主星】
{self._format_stars(astrolabe_data.get('caibo_stars', []))}

【官禄宫主星】
{self._format_stars(astrolabe_data.get('guanlu_stars', []))}

【夫妻宫主星】
{self._format_stars(astrolabe_data.get('fuqi_stars', []))}

请从以下维度进行解读（每部分150-200字）：

1. 性格特点（基于命宫）
2. 事业发展（基于官禄宫）
3. 财运分析（基于财帛宫）
4. 感情婚姻（基于夫妻宫）
5. 开运建议

要求：
- 使用传统紫微斗数术语
- 结合现代生活场景
- 语言温和委婉
- 多给予鼓励和正能量
- 避免绝对化的断语
"""

        response = self.client.chat.completions.create(
            model="glm-4",
            messages=[
                {"role": "system", "content": "你是一位精通紫微斗数的命理大师，精通中国传统命理学，擅长用通俗易懂的语言解读命盘。"},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=2000
        )

        return response.choices[0].message.content

    def _format_stars(self, stars: list) -> str:
        """格式化星曜列表"""
        return "、".join([s.get('name', '') for s in stars])
```

### 2.2 API开发（1天）

**文件**：`backend/app/api/ai.py`

```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_active_user
from app.core.ai import AIService
from app.models import User, Astrolabe

router = APIRouter()
ai_service = AIService()

@router.post("/interpretation")
def generate_interpretation(
    astrolabe_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """生成AI命理解读"""

    # 检查是否是VIP用户
    if not current_user.is_vip:
        raise HTTPException(
            status_code=403,
            detail="此功能需要VIP会员，请先订阅"
        )

    # 检查今日解读次数
    today_count = db.query(AIInterpretation).filter(
        AIInterpretation.user_id == current_user.id,
        AIInterpretation.created_at >= date.today()
    ).count()

    if today_count >= 3:
        raise HTTPException(
            status_code=429,
            detail="每日免费解读次数已用完，请明天再来或升级VIP"
        )

    # 获取命盘数据
    astrolabe = db.query(Astrolabe).filter(
        Astrolabe.id == astrolabe_id,
        Astrolabe.user_id == current_user.id
    ).first()

    if not astrolabe:
        raise HTTPException(status_code=404, detail="命盘不存在")

    # 生成解读
    interpretation = ai_service.generate_interpretation(
        astrolabe.data,
        current_user.username
    )

    # 保存解读记录
    record = AIInterpretation(
        user_id=current_user.id,
        astrolabe_id=astrolabe_id,
        content=interpretation
    )
    db.add(record)
    db.commit()

    return {"interpretation": interpretation}
```

### 2.3 前端页面开发（1天）

**文件**：`frontend/src/pages/AIInterpretationPage.tsx`

```typescript
export default function AIInterpretationPage() {
  const [interpretation, setInterpretation] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/ai/interpretation`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ astrolabe_id: selectedId })
      });

      const data = await res.json();
      setInterpretation(data.interpretation);
    } catch (error) {
      alert('生成失败：' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={generate}>
        {loading ? '生成中...' : '🤖 AI解读'}
      </button>

      {interpretation && (
        <div className="prose prose-invert max-w-none">
          {interpretation.split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      )}
    </div>
  );
}
```

### 2.4 测试与优化（1天）

---

## 功能 3：八字合婚测算 💕 优先级：P1
**预计时间**：5天
**核心价值**：社交传播点

### 3.1 八字算法实现（2天）

**文件**：`backend/app/utils/bazi.py`

```python
def calculate_bazi(birthday: str, hour: int, gender: str) -> dict:
    """计算八字"""
    birth_date = datetime.strptime(birthday, "%Y-%m-%d")

    # 年柱
    year_gan_zhi = get_year_gan_zhi(birth_date.year)

    # 月柱（基于年干和月份）
    month_gan_zhi = get_month_gan_zhi(birth_date.year, birth_date.month)

    # 日柱
    day_gan_zhi = get_day_gan_zhi(birth_date)

    # 时柱（基于日干和时辰）
    hour_gan_zhi = get_hour_gan_zhi(birth_date, hour)

    # 五行分析
    wuxing = analyze_wuxing(year_gan_zhi, month_gan_zhi, day_gan_zhi, hour_gan_zhi)

    # 十神分析
    shishen = analyze_shishen(year_gan_zhi, day_gan_zhi, gender)

    return {
        "year": year_gan_zhi,
        "month": month_gan_zhi,
        "day": day_gan_zhi,
        "hour": hour_gan_zhi,
        "wuxing": wuxing,
        "shishen": shishen,
        "day_master": day_gan_zhi[0]  # 日干（日主）
    }

def analyze_marriage_compatibility(
    bazi1: dict,
    bazi2: dict,
    gender1: str,
    gender2: str
) -> dict:
    """八字合婚分析"""

    scores = {}
    advices = []

    # 1. 日主五行相生相克得分（30分）
    wuxing_map = {
        "甲": "木", "乙": "木",
        "丙": "火", "丁": "火",
        "戊": "土", "己": "土",
        "庚": "金", "辛": "金",
        "壬": "水", "癸": "水"
    }

    day_master1 = wuxing_map[bazi1["day_master"]]
    day_master2 = wuxing_map[bazi2["day_master"]]

    # 五行生克关系
    sheng_ke = {
        "木": {"木": 80, "火": 90, "土": 60, "金": 50, "水": 85},
        "火": {"木": 85, "火": 70, "土": 80, "金": 60, "水": 50},
        "土": {"木": 60, "火": 80, "土": 75, "金": 85, "水": 70},
        "金": {"木": 50, "火": 85, "土": 90, "金": 70, "水": 80},
        "水": {"木": 90, "火": 50, "土": 70, "金": 85, "水": 75}
    }

    scores["wuxing"] = sheng_ke[day_master1][day_master2]

    # 2. 日柱地支六合三合（25分）
    liu_he = {
        "子": "丑", "丑": "子", "寅": "亥", "卯": "戌",
        "辰": "酉", "巳": "申", "午": "未", "未": "午",
        "申": "巳", "酉": "辰", "戌": "卯", "亥": "寅"
    }

    san_he = {
        "寅": "午戌", "午": "寅戌", "戌": "寅午",
        "巳": "酉丑", "酉": "巳丑", "丑": "巳酉",
        "申": "子辰", "子": "申辰", "辰": "申子",
        "亥": "卯未", "卯": "亥未", "未": "亥卯"
    }

    day_zhi1 = bazi1["day"][1]
    day_zhi2 = bazi2["day"][1]

    if liu_he[day_zhi1] == day_zhi2:
        scores["zhi"] = 25
        advices.append("日支六合，天作之合")
    elif day_zhi1 in san_he.get(day_zhi2, "") or day_zhi2 in san_he.get(day_zhi1, ""):
        scores["zhi"] = 20
        advices.append("日支三合，配合默契")
    else:
        scores["zhi"] = 10

    # 3. 年柱相配（15分）
    year_gan1 = bazi1["year"][0]
    year_gan2 = bazi2["year"][0]

    # 天干五合
    wu_he = {
        "甲": "己", "己": "甲",
        "乙": "庚", "庚": "乙",
        "丙": "辛", "辛": "丙",
        "丁": "壬", "壬": "丁",
        "戊": "癸", "癸": "戊"
    }

    if wu_he[year_gan1] == year_gan2:
        scores["year"] = 15
        advices.append("年干五合，门当户对")
    else:
        scores["year"] = 10

    # 4. 十神互补（20分）
    shishen1 = bazi1.get("shishen", {})
    shishen2 = bazi2.get("shishen", {})

    # 检查是否互补（如正财配偏财，官杀配食伤）
    complementary = 0
    if "正财" in shishen1.values() and "偏财" in shishen2.values():
        complementary += 10
        advices.append("财运互补，理财有道")
    if "正官" in shishen1.values() and "七杀" in shishen2.values():
        complementary += 10
        advices.append("刚柔并济，相辅相成")

    scores["shishen"] = 20 if complementary >= 20 else 10

    # 5. 整体评分
    overall_score = sum(scores.values())
    overall_score = min(99, overall_score)  # 最高99分

    # 匹配等级
    if overall_score >= 90:
        level = "天作之合"
        color = "red"
    elif overall_score >= 80:
        level = "上等婚配"
        color = "pink"
    elif overall_score >= 70:
        level = "中等婚配"
        color = "yellow"
    elif overall_score >= 60:
        level = "需要磨合"
        color = "gray"
    else:
        level = "缘分较浅"
        color = "blue"

    return {
        "overall_score": overall_score,
        "level": level,
        "color": color,
        "scores": scores,
        "advices": advices,
        "bazi1": bazi1,
        "bazi2": bazi2
    }
```

### 3.2 API开发（1天）

**文件**：`backend/app/api/marriage.py`

```python
@router.post("/calculate")
def calculate_marriage(
    data: MarriageRequest
):
    """八字合婚测算"""

    # 计算两人八字
    bazi1 = calculate_bazi(data.birthday1, data.hour1, data.gender1)
    bazi2 = calculate_bazi(data.birthday2, data.hour2, data.gender2)

    # 分析匹配度
    compatibility = analyze_marriage_compatibility(
        bazi1, bazi2, data.gender1, data.gender2
    )

    return compatibility
```

### 3.3 前端页面开发（1天）

**文件**：`frontend/src/pages/MarriagePage.tsx`

```typescript
export default function MarriagePage() {
  const [person1, setPerson1] = useState({ birthday: '', hour: 2, gender: '女' });
  const [person2, setPerson2] = useState({ birthday: '', hour: 2, gender: '男' });
  const [result, setResult] = useState(null);

  const calculate = async () => {
    const res = await fetch('/api/v1/marriage/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...person1, ...person2 })
    });

    setResult(await res.json());
  };

  return (
    <div>
      <PersonInput title="甲方" data={person1} onChange={setPerson1} />
      <div className="text-center text-4xl my-8">💕</div>
      <PersonInput title="乙方" data={person2} onChange={setPerson2} />

      <button onClick={calculate}>
        开始合婚
      </button>

      {result && (
        <div>
          <ScoreCircle score={result.overall_score} />
          <MatchLevel level={result.level} color={result.color} />
          <AdviceList advices={result.advices} />
        </div>
      )}
    </div>
  );
}
```

### 3.4 测试与优化（1天）

---

## 功能 4：每周一测 🎯 优先级：P2
**预计时间**：3天
**核心价值**：趣味互动，传播功能

### 实施简述

1. **创建测试数据库**（1天）
   - 守护星测试
   - 命格类型测试
   - 适合职业测试

2. **API开发**（1天）
   - 提交答案
   - 计算结果
   - 保存记录

3. **前端页面**（1天）
   - 测试界面
   - 结果展示
   - 分享功能

---

## 📅 Phase 2 时间规划

| 功能 | 预计时间 | 优先级 | 价值 |
|------|---------|--------|------|
| 紫微百科 | 5天 | P1 | 知识壁垒 |
| AI解读 | 4天 | P1 | 付费核心 |
| 八字合婚 | 5天 | P1 | 社交传播 |
| 每周一测 | 3天 | P2 | 趣味互动 |

**总计**：17天（约3周）

---

## 下一步行动

1. ✅ **立即开始**：紫微斗数百科全书
2. ⭐ **核心价值**：AI命理解读（商业化）
3. 💕 **传播点**：八字合婚测算

肉肉，准备从哪个功能开始实现？
