const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ══════════ LIVE OLS SCATTER : the hero is a regression you can disturb ══════════ */
const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');
const hero = document.getElementById('hero');
const rSlopeEl = document.getElementById('rSlope');
const rIntEl = document.getElementById('rInt');
const rR2El = document.getElementById('rR2');

let mouse = { x: -9999, y: -9999 };
let points = [];
let W = 0, H = 0, dpr = 1;
const N_POINTS = 90;
const REPEL_RADIUS = 150;
const REPEL_FORCE = 42;

function seedPoints() {
  points = [];
  // true model: upward trend across the hero, y flipped for screen space
  for (let i = 0; i < N_POINTS; i++) {
    const t = (i + Math.random() * 0.9) / N_POINTS;
    const x = t * W;
    const noise = (Math.random() + Math.random() + Math.random() - 1.5) * H * 0.16;
    const y = H * 0.82 - t * H * 0.55 + noise;
    points.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
  }
}

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = hero.offsetWidth;
  H = hero.offsetHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  seedPoints();
  if (reducedMotion) renderFrame(0);
}

function ols() {
  // normalized so slope reads like a stats output, y up-positive
  const n = points.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
  for (const p of points) {
    const x = p.x / W, y = 1 - p.y / H;
    sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y;
  }
  const denom = n * sxx - sx * sx;
  const b = denom !== 0 ? (n * sxy - sx * sy) / denom : 0;
  const a = (sy - b * sx) / n;
  const ssTot = syy - sy * sy / n;
  const ssRes = ssTot - b * (sxy - sx * sy / n);
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;
  return { a, b, r2 };
}

let time = 0;
function renderFrame(dt) {
  ctx.clearRect(0, 0, W, H);
  time += dt;

  for (const p of points) {
    // gentle ambient drift so the fit breathes even without a mouse
    const drift = reducedMotion ? 0 : Math.sin(time * 0.0006 + p.hx * 0.01) * 0.35;

    const dx = p.x - mouse.x, dy = p.y - mouse.y;
    const dist = Math.hypot(dx, dy);
    if (dist < REPEL_RADIUS && dist > 0.01) {
      const f = (1 - dist / REPEL_RADIUS) * REPEL_FORCE;
      p.vx += (dx / dist) * f * 0.06;
      p.vy += (dy / dist) * f * 0.06;
    }
    // spring home + damping
    p.vx += (p.hx - p.x) * 0.02;
    p.vy += (p.hy + drift * 14 - p.y) * 0.02;
    p.vx *= 0.88; p.vy *= 0.88;
    p.x += p.vx; p.y += p.vy;
  }

  const { a, b, r2 } = ols();

  // fit line in screen coords
  const y0 = (1 - a) * H;
  const y1 = (1 - (a + b)) * H;

  // confidence band
  const band = H * 0.055 * (1.35 - r2);
  ctx.beginPath();
  ctx.moveTo(0, y0 - band); ctx.lineTo(W, y1 - band);
  ctx.lineTo(W, y1 + band); ctx.lineTo(0, y0 + band);
  ctx.closePath();
  ctx.fillStyle = 'rgba(39,67,235,0.05)';
  ctx.fill();

  // the line itself
  ctx.beginPath();
  ctx.moveTo(0, y0); ctx.lineTo(W, y1);
  ctx.strokeStyle = 'rgba(39,67,235,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // points
  for (const p of points) {
    const disturbance = Math.hypot(p.x - p.hx, p.y - p.hy);
    const hot = Math.min(1, disturbance / 30);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2 + hot * 1.6, 0, Math.PI * 2);
    ctx.fillStyle = hot > 0.12
      ? `rgba(39,67,235,${0.2 + hot * 0.4})`
      : 'rgba(27,24,16,0.14)';
    ctx.fill();
  }

  // live readout
  if (rSlopeEl) {
    rSlopeEl.textContent = b.toFixed(2);
    rIntEl.textContent = a.toFixed(2);
    rR2El.textContent = r2.toFixed(2);
  }
}

let lastT = 0, heroVisible = true;
function loop(t) {
  const dt = lastT ? t - lastT : 16;
  lastT = t;
  if (heroVisible) renderFrame(dt);
  requestAnimationFrame(loop);
}

new IntersectionObserver(entries => {
  heroVisible = entries[0].isIntersecting;
}, { threshold: 0 }).observe(hero);

window.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});
window.addEventListener('touchmove', e => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.touches[0].clientX - rect.left;
  mouse.y = e.touches[0].clientY - rect.top;
}, { passive: true });
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
if (!reducedMotion) requestAnimationFrame(loop);

