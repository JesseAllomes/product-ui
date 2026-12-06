// product-ui kit: the offered 2D-to-3D fold (references/data-visuals.md).
// The flat grid's own boxes lift, tilt, separate in depth and grow into blocks,
// then fold back. Flat stays the default and stays complete; 3D is a pressed-state
// toggle beside it. three.js is not bundled: pass it in, or pass a loader that
// returns it, so it loads only when the user takes the 3D view.
//
// What this implementation does, so the reference and the code agree:
// - one mesh per block (fine to about 400 blocks; past that, one instanced mesh per role);
// - the first frame matches the flat grid pixel for pixel and renders unlit, so the
//   whole grid cross-fades to it in 150 ms, then the lighting fades in;
// - reduced motion, no WebGL or a lost context: no fold; 3D appears at its end
//   state, or the flat view stays.
import { still, onMotionChange, spring, SPRINGS, clamp01, easeInOut } from './motion.js';
import { role } from './charts.js';

const rgb = s => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const cssOf = a => `rgb(${a.join(',')})`;

/** True when this device can show the 3D view at all. */
export function webglAvailable() {
  try { return !!document.createElement('canvas').getContext('webgl'); } catch { return false; }
}

/**
 * createFold(options) -> controller
 *  stage   element holding the flat grid; the canvas, labels and tooltip are added to it
 *  grid    the flat grid element (hidden while 3D shows)
 *  rows, cols  label arrays; depth is rows, x is cols
 *  value(i, j)  number for row i, column j
 *  color(i, j)  css colour of that flat box (the block keeps it)
 *  cell(i, j)   the flat box element (default: [data-i][data-j] inside grid)
 *  three   the THREE namespace, or a function returning it or a promise of it
 *  format  number -> text, for the tooltip
 *  tip(i, j)   tooltip text (default "row · col · value")
 *  visible()   Set of visible row indexes, or null for all (filters dim the rest)
 *  onChange(state)  'flat' | 'folding' | '3d' | 'unfolding' | 'fallback'
 */
