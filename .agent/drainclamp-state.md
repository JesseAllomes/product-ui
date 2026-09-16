<!-- drainclamp-build: state; schema=1; generation=31 -->
# DrainClamp state

<!-- DC:ARCH -->
SKILL.md -> load-before-create: surface, styleguide, prototype loop, then build -> description frontmatter
references/styleguides.md -> find/store/decode brand guides into theme.md roles -> (before prototypes)
references/prototypes.md -> 3-4 distinct directions, mix, repeat until BUILD -> (hard gate)
references/aesthetics.md -> positive craft and uniqueness tests -> (each prototype)
references/use.md -> nav, function, efficiency; can fail a pretty plan -> (each prototype)
references/banned-kits.md -> modular admin kit and wizard-skin exe as hard stops -> (each prototype)
references/native-winui.md -> WinUI 3 native path; colours from theme.md -> (when surface is native)
optimization -> no production UI until BUILD; theme on disk; same brand, different spatial system per prototype
<!-- /DC:ARCH -->

<!-- DC:DECISIONS -->
deliverable -> Grok skill that must load before any website, exe, or app UI is created; supersedes frontend-design (source: user)
surface -> web app or real native Windows (WinUI 3), chosen from what the app does; never webview-as-desktop; never Tk/WinForms (source: user)
web anti-kit -> ban crimson sidebar, KPI tile strip, pill chips, card list/detail, light as inverted dark (source: user)
exe anti-kit -> ban red banner, numbered wizard buttons, empty grid, log-console chrome (source: user)
repo contents -> replace the four telemetry runtime files with the skill package (source: user)
skill name -> product-ui (source: repo convention)
aesthetics -> edgy unique identity; one irreducible risk; type is brand; no kit retint (source: user)
styleguides -> store org guides and per-product theme.md; decode to working roles/ramps (source: user)
use-after-look -> nav, function, efficiency can fail a pretty plan (source: user)
prototypes -> 3-4 distinct prototypes before any real UI; mix or change; next set until user confirms BUILD (source: user)
vibecurb source -> https://github.com/Yu-369/VibeCurb.git, MIT licensed; vendor (copy) the 7 SKILL.md files with NOTICE attribution, not a paraphrase (source: user)
merge shape -> vendor all 7 VibeCurb skills as sibling skill folders in this plugin; product-ui/SKILL.md becomes the entry router: surface -> styleguide -> prototype loop as today, then hands off to hero/sections/motion at build; pixel-perfect and visual-redesign are alternate entry points; brandkit-gen/imagegen-frontend are pre-prototype helpers (source: user)
scope -> include all 7 VibeCurb skills, including the two image-gen-only ones, per "entire suite" (source: user)
<!-- /DC:DECISIONS -->

<!-- DC:ROADMAP -->
| id | goal | files | status | deps |
| skill-core | Author the load-first skill: surface pick, process, quality floor | SKILL.md | done | |
| banned-kits | Encode banned web and exe kits with replacements | references/banned-kits.md | done | skill-core |
| native-winui | WinUI 3 native craft path | references/native-winui.md | done | skill-core |
| install | Install user-scope skill so it auto-loads before UI creation | SKILL.md; references/banned-kits.md; references/native-winui.md | done | banned-kits; native-winui |
| v2-craft | Styleguides, aesthetics, use, and prototype loop; reinstall | SKILL.md; references/styleguides.md; references/aesthetics.md; references/use.md; references/prototypes.md | done | install |
| publish | Package as Claude Code plugin (skills/product-ui, .claude-plugin), push to new public GitHub repo JesseAllomes/product-ui, document Codex/Grok install paths | .claude-plugin/plugin.json; .claude-plugin/marketplace.json; README.md; skills/product-ui/ | done | v2-craft |
| vendor-skills | Vendor the 7 VibeCurb SKILL.md files (MIT) as sibling skills, plus a NOTICE crediting upstream | skills/awwwards-hero/SKILL.md; skills/awwwards-motion/SKILL.md; skills/awwwards-sections/SKILL.md; skills/pixel-perfect/SKILL.md; skills/visual-redesign/SKILL.md; skills/brandkit-gen/SKILL.md; skills/imagegen-frontend/SKILL.md; NOTICE.md | done | publish |
| router-wiring | Rework product-ui/SKILL.md into the entry router: surface -> styleguide -> prototype loop -> hand off to hero/sections/motion at build; pixel-perfect and visual-redesign as alternate entry points; brandkit-gen/imagegen-frontend as pre-prototype helpers | skills/product-ui/SKILL.md | done | vendor-skills |
| manifest-bump | Update plugin.json/marketplace.json description, keywords, and version for the merged mega-plugin scope | .claude-plugin/plugin.json; .claude-plugin/marketplace.json; .grok-plugin/marketplace.json | done | vendor-skills |
| docs | Document the merged skill set, routing, and VibeCurb MIT attribution | README.md | done | router-wiring; manifest-bump |
| publish-merge | Commit and push the merge to github.com/JesseAllomes/product-ui | (repo-wide) | done | docs |
<!-- /DC:ROADMAP -->

<!-- DC:VERIFY -->
[]
<!-- /DC:VERIFY -->

<!-- DC:LOG -->
- 2026-08-19T05:46:53+00:00 b63640b6 Implemented and verified the four-file Azure telemetry extraction, archival, WebSocket, and kinetic UI system.
- 2026-08-19T05:48:01+00:00 3d805514 Added authoritative Azure schema references and skill guidance citations to the completed deliverables.
- 2026-08-19T05:48:56+00:00 11452d9e Replaced decorative Unicode separators with ASCII-safe text in the dashboard source.
- 2026-08-19T05:56:25+00:00 3f5b8d8d Saved user-requested checkpoint after confirming the completed four-file implementation and refreshed audit.
- 2026-08-20T02:00:06+00:00 8ee4f00e Replaced the telemetry demo with the product-ui skill (web vs WinUI from the job, banned kits, user-scope install).
- 2026-08-20T02:14:25+00:00 7b9d4d45 Added styleguide decode, aesthetics, use-gate, and a 3-4 prototype loop that blocks production UI until BUILD.
- 2026-08-20T02:18:00+00:00 2199720f Added named library saves for theme, design, and layout, reusable and mixable across products.
- 2026-08-20T23:21:17+00:00 387187d2 Packaged product-ui as a Claude Code plugin and pushed to new public repo github.com/JesseAllomes/product-ui; documented Codex CLI and Grok Build install paths in README
- 2026-08-28T07:00:18+00:00 cf5406a4 Vendored 7 VibeCurb skills (MIT), rewired product-ui/SKILL.md as router, bumped plugin manifests to 2.0.0, and documented the merge; commit/push still pending.
- 2026-08-28T07:04:47+00:00 499585a1 Pushed the VibeCurb merge to github.com/JesseAllomes/product-ui (e88c93d).
<!-- /DC:LOG -->
