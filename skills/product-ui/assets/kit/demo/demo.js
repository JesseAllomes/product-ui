// Demo wiring for the product-ui kit. Made-up data. ?grid=10x8 tries another grid size.
import { still, setMotion, flash, beat, tilt, ripple, drops, progress, segmented, clearChangeMarks } from '../motion.js';
import { filterTiles, meter, bullet, statusDots, barsLine, heatGrid } from '../charts.js';
import { createFold, webglAvailable } from '../fold3d.js';

const $ = s => document.querySelector(s);
const q = new URLSearchParams(location.search).get('grid');
let ROWS = ['Software', 'Travel', 'Facilities', 'Contractors', 'Supplies', 'Training'];
let COLS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
let V = [[7.5, 8, 7.6, 8.4, 7], [9.2, 9.6, 8.8, 9.4, 8.5], [5.5, 6, 4.5, 6.2, 5], [8, 7.8, 8.1, 7.9, 7.6], [6.8, 7.2, 9.5, 7, 6.4], [8.6, 8.9, 9.1, 8.7, 7.9]];
if (q && /^\d+x\d+$/.test(q)) {
  const [r, c] = q.split('x').map(Number);
  ROWS = Array.from({ length: Math.min(r, 24) }, (_, i) => `Cost centre ${i + 1}`);
  COLS = Array.from({ length: Math.min(c, 24) }, (_, j) => `P${j + 1}`);
  V = ROWS.map(() => COLS.map(() => Math.round((4 + Math.random() * 6) * 10) / 10));
}
const R = ROWS.length, C = COLS.length, BUDGET = C * 7.6, LAST = V.flat().reduce((a, b) => a + b, 0) - 2.4;
const CHECKS = [{ letter: 'I', name: 'Invoiced' }, { letter: 'R', name: 'Reconciled' }, { letter: 'A', name: 'Approved' }];
const STATES = ROWS.map((_, i) => [['ok', 'ok', 'ok'], ['ok', 'ok', 'pending'], ['missing', 'pending', 'missing']][i % 3]);
const k = n => `$${n.toFixed(1)}k`;
const sumRow = i => V[i].reduce((a, b) => a + b, 0);
const total = () => V.flat().reduce((a, b) => a + b, 0);
const monthly = () => COLS.map((_, j) => V.reduce((a, r) => a + r[j], 0));
const kind = i => (sumRow(i) > BUDGET * 1.05 ? 'over' : sumRow(i) < BUDGET * 0.9 ? 'under' : 'on');
let filter = 'all';
const members = key => ROWS.map((_, i) => i).filter(i => key === 'all' || kind(i) === key);
const visible = () => (filter === 'all' ? null : new Set(members(filter)));

/* tiles: the filters for the list and the grid */
const tiles = filterTiles($('#tiles'), [
  { key: 'all', title: 'All categories', role: '--ac', sub: `${R} categories` },
  { key: 'over', title: 'Over budget', role: '--wa', sub: 'More than 5% over' },
  { key: 'under', title: 'Underspent', role: '--bad', sub: 'More than 10% under' },
  { key: 'on', title: 'On track', role: '--ok', sub: 'Within budget range' },
], {
  members: key => members(key).map(i => ROWS[i]), total: () => R,
  goodWhenUp: key => key === 'on' || key === 'all',
  onFilter: key => { filter = key; applyFilter(); },
});
tilt($('#tiles'));
ripple(document, '.pu-ripple-host, .pu-tile');

/* flat grid and the offered 3D fold */
const max = Math.max(10, ...V.flat());
const grid = heatGrid($('#grid'), { rows: ROWS, cols: COLS, value: (i, j) => V[i][j], min: 4, max, format: n => n.toFixed(1), rowLabelWidth: R > 8 ? 110 : 96 });
const loadThree = () => window.THREE || new Promise((res, rej) => {
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = () => res(window.THREE);
  s.onerror = rej;
  document.head.appendChild(s);
});
const fold = createFold({
  stage: $('#stage'), grid: $('#grid'), rows: ROWS, cols: COLS,
  value: (i, j) => V[i][j], color: (i, j) => grid.color(V[i][j]),
  three: loadThree, format: k, tip: (i, j) => `${ROWS[i]} · ${COLS[j]} · ${k(V[i][j])}`, visible,
  onChange: s => { if (s === 'fallback') { vseg.press('flat'); $('#gnote').textContent = '3D could not start here. The flat view shows every value.'; } },
});
const vseg = segmented($('#vseg'), v => {
  try { localStorage.setItem('pu-demo.view', v); } catch {}
  if (v === '3d') fold.show3D(); else fold.showFlat();
});
if (!webglAvailable()) {
  const b = $('#b3d');
  b.disabled = true;
  b.title = '3D needs WebGL. The flat view shows everything.';
  $('#gnote').textContent = '3D needs WebGL on this device. The flat view shows every value.';
}

