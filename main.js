/* =========================================================
   CONFIG — edite aqui as ferramentas (links, textos, logos)
   ========================================================= */
const TOOLS = [
  {
    name: 'CorteCut',
    url: 'https://rafaelrriva.github.io/CorteCut/',
    repo: 'https://github.com/rafaelrriva/CorteCut',
    logo: 'assets/cortecut.png',
    shot: 'assets/preview-cortecut.jpg',
    desc: 'Corta vídeos longos por lista de cortes e edita reels com legendas.',
    tags: ['vídeo', 'reels', 'captions'],
  },
  {
    name: 'Gerador de Notícia',
    url: 'https://rafaelrriva.github.io/GeradorNoticia/',
    repo: 'https://github.com/rafaelrriva/GeradorNoticia',
    logo: 'assets/gerador-noticia.png',
    shot: 'assets/preview-gerador-noticia.jpg',
    desc: 'Gera artes de notícia para redes sociais a partir do texto.',
    tags: ['social', 'arte', 'export'],
  },
  {
    name: 'Gerador de Rodapé',
    url: 'https://rafaelrriva.github.io/GeradorRodapeTribe/',
    repo: 'https://github.com/rafaelrriva/GeradorRodapeTribe',
    logo: 'assets/gerador-rodape.png',
    shot: 'assets/preview-gerador-rodape.jpg',
    desc: 'Monta rodapés de logos de evento e patrocinadores em PNG/PSD.',
    tags: ['logos', 'layout', 'png'],
  },
  {
    name: 'Gerador de Lettering',
    url: 'https://rafaelrriva.github.io/GeradorLettering/',
    repo: 'https://github.com/rafaelrriva/GeradorLettering',
    logo: 'assets/gerador-lettering.png',
    shot: 'assets/preview-gerador-lettering.jpg',
    desc: 'Cria letterings animados de nome e CRM para vídeos.',
    tags: ['tipografia', 'overlay', 'svg'],
  },
];

/* ---------- render cards ---------- */
const grid = document.getElementById('tools');
grid.innerHTML = TOOLS.map((t, i) => `
  <a class="card" href="${t.url}" target="_blank" rel="noopener" aria-label="${t.name}">
    <div class="card-head mono"><span class="idx">0${i + 1}</span><span>${t.url.replace(/^https?:\/\//, '')}</span><span class="cta">abrir →</span></div>
    <div class="logo"><img src="${t.logo}" alt="${t.name}"></div>
    <p>${t.desc}</p>
    <div class="shot"><img src="${t.shot}" alt="Preview de ${t.name}" loading="lazy"></div>
    <div class="tags mono">${t.tags.map(x => `<span>${x}</span>`).join('')}</div>
  </a>`).join('');

document.getElementById('build-date').textContent = new Date().toISOString().slice(0, 10);
setInterval(() => { document.getElementById('lat').textContent = (8 + Math.random() * 20 | 0) + 'ms'; }, 1400);

/* =========================================================
   BACKGROUND — formas 3D posterizadas em código + partículas
   ========================================================= */
const cv = document.getElementById('bg');
const ctx = cv.getContext('2d', { alpha: false });
let W, H, DPR, cols, rows;
const CELL = 14;                       // tamanho da célula de caractere
const CHARS = [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'];
const CODE = '01{}[]<>/\\|=+*#$%&;:_'; // caracteres "código" para níveis altos
const LEVELS = 5;                      // posterização

const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
let t = 0, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize() {
  DPR = Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
  ctx.font = `${CELL - 2}px "JetBrains Mono", monospace`;
  ctx.textBaseline = 'top';
}
addEventListener('resize', resize); resize();
mouse.x = mouse.tx = W / 2; mouse.y = mouse.ty = H / 2;
addEventListener('pointermove', e => { mouse.tx = e.clientX; mouse.ty = e.clientY; }, { passive: true });

/* ---- geometria: nuvens de pontos ---- */
function icosphere(r, n) {
  const pts = []; const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = g * i;
    pts.push([Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r]);
  }
  return pts;
}
function torus(R, r, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = Math.random() * Math.PI * 2, v = Math.random() * Math.PI * 2;
    pts.push([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)]);
  }
  return pts;
}
function cube(s, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const f = i % 6, a = Math.random() * 2 - 1, b = Math.random() * 2 - 1;
    const p = f === 0 ? [1, a, b] : f === 1 ? [-1, a, b] : f === 2 ? [a, 1, b] : f === 3 ? [a, -1, b] : f === 4 ? [a, b, 1] : [a, b, -1];
    pts.push(p.map(v => v * s));
  }
  return pts;
}
const SHAPES = [
  { pts: icosphere(1, 1400), pos: [-0.55, -0.1, 0], spin: [0.21, 0.33, 0.07], scale: 1 },
  { pts: torus(1, 0.42, 1600), pos: [0.6, 0.25, 0.3], spin: [0.17, 0.11, 0.29], scale: 0.9 },
  { pts: cube(0.75, 1000), pos: [0.1, -0.65, -0.4], spin: [0.13, 0.27, 0.19], scale: 0.8 },
];

