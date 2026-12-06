// product-ui kit: utilitarian data visuals. Each answers one question at a glance
// (references/data-visuals.md). Colours come from the product's role variables.
// Values passed in are data: labels are set with textContent or escaped.
import { still, countTo, pop, flash, clamp01, easeInOut } from './motion.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let probe;
/** Resolve a role variable (e.g. '--ac') to an rgb() string. */
export function role(name) {
  if (!probe) { probe = document.createElement('span'); probe.style.display = 'none'; document.body.appendChild(probe); }
  probe.style.color = `var(${name})`;
  return getComputedStyle(probe).color;
}
const rgb = s => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
const mixRgb = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
/** A sequential ramp between two roles, t in 0..1. Returns [r, g, b]. */
export function ramp(t, from = '--sf3', to = '--ac') { return mixRgb(rgb(role(from)), rgb(role(to)), clamp01(t)); }
export const css = a => `rgb(${a.join(',')})`;
/** Relative luminance, for picking light or dark text on a fill. */
export const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/* ------------------------------------------------------------------ tiles */
/** Tiles that are the filters for the list below them.
 *  defs: [{key, title, role, sub}]. members(key) -> array of item labels.
 *  onFilter(key) is called with the selected key ('all' clears).
 *  goodWhenUp(key) says whether a rising count is good for that tile.
 *  Returns {render(first), selected()}. */
export function filterTiles(el, defs, { members, total, onFilter, goodWhenUp = () => true }) {
  let sel = defs[0].key;
  const counts = {};
  el.classList.add('pu-tiles');
  el.innerHTML = defs.map((d, i) => `<button class="pu-tile pu-arrive" style="--i:${i}" data-key="${esc(d.key)}" aria-pressed="${i === 0}">
<svg class="pu-ring" viewBox="0 0 34 34" aria-hidden="true"><circle class="tr" cx="17" cy="17" r="13"/><circle class="v" cx="17" cy="17" r="13" stroke="var(${esc(d.role)})" stroke-dasharray="81.7" stroke-dashoffset="81.7" transform="rotate(-90 17 17)"/></svg>
<span class="t"><i style="background:var(${esc(d.role)})"></i>${esc(d.title)}</span><div class="n">0</div><div class="s">${esc(d.sub || '')}</div><div class="pu-chips"></div></button>`).join('');
  function render(first) {
    for (const t of el.children) {
      const k = t.dataset.key, m = members(k), n = m.length, prev = counts[k], nEl = t.querySelector('.n');
      if (first || prev !== n) {
        countTo(nEl, first ? 0 : prev || 0, n);
        if (!first && prev !== n) { pop(nEl); flash(t, goodWhenUp(k) ? n > prev : n < prev); }
      }
      counts[k] = n;
      t.querySelector('.v').style.strokeDashoffset = 81.7 * (1 - n / Math.max(1, total()));
      t.querySelector('.pu-chips').innerHTML = m.slice(0, 2).map(x => `<span class="pu-chip">${esc(x)}</span>`).join('') + (n > 2 ? `<span class="pu-chip">+${n - 2}</span>` : '');
      t.setAttribute('aria-pressed', String(sel === k));
    }
  }
  el.addEventListener('click', e => {
    const t = e.target.closest('.pu-tile');
    if (!t) return;
    sel = sel === t.dataset.key && sel !== defs[0].key ? defs[0].key : t.dataset.key;
    render();
    onFilter && onFilter(sel);
  });
  return { render, selected: () => sel };
}

/* ------------------------------------------------------------------ meter */
/** Meter: how far did it move since before? A value, a bar, a tick where
 *  "before" was. goodWhenUp says which way is better. Returns {set(value)}. */
export function meter(el, { before, format = n => n.toFixed(1), delta, goodWhenUp = true, max }) {
  el.classList.add('pu-meter');
  el.innerHTML = '<span class="v">0</span><div class="pu-track"><b></b><u></u></div><div class="d"></div>';
  const v = el.querySelector('.v'), fill = el.querySelector('b'), tick = el.querySelector('u'), d = el.querySelector('.d');
  let cur = null;
  return {
    set(value) {
      const top = max || Math.max(value, before) * 1.12;
      countTo(v, cur == null ? 0 : cur, value, { format });
      fill.style.width = (value / top) * 100 + '%';
      tick.style.left = (before / top) * 100 + '%';
      d.textContent = delta ? delta(value - before, before) : '';
      if (cur != null && Math.abs(value - cur) > 1e-9) { pop(v); flash(el.closest('.pu-card') || el, goodWhenUp ? value > cur : value < cur); }
      cur = value;
    },
  };
}

/* ----------------------------------------------------------------- bullet */
/** Bullet: are we where we should be? Fill for actual, tick for expected.
 *  text(value, expected) returns {text, tone: 'over'|'under'|''}. Returns {set(value)}. */
export function bullet(el, { expected, max, text }) {
  el.classList.add('pu-bullet');
  el.innerHTML = '<span class="pu-track"><b style="width:0"></b><u></u></span><span class="txt"></span>';
  const fill = el.querySelector('b'), tick = el.querySelector('u'), txt = el.querySelector('.txt');
  tick.style.left = Math.min(100, (expected / max) * 100) + '%';
  let first = true;
  return {
    set(value) {
      const w = Math.min(100, (value / max) * 100) + '%';
      if (first && !still()) requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = w; }));
      else fill.style.width = w;
      first = false;
      const t = text ? text(value, expected) : { text: String(value), tone: '' };
      txt.textContent = t.text;
      txt.className = 'txt ' + (t.tone || '');
    },
  };
}

