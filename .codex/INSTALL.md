# Installing Play Skills for Codex

Enable play skills in Codex via native skill discovery. Just clone and symlink.

## Prerequisites

- Git
- Codex CLI installed

## Installation

1. **Clone the play-skills repository:**
   ```bash
   git clone https://github.com/konglong87/play_play.git ~/.codex/play-skills
   ```

2. **Create the skills symlink:**
   ```bash
   mkdir -p ~/.agents/skills
   ln -s ~/.codex/play-skills/skills ~/.agents/skills/play-skills
   ```

   **Windows (PowerShell):**
   ```powershell
   New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.agents\skills"
   cmd /c mklink /J "$env:USERPROFILE\.agents\skills\play-skills" "$env:USERPROFILE\.codex\play-skills\skills"
   ```

3. **Restart Codex** (quit and relaunch the CLI) to discover the skills.

## Verify

```bash
ls -la ~/.agents/skills/play-skills
```

You should see a symlink (or junction on Windows) pointing to your play-skills directory.

## Available Skills

After installation, you'll have access to 4 play skills:

- **wechat-article-writer** - WeChat official account article generator with Exa AI search
- **fortune-teller** - Comprehensive fortune-telling system (紫微斗数、生辰八字、盲派、南北派)
- **infographic-generator** - Professional infographic generator with 8 visual styles
- **bionic-memory** - Intelligent memory system for cross-session knowledge management

## Usage

Skills are automatically triggered based on your requests. For example:

```
用户：生成一篇微信公众号文章，主题是"AI工具推荐"
AI: [自动触发 wechat-article-writer skill]

用户：帮我算命，张三 男 2002年10月6日 下午2点 北京
AI: [自动触发 fortune-teller skill]

用户：生成一个Python入门教程的信息图，科技风格
AI: [自动触发 infographic-generator skill]
```

## Updating

```bash
cd ~/.codex/play-skills && git pull
```

Skills update instantly through the symlink.

## Uninstalling

```bash
rm ~/.agents/skills/play-skills
```

Optionally delete the clone: `rm -rf ~/.codex/play-skills`.

## Support

- **Issues**: https://github.com/konglong87/play_play/issues
- **Documentation**: https://github.com/konglong87/play_play/blob/main/README.md