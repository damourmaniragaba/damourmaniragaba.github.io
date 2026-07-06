// ── DOT GRID CANVAS ──
const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');
let mouse = { x: -999, y: -999 };
let dots = [];
const SPACING = 40, RADIUS = 1.0, INFLUENCE = 120;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  dots = [];
  const cols = Math.ceil(canvas.width / SPACING) + 1;
  const rows = Math.ceil(canvas.height / SPACING) + 1;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      dots.push({ x: c * SPACING, y: r * SPACING });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const d of dots) {
    const dist = Math.hypot(d.x - mouse.x, d.y - mouse.y);
    const f = Math.max(0, 1 - dist / INFLUENCE);
    const alpha = 0.06 + f * 0.38;
    const r = RADIUS + f * 1.8;
    // Gold when influenced, muted grey otherwise
    const color = f > 0.08 ? `200,181,96` : `90,90,110`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${color},${alpha})`;
    ctx.fill();
  }
  requestAnimationFrame(draw);
}

window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener('resize', resize);
resize();
draw();

// ── TICKER ──
const items = [
  'SQL', 'Python', 'Machine Learning', 'AI Analytics', 'Tableau', 'R',
  'Statistical Modeling', 'ETL Pipelines', 'Data Visualization', 'Regression Analysis',
  'Pandas', 'NumPy', 'TensorFlow', 'Plotly', 'Panel Data',
  'Business Intelligence', 'Predictive Modeling', 'NLP', 'Excel', 'Stata',
  'PostgreSQL', 'Docker', 'Google Cloud', 'AWS', 'React', 'Node.js',
  'Newmark', 'AEA/LDI Lab', 'Cornell NMSP', 'Equity Bank Rwanda',
  'Financial Modeling', 'ESG Analysis', 'Market Analytics', 'A/B Testing'
];
const track = document.getElementById('ticker');
const doubled = [...items, ...items];
track.innerHTML = doubled.map(i => `<span class="ticker-item">${i}</span>`).join('');

// ── NAV SCROLL ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ── MOBILE MENU ──
const mobileBtn = document.getElementById('mobileBtn');
const mobileMenu = document.getElementById('mobileMenu');
mobileBtn.addEventListener('click', () => mobileMenu.classList.toggle('open'));
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ── STAT COUNTER ──
function countUp(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const isGpa  = el.dataset.gpa === 'true';
  const duration = 1800;
  const start = performance.now();

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(ease * target);

    if (isGpa) {
      el.textContent = (current / 100).toFixed(2);
    } else if (target >= 1000) {
      el.textContent = (current / 1000).toFixed(0) + 'K+';
    } else {
      el.textContent = current + suffix;
    }

    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ── SCROLL REVEAL ──
const observer = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => {
        e.target.classList.add('visible');
        // Trigger counters when hero-stats becomes visible
        if (e.target.classList.contains('hero-stats') || e.target.closest('.hero-stats')) {
          document.querySelectorAll('.stat-num[data-target]').forEach(countUp);
        }
      }, i * 80);
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Trigger reveals already in viewport on load
window.addEventListener('load', () => {
  document.querySelectorAll('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      el.classList.add('visible');
      if (el.classList.contains('hero-stats')) {
        document.querySelectorAll('.stat-num[data-target]').forEach(countUp);
      }
    }
  });
});
