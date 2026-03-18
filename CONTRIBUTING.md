# 贡献指南 (Contributing Guide)

感谢你考虑为星语H5项目做出贡献！

---

## 🎯 如何贡献

### 报告问题

如果你发现了bug，请：

1. 检查 [Issues](https://github.com/yourusername/xingyu-h5/issues) 是否已有相同问题
2. 如果没有，创建新Issue，包含：
   - 清晰的标题
   - 详细的问题描述
   - 复现步骤
   - 预期行为
   - 实际行为
   - 环境信息（浏览器、操作系统等）

### 提交代码

#### 1. Fork项目

点击GitHub页面右上角的Fork按钮

#### 2. 克隆仓库

```bash
git clone https://github.com/yourusername/xingyu-h5.git
cd xingyu-h5
```

#### 3. 创建分支

```bash
git checkout -b feature/your-feature-name
# 或
git checkout -b fix/your-bug-fix
```

#### 4. 进行修改

- 遵循现有代码风格
- 添加必要的注释
- 更新相关文档
- 确保所有测试通过

#### 5. 提交修改

```bash
git add .
git commit -m "feat: 添加某功能" 或 "fix: 修复某问题"
```

**提交信息格式**：

```
<type>(<scope>): <subject>

<body>

<footer>
```

**类型（type）**：
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建/工具相关

**示例**：

```
feat(tarot): 添加新的塔罗牌阵

- 添加圣三角牌阵
- 添加十字牌阵
- 更新文档

Closes #123
```

#### 6. 推送到你的Fork

```bash
git push origin feature/your-feature-name
```

#### 7. 创建Pull Request

1. 访问你Fork的GitHub页面
2. 点击"New Pull Request"
3. 填写PR描述
4. 等待代码审查

---

## 📝 代码规范

### JavaScript

- 使用ES6+语法
- 使用JSDoc注释
- 遵循模块模式（IIFE）

```javascript
/**
 * 函数描述
 * @param {Type} param - 参数说明
 * @returns {Type} 返回值说明
 */
function example(param) {
    // 实现
}
```

### HTML/CSS

- 使用语义化HTML
- 遵循BEM命名规范
- 使用CSS变量

```css
.block {}
.block__element {}
.block--modifier {}
```

### 测试

- 为新功能编写测试
- 确保测试覆盖率不低于30%
- 使用Jest测试框架

---

## 🧪 开发流程

### 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm start

# 3. 运行测试
npm test

# 4. 代码检查
npm run lint

# 5. 格式化代码
npm run format
```

### 测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm run test:coverage

# 监听模式
npm run test:watch
```

---

## ✅ PR检查清单

提交PR前，请确认：

- [ ] 代码通过所有测试
- [ ] 代码通过ESLint检查
- [ ] 代码格式符合Prettier规范
- [ ] 添加了必要的注释
- [ ] 更新了相关文档
- [ ] 提交信息符合规范
- [ ] PR描述清晰完整

---

## 📧 联系方式

如有问题，请：

- 创建 [Issue](https://github.com/yourusername/xingyu-h5/issues)
- 发送邮件：rourou@xingyu.app

---

**感谢你的贡献！** 🎉
