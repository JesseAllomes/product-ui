// product-ui kit: motion with a job. Every helper respects the gates in
// references/motion.md: reduced motion shows the end state (a still outline
// for a change), nothing here touches what the user is typing, sorting or
// filtering, and nothing blocks input.

const root = document.documentElement;
const mq = matchMedia('(prefers-reduced-motion: reduce)');

/** True when motion is off: the OS setting or the app's own switch. */
export const still = () => mq.matches || root.dataset.motion === 'off';

const listeners = new Set();
/** Turn the app's own motion switch on or off. */
export function setMotion(on) {
  if (on) delete root.dataset.motion; else root.dataset.motion = 'off';
  listeners.forEach(f => f(still()));
}
/** Run cb(isStill) whenever motion is switched by the app or the OS. */
export function onMotionChange(cb) {
  listeners.add(cb);
  mq.addEventListener('change', () => cb(still()));
  return () => listeners.delete(cb);
}

export const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Springs, mass 1: [stiffness, damping]. See motion.md. */
export const SPRINGS = {
  lift: [210, 17], land: [340, 8], separate: [120, 9], grow: [150, 10],
  return: [260, 24], label: [90, 13], pop: [260, 14],
};
/** Step a spring state {x, v} toward target, fixed 1/240 s steps, dt capped at .1 s. */
export function spring(s, target, dt, [k, c]) {
  let left = Math.min(0.1, Math.max(0, dt));
  const h = 1 / 240;
  while (left > 1e-7) {
    const st = left < h ? left : h;
    s.v += (-k * (s.x - target) - c * s.v) * st;
    s.x += s.v * st;
    left -= st;
  }
}

/** A number changed: count from old to new (ease-out cubic, ~750 ms). */
export function countTo(el, from, to, { ms = 750, format = n => n.toFixed(0) } = {}) {
  if (still()) { el.textContent = format(to); return; }
  const t0 = performance.now();
  (function f(now) {
    const p = clamp01((now - t0) / ms);
    el.textContent = format(from + (to - from) * easeOut(p));
    if (p < 1) requestAnimationFrame(f);
  })(t0);
}

/** Small scale pop on a number that changed (1.35 to 1 over 600 ms). */
export function pop(el, scale = 1.35) {
  if (still() || !el.animate) return;
  el.animate([{ transform: `scale(${scale})` }, { transform: 'scale(1)' }],
    { duration: 600, easing: 'cubic-bezier(.2,1.35,.35,1)' });
}

// A change class replaces the arrival animation (they share `animation`), so the
// arrival must not replay when the change class is removed.
function restartClass(el, cls, all) {
  el.classList.remove('pu-arrive', ...all);
  void el.offsetWidth;
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}
function stillOutline(el, cls) {
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 1200);
}

/** Better or worse: ring plus soft glow in the ok or bad role. The caller decides
 *  which direction is good for this metric. */
export function flash(el, good) {
  if (!el) return;
  const all = ['pu-better', 'pu-worse', 'pu-still-better', 'pu-still-worse'];
  if (still()) { el.classList.remove(...all); stillOutline(el, good ? 'pu-still-better' : 'pu-still-worse'); return; }
  restartClass(el, good ? 'pu-better' : 'pu-worse', all);
}

/** New items: highlight then settle, 70 ms stagger, at most 25. */
export function markNew(els) {
  [...els].slice(0, 25).forEach((el, i) => {
    if (still()) { stillOutline(el, 'pu-still-new'); return; }
    setTimeout(() => restartClass(el, 'pu-new', ['pu-new']), i * 70);
  });
}

/** Removed item: a ghost fades where it was, then onDone removes it. */
export function ghostOut(el, onDone) {
  if (still()) { onDone && onDone(); return; }
  el.classList.add('pu-gone');
  el.addEventListener('animationend', () => onDone && onDone(), { once: true });
}

/** Problem: short decaying shake. */
export function shake(el) {
  if (still()) { stillOutline(el, 'pu-still-worse'); return; }
  restartClass(el, 'pu-shake', ['pu-shake']);
}

/** Needs attention: a few lub-dub beats, then rest. el is a .pu-beat dot. */
export function beat(el) {
  el.classList.remove('on');
  if (still()) return;
  void el.offsetWidth;
  el.classList.add('on');
}

/** Tilt toward the pointer with a sheen, for every element matching selector
 *  inside container. Max 4 degrees each way; eases back on leave. */
export function tilt(container, selector = '.pu-tile', max = 4) {
  container.addEventListener('pointermove', e => {
    const t = e.target.closest(selector);
    if (!t || still()) return;
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    t.style.setProperty('--ry', ((x - 0.5) * 2 * max).toFixed(2) + 'deg');
    t.style.setProperty('--rx', ((0.5 - y) * 2 * max).toFixed(2) + 'deg');
    t.style.setProperty('--mx', x * 100 + '%');
    t.style.setProperty('--my', y * 100 + '%');
  });
  container.addEventListener('pointerout', e => {
    const t = e.target.closest(selector);
    if (t && !t.contains(e.relatedTarget)) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); }
  });
}

