# Use

After the look is chosen, this file can still fail the plan. Pretty and unusable is not done.

Each prototype’s plan card names: primary job, happy path, keyboard, empty/error, first useful action.

## Navigate

- Primary job is on screen without a hunt. One obvious place to start.
- Nav only for peer places. A pipeline is content, not nav items. A single-task tool often has no rail.
- Search when a list can grow past one glance. Filter in the work, not a separate page.
- Web: the URL is the place. Native: last place and selection survive restart where it helps.
- Do not add a page for a dialog. Confirmations, pickers, small edits stay on the object.

## Function

- Happy path named in the plan. Every control on it is reachable by keyboard.
- Same word for the same act (button, title, toast, log).
- Empty, error, blocked, success are designed states. Each says what to do next.
- Status lives on the work (row, document, command). No KPI strip, no log console as chrome.
- Destructive is two-step, reversible where possible. Native uses the WinUI confirm pattern, not a red rectangle.
- Defaults do the common job. Advanced behind a fold.
- Operator density: all-day users get more signal per glance; one-time users get a calmer path. Match the audience in the plan.
- Every load shows a progress bar: determinate when step and total are known.

## Efficient

- First useful action is immediate. Native: fast start, OS pickers, no webview. Web: no animation library, no dashboard-kit JS, no waterfall on the first screen. Motion is CSS, the Web Animations API, or one small animation loop.
- Do not fetch what you will not show. Do not render what you will not use. Long lists: virtualize.
- Local jobs stay local (WinUI). Do not put file/operator tools behind a URL.
- One round-trip for one human action where you can. No shell-then-tiles-then-table.
- Motion never blocks input and never moves what the user is typing into, sorting or filtering (`motion.md`).

Web + React: use `vercel-react-best-practices` for implementation performance. Do not copy those rules here.

Verify like a user: complete the real task. A hero screenshot is not verification.
