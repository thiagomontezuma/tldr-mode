# tldr

A reply mode for AI agents, for readers who want the answer fast.

The answer goes on the first line. Everything you would not act on is removed. Only the reply gets shorter: research, reasoning and verification stay as thorough as the task needs.

| Level | Reply length |
|-------|--------------|
| `lite` | about 10 lines |
| `tight` (default) | 1 to 5 lines |
| `ultra` | 1 line |

## Install

### Claude Code (plugin)

```
/plugin marketplace add thiagomontezuma/tldr
/plugin install tldr@tldr
```

### Any agent that supports skills

The skill is a single file, `skills/tldr/SKILL.md`, with no dependencies.

```
npx skills add thiagomontezuma/tldr
```

Or copy the folder by hand into your agent's skills directory:

```
git clone https://github.com/thiagomontezuma/tldr
cp -R tldr/skills/tldr ~/.claude/skills/     # Claude Code
cp -R tldr/skills/tldr ~/.agents/skills/     # agents that read ~/.agents/skills
```

### claude.ai

Download `tldr.skill` and upload it under Settings > Capabilities > Skills.

## Use

Turn it on by saying `tldr`, `be brief`, `short answer` or `get to the point`, or with the slash command:

- installed as a plugin: `/tldr:tldr`
- installed as a bare skill: `/tldr`

Add a level to pick one, for example `/tldr ultra`. It stays on for the rest of the conversation.

Turn it off with `stop tldr` or `normal mode`.

## License

MIT. See [LICENSE](LICENSE).