/** Press ripple on every element matching selector (needs position:relative; overflow:hidden). */
export function ripple(scope = document, selector = '.pu-ripple-host') {
  scope.addEventListener('pointerdown', e => {
    const b = e.target.closest(selector);
    if (!b || still()) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'pu-ripple';
    s.style.left = e.clientX - r.left + 'px';
    s.style.top = e.clientY - r.top + 'px';
    b.appendChild(s);
    setTimeout(() => s.remove(), 700);
  });
}

/** Background update: up to 8 dots drop from `from` (the sync indicator) to each
 *  target element, then a splash ring and a new-item highlight. Past 8, a "+N more"
 *  pill. Past 25 targets, nothing flies: call onTooMany (show one toast). */
export function drops(from, targets, { onTooMany } = {}) {
  const list = [...targets].filter(Boolean);
  if (list.length > 25) { onTooMany && onTooMany(list.length); return; }
  if (still() || !document.body.animate) { list.forEach(el => stillOutline(el, 'pu-still-new')); return; }
  const s = from.getBoundingClientRect(), sx = s.left + 14, sy = s.top + s.height / 2;
  list.slice(0, 8).forEach((el, n) => {
    const r = el.getBoundingClientRect(), tx = r.left + Math.min(60, r.width / 2), ty = r.top + r.height / 2;
    const dur = Math.min(760, Math.max(440, 360 + Math.hypot(tx - sx, ty - sy) * 0.35)), delay = n * 55;
    const o = document.createElement('span');
    o.className = 'pu-drop';
    o.innerHTML = '<i></i>';
    document.body.appendChild(o);
    o.animate([{ transform: `translateX(${sx}px)` }, { transform: `translateX(${tx}px)` }],
      { duration: dur, delay, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'both' });
    o.firstChild.animate([
      { transform: `translateY(${sy}px)` },
      { transform: `translateY(${sy - 10}px)`, offset: 0.16, easing: 'cubic-bezier(.55,0,1,.45)' },
      { transform: `translateY(${ty}px) scale(1.6,.55)` },
    ], { duration: dur, delay, fill: 'both' }).onfinish = () => {
      o.remove();
      const sp = document.createElement('span');
      sp.className = 'pu-splash';
      sp.style.left = tx + 'px';
      sp.style.top = ty + 'px';
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 400);
      restartClass(el, 'pu-new', ['pu-new']);
    };
  });
  if (list.length > 8) {
    const m = document.createElement('span');
    m.className = 'pu-more';
    m.textContent = `+${list.length - 8} more`;
    m.style.left = sx + 'px';
    m.style.top = sy + 16 + 'px';
    document.body.appendChild(m);
    setTimeout(() => m.remove(), 1600);
  }
}

/** Every load gets a bar. bar is a .pu-bar with a <b>; label is optional.
 *  Returns {step(n, total, text), indeterminate(text), done()}. While it runs,
 *  areas get .pu-reading so their .pu-sweep shows that work is under way. */
export function progress(bar, label, areas = []) {
  const b = bar.querySelector('b');
  const on = () => { bar.classList.add('on'); areas.forEach(a => a.classList.add('pu-reading')); };
  return {
    step(n, total, text) { on(); bar.classList.remove('ind'); b.style.width = (n / total) * 100 + '%'; if (label) label.textContent = text ? `${text} · ${n} of ${total}` : ''; },
    indeterminate(text) { on(); bar.classList.add('ind'); b.style.width = ''; if (label) label.textContent = text || ''; },
    done() {
      bar.classList.remove('on', 'ind');
      areas.forEach(a => a.classList.remove('pu-reading'));
      if (label) label.textContent = '';
      setTimeout(() => { b.style.width = '0'; }, 220);
    },
  };
}

/** Pressed-state segmented toggle: moves the thumb under the pressed button.
 *  onChange(value) gets the pressed button's data-value. */
export function segmented(seg, onChange) {
  const th = seg.querySelector('.th');
  const sync = () => {
    const on = seg.querySelector('button[aria-pressed=true]') || seg.querySelector('button');
    if (th && on) { th.style.width = on.offsetWidth + 'px'; th.style.transform = `translateX(${on.offsetLeft}px)`; }
  };
  const press = v => {
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === String(v))));
    sync();
  };
  seg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    press(b.dataset.value);
    onChange && onChange(b.dataset.value);
  });
  new ResizeObserver(sync).observe(seg);
  sync();
  return { press, sync };
}

/** Theme changes mid-animation can leave stale colours in keyframes: clear the
 *  change classes. Call from your theme observer. */
export function clearChangeMarks(scope = document) {
  scope.querySelectorAll('.pu-new,.pu-better,.pu-worse').forEach(e => e.classList.remove('pu-new', 'pu-better', 'pu-worse', 'pu-arrive'));
}
