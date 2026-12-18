/* =========================================================
   CONFIG — edite aqui as ferramentas (links, textos, logos)
   ========================================================= */
const TOOLS = [
  {
    name: 'CorteCut',
    url: 'https://rafaelrriva.github.io/CorteCut/',
    repo: 'https://github.com/rafaelrriva/CorteCut',
    logo: '../assets/cortecut.png',
    shot: '../assets/preview-cortecut.jpg',
    desc: 'Corta vídeos longos por lista de cortes e edita reels com legendas.',
    tags: ['vídeo', 'reels', 'captions'],
  },
  {
    name: 'Gerador de Notícia',
    url: 'https://rafaelrriva.github.io/GeradorNoticia/',
    repo: 'https://github.com/rafaelrriva/GeradorNoticia',
    logo: '../assets/gerador-noticia.png',
    shot: '../assets/preview-gerador-noticia.jpg',
    desc: 'Gera artes de notícia para redes sociais a partir do texto.',
    tags: ['social', 'arte', 'export'],
  },
  {
    name: 'Gerador de Rodapé',
    url: 'https://rafaelrriva.github.io/GeradorRodapeTribe/',
    repo: 'https://github.com/rafaelrriva/GeradorRodapeTribe',
    logo: '../assets/gerador-rodape.png',
    shot: '../assets/preview-gerador-rodape.jpg',
    desc: 'Monta rodapés de logos de evento e patrocinadores em PNG/PSD.',
    tags: ['logos', 'layout', 'png'],
  },
  {
    name: 'Gerador de Lettering',
    url: 'https://rafaelrriva.github.io/GeradorLettering/',
    repo: 'https://github.com/rafaelrriva/GeradorLettering',
    logo: '../assets/gerador-lettering.png',
    shot: '../assets/preview-gerador-lettering.jpg',
    desc: 'Cria letterings animados de nome e CRM para vídeos.',
    tags: ['tipografia', 'overlay', 'svg'],
  },
  {
    name: 'Gerador de QR Code',
    url: 'https://rafaelrriva.github.io/qrdinamico/',
    repo: 'https://github.com/rafaelrriva/qrdinamico',
    logo: '../assets/gerador-qrcode.png',
    shot: '../assets/preview-gerador-qrcode.jpg',
    desc: 'Cria QR codes dinâmicos com link curto e destino editável.',
    tags: ['qr', 'link', 'redirect'],
    wip: true,
  },
];

/* ---------- render cards ---------- */
const grid = document.getElementById('tools');
grid.innerHTML = TOOLS.map((t, i) => `
  <a class="card" href="${t.url}" target="_blank" rel="noopener" aria-label="${t.name}">
    <span class="idx mono">0${i + 1}</span>
    <div class="logo"><img src="${t.logo}" alt="${t.name}"></div>
    <div class="shot"><img src="${t.shot}" alt="Preview de ${t.name}">${t.wip ? '<span class="wip mono">WORK IN PROGRESS</span>' : ''}</div>
  </a>`).join('');


/* =========================================================
   BACKGROUND — formas 3D posterizadas em código + partículas
   ========================================================= */
const cv = document.getElementById('bg');
const CS = getComputedStyle(document.documentElement);
const ACC = (CS.getPropertyValue('--accent-rgb').trim() || '157,92,255');
const ACB = (CS.getPropertyValue('--green-rgb').trim() || CS.getPropertyValue('--accent-b-rgb').trim() || '10,228,72');
// degradê de verde para o fundo: do verde profundo ao verde-água claro
const [gr, gg, gb] = ACB.split(',').map(Number);
const GREENS = [0.18, 0.38, 0.62, 0.85, 1].map((k, i) => i < 4
  ? `${Math.round(gr * k)},${Math.round(gg * k)},${Math.round(gb * k)}`
  : `${Math.round(gr + (255 - gr) * .35)},${Math.round(gg + (255 - gg) * .35)},${Math.round(gb + (255 - gb) * .35)}`);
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

