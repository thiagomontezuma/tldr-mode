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
/plugin marketplace add thiagomontezuma/tldr-mode
/plugin install tldr-mode@tldr-mode
```

### Any agent that supports skills

The skill is a single file, `skills/tldr/SKILL.md`, with no dependencies.

```
npx skills add thiagomontezuma/tldr-mode
```

Or copy the folder by hand into your agent's skills directory:

```
git clone https://github.com/thiagomontezuma/tldr-mode
cp -R tldr-mode/skills/tldr ~/.claude/skills/     # Claude Code
cp -R tldr-mode/skills/tldr ~/.agents/skills/     # agents that read ~/.agents/skills
```

### claude.ai

Download `tldr.skill` and upload it under Settings > Capabilities > Skills.

## Use

Turn it on by saying `tldr`, `be brief`, `short answer` or `get to the point`, or with the slash command:

- installed as a plugin: `/tldr-mode:tldr`
- installed as a bare skill: `/tldr`

Add a level to pick one, for example `/tldr ultra`. It stays on for the rest of the conversation.

Turn it off with `stop tldr` or `normal mode`.

## Always on (Claude Code plugin only)

The first time you turn tldr on, Claude also asks where it should stay on:

- **This machine**: every session, in every project.
- **This project**: every session in the current project.
- **This session only**: nothing is saved, and you are not asked again.

Your answer is stored as a one-word file: `~/.claude/.tldr-always` for the machine, `.claude/.tldr-always` inside a project. A session-start hook reads it and turns tldr on before your first prompt. A project setting wins over the machine setting.

To change it later, tell Claude in your own words: "use tldr ultra on this whole machine", "keep tldr tight in this project only", or "turn tldr always-on off". You can also delete the file.

Choosing the machine removes the current project's own setting. Other projects that have their own setting keep it.

The hook needs `sh` (macOS, Linux, or Git Bash on Windows). The bare skill has no hook and works as before.

## Indicator (optional, Claude Code plugin only)

Off by default. Turn on **Show the tldr indicator under the prompt** when installing the plugin, or later in `/config`. A row under the prompt, directly beneath the line that shows Claude Code's own modes, then shows one of:

- a yellow warning sign and `tldr-mode off`
- a green check mark and `tldr-mode tight`: on for this session
- a green check mark and `tldr-mode ultra (machine)`: always on, with where it is saved

It follows the skill being turned on, "stop tldr" and "normal mode", a level typed next to "tldr" (`/tldr-mode:tldr ultra`), and saved always-on settings. A level changed in looser wording, such as "a bit shorter", is not picked up.

This part uses Claude Code's mod API, which is early access and can change between releases.

## Editing the skill

`tldr.skill` is a zip of `skills/tldr/SKILL.md`. After changing the skill, rebuild it:

```
sh scripts/build-skill.sh           # rebuild tldr.skill
sh scripts/build-skill.sh --check   # fails if tldr.skill is out of date
```

## License

MIT. See [LICENSE](LICENSE).
