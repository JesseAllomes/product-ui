# product-ui

A load-first UI skill. Before any website, web app, dashboard, desktop exe, or
WinUI surface gets built, this skill picks web vs. native from the job,
decodes/stores styleguides, and runs a 3-4 prototype loop that blocks
production UI until the user explicitly confirms build readiness.

See [`skills/product-ui/SKILL.md`](skills/product-ui/SKILL.md) for the full
process and [`skills/product-ui/references/`](skills/product-ui/references)
for the styleguide, prototype, aesthetics, use, banned-kits, and native-WinUI
rules it follows.

## Install

The skill is a plain `SKILL.md` package under `skills/product-ui/`, which is
readable directly by Claude Code, Codex CLI, and Grok Build. Pick the path
for your tool.

### Claude Code

As a plugin (recommended — gives you updates via the marketplace):

```
/plugin marketplace add JesseAllomes/product-ui
/plugin install product-ui@product-ui
```

Or drop the skill in directly without the plugin system:

```
git clone https://github.com/JesseAllomes/product-ui.git
cp -r product-ui/skills/product-ui ~/.claude/skills/product-ui   # personal
# or
cp -r product-ui/skills/product-ui .claude/skills/product-ui     # project
```

### Codex CLI

Codex reads `SKILL.md` skills from `~/.codex/skills/` (personal) or
`.codex/skills/` (project):

```
git clone https://github.com/JesseAllomes/product-ui.git
cp -r product-ui/skills/product-ui ~/.codex/skills/product-ui    # personal
# or
cp -r product-ui/skills/product-ui .codex/skills/product-ui      # project
```

### Grok Build

Grok Build reads its own marketplace manifest at `.grok-plugin/marketplace.json`
(present in this repo alongside the Claude one), so it installs as a
marketplace plugin directly:

```
grok plugin marketplace add JesseAllomes/product-ui
grok plugin install product-ui@product-ui --trust
```

If your Grok Build version doesn't expose that install subcommand, open the
interactive Marketplace tab instead and press `i` on `product-ui` to install.

Or skip the plugin system and drop the skill in directly — Grok Build also
reads plain `SKILL.md` skills from `~/.grok/skills/` (global) or
`.grok/skills/` (project), as well as any `.claude/skills/` directory in a
project:

```
git clone https://github.com/JesseAllomes/product-ui.git
cp -r product-ui/skills/product-ui ~/.grok/skills/product-ui     # global
# or
cp -r product-ui/skills/product-ui .grok/skills/product-ui       # project
```

## License

MIT
