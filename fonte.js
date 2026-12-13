// PROTOTYPE - NOT FOR PRODUCTION
// Question: Erguer o labirinto a pé, enquanto os brutos abrem brechas nele, rende 10 ondas de planejamento tenso e gostoso?
// Date: 2026-12-12
// Fonte em pixel desenhada aqui mesmo: maiúsculas de 7 linhas, minúsculas com descendentes e os
// acentos do português compostos por cima. Cada texto vira uma imagem guardada em cache.
'use strict';

// Cada glifo: linhas separadas por espaço, '#' aceso. 7 linhas (0 a 6); 9 quando desce (g, p...).
const GLIFOS = {
  A: '.###. #...# #...# ##### #...# #...# #...#', B: '####. #...# #...# ####. #...# #...# ####.',
  C: '.###. #...# #.... #.... #.... #...# .###.', D: '###.. #..#. #...# #...# #...# #..#. ###..',
  E: '##### #.... #.... ####. #.... #.... #####', F: '##### #.... #.... ####. #.... #.... #....',
  G: '.###. #...# #.... #.### #...# #...# .####', H: '#...# #...# #...# ##### #...# #...# #...#',
  I: '### .#. .#. .#. .#. .#. ###', J: '..### ...#. ...#. ...#. #..#. #..#. .##..',
  K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#', L: '#.... #.... #.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', N: '#...# ##..# ##..# #.#.# #..## #..## #...#',
  O: '.###. #...# #...# #...# #...# #...# .###.', P: '####. #...# #...# ####. #.... #.... #....',
  Q: '.###. #...# #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #.#.. #..#. #...#',
  S: '.#### #.... #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
  U: '#...# #...# #...# #...# #...# #...# .###.', V: '#...# #...# #...# #...# #...# .#.#. ..#..',
  W: '#...# #...# #...# #.#.# #.#.# #.#.# .#.#.', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '##### ....# ...#. ..#.. .#... #.... #####',
  a: '..... ..... .###. ....# .#### #...# .####', b: '#.... #.... ####. #...# #...# #...# ####.',
  c: '..... ..... .###. #.... #.... #.... .###.', d: '....# ....# .#### #...# #...# #...# .####',
  e: '..... ..... .###. #...# ##### #.... .###.', f: '..## .#.. #### .#.. .#.. .#.. .#..',
  g: '..... ..... .#### #...# #...# #...# .#### ....# .###.', h: '#.... #.... ####. #...# #...# #...# #...#',
  i: '# . # # # # #', 'ı': '. . # # # # #', j: '..# ... ..# ..# ..# ..# ..# #.# .#.',
  k: '#... #... #..# #.#. ##.. #.#. #..#', l: '#. #. #. #. #. #. .#',
  m: '..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#', n: '..... ..... ####. #...# #...# #...# #...#',
  o: '..... ..... .###. #...# #...# #...# .###.', p: '..... ..... ####. #...# #...# #...# ####. #.... #....',
  q: '..... ..... .#### #...# #...# #...# .#### ....# ....#', r: '.... .... #.## ##.. #... #... #...',
  s: '..... ..... .#### #.... .###. ....# ####.', t: '.#.. .#.. #### .#.. .#.. .#.. ..##',
  u: '..... ..... #...# #...# #...# #...# .####', v: '..... ..... #...# #...# #...# .#.#. ..#..',
  w: '..... ..... #...# #...# #.#.# #.#.# .#.#.', x: '..... ..... #...# .#.#. ..#.. .#.#. #...#',
  y: '..... ..... #...# #...# #...# #...# .#### ....# .###.', z: '..... ..... ##### ...#. ..#.. .#... #####',
  0: '.###. #...# #..## #.#.# ##..# #...# .###.', 1: '.#. ##. .#. .#. .#. .#. ###',
  2: '.###. #...# ....# ...#. ..#.. .#... #####', 3: '####. ....# ....# .###. ....# ....# ####.',
  4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.',
  6: '.###. #.... #.... ####. #...# #...# .###.', 7: '##### ....# ...#. ..#.. .#... .#... .#...',
  8: '.###. #...# #...# .###. #...# #...# .###.', 9: '.###. #...# #...# .#### ....# ....# .###.',
  ' ': '... ... ... ... ... ... ...', '.': '. . . . . . #', ',': '.. .. .. .. .. .# .# #.',
  ':': '. . # . . # .', ';': '.. .. .# .. .. .# .# #.', '!': '# # # # # . #',
  '?': '.###. #...# ....# ...#. ..#.. ..... ..#..', '-': '.... .... .... #### .... .... ....',
  '+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....', '×': '..... #...# .#.#. ..#.. .#.#. #...# .....',
  '/': '....# ....# ...#. ..#.. .#... #.... #....', '(': '.# #. #. #. #. #. .#', ')': '#. .# .# .# .# .# #.',
  '%': '##..# ##.#. ...#. ..#.. .#... .#.## #..##', "'": '# # . . . . .', '"': '#.# #.# ... ... ... ... ...',
  '=': '..... ..... ##### ..... ##### ..... .....', '<': '...# ..#. .#.. #... .#.. ..#. ...#',
  '>': '#... .#.. ..#. ...# ..#. .#.. #...', '[': '## #. #. #. #. #. ##', ']': '## .# .# .# .# .# ##',
  '·': '. . . # . . .', '–': '..... ..... ..... ##### ..... ..... .....', '|': '# # # # # # #',
  '*': '..... #.#.# .###. ##### .###. #.#.# .....', '_': '..... ..... ..... ..... ..... ..... #####',
};
// Acentos: pontos relativos à coluna do meio; nas minúsculas ficam nas linhas -1 e 0 (a linha 1
// fica de folga), nas maiúsculas nas linhas -3 e -2. A cedilha fica embaixo, nas linhas 7 e 8.
const ACENTOS = {
  agudo: [[1, 0], [0, 1]], grave: [[-1, 0], [0, 1]], circ: [[0, 0], [-1, 1], [1, 1]],
  til: [[-1, 0], [0, 0], [2, 0], [-2, 1], [1, 1]], cedilha: [[0, 7], [-1, 8], [0, 8]],
};
const COMPOSTOS = {
  'á': 'a agudo', 'à': 'a grave', 'â': 'a circ', 'ã': 'a til', 'é': 'e agudo', 'ê': 'e circ',
  'í': 'ı agudo', 'ó': 'o agudo', 'ô': 'o circ', 'õ': 'o til', 'ú': 'u agudo', 'ç': 'c cedilha',
  'Á': 'A agudo', 'À': 'A grave', 'Â': 'A circ', 'Ã': 'A til', 'É': 'E agudo', 'Ê': 'E circ',
  'Í': 'I agudo', 'Ó': 'O agudo', 'Ô': 'O circ', 'Õ': 'O til', 'Ú': 'U agudo', 'Ç': 'C cedilha',
};
const FONTE_TOPO = 3;        // linhas acima da altura das maiúsculas (para os acentos)
const FONTE_ALTURA = 12;     // da linha -3 à 8
const FONTE_LINHA = 11;      // distância entre linhas de um texto quebrado

