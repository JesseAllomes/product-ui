# Motion

Motion tells the user what just changed, what needs them, and that work is under way. Effects are offered, not assumed: the plan card's Offered line suggests the ones whose job this product has, and only those the user takes are built. An effect with no job gets cut. The gates below apply to every screen, whether or not any effect is taken.

## Gates

These apply to every effect. They are not polish.

- **Reduced motion.** `prefers-reduced-motion`, or the app's own motion switch, shows the end state at once. A change gets a still outline for about 1.2 s instead of a move. The steps still show; nothing is hidden.
- **Hands off the user's work.** Typing, sorting, filtering and scrolling never animate. Only data that changed in the last 2 s moves.
- **Never blocking.** Input and writes never wait for motion. A move tied to the user's own action finishes in under 0.9 s. Anything longer can be skipped with a click, Space or Esc.
- **Too much change means no motion.** Past about 25 changes at once, show one toast and recount. Nothing flies.
- **Hidden means stopped.** Pause when the tab or window is hidden or the element is off screen.
- **Cheap properties.** Animate transform and opacity only. Read every rect before writing any.
- **Every load gets a bar.** A determinate bar when step and total are known, an indeterminate one otherwise. A spinner or "Loading..." alone is not enough.

## Elegance

- Amplitude follows importance. Most motion is small: 1-2 px, about 600 ms, low opacity.
- Big moves are kept for two things: the user's own action (a view switch) and a rare event (all done).
- One effect per change. Never stack a glow, a shake and a pop on one number.
- Celebrate only when the job is truly complete. A partial result gets one honest line about what is left, not confetti.

## Vocabulary

| Job | Effect | Parameters |
|---|---|---|
| Page arrives | page rises and fades in, then cards in reading order | page .5 s; up to 16 cards .6 s, 50 ms stagger |
| A number changed | counts from the old value to the new | 700-750 ms, ease-out cubic; pop scale 1.35 to 1 over 600 ms |
| Better or worse | ring plus soft glow in the ok or bad role | 3 px ring, 26 px glow, 2.4 s. Each metric declares whether up is good |
| New item | highlight, then settle | 3.2 s, 70 ms stagger, at most 25 |
| Item removed | ghost fades out where it was | 600 ms |
| Item moved | lifts, travels, lands | x on travel ease; y lifts then falls on the gravity curve; small squash on landing |
| Background update | up to 8 dots drop from the sync indicator to the rows that changed, then a splash ring | 55 ms stagger, 440-760 ms by distance, ring 360 ms, "+N more" pill |
| Working | the bar, plus a light sweep across the area being read; nothing else moves | sweep 2.4 s, 40% band, transform only |
| Needs attention | heartbeat: two bumps (lub-dub), a few beats, then rest | period about 1.15 s; a standing urgent item beats every 7 s |
| Problem | short decaying shake | plus or minus 1-3 px, 700 ms |
| Good count | pop | scale 1.18, .6 s |
| Complete | pop and settle, once | .7 to 1.08 to 1 over 1.1 s, with 4 px blur clearing |
| Pointer on a control | lift and sheen | lift 1-2 px; radial sheen about 280 px following the pointer at about 9% |
| Pointer on a tile | tilt toward the pointer, with the sheen | at most 6 degrees, perspective about 900 px, eases back on leave |
| Press | ripple from the press point | 650 ms, peak opacity .14 |
| Two-sided state | 3D flip (front to back) | 400-500 ms, perspective about 900 px |
| Same data, other view | every item travels from its old box to its new one (FLIP) | under .9 s. Styles: Fly (default), Flip, Blinds, Zoom, Shuffle |
| Other place | the page moves in nav order | Stack, Cube, Portal (collapses into the old item, bursts out of the clicked one), Warp |
| Toast, dialog, side card | rise, scale or slide in | toast .45 s plus a 4.2 s life bar; dialog .35 s; side card spring .9 s |

Where the user picks a style (view switch, place switch), it is a remembered preference. The default is the calmest style that still shows where things went.

## Curves

| Name | Curve | Use |
|---|---|---|
| standard | `cubic-bezier(.25,.8,.25,1)` | hover, small state changes |
| overshoot | `cubic-bezier(.2,1.35,.35,1)` | pops, chips, number pop |
| lift | `cubic-bezier(.22,1.45,.42,1)` | rising off the page |
| settle | `cubic-bezier(.3,.9,.4,1)` | coming back down |
| travel | `cubic-bezier(.22,.8,.3,1)` | horizontal flight |
| gravity | `cubic-bezier(.55,0,1,.45)` | the fall after a lift |

When script drives the motion, use real damped springs (mass 1), stepped at a fixed 1/240 s with dt capped at .1 s so a stalled frame cannot blow up:

| Spring | k / c | Feel |
|---|---|---|
| lift | 210 / 17 | soft overshoot |
| land | 340 / 8 | bouncy squash and stretch |
| separate | 120 / 9 | about 25% overshoot, settles in about 1.3 s |
| grow | 150 / 10 | bars rising to their value |
| return | 260 / 24 | quick, little overshoot |
| label | 90 / 13 | labels gliding to their places |
| pop | 260 / 14 | counts popping in |

## Sound

Off by default. It plays only after the user turns it on.

- Synthesized, no audio files.
- No audio until a user gesture.
- A limiter on the master, at most 8 voices, and a repeat within 18 ms is merged into the first.
- Silent when the window is hidden, unfocused or off screen.
- Each sound means one thing: fold, unfold, land, attention, complete.

## Performance

- One animation loop that draws only when something changed.
- Never remount on a data refresh. The same data is a no-op, and new data is applied when the page is idle.
- Expensive layers load lazily, after the first useful screen.
- A quality governor drops expensive layers when frames average over 24 ms. It steps back up only after 10 s of good frames while idle, and never within 20 s of a drop.
