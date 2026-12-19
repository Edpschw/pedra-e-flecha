// PROTOTYPE - NOT FOR PRODUCTION
// Question: Erguer o labirinto enquanto o herói luta na trilha, fase após fase, rende um herói que dá gosto evoluir?
// Date: 2026-12-13
// Paleta, rasterizador de pixels, torres, equipamento, ícones e leitura do mapa.
// personagens.js cria as figuras e cenarios.js compõe o terreno e o ambiente.
// As folhas de impacto em assets/ são carregadas em combate.js.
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
  escama: ['#4d1539', '#9a253d', '#da3f3a', '#ff8050', '#ffd379'],
  raposa: ['#551e2c', '#a13b2e', '#df6329', '#ffa446', '#ffe5b4'],
  folha: ['#153242', '#18604a', '#428947', '#91c444', '#dafa7c'],
  mare: ['#163163', '#13628a', '#189da8', '#54e4cf', '#c2fff2'],
  liga: ['#191734', '#413049', '#8a4750', '#d67a40', '#ffd679'],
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

// Cantaria, vãos e insígnias. A mesma oficina desenha as cartas e as torres no campo.
function oficina(s,c,tipo,nivel){
  const x=c.x, fim=x+c.w-1, y=c.yf, base=c.yb;
  const gelo=tipo==='gelo', cat=tipo==='catapulta', raio=tipo==='raio', altar=tipo==='santuario';
  const mat=altar?'osso':cat?'terra':'pedra', m=i=>mat+i;
  const esmalte=({arqueiros:'verm',catapulta:'cobre',gelo:'gelo',raio:'ouro',guarda:'verm',santuario:'gob'})[tipo];
  // Contrafortes em perspectiva, friso saliente e uma fresta sob o beiral.
  s.ret(x-2,base-1,c.w+4,3,m(0));s.ret(x-1,base-1,c.w+1,1,m(3));
  s.ret(x-1,y,c.w+2,2,m(0));s.ret(x-1,y-1,c.w+2,1,altar?'ouro2':m(3));
  for(const a of [x-1,fim-1]){
    s.ret(a,y+1,3,base-y-1,m(0));s.ret(a,y+1,2,base-y-1,m(a===x-1?2:1));
    s.ret(a,y+1,1,base-y-1,m(3));
    for(const b of [y,y+4,base-2]){
      s.ret(a-1,b,5,2,m(0));s.ret(a-1,b,4,1,nivel===3?'ouro2':m(2));s.px(a-1,b,m(3));
    }
  }
  if(!altar&&tipo!=='guarda'){
    const h=base-y-4;
    s.ret(13,base-h,6,h,'contorno0');s.ret(14,base-h-1,4,1,'contorno0');
    s.ret(14,base-h,4,h-1,esmalte+'0');
    if(gelo||raio){
      s.ret(15,base-h+1,2,h-2,esmalte+'2');
      s.px(15,base-h+2,esmalte+'3');s.px(16,base-h+2,esmalte+'3');
      for(const xx of [9,21])s.ret(xx,y+2,2,base-y-3,esmalte+'1');
    }else{
      s.ret(15,base-h,1,h-1,'terra2');s.ret(17,base-h,1,h-1,'terra2');
      s.ret(14,base-h+2,4,1,'terra0');
      for(const xx of [10,20]){s.ret(xx,y+3,2,3,'contorno0');s.ret(xx,y+3,1,2,'ouro3');}
    }
  }else if (altar){
    s.ret(15,y+2,2,6,'gob3');s.ret(13,y+4,6,2,'gob3');s.ret(15,y+3,1,4,'ouro4');
  }
  for(const a of [x+1,fim-3]){
    const b=y-3;
    s.ret(a,b,3,6,esmalte+'0');s.ret(a,b,2,5,esmalte+'2');s.px(a+1,b+5,esmalte+'2');
    s.ret(a,b,3,1,nivel>1?'ouro3':m(3));s.px(a+1,b+2,'ouro4');
  }
  if(gelo||raio){
    for(let j=0;j<3;j++){
      s.ret(11+j,c.yt+1-j*2,10-j*2,2,esmalte+(j+1));s.ret(11+j,c.yt+2-j*2,10-j*2,1,esmalte+'0');
    }
  }
  s.topo = c.yt; // articulação entre a fundação e o mecanismo de cada torre
  return s.contorno();
}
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
    const alt = nivel === 1 ? 10 : 10, larg = nivel === 1 ? 10 : 12, beiral = yt - alt + 4, topo = yt - alt - 6;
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
    for(let j=2;j<=8;j+=3)s.lin(cx-j,topo+j,cx+j,topo+j,'verm1');
    s.lin(cx-larg,beiral,cx,topo,'laranja3');s.lin(cx,topo,cx+larg,beiral,'verm2');
    s.ret(cx-larg,beiral,larg*2,2,'verm0');s.ret(cx-larg,beiral,larg*2,1,'cobre3');
    s.px(cx,topo-1,'ouro3');
    if (nivel >= 2) {
      const cor = nivel === 3 ? 'gob3' : 'verm3';
      s.lin(cx, topo, cx, topo - 5, 'terra1');
      s.poli([[cx + 1, topo - 5], [cx + 7, topo - 3], [cx + 1, topo - 1]], cor);
    }
  }
  if (nivel >= 2) ameiasFrente(s, c);
  return oficina(s,c,'arqueiros',nivel);
}

