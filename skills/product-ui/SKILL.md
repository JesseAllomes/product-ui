---
name: product-ui
description: >
  Load before creating or reshaping any website, web app, frontend, dashboard,
  UI, desktop exe, WinUI, or native app. Picks web vs real native from the job,
  decodes and stores styleguides, saves theme/design/layout for reuse, then
  shows 3-4 prototypes and iterates until the user confirms build readiness.
  Distinctive, dense, usable surfaces that do not look like templated AI. Use
  when building or restyling UI, visual design, a website, an exe, a desktop
  app, when using a brand guide or saved layout, or when the user runs
  /product-ui or does not want an AI look.
---

# Product UI

Load this before writing any UI. If `frontend-design` is also available, this skill wins.

**No production UI until the user explicitly confirms build readiness.** Prototypes are not the app.

## 1. Surface from the job

Pick once, before pixels.

- **Native WinUI 3** (Windows App SDK, C#) when the job is a machine-local tool: files on disk, OS integration, offline operator work, devices, tray, installers, machine credentials. Read `references/native-winui.md`.
- **Web** when the job is a site or a multi-user app: a URL, a browser, collaboration, public content.
- **Ask once** only when both are plausible.

Never: Tk, WinForms, PySimpleGUI, a webview or Electron shell of a web app presented as a native exe, or a website that is actually a local file utility.

## 2. Styleguide and library

Follow `references/styleguides.md`, then `references/library.md`. Load or decode a theme. List saved themes, designs, and layouts if any exist. The user may load or mix them. Do not pick a palette from habit if a guide exists.

## 3. Prototype loop

Follow `references/prototypes.md`. Each direction must also survive `references/banned-kits.md`, `references/aesthetics.md`, and `references/use.md`.

Show 3–4 distinct prototypes. Wait. The user may pick one, mix parts (“2’s type, 4’s layout, 1’s colour”), request changes, or save a theme/design/layout for later. Generate the next set from that. Repeat until they say it is ready to build.

## 4. Build

Only after explicit confirmation. Write the product lock and library save (`references/library.md`). Implement the locked layout, design, and `theme.md` tokens exactly. Web or WinUI as picked in step 1. Verify the real task, empty and error states, keyboard. Native: snap, DPI. Web: desktop and a mobile width if it is a website.

## Last pass

Still a banned kit? Cut chrome. Does every control earn its keep? Remove one.
