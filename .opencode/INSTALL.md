# Installing Play Skills for OpenCode

## Prerequisites

- [OpenCode.ai](https://opencode.ai) installed
- Git installed

## Installation Steps

### 1. Clone Play Skills

```bash
git clone https://github.com/konglong87/play_play.git ~/.config/opencode/play-skills
```

### 2. Register the Plugin

Create a symlink so OpenCode discovers the plugin:

```bash
mkdir -p ~/.config/opencode/plugins
rm -f ~/.config/opencode/plugins/play-skills.js
ln -s ~/.config/opencode/play-skills/.opencode/plugins/play-skills.js ~/.config/opencode/plugins/play-skills.js
```

### 3. Symlink Skills

Create a symlink so OpenCode's native skill tool discovers play skills:

```bash
mkdir -p ~/.config/opencode/skills
rm -rf ~/.config/opencode/skills/play-skills
ln -s ~/.config/opencode/play-skills/skills ~/.config/opencode/skills/play-skills
```

### 4. Restart OpenCode

Restart OpenCode to discover the skills.

Verify by asking: "你有哪些趣味技能？"

## Usage

### Finding Skills

Use OpenCode's native `skill` tool to list available skills:

```
use skill tool to list skills
```

### Loading a Skill

Use OpenCode's native `skill` tool to load a specific skill:

```
use skill tool to load play-skills/wechat-article-writer
```

### Personal Skills

Create your own skills in `~/.config/opencode/skills/`:

```bash
mkdir -p ~/.config/opencode/skills/my-skill
```

Create `~/.config/opencode/skills/my-skill/SKILL.md`:

```markdown
---
name: my-skill
description: Use when [condition] - [what it does]
---

# My Skill

[Your skill content here]
```

### Project Skills

Create project-specific skills in `.opencode/skills/` within your project.

**Skill Priority:** Project skills > Personal skills > Play skills

## Available Skills

- **wechat-article-writer** - WeChat official account article generator with Exa AI search
- **fortune-teller** - Comprehensive fortune-telling system (紫微斗数、生辰八字、盲派、南北派)
- **infographic-generator** - Professional infographic generator with 8 visual styles
- **bionic-memory** - Intelligent memory system for cross-session knowledge management

## Updating

```bash
cd ~/.config/opencode/play-skills
git pull
```

## Troubleshooting

### Skills not found

1. Check skills symlink: `ls -l ~/.config/opencode/skills/play-skills`
2. Verify it points to: `~/.config/opencode/play-skills/skills`
3. Use `skill` tool to list what's discovered

### Tool mapping

When skills reference Claude Code tools:
- `TodoWrite` → `todowrite`
- `Task` with subagents → `@mention` syntax
- `Skill` tool → OpenCode's native `skill` tool
- File operations → your native tools

## Getting Help

- Report issues: https://github.com/konglong87/play_play/issues
- Full documentation: https://github.com/konglong87/play_play/blob/main/README.md