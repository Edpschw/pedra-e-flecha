// PROTOTYPE - NOT FOR PRODUCTION
// Question: Erguer o labirinto enquanto o herói luta na trilha, fase após fase, rende um herói que dá gosto evoluir?
// Date: 2026-12-13
// A arte do jogo, toda desenhada em código: paleta em rampas, um rasterizador de pixels (formas,
// contorno escuro de 1 px, sombra e brilho com a luz vinda do alto à esquerda) e cada figura,
// torre, ícone e cenário, e o chão de cada fase (bioma, estrada, água, rochas, portais e muralha).
// Nada vem de arquivo de imagem.
'use strict';

// ---- Medidas do campo (as regras e a tela usam as mesmas) ------------------------------------
const TAM = 32;                 // lado de uma casa em pixels
const COLS = 11, LINHAS = 12;   // linha 0: o portal; linha 11: o castelo; linhas 1 a 10: o campo
const CAMPO_X = 144, CAMPO_Y = 0;

// ---- Paleta: cada rampa vai do escuro ao claro ---------------------------------------------
const RAMPAS = {
  contorno: ['#1a1322'],
  grama: ['#24452c', '#2f5a32', '#3d7037', '#548a3f', '#78a84c'],
  musgo: ['#101d16', '#17291d', '#1f3a26', '#2a4f31', '#3a663b'],
  terra: ['#3e2a22', '#5e3d2a', '#82573a', '#a8774c', '#cfa36e'],
  pedra: ['#353a4c', '#4f566c', '#6d768e', '#929cb2', '#c3cad8'],
  verm: ['#4e1724', '#8a2a30', '#c0402f', '#e8704a'],
  ouro: ['#7a4a1e', '#c0822a', '#eeb83e', '#ffe68a', '#fffbe0'],
  gob: ['#2c4a20', '#4e7a2a', '#7cac3c', '#b4dc6a'],
  oliva: ['#3b3a20', '#5f5c2c', '#878240', '#b0aa64'],
  osso: ['#6b6352', '#a39a80', '#d6cdb2', '#f3eddb'],
  roxo: ['#2a1b3a', '#472d62', '#6b4590', '#9b6cc4', '#cba2ee'],
  gelo: ['#24467a', '#3a76b8', '#68ace6', '#a6daff', '#e6f7ff'],
  pele: ['#6a3c2e', '#a5664a', '#d4986e', '#f0c49c'],
  laranja: ['#7a3414', '#b8581c', '#e88c30', '#ffbf5e'],
  pelo: ['#2f2b35', '#4c4654', '#6e6878', '#9a94a4', '#c4bfcc'],
  cobre: ['#6e3418', '#a85a2a', '#d88a48', '#f4bc7c'],
  ogro: ['#3a2a30', '#5e4248', '#86646a', '#b08c8c', '#d4b4ac'],
  ui: ['#140f1c', '#221a2e', '#34283f', '#4d3d5a', '#6e5a7e'],
};
const PALETA = [null];
const COR = {};
for (const [nome, cores] of Object.entries(RAMPAS)) cores.forEach((hex, i) => { COR[nome + i] = PALETA.length; PALETA.push(hex); });
const PALETA_RGB = PALETA.map(h => h && [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
/** A cor em hexadecimal, pelo nome da rampa e o tom: hexa('ouro', 2). */
function hexa(nome, i) { return RAMPAS[nome][i]; }

let _corRuim = false;
function idxCor(c) {
  if (typeof c === 'number') return c;
  const i = COR[c];
  if (i === undefined) { if (!_corRuim) console.error('arte: cor desconhecida ' + c); _corRuim = true; return 1; }
  return i;
}

// ---- O rasterizador --------------------------------------------------------------------------
class Spr {
  constructor(w, h) { this.w = w; this.h = h; this.p = new Uint8Array(w * h); }
  px(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.p[y * this.w + x] = idxCor(c);
  }
  pega(x, y) { return (x < 0 || y < 0 || x >= this.w || y >= this.h) ? 0 : this.p[y * this.w + x]; }
  ret(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
  elip(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.px(x, y, c);
      }
  }
  lin(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  poli(pts, c) {
    let y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this.px(x, y, c);
    }
  }
  /** Contorno escuro de 1 px em volta de tudo o que foi pintado. */
  contorno(c = 'contorno0') {
    const q = this.p.slice(), ic = idxCor(c), w = this.w;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) {
      if (q[y * w + x]) continue;
      if ((x > 0 && q[y * w + x - 1]) || (x < w - 1 && q[y * w + x + 1]) ||
          (y > 0 && q[(y - 1) * w + x]) || (y < this.h - 1 && q[(y + 1) * w + x])) this.p[y * w + x] = ic;
    }
    return this;
  }
  espelho() {
    const s = new Spr(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) s.p[y * this.w + (this.w - 1 - x)] = this.p[y * this.w + x];
    return s;
  }
  /** Vira um canvas. modo: 'n' (cores), 'b' (silhueta branca, para o clarão), 'g' (silhueta de gelo). */
  canvas(modo = 'n') {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    const g = cv.getContext('2d'), im = g.createImageData(this.w, this.h), d = im.data;
    const contorno = COR.contorno0;
    for (let i = 0; i < this.p.length; i++) {
      const c = this.p[i];
      if (!c) continue;
      let rgb = PALETA_RGB[c];
      if (modo === 'b') rgb = [255, 255, 255];
      else if (modo === 'g') rgb = c === contorno ? [36, 70, 122] : [166, 218, 255];
      d[i * 4] = rgb[0]; d[i * 4 + 1] = rgb[1]; d[i * 4 + 2] = rgb[2]; d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return cv;
  }
}

/** Bola sombreada: tom base, sombra embaixo à direita e um brilho em cima à esquerda. */
function bola(s, cx, cy, rx, ry, rampa, b, brilho = true) {
  const n = RAMPAS[rampa].length;
  const base = rampa + b, esc = rampa + Math.max(0, b - 1), cla = rampa + Math.min(n - 1, b + 1);
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      let c = base;
      if (dx * 0.55 + dy * 0.85 > 0.45) c = esc;
      else if (brilho && (dx + 0.35) * (dx + 0.35) + (dy + 0.42) * (dy + 0.42) < 0.13) c = cla;
      s.px(x, y, c);
    }
}
/** Meia bola (só a metade de cima), para cúpulas. */
function cupula(s, cx, cy, rx, ry, rampa, b) {
  const n = RAMPAS[rampa].length;
  for (let y = Math.floor(cy - ry); y < cy; y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      let c = rampa + b;
      if (dx > 0.35) c = rampa + Math.max(0, b - 1);
      else if (dx < -0.2 && dy < -0.3) c = rampa + Math.min(n - 1, b + 1);
      s.px(x, y, c);
    }
}
/** Só a borda de uma elipse, para aros e anéis. */
function anel(s, cx, cy, rx, ry, c) {
  const dentro = (x, y) => { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; return dx * dx + dy * dy <= 1; };
  for (let y = Math.floor(cy - ry) - 1; y <= Math.ceil(cy + ry) + 1; y++)
    for (let x = Math.floor(cx - rx) - 1; x <= Math.ceil(cx + rx) + 1; x++)
      if (dentro(x, y) && (!dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1))) s.px(x, y, c);
}
function linGrossa(s, x0, y0, x1, y1, c, e = 2) {
  for (let k = 0; k < e; k++) s.lin(x0 + k, y0, x1 + k, y1, c);
}
/** Paredão de tijolos: base, argamassa a cada 4 linhas e juntas desencontradas. */
function parede(s, x, y, w, h, rampa, b) {
  s.ret(x, y, w, h, rampa + b);
  const n = RAMPAS[rampa].length;
  for (let j = 0; j < h; j++) {
    const fila = Math.floor(j / 4), yy = y + j;
    if (j % 4 === 3) { s.ret(x, yy, w, 1, rampa + Math.max(0, b - 1)); continue; }
    const off = fila % 2 ? 3 : 0;
    for (let i = 0; i < w; i++) {
      if ((i + off) % 7 === 6) s.px(x + i, yy, rampa + Math.max(0, b - 1));
      else if (j % 4 === 0 && (i + off) % 7 === 0) s.px(x + i, yy, rampa + Math.min(n - 1, b + 1));
    }
  }
}
/** Ícone a partir de um mapa de caracteres. */
function icone(mapa, cores) {
  const linhas = mapa.trim().split('\n').map(l => l.trim());
  const s = new Spr(linhas[0].length, linhas.length);
  linhas.forEach((l, y) => [...l].forEach((ch, x) => { if (ch !== '.') s.px(x, y, cores[ch]); }));
  return s;
}
function hash2(x, y, k = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function ruido(x, y, esc, k) {
  const gx = Math.floor(x / esc), gy = Math.floor(y / esc), fx = x / esc - gx, fy = y / esc - gy;
  const a = hash2(gx, gy, k), b = hash2(gx + 1, gy, k), c = hash2(gx, gy + 1, k), d = hash2(gx + 1, gy + 1, k);
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

// ---- Torres (32 × 48; a base fica na casa e o alto invade a casa de cima) -----------------------
function corpoTorre(s, op) {
  const { x, w, hf } = op, r = op.ramp, b = op.b, n = RAMPAS[r].length;
  const yb = 45, yf = 46 - hf, yt = yf - 6;
  if (op.ameias) for (const i of posAmeias(x, w)) s.ret(i, yt - 2, 3, 3, r + Math.min(n - 1, b + 1));
  s.ret(x, yt, w, 5, (op.topoRamp || r) + (op.topoB !== undefined ? op.topoB : Math.min(n - 1, b + 1)));
  s.ret(x, yf - 1, w, 1, r + Math.min(n - 1, b + 2));
  parede(s, x, yf, w, yb - yf - 1, r, b);
  s.ret(x, yf, 1, yb - yf - 1, r + Math.min(n - 1, b + 1));
  s.ret(x + w - 2, yf, 2, yb - yf - 1, r + Math.max(0, b - 1));
  s.ret(x - 1, yb - 1, w + 2, 3, r + Math.max(0, b - 1)); s.ret(x - 1, yb - 1, w + 2, 1, r + b);
  return { x, w, yf, yt, yb, r, b };
}
function posAmeias(x, w) {
  const n = Math.max(2, Math.round((w + 2) / 6)), passo = (w - 3) / (n - 1), out = [];
  for (let i = 0; i < n; i++) out.push(x + Math.round(i * passo));
  return out;
}
function ameiasFrente(s, c) {
  const n = RAMPAS[c.r].length;
  for (const i of posAmeias(c.x, c.w)) {
    s.ret(i, c.yf - 4, 3, 3, c.r + Math.min(n - 1, c.b + 1));
    s.ret(i, c.yf - 4, 3, 1, c.r + Math.min(n - 1, c.b + 2));
  }
}
const ALTURA = { 1: 12, 2: 15, 3: 17 };

function torreArqueiros(nivel, ramo) {
  const s = new Spr(32, 48), cx = 16;
  const c = corpoTorre(s, { x: 5, w: 22, hf: ALTURA[nivel], ramp: 'pedra', b: 2, ameias: nivel >= 2, topoRamp: 'terra', topoB: 3 });
  const yt = c.yt;
  if (nivel === 3 && ramo === 0) {           // Balestra: uma besta grande de ferro, sem telhado
    s.ret(5, c.yf + 2, 22, 1, 'pedra0'); s.ret(5, c.yf + 7, 22, 1, 'pedra0');
    s.ret(cx - 2, yt - 2, 4, 6, 'terra1');
    s.ret(cx - 8, yt - 4, 16, 3, 'terra2'); s.ret(cx - 8, yt - 4, 16, 1, 'terra3');
    s.lin(cx - 12, yt - 1, cx - 6, yt - 8, 'pedra3'); s.lin(cx + 11, yt - 1, cx + 5, yt - 8, 'pedra3');
    s.lin(cx - 6, yt - 8, cx + 5, yt - 8, 'pedra2');
    s.lin(cx - 12, yt, cx - 1, yt - 3, 'osso3'); s.lin(cx + 11, yt, cx, yt - 3, 'osso3');
    s.ret(cx - 1, yt - 17, 2, 14, 'terra3'); s.ret(cx - 1, yt - 19, 2, 2, 'pedra4');
  } else {
    const alt = nivel === 1 ? 9 : 10, larg = nivel === 1 ? 10 : 12, beiral = yt - alt + 4, topo = yt - alt - 6;
    s.ret(cx - larg + 2, beiral, 2, alt - 2, 'terra1'); s.ret(cx + larg - 4, beiral, 2, alt - 2, 'terra1');
    const arqueiro = (ax, capuz) => {
      s.ret(ax - 2, yt - 2, 4, 4, capuz);
      bola(s, ax, yt - 4, 2, 2, 'pele', 2);
      s.ret(ax - 2, yt - 6, 4, 1, capuz);
      s.lin(ax + 3, yt - 8, ax + 4, yt - 1, 'terra3'); s.lin(ax + 3, yt - 8, ax + 3, yt - 1, 'osso2');
    };
    if (nivel === 3) { arqueiro(cx - 5, 'gob1'); arqueiro(cx + 3, 'gob1'); } else arqueiro(cx - 1, 'verm1');
    s.poli([[cx - larg, beiral], [cx, topo], [cx + larg, beiral]], 'verm2');
    s.poli([[cx, topo], [cx + larg, beiral], [cx, beiral]], 'verm1');
    for (let i = 1; i <= 3; i++) s.lin(cx - larg + i * 3, beiral - 1, cx - 1, topo + 2, 'verm3');
    s.ret(cx - larg, beiral, larg * 2, 2, 'verm0');
    if (nivel >= 2) {
      const cor = nivel === 3 ? 'gob3' : 'verm3';
      s.lin(cx, topo, cx, topo - 5, 'terra1');
      s.poli([[cx + 1, topo - 5], [cx + 7, topo - 3], [cx + 1, topo - 1]], cor);
    }
  }
  if (nivel >= 2) ameiasFrente(s, c);
  return s.contorno();
}

function torreCatapulta(nivel, ramo) {
  const s = new Spr(32, 48), cx = 16;
  const c = corpoTorre(s, { x: 4, w: 24, hf: { 1: 9, 2: 11, 3: 13 }[nivel], ramp: 'pedra', b: 2, topoRamp: 'terra', topoB: 2 });
  const yt = c.yt;
  for (let i = c.x + 3; i < c.x + c.w - 1; i += 4) s.lin(i, yt, i, yt + 4, 'terra1');
  if (nivel === 3 && ramo === 0) {           // Trabuco: postes altos, braço longo e contrapeso
    s.ret(cx - 5, yt - 19, 2, 22, 'terra1'); s.ret(cx + 3, yt - 19, 2, 22, 'terra2');
    s.ret(cx - 6, yt - 20, 12, 2, 'terra2');
    linGrossa(s, cx - 11, yt - 25, cx + 6, yt - 15, 'terra3', 2);
    s.ret(cx + 3, yt - 14, 7, 7, 'pedra1'); s.ret(cx + 3, yt - 14, 7, 1, 'pedra3'); s.ret(cx + 8, yt - 13, 2, 6, 'pedra0');
    s.lin(cx - 11, yt - 24, cx - 12, yt - 20, 'osso2');
    bola(s, cx - 12, yt - 18, 2, 2, 'pedra', 2);
  } else if (nivel === 3) {                  // Piche em Chamas: caldeirão em brasa
    linGrossa(s, cx + 6, yt - 2, cx - 6, yt - 14, 'terra2', 2); bola(s, cx - 6, yt - 15, 2.5, 2, 'pedra', 1);
    bola(s, cx + 1, yt - 2, 8, 5.5, 'pedra', 1);
    s.ret(cx - 7, yt - 7, 16, 2, 'pedra2'); s.ret(cx - 7, yt - 7, 16, 1, 'pedra3');
    s.elip(cx + 1, yt - 8, 6.5, 1.5, 'contorno0');
    s.px(cx - 2, yt - 8, 'laranja2'); s.px(cx + 3, yt - 9, 'laranja3'); s.px(cx + 1, yt - 8, 'ouro3');
    s.px(cx - 3, yt + 4, 'laranja2'); s.px(cx, yt + 4, 'ouro3'); s.px(cx + 4, yt + 4, 'laranja2');
    bola(s, cx - 1, yt - 13, 2.5, 2, 'pelo', 3); bola(s, cx + 3, yt - 17, 2, 2, 'pelo', 3); bola(s, cx, yt - 20, 1.5, 1.5, 'pelo', 4);
  } else {
    const k = nivel - 1;
    s.ret(cx - 9, yt + 1, 18, 2, 'terra1');
    s.lin(cx - 4, yt + 1, cx - 1, yt - 7 - k, 'terra2'); s.lin(cx + 4, yt + 1, cx + 1, yt - 7 - k, 'terra2');
    s.ret(cx - 2, yt - 8 - k, 4, 2, 'terra1');
    linGrossa(s, cx + 8, yt - 1, cx - 7 - k, yt - 12 - 2 * k, 'terra3', 2);
    bola(s, cx - 7 - k, yt - 13 - 2 * k, 3, 2, 'terra', 1);
    bola(s, cx - 7 - k, yt - 15 - 2 * k, 2, 2, 'pedra', 2);
    if (nivel === 2) { bola(s, cx + 7, yt - 1, 2, 1.5, 'pedra', 2); bola(s, cx + 10, yt, 2, 1.5, 'pedra', 3); bola(s, cx + 8.5, yt - 2.5, 1.5, 1.5, 'pedra', 2); }
  }
  return s.contorno();
}

function torreGelo(nivel, ramo) {
  const s = new Spr(32, 48), cx = 16;
  const c = corpoTorre(s, { x: 5, w: 22, hf: ALTURA[nivel], ramp: 'pedra', b: 2, ameias: nivel >= 2, topoRamp: 'gelo', topoB: 3 });
  const yt = c.yt;
  const cristal = (x, y0, y1, larg) => {
    const ym = Math.round((y0 + y1) / 2);
    s.poli([[x, y0], [x + larg, ym], [x, y1], [x - larg, ym]], 'gelo2');
    s.poli([[x, y0], [x + larg, ym], [x, y1]], 'gelo1');
    s.lin(x - 1, y0 + 2, x - larg + 1, ym, 'gelo4');
  };
  if (nivel === 3 && ramo === 0) {           // Nevasca: três cristais e neve em volta
    cristal(cx, yt - 16, yt + 1, 4); cristal(cx - 7, yt - 9, yt + 2, 3); cristal(cx + 7, yt - 10, yt + 2, 3);
    for (const [px, py] of [[4, yt - 12], [27, yt - 14], [9, yt - 18], [24, yt - 20], [13, yt - 21], [20, yt - 3]]) s.px(px, py, 'gelo4');
  } else if (nivel === 3) {                  // Lança de Gelo: um espinho alto com um aro
    cristal(cx, yt - 22, yt + 2, 3);
    anel(s, cx, yt - 8, 6, 2, 'gelo3');
  } else {
    cristal(cx, yt - (nivel === 1 ? 11 : 14), yt + 1, nivel === 1 ? 4 : 5);
    if (nivel === 2) { cristal(cx - 8, yt - 5, yt + 2, 2); cristal(cx + 8, yt - 6, yt + 2, 2); }
  }
  if (nivel >= 2) ameiasFrente(s, c);
  for (const ix of [7, 11, 19, 23]) s.ret(ix, c.yf, 1, 2 + (ix % 3), 'gelo3');
  return s.contorno();
}

function torreRaio(nivel, ramo) {
  const s = new Spr(32, 48), cx = 16;
  const c = corpoTorre(s, { x: 5, w: 22, hf: ALTURA[nivel], ramp: 'pedra', b: 1, ameias: nivel >= 2 });
  const yt = c.yt;
  s.ret(5, c.yf + 2, 22, 2, 'cobre1'); s.ret(5, c.yf + 2, 22, 1, 'cobre2');
  const haste = (x, y0, cor) => { s.ret(x, y0, 2, yt + 2 - y0, cor); s.px(x, y0 - 1, 'cobre3'); s.px(x + 1, y0 - 1, 'cobre3'); };
  if (nivel === 3 && ramo === 0) {           // Tempestade: uma nuvem escura com o raio embaixo
    haste(cx - 8, yt - 8, 'cobre2'); haste(cx + 6, yt - 8, 'cobre1');
    bola(s, cx - 5, yt - 13, 5, 3.5, 'pelo', 2); bola(s, cx + 4, yt - 14, 6, 4, 'pelo', 2); bola(s, cx, yt - 17, 5, 3.5, 'pelo', 3);
    s.lin(cx, yt - 11, cx - 2, yt - 7, 'ouro3'); s.lin(cx - 2, yt - 7, cx + 1, yt - 6, 'ouro3'); s.lin(cx + 1, yt - 6, cx - 1, yt - 1, 'ouro4');
  } else if (nivel === 3) {                  // Bobina: anéis de cobre e uma esfera grande
    s.ret(cx - 1, yt - 16, 2, 17, 'cobre0');
    for (let i = 0; i < 5; i++) s.elip(cx, yt - 1 - i * 3, 5 - i * 0.4, 1.5, i % 2 ? 'cobre1' : 'cobre2');
    bola(s, cx, yt - 19, 4.5, 4.5, 'ouro', 3);
  } else {
    const k = nivel === 2 ? 2 : 0;
    haste(cx - 8, yt - 9 - k, 'cobre2'); haste(cx + 6, yt - 9 - k, 'cobre1');
    bola(s, cx, yt - 8 - k, 3.5 + k / 2, 3.5 + k / 2, 'ouro', 3);
  }
  if (nivel >= 2) ameiasFrente(s, c);
  return s.contorno();
}

function torreGuarda(nivel, ramo) {
  const s = new Spr(32, 48), cx = 16;
  const espinhos = nivel === 3 && ramo === 0;
  const c = corpoTorre(s, { x: 3, w: 26, hf: { 1: 12, 2: 14, 3: 16 }[nivel], ramp: 'pedra', b: espinhos ? 1 : 2, ameias: nivel >= 2 });
  const yt = c.yt, yb = c.yb;
  s.ret(cx - 3, yb - 9, 6, 8, 'terra1'); s.ret(cx - 2, yb - 10, 4, 1, 'terra1'); s.ret(cx, yb - 9, 1, 8, 'terra0');
  s.px(cx - 2, yb - 6, 'pedra4'); s.px(cx + 2, yb - 6, 'pedra4');
  for (const ex of [8, 24]) { bola(s, ex, c.yf + 4, 2.5, 3, 'verm', 2); s.px(ex - 1, c.yf + 4, 'ouro3'); }
  const lanca = (x, alto) => { s.lin(x, yt + 2, x, yt - alto, 'terra2'); s.px(x, yt - alto - 1, 'pedra4'); s.px(x, yt - alto - 2, 'pedra4'); s.px(x - 1, yt - alto, 'pedra3'); s.px(x + 1, yt - alto, 'pedra3'); };
  const elmo = (x, pluma) => { bola(s, x, yt, 2.5, 2.2, 'pedra', 3); s.ret(x - 2, yt + 1, 5, 1, 'pedra1'); if (pluma) { s.px(x, yt - 3, 'verm3'); s.px(x + 1, yt - 3, 'verm2'); } };
  if (espinhos) {                            // Muralha de Espinhos
    lanca(cx - 6, 4); lanca(cx + 6, 4);
    for (const ey of [c.yf + 1, c.yf + 6, yb - 4]) { s.ret(1, ey, 2, 1, 'pedra4'); s.px(2, ey + 1, 'pedra2'); s.ret(29, ey, 2, 1, 'pedra4'); s.px(29, ey + 1, 'pedra2'); }
    for (const i of posAmeias(c.x, c.w)) s.px(i + 1, c.yf - 5, 'pedra4');
  } else if (nivel === 3) {                  // Lanceiros
    for (let i = 0; i < 5; i++) lanca(cx - 8 + i * 4, 8 + (i % 2) * 2);
    elmo(cx - 5, true); elmo(cx + 5, true);
  } else {
    lanca(cx - 6, 5); lanca(cx + 6, 5); lanca(cx, 7);
    if (nivel === 2) elmo(cx, true);
  }
  if (nivel >= 2) ameiasFrente(s, c);
  return s.contorno();
}

function torreSantuario(nivel, ramo) {
  const s = new Spr(32, 48), cx = 16;
  const altar = nivel === 3 && ramo === 1;
  const c = corpoTorre(s, { x: 6, w: 20, hf: { 1: 11, 2: 13, 3: 15 }[nivel], ramp: 'osso', b: 2, topoB: 3 });
  const yt = c.yt, yf = c.yf, yb = c.yb;
  s.ret(8, yf + 1, 16, yb - yf - 3, 'roxo0');
  s.elip(16, yb - 5, 3, 3, 'ouro3'); s.px(15, yb - 7, 'ouro4');
  for (const x of nivel === 1 ? [8, 22] : [8, 13, 17, 22]) { s.ret(x, yf, 2, yb - yf - 1, 'osso3'); s.ret(x + 1, yf, 1, yb - yf - 1, 'osso1'); }
  if (altar) {                               // Altar de Guerra: braseiro e estandartes
    s.ret(cx - 5, yt - 1, 10, 3, 'pedra1'); s.ret(cx - 5, yt - 1, 10, 1, 'pedra3');
    s.poli([[cx - 4, yt - 1], [cx - 1, yt - 10], [cx + 1, yt - 6], [cx + 3, yt - 12], [cx + 4, yt - 1]], 'laranja2');
    s.poli([[cx - 2, yt - 1], [cx, yt - 6], [cx + 2, yt - 1]], 'ouro3');
    for (const bx of [3, 26]) { s.ret(bx, yf - 2, 3, 10, 'verm2'); s.ret(bx, yf - 2, 1, 10, 'verm3'); s.px(bx + 1, yf + 7, 0); s.px(bx + 1, yf - 3, 'ouro2'); }
  } else {
    const rx = nivel === 1 ? 7 : 8, ry = nivel === 1 ? 6 : 7;
    cupula(s, cx, yt + 3, rx, ry, 'ouro', 2);
    s.lin(cx, yt + 3 - ry - 4, cx, yt + 3 - ry, 'ouro3'); s.px(cx, yt + 3 - ry - 5, 'ouro4');
    if (nivel === 3) {                       // Templo: auréola flutuando
      anel(s, cx, yt - 13, 7, 2, 'ouro3');
      for (const [px, py] of [[cx - 10, yt - 6], [cx + 10, yt - 7], [cx - 7, yt - 17], [cx + 8, yt - 18]]) s.px(px, py, 'ouro4');
    }
  }
  return s.contorno();
}

const DESENHO_TORRE = { arqueiros: torreArqueiros, catapulta: torreCatapulta, gelo: torreGelo, raio: torreRaio, guarda: torreGuarda, santuario: torreSantuario };
const ACENTO_TORRE = { arqueiros: 'verm2', catapulta: 'terra3', gelo: 'gelo3', raio: 'cobre2', guarda: 'verm3', santuario: 'ouro2' };

function andaime() {
  const s = new Spr(32, 48);
  for (const x of [4, 26]) { s.ret(x, 10, 2, 36, 'terra2'); s.ret(x, 10, 1, 36, 'terra3'); }
  for (const y of [42, 31, 20]) { s.ret(3, y, 26, 2, 'terra3'); s.ret(3, y + 1, 26, 1, 'terra1'); s.px(4, y - 1, 'osso2'); s.px(27, y - 1, 'osso2'); }
  s.lin(6, 41, 25, 33, 'terra1'); s.lin(6, 30, 25, 22, 'terra1');
  return s.contorno();
}
function ruina(acento) {
  const s = new Spr(32, 40);
  parede(s, 9, 20, 12, 14, 'pedra', 2);
  for (const [x, h] of [[9, 2], [10, 1], [12, 3], [13, 4], [15, 2], [17, 5], [18, 6], [20, 3]]) for (let j = 0; j < h; j++) s.px(x, 20 + j, 0);
  linGrossa(s, 4, 30, 27, 24, 'terra2', 2);
  bola(s, 22, 33, 4, 3, 'pedra', 2); bola(s, 12, 35, 3.5, 2.5, 'pedra', 1); bola(s, 26, 36, 3, 2, 'pedra', 2);
  bola(s, 6, 34, 2.5, 2, 'pedra', 3); bola(s, 17, 36, 2.5, 2, 'pedra', 2);
  s.ret(19, 29, 3, 2, acento); s.px(20, 28, acento);
  return s.contorno();
}

// ---- Inimigos e o herói (olham para a direita; o espelho olha para a esquerda) -----
function figGoblin(q, ataca) {
  const s = new Spr(32, 32);
  const bob = q % 2 ? -1 : 0, pe = [-1, 0, 1, 0][q];
  s.ret(13 + pe, 24, 2, 4, 'terra1'); s.ret(17 - pe, 24, 2, 4, 'terra1');
  s.ret(12 + pe, 28, 3, 1, 'terra0'); s.ret(17 - pe, 28, 3, 1, 'terra0');
  bola(s, 16, 20 + bob, 5.5, 4.5, 'terra', 2);
  s.ret(11, 21 + bob, 10, 1, 'terra0'); s.px(14, 21 + bob, 'ouro2');
  s.ret(10, 18 + bob, 2, 4, 'gob1');
  bola(s, 16, 12 + bob, 5, 4.5, 'gob', 2);
  s.poli([[12, 9 + bob], [3, 6 + bob], [12, 14 + bob]], 'gob2');
  s.poli([[20, 9 + bob], [29, 6 + bob], [20, 14 + bob]], 'gob1');
  s.px(17, 12 + bob, 'ouro3'); s.px(19, 12 + bob, 'ouro3');
  s.px(18, 15 + bob, 'osso3'); s.px(16, 15 + bob, 'osso3');
  const ly = ataca ? -3 : 0;
  s.lin(22, 27 + bob, 25, 6 + bob + ly, 'terra3');
  s.ret(24, 3 + bob + ly, 3, 3, 'pedra3'); s.px(25, 2 + bob + ly, 'pedra4');
  s.ret(21, 18 + bob, 3, 3, 'gob2');
  return s.contorno();
}
function figLobo(q, ataca) {
  const s = new Spr(32, 32);
  const bob = (q === 1 || q === 3) ? -1 : 0;
  const pernas = q % 2 === 0 ? [[8, 0], [11, 1], [19, 1], [22, 0]] : [[9, 1], [12, 0], [20, 0], [23, 1]];
  for (const [x, a] of pernas) { s.ret(x + a, 23 + bob, 2, 5 - bob, 'pelo1'); s.ret(x + a, 28, 2, 1, 'pelo0'); }
  s.poli([[8, 18 + bob], [2, 12 + bob], [3, 18 + bob], [7, 22 + bob]], 'pelo2');
  s.px(3, 13 + bob, 'pelo4');
  bola(s, 15, 20 + bob, 8.5, 4.5, 'pelo', 2);
  s.ret(10, 23 + bob, 11, 1, 'pelo3');
  bola(s, 22, 18 + bob, 4, 4, 'pelo', 3);
  bola(s, 24.5, 14 + bob, 3.5, 3, 'pelo', 3);
  s.ret(26, 14 + bob, 4, 2, 'pelo3'); s.px(29, 14 + bob, 'contorno0');
  s.poli([[22, 12 + bob], [23, 8 + bob], [25, 12 + bob]], 'pelo2');
  s.px(25, 13 + bob, 'ouro3');
  if (ataca) { s.ret(27, 16 + bob, 3, 1, 'osso3'); s.px(29, 15 + bob, 'verm2'); }
  return s.contorno();
}
function figOrc(q, ataca) {
  const s = new Spr(32, 32);
  const bob = q % 2 ? -1 : 0, pe = [-1, 0, 1, 0][q];
  s.ret(11 + pe, 23, 4, 5, 'terra0'); s.ret(18 - pe, 23, 4, 5, 'terra0');
  s.ret(10 + pe, 28, 5, 1, 'pelo0'); s.ret(18 - pe, 28, 5, 1, 'pelo0');
  bola(s, 16, 17 + bob, 8.5, 7, 'oliva', 2);
  s.ret(10, 21 + bob, 12, 3, 'terra1'); s.ret(10, 21 + bob, 12, 1, 'terra2');
  s.lin(9, 12 + bob, 21, 21 + bob, 'terra1');
  bola(s, 8.5, 19 + bob, 2.5, 4, 'oliva', 1);
  bola(s, 8.5, 12 + bob, 3.5, 2.5, 'pedra', 2); bola(s, 23.5, 12 + bob, 3.5, 2.5, 'pedra', 2);
  bola(s, 17, 8 + bob, 4, 3.5, 'oliva', 2);
  s.ret(14, 6 + bob, 7, 1, 'oliva0');
  s.px(15, 8 + bob, 'verm3'); s.px(18, 8 + bob, 'verm3');
  s.px(14, 11 + bob, 'osso3'); s.px(19, 11 + bob, 'osso3');
  if (ataca) {
    linGrossa(s, 21, 17 + bob, 27, 13 + bob, 'terra2', 2); bola(s, 27, 12 + bob, 3, 3, 'terra', 2);
    s.px(30, 12 + bob, 'pedra4'); s.px(27, 8 + bob, 'pedra4'); s.px(29, 9 + bob, 'pedra4');
  } else {
    linGrossa(s, 21, 19 + bob, 25, 7 + bob, 'terra2', 2); bola(s, 26, 6 + bob, 3, 3, 'terra', 2);
    s.px(26, 2 + bob, 'pedra4'); s.px(29, 6 + bob, 'pedra4'); s.px(23, 4 + bob, 'pedra4');
  }
  bola(s, 22, 18 + bob, 2.5, 3, 'oliva', 2);
  return s.contorno();
}
function figEsqueleto(q, ataca) {
  const s = new Spr(32, 32);
  const bob = q % 2 ? -1 : 0, pe = [-1, 0, 1, 0][q];
  s.lin(14 + pe, 22, 13 + pe, 27, 'osso2'); s.lin(18 - pe, 22, 19 - pe, 27, 'osso2');
  s.ret(12 + pe, 28, 3, 1, 'osso1'); s.ret(18 - pe, 28, 3, 1, 'osso1');
  s.ret(13, 21 + bob, 6, 2, 'osso1');
  s.lin(16, 13 + bob, 16, 21 + bob, 'osso2');
  for (let y = 14; y <= 19; y += 2) s.lin(13, y + bob, 19, y + bob, 'osso2');
  const ey = ataca ? -4 : 0;
  s.lin(20, 15 + bob, 22, 19 + bob, 'osso2');
  s.lin(22, 20 + bob, 25, 10 + bob + ey, 'pedra4'); s.lin(23, 20 + bob, 26, 10 + bob + ey, 'pedra3');
  s.ret(20, 19 + bob, 5, 1, 'terra1');
  bola(s, 16, 9 + bob, 4.5, 4.5, 'osso', 2);
  s.ret(13, 9 + bob, 2, 2, 'contorno0'); s.ret(17, 9 + bob, 2, 2, 'contorno0'); s.px(17, 9 + bob, 'verm3');
  s.ret(14, 12 + bob, 4, 1, 'osso1'); s.px(15, 12 + bob, 'contorno0'); s.px(17, 12 + bob, 'contorno0');
  bola(s, 11, 19 + bob, 6, 6.5, 'terra', 2);
  anel(s, 11, 19 + bob, 6, 6.5, 'pedra2');
  s.ret(10, 18 + bob, 2, 2, 'pedra4');
  return s.contorno();
}
function figMorcego(q) {
  const s = new Spr(32, 24);
  const asas = [
    [[14, 10], [9, 5], [3, 2], [4, 6], [3, 10], [6, 9], [8, 12], [11, 11], [13, 13]],
    [[14, 10], [8, 7], [2, 8], [4, 11], [6, 10], [8, 13], [11, 12], [13, 13]],
    [[14, 10], [9, 12], [3, 17], [6, 17], [8, 15], [10, 18], [12, 15], [14, 14]],
  ][[0, 1, 2, 1][q]];
  s.poli(asas, 'roxo2'); s.poli(asas.map(([x, y]) => [32 - x, y]), 'roxo1');
  s.lin(14, 10, asas[2][0], asas[2][1], 'roxo0'); s.lin(18, 10, 32 - asas[2][0], asas[2][1], 'roxo0');
  bola(s, 16, 11, 3, 4.5, 'roxo', 1);
  s.px(14, 6, 'roxo1'); s.px(18, 6, 'roxo1'); s.px(14, 7, 'roxo2'); s.px(18, 7, 'roxo2');
  s.px(15, 10, 'verm3'); s.px(17, 10, 'verm3'); s.px(15, 13, 'osso3'); s.px(17, 13, 'osso3');
  s.px(15, 16, 'roxo0'); s.px(17, 16, 'roxo0');
  return s.contorno();
}
function figXama(q, ataca) {
  const s = new Spr(32, 32);
  const bob = q % 2 ? -1 : 0, sw = [0, 1, 0, -1][q];
  s.poli([[12, 12 + bob], [20, 12 + bob], [24 + sw, 29], [8 + sw, 29]], 'roxo2');
  s.poli([[17, 12 + bob], [20, 12 + bob], [24 + sw, 29], [19 + sw, 29]], 'roxo1');
  s.ret(9 + sw, 27, 15, 2, 'roxo1'); s.ret(11, 19 + bob, 10, 1, 'ouro1');
  s.px(13, 20 + bob, 'gob3'); s.px(15, 21 + bob, 'osso3'); s.px(17, 20 + bob, 'gob3');
  s.poli([[16, 2 + bob], [22, 13 + bob], [10, 13 + bob]], 'roxo3');
  s.poli([[16, 2 + bob], [22, 13 + bob], [17, 13 + bob]], 'roxo2');
  s.elip(16, 10.5 + bob, 3, 2, 'roxo0');
  s.px(15, 10 + bob, 'gob3'); s.px(17, 10 + bob, 'gob3');
  s.lin(7, 29, 7, 7 + bob, 'terra2'); s.lin(8, 29, 8, 8 + bob, 'terra1');
  bola(s, 7.5, 4.5 + bob, 3, 3, 'gob', ataca ? 3 : 2);
  s.px(10, 7 + bob, 'verm3'); s.px(10, 8 + bob, 'verm2'); s.px(4, 8 + bob, 'ouro2');
  s.px(9, 16 + bob, 'pele2'); s.px(9, 17 + bob, 'pele1');
  return s.contorno();
}
function figOgro(q, ataca) {
  const s = new Spr(48, 48);
  const bob = q % 2 ? -1 : 0, pe = [-1, 0, 1, 0][q];
  s.poli([[13, 15 + bob], [35, 15 + bob], [40, 42], [8, 42]], 'verm1');
  s.poli([[24, 15 + bob], [35, 15 + bob], [40, 42], [27, 42]], 'verm0');
  s.ret(15 + pe, 37, 7, 6, 'ogro1'); s.ret(27 - pe, 37, 7, 6, 'ogro1');
  s.ret(14 + pe, 43, 9, 2, 'terra0'); s.ret(26 - pe, 43, 9, 2, 'terra0');
  bola(s, 24, 28 + bob, 13, 11, 'ogro', 2);
  bola(s, 24, 31 + bob, 7, 5.5, 'ogro', 3);
  s.ret(12, 34 + bob, 24, 3, 'terra0'); s.ret(21, 33 + bob, 6, 5, 'ouro2'); s.ret(23, 35 + bob, 2, 1, 'ouro0');
  bola(s, 10, 26 + bob, 4, 7, 'ogro', 2);
  bola(s, 24, 13 + bob, 7, 6, 'ogro', 2);
  bola(s, 24, 17 + bob, 6, 3, 'ogro', 2);
  s.px(21, 12 + bob, 'ouro3'); s.px(27, 12 + bob, 'ouro3');
  s.ret(19, 10 + bob, 4, 1, 'ogro0'); s.ret(26, 10 + bob, 4, 1, 'ogro0');
  s.ret(20, 15 + bob, 1, 2, 'osso3'); s.ret(28, 15 + bob, 1, 2, 'osso3');
  s.ret(18, 5 + bob, 13, 3, 'ouro2'); s.ret(18, 7 + bob, 13, 1, 'ouro1');
  for (const px of [18, 24, 30]) s.poli([[px - 1.5, 5.5 + bob], [px + 0.5, 1 + bob], [px + 2.5, 5.5 + bob]], 'ouro3');
  s.px(24, 6 + bob, 'verm3'); s.px(20, 6 + bob, 'gelo3'); s.px(28, 6 + bob, 'gelo3');
  if (ataca) {
    linGrossa(s, 36, 28 + bob, 42, 20 + bob, 'terra2', 3); bola(s, 42, 18 + bob, 3.5, 4.5, 'terra', 2);
    s.px(42, 13 + bob, 'pedra4'); s.px(45, 17 + bob, 'pedra4'); s.px(39, 15 + bob, 'pedra4');
  } else {
    linGrossa(s, 36, 31 + bob, 40, 11 + bob, 'terra2', 3); bola(s, 41, 9 + bob, 4, 5, 'terra', 2);
    s.px(41, 3 + bob, 'pedra4'); s.px(45, 8 + bob, 'pedra4'); s.px(37, 6 + bob, 'pedra4');
  }
  bola(s, 37, 27 + bob, 4, 6, 'ogro', 1);
  return s.contorno();
}
// ---- O herói: a raça, o nível e as duas especialidades mudam a figura -----------------
// Nível 1: roupa de obra e capacete laranja. Nível 2: o equipamento da especialidade de construção.
// Nível 3: a roupa, o chapéu e a arma da especialidade de guerra. Nível 4: armadura e capa.
// Nível 5: detalhes dourados e o enfeite de cada classe (a luz em volta fica na tela).
const RACA_ARTE = {
  humano: { dy: 0, larg: 6, pele: 'pele', tom: 2 },
  anao: { dy: 2, larg: 7, pele: 'pele', tom: 3 },
  elfo: { dy: -1, larg: 5, pele: 'pele', tom: 3 },
  gnomo: { dy: 3, larg: 5, pele: 'pele', tom: 3 },
  meioorc: { dy: -1, larg: 7, pele: 'oliva', tom: 3 },
};
const ROUPA_GUERRA = { guerreiro: ['verm', 1], patrulheiro: ['musgo', 3], mago: ['gelo', 0], clerigo: ['osso', 2] };
const ROUPA_OBRA = { pedreiro: ['terra', 2], engenheiro: ['pedra', 2], arquiteto: ['roxo', 2] };
const CAPA_GUERRA = { guerreiro: ['verm1', 'verm0'], patrulheiro: ['musgo2', 'musgo1'], mago: ['roxo1', 'roxo0'], clerigo: ['osso1', 'osso0'] };
// O equipamento (iteração 5) vai por cima da figura: o elmo no lugar do chapéu, a peça do corpo sobre a
// roupa, as botas, o amuleto no peito e a arma com o metal da raridade (cinza, verde, azul, roxo).
/** A rampa da paleta de uma raridade, e um tom dela que exista em toda rampa. */
function rampaItem(r) { const R = TABELAS.ITENS.raridades[r] || TABELAS.ITENS.raridades[0]; return R.rampa; }
function tomItem(rampa, n) { return rampa + Math.max(0, Math.min(n, RAMPAS[rampa].length - 1)); }
function elmoItem(s, it, y) {
  const M = rampaItem(it.r);
  if (it.base === 'capuz') {
    cupula(s, 16, 11 + y, 5.5, 6, M, 1);
    s.ret(11, 10 + y, 3, 7, tomItem(M, 0)); s.ret(11, 10 + y, 1, 7, tomItem(M, 1));
  } else {
    cupula(s, 16, 10.5 + y, 5, 5.5, M, 2);
    s.ret(11, 9 + y, 11, 1, tomItem(M, 1)); s.ret(19, 9 + y, 1, 4, tomItem(M, 1));
    if (it.base === 'chifres') {
      s.lin(12, 7 + y, 9, 2 + y, 'osso3'); s.lin(11, 7 + y, 8, 3 + y, 'osso2');
      s.lin(20, 7 + y, 23, 2 + y, 'osso3'); s.lin(21, 7 + y, 24, 3 + y, 'osso2');
    }
  }
  if (it.r >= 2) s.px(16, 6 + y, 'ouro4');
  if (it.r >= 3) { s.lin(16, 5 + y, 13, 0 + y, tomItem(M, 3)); s.lin(17, 5 + y, 14, 0 + y, tomItem(M, 2)); }
}
function corpoItem(s, it, y, larg) {
  const M = rampaItem(it.r);
  if (it.base === 'gibao') { // gibão acolchoado, com as costuras
    bola(s, 16, 18.5 + y, larg - 0.5, 4, M, 1);
    s.lin(16, 15 + y, 16, 22 + y, tomItem(M, 0));
    for (const [a, b] of [[14, 17], [18, 17], [14, 20], [18, 20]]) s.px(a, b + y, tomItem(M, 2));
  } else if (it.base === 'malha') { // cota de malha: a trama em xadrez
    bola(s, 16, 18.5 + y, larg - 0.5, 4, M, 2, false);
    const base = idxCor(tomItem(M, 2));
    for (let yy = 13; yy <= 24; yy++) for (let xx = 8; xx <= 24; xx++)
      if ((xx + yy) % 2 === 0 && s.pega(xx, yy + y) === base) s.px(xx, yy + y, tomItem(M, 1));
  } else { // peitoral de placas, com as ombreiras
    bola(s, 16, 18 + y, larg - 1, 3.8, M, 3);
    bola(s, 11.5, 15 + y, 2.6, 2, M, 3); bola(s, 20.5, 15 + y, 2.6, 2, M, 3);
    s.ret(16, 15 + y, 1, 6, tomItem(M, 1));
  }
  if (it.r >= 3) { s.px(13, 18 + y, 'ouro4'); s.px(19, 18 + y, 'ouro4'); }
  else if (it.r >= 2) s.px(16, 17 + y, 'ouro3');
}
function botasItem(s, it, pe, topo) {
  const M = rampaItem(it.r), alto = it.base === 'grevas' ? topo + 1 : 25;
  for (const x0 of [13 + pe, 17 - pe]) {
    s.ret(x0, alto, 3, 28 - alto, tomItem(M, 2)); s.px(x0, alto, tomItem(M, 3));
    if (it.base !== 'botas') s.ret(x0 + 2, alto, 1, 28 - alto, tomItem(M, 1));
  }
  s.ret(12 + pe, 28, 4, 1, tomItem(M, 0)); s.ret(17 - pe, 28, 4, 1, tomItem(M, 0));
}
function amuletoItem(s, it, y) {
  const M = rampaItem(it.r);
  s.px(14, 15 + y, 'ouro2'); s.px(15, 16 + y, 'ouro2'); s.px(17, 16 + y, 'ouro2'); s.px(18, 15 + y, 'ouro2');
  s.px(16, 17 + y, tomItem(M, 3)); s.px(16, 18 + y, tomItem(M, 2));
  if (it.r >= 2) { s.px(15, 17 + y, tomItem(M, 2)); s.px(17, 17 + y, tomItem(M, 2)); }
}
/** pose: 'anda' (q de 0 a 3), 'm0' e 'm1' (o martelo no alto e embaixo) ou 'ataca'. */
function figHeroi(q, pose, L) {
  const s = new Spr(32, 32), R = RACA_ARTE[L.raca] || RACA_ARTE.humano;
  const anda = pose === 'anda', bob = anda && q % 2 ? -1 : 0, pe = anda ? [-1, 0, 1, 0][q] : 0;
  const y = R.dy + bob, ym = Math.min(R.dy, 1) + bob; // ym: o que pende da mão não afunda no chão
  const g = L.guerra || '', c = L.construcao || '', n = L.nivel || 1;
  const armadura = !!g && n >= 4, glorioso = n >= 5;
  const pele = R.pele + R.tom, peleE = R.pele + Math.max(0, R.tom - 1);
  const [roupa, rt] = g ? ROUPA_GUERRA[g] : c ? ROUPA_OBRA[c] : ['gelo', 1];
  const ataca = pose === 'ataca', eq = L.eq || {};
  const mA = eq.arma ? rampaItem(eq.arma.r) : 'pedra', met = n => tomItem(mA, n); // o metal da arma
  const brilhoArma = eq.arma && eq.arma.r >= 2;
  // 1. atrás do corpo: a capa e o que vai nas costas
  if (armadura) {
    const [capa, dobra] = CAPA_GUERRA[g];
    s.poli([[12, 14 + y], [15, 14 + y], [13, 27], [7, 27]], capa);
    s.lin(8, 26, 12, 15 + y, dobra);
    if (glorioso) s.ret(7, 27, 7, 1, 'ouro2');
  }
  if (g === 'guerreiro') {
    bola(s, 10.5, 18 + y, 3.5, 4.5, 'verm', 2);
    anel(s, 10.5, 18 + y, 3.5, 4.5, glorioso ? 'ouro2' : 'pedra3');
    s.px(10, 18 + y, glorioso ? 'ouro4' : 'ouro2');
  } else if (g === 'patrulheiro') {
    s.ret(11, 12 + y, 2, 7, 'terra1'); s.px(11, 11 + y, 'verm3'); s.px(12, 10 + y, 'verm3');
    if (!ataca) {
      const arco = eq.arma ? met(2) : 'terra2';
      s.lin(10, 9 + y, 8, 14 + y, arco); s.lin(8, 14 + y, 8, 20 + y, arco); s.lin(8, 20 + y, 10, 25 + y, arco);
      s.lin(10, 9 + y, 10, 25 + y, 'osso1');
    }
  } else if (g === 'mago' && !ataca) {
    s.lin(9, 6 + y, 9, 28, 'terra2'); s.lin(10, 7 + y, 10, 28, 'terra1');
    bola(s, 9.5, 4.5 + y, 2.2, 2.2, eq.arma ? mA : glorioso ? 'ouro' : 'gelo', 3);
  }
  if (c === 'arquiteto') { // o rolo da planta nas costas
    s.lin(10, 12 + y, 13, 23 + y, 'gelo3'); s.lin(11, 12 + y, 14, 23 + y, 'gelo2');
    s.px(10, 12 + y, 'osso3'); s.px(11, 12 + y, 'osso3');
  }
  // 2. as pernas (a túnica longa do mago as cobre)
  const topo = 23 + R.dy, perna = 28 - topo, bota = g === 'guerreiro' && armadura ? 'pedra2' : 'terra1';
  s.ret(13 + pe, topo, 3, perna, bota); s.ret(17 - pe, topo, 3, perna, bota);
  s.ret(12 + pe, 28, 4, 1, 'terra0'); s.ret(17 - pe, 28, 4, 1, 'terra0');
  if (eq.botas) botasItem(s, eq.botas, pe, topo);
  // 3. o corpo
  bola(s, 16, 19 + y, R.larg, 5, roupa, rt);
  if (g === 'mago' && armadura) {
    s.poli([[10, 17 + y], [22, 17 + y], [23, 28], [9, 28]], roupa + rt);
    s.poli([[17, 17 + y], [22, 17 + y], [23, 28], [19, 28]], 'gelo1');
    s.ret(9, 27, 15, 1, glorioso ? 'ouro3' : 'ouro1');
    if (glorioso) { s.px(13, 23, 'ouro3'); s.px(18, 25, 'ouro3'); s.px(15, 20 + y, 'ouro4'); }
  }
  if (!g) { // a roupa de obra: o avental do aprendiz, ou a do ofício escolhido no nível 2
    if (!c) {
      s.ret(13, 18 + y, 7, 7, 'terra3'); s.ret(13, 18 + y, 7, 1, 'terra4'); s.ret(18, 19 + y, 2, 6, 'terra2');
    } else if (c === 'pedreiro') { // avental de couro grosso, com costura
      s.ret(12, 17 + y, 9, 8, 'terra1'); s.ret(12, 17 + y, 9, 1, 'terra3');
      s.px(13, 19 + y, 'terra3'); s.px(19, 19 + y, 'terra3'); s.px(13, 22 + y, 'terra3'); s.px(19, 22 + y, 'terra3');
    } else if (c === 'engenheiro') { // macacão com suspensórios e a engrenagem no peito
      s.ret(14, 15 + y, 1, 7, 'cobre1'); s.ret(18, 15 + y, 1, 7, 'cobre1');
      bola(s, 16, 19 + y, 1.8, 1.8, 'cobre', 2, false); s.px(16, 19 + y, 'pedra1');
      s.px(14, 17 + y, 'cobre3'); s.px(18, 17 + y, 'cobre3');
    } else if (c === 'arquiteto') { // camisa clara e os botões do colete
      s.ret(15, 15 + y, 3, 9, 'osso3'); s.px(16, 18 + y, 'roxo0'); s.px(16, 21 + y, 'roxo0');
      s.px(19, 16 + y, 'ouro3'); s.px(19, 17 + y, 'ouro2'); // a caneta no bolso
    }
    if (c) s.ret(11, 23 + y, 10, 1, 'ouro2'); // a barra bordada de quem já tem ofício
    if (c === 'pedreiro' && anda) { // o bloco de pedra no ombro
      s.ret(8, 10 + y, 7, 5, 'pedra3'); s.ret(8, 10 + y, 7, 1, 'pedra4'); s.ret(8, 14 + y, 7, 1, 'pedra2'); s.px(11, 12 + y, 'pedra2');
      s.ret(11, 15 + y, 2, 2, pele);
    }
  } else if (g === 'guerreiro') {
    if (armadura) {
      bola(s, 16, 18 + y, R.larg - 1.5, 3.5, 'pedra', 3);
      bola(s, 12.5, 15 + y, 2.5, 2, 'pedra', 3);
      if (glorioso) { s.ret(16, 16 + y, 1, 4, 'ouro3'); s.px(12, 14 + y, 'ouro3'); }
    } else s.lin(12, 15 + y, 20, 22 + y, 'terra1');
  } else if (g === 'patrulheiro') {
    if (armadura) bola(s, 16, 18.5 + y, R.larg - 1.5, 3, 'terra', 2);
    s.lin(12, 15 + y, 20, 22 + y, 'terra1');
    if (glorioso) s.px(13, 15 + y, 'ouro4');
  } else if (g === 'clerigo') {
    if (armadura) {
      for (let yy = 15; yy <= 23; yy++) for (let xx = 11; xx <= 21; xx++) if ((xx + yy) % 2 === 0 && s.pega(xx, yy + y) === idxCor(roupa + rt)) s.px(xx, yy + y, 'pedra3');
      s.ret(14, 16 + y, 5, 9, 'osso3');
    }
    const sol = glorioso ? 'ouro4' : 'ouro3';
    s.px(16, 18 + y, sol); s.px(15, 18 + y, 'ouro2'); s.px(17, 18 + y, 'ouro2'); s.px(16, 17 + y, 'ouro2'); s.px(16, 19 + y, 'ouro2');
    if (glorioso) { s.px(14, 18 + y, 'ouro2'); s.px(18, 18 + y, 'ouro2'); s.px(16, 16 + y, 'ouro2'); s.px(16, 20 + y, 'ouro2'); }
  }
  if (eq.armadura) corpoItem(s, eq.armadura, y, R.larg);
  const cinto = g === 'mago' ? 'ouro1' : 'terra0';
  s.ret(16 - R.larg, 21 + y, R.larg * 2, 1, cinto);
  s.px(17 - R.larg, 22 + y, 'pedra3'); s.px(14 + R.larg, 22 + y, glorioso ? 'ouro3' : 'ouro2');
  if (g === 'guerreiro' && !ataca) s.lin(12, 21 + ym, 9, 27, 'terra1'); // a bainha na cintura
  if (g === 'clerigo' && !ataca) { s.lin(11, 21 + ym, 10, 25 + ym, 'terra2'); bola(s, 10, 26 + ym, 1.6, 1.6, mA, 3); } // a maça
  // 4. a cabeça
  if (L.raca === 'elfo') { s.ret(12, 9 + y, 3, 9, 'ouro3'); s.ret(12, 9 + y, 1, 9, 'ouro2'); }
  bola(s, 16, 11 + y, 4, 4, R.pele, R.tom);
  if (L.raca === 'elfo') s.poli([[13, 11 + y], [10, 7 + y], [13, 9 + y]], pele);
  if (L.raca === 'humano') bola(s, 17, 14 + y, 3.5, 2, 'terra', 2);
  else if (L.raca === 'anao') { bola(s, 17, 15 + y, 4.5, 3.5, 'laranja', 2); s.ret(17, 13 + y, 4, 1, 'laranja3'); s.px(17, 19 + y, 'laranja1'); s.px(18, 20 + y, 'laranja1'); }
  else if (L.raca === 'gnomo') { bola(s, 17, 14.5 + y, 3, 2, 'osso', 2); s.ret(19, 11 + y, 2, 2, peleE); }
  else if (L.raca === 'meioorc') { s.ret(15, 14 + y, 6, 1, peleE); s.px(18, 14 + y, 'osso3'); s.px(20, 14 + y, 'osso3'); }
  s.px(18, 11 + y, 'contorno0');
  if (eq.amuleto) amuletoItem(s, eq.amuleto, y);
  // 5. o que vai na cabeça (um elmo equipado toma o lugar do chapéu)
  if (eq.elmo) elmoItem(s, eq.elmo, y);
  else if (!g && c === 'pedreiro') { // o capacete amarelo de obra
    cupula(s, 16, 10 + y, 5.5, 5.5, 'ouro', 2);
    s.ret(10, 9 + y, 13, 2, 'ouro1'); s.ret(15, 4 + y, 2, 5, 'ouro3');
  } else if (!g && c === 'engenheiro') { // o capacete de cobre
    cupula(s, 16, 10.5 + y, 5, 5.5, 'cobre', 2);
    s.ret(11, 9 + y, 11, 1, 'cobre1');
  } else if (!g && c === 'arquiteto') { // a boina, com um broche dourado
    bola(s, 15.5, 7.5 + y, 6, 2.8, 'roxo', 2);
    s.px(15, 4 + y, 'roxo1'); s.px(19, 7 + y, 'ouro3');
  } else if (!g) { // o chapéu laranja do aprendiz
    s.poli([[11, 10 + y], [15, 3 + y], [22, 9 + y]], 'laranja2');
    s.ret(11, 9 + y, 11, 2, 'laranja1'); s.px(15, 4 + y, 'laranja3'); s.px(14, 6 + y, 'laranja3');
  } else if (g === 'guerreiro') {
    cupula(s, 16, 10.5 + y, 5, 5.5, 'pedra', 3);
    s.ret(11, 9 + y, 11, 1, 'pedra2'); s.ret(19, 9 + y, 1, 4, 'pedra2');
    if (glorioso) { s.poli([[14, 5 + y], [17, 1 + y], [10, 1 + y]], 'verm3'); s.px(16, 5 + y, 'ouro3'); }
    else if (armadura) s.px(16, 5 + y, 'pedra4');
  } else if (g === 'patrulheiro') {
    cupula(s, 16, 11 + y, 5, 6, 'musgo', 3);
    s.ret(11, 10 + y, 3, 7, 'musgo2');
    if (glorioso) { s.lin(12, 6 + y, 9, 2 + y, 'ouro3'); s.px(9, 2 + y, 'ouro4'); }
  } else if (g === 'mago') {
    s.poli([[11, 10 + y], [21, 10 + y], [16, 0 + y]], 'gelo1'); s.poli([[16, 10 + y], [21, 10 + y], [16, 0 + y]], 'gelo0');
    s.ret(9, 9 + y, 14, 2, 'gelo0');
    s.px(16, 5 + y, glorioso ? 'ouro4' : 'ouro2');
    if (glorioso) { s.px(14, 7 + y, 'ouro3'); s.px(18, 3 + y, 'ouro3'); }
  } else if (g === 'clerigo') {
    cupula(s, 16, 11 + y, 5, 5.5, 'osso', 2);
    s.ret(11, 9 + y, 11, 1, 'ouro2');
    if (glorioso) { s.px(16, 8 + y, 'ouro4'); s.px(15, 8 + y, 'ouro3'); s.px(17, 8 + y, 'ouro3'); }
  }
  if (c === 'engenheiro') { // os óculos de proteção, em qualquer nível
    s.ret(13, 7 + y, 9, 1, 'terra0');
    s.ret(15, 6 + y, 2, 2, 'gelo3'); s.ret(18, 6 + y, 2, 2, 'gelo3'); s.px(15, 6 + y, 'gelo4'); s.px(18, 6 + y, 'gelo4');
  }
  // 6. a mão e o que ela segura
  const mao = c === 'pedreiro' ? 'terra1' : pele, grande = c === 'pedreiro';
  if (ataca && g === 'guerreiro') {
    s.lin(21, 17 + y, 29, 9 + y, met(4)); s.lin(22, 17 + y, 30, 9 + y, met(3));
    if (brilhoArma) s.px(30, 8 + y, 'ouro4');
    s.ret(19, 16 + y, 4, 1, glorioso ? 'ouro3' : 'ouro2');
  } else if (ataca && g === 'patrulheiro') {
    const arco = eq.arma ? met(2) : 'terra2';
    s.lin(23, 9 + y, 25, 13 + y, arco); s.lin(25, 13 + y, 25, 21 + y, arco); s.lin(25, 21 + y, 23, 25 + y, arco);
    if (brilhoArma) { s.px(23, 9 + y, 'ouro4'); s.px(23, 25 + y, 'ouro4'); }
    s.lin(23, 9 + y, 20, 17 + y, 'osso2'); s.lin(20, 17 + y, 23, 25 + y, 'osso2');
    s.lin(19, 17 + y, 28, 17 + y, 'terra3'); s.px(29, 17 + y, 'pedra4');
  } else if (ataca && g === 'clerigo') { // a maça no alto
    s.lin(21, 17 + y, 25, 9 + y, 'terra2'); s.lin(22, 17 + y, 26, 9 + y, 'terra1');
    bola(s, 26, 7.5 + y, 2.6, 2.6, eq.arma ? mA : glorioso ? 'ouro' : 'pedra', 3);
    s.px(25, 5 + y, glorioso ? 'ouro4' : 'pedra4'); s.px(28, 7 + y, glorioso ? 'ouro2' : 'pedra2');
  } else if (ataca && g === 'mago') {
    s.lin(21, 26, 24, 5 + y, 'terra2');
    bola(s, 24.5, 4 + y, 2.4, 2.4, eq.arma ? mA : glorioso ? 'ouro' : 'gelo', 3);
    s.px(27, 2 + y, 'gelo4'); s.px(22, 1 + y, 'gelo4');
  } else if (pose === 'm0') {
    s.lin(21, 17 + y, 25, 8 + y, 'terra2');
    if (grande) { s.ret(22, 4 + y, 8, 4, met(3)); s.ret(22, 7 + y, 8, 1, met(1)); }
    else { s.ret(23, 5 + y, 6, 3, met(3)); s.ret(23, 7 + y, 6, 1, met(1)); }
  } else if (pose === 'm1') {
    s.lin(21, 18 + y, 27, 20 + y, 'terra2');
    if (grande) { s.ret(27, 16 + y, 4, 8, met(2)); s.ret(27, 16 + y, 1, 8, met(3)); }
    else { s.ret(27, 17 + y, 3, 6, met(2)); s.ret(27, 17 + y, 1, 6, met(3)); }
  } else {
    s.lin(21, 18 + ym, 23, 25 + ym, 'terra2');
    if (grande) { s.ret(20, 23 + ym, 7, 4, met(2)); s.ret(20, 23 + ym, 7, 1, met(3)); }
    else { s.ret(21, 24 + ym, 5, 3, met(2)); s.ret(21, 24 + ym, 5, 1, met(3)); }
  }
  s.ret(20, 17 + y, 2, 2, mao);
  return s.contorno();
}
/** As figuras de uma aparência (raça, nível, especialidades), feitas uma vez e guardadas. */
const _figurasHeroi = {};
function arteHeroi(L) {
  const nivel = Math.max(1, Math.min(5, L.nivel || 1));
  const eq = L.eq || {}, ordem = ['arma', 'elmo', 'armadura', 'botas', 'amuleto'];
  const chave = [L.raca || 'humano', nivel, L.construcao || '', L.guerra || '',
    ...ordem.map(sl => eq[sl] ? eq[sl].base + eq[sl].r : '')].join('|');
  if (_figurasHeroi[chave]) return _figurasHeroi[chave];
  const A = { raca: L.raca || 'humano', nivel, construcao: L.construcao || '', guerra: L.guerra || '', eq };
  const leve = spr => { const e = spr.espelho(); return { w: spr.w, h: spr.h, n: spr.canvas('n'), e: e.canvas('n') }; };
  return (_figurasHeroi[chave] = {
    anda: [0, 1, 2, 3].map(q => leve(figHeroi(q, 'anda', A))),
    martelo: [leve(figHeroi(0, 'm0', A)), leve(figHeroi(0, 'm1', A))],
    ataca: [leve(figHeroi(0, 'ataca', A))],
  });
}

/** O ícone de um item, 16×16 (a tela desenha em 2× ou 3×). A arma segue a classe do herói. */
const _iconesItem = {};
function iconeItem(slot, base, r, guerra) {
  const chave = [slot, base, r, slot === 'arma' ? guerra || '' : ''].join('|');
  if (_iconesItem[chave]) return _iconesItem[chave];
  const s = new Spr(16, 16), M = rampaItem(r), t = n => tomItem(M, n);
  if (slot === 'arma') {
    if (guerra === 'patrulheiro') {
      s.lin(4, 2, 9, 4, t(2)); s.lin(9, 4, 12, 9, t(2)); s.lin(12, 9, 13, 14, t(2)); s.lin(4, 3, 13, 13, 'osso2');
      s.lin(3, 13, 12, 4, 'terra3'); s.px(12, 4, 'pedra4'); s.px(13, 3, 'pedra4');
    } else if (guerra === 'mago') {
      s.lin(3, 14, 11, 6, 'terra2'); s.lin(4, 14, 12, 6, 'terra1'); bola(s, 12.5, 4, 2.6, 2.6, M, 3);
    } else if (guerra === 'clerigo') {
      s.lin(3, 14, 9, 8, 'terra2'); s.lin(4, 14, 10, 8, 'terra1'); bola(s, 11, 6, 3.2, 3.2, M, 3);
      s.px(11, 2, t(3)); s.px(14, 6, t(3)); s.px(8, 5, t(3));
    } else if (guerra === 'guerreiro') {
      const larga = base === 'pesada' ? 1 : 0;
      s.lin(5, 11, 13, 3, t(4)); s.lin(6, 11, 14, 3, t(3)); if (larga) s.lin(5, 10, 12, 3, t(3));
      s.lin(3, 9, 7, 13, 'ouro2'); s.lin(2, 14, 4, 12, 'terra1');
    } else { // o martelo, antes da classe
      s.lin(3, 14, 10, 7, 'terra2'); s.lin(4, 14, 11, 7, 'terra1');
      s.poli([[7, 3], [11, 1], [15, 6], [11, 8]], t(3)); s.lin(11, 8, 15, 6, t(1));
    }
  } else if (slot === 'elmo') {
    if (base === 'capuz') { cupula(s, 8, 10, 6, 7, M, 1); s.ret(2, 9, 3, 6, t(0)); s.ret(11, 9, 3, 6, t(0)); s.ret(5, 10, 6, 1, t(0)); }
    else {
      cupula(s, 8, 11, 6, 7, M, 2); s.ret(2, 10, 13, 2, t(1)); s.ret(8, 10, 1, 5, t(1));
      if (base === 'chifres') { s.lin(3, 7, 1, 2, 'osso3'); s.lin(4, 7, 2, 2, 'osso2'); s.lin(12, 7, 14, 2, 'osso3'); s.lin(13, 7, 15, 2, 'osso2'); }
    }
  } else if (slot === 'armadura') {
    s.poli([[2, 3], [6, 2], [10, 2], [14, 3], [14, 8], [12, 8], [12, 14], [4, 14], [4, 8], [2, 8]], t(2));
    s.ret(6, 2, 4, 2, t(0)); s.lin(8, 4, 8, 13, t(1));
    if (base === 'malha') for (let yy = 4; yy < 14; yy++) for (let xx = 3; xx < 14; xx++) if ((xx + yy) % 2 === 0 && s.pega(xx, yy) === idxCor(t(2))) s.px(xx, yy, t(1));
    if (base === 'peitoral') { bola(s, 4, 4, 2.5, 2, M, 3); bola(s, 12, 4, 2.5, 2, M, 3); s.ret(5, 7, 6, 1, t(3)); }
    if (base === 'gibao') { s.px(6, 7, t(3)); s.px(10, 7, t(3)); s.px(6, 11, t(3)); s.px(10, 11, t(3)); }
  } else if (slot === 'botas') {
    s.ret(5, 2, 5, 10, t(2)); s.ret(5, 10, 9, 4, t(2)); s.ret(5, 13, 9, 1, t(0)); s.ret(5, 2, 5, 1, t(3));
    if (base !== 'botas') { s.ret(9, 2, 1, 10, t(1)); s.px(6, 6, t(3)); }
    if (base === 'grevas') s.ret(5, 5, 5, 2, t(3));
  } else { // amuleto, talismã, pingente
    anel(s, 8, 6, 4.5, 4.5, 'ouro2');
    if (base === 'talisma') s.poli([[8, 8], [12, 12], [8, 16], [4, 12]], t(3));
    else bola(s, 8, 12, 3, 3, M, 3);
    s.px(8, 11, 'ouro4');
  }
  if (r >= 3) { s.px(1, 1, tomItem(M, 4)); s.px(14, 14, tomItem(M, 4)); }
  return (_iconesItem[chave] = s.contorno().canvas('n'));
}

// ---- Cenário ----------------------------------------------------------------------------------
function arvore(v) {
  const s = new Spr(40, 48), o = v % 3;
  s.ret(18, 34, 4, 12, 'terra1'); s.ret(18, 34, 1, 12, 'terra2'); s.px(17, 45, 'terra1'); s.px(22, 45, 'terra1');
  bola(s, 20, 24, 14 - o, 11, 'musgo', 2);
  bola(s, 12, 28, 8, 6, 'musgo', 2);
  bola(s, 28 - o, 27, 8, 6, 'musgo', 1);
  bola(s, 19 + o, 16, 10, 8, 'musgo', 3);
  bola(s, 16, 12, 5, 4, 'musgo', 4, false);
  return s.contorno();
}
/** O pinheiro; com neve, cada andar ganha a borda branca. */
function pinheiro(neve) {
  const s = new Spr(28, 48);
  s.ret(13, 38, 3, 8, 'terra1');
  for (let i = 0; i < 4; i++) {
    const y = 8 + i * 8, l = 5 + i * 2.5;
    s.poli([[14, y - 6], [14 + l + 1, y + 6], [14 - l, y + 6]], 'musgo2');
    s.poli([[14, y - 6], [14 + l + 1, y + 6], [14, y + 6]], 'musgo1');
    s.lin(14 - l + 1, y + 5, 13, y - 4, neve ? 'pedra4' : 'musgo3');
    if (neve) { s.ret(Math.round(14 - l), y + 5, Math.round(l * 2) + 1, 1, 'pedra4'); s.lin(14 - l + 2, y + 4, 13, y - 3, 'gelo4'); }
  }
  if (neve) { s.px(14, 2, 'gelo4'); s.px(13, 3, 'gelo4'); s.px(14, 3, 'pedra4'); }
  return s.contorno();
}
/** A árvore seca do pântano e do covil: tronco e galhos tortos, sem folha. */
function arvoreSeca(v) {
  const s = new Spr(32, 48), o = v % 2;
  s.ret(14, 22, 4, 24, 'terra1'); s.ret(14, 22, 1, 24, 'terra2'); s.px(13, 45, 'terra0'); s.px(18, 45, 'terra0');
  s.lin(15, 30, 7, 20, 'terra1'); s.lin(16, 30, 8, 20, 'terra1');
  s.lin(17, 26, 25 - o, 14, 'terra1'); s.lin(17, 27, 26 - o, 15, 'terra1');
  s.lin(15, 22, 12, 9, 'terra1'); s.lin(16, 22, 13, 9, 'terra2');
  s.lin(7, 20, 4, 16, 'terra1'); s.lin(25 - o, 14, 28, 9, 'terra1'); s.lin(12, 9, 10, 5, 'terra1');
  s.lin(20, 21, 23, 24 + o, 'terra1');
  return s.contorno();
}
function arbusto() {
  const s = new Spr(22, 14);
  bola(s, 8, 8, 6, 5, 'grama', 2); bola(s, 14, 9, 6, 4.5, 'grama', 1); bola(s, 11, 5, 4, 3.5, 'grama', 3);
  s.px(7, 6, 'verm3'); s.px(15, 8, 'verm3');
  return s.contorno();
}
/** A rocha que fecha uma casa (32 × 32): ninguém pisa nem constrói ali. Com neve, ganha o topo branco. */
function rocha(v, rampa, neve) {
  const s = new Spr(32, 32), o = v % 3;
  bola(s, 16, 20, 13 - (o === 1 ? 1 : 0), 9, rampa, 2);
  bola(s, 9 + o, 22, 6, 5, rampa, 1);
  bola(s, 20 - o, 14, 8, 7, rampa, 3);
  if (o !== 2) bola(s, 24, 22, 5, 4, rampa, 2);
  s.lin(14 + o, 12, 17 + o, 20, rampa + '1'); s.lin(17 + o, 20, 15 + o, 26, rampa + '1');
  if (neve) { bola(s, 19 - o, 9, 7, 2.5, 'pedra', 4, false); s.ret(12 - o, 10, 13, 2, 'gelo4'); s.ret(5 + o, 17, 6, 1, 'pedra4'); }
  return s.contorno();
}
/** O portal de pedra rúnica (48 × 32): arco, pilares e as posições das seis runas. */
function portal() {
  const s = new Spr(48, 32), cx = 24, cy = 17;
  const ext = (x, y) => ((x + 0.5 - cx) / 21) ** 2 + ((y + 0.5 - cy) / 16) ** 2 <= 1;
  const int = (x, y) => ((x + 0.5 - cx) / 13) ** 2 + ((y + 0.5 - cy) / 10) ** 2 <= 1;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 48; x++) {
    let pedra = false;
    if (y < cy) pedra = ext(x, y) && !int(x, y);
    else pedra = (x >= 3 && x <= 10) || (x >= 37 && x <= 44);
    if (!pedra) continue;
    const ang = Math.atan2(cy - y, x - cx);
    let c = 'pedra2';
    if (y < cy && Math.abs(((ang * 7 / Math.PI) % 1 + 1) % 1 - 0.5) < 0.07) c = 'pedra1';
    else if (y >= cy && (y - cy) % 5 === 4) c = 'pedra1';
    else if (hash2(x, y, 9) < 0.12) c = 'pedra3';
    if (x === 3 || x === 37 || (y < cy && !ext(x - 1, y))) c = 'pedra3';
    if (x === 10 || x === 44) c = 'pedra1';
    s.px(x, y, c);
  }
  s.ret(21, 0, 6, 5, 'pedra3'); s.ret(21, 4, 6, 1, 'pedra1');
  s.ret(1, 29, 12, 3, 'pedra1'); s.ret(35, 29, 12, 3, 'pedra1');
  const runas = [];
  for (const a of [160, 128, 100, 80, 52, 20]) {
    const r = a * Math.PI / 180;
    runas.push([Math.round(cx + 17 * Math.cos(r)) - 1, Math.round(cy - 13 * Math.sin(r)) - 1]);
  }
  return { spr: s.contorno(), runas };
}
/** O redemoinho dentro do portal: quadros calmos e quadros acesos. */
function redemoinho(f, aceso) {
  const s = new Spr(48, 32), cx = 24, cy = 17;
  const tons = aceso ? ['roxo2', 'roxo3', 'roxo4', 'ouro4'] : ['roxo0', 'roxo1', 'roxo2', 'roxo3'];
  for (let y = 0; y < 32; y++) for (let x = 0; x < 48; x++) {
    const dentro = y < cy ? ((x + 0.5 - cx) / 13) ** 2 + ((y + 0.5 - cy) / 10) ** 2 <= 1 : (x >= 11 && x <= 36);
    if (!dentro) continue;
    const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 1.3, r = Math.hypot(dx, dy);
    const v = ((Math.atan2(dy, dx) / (2 * Math.PI)) * 2 + r / 7 - f / 4) % 1;
    const k = ((v + 1) % 1) * (1 - Math.min(1, r / 22)) * 4;
    s.px(x, y, tons[Math.min(3, Math.floor(k + (r < 4 ? 1.5 : 0)))]);
  }
  return s;
}
/** A muralha do castelo na última linha do campo, com o portão na coluna `gc` (352 × 32). */
function muralha(gc) {
  const w = COLS * TAM, s = new Spr(w, 32), gx = gc * TAM;
  parede(s, 0, 6, w, 26, 'pedra', 2);
  s.ret(0, 3, w, 3, 'pedra3'); s.ret(0, 5, w, 1, 'pedra1');
  for (let x = 2; x < w - 4; x += 10) { s.ret(x, 0, 6, 4, 'pedra3'); s.ret(x, 0, 6, 1, 'pedra4'); s.ret(x + 5, 1, 1, 3, 'pedra2'); }
  for (const tx of [gx - 14, gx + TAM + 2]) { parede(s, tx, 2, 12, 30, 'pedra', 3); s.ret(tx, 0, 12, 3, 'pedra4'); s.ret(tx + 10, 2, 2, 30, 'pedra2'); }
  s.ret(gx - 2, 6, TAM + 4, 26, 'pedra1');
  s.elip(gx + 16, 14, 12, 9, 'contorno0'); s.ret(gx + 4, 14, 24, 18, 'contorno0');
  s.ret(gx + 6, 15, 20, 17, 'roxo0');
  for (let x = gx + 6; x < gx + 26; x += 4) s.ret(x, 7, 1, 7, 'pedra1');
  s.ret(gx + 5, 10, 22, 1, 'pedra1');
  s.ret(gx + 2, 14, 3, 18, 'terra2'); s.ret(gx + 27, 14, 3, 18, 'terra1');
  const livres = [58, 122, 230, 286].filter(bx => bx + 12 < gx - 30 || bx > gx + TAM + 30); // janelas longe do portão
  for (const bx of livres.length > 2 ? [livres[0], livres[livres.length - 1]] : livres) {
    s.ret(bx, 6, 12, 15, 'gelo1'); s.ret(bx, 6, 2, 15, 'gelo2'); s.ret(bx + 10, 6, 2, 15, 'gelo0');
    s.px(bx + 5, 20, 0); s.px(bx + 6, 20, 0); s.px(bx + 5, 19, 0); s.px(bx + 6, 19, 0);
    s.ret(bx + 4, 10, 4, 4, 'ouro2'); s.px(bx + 5, 11, 'ouro3');
    s.ret(bx - 1, 5, 14, 1, 'terra1');
  }
  return s.contorno();
}

// ---- Ícones da interface --------------------------------------------------------------------
const CORES_ICONE = {
  o: 'contorno0', r: 'verm2', R: 'verm3', d: 'verm1', y: 'ouro2', Y: 'ouro3', w: 'ouro4', b: 'ouro1',
  t: 'terra2', T: 'terra3', s: 'pedra2', S: 'pedra4', k: 'pedra1', g: 'gob2', G: 'gob3', e: 'gelo2', E: 'gelo3',
  u: 'ui3', U: 'ui4', p: 'osso3', l: 'laranja2',
};
const MAPAS_ICONE = {
  coracao: `
    .oo...oo.
    oRro.orro
    oRrrorrro
    orrrrrrdo
    .orrrrdo.
    ..orrdo..
    ...odo...
    ....o....`,
  moeda0: `
    ..ooo..
    .oYyyo.
    oYwyyyo
    oYyyyyo
    oyyyybo
    .oybbo.
    ..ooo..`,
  moeda1: `
    ..ooo..
    ..oYyo.
    .oYwybo
    .oYyybo
    .oyybbo
    ..oybo.
    ..ooo..`,
  moeda2: `
    ...o...
    ..oyo..
    ..oyo..
    ..oyo..
    ..oyo..
    ..oyo..
    ...o...`,
  bandeira: `
    oo......
    otoooo..
    otrRrro.
    otrrRrro
    otrrrro.
    otoooo..
    oto.....
    oto.....
    ooo.....`,
  pegadas: `
    .ooo.....
    oTTTo....
    oTTTo....
    .oTo.ooo.
    ..o.oTTTo
    ....oTTTo
    .....oTo.
    ......o..`,
  ampulheta: `
    ooooooo
    oyyyyyo
    .oYYYo.
    ..oyo..
    .o.Y.o.
    oyyYyyo
    ooooooo`,
  martelo: `
    .ooooo...
    oSSsSso..
    osssssso.
    .ooTooo..
    ...oTo...
    ...oTo...
    ...oTo...
    ...oTo...
    ....o....`,
  som: `
    ...o.....
    ..oo..o..
    ooSo.o.o.
    oSSo.o.o.
    oSSo.o.o.
    ooSo.o.o.
    ..oo..o..
    ...o.....`,
  mudo: `
    ...o.....
    ..oo.....
    ooSo.o.o.
    oSSo..o..
    oSSo.o.o.
    ooSo.....
    ..oo.....
    ...o.....`,
  pausa: `
    ooo.ooo
    oSo.oSo
    oSo.oSo
    oSo.oSo
    oSo.oSo
    oSo.oSo
    ooo.ooo`,
  rapido: `
    oo...oo...
    oYo..oYo..
    oYYo.oYYo.
    oYYYooYYYo
    oYYo.oYYo.
    oYo..oYo..
    oo...oo...`,
  escudo: `
    ooooooooo
    oSSssssko
    oSsssssko
    oSsssssko
    .ossssko.
    ..ossko..
    ...oko...
    ....o....`,
  bota: `
    .oooo...
    .oTTo...
    .oTTo...
    .oTTo...
    .oTTooo.
    oTTTTTTo
    oooooooo`,
  asa: `
    o.......o
    oeo...oeo
    oEeo.oeEo
    .oEeoeEo.
    ..oEeEo..
    ...ooo...`,
  cura: `
    ..ooo..
    ..oGo..
    oooGooo
    oGGGGGo
    oooGooo
    ..oGo..
    ..ooo..`,
  caveira: `
    .ooooo.
    opppppo
    opopopo
    opppppo
    .opopo.
    ..ooo..`,
  alerta: `
    .ooo.
    .oRo.
    .oRo.
    .oRo.
    .oRo.
    ..o..
    .ooo.
    .oRo.
    .ooo.`,
  pergaminho: `
    .oooooooo.
    oTppppppTo
    .oppppppo.
    .opkkkkpo.
    .oppppppo.
    .opkkkppo.
    oTppppppTo
    .oooooooo.`,
};

// ---- Tudo gerado de uma vez, ao carregar ---------------------------------------------------------
function conjunto(spr) {
  const e = spr.espelho();
  return { w: spr.w, h: spr.h, n: spr.canvas('n'), e: e.canvas('n'), b: spr.canvas('b'), be: e.canvas('b'), g: spr.canvas('g'), ge: e.canvas('g') };
}
function gerarArte() {
  const A = { torres: {}, ruinas: {}, inimigos: {}, icones: {} };
  for (const [tipo, f] of Object.entries(DESENHO_TORRE)) {
    const v = {};
    for (const [k, nv, r] of [['1', 1, -1], ['2', 2, -1], ['3a', 3, 0], ['3b', 3, 1]]) {
      const spr = f(nv, r);
      v[k] = { n: spr.canvas('n'), b: spr.canvas('b') };
    }
    A.torres[tipo] = v;
    A.ruinas[tipo] = ruina(ACENTO_TORRE[tipo]).canvas('n');
  }
  A.andaime = andaime().canvas('n');
  const figuras = {
    goblin: [figGoblin, 32, 32], lobo: [figLobo, 32, 32], orc: [figOrc, 32, 32], esqueleto: [figEsqueleto, 32, 32],
    xama: [figXama, 32, 32], ogro: [figOgro, 48, 48],
  };
  for (const [tipo, [f, w, h]] of Object.entries(figuras)) {
    A.inimigos[tipo] = { w, h, anda: [0, 1, 2, 3].map(q => conjunto(f(q, false))), ataca: [conjunto(f(0, true)), conjunto(f(2, true))] };
  }
  A.inimigos.morcego = { w: 32, h: 24, anda: [0, 1, 2, 3].map(q => conjunto(figMorcego(q))) };
  A.inimigos.morcego.ataca = A.inimigos.morcego.anda;
  A.mestre = arteHeroi({ raca: 'humano', nivel: 1 });
  A.arvores = [0, 1, 2].map(v => arvore(v).canvas('n'));
  A.pinheiro = pinheiro(false).canvas('n');
  A.pinheiroNevado = pinheiro(true).canvas('n');
  A.secas = [0, 1].map(v => arvoreSeca(v).canvas('n'));
  A.arbusto = arbusto().canvas('n');
  const p = portal();
  A.portal = p.spr.canvas('n'); A.runas = p.runas;
  A.redemoinho = [0, 1, 2, 3].map(f => redemoinho(f, false).canvas('n'));
  A.redemoinhoAceso = [0, 1, 2, 3].map(f => redemoinho(f, true).canvas('n'));
  A.muralha = muralha(5).canvas('n'); // a da prancha de figuras; cada fase desenha a sua
  for (const [nome, mapa] of Object.entries(MAPAS_ICONE)) A.icones[nome] = icone(mapa, CORES_ICONE).canvas('n');
  return A;
}
const ARTE = gerarArte();

// ---- Os mapas das fases (TABELAS.FASES) ---------------------------------------------------------
// Lidos aqui porque o chão de cada fase é desenhado daqui; jogo.js usa a mesma leitura.
/** As casas especiais de um mapa: os portais (linha 0), o portão (última linha) e as casas
 *  fechadas das linhas do meio (1 rocha, 2 água), num vetor de COLS × LINHAS. */
function lerMapa(def) {
  const portais = [], bloq = new Array(COLS * LINHAS).fill(0);
  let portao = [5, LINHAS - 1];
  (def.mapa || []).forEach((linha, l) => {
    for (let c = 0; c < COLS; c++) {
      const ch = linha[c] || '.';
      if (l === 0) { if (ch === 'P') portais.push([c, 0]); }
      else if (l === LINHAS - 1) { if (ch === 'G') portao = [c, l]; }
      else if (l < LINHAS - 1 && ch === 'r') bloq[l * COLS + c] = 1;
      else if (l < LINHAS - 1 && ch === 'w') bloq[l * COLS + c] = 2;
    }
  });
  if (!portais.length) portais.push([5, 0]);
  return { portais, portao, bloq };
}
/** A trilha mais curta de um portal ao portão, sem torres: a estrada que o chão desenha. */
function trilhaLivre(m, p) {
  const livre = (c, l) => (c >= 0 && c < COLS && l >= 1 && l <= LINHAS - 2 && !m.bloq[l * COLS + c]) ||
    (l === 0 && c === p[0]) || (c === m.portao[0] && l === m.portao[1]);
  const d = new Array(COLS * LINHAS).fill(-1), g = m.portao[1] * COLS + m.portao[0], fila = [g];
  d[g] = 0;
  for (let k = 0; k < fila.length; k++) {
    const i = fila[k], c = i % COLS, l = (i - c) / COLS;
    for (const [dc, dl] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
      const nc = c + dc, nl = l + dl;
      if (!livre(nc, nl) || d[nl * COLS + nc] >= 0) continue;
      d[nl * COLS + nc] = d[i] + 1; fila.push(nl * COLS + nc);
    }
  }
  const pts = [[p[0] + 0.5, 0]];
  let c = p[0], l = 0, dir = [0, 1];
  for (let guarda = 0; guarda < 200 && d[l * COLS + c] > 0; guarda++) {
    let prox = null;
    for (const [dc, dl] of [dir, [0, 1], [-1, 0], [1, 0], [0, -1]]) {
      const nc = c + dc, nl = l + dl;
      if (livre(nc, nl) && d[nl * COLS + nc] >= 0 && d[nl * COLS + nc] < d[l * COLS + c]) { prox = [dc, dl]; break; }
    }
    if (!prox) break;
    c += prox[0]; l += prox[1]; dir = prox;
    pts.push([c + 0.5, l + 0.5]);
  }
  return pts;
}
/** Cantos arredondados (Chaikin): a estrada faz curva em vez de degrau. */
function suavizar(pts, vezes) {
  for (let v = 0; v < vezes; v++) {
    const out = [pts[0]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts;
}

// ---- Os biomas: as cores do chão, da estrada, da água e do mato de cada fase --------------------------
const BIOMAS = {
  clareira: { chao: ['grama1', 'grama2', 'grama3'], estrada: ['terra1', 'terra2', 'terra3'], fora: ['musgo0', 'musgo1', 'musgo2'],
    agua: ['gelo0', 'gelo1', 'gelo2', 'gelo3'], margem: ['terra2', 'terra3'], rocha: 'pedra', mata: 'folhas', enfeite: 'flores',
    tufo: ['grama0', 'grama3', 'grama4'], marca: 'rgba(20, 30, 18, 0.45)' },
  vau: { chao: ['grama1', 'grama2', 'grama3'], estrada: ['terra1', 'terra2', 'terra3'], fora: ['musgo0', 'musgo1', 'musgo2'],
    agua: ['gelo0', 'gelo1', 'gelo2', 'gelo3'], margem: ['terra3', 'terra4'], rocha: 'pedra', mata: 'folhas', enfeite: 'flores',
    tufo: ['grama0', 'grama3', 'grama4'], marca: 'rgba(20, 30, 18, 0.45)' },
  pedreira: { chao: ['oliva1', 'oliva2', 'grama2'], estrada: ['pedra1', 'pedra2', 'pedra3'], fora: ['pedra0', 'musgo1', 'pedra1'],
    agua: ['gelo0', 'gelo1', 'gelo2', 'gelo3'], margem: ['pedra2', 'pedra3'], rocha: 'pedra', mata: 'pinhos', enfeite: 'cascalho',
    tufo: ['oliva0', 'oliva2', 'oliva3'], marca: 'rgba(30, 28, 18, 0.45)' },
  pantano: { chao: ['musgo2', 'musgo3', 'oliva1'], estrada: ['terra0', 'terra1', 'oliva0'], fora: ['musgo0', 'musgo0', 'musgo1'],
    agua: ['musgo0', 'oliva0', 'musgo1', 'oliva1'], margem: ['oliva0', 'terra1'], rocha: 'pedra', mata: 'pantano', enfeite: 'juncos',
    tufo: ['musgo1', 'musgo4', 'grama3'], marca: 'rgba(10, 20, 12, 0.5)' },
  neve: { chao: ['pedra3', 'pedra4', 'gelo4'], estrada: ['pedra2', 'terra2', 'pedra3'], fora: ['pedra2', 'pedra3', 'pedra4'],
    agua: ['gelo1', 'gelo2', 'gelo3', 'gelo4'], margem: ['pedra4', 'gelo4'], rocha: 'pedra', neve: true, mata: 'neve', enfeite: 'neve',
    tufo: ['pedra2', 'pedra3', 'pedra3'], marca: 'rgba(53, 58, 76, 0.35)' },
  covil: { chao: ['pelo1', 'pelo2', 'ogro1'], estrada: ['terra0', 'ogro0', 'terra1'], fora: ['ui0', 'pelo0', 'roxo0'],
    agua: ['roxo0', 'roxo1', 'roxo2', 'roxo3'], margem: ['pelo1', 'pelo2'], rocha: 'pelo', mata: 'seca', enfeite: 'ossos',
    tufo: ['pelo0', 'pelo3', 'pelo2'], marca: 'rgba(12, 8, 18, 0.45)' },
};

// ---- O chão de uma fase: bioma, estrada até o portão, água, rochas, mato, portais e muralha ----------
/** O fundo da fase n (640 × 384), gerado uma vez e guardado. */
function gerarFundo(n) {
  const def = TABELAS.FASES[n] || TABELAS.FASES[0], B = BIOMAS[def.bioma] || BIOMAS.clareira, m = lerMapa(def);
  const LW = 640, LH = 384;
  const cv = document.createElement('canvas'); cv.width = LW; cv.height = LH;
  const g = cv.getContext('2d'), im = g.createImageData(LW, LH), d = im.data;
  const rgb = nome => PALETA_RGB[COR[nome]];
  const perto = x => m.portais.some(p => x >= CAMPO_X + (p[0] - 2) * TAM && x < CAMPO_X + (p[0] + 3) * TAM); // a abertura do bosque no alto
  const celula = (x, y) => [Math.floor((x - CAMPO_X) / TAM), Math.floor(y / TAM)];
  const tipoCasa = (c, l) => (c < 0 || c >= COLS || l < 1 || l > LINHAS - 2) ? 0 : m.bloq[l * COLS + c];
  // a estrada: a distância de cada pixel até as trilhas livres, desenhadas segmento a segmento
  const dEst = new Float32Array(LW * LH).fill(99);
  for (const p of m.portais) {
    const pts = suavizar(trilhaLivre(m, p), 2).map(([x, y]) => [CAMPO_X + x * TAM, y * TAM]);
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy || 1;
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - 16)); y <= Math.min(LH - 1, Math.ceil(Math.max(ay, by) + 16)); y++)
        for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - 16)); x <= Math.min(LW - 1, Math.ceil(Math.max(ax, bx) + 16)); x++) {
          const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L2));
          const dd = Math.hypot(x - ax - vx * t, y - ay - vy * t), k = y * LW + x;
          if (dd < dEst[k]) dEst[k] = dd;
        }
    }
  }
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
    const naClareira = x >= CAMPO_X && x < CAMPO_X + COLS * TAM && (y >= TAM || perto(x));
    const k = y * LW + x;
    let c;
    if (naClareira) {
      const v = 0.55 * ruido(x, y, 16, 1) + 0.3 * ruido(x, y, 6, 2) + 0.15 * hash2(x, y, 3);
      c = v < 0.33 ? B.chao[0] : v > 0.71 ? B.chao[2] : B.chao[1];
      const hw = 10 + 3 * ruido(x, y, 24, 7), de = dEst[k];
      if (de < hw - 1.5) {
        const v2 = 0.6 * ruido(x, y, 8, 4) + 0.4 * hash2(x, y, 5);
        c = v2 < 0.3 ? B.estrada[0] : v2 > 0.78 ? B.estrada[2] : B.estrada[1];
        if (Math.abs(de - 5) < 0.8 && hash2(x, y, 6) < 0.7) c = B.estrada[0];
      } else if (de < hw) c = hash2(x, y, 8) < 0.5 ? B.chao[0] : B.estrada[0];
      const [cc, ll] = celula(x, y);
      if (tipoCasa(cc, ll) === 2) { // a água, com a margem onde a casa vizinha é chão
        const fx = x - CAMPO_X - cc * TAM, fy = y - ll * TAM, borda = 2 + Math.floor(2 * ruido(x, y, 5, 54));
        const seco = (dc, dl) => tipoCasa(cc + dc, ll + dl) !== 2;
        const margem = (seco(-1, 0) && fx < borda) || (seco(1, 0) && fx >= TAM - borda) || (seco(0, -1) && fy < borda) || (seco(0, 1) && fy >= TAM - borda);
        if (margem) c = hash2(x, y, 55) < 0.5 ? B.margem[0] : B.margem[1];
        else {
          const w = 0.6 * ruido(x, y * 3, 14, 51) + 0.4 * ruido(x + y, y, 5, 52);
          c = w < 0.35 ? B.agua[0] : w < 0.6 ? B.agua[1] : w < 0.86 ? B.agua[2] : B.agua[3];
          if (seco(0, -1) && fy >= borda && fy < borda + 2) c = B.agua[0]; // a sombra da margem de cima
          if (hash2(x >> 1, y, 53) > 0.985) c = B.agua[3];
        }
      }
    } else {
      const v = ruido(x, y, 10, 11) * 0.7 + hash2(x, y, 12) * 0.3;
      c = v < 0.35 ? B.fora[0] : v > 0.7 ? B.fora[2] : B.fora[1];
    }
    const cor = rgb(c);
    d[k * 4] = cor[0]; d[k * 4 + 1] = cor[1]; d[k * 4 + 2] = cor[2]; d[k * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // enfeites nas casas livres, longe da estrada
  const px = (x, y, nome) => { g.fillStyle = hexa(nome.slice(0, -1), +nome.slice(-1)); g.fillRect(x, y, 1, 1); };
  const longe = (x, y) => x >= 0 && y >= 0 && x < LW && y < LH && dEst[y * LW + x] > 15;
  for (let l = 1; l <= LINHAS - 2; l++) for (let cc = 0; cc < COLS; cc++) {
    if (tipoCasa(cc, l)) continue;
    const x0 = CAMPO_X + cc * TAM, y0 = l * TAM;
    const nTufos = B.enfeite === 'neve' ? 2 : 7;
    for (let i = 0; i < nTufos; i++) {
      const x = x0 + 2 + Math.floor(hash2(cc * 17 + i, l * 31, 21) * 28), y = y0 + 3 + Math.floor(hash2(cc * 13 + i, l * 7, 22) * 27);
      if (!longe(x, y)) continue;
      px(x, y, B.tufo[0]); px(x - 1, y - 1, B.tufo[1]); px(x + 1, y - 1, B.tufo[1]); px(x, y - 2, B.tufo[2]);
    }
    const h = hash2(cc, l, 23), x = x0 + 6 + Math.floor(hash2(cc, l, 24) * 20), y = y0 + 6 + Math.floor(hash2(cc, l, 25) * 20);
    if (!longe(x, y)) continue;
    const juntoDaAgua = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => tipoCasa(cc + a, l + b) === 2);
    if (B.enfeite === 'flores' && h < 0.35) {
      const pet = h < 0.18 ? 'osso3' : 'ouro3';
      for (const [fx, fy] of [[0, 0], [5, 3], [2, 6]].slice(0, 1 + Math.floor(h * 8) % 3)) {
        px(x + fx - 1, y + fy, pet); px(x + fx + 1, y + fy, pet); px(x + fx, y + fy - 1, pet); px(x + fx, y + fy + 1, pet); px(x + fx, y + fy, 'ouro2');
      }
    } else if (B.enfeite === 'juncos' && (juntoDaAgua || h < 0.3)) {
      for (let j = 0; j < 4; j++) {
        const jx = x + j * 3 - 4, alt = 4 + Math.floor(hash2(cc + j, l, 28) * 4);
        for (let k = 0; k < alt; k++) px(jx, y - k, k < alt - 1 ? 'musgo3' : 'terra2');
      }
    } else if (B.enfeite === 'ossos' && h < 0.4) {
      px(x, y, 'osso3'); px(x + 1, y, 'osso2'); px(x + 2, y, 'osso2'); px(x + 3, y, 'osso3'); px(x - 1, y - 1, 'osso2'); px(x + 4, y + 1, 'osso2');
      if (h < 0.15) { px(x + 8, y + 3, 'osso3'); px(x + 9, y + 3, 'osso3'); px(x + 8, y + 4, 'contorno0'); px(x + 10, y + 4, 'contorno0'); px(x + 9, y + 4, 'osso2'); }
    } else if (B.enfeite === 'neve' && h < 0.5) {
      px(x, y, 'gelo4'); px(x + 7, y + 4, 'gelo4'); px(x + 3, y + 9, 'pedra2'); px(x + 4, y + 9, 'pedra1');
    } else if (B.enfeite === 'cascalho' && h < 0.55) {
      for (let j = 0; j < 4; j++) px(x + Math.floor(hash2(cc, j, 29) * 14), y + Math.floor(hash2(l, j, 30) * 10), j % 2 ? 'pedra2' : 'pedra3');
    }
    if (h > 0.88 || (B.enfeite === 'cascalho' && h > 0.7)) { // uma pedrinha
      const sx = x0 + 8 + Math.floor(hash2(cc, l, 26) * 16), sy = y0 + 8 + Math.floor(hash2(cc, l, 27) * 16);
      if (longe(sx, sy)) { px(sx, sy, 'pedra3'); px(sx + 1, sy, 'pedra2'); px(sx, sy + 1, 'pedra2'); px(sx + 1, sy + 1, 'pedra1'); px(sx + 2, sy + 1, 'contorno0'); px(sx, sy + 2, 'contorno0'); px(sx + 1, sy + 2, 'contorno0'); }
    }
  }
  // marcas das casas: um pontinho escuro em cada canto (fora da água)
  g.fillStyle = B.marca;
  for (let l = 1; l <= LINHAS - 1; l++) for (let cc = 0; cc <= COLS; cc++) {
    if ([[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([a, b]) => tipoCasa(cc + a, l + b) === 2)) continue;
    const x = CAMPO_X + cc * TAM, y = l * TAM;
    g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
  }
  // as rochas, com a sombra embaixo
  for (let l = 1; l <= LINHAS - 2; l++) for (let cc = 0; cc < COLS; cc++) {
    if (tipoCasa(cc, l) !== 1) continue;
    const x = CAMPO_X + cc * TAM, y = l * TAM;
    g.fillStyle = 'rgba(16, 12, 28, 0.35)'; g.fillRect(x + 4, y + 27, 24, 3); g.fillRect(x + 7, y + 30, 18, 1);
    g.drawImage(rocha(cc * 7 + l * 3, B.rocha, B.neve).canvas('n'), x, y - 2);
  }
  // o mato: árvores atrás de tudo o que não é clareira, de cima para baixo
  const arvores = [];
  for (let y = -6; y < 420; y += 13) for (let x = -14; x < 660; x += 17) {
    const jx = x + Math.floor(hash2(x, y, 31) * 12), jy = y + Math.floor(hash2(x, y, 32) * 8);
    const dentro = jx > CAMPO_X - 6 && jx < CAMPO_X + COLS * TAM + 6 && (jy > TAM + 4 || (perto(jx) && jy > 18));
    if (dentro) continue;
    if (jy > 346 && jx > CAMPO_X - 20 && jx < CAMPO_X + COLS * TAM + 20) continue;
    arvores.push([jx, jy, hash2(x, y, 33)]);
  }
  arvores.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h] of arvores) {
    let img = ARTE.arvores[Math.floor(h * 9) % 3];
    if (B.mata === 'neve') img = ARTE.pinheiroNevado;
    else if (B.mata === 'seca') img = h < 0.7 ? ARTE.secas[Math.floor(h * 10) % 2] : ARTE.pinheiro;
    else if (B.mata === 'pantano') img = h < 0.25 ? ARTE.secas[Math.floor(h * 10) % 2] : ARTE.arvores[Math.floor(h * 9) % 3];
    else if (h < (B.mata === 'pinhos' ? 0.75 : 0.3)) img = ARTE.pinheiro;
    g.drawImage(img, x - Math.floor(img.width / 2), y - 46);
  }
  if (B.mata !== 'neve' && B.mata !== 'seca') {
    for (const p of m.portais) for (const [dc, dy] of [[-2.56, 30], [3.38, 30], [-1.88, 26], [2.19, 24]]) {
      const bx = CAMPO_X + (p[0] + dc) * TAM;
      if (bx > CAMPO_X + 4 && bx < CAMPO_X + COLS * TAM - 4) g.drawImage(ARTE.arbusto, Math.round(bx) - 11, dy - 12);
    }
  }
  // os portais e a muralha com o portão
  for (const p of m.portais) g.drawImage(ARTE.portal, CAMPO_X + p[0] * TAM - 8, 0);
  g.drawImage(muralha(m.portao[0]).canvas('n'), CAMPO_X, (LINHAS - 1) * TAM);
  return cv;
}
const _fundos = {};
/** O fundo de uma fase, gerado na primeira vez que ela aparece. */
function fundoDaFase(n) { return _fundos[n] || (_fundos[n] = gerarFundo(n)); }
let FUNDO = fundoDaFase(0); // o fundo da fase em jogo (index.html troca ao começar uma fase)

