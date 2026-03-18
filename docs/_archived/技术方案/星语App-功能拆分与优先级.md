# 星语App - 功能拆分与优先级方案

## 核心理念
- **对标测测，不是照抄**：测测=心理学测试+情感陪伴，星语=专业命理+中式玄学
- **中式理论为主**：紫微斗数、八字、五行、天干地支为核心
- **商业化路径**：免费吸引 → 付费功能 → 会员体系 → 高端咨询

---

## Phase 1: 核心留存功能（Weeks 1-2）✅ 必做

### 1.1 当前功能完善 ✅ 已完成

#### ✅ 紫微斗数排盘
- **状态**：已完成
- **文件**：`AstrolabeFormPage.tsx`, `astrolabe.py`
- **功能**：输入生辰八字 → 生成12宫位命盘
- **保存**：localStorage持久化

#### ✅ 运势分数展示
- **状态**：已完成
- **文件**：`HomePage.tsx`, `fortune.py`
- **功能**：5维运势（爱情/财富/事业/学习/人际）

#### 🔧 待优化项
- [ ] 添加命盘解释说明（当前只显示星曜，没有解释）
- [ ] 添加历史记录查看功能
- [ ] 优化移动端显示效果

---

### 1.2 每日运势（核心留存功能）🔥 优先级：P0

#### 功能描述
- 基于用户命盘，每日更新运势
- 包含：整体运势、开运方位、幸运颜色、贵人星座
- 区别于测测的"每日一签"（我们的更专业、基于命理）

#### 实现方案

**后端API** (`backend/app/api/daily.py`)
```python
@router.get("/daily/{astrolabe_id}")
def get_daily_fortune(
    astrolabe_id: int,
    date: str = Query(default=today)
):
    """获取每日运势"""
    # 1. 获取用户命盘
    astrolabe = get_astrolabe(astrolabe_id)
    # 2. 计算当日天干地支
    # 3. 基于命宫主星+当日干支推算运势
    # 4. 返回整体运势、开运方位、幸运色
    return {
        "date": date,
        "overall_score": 85,
        "fortune_direction": "东南",
        "lucky_color": "紫色",
        "lucky_star": "天同",
        "avoid_star": "擎羊",
        "palace_fortune": {
            "命宫": {"score": 90, "advice": "..."},
            "财帛": {"score": 75, "advice": "..."},
            # ... 12宫位
        }
    }
```

**前端页面** (`frontend/src/pages/DailyFortunePage.tsx`)
```typescript
interface DailyFortuneData {
  date: string;
  overall_score: number;
  fortune_direction: string;
  lucky_color: string;
  palace_fortune: Record<string, {score: number, advice: string}>;
}

export default function DailyFortunePage() {
  // 显示日期选择器
  // 圆形运势仪表盘（整体分数）
  // 12宫位运势卡片
  // 开运小贴士（方位、颜色）
}
```

**数据库Schema**
```python
class DailyFortune(Base):
    __tablename__ = "daily_fortunes"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(Date)  # 计算日期
    astrolabe_id = Column(Integer, ForeignKey("astrolabes.id"))
    data = Column(JSON)  # 运势数据
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (UniqueConstraint('user_id', 'date'),)
```

**优先级**：🔥 P0（日活核心）
**工作量**：3天

---

### 1.3 命盘历史记录 🔥 优先级：P0

#### 功能描述
- 保存用户所有排盘记录
- 支持查看历史命盘
- 支持对比不同日期排盘差异

#### 实现方案

**前端** (`frontend/src/pages/HistoryPage.tsx`)
```typescript
export default function HistoryPage() {
  const [history, setHistory] = useState([]);

  // 从后端获取用户所有命盘
  useEffect(() => {
    fetch('/api/v1/astrolabe', {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => res.json())
      .then(data => setHistory(data));
  }, []);

  return (
    <div>
      {history.map(item => (
        <AstrolabeCard
          key={item.id}
          name={item.name}
          birthday={item.birthday}
          createdAt={item.created_at}
          onClick={() => viewDetail(item.id)}
        />
      ))}
    </div>
  );
}
```

**优先级**：🔥 P0（留存必备）
**工作量**：1天

---

## Phase 2: 差异化功能（Weeks 3-8）⭐ 核心

### 2.1 紫微斗数百科全书 📚 优先级：P1

#### 功能描述
- **中式理论核心**：紫微斗数完整知识库
- 包含：14主星详解、12宫位含义、星曜组合解释
- 区别于测测：测测没有专业命理知识库

#### 实现方案