/* meter, chart, rows */
const m = meter($('#meter'), { before: LAST, format: k, delta: (d, b) => `${d >= 0 ? '+' : '-'}${k(Math.abs(d))} on last period (${k(b)}, the tick)` });
const chart = barsLine($('#chart'), { labels: COLS, values: monthly(), expected: BUDGET * R / C, expectedLabel: 'budget', format: n => n.toFixed(1) });
segmented($('#fseg'), v => chart.setForm(v));
const rowEls = [], bullets = [];
$('#rows').innerHTML = ROWS.map((r, i) => `<div class="row" data-i="${i}"><span class="nm"><span class="pu-beat"></span><span></span></span><span class="dots"></span><span class="bul"></span></div>`).join('');
$('#rows').querySelectorAll('.row').forEach((el, i) => {
  el.querySelector('.nm span:last-child').textContent = ROWS[i];
  statusDots(el.querySelector('.dots'), CHECKS, STATES[i]);
  bullets[i] = bullet(el.querySelector('.bul'), {
    expected: BUDGET, max: BUDGET * 1.25,
    text: (v, e) => { const d = v - e; return { text: `${k(v)} · ${Math.abs(d) < 0.05 ? 'on budget' : k(Math.abs(d)) + (d > 0 ? ' over' : ' under')}`, tone: kind(i) === 'on' ? '' : kind(i) }; },
  });
  rowEls[i] = el;
});
function renderRows() {
  rowEls.forEach((el, i) => {
    bullets[i].set(sumRow(i));
    const att = kind(i) === 'under' && STATES[i][0] === 'missing', dot = el.querySelector('.pu-beat');
    if (att && !dot.classList.contains('on')) beat(dot);
    if (!att) dot.classList.remove('on');
  });
}
function applyFilter() {
  const vis = visible();
  grid.setDim(vis);
  rowEls.forEach((el, i) => el.classList.toggle('pu-dim', !!vis && !vis.has(i)));
  fold.redraw();
}

/* background update: three cells change; dots drop to the rows that moved */
function stamp() { $('#synct').textContent = 'Synced ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
$('#upd').addEventListener('click', () => {
  const before = ROWS.map((_, i) => sumRow(i)), changed = [], rows = new Set();
  for (let n = 0; n < 3; n++) {
    const i = Math.floor(Math.random() * R), j = Math.floor(Math.random() * C);
    const v = Math.round(Math.max(4, Math.min(10, V[i][j] + (Math.random() - 0.45) * 3)) * 10) / 10;
    if (v !== V[i][j]) { V[i][j] = v; changed.push([i, j]); rows.add(i); }
  }
  if (!changed.length) return;
  grid.render(); tiles.render(); m.set(total()); renderRows(); chart.update(monthly()); stamp();
  fold.refresh(changed);
  rows.forEach(i => flash(rowEls[i].querySelector('.txt'), Math.abs(sumRow(i) - BUDGET) < Math.abs(before[i] - BUDGET)));
  drops($('#sync'), [...rows].map(i => rowEls[i]), { onTooMany: n => { $('#barl').textContent = `${n} rows changed`; } });
});

/* reading: the bar and a sweep, nothing else moves */
let reading = false;
$('#read').addEventListener('click', () => {
  if (reading) return;
  reading = true;
  const p = progress($('#bar'), $('#barl'), [...document.querySelectorAll('.pu-card')]), steps = ['invoices', 'reconciliations', 'approvals', 'totals'];
  let n = 0;
  (function next() {
    n++;
    p.step(n, steps.length, 'Reading ' + steps[n - 1]);
    if (n < steps.length) setTimeout(next, 450);
    else setTimeout(() => { p.done(); reading = false; stamp(); }, 500);
  })();
});

/* the app's own motion switch, and the theme following the viewer */
$('#mot').checked = still();
$('#mot').addEventListener('change', e => setMotion(!e.target.checked));
const retheme = () => { clearChangeMarks(); grid.render(); chart.redraw(); fold.theme(); };
new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);

/* boot */
grid.render(); tiles.render(true); m.set(total()); renderRows(); stamp();
let saved = null;
try { saved = localStorage.getItem('pu-demo.view'); } catch {}
if (saved === '3d' && webglAvailable()) { vseg.press('3d'); setTimeout(() => fold.show3D({ instant: true }), 300); }