function torreCatapulta(nivel, ramo, disparo = 0) {
  const s = new Spr(32, 48), cx = 16;
  const c = corpoTorre(s, { x: 4, w: 24, hf: { 1: 9, 2: 11, 3: 13 }[nivel], ramp: 'pedra', b: 2, topoRamp: 'terra', topoB: 2 });
  const yt = c.yt;
  for (let i = c.x + 3; i < c.x + c.w - 1; i += 4) s.lin(i, yt, i, yt + 4, 'terra1');
  if (nivel === 3 && ramo === 0) {           // Trabuco: postes altos, braço longo e contrapeso
    s.ret(cx - 5, yt - 19, 2, 22, 'terra1'); s.ret(cx + 3, yt - 19, 2, 22, 'terra2');
    s.ret(cx - 6, yt - 20, 12, 2, 'terra2');
    // O contrapeso desce à medida que o braço levanta a funda.
    const a = .63 + 1.59 * disparo, eixo = yt - 16;
    const bx = cx - Math.round(13 * Math.cos(a)), by = eixo - Math.round(9 * Math.sin(a));
    const px = cx + Math.round(7 * Math.cos(a)), py = eixo + Math.round(6 * Math.sin(a));
    linGrossa(s, bx, by, px, py, 'terra2', 3);
    s.lin(bx, by - 1, px, py - 1, 'terra3');
    s.ret(px - 3, py, 7, 7, 'pedra1'); s.ret(px - 3, py, 7, 1, 'pedra3'); s.ret(px + 2, py + 1, 2, 6, 'pedra0');
    bola(s, cx, eixo, 2, 2, 'cobre', 2);
    const ponta = bx - 1 - Math.round(5 * Math.sin(disparo * Math.PI));
    s.lin(bx, by, ponta, by + 6, 'osso2');
    if (!disparo) bola(s, ponta, by + 6, 2, 2, 'pedra', 2);
  } else if (nivel === 3) {                  // Piche em Chamas: caldeirão em brasa
    const a = .79 + disparo * 1.13;
    const bx = cx + 6 - Math.round(17 * Math.cos(a)), by = yt - 2 - Math.round(17 * Math.sin(a));
    linGrossa(s, cx + 6, yt - 2, bx, by, 'terra2', 2);
    bola(s, bx, by - 1, 2.5, 2, 'pedra', 1);
    s.ret(bx - 2, by - 2, 4, 1, disparo ? 'laranja2' : 'ouro3');
    bola(s, cx + 1, yt - 2, 8, 5.5, 'pedra', 1);
    s.ret(cx - 7, yt - 7, 16, 2, 'pedra2'); s.ret(cx - 7, yt - 7, 16, 1, 'pedra3');
    s.elip(cx + 1, yt - 8, 6.5, 1.5, 'contorno0');
    s.px(cx - 2, yt - 8, 'laranja2'); s.px(cx + 3, yt - 9, 'laranja3'); s.px(cx + 1, yt - 8, 'ouro3');
    s.px(cx - 3, yt + 4, 'laranja2'); s.px(cx, yt + 4, 'ouro3'); s.px(cx + 4, yt + 4, 'laranja2');
  } else {
    const k = nivel - 1;
    s.ret(cx - 9, yt + 1, 18, 2, 'terra1');
    s.lin(cx - 4, yt + 1, cx - 1, yt - 7 - k, 'terra2'); s.lin(cx + 4, yt + 1, cx + 1, yt - 7 - k, 'terra2');
    s.ret(cx - 2, yt - 8 - k, 4, 2, 'terra1');
    const ang=.62+disparo*1.39;
    const bx=Math.round(cx-(10+k)*Math.cos(ang)),by=Math.round(yt-7-(10+k)*Math.sin(ang));
    for(const rx of [cx-7,cx+7]){
      bola(s,rx,yt+1,4,4,'terra',2);bola(s,rx,yt+1,2,2,'pedra',2);
    }
    linGrossa(s, cx+8*Math.cos(ang),yt-7+8*Math.sin(ang),bx,by,'terra1',3);
    s.lin(cx+8*Math.cos(ang),yt-8+8*Math.sin(ang),bx,by-1,'cobre3');
    bola(s,bx,by,4,2,'terra',2);bola(s,cx,yt-7,2,2,'ouro',2);
    if(disparo===0)bola(s,bx,by-2,3,3,'pedra',2);
    if (nivel === 2) { bola(s, cx + 7, yt - 1, 2, 1.5, 'pedra', 2); bola(s, cx + 10, yt, 2, 1.5, 'pedra', 3); bola(s, cx + 8.5, yt - 2.5, 1.5, 1.5, 'pedra', 2); }
  }
  return oficina(s,c,'catapulta',nivel);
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
    cristal(cx, yt - (nivel === 1 ? 14 : 16), yt, nivel === 1 ? 5 : 6);
    if (nivel === 2) { cristal(cx - 8, yt - 5, yt + 2, 2); cristal(cx + 8, yt - 6, yt + 2, 2); }
  }
  if (nivel >= 2) ameiasFrente(s, c);
  for (const ix of [7, 11, 19, 23]) s.ret(ix, c.yf, 1, 2 + (ix % 3), 'gelo3');
  return oficina(s,c,'gelo',nivel);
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
    const k = nivel === 2 ? 3 : 1;
    haste(cx - 8, yt - 9 - k, 'cobre2'); haste(cx + 6, yt - 9 - k, 'cobre1');
    anel(s,cx,yt-9-k,8,3,'cobre3');
    bola(s,cx,yt-9-k,4.5+k/2,4.5+k/2,'ouro',3);
    s.lin(cx+1,yt-12-k,cx-2,yt-9-k,'cobre1');s.lin(cx-2,yt-9-k,cx+1,yt-9-k,'cobre1');
    s.lin(cx+1,yt-9-k,cx-1,yt-6-k,'cobre1');
  }
  if (nivel >= 2) ameiasFrente(s, c);
  return oficina(s,c,'raio',nivel);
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
    elmo(cx, nivel >= 2);
  }
  if (nivel >= 2) ameiasFrente(s, c);
  return oficina(s,c,'guarda',nivel);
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
    s.lin(cx-2,yt-ry+1,cx+2,yt-ry+1,'ouro3'); s.lin(cx, yt + 3 - ry - 4, cx, yt + 3 - ry, 'ouro3'); s.px(cx, yt + 3 - ry - 5, 'ouro4');
    if (nivel === 3) {                       // Templo: auréola flutuando
      anel(s, cx, yt - 13, 7, 2, 'ouro3');
      for (const [px, py] of [[cx - 10, yt - 6], [cx + 10, yt - 7], [cx - 7, yt - 17], [cx + 8, yt - 18]]) s.px(px, py, 'ouro4');
    }
  }
  return oficina(s,c,'santuario',nivel);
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

