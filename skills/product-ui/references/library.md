# Library

Named saves for **theme**, **design**, and **layout**, so a later product can reuse or mix them. Opt-in: do not auto-apply another product’s layout (that repeats a kit). If the user names a save, that wins over “don’t repeat yourself.”

## Paths

- Product lock (always written on BUILD):
  - `<repo>/.grok/product-ui/theme.md`
  - `<repo>/.grok/product-ui/design.md`
  - `<repo>/.grok/product-ui/layout.md`
- Reusable library: `~/.grok/skills/product-ui/library/<slug>.md`

## Kinds

Save independently so they can mix later.

| Kind | What |
|---|---|
| `theme` | Roles, ramps, mark. From `styleguides.md` decode. |
| `design` | Type pair, signature, one risk, voice, material. |
| `layout` | Spatial system, chrome, nav, density, primary (and peer) screens. |
| `bundle` | All three, as locked together. |

## When to save

- User says `save theme as <slug>`, `save design as …`, `save layout as …`, or `save this as …` (bundle) — including mid-prototype, for the current pick or mix.
- On **BUILD**: write the three product lock files. Also write a library `bundle` as `<slug>` if the user named it, else `<product-folder-name>`. Say the paths. Do not skip the write.

Overwrite a slug only after stating it already exists.

## When to load

At the start of a job, if `library/` has files, list slugs and kinds in one short line. Load when the user picks, or when they say mix (“layout from srs-ledger, theme from invoice-importer”).

Product lock files load first for *this* repo (reshape). Library is for other products and for mixing.

## File shape

```
---
slug: srs-ledger
kind: layout
saved: 2026-08-20
from: lightyear-qbo-integration
---

Spatial system, chrome, nav, density, screens.
```

A `bundle` has three sections: Theme, Design, Layout. A single-kind file is just that section. No hex outside Theme. No production code in these files.
