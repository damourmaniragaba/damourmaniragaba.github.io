const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The portrait: a two-layer network trained in the page.
   Input is a dot's position, output is ink from -1 (white) through 0 (bare paper) to 1 (black). */
const TARGET = 'data:image/png;base64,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';
const FREQS = 40, BATCH = 256, STEPS = 2000, COLS = 104, ROWS = 98, SLICE_MS = 9;

function network(H) {
  const I = FREQS * 2, sizes = [I * H, H, H * H, H, H, 1];
  const P = sizes.map(n => new Float32Array(n)), G = sizes.map(n => new Float32Array(n));
  const M = sizes.map(n => new Float32Array(n)), V = sizes.map(n => new Float32Array(n));
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  [[0, FREQS], [2, H], [4, H]].forEach(([k, fan]) => { for (let i = 0; i < P[k].length; i++) P[k][i] = gauss() * Math.sqrt(1.6 / fan); });
  const h1 = new Float32Array(H), h2 = new Float32Array(H), d1 = new Float32Array(H);
  let t = 0;

  function forward(X, at) {
    const [A, a, B, b, C, c] = P;
    for (let j = 0; j < H; j++) {
      let s = a[j]; const o = j * I;
      for (let i = 0; i < I; i++) s += A[o + i] * X[at + i];
      h1[j] = s > 0 ? s : s * .01;
    }
    let y = c[0];
    for (let k = 0; k < H; k++) {
      let s = b[k]; const o = k * H;
      for (let j = 0; j < H; j++) s += B[o + j] * h1[j];
      h2[k] = s > 0 ? s : s * .01;
      y += C[k] * h2[k];
    }
    return y;
  }

  /* `face` lists the points that get half of the practice */
  function train(X, Y, face) {
    const [gA, ga, gB, gb, gC, gc] = G, B = P[2], C = P[4], n = Y.length;
    G.forEach(g => g.fill(0));
    for (let q = 0; q < BATCH; q++) {
      const p = q & 1 ? face[Math.random() * face.length | 0] : Math.random() * n | 0, at = p * I, e = (forward(X, at) - Y[p]) / BATCH;
      gc[0] += e; d1.fill(0);
      for (let k = 0; k < H; k++) {
        gC[k] += e * h2[k];
        const d = e * C[k] * (h2[k] > 0 ? 1 : .01), o = k * H;
        gb[k] += d;
        for (let j = 0; j < H; j++) { gB[o + j] += d * h1[j]; d1[j] += d * B[o + j]; }
      }
      for (let j = 0; j < H; j++) {
        const d = d1[j] * (h1[j] > 0 ? 1 : .01), o = j * I;
        ga[j] += d;
        for (let i = 0; i < I; i++) gA[o + i] += d * X[at + i];
      }
    }
    t++;
    const rate = .008 * Math.pow(.08, t / STEPS) * Math.sqrt(1 - .999 ** t) / (1 - .9 ** t);
    for (let k = 0; k < 6; k++) {
      const p = P[k], g = G[k], m = M[k], v = V[k];
      for (let i = 0; i < p.length; i++) {
        m[i] = .9 * m[i] + .1 * g[i]; v[i] = .999 * v[i] + .001 * g[i] * g[i];
        p[i] -= rate * m[i] / (Math.sqrt(v[i]) + 1e-8);
      }
    }
  }
  return { forward, train, get step() { return t; } };
}

