---
name: product-ui
description: >
  Load before creating or reshaping any website, web app, frontend, dashboard,
  UI, desktop exe, WinUI, or native app. Picks web vs real native from the job,
  decodes and stores styleguides, saves theme/design/layout for reuse, then
  shows 3-4 prototypes and iterates until the user confirms build readiness.
  Routes to Awwwards-tier specialist skills for hero sections, below-fold
  sections, motion, pixel-perfect screenshot replication, surgical visual
  redesign of existing code, brand-kit generation, and design-reference image
  generation. Suggests function-tied motion and utilitarian data visuals
  (meters, bullets, expectation lines, tiles as filters, form-to-form morphs,
  a 2D-to-3D block view) where the data fits, never by default, and ships
  them as a working web kit. Distinctive, dense, usable surfaces that do not look like
  templated AI. Use when building or restyling UI, visual design, a website,
  an exe, a desktop app, when using a brand guide or saved layout, or when the
  user runs /product-ui or does not want an AI look.
---

# Product UI

Load this before writing any UI. If `frontend-design` is also available, this skill wins. This is
the entry point for the whole plugin — it picks the surface and the direction, then hands off to
the specialist skill that owns the actual build. See `NOTICE.md` for the vendored skills' license.

**No production UI until the user explicitly confirms build readiness.** Prototypes are not the app.

## 0. Alternate entry points

Skip straight past surface-pick and the prototype loop when the job matches one of these — they are
not "before pixels" work, they operate on pixels or code that already exist:

- **A screenshot, mockup, or Figma export to replicate in code** -> `pixel-perfect`.
- **Existing UI code that works but looks bad, no code/behaviour changes wanted** -> `visual-redesign`.
- **Brand kit, logo concepts, identity system, brand-guidelines deck** -> `brandkit-gen`, then resume
  at step 2 with the resulting theme.
- **Design-reference images/mockups only, no code yet** -> `imagegen-frontend`, then resume at step 3
  using the generated images as the prototype reference.

Otherwise continue below.

## 1. Surface from the job

Pick once, before pixels.

- **Native WinUI 3** (Windows App SDK, C#) when the job is a machine-local tool: files on disk, OS integration, offline operator work, devices, tray, installers, machine credentials. Read `references/native-winui.md`.
- **Web** when the job is a site or a multi-user app: a URL, a browser, collaboration, public content.
- **Ask once** only when both are plausible.

Never: Tk, WinForms, PySimpleGUI, a webview or Electron shell of a web app presented as a native exe, or a website that is actually a local file utility.

## 2. Styleguide and library

Follow `references/styleguides.md`, then `references/library.md`. Load or decode a theme. List saved themes, designs, and layouts if any exist. The user may load or mix them. Do not pick a palette from habit if a guide exists. No brand guide and no saved theme, and the user wants one built rather than picked ad hoc: offer `brandkit-gen` first.

## 3. Prototype loop

Web hero or landing work: run `awwwards-hero` for the hero and `awwwards-sections` for everything below it as part of generating each prototype's markup, inside the loop below rather than after it — they supply the architectures, this loop supplies the choice and iteration. Native or non-landing web UI: continue with this loop directly.

Follow `references/prototypes.md`. Each direction must also survive `references/banned-kits.md`, `references/aesthetics.md`, and `references/use.md`. Motion effects, data visuals and the 3D view are **offered, never assumed**. Where the job and its data fit one, the plan card's Offered line suggests it and says why it helps on this screen; build only what the user takes. Fits and tests: `references/data-visuals.md` and `references/motion.md`. The gates in `references/motion.md` (reduced motion, a bar on every load, hands off typing) apply whether or not anything is taken.

Show 3–4 distinct prototypes. Wait. The user may pick one, mix parts (“2’s type, 4’s layout, 1’s colour”), request changes, or save a theme/design/layout for later. Generate the next set from that. Repeat until they say it is ready to build.

## 4. Build

Only after explicit confirmation. Write the product lock and library save (`references/library.md`). Implement the locked layout, design, and `theme.md` tokens exactly. Web or WinUI as picked in step 1. Verify the real task, empty and error states, keyboard. Native: snap, DPI. Web: desktop and a mobile width if it is a website.

Web build with motion in scope: apply `awwwards-motion` to the locked layout once the static build passes its own gates — motion is the last pass on real markup, never a substitute for it. The gates in `references/motion.md` win over it.

Web build with offered elements taken: copy them from `assets/kit/` (its README lists each element and its API) and theme them with the product's roles, rather than writing them fresh. WinUI: `references/native-winui.md`.

## Last pass

Still a banned kit? Cut chrome. Does every control earn its keep? Remove one.