**数据结构** (`backend/data/astro_encyclopedia.json`)
```json
{
  "stars": [
    {
      "name": "紫微",
      "type": "帝星",
      "traits": ["领导力", "权威", "尊贵"],
      "positive": "天赋异禀，有领导才能",
      "negative": "过于强势，缺乏灵活性",
      "palaces": {
        "命宫": "主贵气，有领导力",
        "财帛": "财源稳定，宜正职",
        "官禄": "掌权，宜管理层"
      }
    },
    // ... 14主星
  ],
  "palaces": [
    {
      "name": "命宫",
      "meaning": "主宰一生运势",
      "major_stars": ["紫微", "天机"],
      "analysis": "命宫为诸宫之首，主性格、天赋、命运"
    },
    // ... 12宫位
  ]
}
```

**API** (`backend/app/api/encyclopedia.py`)
```python
@router.get("/stars")
def get_all_stars():
    """获取所有星曜解释"""
    return load_encyclopedia_data()["stars"]

@router.get("/stars/{star_name}")
def get_star_detail(star_name: str):
    """获取单个星曜详解"""
    stars = load_encyclopedia_data()["stars"]
    return next(s for s in stars if s["name"] == star_name)

@router.get("/palaces")
def get_all_palaces():
    """获取所有宫位解释"""
    return load_encyclopedia_data()["palaces"]
```

**前端** (`frontend/src/pages/EncyclopediaPage.tsx`)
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
          <StarCombination />
        </Tab>
      </Tabs>
    </div>
  );
}
```

**优先级**：⭐ P1（差异化核心）
**工作量**：5天

---

### 2.2 AI命理解读 🤖 优先级：P1

#### 功能描述
- **AI解析命盘**：根据用户命盘生成个性化解读
- 基于传统紫微斗数理论 + AI生成
- 区别于测测：测测是心理测试，我们是专业命理解读

#### 实现方案

**API** (`backend/app/api/interpretation.py`)
```python
from openai import OpenAI

client = OpenAI(api_key=settings.OPENAI_API_KEY)

@router.post("/interpret")
def generate_interpretation(astrolabe_id: int):
    """生成AI命理解读"""
    # 1. 获取命盘数据
    astrolabe = get_astrolabe(astrolabe_id)

    # 2. 构建prompt（基于紫微斗数理论）
    prompt = f"""
    你是一位精通紫微斗数的命理大师。请根据以下命盘进行专业解读：

    命宫主星：{astrolabe.mingong_stars}
    财帛宫主星：{astrolabe.caibo_stars}
    官禄宫主星：{astrolabe.guanlu_stars}

    请从以下维度解读：
    1. 性格特点（基于命宫）
    2. 事业发展（基于官禄宫）
    3. 财运分析（基于财帛宫）
    4. 感情运势（基于夫妻宫）
    5. 开运建议

    要求：使用传统紫微斗数术语，结合现代生活场景
    """

    # 3. 调用AI生成
    response = client.chat.completions.create(
        model="gpt-4",
        messages=[{"role": "user", "content": prompt}]
    )

    return {"interpretation": response.choices[0].message.content}
