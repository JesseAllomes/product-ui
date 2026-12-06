<!-- drainclamp-build: state; schema=1; generation=55 -->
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
deliverable -> Grok skill that must load before any website, exe, or app UI is created; supersedes frontend-design (user)
surface -> web app or real native Windows (WinUI 3), chosen from what the app does; never webview-as-desktop; never Tk/WinForms (user)
web anti-kit -> ban crimson sidebar, KPI tile strip, pill chips, card list/detail, light as inverted dark (user)
exe anti-kit -> ban red banner, numbered wizard buttons, empty grid, log-console chrome (user)
repo contents -> replace the four telemetry runtime files with the skill package (user)
skill name -> product-ui (source: repo convention)
aesthetics -> edgy unique identity; one irreducible risk; type is brand; no kit retint (user)
styleguides -> store org guides and per-product theme.md; decode to working roles/ramps (user)
use-after-look -> nav, function, efficiency can fail a pretty plan (user)
prototypes -> 3-4 distinct prototypes before any real UI; mix or change; next set until user confirms BUILD (user)
vibecurb source -> https://github.com/Yu-369/VibeCurb.git, MIT licensed; vendor (copy) the 7 SKILL.md files with NOTICE attribution, not a paraphrase (user)
merge shape -> vendor all 7 VibeCurb skills as sibling skill folders in this plugin; product-ui/SKILL.md becomes the entry router: surface -> styleguide -> prototype loop as today, then hands off to hero/sections/motion at build; pixel-perfect and visual-redesign are alternate entry points; brandkit-gen/imagegen-frontend are pre-prototype helpers (user)
scope -> include all 7 VibeCurb skills, including the two image-gen-only ones, per "entire suite" (user)
D14: scope -> bring the roster tool's UI elements (the 2D-to-3D fold, functional motion, meters and charts) into product-ui, elegant and in the user's saved style (graphite dark default + real light theme, Segoe UI Variable, tabular numerals, tiles-as-filters) (user)
D15: 3D is offered, never default -> an extra view beside the flat 2D view, only when the data has a real third axis; the same marks persist across 2D and 3D; flat fallback always works (user; "utilitarian when offered", saved ndis-pm-toolkit chose no 3D)
D16: motion rule -> every effect signals something (state, attention, progress); UI moves under 0.9 s and never block input; off under reduced motion; nothing animates on typing, sorting or filtering; replaces "one orchestrated moment" (user; memory ui-rich-motion-3d, saved leave-payroll-toolkit)
D17: shape -> two new references (motion.md, data-visuals.md) plus edits to aesthetics/use/banned-kits/native-winui/prototypes/SKILL.md; techniques and parameters by role, no code bodies (Claude default; advice V1) [superseded by D22]
D18: public repo hygiene -> no org, person, product, source-repo or roster names and no hex in references; a banned-string check reads a local list outside the repo (user; memory slender-public-repo-hygiene)
D19: commits in this repo use the GitHub noreply address, no AI trailers (user; memory github-noreply-email) [superseded by D21]
D20: proof -> a throwaway single-file specimen page built only from the new references, published as a private artifact, not in the repo (Claude default; advice skip: proof of the elegant bar, no repo change)
D21: commit identity -> the GitHub noreply address; attribution trailers as the session gives them, as the last product-ui commit did (repo)
D22: elements ship as working code -> an original kit in skills/product-ui/assets/kit built from the specimen, generic demo data; replaces D17 "no code bodies" for our own code; never source-repo code (user; "none of the 3d, graphic elements have been included")
D23: offered, not default -> the skill suggests motion effects, data visuals and the 3D view where the data fits and builds them only when the user takes them; gates (reduced motion, load bar, hands off typing) stay mandatory (user; "should not default to this either - but - should suggest it where appropriate")
D24: kit shape -> vanilla ES modules plus one CSS file in skills/product-ui/assets/kit (kit.css, motion.js, charts.js, fold3d.js with three passed in by the caller and loaded lazily, demo.html); role variables only (Claude default; advice V2)
<!-- /DC:DECISIONS -->

<!-- DC:ROADMAP -->
| id | goal | files | status | deps |
|---|---|---|---|---|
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
| check-tool | Repo check: frontmatter parses, reference links resolve, manifest versions agree, banned strings absent | tools/check.py | done | publish-merge |
| motion-ref | Function-tied motion vocabulary; rewrite the rules it contradicts | skills/product-ui/references/motion.md; skills/product-ui/references/aesthetics.md; skills/product-ui/references/use.md; skills/product-ui/references/banned-kits.md | done | check-tool |
| data-ref | Utilitarian data visuals (tiles, meters, charts) and the offered 2D-to-3D fold | skills/product-ui/references/data-visuals.md | done | motion-ref |
| winui-motion | WinUI counterpart for the motion and data-visual rules | skills/product-ui/references/native-winui.md | done | data-ref |
| wire-in | Route the new references from SKILL.md and prototypes.md; README; manifests to 2.1.0 | skills/product-ui/SKILL.md; skills/product-ui/references/prototypes.md; README.md; .claude-plugin/plugin.json; .claude-plugin/marketplace.json; .grok-plugin/marketplace.json | done | winui-motion |
| specimen | Private specimen page built only from the new references, checked in light, dark and reduced motion | skills/product-ui/references/motion.md; skills/product-ui/references/data-visuals.md | done | wire-in |
| offer-not-default | Turn mandatory motion and data-visual wording into an Offered step: suggest where the data fits, build only on the user's yes; gates stay mandatory | skills/product-ui/SKILL.md; skills/product-ui/references/motion.md; skills/product-ui/references/prototypes.md; skills/product-ui/references/data-visuals.md; README.md; .claude-plugin/plugin.json; .claude-plugin/marketplace.json; .grok-plugin/marketplace.json | done | wire-in |
| kit | Working elements kit from the specimen: kit.css, motion.js, charts.js, fold3d.js (three injected, lazy), parametric grid, role variables only | skills/product-ui/assets/kit/ | done | offer-not-default |
| kit-demo | Generic demo importing the kit, checked dark, light, phone, reduced motion and a second grid size; check.py covers kit files and asset paths | skills/product-ui/assets/kit/demo.html; tools/check.py | done | kit |
| publish-v21 | Commit and push 2.1.0 through the push gate | (repo-wide) | pending | kit-demo |
<!-- /DC:ROADMAP -->

<!-- DC:VERIFY -->
```json
[{"id": "repo-check", "argv": ["python", "tools/check.py"], "cwd": ".", "tier": "fast"}]
```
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
- 2026-12-06T05:48:34+00:00 9d28868d Added tools/check.py (frontmatter, links, versions, no hex, private banned list) and neutralised example slugs.
- 2026-12-06T05:52:08+00:00 255b27b7 Added references/motion.md (gates, vocabulary, curves, springs, opt-in sound, perf); retired the one-moment rule in aesthetics and use.
- 2026-12-06T05:54:05+00:00 02f5729a Added references/data-visuals.md (placement, elements, form-to-form morphs, offered 3D test, the fold, rendering, perf) and the tiles-as-filters exception.
- 2026-12-06T05:54:55+00:00 40475ccd native-winui.md: Composition/Win2D/SwapChainPanel mapping, facade crash rule, ProgressBar, icon and panel affordances.
- 2026-12-06T06:15:47+00:00 762e3b5f specimen published as private artifact; fit-framed 3D end view, no fold replay on load, reduce-motion snaps mid-fold; checked dark, light, phone, reduced motion, 0 console errors
<!-- /DC:LOG -->