/* ══════════ TICKER ══════════ */
const tickerItems = [
  'SQL', 'Python', 'Machine Learning', 'AI Analytics', 'Tableau', 'R',
  'Statistical Modeling', 'ETL Pipelines', 'Data Visualization', 'Regression Analysis',
  'Pandas', 'NumPy', 'Panel Data', 'Business Intelligence', 'Predictive Modeling',
  'NLP', 'Excel', 'Stata', 'PostgreSQL', 'Docker', 'Google Cloud', 'AWS',
  'React', 'Node.js', 'World Bank', 'Newmark', 'AEA/LDI Lab', 'Cornell NMSP', 'Equity Bank Rwanda',
  'Financial Modeling', 'ESG Analysis', 'Market Analytics', 'A/B Testing'
];
const track = document.getElementById('ticker');
track.innerHTML = [...tickerItems, ...tickerItems].map(i => `<span class="ticker-item">${i}</span>`).join('');

/* ══════════ NAV: progress bar, scrolled state, active section ══════════ */
const navbar = document.getElementById('navbar');
const progressBar = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  const doc = document.documentElement;
  const pct = doc.scrollHeight > doc.clientHeight
    ? (window.scrollY / (doc.scrollHeight - doc.clientHeight)) * 100 : 0;
  progressBar.style.width = pct + '%';
}, { passive: true });

const navAnchors = document.querySelectorAll('.nav-links a[data-section]');
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a =>
        a.classList.toggle('active', a.dataset.section === entry.target.id));
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
['about', 'experience', 'projects', 'leadership', 'console', 'contact']
  .forEach(id => { const el = document.getElementById(id); if (el) sectionObserver.observe(el); });

/* ══════════ MOBILE MENU ══════════ */
const mobileBtn = document.getElementById('mobileBtn');
const mobileMenu = document.getElementById('mobileMenu');
mobileBtn.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  mobileBtn.classList.toggle('open', open);
  mobileBtn.setAttribute('aria-expanded', open);
});
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    mobileBtn.classList.remove('open');
    mobileBtn.setAttribute('aria-expanded', 'false');
  });
});

/* ══════════ KPI COUNTERS ══════════ */
function countUp(el) {
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || '';
  if (reducedMotion) { el.textContent = target + suffix; return; }
  const duration = 1600;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
let countersFired = false;
const kpiObserver = new IntersectionObserver(entries => {
  if (entries.some(e => e.isIntersecting) && !countersFired) {
    countersFired = true;
    document.querySelectorAll('.stat-num[data-target]').forEach(countUp);
  }
}, { threshold: 0.3 });
kpiObserver.observe(document.getElementById('kpis'));

/* ══════════ SKILL BARS ══════════ */
const skillBars = document.getElementById('skillBars');
new IntersectionObserver((entries, obs) => {
  if (entries.some(e => e.isIntersecting)) {
    skillBars.querySelectorAll('.skill-row').forEach((row, i) => {
      const fill = row.querySelector('.skill-fill');
      setTimeout(() => { fill.style.width = row.dataset.w + '%'; }, reducedMotion ? 0 : i * 90);
    });
    obs.disconnect();
  }
}, { threshold: 0.3 }).observe(skillBars);

/* ══════════ PROJECT FILTERS ══════════ */
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    projectCards.forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('filtered-out', !show);
      if (show) card.classList.add('visible');
    });
  });
});

/* ══════════ SCROLL REVEAL ══════════ */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), reducedMotion ? 0 : i * 70);
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
window.addEventListener('load', () => {
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('visible');
  });
});

/* ══════════ SQL CONSOLE : query the portfolio ══════════ */
const termBody = document.getElementById('terminalBody');
const termForm = document.getElementById('terminalForm');
const termInput = document.getElementById('terminalInput');

function asciiTable(headers, rows) {
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...rows.map(r => String(r[i]).length)));
  const line = (l, m, r) => l + widths.map(w => '─'.repeat(w + 2)).join(m) + r;
  const row = cells => '│ ' + cells.map((c, i) => String(c).padEnd(widths[i])).join(' │ ') + ' │';
  return [
    line('┌', '┬', '┐'),
    row(headers),
    line('├', '┼', '┤'),
    ...rows.map(row),
    line('└', '┴', '┘')
  ].join('\n');
}