const _glifos = new Map();
function lerGlifo(ch) {
  if (_glifos.has(ch)) return _glifos.get(ch);
  let g;
  if (COMPOSTOS[ch]) {
    const [base, acento] = COMPOSTOS[ch].split(' ');
    const b = lerGlifo(base);
    const pts = b.pts.slice(), cx = Math.floor((b.w - 1) / 2);
    const maiuscula = base === base.toUpperCase() && base !== 'ı';
    for (const [dx, dy] of ACENTOS[acento]) {
      if (acento === 'cedilha') pts.push([cx + dx, dy]);
      else pts.push([cx + dx, dy + (maiuscula ? -3 : -1)]);
    }
    g = { w: b.w, pts };
  } else {
    const fonte = GLIFOS[ch] !== undefined ? GLIFOS[ch] : GLIFOS['?'];
    const linhas = fonte.split(' ');
    const pts = [];
    linhas.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === '#') pts.push([x, y]); });
    g = { w: linhas[0].length, pts };
  }
  _glifos.set(ch, g);
  return g;
}

/** Largura do texto em pixels, na escala 1. */
function larguraTexto(txt) {
  let w = 0;
  for (const ch of String(txt)) w += lerGlifo(ch).w + 1;
  return Math.max(0, w - 1);
}

const _textos = new Map();
function imagemTexto(txt, cor, sombra) {
  const chave = cor + '|' + (sombra || '') + '|' + txt;
  let cv = _textos.get(chave);
  if (cv) return cv;
  if (_textos.size > 700) _textos.clear();
  const w = larguraTexto(txt) + 2, h = FONTE_ALTURA + 1;
  cv = document.createElement('canvas'); cv.width = Math.max(1, w); cv.height = h;
  const g = cv.getContext('2d');
  const pintar = (c, ox, oy) => {
    g.fillStyle = c; let x = 0;
    for (const ch of String(txt)) {
      const gl = lerGlifo(ch);
      for (const [px, py] of gl.pts) g.fillRect(x + px + ox, py + FONTE_TOPO + oy, 1, 1);
      x += gl.w + 1;
    }
  };
  if (sombra) pintar(sombra, 1, 1);
  pintar(cor, 0, 0);
  _textos.set(chave, cv);
  return cv;
}

/**
 * Escreve um texto na tela. y é o topo das maiúsculas.
 * op.alinhar: 'e' (padrão), 'c' ou 'd'; op.sombra: cor da sombra ou false; op.escala: inteiro.
 */
function escrever(txt, x, y, cor, op = {}) {
  txt = String(txt);
  if (!txt) return 0;
  const esc = op.escala || 1;
  const sombra = op.sombra === undefined ? '#140f1c' : op.sombra;
  const cv = imagemTexto(txt, cor, sombra);
  const w = larguraTexto(txt) * esc;
  let x0 = x;
  if (op.alinhar === 'c') x0 = x - Math.floor(w / 2);
  else if (op.alinhar === 'd') x0 = x - w;
  ctx.drawImage(cv, Math.round(x0), Math.round(y - FONTE_TOPO * esc), cv.width * esc, cv.height * esc);
  return w;
}

/** Quebra o texto em linhas que cabem na largura dada (pixels, escala 1). */
function quebrarTexto(txt, largura) {
  const linhas = [];
  for (const par of String(txt).split('\n')) {
    let atual = '';
    for (const pal of par.split(' ')) {
      const tent = atual ? atual + ' ' + pal : pal;
      if (larguraTexto(tent) <= largura || !atual) atual = tent;
      else { linhas.push(atual); atual = pal; }
    }
    linhas.push(atual);
  }
  return linhas;
}

/** Escreve um parágrafo quebrado; devolve o y logo abaixo da última linha. */
function escreverBloco(txt, x, y, largura, cor, op = {}) {
  const linhas = quebrarTexto(txt, largura);
  linhas.forEach((l, i) => escrever(l, x, y + i * FONTE_LINHA, cor, op));
  return y + linhas.length * FONTE_LINHA;
}