export function createFold(o) {
  const cell = o.cell || ((i, j) => o.grid.querySelector(`[data-i="${i}"][data-j="${j}"]`));
  const fmt = o.format || (n => n.toFixed(1));
  const tipText = o.tip || ((i, j) => `${o.rows[i]} · ${o.cols[j]} · ${fmt(o.value(i, j))}`);
  const R = o.rows.length, C = o.cols.length;
  const cv = document.createElement('canvas');
  cv.className = 'pu-gl';
  cv.setAttribute('aria-label', '3D view: drag to turn, wheel to zoom, double-click or V to reset. The flat view has every value.');
  const labels = document.createElement('div');
  labels.className = 'pu-labels';
  labels.setAttribute('aria-hidden', 'true');
  const tip = document.createElement('div');
  tip.className = 'pu-tip';
  tip.setAttribute('aria-hidden', 'true');
  o.stage.append(cv, labels, tip);

  const G = { ready: false, on: false, busy: false, dirty: false, mode: 'flat', hov: -1, quality: 0, frames: [], T: null };
  let raf = 0, last = 0;
  const emit = s => o.onChange && o.onChange(s);

  async function loadThree() {
    if (G.T) return G.T;
    const t = typeof o.three === 'function' ? await o.three() : o.three;
    if (!t || !t.WebGLRenderer) throw new Error('three.js not available');
    G.T = t;
    return t;
  }

  function maxValue() { let m = 0; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) m = Math.max(m, o.value(i, j)); return m || 1; }

  function init() {
    if (G.ready) return;
    const T = G.T;
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 1, 20000);
    const hemi = new T.HemisphereLight(0xffffff, 0x888888, 0), sun = new T.DirectionalLight(0xffffff, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 4;
    sc.add(hemi, sun, sun.target);
    const ground = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ opacity: 0 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    sc.add(ground);
    sc.fog = new T.Fog(0xffffff, 1e6, 2e6);
    const geo = new T.BoxGeometry(1, 1, 1), eg = new T.EdgesGeometry(geo), boxes = [];
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ roughness: 0.5, metalness: 0.04 }));
      m.castShadow = true;
      const e = new T.LineSegments(eg, new T.LineBasicMaterial({ transparent: true, opacity: 0 }));
      m.add(e);
      sc.add(m);
      boxes.push({ i, j, m, e, h: { x: 1.5, v: 0 }, y: { x: 0, v: 0 }, fl: 0, cx: 0, cz: 0, w: 1, d: 1, sx: 0, sy: 0, landing: false });
    }
    labels.innerHTML = '';
    for (const t of [...o.rows, ...o.cols]) { const s = document.createElement('span'); s.className = 'l'; s.textContent = t; labels.appendChild(s); }
    Object.assign(G, { r, sc, cam, hemi, sun, ground, boxes, sep: { x: 0, v: 0 }, k: 0, ray: new T.Raycaster(), ptr: new T.Vector2(), ready: true });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fallback(); });
    theme();
  }

  /** Re-read colours from the flat boxes and the theme roles. Call on theme or data change. */
  function theme() {
    if (!G.ready) return;
    const dark = rgb(role('--bg')).reduce((a, b, i) => a + b * [0.2126, 0.7152, 0.0722][i], 0) / 255 < 0.4;
    G.dark = dark;
    for (const b of G.boxes) {
      const c = rgb(o.color(b.i, b.j)), col = new G.T.Color(cssOf(c));
      b.m.material.color.copy(col);
      b.m.material.emissive.copy(col);
      b.e.material.color.set(cssOf(dark ? mix(c, [255, 255, 255], 0.45) : mix(c, [0, 0, 0], 0.35)));
    }
    G.sc.fog.color.set(role('--sf'));
    G.hemi.groundColor.set(role('--sf3'));
    G.dirty = true;
    kick();
  }

  function camSet(c) {
    const sp = Math.sin(c.ph);
    G.cam.position.set(c.tx + c.r * sp * Math.sin(c.th), c.ty + c.r * Math.cos(c.ph), c.tz + c.r * sp * Math.cos(c.th));
    G.cam.lookAt(c.tx, c.ty, c.tz);
  }
  const lerpC = (a, b, t) => ({ th: a.th + (b.th - a.th) * t, ph: a.ph + (b.ph - a.ph) * t, r: a.r + (b.r - a.r) * t, tx: a.tx + (b.tx - a.tx) * t, ty: a.ty + (b.ty - a.ty) * t, tz: a.tz + (b.tz - a.tz) * t });

  /** Frame the end view so every block and label fits, whatever the grid size or aspect. */
  function fitEnd() {
    const T = G.T, c = G.END, v = new T.Vector3(), pts = [], b0 = G.boxes[0], lastRow = G.boxes[(R - 1) * C];
    for (const b of G.boxes) {
      const h = Math.max(1.5, o.value(b.i, b.j) * G.s), z = b.cz * 1.45;
      for (const a of [-0.5, 0.5]) for (const e of [-0.5, 0.5]) for (const y of [0, h]) pts.push([b.cx + a * b.w, y, z + e * b.d]);
    }
    for (let i = 0; i < R; i++) pts.push([b0.cx - b0.w * 0.85 - 46, 0, G.boxes[i * C].cz * 1.45]);
    for (let j = 0; j < C; j++) pts.push([G.boxes[j].cx, 0, lastRow.cz * 1.45 + b0.d * 1.1 + 18]);
    for (let k = 0; k < 5; k++) {
      camSet(c);
      G.cam.updateMatrixWorld();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) { v.set(p[0], p[1], p[2]).project(G.cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hh = c.r * Math.tan((19 * Math.PI) / 180), hw = hh * G.cam.aspect;
      const Rv = new T.Vector3().setFromMatrixColumn(G.cam.matrixWorld, 0), U = new T.Vector3().setFromMatrixColumn(G.cam.matrixWorld, 1);
      c.tx += Rv.x * cx * hw + U.x * cy * hh;
      c.ty += Rv.y * cx * hw + U.y * cy * hh;
      c.tz += Rv.z * cx * hw + U.z * cy * hh;
      c.r *= Math.max((x1 - x0) / 2 / 0.9, (y1 - y0) / 2 / 0.86);
    }
  }

  /** Snapshot: read every flat box's rect before writing anything, map it to world space. */
  function layout() {
    const f = o.stage.getBoundingClientRect(), W = f.width, H = f.height;
    G.W = W; G.H = H;
    G.r.setSize(W, H, false);
    G.cam.aspect = W / H;
    G.cam.updateProjectionMatrix();
    G.d = H / 2 / Math.tan((19 * Math.PI) / 180);
    G.s = (H * 0.3) / maxValue();
    const rects = G.boxes.map(b => cell(b.i, b.j).getBoundingClientRect());
    G.boxes.forEach((b, n) => {
      const r = rects[n];
      b.cx = r.left - f.left + r.width / 2 - W / 2;
      b.cz = r.top - f.top + r.height / 2 - H / 2;
      b.w = r.width; b.d = r.height;
      b.sx = (r.left - f.left) / W; b.sy = (r.top - f.top) / H;
    });
    G.ground.scale.set(W * 3, H * 3, 1);
    const sh = G.sun.shadow.camera;
    sh.left = -W; sh.right = W; sh.top = H; sh.bottom = -H; sh.near = 1; sh.far = G.d * 4;
    sh.updateProjectionMatrix();
    G.sun.position.set(W * 0.35, G.d * 1.1, H * 0.9);
    G.START = { th: 0, ph: 0.001, r: G.d, tx: 0, ty: 0, tz: 0 };
    G.END = { th: -0.42, ph: 0.9, r: G.d * 1.42, tx: 0, ty: G.s * 2, tz: 0 };
    fitEnd();
    if (!G.cur) G.cur = { ...G.START };
    G.dirty = true;
  }

  function placeLabels() {
    const v = new G.T.Vector3(), ls = labels.children, b0 = G.boxes[0];
    const z = i => G.boxes[i * C].cz * (1 + 0.45 * G.sep.x), x0 = b0.cx - b0.w * 0.85, zf = z(R - 1) + b0.d * 1.1;
    const put = (el, x, y, zz) => { v.set(x, y, zz).project(G.cam); el.style.left = ((v.x + 1) / 2) * G.W + 'px'; el.style.top = ((1 - v.y) / 2) * G.H + 'px'; };
    for (let i = 0; i < R; i++) put(ls[i], x0, 0, z(i));
    for (let j = 0; j < C; j++) put(ls[R + j], G.boxes[j].cx, 0, zf);
    // Collisions: keep the first label, hide any that would overlap one already shown.
    // The last row and last column always show, so the ends of each axis read.
    if (!G.lsz) G.lsz = [...ls].map(l => [l.offsetWidth + 6, l.offsetHeight + 2]);
    const shown = [], order = [R - 1, ...Array.from({ length: R - 1 }, (_, i) => i), R + C - 1, ...Array.from({ length: C - 1 }, (_, j) => R + j)];
    for (const n of order) {
      const l = ls[n], x = parseFloat(l.style.left), y = parseFloat(l.style.top), [w, h] = G.lsz[n];
      const box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
      const hit = shown.some(q => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1]);
      l.style.visibility = hit ? 'hidden' : '';
      if (!hit) shown.push(box);
    }
  }

  // Quality governor: frames averaging over 24 ms drop shadows, then pixel ratio.
  function govern(dt) {
    if (G.quality >= 2 || dt <= 0) return;
    G.frames.push(dt);
    if (G.frames.length < 90) return;
    const avg = G.frames.slice(30).reduce((a, b) => a + b, 0) / (G.frames.length - 30);
    G.frames = [];
    if (avg > 0.024) {
      G.quality++;
      if (G.quality === 1) { G.r.shadowMap.enabled = false; G.ground.visible = false; G.boxes.forEach(b => { b.m.material.needsUpdate = true; }); }
      if (G.quality === 2) G.r.setPixelRatio(1);
    }
  }

  function frame(now) {
    raf = 0;
    if (!G.on && !G.busy) return;
    if (document.hidden) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    const t = now - G.t0, vis = o.visible ? o.visible() : null;
    const anim = G.busy || G.boxes.some(b => Math.abs(b.h.v) > 0.05 || b.fl > 0) || Math.abs(G.sep.v) > 0.01;
    if (G.mode === 'in') {
      G.cur = lerpC(G.START, G.END, easeInOut(clamp01((t - 250) / 800)));
      G.k = clamp01((t - 250) / 700);
      for (const b of G.boxes) {
        const v = o.value(b.i, b.j), dl = (b.sx * 0.65 + b.sy * 0.35) * 350, gd = 850 + (b.j / Math.max(1, C - 1)) * 360 + (1 - v / maxValue()) * 200;
        spring(b.y, t > dl && t < gd ? 10 : 0, dt, SPRINGS.lift);
        spring(b.h, t > gd ? v * G.s : 1.5, dt, b.landing ? SPRINGS.land : SPRINGS.grow);
      }
      spring(G.sep, t > 650 ? 1 : 0, dt, SPRINGS.separate);
      if (t > 1500) labels.classList.add('on');
      if (t > 2300) { G.busy = false; G.mode = '3d'; emit('3d'); }
    } else if (G.mode === 'out') {
      G.cur = lerpC(G.FROM, G.START, easeInOut(clamp01(t / 650)));
      G.k = 1 - clamp01((t - 250) / 400);
      for (const b of G.boxes) { spring(b.y, 0, dt, SPRINGS.return); spring(b.h, t > b.j * 40 ? 1.5 : b.h.x, dt, SPRINGS.return); }
      spring(G.sep, t > 150 ? 0 : 1, dt, SPRINGS.return);
      if (t > 700) o.grid.style.opacity = '';
      if (t > 860) { G.busy = false; G.on = false; G.mode = 'flat'; cv.classList.remove('on'); emit('flat'); return; }
    } else {
      for (const b of G.boxes) spring(b.h, o.value(b.i, b.j) * G.s, dt, b.landing ? SPRINGS.land : SPRINGS.grow);
      spring(G.sep, 1, dt, SPRINGS.separate);
    }
    const sweepX = G.mode === 'in' ? (clamp01((t - 1150) / 600) * 1.4 - 0.2) * G.W - G.W / 2 : -1e9, dark = G.dark, resid = dark ? 0.1 : 0.02;
    for (const b of G.boxes) {
      const hh = Math.max(1.5, b.h.x), z = b.cz * (1 + 0.45 * G.sep.x);
      b.m.scale.set(b.w, hh, b.d);
      b.m.position.set(b.cx, hh / 2 + b.y.x, z);
      if (b.fl > 0) b.fl = Math.max(0, b.fl - dt / 0.65);
      if (b.landing && Math.abs(b.h.v) < 0.5 && Math.abs(b.h.x - o.value(b.i, b.j) * G.s) < 0.5) b.landing = false;
      const sw = Math.exp(-Math.pow((b.cx - sweepX) / (G.W * 0.08), 2)) * (dark ? 0.35 : 0.2), hv = G.hov === b.i * C + b.j ? 0.25 : 0;
      b.m.material.emissiveIntensity = 1 - G.k * (1 - resid) + sw + hv + b.fl * 0.6;
      const op = !vis || vis.has(b.i) ? 1 : 0.28;
      if (b.m.material.transparent !== op < 1) { b.m.material.transparent = op < 1; b.m.material.needsUpdate = true; }
      b.m.material.opacity = op;
      b.e.material.opacity = G.k * (dark ? 0.5 : 0.35) * op;
    }
    G.hemi.intensity = G.k * 0.5;
    G.sun.intensity = G.k * 0.62;
    G.ground.material.opacity = G.k * (dark ? 0.3 : 0.18);
    G.sc.fog.near = G.k > 0 ? G.cur.r * (0.9 + (1 - G.k) * 20) : 1e6;
    G.sc.fog.far = G.sc.fog.near + G.cur.r * 2.2;
    camSet(G.cur);
    if (anim || G.dirty) { G.r.render(G.sc, G.cam); placeLabels(); G.dirty = false; if (anim) govern(dt); }
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && (G.on || G.busy)) { last = 0; raf = requestAnimationFrame(frame); } }

  function snap() {
    G.cur = { ...G.END }; G.k = 1; G.sep = { x: 1, v: 0 };
    for (const b of G.boxes) { b.h = { x: o.value(b.i, b.j) * G.s, v: 0 }; b.y = { x: 0, v: 0 }; }
    G.mode = '3d'; G.busy = false;
    labels.classList.add('on');
    G.dirty = true;
    emit('3d');
    kick();
  }

  function hide() {
    G.on = false; G.busy = false; G.mode = 'flat';
    cv.classList.remove('on');
    labels.classList.remove('on');
    o.grid.style.opacity = '';
  }
  function fallback() { hide(); emit('fallback'); }

  /** Show the 3D view. instant: no fold (use for a remembered preference on load). */
  async function show3D({ instant = false } = {}) {
    if (G.on || G.busy) return true;
    if (!webglAvailable()) { emit('fallback'); return false; }
    try { await loadThree(); } catch { emit('fallback'); return false; }
    init();
    layout();
    theme();
    G.on = true;
    cv.classList.add('on');
    o.grid.style.opacity = '0';
    if (instant || still()) { snap(); return true; }
    G.cur = { ...G.START }; G.k = 0; G.sep = { x: 0, v: 0 };
    for (const b of G.boxes) { b.h = { x: 1.5, v: 0 }; b.y = { x: 0, v: 0 }; }
    G.mode = 'in'; G.busy = true; G.t0 = performance.now();
    emit('folding');
    kick();
    return true;
  }

  /** Back to the flat view: the same steps in reverse, faster, labels last. */
  function showFlat({ instant = false } = {}) {
    if (!G.on || (G.busy && G.mode === 'out')) return;
    labels.classList.remove('on');
    tip.style.opacity = 0;
    if (instant || still()) { hide(); emit('flat'); return; }
    G.FROM = { ...G.cur }; G.mode = 'out'; G.busy = true; G.t0 = performance.now();
    emit('unfolding');
    kick();
  }

  /** Data changed. changed: [[i, j], ...] cells to play a land beat on. */
  function refresh(changed = []) {
    if (!G.ready) return;
    for (const [i, j] of changed) {
      const b = G.boxes[i * C + j];
      if (!b) continue;
      if (still()) { b.h = { x: o.value(i, j) * G.s, v: 0 }; continue; }
      b.landing = true; b.fl = 1; b.h.v += G.s * 6;
    }
    theme();
  }

  function resetView() {
    if (!G.on || G.busy) return;
    if (still()) { G.cur = { ...G.END }; G.dirty = true; kick(); return; }
    const a = { ...G.cur }, t0 = performance.now();
    (function s(now) { const p = clamp01((now - t0) / 600); G.cur = lerpC(a, G.END, easeInOut(p)); G.dirty = true; kick(); if (p < 1) requestAnimationFrame(s); })(t0);
  }

  // Input: drag orbits (pitch clamped), wheel zooms, the page never scrolls under it.
  let drag = null;
  cv.addEventListener('pointerdown', e => { if (G.busy) return; drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!G.ready || G.busy) return;
    if (drag) {
      G.cur.th -= (e.clientX - drag.x) * 0.006;
      G.cur.ph = Math.min(1.45, Math.max(0.12, G.cur.ph - (e.clientY - drag.y) * 0.006));
      drag = { x: e.clientX, y: e.clientY };
      G.dirty = true; kick();
      return;
    }
    const r = cv.getBoundingClientRect();
    G.ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
    G.ray.setFromCamera(G.ptr, G.cam);
    const hit = G.ray.intersectObjects(G.boxes.map(b => b.m), false)[0], b = hit && G.boxes.find(x => x.m === hit.object), id = b ? b.i * C + b.j : -1;
    if (id !== G.hov) { G.hov = id; G.dirty = true; kick(); }
    if (b) { tip.textContent = tipText(b.i, b.j); tip.style.left = e.clientX - r.left + 12 + 'px'; tip.style.top = e.clientY - r.top - 30 + 'px'; tip.style.opacity = 1; }
    else tip.style.opacity = 0;
  });
  cv.addEventListener('pointerup', () => { drag = null; });
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; if (G.hov !== -1) { G.hov = -1; G.dirty = true; kick(); } });
  cv.addEventListener('wheel', e => {
    if (!G.on || G.busy) return;
    e.preventDefault();
    G.cur.r = Math.min(G.END.r * 1.8, Math.max(G.END.r * 0.4, G.cur.r * Math.exp(e.deltaY * 0.0012)));
    G.dirty = true; kick();
  }, { passive: false });
  cv.addEventListener('dblclick', resetView);
  const onKey = e => { if ((e.key === 'v' || e.key === 'V') && G.on && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) resetView(); };
  document.addEventListener('keydown', onKey);
  const ro = new ResizeObserver(() => { if (G.ready && G.on) { layout(); kick(); } });
  ro.observe(o.stage);
  const onVis = () => { last = 0; if (!document.hidden) kick(); };
  document.addEventListener('visibilitychange', onVis);
  // Motion switched off mid-fold: jump to where the fold was going.
  const offMotion = onMotionChange(s => {
    if (!s || !G.busy) return;
    if (G.mode === 'in') snap(); else if (G.mode === 'out') { hide(); emit('flat'); }
  });

  return {
    show3D, showFlat, refresh, theme, resetView,
    available: webglAvailable,
    redraw() { G.dirty = true; kick(); },
    get state() { return G.mode; },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); offMotion();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVis);
      if (G.r) G.r.dispose();
      cv.remove(); labels.remove(); tip.remove();
    },
  };
}
