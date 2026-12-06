# Prototype loop

Do not write production UI, app shells, or component libraries until this loop exits on **BUILD**.

## Each round

Produce **3 or 4** directions (4 unless the user asked for 3). Number them 1–4.

Each direction is:

1. A **plan card** (short): spatial system, type pair, theme roles used, the one visual risk, the primary task path, empty/error behaviour, and an **Offered** line: the motion effects, data visuals and 3D view that would earn their place on this screen, each with its job, and for 3D the third axis (`motion.md`, `data-visuals.md`). Offer nothing when nothing fits. The user takes or drops each item; nothing on the line is built until taken.
2. A **visual** of the real primary screen (and a second screen only if the job has two peer places). Use image generation. For web, add a single-file HTML prototype only if the user needs to click through navigation; it is throwaway. For native, show the window — do not fake an exe in HTML.

All directions share the decoded styleguide (same mark, roles, voice). They must **not** share a spatial system or a risk. Four recolors of one kit is a failed round — throw it away and do the round again.

Each direction must pass `banned-kits.md`, `aesthetics.md`, and `use.md` before the user sees it.

## Wait

Stop after showing the set. Do not start a next round, and do not build, until the user answers.

They may:

- Pick a number.
- Mix parts: layout from N, type from M, colour/material from K, signature from P.
- Request a change to one or more.
- Reject the round.
- Save for later: `save layout as <slug>`, `save design as …`, `save theme as …`, or `save this as …` (bundle). Follow `library.md`. Does not exit the loop.

## Next round

Build the next 3–4 from that answer. If they mixed, the next set are variants of the hybrid, still distinct on one axis each (density, chrome, type, signature) — not clones.

If they only said “more like 2,” keep 2’s spatial system and vary risk or density. Do not silently revert to a kit.

## Exit

Exit only on an explicit ready/build/ship from the user. Lock: winning direction number (or mix), plan card, then write theme/design/layout as in `library.md`. That lock is what step 4 implements.

Until then: no repo UI rewrite, no “just scaffolding,” no installing a CSS framework “to explore.”
