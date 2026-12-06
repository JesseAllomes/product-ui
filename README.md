# product-ui

A load-first UI skill suite. Before any website, web app, dashboard, desktop
exe, or WinUI surface gets built, `product-ui` picks web vs. native from the
job, decodes/stores styleguides, and runs a 3-4 prototype loop that blocks
production UI until the user explicitly confirms build readiness. From there
it routes to Awwwards-tier specialist skills for the actual build.

See [`skills/product-ui/SKILL.md`](skills/product-ui/SKILL.md) for the full
process and [`skills/product-ui/references/`](skills/product-ui/references)
for the styleguide, prototype, aesthetics, use, banned-kits, native-WinUI,
motion and data-visual rules it follows.

Motion has a job or it is cut: every effect signals a change, attention or
progress, stays under 0.9 s on the user's own actions, never blocks input and
switches off under reduced motion. Data visuals sit on the work (meters,
bullets, expectation lines, small multiples, tiles that are the filters) and
change form by moving each mark, never by cross-fading. A 3D block view can sit
beside the flat chart when the data has a real third axis: the flat boxes lift
and fold into the blocks and back.

None of this is a default. The skill suggests motion, data visuals and the 3D
view where the data fits, and builds only what you take. The working web
versions ship in [`skills/product-ui/assets/kit/`](skills/product-ui/assets/kit).

## The skills

| Skill | Fires when |
| :--- | :--- |
| `product-ui` | Always — the entry point. Picks the surface, styleguide, and prototype loop, then hands off. |
| `awwwards-hero` | Building a hero / above-the-fold section, called by `product-ui` during the prototype loop. |
| `awwwards-sections` | Below-the-fold sections (pricing, testimonials, footers, ...), called alongside `awwwards-hero`. |
| `awwwards-motion` | Applying motion to a locked layout as the last build pass. |
| `pixel-perfect` | A screenshot or mockup needs replicating in code exactly. |
| `visual-redesign` | Existing UI code works but needs a CSS-only aesthetic upgrade. |
| `brandkit-gen` | No brand guide exists and one needs generating before styleguide decode. |
| `imagegen-frontend` | Design-reference images are needed before there's any code to prototype. |

`awwwards-hero`, `awwwards-sections`, `awwwards-motion`, `pixel-perfect`,
`visual-redesign`, `brandkit-gen`, and `imagegen-frontend` are vendored from
[VibeCurb](https://github.com/Yu-369/VibeCurb) (MIT) — see
[`NOTICE.md`](NOTICE.md).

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

Or drop the skills in directly without the plugin system (copy the whole
`skills/` directory — `product-ui` routes to its sibling skills by name):

```
git clone https://github.com/JesseAllomes/product-ui.git
cp -r product-ui/skills/* ~/.claude/skills/   # personal
# or
cp -r product-ui/skills/* .claude/skills/     # project
```

### Codex CLI

Using [`npx skills`](https://github.com/vercel-labs/skills) (recommended — requires Node.js):

```
npx skills add https://github.com/JesseAllomes/product-ui/ -a codex
```

Or drop the skills in directly — Codex reads `SKILL.md` skills from
`~/.codex/skills/` (personal) or `.codex/skills/` (project):

```
git clone https://github.com/JesseAllomes/product-ui.git
cp -r product-ui/skills/* ~/.codex/skills/    # personal
# or
cp -r product-ui/skills/* .codex/skills/      # project
```

### Grok Build

Grok Build reads its own marketplace manifest at `.grok-plugin/marketplace.json`
(present in this repo alongside the Claude one):

```
grok plugin install JesseAllomes/product-ui --trust
```

Or skip the plugin system and drop the skills in directly — Grok Build also
reads plain `SKILL.md` skills from `~/.grok/skills/` (global) or
`.grok/skills/` (project), as well as any `.claude/skills/` directory in a
project:

```
git clone https://github.com/JesseAllomes/product-ui.git
cp -r product-ui/skills/* ~/.grok/skills/    # global
# or
cp -r product-ui/skills/* .grok/skills/      # project
```

## License

MIT. Vendored third-party skills carry their own MIT notice — see [`NOTICE.md`](NOTICE.md).
