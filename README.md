# Play Skills - 玩一玩技能集合

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License">
  <img src="https://img.shields.io/badge/Claude%20Code-✓-purple.svg" alt="Claude Code">
</p>

> 趣味技能集合：内容创作、娱乐工具、实验性功能

本项目是从 [methodology-skills](https://github.com/konglong87/methodology-skills) 分离出来的非方法论相关技能集合，专注内容创作、娱乐工具和实验性功能。

## 📦 包含的技能

### 🎯 微信公众号文章生成器 (WeChat Article Writer)

自动化微信公众号文章创作工具，使用 AI 内置能力生成高质量文章，并自动生成配套的信息图。

**适用场景**: 创建微信公众号文章、技术教程、行业分析、知识分享

**核心功能**:
- ✍️ **AI 内容创作** - 使用 AI 工具内置能力自动生成文章内容
- 📊 **信息图生成** - 自动生成 2 张 PNG 信息图
- 📝 **多版本输出** - 自动生成 4 个文章版本，完美兼容微信公众号
- 🔍 **Exa AI 联网搜索** - 强制优先使用 Exa AI 进行高质量搜索

### 🎯 算命系统

融合紫微斗数、生辰八字、盲派、南北派四大派系的综合命理推算系统，提供专业的命理分析报告。

**适用场景**: 算命、八字算命、紫微斗数、命理分析、算一卦、看命

**核心功能**:
- 🔮 **四大派系融合** - 紫微斗数、生辰八字、盲派、南北派
- 💫 **5轮验证机制** - 确保结论可靠性，LLM反复review推理过程
- 🎨 **一键生成图片** - 自动生成PNG信息图（横版+竖版）

### 🧠 Bionic Memory

智能记忆系统，支持跨会话知识管理和经验沉淀。

**适用场景**: 知识管理、经验沉淀、跨会话记忆

**核心功能**:
- 💾 **持久化存储** - 知识跨会话保存
- 🔍 **智能检索** - 语义化搜索历史知识
- 📊 **结构化管理** - 分类组织知识库

### 🎨 信息图生成器 (Infographic Generator)

智能信息图生成工具，支持自然语言描述自动生成专业信息图，配备动态风格选择系统。

**适用场景**: 创建知识科普、数据可视化、流程说明、对比分析等信息图

**核心功能**:
- 🎨 **动态风格选择** - 三层优先级：用户指定 > LLM智能选择 > 可爱风格兜底
- 🏷️ **智能标题生成** - 自动提取有意义的标题和副标题
- 📐 **横竖双版输出** - 默认同时生成横版(1920x1080)和竖版(1080x1920)
- 🖼️ **8种视觉风格** - 科技风、可爱风、手绘风、简约风、教学风、笔记风、漫画风、Bento风

## 🎯 项目定位

本项目与 [methodology-skills](https://github.com/konglong87/methodology-skills) 的区别：

| 项目 | 定位 | 内容 |
|------|------|------|
| **methodology-skills** | 方法论工具箱 | 第一性原理、目标导向、PDCA、DDD、SWOT、MVP First等 |
| **play-skills** | 趣味技能集合 | 内容创作、娱乐工具、实验性功能 |

---

## 🔄 更新

### 更新插件

```bash
# Claude Code
cd ~/.claude/plugins/play-skills
git pull

# Cursor
cd ~/play-skills
git pull

# OpenCode
cd ~/play-skills
git pull
```

### 查看版本

```bash
# 查看当前版本
cat ~/.claude/plugins/play-skills/VERSION

# 查看更新日志
cat ~/.claude/plugins/play-skills/CHANGELOG.md
```

---

## ❓ 常见问题

### Q1: 微信公众号文章生成器无法联网搜索？

**解决方案**：
1. 检查是否配置了 Exa AI MCP Server
   ```bash
   claude mcp list
   ```
2. 如果未配置，运行：
   ```bash
   claude mcp add exa-search "https://api.exa.ai/mcp?key=YOUR_EXA_API_KEY" -t http
   ```
3. 如果仍无法使用，系统会自动降级使用内置知识库

### Q2: 算命系统输出错误？

**解决方案**：
- 确保所有信息都已提供：姓名、性别、出生日期、时辰、地点
- 使用标准格式：`张三 男 2002年10月6日 下午2点 北京`
- 支持农历格式：`农历十月初六`

### Q3: 信息图生成失败？

**解决方案**：
1. 检查 Node.js 版本：
   ```bash
   node --version  # 需要 >= 16.0.0
   ```
2. 安装依赖：
   ```bash
   cd skills/infographic-generator
   npm install
   ```

### Q4: 如何在多个工具中使用？

**答案**：
- Claude Code：通过 plugin 机制自动加载
- Cursor：复制到 `~/.cursor/rules/` 目录
- OpenCode：复制到 `~/.opencode/skills/` 目录
- 所有平台的核心功能完全一致

---

## 🐛 故障排除

### 日志查看

```bash
# Claude Code 日志
cat ~/.claude/logs/latest.log

# 查看 skill 执行日志
tail -f ~/.claude/logs/latest.log
```

### 重置配置

```bash
# 删除插件重新安装
rm -rf ~/.claude/plugins/play-skills
git clone https://github.com/konglong87/play_play.git ~/.claude/plugins/play-skills
```

---

## 🤝 贡献指南

欢迎贡献新的趣味技能！

### 贡献流程

1. Fork 本仓库
2. 创建新分支：`git checkout -b feature/new-skill`
3. 添加新 skill 到 `skills/` 目录
4. 更新 `plugin.json` 和 `README.md`
5. 提交 PR

### Skill 结构要求

```
skills/your-skill/
├── SKILL.md          # Skill 定义文件（必需）
├── EXTEND.md         # 扩展配置（可选）
├── templates/        # 模板文件（可选）
└── tools/            # 工具脚本（可选）
```

---

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

---

## 🙏 致谢

感谢以下项目和技术的启发：
- [Claude Code](https://claude.ai/code) - AI 编程助手
- [Exa AI](https://exa.ai) - 高质量 AI 搜索引擎
- [Remotion](https://remotion.dev) - React 视频生成框架

---

| 项目 | 定位 | 内容 |
|------|------|------|
| **methodology-skills** | 方法论工具箱 | 第一性原理、目标导向、PDCA、DDD、SWOT、MVP First等 |
| **play-skills** | 趣味技能集合 | 内容创作、娱乐工具、实验性功能 |

## 📥 安装

### 前置要求

- **Node.js** >= 16.0.0（用于信息图生成）
- **Python** >= 3.8（用于算命系统）
- **Claude Code** / **Cursor** / **OpenCode** 等 AI 工具

### 方式一：Claude Code（推荐）

```bash
# 1. 克隆仓库到 Claude Code 插件目录
git clone https://github.com/konglong87/play_play.git ~/.claude/plugins/play-skills

# 2. 验证安装
claude plugin list

# 3. 配置 Exa AI 搜索（推荐，用于微信公众号文章生成）
claude mcp add exa-search "https://api.exa.ai/mcp?key=YOUR_EXA_API_KEY" -t http

# 获取 Exa AI API Key: https://exa.ai
```

### 方式二：Cursor

```bash
# 1. 克隆仓库
git clone https://github.com/konglong87/play_play.git ~/play-skills

# 2. 创建符号链接到 Cursor rules 目录
mkdir -p ~/.cursor/rules
ln -s ~/play-skills/skills/* ~/.cursor/rules/

# 3. 验证安装
ls -la ~/.cursor/rules/
```

### 方式三：OpenCode

```bash
# 1. 克隆仓库
git clone https://github.com/konglong87/play_play.git ~/play-skills

# 2. 复制 skills 到 OpenCode 目录
mkdir -p ~/.opencode/skills
cp -r ~/play-skills/skills/* ~/.opencode/skills/

# 3. 验证安装
ls -la ~/.opencode/skills/
```

### 方式四：Codex

```bash
# 1. 克隆仓库
git clone https://github.com/konglong87/play_play.git ~/.codex/play-skills

# 2. 创建符号链接
mkdir -p ~/.agents/skills
ln -s ~/.codex/play-skills/skills ~/.agents/skills/play-skills

# 3. 验证安装
ls -la ~/.agents/skills/play-skills
```

---

## ⚙️ 配置

### 配置 Exa AI 联网搜索（推荐）

微信公众号文章生成器支持 Exa AI 高质量联网搜索：

```bash
# 1. 获取 Exa AI API Key
# 访问 https://exa.ai 注册账号并获取免费 API Key

# 2. 添加 Exa AI MCP Server
claude mcp add exa-search "https://api.exa.ai/mcp?key=YOUR_EXA_API_KEY" -t http

# 3. 验证配置
claude mcp list
```

**Exa AI 优势**：
- 🎯 **高精度搜索** - AI 驱动的语义搜索
- 🚀 **实时更新** - 获取最新信息
- 📊 **结构化结果** - 返回清洁、可用的文本
- 💡 **免费额度** - 提供免费使用额度

---

## 🚀 使用示例

### 示例1：微信公众号文章生成

```bash
# 基础用法（自动联网搜索）
/wechat-article-writer "AI工具推荐:提升10倍效率的5个神器"

# 自定义字数
/wechat-article-writer "Python入门教程" --word-count 3000

# 禁用联网搜索
/wechat-article-writer "设计模式详解" --no-search

# 指定信息图风格
/wechat-article-writer "数据分析方法，风格 科技风"
```

**输出文件**：
```
wechat-articles/AI工具推荐/
├── article.md              # 完整版 Markdown (5000字)
├── article-1000.md         # 精简版 Markdown (1000字)
├── article-plain.txt       # 完整版纯文本（微信专用）
├── article-1000-plain.txt  # 精简版纯文本（微信专用）
├── infographic/
│   ├── 01-xxx.png         # 信息图横版 (1920x1080)
│   └── 02-xxx.png         # 信息图竖版 (1080x1920)
└── meta.json              # 元数据和 SEO 信息
```

### 示例2：算命系统

```bash
# 标准输入格式
张三 男 2002年10月6日 下午2点 北京

# 支持农历
李四 女 2002年农历十月初六 上午9点 上海

# 任意顺序输入（智能识别）
王五 1990年8月15日 晚上8点 广州 男
```

**输出内容**：
- 📊 JSON 命盘数据（36KB）
- 📝 Markdown 分析框架
- 🎨 PNG 信息图（横版 + 竖版）

### 示例3：信息图生成

```bash
# 用户指定风格
"生成Python编程语言的信息图，使用科技风，包含语法简洁、应用广泛、生态丰富3个特点"

# LLM智能选择风格
"生成AI工具推荐信息图，包含ChatGPT、Midjourney、Notion AI三个工具"

# 美食内容（自动选择教学风）
"生成美食制作教程信息图，包含准备食材、烹饪步骤、装盘技巧3个要点"
```

**支持的8种风格**：
| 风格 | 适用场景 |
|------|----------|
| 科技风 (tech) | AI、编程、数据分析、科技产品 |
| 可爱风 (cute) | 生活、美食、宠物、日常分享 |
| 手绘风 (notebook) | 学习笔记、复习、知识总结 |
| 简约风 (minimal) | 商务、职场、管理、专业报告 |
| 教学风 (tutorial) | 教程、指南、培训、入门教学 |
| 泥塑风 (clay) | 创意、艺术、设计、手工制作 |
| 漫画风 (comics) | 动漫、游戏、二次元、娱乐 |
| Bento风 (bento) | 模块化、架构、系统设计 |

---

## 🎯 项目定位

## 📬 联系方式

- **Issues**: [GitHub Issues](https://github.com/konglong87/play_play/issues)
- **Discussions**: [GitHub Discussions](https://github.com/konglong87/play_play/discussions)

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/konglong87">恐龙创新部</a>
</p>