// ---- O herói: a raça, o nível e as duas especialidades mudam a figura -----------------
// Nível 1: adorno de cada raça. Nível 2: o equipamento da especialidade de construção.
// Nível 3: a roupa, o chapéu e a arma da especialidade de guerra. Nível 4: armadura e capa.
// Nível 5: detalhes dourados e o enfeite de cada classe (a luz em volta fica na tela).
const RACA_ARTE = {
  elfo: { dy: -1, larg: 5, pele: 'pele', tom: 3 },
  anao: { dy: 2, larg: 7, pele: 'pele', tom: 3 },
  halfling: { dy: 3, larg: 5, pele: 'pele', tom: 3 },
  humano: { dy: 0, larg: 6, pele: 'pele', tom: 2 },
  orc: { dy: -1, larg: 8, pele: 'folha', tom: 2 },
};
const ROUPA_GUERRA = {
  barbaro: ['cobre', 2], bruxo: ['roxo', 2], clerigo: ['osso', 2], druida: ['folha', 2],
  feiticeiro: ['escama', 2], guerreiro: ['verm', 1], ladino: ['mare', 0], mago: ['gelo', 0],
  monge: ['laranja', 2], paladino: ['ouro', 2], patrulheiro: ['musgo', 3],
};
const ROUPA_OBRA = { pedreiro: ['terra', 2], engenheiro: ['pedra', 2], arquiteto: ['roxo', 2] };
const CAPA_GUERRA = {
  barbaro: ['terra2', 'terra0'], bruxo: ['roxo2', 'roxo0'], clerigo: ['osso1', 'osso0'],
  druida: ['folha2', 'folha0'], feiticeiro: ['escama2', 'escama0'], guerreiro: ['verm1', 'verm0'],
  ladino: ['mare1', 'mare0'], mago: ['roxo1', 'roxo0'], monge: ['laranja2', 'verm1'],
  paladino: ['gelo1', 'gelo0'], patrulheiro: ['musgo2', 'musgo1'],
};
// O equipamento (iteração 5) vai por cima da figura: o elmo no lugar do chapéu, a peça do corpo sobre a
// roupa, as botas, o amuleto no peito e a arma com o metal da raridade (cinza, verde, azul, roxo).
/** A rampa da paleta de uma raridade, e um tom dela que exista em toda rampa. */
function rampaItem(r) { const R = TABELAS.ITENS.raridades[r] || TABELAS.ITENS.raridades[0]; return R.rampa; }
/** A peça tradicional usa a raridade. Nas demais, o tecido ou o metal identifica a família. */
function rampaEquipamento(slot, it) {
  const I = TABELAS.ITENS, modelo = I.slots[slot].bases[it.base];
  return modelo?.rampa || I.conjuntos[modelo?.conjunto]?.rampa || rampaItem(it.r);
}
function tomItem(rampa, n) { return rampa + Math.max(0, Math.min(n, RAMPAS[rampa].length - 1)); }
function corpoItem(s, it, y, larg) {
  const M = rampaEquipamento('armadura', it);
  if (it.base === 'gibao') { // gibão acolchoado, com as costuras
    bola(s, 16, 18.5 + y, larg - 0.5, 4, M, 1);
    s.lin(16, 15 + y, 16, 22 + y, tomItem(M, 0));
    for (const [a, b] of [[14, 17], [18, 17], [14, 20], [18, 20]]) s.px(a, b + y, tomItem(M, 2));
  } else if (it.base === 'malha' || it.base === 'carvao' || it.base === 'couraca') { // cota de malha
    bola(s, 16, 18.5 + y, larg - 0.5, 4, M, 2, false);
    const base = idxCor(tomItem(M, 2));
    for (let yy = 13; yy <= 24; yy++) for (let xx = 8; xx <= 24; xx++)
      if ((xx + yy) % 2 === 0 && s.pega(xx, yy + y) === base) s.px(xx, yy + y, tomItem(M, 1));
  } else if (it.base === 'veu' || it.base === 'escamas' || it.base === 'casca') {
    bola(s, 16, 18 + y, larg - 0.5, 4, M, 2);
    for (const d of [-1, 1]) {
      s.lin(16 + d * 5, 15 + y, 16, 20 + y, M + '0');
      s.lin(16 + d * 4, 15 + y, 16, 19 + y, M + '4');
    }
  } else { // peitoral de placas, com as ombreiras
    bola(s, 16, 18 + y, larg - 1, 3.8, M, 3);
    bola(s, 11.5, 15 + y, 2.6, 2, M, 3); bola(s, 20.5, 15 + y, 2.6, 2, M, 3);
    s.ret(16, 15 + y, 1, 6, tomItem(M, 1));
  }
  if (it.r >= 3) { s.px(13, 18 + y, 'ouro4'); s.px(19, 18 + y, 'ouro4'); }
  else if (it.r >= 2) s.px(16, 17 + y, 'ouro3');
}
function amuletoItem(s, it, y) {
  const M = rampaEquipamento('amuleto', it);
  s.px(14, 15 + y, 'ouro2'); s.px(15, 16 + y, 'ouro2'); s.px(17, 16 + y, 'ouro2'); s.px(18, 15 + y, 'ouro2');
  s.px(16, 17 + y, tomItem(M, 3)); s.px(16, 18 + y, tomItem(M, 2));
  if (it.r >= 2) { s.px(15, 17 + y, tomItem(M, 2)); s.px(17, 17 + y, tomItem(M, 2)); }
}
/** O ícone de um item, 16×16 (a tela desenha em 2× ou 3×). A arma segue a classe do herói. */
const _iconesItem = {};
// O mesmo brasão marca todas as peças de uma família, mesmo com raridades diferentes.
const BRASOES_ITEM = {
  bosque:   ['....333','..34432','.343332','343332.','3332...','322....','2......'],
  brasa:    ['...3...','..33...','.343.3.','3343323','3344322','.34432.','..233..'],
  mare:     ['.......','..3333.','.334433','333..33','33.2...','4443334','.23332.'],
  forja:    ['.......','...4444','4333333','.333332','...32..','..3332.','.433332'],
  lua:      ['..344..','.343...','343....','443...4','343..3.','.34333.','..333..'],
  reliquia: ['...4...','4..3..4','33.3.33','3333333','.23232.','.44444.','.......'],
};
function marcaItem(m) {
  const id = m.chefe ? 'reliquia' : m.conjunto;
  if (!id) return null;
  if (!_iconesItem[id]) {
    const s = new Spr(9, 9), rampa = m.chefe ? 'ouro' : TABELAS.ITENS.conjuntos[id].rampa;
    BRASOES_ITEM[id].forEach((linha, y) => {
      for (let x = 0; x < linha.length; x++) if (linha[x] !== '.') s.px(x+1, y+1, rampa+linha[x]);
    });
    _iconesItem[id] = s.contorno().canvas();
  }
  return _iconesItem[id];
}
// Os números são os cinco tons do material. Ouro em relevo, sombra fria e reflexos no alto à esquerda.
function iconeForjado(s, slot, base, M, guerra, reliquia) {
  const tintas = { A:'ouro3', B:'ouro2', C:'ouro0', D:'contorno0', I:'osso3', T:'terra2', V:'verm2' };
  const desenhar = (x,y,linhas) => linhas.forEach((linha,j) => {
    for (let i=0;i<linha.length;i++) {
      const k=linha[i];
      if (k!=='.') s.px(x+i,y+j,tintas[k] || tomItem(M,+k));
    }
  });
  if (slot==='arma') {
    if (guerra==='patrulheiro') {
      s.lin(2,3,12,13,'osso1');
      desenhar(1,1,['.A4321........','..1133321.....','.....11432.IAA','.......1AAAI3.','........BA43..',
        '........A131..','.......T.BB21.','......T...B21.','.....T....131.','....T......32.','..BT.......31.','..AB.......A..','.21.......B...']);
    } else {
      s.lin(2,13,11,4,'terra3'); s.lin(3,13,12,4,'terra1');
      desenhar(1,12,['.A.','A2B','.B.']);
      if (guerra==='barbaro') {
        desenhar(5,1,['..4.....A.', '..43..AB.C', '.4332AB1..', '43221A21..', '32..BBA32.', '....1AB332',
          '.....22343', '.....13343', '....12334.', '...12344..']);
      } else if (guerra==='bruxo') {
        desenhar(6,1,['...AB....', '.AAB.....', 'AB..4...A', 'B..343..B', 'B..432..B', 'CB..2..AB', '.BB..ABB.', '..BBBB..C', '.C3CA....']);
      } else if (guerra==='druida') {
        desenhar(4,1,['....344432.', '..343333421', '.3421111232', '34......132', '4........22',
          '........221', '......A211.', '....BB21...', '....AB.....']);
      } else if (guerra==='feiticeiro') {
        desenhar(5,1,['......4...', '..A...3..A', '.....343..', '...43I434.', '.....343..', '...A..3...', '..3.A....A', '.43.......', '31........']);
      } else if (guerra==='ladino') {
        desenhar(3,3,['.........4..', '........43..', '......3432..', '....34432...', '..343321....', 'A432211.....', '.A321.......', '..B4B.......', '...BB.......', '....A.......']);
      } else if (guerra==='monge') {
        s.lin(2,13,13,2,'terra2'); s.lin(2,12,12,2,'terra4');
        desenhar(9,1,['...43.', '..4321', '.AA21.', '3.BB..', '.3....']);
        desenhar(4,6,['....A','...A.B','..A.B','.A.B.','B.B..','.B...']);
      } else if (guerra==='paladino') {
        desenhar(4,1,['...A4......','..A432A....','.A43321A...','A4321BA2A..','.321AIA32A.',
          '..A2BA2334A','...A213343.','....A1342..','.....A32...','......A....']);
      } else if (guerra==='mago') {
        desenhar(6,1,['....4....','...343..A','..3I432.B','A.43221.B','B.32211B.','B..211B..','.ABBBB...','..C3C....','.AA......']);
      } else if (guerra==='clerigo') {
        desenhar(5,1,['.....A....','..A.343.A.','..3444321.','.3I3A3321.','A343AB321B','.23ABBB11.','.A221211..','..AB11.B..','..CAB.....']);
      } else if (guerra==='guerreiro') {
        s.lin(5,10,13,2,tomItem(M,4)); s.lin(6,10,14,2,M+'3'); s.lin(7,10,14,3,M+'1');
        if (reliquia || base==='bigorna' || base==='pesada') s.lin(4,10,11,3,M+'3');
        if (reliquia) for (const a of [8,10,12]) s.px(a,13-a,M+'4');
        desenhar(2,7,['A....','AB...','.AAB..','..B4B.A','...BAB.','....BA.']);
      } else {
        desenhar(5,1,['..A3......','.A432.....','A4321B....','B321AA2...','.21AA432..','..BA43221.','...B3221B.','....221B..','.....1B...']);
      }
    }
    if (reliquia) desenhar(2,2,['.4.','434','.4.']);
    if (base==='leve') desenhar(1,9,['I...','II..','.IA.']);
    if (base==='pesada') desenhar(1,11,['.A..','A32.','321C','.11.']);
  } else if (slot==='elmo') {
    if (base==='galhada' || base==='diadema') {
      if (base==='galhada') desenhar(1,1,['..I........I..','I.A........A.I','A.A........A.A','B.A..4..4..A.B','.AA..3..3..AA.','..BA.2..2.AB..','...CB....BC...']);
      else desenhar(1,3,['......44......','.4...3433...4.','43.4.3221.4.43','33.33321233.32','.333221112322.']);
      desenhar(2,7,['A....AA....A','3AB.A43A.BA3','14AA4332AA21','123B3321B221','.B12B21B11B.','..BBBBBBBB..','.....BB.....']);
    } else if (base.startsWith('capuz')) {
      desenhar(2,2,['....33221...','..34333221..','.3433222221.','.4332111121.','3332AAAA1121','332B0000B321',
        '321D....D231','32DD....DD21','32D......D11','321......211','1231....2211','.1121..1111.']);
      if (base==='capuzBosque') desenhar(9,1,['....4','..443','.4321','4321.','2....']);
      if (base==='capuzLua') desenhar(6,4,['.A.','ABA','.B.']);
    } else {
      if (base==='crista') desenhar(2,1,['...A443211','..AA333221','..A332..21','.B22......']);
      desenhar(2,4,['...443321...','..43332221..','.433B332121.','3322B2211121','3AABBBAABB21',
        '21DDD33DDD11','22DDDA2DDD11','232211221211','.2331131121.','.1121111111.','..11....11..']);
      if (base==='viseira') desenhar(5,11,['A10101','310101','210101','111111']);
      if (base==='chifres') desenhar(1,2,['I............I','IA..........AI','IA..........AI','.IAB......BAI.','..IA2....2AI..']);
    }
  } else if (slot==='armadura') {
    desenhar(1,2,['..431....321..','.433410012321.','43332AAAA22221','332A31AB12B221','21A33211222B11',
      '..2433222221..','..1322112111..','...22100111...','...23211221...','...CCABBBCC...','...22CABC11...','...32111121...']);
    if (base==='escamas' || base==='casca' || base==='veu') {
      desenhar(3,8,['.341..321.','.13211211.','..132211..','.2CCABCC1.','.43AB1211.','4321..2221','211....111']);
      if (base==='veu') desenhar(1,1,['...3......2...','..331....21...','.33221..2111..']);
    }
    if (base==='carvao' || base==='couraca' || base==='malha') desenhar(4,7,['32122121','23212111','12121121']);
    if (base==='gibao') desenhar(4,5,['33312321','23B121B1','32112121','22B121B1','12112111','21B121B1']);
    if (reliquia) desenhar(1,1,['.3..........3.','A32.3....3.231','43222A..A22221','B3211B44B2111B','.111A4332B111.','....B3221B....','.....B21B.....','......BB......']);
  } else if (slot==='botas') {
    desenhar(3,2,['44433321...','33322211...','.BBAABB....','.32B211....','.332211....','.332211....',
      '.321221....','.2212221...','.ABBB11231.','.3321113321','.2221122211','.11..111111']);
    if (base==='plumas') desenhar(1,3,['I....','IA3..','.IA32','I.I32','.IA32','..IB1']);
    if (base==='seda') desenhar(4,4,['A...A','.I.I.','..I..','.I.I.','A...A']);
    if (base==='ferro') desenhar(8,8,['42...','421..','34432','.3211']);
    if (base.startsWith('grevas')) desenhar(4,5,['433321','121112','A43321','1A2112','..B21.']);
    if (base==='espuma' || base==='sombra') desenhar(2,1,['..4....4.','.444.4433','433443332','332232221']);
  } else {
    anel(s,8,6,5.5,4.5,'ouro1');
    desenhar(3,2,['...AAAA...','.AA....BB.','A........B','A........B']);
    if (base==='olhoHidra') desenhar(1,6,['......A.......','..A.A343A..A..','.34A344332B32.','A3434ID233321B',
      'B23343DD33211B','.B2321D22211B.','..1122221111..','....BB11BB....','......BB......']);
    else if (base==='crescente') desenhar(4,6,['...AB...','..4432..','.43.....','342.....','431....4','432...32','34322221','.332221.','..2211..']);
    else if (base==='engrenagem') desenhar(3,5,['....33....','.4.4332.3.','.34433321.','..43..21..','A432..211B','..321121..','.23222111.','.2.2211.1.','....11....']);
    else if (base==='semente') desenhar(4,6,['...A...4','...B.443','...34321','..34432.','.34I321.','.343211.','.33221..','..221...','...1....']);
    else if (base==='rubi' || base==='talisma') desenhar(4,6,['...AA...','..A43B..','.A4432B.','A4I4322B','B333221B','.B3221B.','..B21B..','...BB...']);
    else if (base==='pingente') desenhar(4,6,['...AB...','...A3...','..A431..','.A44321.','A433221B','.B3221B.','..B11B..','...BB...']);
    else {
      s.elip(8,10.5,4.1,4.1,'ouro2');
      bola(s,8,10.5,3.3,3.3,M,3);
      s.px(6,9,'ouro4');
    }
  }
}
function iconeItem(slot, base, r, guerra) {
  const chave = [slot, base, r, slot === 'arma' ? guerra || '' : ''].join('|');
  if (_iconesItem[chave]) return _iconesItem[chave];
  const s = new Spr(16, 16), modelo = TABELAS.ITENS.slots[slot].bases[base];
  iconeForjado(s, slot, base, rampaEquipamento(slot, {base, r}), guerra, !!modelo?.chefe);
  if (r >= 3) { s.px(1, 1, tomItem(rampaItem(r), 4)); s.px(14, 14, tomItem(rampaItem(r), 4)); }
  return (_iconesItem[chave] = s.contorno().canvas('n'));
}

// ---- Cenário ----------------------------------------------------------------------------------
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
function gerarArte() {
  const A = { torres: {}, ruinas: {}, inimigos: {}, icones: {} };
  for (const [tipo, f] of Object.entries(DESENHO_TORRE)) {
    const v = {};
    for (const [k, nv, r] of [['1', 1, -1], ['2', 2, -1], ['3a', 3, 0], ['3b', 3, 1]]) {
      const spr = f(nv, r);
      v[k] = { n: spr.canvas('n'), b: spr.canvas('b'), topo: spr.topo };
      if (tipo === 'catapulta') v[k].disparo = [.55, 1, .72, .35].map(a => f(nv, r, a).canvas());
    }
    A.torres[tipo] = v;
    A.ruinas[tipo] = ruina(ACENTO_TORRE[tipo]).canvas('n');
  }
  A.andaime = andaime().canvas('n');
  A.pinheiroNevado = pinheiro(true).canvas('n');
  A.secas = [0, 1].map(v => arvoreSeca(v).canvas('n'));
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