function rot(p, ax, ay, az) {
  let [x, y, z] = p, c, s;
  c = Math.cos(ax); s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ay); s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
}

let depth = new Float32Array(1), shade = new Float32Array(1);

function drawShapes() {
  const n = cols * rows;
  if (depth.length !== n) { depth = new Float32Array(n); shade = new Float32Array(n); }
  depth.fill(-1e9); shade.fill(0);

  const px = (mouse.x / W - 0.5), py = (mouse.y / H - 0.5);   // parallax
  const base = Math.min(W, H) * 0.55;
  const cx = W / 2, cy = H / 2;

  for (const sh of SHAPES) {
    const ax = t * sh.spin[0] + py * 0.6, ay = t * sh.spin[1] + px * 0.8, az = t * sh.spin[2];
    const ox = sh.pos[0] * W * 0.42 - px * 40, oy = sh.pos[1] * H * 0.42 - py * 40;
    for (const p of sh.pts) {
      const [x, y, z] = rot(p, ax, ay, az);
      const zz = z * sh.scale + sh.pos[2];
      const persp = 1 / (2.6 - zz);
      const sx = cx + ox + x * sh.scale * base * persp;
      const sy = cy + oy + y * sh.scale * base * persp;
      const c = (sx / CELL) | 0, r = (sy / CELL) | 0;
      if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
      const i = r * cols + c;
      if (zz > depth[i]) { depth[i] = zz; shade[i] = (zz + 1.2) / 2.4; }
    }
  }

  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c; if (depth[i] < -1e8) continue;
    const lvl = Math.min(LEVELS - 1, Math.max(0, Math.round(shade[i] * (LEVELS - 1))));
    if (lvl === 0) continue;
    const ch = lvl >= LEVELS - 2
      ? CODE[(c * 7 + r * 13 + ((t * 4) | 0)) % CODE.length]
      : CHARS[lvl * 2];
    const a = 0.18 + lvl * 0.19;
    ctx.fillStyle = lvl === LEVELS - 1 ? `rgba(57,255,136,${a})` : `rgba(120,170,145,${a})`;
    ctx.fillText(ch, c * CELL + 2, r * CELL);
  }
}

/* ---- partículas que seguem o mouse ---- */
const PARTS = Array.from({ length: 90 }, (_, i) => ({
  x: W / 2, y: H / 2, vx: 0, vy: 0,
  k: 0.012 + Math.random() * 0.03,        // "mola"
  d: 0.88 + Math.random() * 0.06,         // amortecimento
  r: 0.6 + Math.random() * 1.6,
  o: (i / 90) * Math.PI * 2, s: 20 + Math.random() * 80,
}));

function drawParticles() {
  for (const p of PARTS) {
    const ang = p.o + t * 0.6;
    const tx = mouse.x + Math.cos(ang) * p.s, ty = mouse.y + Math.sin(ang * 1.3) * p.s * 0.6;
    p.vx = (p.vx + (tx - p.x) * p.k) * p.d; p.vy = (p.vy + (ty - p.y) * p.k) * p.d;
    p.x += p.vx; p.y += p.vy;
  }
  ctx.strokeStyle = 'rgba(57,255,136,.08)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < PARTS.length; i += 3) {
    const a = PARTS[i], b = PARTS[(i + 7) % PARTS.length];
    const dx = a.x - b.x, dy = a.y - b.y;
    if (dx * dx + dy * dy < 90 * 90) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
  }
  ctx.stroke();
  for (const p of PARTS) {
    ctx.fillStyle = `rgba(57,255,136,${0.35 + p.r * 0.25})`;
    ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
  }
}

/* ---- loop ---- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!reduce) t += dt;
  mouse.x += (mouse.tx - mouse.x) * 0.08; mouse.y += (mouse.ty - mouse.y) * 0.08;

  ctx.fillStyle = '#050608'; ctx.fillRect(0, 0, W, H);
  // grade sutil
  ctx.strokeStyle = 'rgba(255,255,255,.025)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = 0; x < W; x += CELL * 6) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = 0; y < H; y += CELL * 6) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();

  drawShapes();
  drawParticles();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
