const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = getComputedStyle(document.documentElement);
const INK = css.getPropertyValue('--ink').trim(), RED = css.getPropertyValue('--red').trim();

/* Imigongo panels: nested diamonds whose bands open near the pointer and flip when tapped */
const BANDS = [INK, '#fff', RED, '#fff'], RINGS = 5;

function imigongo(canvas) {
  const ctx = canvas.getContext('2d');
  let cells = [], w = 0, h = 0, size = 0, frame = 0, pointer = null;

  function layout() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = Math.max(52, Math.min(84, w / 8));
    const start = still || cells.length ? 0 : 3;
    cells = [];
    for (let j = 0; j * size <= h + size; j++)
      for (let i = 0; i * size <= w + size; i++)
        if ((i + j) % 2 === 0) cells.push({ x: i * size, y: j * size, base: (j % 2) * 2, open: start });
    draw();
  }

  function diamond(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
    ctx.fill();
  }

  function draw() {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    for (const c of cells) {
      const p = c.base + c.open;
      let k = Math.ceil(RINGS + p) - 1;
      ctx.fillStyle = BANDS[k % 4];
      diamond(c.x, c.y, size);
      for (; k > p; k--) {
        ctx.fillStyle = BANDS[(k - 1) % 4];
        diamond(c.x, c.y, size * (k - p) / RINGS);
      }
    }
  }

  function step() {
    let moving = false;
    const reach = size * 3.2;
    for (const c of cells) {
      const near = pointer ? Math.max(0, 1 - Math.hypot(c.x - pointer.x, c.y - pointer.y) / reach) : 0;
      const gap = near * 2 - c.open;
      if (Math.abs(gap) > .004) { c.open += gap * .09; moving = true; } else c.open = near * 2;
    }
    draw();
    frame = moving ? requestAnimationFrame(step) : 0;
  }
  const wake = () => { if (!still && !frame) frame = requestAnimationFrame(step); };
  const at = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  canvas.addEventListener('pointermove', e => { pointer = at(e); wake(); });
  canvas.addEventListener('pointerleave', () => { pointer = null; wake(); });
  canvas.addEventListener('click', e => {
    const t = at(e);
    for (const c of cells) if (Math.hypot(c.x - t.x, c.y - t.y) < size * 1.6) c.base = (c.base + 2) % 4;
    draw(); wake();
  });
  new ResizeObserver(() => {
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) { layout(); wake(); }
  }).observe(canvas);
}
document.querySelectorAll('.pattern').forEach(imigongo);

/* One pressed button per group */
function group(selector, onPick) {
  const buttons = document.querySelectorAll(selector + ' button');
  buttons.forEach(b => b.addEventListener('click', () => {
    buttons.forEach(o => o.setAttribute('aria-pressed', o === b));
    onPick(b.dataset);
  }));
}

/* Longshot result: the axis runs from -0.75 to +3.00 dollars, with zero at 20% */
const num = document.getElementById('num'), bar = document.getElementById('bar'), say = document.getElementById('say');
let shown = 2.5, run = 0;
const money = v => (v < 0 ? '-' : '+') + '$' + Math.abs(v).toFixed(2);

group('.picks', d => {
  const to = +d.v, from = shown, began = performance.now(), id = ++run;
  const width = Math.abs(to) / 3.75 * 100;
  bar.style.width = width + '%';
  bar.style.left = (to < 0 ? 20 - width : 20) + '%';
  say.textContent = d.t;
  if (still) { shown = to; num.textContent = money(to); return; }
  requestAnimationFrame(function tick(now) {
    if (id !== run) return;
    const t = Math.min(1, Math.max(0, (now - began) / 500));
    shown = from + (to - from) * (1 - (1 - t) ** 3);
    num.textContent = money(t === 1 ? to : shown);
    if (t < 1) requestAnimationFrame(tick);
  });
});

group('.filter', d => {
  for (const li of document.querySelectorAll('#list li')) li.hidden = d.f !== 'all' && li.dataset.c !== d.f;
});