const DB = {
  experience: {
    headers: ['role', 'company', 'period', 'headline'],
    rows: [
      ['Summer Analyst', 'World Bank', '2027', 'incoming, Washington DC'],
      ['Data Analyst', 'Newmark', '2026', '100K+ records, -30% processing time'],
      ['Data Editor RA', 'AEA / Cornell LDI', '2025-', '10+ studies reproduced (Stata, R)'],
      ['Software Developer', 'Equity Bank Rwanda', '2025', '20K+ agent locations, 6 countries'],
      ['Data Analyst', 'Cornell NMSP', '2024-25', '50+ yield datasets, geospatial ML']
    ]
  },
  projects: {
    headers: ['name', 'category', 'stack'],
    rows: [
      ['Macro Finance Analytics', 'data', 'Python, SQL, SQLite, Tableau'],
      ['Prediction Markets Analysis', 'data', 'Python, Pandas, statsmodels'],
      ['B2B Marketing Analytics', 'data', 'Python, Pandas, Excel, Tableau'],
      ['HCM Appointment System', 'eng', 'React, Node.js, PostgreSQL, USSD'],
      ['Quonvoy 🏆', 'eng', 'C#, React Native, Unity 3D, AR/GPS'],
      ['BTCs', 'eng', 'React, Next.js, GraphQL, AWS'],
      ['Mobius EM Fund site', 'eng', 'HTML, CSS, GitHub Pages']
    ]
  },
  skills: {
    headers: ['skill', 'hours'],
    rows: [
      ['SQL', '████████████ high'],
      ['Python / Pandas', '███████████▌ high'],
      ['Tableau / Data Viz', '██████████ solid'],
      ['R / Stata', '█████████▌ solid'],
      ['Statistical Modeling', '█████████ solid'],
      ['React / Node.js', '████████ growing']
    ]
  },
  awards: {
    headers: ['award', 'year'],
    rows: [
      ['Davis Project for Peace Grant ($10K, sole Cornell awardee)', '2025'],
      ['Goldman Sachs Engineering Summit', '2025'],
      ['EY Case Competition 1st Runner-Up', '2025'],
      ['Laidlaw Research Fellow', '2024'],
      ['LeFrak-Friedberg Scholar', '2024'],
      ['Prophead of the Year 🏆', '2022']
    ]
  },
  contact: {
    headers: ['channel', 'value'],
    rows: [
      ['email', 'jm2876@cornell.edu'],
      ['linkedin', 'linkedin.com/in/jeandamourmaniragaba'],
      ['github', 'github.com/damourmaniragaba'],
      ['status', 'OPEN_TO_OFFERS ✅']
    ]
  }
};

function termPrint(text, cls = 't-result') {
  const div = document.createElement('div');
  div.className = 't-line ' + cls;
  div.textContent = text;
  termBody.appendChild(div);
  termBody.scrollTop = termBody.scrollHeight;
}

function runQuery(raw) {
  const q = raw.trim();
  if (!q) return;
  termPrint(q, 't-query');
  const lq = q.toLowerCase();

  const respond = (table, note) => {
    const t = DB[table];
    termPrint(asciiTable(t.headers, t.rows), 't-table');
    termPrint(`${t.rows.length} rows returned (0.00${Math.floor(Math.random() * 8) + 1}s)`, 't-muted');
    if (note) termPrint(note, 't-accent');
  };

  if (/\bdrop\b|\bdelete\b|\btruncate\b/.test(lq)) {
    termPrint("ERROR: permission denied. Nice try, this portfolio is ACID compliant. 🔒", 't-error');
  } else if (/show\s+tables|\.tables/.test(lq)) {
    termPrint('experience  projects  skills  awards  contact', 't-result');
  } else if (/help|\.help/.test(lq)) {
    termPrint("Try: SELECT * FROM <experience|projects|skills|awards|contact>;", 't-result');
  } else if (lq.includes('experience') || lq.includes('work') || lq.includes('job')) {
    respond('experience');
  } else if (lq.includes('project')) {
    if (lq.includes("'data'") || lq.includes('"data"')) {
      const t = DB.projects;
      const rows = t.rows.filter(r => r[1] === 'data');
      termPrint(asciiTable(t.headers, rows), 't-table');
      termPrint(`${rows.length} rows returned. Full pipelines, not toy notebooks.`, 't-muted');
    } else respond('projects');
  } else if (lq.includes('skill')) {
    respond('skills');
  } else if (lq.includes('award') || lq.includes('leadership')) {
    respond('awards');
  } else if (lq.includes('contact') || lq.includes('hiring') || lq.includes('hire') || lq.includes('email') || lq.includes('jean')) {
    respond('contact', '-- hiring = TRUE evaluated instantly. Your move. 😉');
  } else if (lq.startsWith('select')) {
    termPrint("ERR: table not found. hint: experience, projects, skills, awards, contact", 't-error');
  } else {
    termPrint(`ERR: near "${q.split(/\s+/)[0]}": syntax error. hint: try SELECT * FROM experience;`, 't-error');
  }
}

termForm.addEventListener('submit', e => {
  e.preventDefault();
  runQuery(termInput.value);
  termInput.value = '';
});

// chips type the query character-by-character, then run it
let typingTimer = null;
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const q = chip.dataset.q;
    clearInterval(typingTimer);
    termInput.value = '';
    termInput.focus({ preventScroll: true });
    if (reducedMotion) { runQuery(q); return; }
    let i = 0;
    typingTimer = setInterval(() => {
      termInput.value = q.slice(0, ++i);
      if (i >= q.length) {
        clearInterval(typingTimer);
        setTimeout(() => { runQuery(q); termInput.value = ''; }, 220);
      }
    }, 24);
  });
});
