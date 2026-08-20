# Styleguides

Find, store, decode. The code never invents a hex that is not in the theme.

## Find (this order)

1. `<repo>/.grok/product-ui/theme.md` — this product’s working tokens.
2. `~/.grok/skills/product-ui/styleguides/<name>.md` — org/brand source.
3. A named library theme the user picked (`references/library.md`).
4. What the user attached or named (PDF, PNG, CSS, logo, written rules).
5. Invent from the subject, then write both files so the next session does not guess.

If (1) or (2) exists, load it before proposing colours. If the user supplies a new guide, decode it and **overwrite** only after stating what changed.

## Store

- Org/brand: `~/.grok/skills/product-ui/styleguides/<slug>.md`
- Product theme: `<repo>/.grok/product-ui/theme.md`

Source file: mark, official colours, type, space, voice, do/don’t, links to originals.

`theme.md` is the working decode: roles, ramps, type, space, motion, voice, signature, do/don’t. Components import tokens only.

## Decode

Map the guide into roles, not a hex dump:

`mark` · `ink` · `paper` · `rule` · `muted` · `live` · `warn` · `danger` · `focus`

For each role derive: default, hover, active, disabled, and `on-*` (text/icon on that colour). If text-on-surface contrast is under 4.5:1, adjust the **working** colour; do not quietly change the user’s copy.

- A brand red is `mark` or `danger`, never a full-width banner unless the guide says so.
- Type: from the guide, else a pair that can sit next to the mark (display rare, body for UI, data/mono if the work is records).
- Space and radius: from the guide, else from the subject’s material. Do not default to 16px cards.
- Voice: button labels, errors, empty states. One register.
- Guide do/don’t beats agent habit.
- Light and dark are two decodes, or commit to one. No invert.
- Native: same roles as WinUI brushes/resources. Do not skin default controls in the brand red and call it a theme.

## Reshape

Decode the existing product’s accidental theme first (mark, ink, the kit to kill). Keep what is brand. Kill rail/banner/pills unless the guide requires them.
