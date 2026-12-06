# Data visuals

Charts, meters and tiles are tools first. They answer one question each, at a glance, where the work happens.

Every element here is offered, not default. Suggest one in the plan card's Offered line when it answers a question the user has on that screen, and build it once they take it. Working web versions are in `assets/kit/`.

If the `dataviz` skill is available, use it for chart form, colour validation and marks. This file covers what product-ui adds: where data graphics sit, how they move, how one form turns into another, and when a 3D view may be offered.

## Where they sit

- **On the work.** A bullet sits on the row, a meter in the card, a chart in the side card. Never a dashboard wall above the work.
- **Tiles only as filters.** Tiles are allowed when they are the filter control for the list below them.
  - Each tile holds a count, a one-line sub, up to two first names plus "+n", and a small ring.
  - Click filters the list; a second click clears. The selected tile gets an accent ring.
  - Tiles that only report numbers are the banned KPI strip.
- **Reading rules.** One y-axis. Direct labels beat a legend. Tabular numerals. Same role colour for the same series everywhere in the product.

## Elements

| Element | Answers | Anatomy | Motion |
|---|---|---|---|
| Meter | how far did it move since before? | value, bar, a tick where "before" was | counts from before to now; better or worse ring |
| Bullet | are we where we should be today? | fill for actual, tick for expected, value and "n behind / ahead" | fill grows once |
| Expectation line | on track over time? | actual solid with a soft area; expected dashed; forecast dotted; budget line; today rule; hover crosshair showing expected, actual and the gap | draws once, left to right |
| Small multiples | is this period normal? | shaded low-to-high band, dashed average, value line, current point larger, "now · avg" label in the ok or warn role | current point pulses once on arrival |
| Ring | how complete is this set? | arc and count | arc grows once |
| Ruler | which range do I want? | bars that are the control; a handle sets the range; chosen bars turn the action role; loading bars hatched | bars fill in as data arrives |
| Lanes | what runs when, and what overlaps? | one lane per series (an account, a job, a queue) over time; blocks by type; closed days shaded | blocks drop in per lane |
| Status dots | is each record in order? | a letter dot per check: filled when in order, outline when pending, bad role when missing, muted when not needed | changed dot pops |

`assets/kit/charts.js` ships the meter, bullet, ring (inside the filter tiles), status dots and the heat grid. The expectation line, small multiples, the ruler and lanes are reference-only for now: build them from the table.

## One form into another

Changing form keeps identity. Each datum keeps its mark, colour and label, and travels from its old shape to its new one. Never cross-fade two unrelated pictures.

Order every change the same way:

1. What leaves goes first.
2. The axes rescale.
3. The marks travel.
4. The labels settle last.

The whole change takes under .9 s.

- **Bar to line.** Each bar shrinks to its top centre, then the line draws through those points. In reverse, the points drop stems and widen into bars. In the kit: `barsLine`.
- **Stacked to grouped.** Segments slide sideways and keep their key order.
- **List to chart.** Each row's value cell flies to its bar (FLIP).
- **List to calendar or lanes.** Fly: each chip flies to its dates and stretches over them.
- **Chart to 3D blocks.** The fold, below.

## The 3D view: offered, never the default

Offer 3D only when every test passes:

1. **A real third axis.** For example amount by category by month, or volume by queue by day. Without 3D the data needs paging or small multiples.
2. **The same marks.** Every 3D block is a 2D box lifted off the page, not a new picture.
3. **Flat stays complete.** The flat view is the default and can do everything the 3D view can. 3D is a pressed-state toggle beside it, remembered per user.
4. **Readable, by keyboard and screen reader.** Every value readable in 3D is readable in flat, and keyboard and screen-reader users work in flat.

When every test passes, suggest the 3D view in the Offered line, naming its third axis. If any test fails, there is no 3D, and that is a valid design choice.

**Axes.** X and Y stay as in the flat chart. Depth holds one layer per series, in the flat order. A swap toggle may trade which dimension is depth: blocks re-lay out on springs and the camera moves in 700 ms.

### The fold

The fold says "these exact boxes are the blocks". The standard fold, on the toggle, takes 1.6-2.4 s. A long cinematic fold (about 10 s) is only for a first run on request, and click, Space or Esc skips it.

1. **Snapshot.** Read every box's rect before writing anything. Hold each box's place with an invisible stand-in so nothing reflows. Pin the real boxes into a fixed 3D layer.
2. **Camera starts as the page.** It looks straight down, framed so the first 3D frame matches the flat view pixel for pixel. Each box maps to world space by unprojecting its corners onto the block-top plane.
3. **Lift.** Boxes rise in a ripple from the top left: delay grows with .65·x + .35·y. A soft shadow grows beneath each one, and page chrome fades out.
4. **Tilt.** The camera swings on a smooth spline, zero speed at both ends, to the 3D view. Labels fade.
5. **Hand-over.** When a rendered block covers its DOM box, cross-fade them over 150 ms. Render blocks unlit at first so their colour matches the DOM exactly, then fade the lighting in.
6. **Separate.** Layers peel apart in depth one at a time on the separate spring (`motion.md`).
7. **Grow.** Blocks rise to their value height on the grow spring, staggered along X and then by value. One light sweep crosses the chart.
8. **Settle.** Side panels slide in. Remove the DOM layer at once rather than finishing every animation.

Back to flat runs the same steps in reverse at about 60% of the time, on the return spring, with labels last.

`assets/kit/fold3d.js` implements this fold for any grid. It differs in one place: the first frame matches the flat grid pixel for pixel, so the whole grid cross-fades at once in step 5 instead of block by block.

Reduced motion, no WebGL or a lost context: a plain cross-fade (.35 s in, .24 s out) and the flat view.

### Rendering

- **Colour.** Blocks keep the flat chart's role colours. Problems are overlays, an outline or a pattern, never a repaint. The ok glow is kept for "landed" and "complete".
- **Light and dark are two designs.**
  - In dark, edges glow slightly, halos add light, a cheap bloom runs at full quality, and exposure is a touch higher.
  - In light, edges darken and halos blend normally at lower opacity.
- **Material.** Roughness about .5 and almost no metal. Fine edge darkening, a soft contact shadow, and a faint reflection that fades with height. Fog is the page ground colour, so depth recedes into the page.
- **Depth.** The front three layers are full strength. Back layers fade to about 30%.
- **Colour-blind patterns.** Stripe, hatch and dots, stronger when the accessibility setting is on.
- **Highlight priority.** One halo per block, and the highest wins: moving, attention, hover, selected, complete, problem, changed.
- **Camera.**
  - Field of view about 38 degrees.
  - Drag orbits, with pitch clamped. The wheel zooms. Double-click or V resets.
  - The page never scrolls under the canvas.
  - Optional idle sway only after 4 s idle, never while anything is hovered.
- **Labels.** Labels are DOM, projected from 3D. They avoid collisions and switch to compact text when layers get tight.

### Change in 3D

A value change plays as a beat: the block lifts, arcs to its new place, lands with a small squash, and its meter counts. A rejected change shimmers; a repair shakes. Beats queue, and the pace quickens as the queue grows: x.5 over 20, x.2 over 60, applied with no flight over 240.

### Performance

- One instanced mesh per role. Upload only when the data changes. The kit uses one mesh per block, which is fine up to about 400 blocks.
- Draw only when something changed. Pause when hidden.
- Build the renderer after the first useful screen, and warm shaders in idle slices.
- The quality governor in `motion.md` drops layers in this order: shadows and bloom first, then particles and reflection, then pixel ratio.