/* ---- geometria: Suzanne amostrada como nuvem de pontos com normais ---- */
function sampleMesh(mesh, n) {
  const V = mesh.v, tris = [];
  for (const f of mesh.f) for (let i = 1; i + 1 < f.length; i++) tris.push([f[0], f[i], f[i + 1]]);
  const areas = tris.map(([a, b, c]) => {
    const A = V[a], B = V[b], C = V[c];
    const u = [B[0]-A[0], B[1]-A[1], B[2]-A[2]], w = [C[0]-A[0], C[1]-A[1], C[2]-A[2]];
    const nx = u[1]*w[2]-u[2]*w[1], ny = u[2]*w[0]-u[0]*w[2], nz = u[0]*w[1]-u[1]*w[0];
    return Math.hypot(nx, ny, nz) / 2;
  });
  const total = areas.reduce((p, q) => p + q, 0), pts = [];
  for (let k = 0; k < tris.length; k++) {
    const [a, b, c] = tris[k], A = V[a], B = V[b], C = V[c];
    const u = [B[0]-A[0], B[1]-A[1], B[2]-A[2]], w = [C[0]-A[0], C[1]-A[1], C[2]-A[2]];
    let nx = u[1]*w[2]-u[2]*w[1], ny = u[2]*w[0]-u[0]*w[2], nz = u[0]*w[1]-u[1]*w[0];
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const cnt = Math.max(1, Math.round(n * areas[k] / total));
    for (let i = 0; i < cnt; i++) {
      let r1 = Math.random(), r2 = Math.random(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
      pts.push([A[0]+u[0]*r1+w[0]*r2, A[1]+u[1]*r1+w[1]*r2, A[2]+u[2]*r1+w[2]*r2, nx, ny, nz]);
    }
  }
  return pts;
}
const MONKEY = sampleMesh(SUZANNE, 32000);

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

  const px = (mouse.x / W - 0.5), py = (mouse.y / H - 0.5);
  const base = Math.min(W, H) * 1.15;
  const cx = W * 0.74, cy = H * 0.52; // deslocado para a direita
  const ax = Math.sin(t * 0.35) * 0.18 + py * 0.35, ay = t * 0.55 + px * 0.6, az = 0;
  const L = [0.85, 0.5, 0.35]; // luz
  const ll = Math.hypot(...L); L[0] /= ll; L[1] /= ll; L[2] /= ll;

  for (const p of MONKEY) {
    const [x, y, z] = rot([p[0], p[1], p[2]], ax, ay, az);
    const [nx, ny, nz] = rot([p[3], p[4], p[5]], ax, ay, az);
    const persp = 1 / (3.4 - z);
    const sx = cx + x * base * persp * 1.15, sy = cy - y * base * persp * 1.15;
    const c = (sx / CELL) | 0, r = (sy / CELL) | 0;
    if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
    const i = r * cols + c;
    if (z > depth[i]) {
      depth[i] = z;
      const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      shade[i] = 0.3 + diff * 0.7;
    }
  }

  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c; if (depth[i] < -1e8) continue;
    const lvl = Math.min(LEVELS - 1, Math.max(0, Math.round(shade[i] * (LEVELS - 1))));
    const ch = lvl >= LEVELS - 2
      ? CODE[(c * 7 + r * 13 + ((t * 4) | 0)) % CODE.length]
      : CHARS[lvl * 2 + 1];
    const a = 0.28 + lvl * 0.17;
    ctx.fillStyle = `rgba(${GREENS[lvl]},${a})`;
    ctx.fillText(ch, c * CELL + 2, r * CELL);
  }
}

/* ---- partículas: caracteres do fundo que seguem o mouse ---- */
const PARTS = Array.from({ length: 110 }, (_, i) => ({
  x: W / 2, y: H / 2, vx: 0, vy: 0,
  k: 0.01 + Math.random() * 0.03, d: 0.86 + Math.random() * 0.08,
  o: (i / 110) * Math.PI * 2, s: 30 + Math.random() * 140,
  ch: CODE[(i * 7) % CODE.length], tick: Math.random() * 10,
}));

function drawParticles() {
  for (const p of PARTS) {
    const ang = p.o + t * 0.5;
    const tx = mouse.x + Math.cos(ang) * p.s, ty = mouse.y + Math.sin(ang * 1.3) * p.s * 0.6;
    p.vx = (p.vx + (tx - p.x) * p.k) * p.d; p.vy = (p.vy + (ty - p.y) * p.k) * p.d;
    p.x += p.vx; p.y += p.vy;
    if ((t + p.tick) % 0.8 < dtLast) p.ch = CODE[(Math.random() * CODE.length) | 0];
    // encaixa na grade do fundo para mesclar com as formas
    const c = (p.x / CELL) | 0, r = (p.y / CELL) | 0;
    const speed = Math.min(1, Math.hypot(p.vx, p.vy) / 6);
    const a = 0.22 + speed * 0.5;
    ctx.fillStyle = `rgba(${GREENS[Math.min(4, 1 + Math.round(speed * 3))]},${a})`;
    ctx.fillText(p.ch, c * CELL + 2, r * CELL);
  }
}

/* ---- loop ---- */
let last = performance.now(), dtLast = 0.016;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; dtLast = dt;
  t += dt; // formas giram sempre, com ou sem interação
  mouse.x += (mouse.tx - mouse.x) * 0.08; mouse.y += (mouse.ty - mouse.y) * 0.08;

  ctx.fillStyle = CS.getPropertyValue('--bg').trim() || '#0e0f14'; ctx.fillRect(0, 0, W, H);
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
