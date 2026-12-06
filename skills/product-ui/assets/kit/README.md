# product-ui kit

Working web versions of the motion and data-visual elements in `references/motion.md` and `references/data-visuals.md`. Plain ES modules and one stylesheet, no framework, no build step.

Nothing here is a default. The skill suggests an element in the plan card's Offered line when it answers a question on that screen. Copy only the elements the user takes.

## Use

1. Copy `kit.css` and the modules you need into the product. `charts.js` and `fold3d.js` import `motion.js`; `fold3d.js` also imports `charts.js`.
2. Give the product's theme these role variables (from its `theme.md`): `--bg --sf --sf2 --sf3 --ink --ink2 --mu --rule --ac --acw --ok --okb --wa --wab --bad --badb --sheen --sh`. The kit holds no colours.
3. Import and call. Every helper honours reduced motion and the app's own switch (`setMotion`).

`demo/` wires everything together with made-up data. Serve the `assets` folder over http (modules do not load from `file://`) and open `kit/demo/`. Add `?grid=12x9` to try another grid size. `demo/theme.css` is a demo palette only.

## Elements

| Element | Module | Call |
|---|---|---|
| Progress bar and working sweep | `motion.js` | `progress(bar, label, areas)` returns `step(n, total, text)`, `indeterminate(text)`, `done()` |
| Number changed | `motion.js` | `countTo(el, from, to, {format})`, `pop(el)` |
| Better or worse | `motion.js` | `flash(el, good)`; the caller says which way is good |
| New, removed, problem, attention | `motion.js` | `markNew(els)`, `ghostOut(el, done)`, `shake(el)`, `beat(dot)` |
| Background update drops | `motion.js` | `drops(fromEl, targetEls, {onTooMany})`; past 25 nothing flies |
| Tilt and sheen, press ripple | `motion.js` | `tilt(container, selector)`, `ripple(scope, selector)` |
| Pressed-state toggle | `motion.js` | `segmented(seg, onChange)`; buttons carry `data-value` |
| Springs | `motion.js` | `spring(state, target, dt, SPRINGS.grow)` |
| Tiles that are the filters | `charts.js` | `filterTiles(el, defs, {members, total, onFilter, goodWhenUp})` |
| Meter | `charts.js` | `meter(el, {before, format, delta, goodWhenUp})` returns `set(value)` |
| Bullet | `charts.js` | `bullet(el, {expected, max, text})` returns `set(value)` |
| Status dots | `charts.js` | `statusDots(el, checks, states)`; states `ok`, `pending`, `missing`, `na` |
| Bars to line | `charts.js` | `barsLine(el, {labels, values, expected})` returns `setForm('bars'|'line')`, `update(values)` |
| Heat grid (the flat view) | `charts.js` | `heatGrid(el, {rows, cols, value, min, max})` returns `render()`, `setDim(set)`, `color(v)` |
| The 3D fold | `fold3d.js` | `createFold({stage, grid, rows, cols, value, color, three})` returns `show3D({instant})`, `showFlat()`, `refresh(changed)`, `theme()` |

## The 3D fold

- **three.js is not bundled.** Pass the namespace, or a function that loads it, so it downloads only when the user takes the 3D view. The demo loads a pinned build from a CDN.
- **Flat stays complete.** The fold reads the flat grid's own boxes (`data-i`, `data-j`). Keyboard and screen-reader users work in flat.
- **Fallback.** With reduced motion, 3D appears at its end state with no fold. With no WebGL, or a lost context, the flat view stays and `onChange('fallback')` fires.
- **Remembered preference.** Restore it with `show3D({instant: true})`; the fold plays only on the user's own toggle.
- **Grid size.** It handles any grid. One mesh per block suits up to about 400 blocks; past that, switch to one instanced mesh per role.
- **Governor.** Frames averaging over 24 ms drop shadows, then pixel ratio. It does not step back up.

## Described, not shipped

These are in the references but have no kit version yet, so build them from the reference:

- small multiples
- the ruler
- lanes
- the expectation line's forecast and crosshair
- the place transitions
- sound

The 3D view's swap-axes toggle, highlight halos, bloom and reflection are also reference-only.