```

**前端** (`frontend/src/components/InterpretationCard.tsx`)
```typescript
export default function InterpretationCard({ astrolabeId }) {
  const [interpretation, setInterpretation] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    const res = await fetch(`/api/v1/interpret/${astrolabeId}`, {
      method: 'POST'
    });
    const data = await res.json();
    setInterpretation(data.interpretation);
    setLoading(false);
  };

  return (
    <div>
      <button onClick={generate}>生成AI解读</button>
      {loading && <Spinner />}
      {interpretation && (
        <div className="prose">
          {interpretation.split('\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      )}
    </div>
  );
}
```

**优先级**：⭐ P1（商业化核心）
**工作量**：4天

---

### 2.3 八字合婚测算 💕 优先级：P1

#### 功能描述
- **中式婚配**：基于八字五行分析两人匹配度
- 包含：性格匹配、事业互补、家庭和谐度
- 区别于测测：测测是爱情测试，我们是八字合婚

#### 实现方案

**API** (`backend/app/api/marriage.py`)
```python
@router.post("/marriage-check")
def check_marriage_compatibility(
    user1_birthday: str,
    user1_gender: str,
    user2_birthday: str,
    user2_gender: str
):
    """八字合婚测算"""
    # 1. 计算两人八字
    bazi1 = calculate_bazi(user1_birthday, user1_gender)
    bazi2 = calculate_bazi(user2_birthday, user2_gender)

    # 2. 五行分析
    wuxing1 = analyze_wuxing(bazi1)
    wuxing2 = analyze_wuxing(bazi2)

    # 3. 计算匹配度
    compatibility = calculate_compatibility(wuxing1, wuxing2)

    return {
        "overall_score": compatibility["score"],
        "wuxing_match": compatibility["wuxing_analysis"],
        "personality_match": compatibility["personality"],
        "career_complement": compatibility["career"],
        "advice": compatibility["advice"]
    }
```

**前端** (`frontend/src/pages/MarriagePage.tsx`)
```typescript
export default function MarriagePage() {
  const [user1, setUser1] = useState({birthday: '', gender: ''});
  const [user2, setUser2] = useState({birthday: '', gender: ''});
  const [result, setResult] = useState(null);

  const check = async () => {
    const res = await fetch('/api/v1/marriage-check', {
      method: 'POST',
      body: JSON.stringify({ ...user1, ...user2 })
    });
    setResult(await res.json());
  };

  return (
    <div>
      <PersonInput title="甲方" data={user1} onChange={setUser1} />
      <PersonInput title="乙方" data={user2} onChange={setUser2} />
      <button onClick={check}>开始合婚</button>
      {result && <MarriageResult data={result} />}
    </div>
  );
}
```

**优先级**：⭐ P1（社交传播点）
**工作量**：5天

---

### 2.4 每周一测 🎯 优先级：P2

#### 功能描述
- **玄学主题测试**：不是心理测试，是玄学知识测试
- 主题：你的命格类型、你的守护星、你适合的职业
- 区别于测测：测测是心理测试，我们是命理科普

#### 实现方案

**数据结构** (`backend/data/quiz.json`)
```json
{
  "quiz_id": "guardian_star",
  "title": "测测你的守护星",
  "questions": [
    {
      "id": 1,
      "question": "你遇到困难时，第一反应是？",
      "options": [
        {"text": "冷静分析，找解决方案", "score": {"紫微": 2, "天机": 1}},
        {"text": "寻求他人帮助", "score": {"太阳": 2, "太阴": 1}},
        {"text": "直接行动，边做边调整", "score": {"七杀": 2, "破军": 1}}
      ]
    }
  ],
  "results": {
    "紫微": {
      "title": "帝王之星",
      "description": "你天生具有领导力，适合..."
    }
  }
}
```

**API** (`backend/app/api/quiz.py`)
```python
@router.post("/quiz/{quiz_id}/submit")
def submit_quiz(quiz_id: str, answers: List[int]):
    """提交测试答案"""
    quiz = load_quiz(quiz_id)

    # 计算得分
    scores = defaultdict(int)
    for q_id, answer_id in zip(quiz["questions"], answers):
        for star, score in quiz["questions"][q_id]["options"][answer_id]["score"].items():
            scores[star] += score

    # 找出最高分星曜
    guardian_star = max(scores.items(), key=lambda x: x[1])[0]
    result = quiz["results"][guardian_star]

    return result
```

**前端** (`frontend/src/pages/QuizPage.tsx`)
```typescript
export default function QuizPage({ quizId }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);

  const selectAnswer = (answerIndex) => {
    const newAnswers = [...answers, answerIndex];
    setAnswers(newAnswers);

    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      submit(newAnswers);
    }
  };

  return (
    <div>
      {result ? (
        <QuizResult data={result} />
      ) : (
        <QuestionCard
          question={questions[currentQuestion]}
          onSelect={selectAnswer}
        />
      )}
    </div>
  );
}
```

**优先级**：🎯 P2（传播功能）
**工作量**：3天

---

## Phase 3: 商业化功能（Weeks 9+）💰

### 3.1 VIP会员体系 💎 优先级：P1

#### 功能描述
- **会员等级**：普通用户、VIP月卡、VIP年卡、大师会员
- **会员权益**：
  - VIP：无限次AI解读、查看详细解释、导出命盘报告
  - 大师：一对一咨询、专属命理师服务

#### 实现方案

**数据库Schema**
```python
class VIPSubscription(Base):
    __tablename__ = "vip_subscriptions"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    tier = Column(String)  # 'monthly', 'yearly', 'master'
    start_date = Column(Date)
    end_date = Column(Date)
    status = Column(String)  # 'active', 'expired', 'cancelled'
    payment_method = Column(String)
    amount = Column(Float)
```

**API** (`backend/app/api/vip.py`)
```python
@router.post("/vip/subscribe")
def subscribe_vip(
    tier: str,
    payment_method: str,
    current_user: User = Depends(get_current_user)
):
    """订阅VIP"""
    # 1. 创建支付订单
    # 2. 调用支付接口（微信/支付宝）
    # 3. 支付成功后激活会员

    end_date = calculate_end_date(tier)
    subscription = VIPSubscription(
        user_id=current_user.id,
        tier=tier,
        start_date=date.today(),
        end_date=end_date,
        status='active'
    )
    db.add(subscription)
    db.commit()

    return {"status": "success", "end_date": end_date}

@router.get("/vip/status")
def get_vip_status(current_user: User = Depends(get_current_user)):
    """获取会员状态"""
    subscription = db.query(VIPSubscription).filter(
        VIPSubscription.user_id == current_user.id,
        VIPSubscription.status == 'active'
    ).first()

    return {
        "is_vip": subscription is not None,
        "tier": subscription.tier if subscription else None,
        "end_date": subscription.end_date if subscription else None
    }
```

**优先级**：💎 P1（收入核心）
**工作量**：7天（含支付对接）

---

### 3.2 命理咨询预约 📅 优先级：P2

#### 功能描述
- **在线咨询**：预约专业命理师一对一解读
- 咨询类型：命盘分析、运势指导、八字合婚
- 区别于测测：测测没有专业命理师

#### 实现方案

**数据库Schema**
```python
class Consultant(Base):
    __tablename__ = "consultants"

    id = Column(Integer, primary_key=True)
    name = Column(String)
    specialty = Column(String)  # '紫微斗数', '八字', '风水'
    experience = Column(Integer)  # 年资
    rating = Column(Float)
    price_per_hour = Column(Float)
    bio = Column(Text)
    available_times = Column(JSON)  # ["周一 10:00-12:00", ...]

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    consultant_id = Column(Integer, ForeignKey("consultants.id"))
    scheduled_time = Column(DateTime)
    status = Column(String)  # 'pending', 'confirmed', 'completed', 'cancelled'
    notes = Column(Text)
    payment_status = Column(String)
```

**API** (`backend/app/api/booking.py`)
```python
@router.get("/consultants")
def list_consultants():
    """获取命理师列表"""
    return db.query(Consultant).all()

@router.post("/booking")
def create_booking(
    consultant_id: int,
    scheduled_time: datetime,
    current_user: User = Depends(get_current_user)
):
    """创建预约"""
    # 1. 检查时间是否可用
    # 2. 创建预约记录
    # 3. 发送通知给命理师
    # 4. 创建支付订单
```

**前端** (`frontend/src/pages/ConsultationPage.tsx`)
```typescript
export default function ConsultationPage() {
  return (
    <div>
      <ConsultantList />
      <BookingForm />
    </div>
  );
}
```

**优先级**：📅 P2（高客单价）
**工作量**：10天

---

### 3.3 社区功能 👥 优先级：P3

#### 功能描述
- **知识分享**：用户分享命盘、交流心得
- **命理解析**：高阶用户解析他人命盘
- 区别于测测：测测是情感社区，我们是知识社区

#### 实现方案

**数据库Schema**
```python
class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String)
    content = Column(Text)
    astrolabe_id = Column(Integer, ForeignKey("astrolabes.id"))  # 关联命盘
    tags = Column(JSON)  # ["紫微斗数", "命盘解析"]
    likes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True)
    post_id = Column(Integer, ForeignKey("posts.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    content = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
```

**优先级**：👥 P3（长期运营）
**工作量**：15天

---

## 功能优先级总结

### 🔥 Phase 1（2周）- 必做
1. ✅ 紫微斗数排盘（已完成）
2. 🔥 每日运势（P0，3天）
3. 🔥 命盘历史记录（P0，1天）
4. 🔧 当前功能优化（P0，3天）

**总计**：~10天

### ⭐ Phase 2（6周）- 核心差异化
1. 📚 紫微斗数百科全书（P1，5天）
2. 🤖 AI命理解读（P1，4天）
3. 💕 八字合婚测算（P1，5天）
4. 🎯 每周一测（P2，3天）

**总计**：~17天

### 💰 Phase 3（8周+）- 商业化
1. 💎 VIP会员体系（P1，7天）
2. 📅 命理咨询预约（P2，10天）
3. 👥 社区功能（P3，15天）

**总计**：~32天

---

## 与测测的差异化对比

| 维度 | 测测 | 星语App |
|------|------|---------|
| **核心定位** | 心理测试+情感陪伴 | 专业命理+中式玄学 |
| **理论基础** | 现代心理学 | 紫微斗数、八字、五行 |
| **主要功能** | 性格测试、心理评估、情感社区 | 排盘、运势、命理解读、合婚 |
| **AI应用** | 心理分析、情感陪伴 | 命盘解读、运势推算 |
| **社区氛围** | 情感倾诉、心理互助 | 知识分享、命理交流 |
| **商业化** | 会员解锁更多测试 | VIP无限解读、专家咨询 |

---

## 下一步建议

肉肉，建议你从以下功能中选择：

1. **立即开始**（Phase 1，2周完成）
   - [ ] 每日运势（核心留存）
   - [ ] 命盘历史记录
   - [ ] 当前功能优化

2. **第二阶段**（Phase 2，6周完成）
   - [ ] 紫微斗数百科（差异化核心）
   - [ ] AI命理解读（商业化核心）
   - [ ] 八字合婚（社交传播）

3. **第三阶段**（Phase 3，按需开发）
   - [ ] VIP会员（开始赚钱）
   - [ ] 专家咨询（高客单价）

你想先做哪个功能？我帮你实现！