function portrait(px, pw, ph) {
  const canvas = document.getElementById('dots'), ctx = canvas.getContext('2d'), art = document.getElementById('art');
  const stat = document.getElementById('stat'), photo = document.getElementById('photo');
  const waves = Array.from({ length: FREQS }, () => {
    const g = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()) * 28;
    return [g(), g()];
  });
  const encode = (X, at, x, y) => waves.forEach(([a, b], i) => { const s = a * x + b * y; X[at + i * 2] = Math.sin(s); X[at + i * 2 + 1] = Math.cos(s); });

  const X = new Float32Array(pw * ph * FREQS * 2), Y = new Float32Array(pw * ph);
  for (let i = 0; i < pw * ph; i++) {
    Y[i] = px[i * 4] / 127.5 - 1;
    encode(X, i * FREQS * 2, (i % pw + .5) / pw, ((i / pw | 0) + .5) / ph);
  }
  const face = [];
  for (let i = 0; i < pw * ph; i++) {
    const x = (i % pw) / pw, y = (i / pw | 0) / ph;
    if (x > .3 && x < .63 && y > .12 && y < .5) face.push(i);
  }
  const N = COLS * ROWS, Q = new Float32Array(N * FREQS * 2), want = new Float32Array(N);
  const goal = new Float32Array(N), next = new Float32Array(N), ink = new Float32Array(N);
  const gx = new Float32Array(N), gy = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = i / COLS | 0;
    gx[i] = (i % COLS + (r % 2 ? .75 : .25)) / COLS; gy[i] = (r + .5) / ROWS;
    encode(Q, i * FREQS * 2, gx[i], gy[i]);
    want[i] = Y[Math.min(ph - 1, gy[i] * ph | 0) * pw + Math.min(pw - 1, gx[i] * pw | 0)];
  }

  let net, neurons = 48, w = 0, h = 0, cursor = 0, sum = 0, burst = 0, done = false, frame = 0, seen = true, pointer = null;

  function reset() {
    net = network(neurons); cursor = 0; sum = 0; burst = 0; done = false;
    showPhoto(false); wake();
  }
  function showPhoto(on) {
    art.classList.toggle('photo', on);
    photo.setAttribute('aria-pressed', on);
    photo.textContent = on ? 'Show the drawing' : 'Show the photo';
  }

  /* Alternate short bursts of training with one full redraw, spread over frames so scrolling stays smooth */
  function think() {
    const until = performance.now() + SLICE_MS;
    while (!done && performance.now() < until) {
      if (burst < (net.step < 150 ? 10 : 40) && net.step < STEPS) { net.train(X, Y, face); burst++; continue; }
      const end = Math.min(N, cursor + 200);
      for (; cursor < end; cursor++) {
        const v = Math.max(-1, Math.min(1, net.forward(Q, cursor * FREQS * 2)));
        next[cursor] = v; sum += Math.abs(v - want[cursor]) / 2;
      }
      if (cursor === N) {
        goal.set(next);
        const off = (sum / N * 100).toFixed(1);
        done = net.step >= STEPS;
        stat.textContent = done ? `Finished after ${STEPS} rounds, ${off}% off.` : `Round ${net.step}, ${off}% off.`;
        cursor = 0; sum = 0; burst = 0;
      }
    }
  }

  function draw() {
    let moving = false;
    const s = w / COLS, reach = s * 13;
    ctx.clearRect(0, 0, w, h);
    for (const sign of [1, -1]) {
      ctx.fillStyle = sign > 0 ? '#15130f' : '#fff';
      for (let r = 0; r < ROWS; r++) {
        ctx.beginPath();
        for (let i = r * COLS; i < (r + 1) * COLS; i++) {
          if (sign > 0) {
            const gap = goal[i] - ink[i];
            if (Math.abs(gap) > .004) { ink[i] += gap * .16; moving = true; }
          }
          const v = ink[i] * sign;
          if (v < .1) continue;
          let x = gx[i] * w, y = gy[i] * h;
          if (pointer) {
            const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy);
            if (d < reach && d > 0) { const f = (1 - d / reach) ** 2 * reach * .5 / d; x += dx * f; y += dy * f; }
          }
          const q = s * .68 * Math.sqrt(v);
          ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, 6.2832);
        }
        ctx.fill();
      }
    }
    return moving;
  }

  function loop() {
    think();
    const moving = draw();
    frame = seen && (!done || moving) ? requestAnimationFrame(loop) : 0;
  }
  function wake() { if (!frame && seen) frame = requestAnimationFrame(loop); }

  new ResizeObserver(() => {
    if (canvas.clientWidth === w && canvas.clientHeight === h) return;
    w = canvas.clientWidth; h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(); wake();
  }).observe(canvas);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(art);
  canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; wake(); });
  canvas.addEventListener('pointerleave', () => { pointer = null; wake(); });

  document.getElementById('again').addEventListener('click', reset);
  photo.addEventListener('click', () => showPhoto(!art.classList.contains('photo')));
  group('.sizes', d => { neurons = +d.n; reset(); });

  if (still) { net = network(neurons); done = true; showPhoto(true); stat.textContent = 'Press Start again to watch.'; }
  else reset();
}

const source = new Image();
source.onload = () => {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  c.width = source.width; c.height = source.height; g.drawImage(source, 0, 0);
  portrait(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
};
source.src = TARGET;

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