/* ------------------------------------------------------------ status dots */
/** Status dots: one letter dot per check. states: 'ok'|'pending'|'missing'|'na'.
 *  checks: [{letter, name}]. */
export function statusDots(el, checks, states) {
  el.classList.add('pu-dots');
  el.innerHTML = checks.map((c, i) => `<span class="pu-dot ${esc(states[i])}" title="${esc(c.name)}: ${esc(states[i])}">${esc(c.letter)}</span>`).join('');
}

/* ------------------------------------------------------- bars <-> line */
/** Bars and line are the same marks: each bar shrinks to its top centre, then the
 *  line draws through those points (and back). One y-axis, direct labels, an
 *  expected line in a right gutter. Returns {setForm('bars'|'line'), update(values)}. */
export function barsLine(el, { labels, values, expected, expectedLabel = 'expected', format = n => n.toFixed(1), form = 'bars' }) {
  el.classList.add('pu-chart');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('role', 'img');
  el.appendChild(svg);
  let vals = values.slice(), m = form === 'line' ? 1 : 0, raf = 0;
  function draw(mm) {
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W) return;
    const n = vals.length, narrow = W < 360, gutter = expected != null ? (narrow ? 46 : 74) : 0, PW = W - gutter;
    const max = Math.max(...vals, expected || 0) * 1.15, pb = 22, pt = 16, bw = Math.min(46, (PW / n) * 0.55);
    const X = j => ((j + 0.5) * PW) / n, Y = x => pt + (H - pb - pt) * (1 - x / max);
    const e = easeInOut(clamp01(mm * 2)), e2 = easeInOut(clamp01((mm - 0.5) * 2));
    const pts = vals.map((x, j) => [X(j), Y(x)]);
    let len = 0;
    for (let j = 1; j < n; j++) len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
    const ac = role('--ac'), mu = role('--mu'), wa = role('--wa'), ink = role('--ink2'), ru = role('--rule');
    let s = `<line x1="0" x2="${PW}" y1="${H - pb}" y2="${H - pb}" stroke="${ru}"/>`;
    if (expected != null) s += `<line x1="0" x2="${PW}" y1="${Y(expected)}" y2="${Y(expected)}" stroke="${wa}" stroke-dasharray="4 4"/><text x="${PW + 6}" y="${Y(expected) - 2}" font-size="10.5" fill="${wa}">${esc(expectedLabel)}</text><text x="${PW + 6}" y="${Y(expected) + 11}" font-size="10.5" fill="${wa}">${esc(format(expected))}</text>`;
    s += vals.map((x, j) => {
      const bh = H - pb - Y(x), w = bw + (7 - bw) * e, h = bh * (1 - e) + 7 * e, y = Y(x) - 3.5 * e;
      const lab = narrow ? String(labels[j]).slice(0, 3) : labels[j];
      return `<rect x="${X(j) - w / 2}" y="${y}" width="${w}" height="${h}" rx="${2 + 1.5 * e}" fill="${ac}"/><text x="${X(j)}" y="${Y(x) - 9}" text-anchor="middle" font-size="11" fill="${ink}">${esc(format(x))}</text><text x="${X(j)}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="${mu}">${esc(lab)}</text>`;
    }).join('');
    if (mm > 0.5) s += `<path d="${pts.map((p, j) => (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${ac}" stroke-width="2.5" stroke-linejoin="round" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - e2)}"/>`;
    svg.innerHTML = s;
  }
  function animateTo(target) {
    cancelAnimationFrame(raf);
    if (still()) { m = target; draw(m); return; }
    const from = m, t0 = performance.now();
    (function step(now) {
      const p = clamp01((now - t0) / 800);
      m = from + (target - from) * p;
      draw(m);
      if (p < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  const ro = new ResizeObserver(() => draw(m));
  ro.observe(svg);
  return {
    setForm(f) { animateTo(f === 'line' ? 1 : 0); },
    update(v) { vals = v.slice(); draw(m); },
    redraw() { draw(m); },
    svg,
  };
}

/* -------------------------------------------------------------- heat grid */
/** The flat view: a grid of value boxes, rows by columns. Every box carries
 *  data-i (row) and data-j (column), which the 3D fold reads.
 *  Returns {render(), cell(i, j), setDim(rowSet|null)}. */
export function heatGrid(el, { rows, cols, value, min, max, format = n => n.toFixed(1), rowLabelWidth = 96 }) {
  el.classList.add('pu-grid');
  let dimSet = null;
  function render() {
    el.style.gridTemplateColumns = `${rowLabelWidth}px repeat(${cols.length},minmax(0,1fr))`;
    el.style.gridTemplateRows = `20px repeat(${rows.length},minmax(0,1fr))`;
    el.innerHTML = '<span></span>' + cols.map(c => `<span class="cl">${esc(c)}</span>`).join('') +
      rows.map((r, i) => `<span class="rl" data-row="${i}" title="${esc(r)}">${esc(r)}</span>` + cols.map((_, j) => {
        const v = value(i, j), c = ramp((v - min) / (max - min));
        return `<div class="c${lum(c) < 0.5 ? ' hi' : ''}" data-row="${i}" data-i="${i}" data-j="${j}" style="background:${css(c)}">${esc(format(v))}</div>`;
      }).join('')).join('');
    setDim(dimSet);
  }
  function setDim(set) {
    dimSet = set;
    el.querySelectorAll('[data-row]').forEach(x => x.classList.toggle('dim', !!set && !set.has(+x.dataset.row)));
  }
  return { render, setDim, cell: (i, j) => el.querySelector(`[data-i="${i}"][data-j="${j}"]`), color: v => css(ramp((v - min) / (max - min))) };
}
