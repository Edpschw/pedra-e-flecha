// Personagens de Pedra e Flecha. A animação lê os relógios de jogo e nunca consome o sorteio da partida.
// As figuras têm o mesmo ponto de apoio das originais, inclusive nas fichas e no mapa.
(() => {
  'use strict';

  // Os dígitos escolhem os tons da rampa local. As letras são materiais que atravessam as rampas.
  const tinta = {
    '#': 'contorno0', A: 'ouro2', B: 'ouro3', C: 'ouro4', D: 'ouro0',
    R: 'verm2', r: 'verm0', V: 'verm3', G: 'gob3', W: 'osso3', E: 'osso1',
    F: 'gelo4', I: 'gelo2', i: 'gelo0', T: 'terra2', t: 'terra0', M: 'pedra4', m: 'pedra1',
  };
  function selo(s, x, y, rampa, linhas) {
    linhas.forEach((linha, l) => {
      for (let c = 0; c < linha.length; c++) {
        const k = linha[c];
        if (k !== '.') s.px(x + c, y + l, tinta[k] || tomItem(rampa, +k));
      }
    });
  }

  // Quadros gerados sob demanda. Só quem recebe um golpe ou gelo precisa das máscaras correspondentes.
  function vistas(s) {
    const a = { w: s.w, h: s.h, n: s.canvas() };
    let esquerda;
    for (const [nome, modo] of [['e', 'n'], ['b', 'b'], ['be', 'b'], ['g', 'g'], ['ge', 'g']]) {
      Object.defineProperty(a, nome, { configurable: true, get() {
        const base = nome.endsWith('e') ? (esquerda ||= s.espelho()) : s;
        const imagem = base.canvas(modo);
        Object.defineProperty(a, nome, { value: imagem });
        return imagem;
      } });
    }
    return a;
  }
  function serie(n, criar) {
    const lista = [];
    for (let i = 0; i < n; i++) Object.defineProperty(lista, i, { configurable: true, get() {
      const pose = vistas(criar(i).contorno());
      Object.defineProperty(lista, i, { value: pose });
      return pose;
    } });
    return lista;
  }

  // Oito posições de uma passada, alternando apoio, projeção e passagem.
  const balanco = [0, 1, 2, 1, 0, -1, -2, -1];
  const elevacao = [0, 2, 2, 1, 1, 0, 0, 0];
  const ombro = [0, 1, 1, 0, 0, -1, -1, 0];
  function passos(s, q, meio, largura, base, topo, mat, estilo = '', parado = false) {
    for (const lado of [-1, 1]) {
      const f = (q + (lado > 0 ? 4 : 0)) % 8;
      const x = meio + lado * largura + (parado ? 0 : balanco[f]);
      const y = base - (parado ? 0 : elevacao[f]);
      const alto = Math.min(y - 2, topo + 1);
      s.ret(x - 2, alto - 2, 4, y - alto + 2, 'pelo0');
      s.ret(x - 2, alto, 4, y - alto, mat + '1');
      s.ret(x - 2, alto, 3, y - alto - 1, mat + '2');
      s.ret(x - 2, y - 1, 5, 1, mat + '1');
      s.ret(x - 2, y, 5, 1, mat + '0');
      s.ret(x, y - 1, 2, 1, mat + '3');
      if (estilo) s.ret(x - 2, alto, 4, 1, estilo === 'botas' ? 'terra0' : mat + '3');
      if (estilo === 'grevas') s.ret(x - 1, alto - 1, 2, 2, 'ouro2');
    }
  }
  function braco(s, x, y, rampa) {
    selo(s, x - 2, y - 2, rampa, ['.10.', '1320', '1220', '.10.']);
  }

  function cabeca(s, L, y, pisca) {
    const r = L.raca, c = L.construcao, g = L.guerra, elmo = L.eq.elmo;
    const pele = r === 'meioorc' ? 'oliva' : 'pele';
    const alto = L.nivel >= 5, olhos = pisca ? '012t222t1' : '012#322#1';
    if (r === 'elfo') selo(s, 9, y + 8, 'ouro', ['.231', '.321', '.221', '1221', '120.', '12..', '21..', '2...', '1...']);
    if (r === 'meioorc') selo(s, 10, y + 10, pele, ['.112223331.', '122#2322#21', pisca ? '12222322221' : '122#2322#21', '.212333221.', '.22W000W21.', '..1222221..', '...00000...']);
    else {
      selo(s, 12, y + 9, pele, ['012222221', '012333321', olhos, pisca ? '012333331' : '012#333#1', '.1223222.', '..11221..']);
      if (r === 'humano') selo(s, 11, y + 10, 'terra', ['12.......', '01.......', '01.......', '.012....1', '..1210011', '...01110.']);
      if (r === 'anao') selo(s, 11, y + 12, 'laranja', ['11........1', '021.1331132', '.2132122110', '.121010110.', '..2112211..', '..11A1A01..', '...20.10...']);
      if (r === 'gnomo') {
        seloBarba(s, y);
        s.ret(16, y + 12, 3, 2, 'cobre2'); s.px(16, y + 12, 'cobre3');
      }
    }
    if (r === 'elfo' || r === 'gnomo' || r === 'meioorc') {
      const x = r === 'elfo' ? 6 : 8;
      s.poli([[x, 9 + y], [13, 11 + y], [13, 15 + y]], pele + '2');
      s.lin(x, 9 + y, 12, 11 + y, pele + '3');
      s.px(11, y + 12, pele + '1'); s.px(11, y + 14, 'ouro3');
    }
    if (elmo || g === 'guerreiro' || g === 'patrulheiro' || g === 'clerigo') {
      const capuz = elmo ? elmo.base === 'capuz' : g === 'patrulheiro';
      const mat = elmo ? rampaItem(elmo.r) : capuz ? 'grama' : g === 'clerigo' ? 'osso' : 'pedra';
      if (capuz) {
        selo(s, 9, y + 3, mat, [
          '..122221.....', '.133322221...', '12322233221..', '122233222321.', '012321111221.',
          '.1211tttt011.', '.121t........', '.121.........', '.121.........', '.11..........', '.01..........',
        ]);
        if (alto) s.lin(10, y + 6, 7, y + 3, 'ouro3');
      } else {
        selo(s, 10, y + 3, mat, [
          '....1211....', '..13433221..', '.1343322221.', '.2433222121.',
          '12332221A110', '11111DDD1110', '0A2222332221', '011......1..', '.11......0..',
        ]);
        if (g === 'clerigo' && !elmo) selo(s, 15, y + 4, mat, ['.A.', 'ABA', '.A.']);
        if (elmo && elmo.base === 'chifres') {
          selo(s, 7, y + 2, 'osso', ['3...............3', '32.............23', '231...........132', '.231.........132.', '..21.........12..']);
        }
        if (alto && !elmo && g === 'guerreiro') selo(s, 9, Math.max(1, y), 'verm', ['..233221.', '.23211121', '22....1A1', '1......A.']);
      }
      if (elmo && elmo.r >= 2) seloGema(s, 16, y + 6, elmo.r === 3 ? 'ouro' : 'gelo');
    } else if (g === 'mago') {
      // Em poses mais altas só se dobra a ponta. A aba nunca encobre os olhos.
      const chapeu = [
        '.....111111......','......122211.....','.......122210....','......12212210...',
        '.....122A12110...','.....121B11110...','....01111111100..','...0DAAAAADDDDD0.',
        '.1222221111111110','00000000000000000',
      ];
      selo(s, 7, Math.max(1, y+1), 'gelo', chapeu.slice(Math.max(0, -y)));
      if (alto) s.px(17, y + 4, 'ouro4');
    } else if (c === 'arquiteto') {
      selo(s, 9, y + 4, 'roxo', [
        '...333332....', '.234333222A..', '2333333222BA.', '12222222111A1', '.11111100000.', '..000000000..',
      ]);
    } else {
      // O aprendiz leva uma pena presa à tira da boina. O capacete do mestre tem uma nervura metálica.
      if (!c) selo(s, 8, y + 2, 'laranja', [
        'F.............', 'IF..1221......', '.IF1233221....', '.2I33222221...',
        '.12332222221..', '..1211111111..', '..1DDADDDDDD..', '.1233332222221', '..00000000000.',
      ]);
      else selo(s, 9, y + 3, c === 'engenheiro' ? 'cobre' : 'ouro', [
        '.....132.....', '...1333211...', '..134232221..', '.13322322221.',
        '.13222322221.', '.12222322211.', '2333333333221', '1111111111110',
      ]);
    }
    if (c === 'engenheiro') seloOculos(s, y);
  }
  function seloBarba(s, y) {
    selo(s, 12, y + 13, 'osso', ['22.....22', '1233.3321', '.1222221.', '..23221..', '...12....']);
  }
  function seloOculos(s, y) {
    selo(s, 11, y + 5, 'cobre', ['..000.000.', '00F310F310', '.0Ii10Ii10', '..000.000.']);
  }
  function seloGema(s, x, y, rampa) {
    selo(s, x - 1, y - 1, rampa, ['.3.', '341', '.1.']);
  }

  function ferramenta(s, L, y, q, atacar, obra) {
    const g = obra ? '' : L.guerra, arma = L.eq.arma;
    const mat = arma ? rampaItem(arma.r) : g === 'mago' ? 'gelo' : g === 'clerigo' ? 'ouro' : 'pedra';
    const mao = L.construcao === 'pedreiro' ? 'terra' : L.raca === 'meioorc' ? 'oliva' : 'pele';
    const f = atacar + 1; // 0 em repouso, 1 a 4 no golpe
    const ax = [23, 22, 24, 24, 23][f], ay = 18 + Math.min(y, 2) + [ombro[q], -2, 0, 1, 0][f];
    const pesada = arma && arma.base === 'pesada';
    s.lin(20, 16 + y, ax, ay, 'terra0'); s.lin(20, 17 + y, ax, ay + 1, 'terra1');
    if (g === 'patrulheiro') {
      const arco = arma ? mat : 'terra', aberto = f === 1 || f === 2;
      const x = ax + (aberto ? 2 : 0), corda = aberto ? x - 6 : x;
      s.lin(corda, ay, x, ay - 9, 'osso2'); s.lin(corda, ay, x, ay + 8, 'osso2');
      for (const k of [-1, 1]) {
        s.lin(x, ay + k * 9, x + 4, ay + k * 4, arco + '1');
        s.lin(x, ay + k * 8, x + 3, ay + k * 4, arco + '3');
        s.lin(x + 3, ay + k * 4, x + 3, ay, arco + '2');
        s.px(x, ay + k * 9, 'ouro3');
      }
      if (f === 1) { s.lin(corda, ay, 29, ay, 'osso2'); s.px(30, ay, 'osso3'); }
    } else if (g === 'mago') {
      const x = ax + (f === 2 ? 3 : 1), y0 = Math.max(4, ay - 11);
      s.lin(22, 27, x, y0, 'terra1'); s.lin(23, 27, x + 1, y0, 'terra3');
      selo(s, x - 3, y0 - 3, mat, ['...3...', '..342..', 'B.432.B', 'A.322.A', '.A11.A.', '..AAA..', '...D...']);
      if (f) { s.px(x + 4, y0 - 3, 'gelo4'); s.px(x - 3, y0 - 4, 'ouro4'); }
    } else {
      const espada = g === 'guerreiro', maca = g === 'clerigo';
      const dx = [2, 1, 6, 6, 4][f], dy = [-9, -10, -5, 2, -6][f];
      const x = ax + dx, y0 = Math.max(4, ay + dy);
      if (espada) {
        const nx = [1, 1, 0, 0, 1][f], ny = [0, 0, 1, 1, 1][f];
        const bx = ax + Math.round(dx / 4), by = ay + Math.round(dy / 4);
        const tx = Math.min(30, x + 1), ty = Math.max(1, y0 - (dy < -5 ? 3 : 0));
        s.lin(ax, ay, bx, by, 'terra2');
        s.lin(bx + nx, by + ny, tx, ty, mat + '1');
        s.lin(bx, by, tx, ty, mat + '3');
        s.lin(bx - nx, by - ny, tx, ty, tomItem(mat, 4));
        s.lin(bx - nx * 2, by - ny * 2, bx + nx * 2, by + ny * 2, 'ouro2');
        s.px(tx, ty, 'ouro4'); s.px(ax - 1, ay + 3, 'ouro3');
      } else {
        s.lin(ax, ay, Math.min(x,28), y0, 'terra3'); s.lin(ax + 1, ay + 1, Math.min(x+1,29), y0, 'terra1');
        const xc = Math.min(27, x);
        if (maca) selo(s, xc - 3, y0 - 3, mat, ['...4...', '.23431.', '1343321', 'A33221A', '.22211.', '..1A1..']);
        else if (dy >= 0) selo(s, xc - 1, y0 - 3, mat, ['.43.', '4321', '3321', 'A11D', '4321', '3321', '.21.']);
        else seloMartelo(s, xc, y0, mat, pesada || L.construcao === 'pedreiro');
      }
    }
    braco(s, ax, ay, mao);
    if (arma && arma.r >= 2) s.px(ax, ay - 2, 'ouro4');
  }
  function seloMartelo(s, x, y, mat, grande) {
    selo(s, x - 3, y - 2, mat, ['433A433', '332D322', '222D221', '111A111']);
    if (grande) { s.ret(x - 4, y - 2, 1, 4, mat + '3'); s.ret(x + 4, y - 2, 1, 4, mat + '1'); }
  }
  function fig(L, q, ataque = -1, parado = false, obra = false) {
    const s = new Spr(32, 32), R = RACA_ARTE[L.raca] || RACA_ARTE.humano;
    const { guerra: g, construcao: c, eq, nivel: n } = L;
    const [mat, tom] = g ? ROUPA_GUERRA[g] : c ? ROUPA_OBRA[c] : ['gelo', 1];
    const comCapa = n >= 4 && g, dourado = n >= 5;
    const y = R.dy + (ataque !== -1 ? [-1, 0, 1, 0][ataque] : parado ? (q === 1 ? -1 : 0) : (q % 4 === 2 ? -1 : 0));
    const vento = balanco[q] - (parado ? 0 : 2);
    if (comCapa) {
      const [pano, dobra] = CAPA_GUERRA[g];
      s.poli([[11, 14+y], [19, 16+y], [15, 26], [6+vento, 27], [9, 20+y]], pano);
      s.lin(11, 16+y, 8+vento, 25, dobra);
      s.lin(7+vento, 26, 13, 25, dourado ? 'ouro2' : dobra);
    }
    if (c === 'arquiteto') {
      s.lin(8, 10+y, 13, 23+y, 'gelo2'); s.lin(9, 10+y, 14, 23+y, 'gelo3'); s.ret(7, 9+y, 3, 2, 'osso3');
    }
    passos(s, q, 16, 3, 28, 22 + R.dy, eq.botas ? rampaItem(eq.botas.r) : 'terra', eq.botas?.base, parado || ataque >= 0);
    bola(s, 16, 19+y, R.larg+1, 5.5, mat, tom);
    if (g === 'mago' || g === 'clerigo') {
      s.poli([[11, 18+y], [21, 18+y], [24, 26], [9, 26]], mat+tom);
      s.lin(10, 25, 22, 25, dourado ? 'ouro3' : 'ouro1'); s.lin(19, 18+y, 19, 24, 'ouro2');
    } else if (!g && c !== 'arquiteto') {
      s.ret(12, 17+y, 8, 7, 'terra2'); s.ret(12, 16+y, 8, 1, 'terra4');
      s.lin(13, 16+y, 19, 22+y, 'terra1'); s.px(13, 18+y, 'ouro3');
    } else if (c === 'arquiteto' && !g) s.ret(14, 16+y, 4, 7, 'osso3');
    if (comCapa && g === 'guerreiro') bola(s, 16, 18+y, 5.5, 4, 'pedra', 3);
    if (g === 'patrulheiro' || g === 'guerreiro') s.lin(12, 15+y, 19, 22+y, 'terra1');
    if (eq.armadura) corpoItem(s, eq.armadura, y, R.larg+1);
    const f = Math.min(24, 21+y);
    s.ret(10, f, 12, 2, 'terra0'); s.ret(15, f, 3, 2, 'ouro2'); s.px(15, f, 'ouro4');
    if (g === 'clerigo') s.ret(16, 17+y, 1, 3, 'ouro2');
    if (c === 'engenheiro') s.px(11, f, 'cobre3');
    if (c === 'pedreiro' && !g) selo(s, 5, 12+y, 'pedra', ['.444443.', '43333221', '32232221', '22222221', '11111110']);
    const br = 18+y-ombro[q];
    ombreira(s, 10, br, eq.armadura ? rampaItem(eq.armadura.r) : comCapa ? 'pedra' : mat, dourado);
    braco(s, 9, br+3, c === 'pedreiro' ? 'terra' : R.pele);
    if (g === 'guerreiro') selo(s, 4, br-3, 'verm', [
      '..AAAAA..', 'AA33322AA', 'A322A221D', 'A22ABA21D', 'A2ABBBA1D', '.A21A11D.', '..A111D..', '...AAD...',
    ]);
    cabeca(s, L, y, parado && q === 2);
    if (eq.amuleto) {
      const gema = rampaItem(eq.amuleto.r);
      amuletoItem(s, eq.amuleto, y+1);
      seloGema(s, 16, 18+y, gema);
      if (eq.amuleto.base === 'pingente') s.px(16, 20+y, gema+'2');
      if (eq.amuleto.base === 'talisma') s.ret(15, 19+y, 3, 1, 'ouro2');
    }
    ferramenta(s, L, y, q, ataque, obra);
    return s;
  }
  function ombreira(s, x, y, mat, ouro) {
    selo(s, x - 3, y - 3, mat, ['..32..', '.43321', '433221', '332211', ouro ? 'BAAAAD' : '211100']);
  }
  const aparencias = new Map();
  window.arteHeroi = function (L) {
    const a = { raca: L.raca || 'humano', nivel: L.nivel || 1, guerra: L.guerra || '', construcao: L.construcao || '', eq: L.eq || {} };
    const chave = [a.raca, a.nivel, a.guerra, a.construcao, ...['elmo', 'armadura', 'botas', 'amuleto', 'arma'].map(k => a.eq[k] ? a.eq[k].base+a.eq[k].r : '')].join('|');
    if (!aparencias.has(chave)) {
      if (aparencias.size >= 48) aparencias.delete(aparencias.keys().next().value);
      const ciclo = serie(8, q => fig(a, q));
      aparencias.set(chave, {
        ciclo, anda: [ciclo[0], ciclo[2], ciclo[4], ciclo[6]],
        repouso: serie(3, q => fig(a, q, -1, true)),
        ataca: serie(4, q => fig(a, 0, q, true)),
        martelo: serie(2, q => fig(a, 0, q*2, true, true)),
      });
    }
    return aparencias.get(chave);
  };
  ARTE.mestre = arteHeroi({ raca: 'humano', nivel: 1 });

  // A silhueta e o equipamento indicam o papel de cada monstro mesmo nas ondas mais cheias.
  function goblin(s, q, y, f) {
    const agita = ombro[q];
    passos(s, q, 16, 3, 28, 23, 'terra');
    s.poli([[12, 16+y], [9, 16+y], [3, 18+y+agita], [7, 18+y+agita], [4, 20+y+agita], [12, 19+y]], 'verm2');
    selo(s, 10, 15+y, 'terra', [
      '..RRRRRrr..', '.rVVVRRRRr.', '22rRRRrrr21', 'T322rT2111t', '2211T01111t', '00ttAAAttt0', '12ttADAtt1.', '.220000011.',
    ]);
    braco(s, 10+agita, 21+y-agita, 'gob');
    const x = 15 + (f === 2 ? 1 : 0);
    for (const k of [-1, 1]) {
      s.poli([[x+4*k, 9+y], [x+12*k, 6+y+agita], [x+9*k, 12+y], [x+4*k, 15+y]], 'gob1');
      s.lin(x+4*k, 9+y, x+11*k, 7+y+agita, 'gob3');
      s.lin(x+6*k, 11+y, x+9*k, 9+y, 'gob0');
    }
    s.px(x-9, 12+y, 'ouro3'); s.px(x-9, 13+y, 'ouro2');
    selo(s, x-5, 5+y, 'gob', [
      '.....22.....', '...2333321..', '..332222221.', '.3322222221.', '132111222111',
      '1220##020##0', '1221#B020B#1', '122211232111', '.1222222121.', '..11W000W1..', '...112221...', '....0000....',
    ]);
    const pontaX = [25+agita, 23, 29, 28, 27][f], pontaY = [6+y, 3, 17, 21, 12][f];
    const hx = [22, 21, 25, 24, 23][f], hy = 20+y;
    s.lin(2*hx-pontaX, Math.min(28, 2*hy-pontaY), pontaX, pontaY, 'terra0');
    s.lin(hx, hy, pontaX, pontaY, 'terra4');
    if (f === 2 || f === 3) selo(s, pontaX-2, pontaY-2, 'pedra', ['.2..','A43.','A432','.1..']);
    else seloPonta(s, pontaX, pontaY);
    s.lin(19, 17+y, hx, hy, 'gob1'); s.lin(19, 18+y, hx, hy+1, 'gob2');
    braco(s, hx, hy, 'gob');
    return s;
  }
  function seloPonta(s, x, y) {
    selo(s, x-2, y-2, 'pedra', ['..4..', '.431.', '43221', '.321.', '..A..', '.RR..']);
  }
  function lobo(s, q, y, f) {
    const salto = f === 2 ? -3 : q === 2 || q === 6 ? -1 : 0;
    const cintura = 18 + y + salto;
    // As quatro patas não se cruzam ao mesmo tempo. O par de trás empurra antes da passada dianteira.
    for (const [x, defasagem, tom] of [[10, 2, 1], [19, 4, 1], [9, 6, 2], [20, 0, 2]]) {
      const i = (q + defasagem) % 8, a = balanco[i], pe = 28 - elevacao[i] + salto;
      const k = x + a*2 + (f === 2 && x > 12 ? 3 : 0);
      const joelho = x + (x < 12 ? 2 : -1) + a;
      linGrossa(s, x, cintura, joelho, cintura+5, 'pelo'+tom, 2);
      s.lin(joelho, cintura+5, k, pe-1, 'pelo'+tom);
      s.lin(joelho+1, cintura+5, k+1, pe-1, 'pelo'+(tom-1));
      s.ret(k, pe-1, 3, 1, 'pelo3'); s.ret(k, pe, 3, 1, 'pelo0');
    }
    const cauda = cintura - 5 + balanco[q];
    s.poli([[10,cintura], [5,cauda+1], [2,cauda-3], [1,cauda+2], [4,cauda+6], [9,cintura+3]], 'pelo1');
    s.lin(2, cauda-2, 4, cauda+2, 'pelo4'); s.lin(4, cauda+2, 8, cintura, 'pelo3');
    selo(s, 6, cintura-5, 'pelo', [
      '...........34..', '..333323333433..', '.33222222323232.', '332222212211221.', '322212111111111.', '221111110111210.',
      '21110122223331.', '11222133433321.', '.012233332221..', '...11100001....',
    ]);
    const frente = cintura - (f === 2 || f === 3 ? 10 : 13);
    selo(s, 16, frente, 'pelo', [
      '..4.....3......', '..43...23......', '..42323213.....', '..31222122.....', '.332211213.....', '32221111123....',
      '.33111##124....', '3322110B#234...', '.321112334443##', '32112234334433.', '.22233430rrr0..', '222333431111...',
      '.233434221.....', '..234421.......', '...2331........', '...121.........',
    ]);
    if (f === 2 || f === 3) {
      s.ret(25, frente+10, 5, 3, 'verm0'); s.px(27, frente+11, 'verm3');
      s.ret(25, frente+13, 5, 1, 'pelo3'); s.px(28, frente+10, 'osso3'); s.px(26, frente+12, 'osso3');
    }
    return s;
  }
  function orc(s, q, y, f) {
    passos(s, q, 15, 4, 28, 23, 'terra');
    selo(s, 7, 10+y, 'oliva', [
      '..2222222333221...', '.332222223322221..', '33222222222222111.', '322T22221222222T1.',
      '221tT232122322Tt11', '21..tT2211222Tt111', '21..1tT11112Tt11..', '....11tT222Tt111..',
      '...1111tT2Tt2111..', '..222111tAt11111..', '..1221111101111...', '..tttttAAAttttt...', '..TtTTtADAtTTtt...', '..tttttAAAttttt...',
    ]);
    const x = 8 - ombro[q];
    ombreira(s, x, 14+y, 'pedra', false);
    s.lin(x-1, 9+y, x, 12+y, 'osso3'); s.px(x-4, 12+y, 'pedra4');
    s.ret(x-2, 16+y, 4, 5, 'oliva1'); s.ret(x-2, 16+y, 2, 5, 'oliva3');
    braco(s, x, 22+y, 'oliva'); s.ret(x-2, 19+y, 5, 2, 'pedra1'); s.px(x-1, 19+y, 'pedra4');
    selo(s, 8, 2+y, 'oliva', [
      '.......VRR.....', '......VRRr.....', '....3322221....', '...332222221...',
      '232222122222103', '.1120002200011.', '..12#R#21#R#1..', '...2321222121..', '...2210000111..',
      '...22W####W11..', '...12W2222W11..', '....11222211...', '.....100001....',
    ]);
    s.ret(21, 15+y, f === 2 ? 4 : 3, 5, 'oliva2'); s.ret(21, 15+y, 2, 3, 'oliva3');
    porrete(s, [26, 23, 28, 28, 27][f], [8+y, 6, 17, 22, 13][f], 22+(f===2?2:0), 19+y, 'oliva', false);
    return s;
  }
  function porrete(s, x, y, maoX, maoY, pele, grande) {
    linGrossa(s, maoX, maoY+2, x, y, 'terra1', grande ? 4 : 2);
    s.lin(maoX-1, maoY+1, x-1, y, 'terra3');
    if (grande) selo(s, x-5, y-7, 'pedra', [
      '.....W.....', '....WMm....', '..2333331..', '.343322221.', '.A3332222A.',
      'W333221111W', 'm322211110m', '.222111110.', '.AAAAAAADD.', '..2111110..', '....TTt....',
    ]);
    else selo(s, x-3, y-5, 'terra', ['...W...', '...M...', '.34331.', 'M33221M', '.32211.', '.2M111.', '..mmm..', '..210..']);
    braco(s, maoX, maoY, pele);
  }
  function esqueleto(s, q, y, f) {
    const giro = ombro[q];
    for (const k of [-1,1]) {
      const x = 16+3*k + giro*k, base = 28-elevacao[(q+(k===1?4:0))%8];
      s.lin(16+2*k, 20+y, x, base-1, 'osso2'); s.lin(16+3*k, 20+y, x+1, base-1, 'osso1');
      s.ret(x-1, base, 4, 1, 'osso2'); s.px(x, base-3, 'osso3');
    }
    selo(s, 11, 13+y, 'osso', [
      '...00r00...', '..rrRRRrr..', '.23222221..', '..0032100..', '..2323221..', '..0121100..', '..2222211..', '..0AAAR10..', '..1222110..',
    ]);
    const espadaX = [26+balanco[q],24,30,30,28][f], espadaY = [9+y,4,15,21,11][f];
    s.lin(20, 14+y, 23, 18+y, 'osso2');
    s.lin(23, 18+y, espadaX, espadaY, 'gelo4'); s.lin(24, 18+y, espadaX, espadaY+1, 'pedra3');
    s.lin(21, 17+y, 25, 18+y, 'ouro2'); s.ret(22, 19+y, 3, 2, 'osso2');
    const x = 11+giro;
    bola(s, x, 19+y, 7, 7, 'pedra', 2);
    anel(s, x, 19+y, 6, 6, 'pedra4');
    bola(s, x, 19+y, 5, 5, 'terra', 1);
    s.ret(x-1, 14+y, 2, 10, 'terra2'); s.ret(x-5, 18+y, 10, 2, 'terra2');
    bola(s, x, 19+y, 2.5, 2.5, 'pedra', 3);
    seloGema(s, x, 19+y, 'verm');
    selo(s, 11, 3+y, 'osso', [
      '...333321..', '..33322321.', '.3333213221', '13332222221', '13322222211', '122###21###',
      '122#R#21#R#', '.1210020101', '..1221#121.', '..02121211.', '...100000..', '...112121..',
    ]);
    return s;
  }
  function xama(s, q, y, f) {
    const onda = balanco[q];
    s.poli([[11,16+y],[22,15+y],[25+onda,28],[7+onda,28]], 'roxo1');
    s.poli([[12,15+y],[18,16+y],[17,27],[8+onda,27]], 'roxo3');
    s.lin(14, 17+y, 13+onda, 26, 'roxo2'); s.lin(19, 16+y, 21+onda, 27, 'ouro2');
    s.ret(8+onda, 26, 16, 1, 'ouro1'); s.ret(8+onda, 27, 16, 1, 'roxo2');
    selo(s, 11, 14+y, 'roxo', ['.222222211.', '3A2323232A1', '22A23232A11', '222AAWAA111', '.211WGW110.', '..111W100..', '...10000...']);
    selo(s, 9, 2+y, 'roxo', [
      '..22221.......', '...332221.....', '....3332221...', '...333322211..', '..33222A2111..', '..3322ABA2111.',
      '.3322A000A221.', '.322A0###0A21.', '132A0#####0A21', '1230#GG##GG#01', '1320########01', '1221#######101', '.121111001110.', '..11AAAADDD1..',
    ]);
    const k = f === 2 ? -3 : ombro[q];
    if (q === 4 || f === 2) s.ret(14, 10+y, 1, 2, 'gob3');
    s.lin(7, 28, 6, 8+k, 'terra3'); s.lin(6, 28, 5, 8+k, 'terra1');
    selo(s, 2, 4+k, 'gob', ['....3....', '...343...', 'A.33432.A', 'D.13321.A', '.A.121.A.', '..AAAAA..', '...DAD...', '..R.T.R..']);
    braco(s, 7, 17+y, 'gob'); braco(s, 23+(f===2 ? 3:0), 18+y+k, 'gob');
    if (f > 0) selo(s, 23, 11+y, 'gob', ['..3..','..3..','33C33','..3..','..3..']);
    return s;
  }
  function morcego(s, q) {
    const y = [0,0,1,1,0,0,-1,-1][q], ponta = [2,4,9,15,19,16,10,6][q];
    for (const k of [-1,1]) {
      const u = k < 0 ? 15 : 16;
      const p = (a,b) => [u+k*a,b];
      const meio = Math.round((10+ponta)/2)-3;
      const borda = [p(1,11+y),p(7,meio),p(14,ponta),p(12,ponta+2),p(13,ponta+5),
        p(10,meio+5),p(8,meio+8),p(5,meio+6),p(3,15+y)];
      s.poli(borda, 'roxo2'); s.poli([borda[1],borda[4],borda[5],borda[6]], 'roxo1');
      s.lin(...borda[0],...borda[1], 'roxo4'); s.lin(...borda[1],...borda[2], 'roxo3');
      s.lin(...borda[1],...borda[6], 'roxo0'); s.lin(...borda[1],...borda[4], 'roxo0');
    }
    selo(s, 11, 5+y, 'roxo', [
      '.3......3.', '.32....23.', '.21222212.', '.22222221.', '.20####01.', '.1#V##V#1.', '.11####11.', '..1W##W1..', '...1111...', '...0..0...',
    ]);
    return s;
  }
  function ogro(s, q, y, f) {
    const drapeado = balanco[q];
    s.poli([[10,17+y],[35,17+y],[39,41],[5+drapeado,41]], 'verm1');
    s.lin(11,19+y,5+drapeado,40,'verm2'); s.lin(15,22+y,10+drapeado,39,'verm0');
    s.ret(6+drapeado,40,32-drapeado,1,'ouro1');
    for (const k of [-1,1]) {
      const x = 21+k*7+Math.sign(balanco[q])*k, base = 44-elevacao[(q+(k>0?4:0))%8];
      s.ret(x-3,34,7,base-34,'terra1'); s.ret(x-4,base-2,9,3,'terra0'); s.ret(x-3,base-2,6,1,'terra2');
      s.ret(x-3,38,7,2,'pedra1'); s.ret(x-3,38,5,1,'pedra3');
    }
    bola(s, 21, 26+y, 14, 11, 'ogro', 2);
    bola(s, 22, 30+y, 9, 6, 'ogro', 3);
    for (const k of [-1,1]) s.lin(22+10*k, 18+y, 22, 27+y, 'ouro2');
    seloGema(s,22,27+y,'verm');
    s.ret(10,33+y,24,4,'terra0'); s.ret(11,33+y,22,1,'terra2');
    selo(s, 18, 32+y, 'ouro', ['.33332.', '3211122', '32rRr12','2211121','.11111.']);
    const x = 8-ombro[q];
    bola(s,x,26+y,5,8,'ogro',2); bola(s,x-1,32+y,4,4,'ogro',3);
    s.ret(x-4,27+y,9,3,'pedra1'); s.ret(x-4,27+y,9,1,'ouro2');
    for (const k of [-1,1]) {
      const u=21+k*12;
      bola(s,u,19+y,6,5,'pedra',2); s.ret(u-5,20+y,10,2,'pedra1'); s.ret(u-5,20+y,10,1,'ouro2');
      for(const dx of [-3,0,3]) {
        s.poli([[u+dx-1,17+y],[u+dx,12+y],[u+dx+2,17+y]], 'osso2');
        s.px(u+dx,14+y,'osso3');
      }
    }
    seloRei(s,y);
    bola(s,35,26+y,4,6,'ogro',2);
    porrete(s, [41,39,41,41,41][f], [13+y,8,22,31,19][f], 36,28+y,'ogro',true);
    return s;
  }
  function seloRei(s,y) {
    selo(s,11,Math.max(1,1+y),'ogro',[
      '..........B..........','....B....ABA....B....','....AB..ABBBA..BA....','....AABAABBBAABAA....',
      '....ABBBBAAABBBAA....','....AIADARVRADAIAD...','....DDDDDDDDDDDDD....','....1333333222221....',
      '.3231222223222221332.', '.1211000012100001121.', '..110##VR#2#RV##011..','...112000222000121...',
      '...122232333232221...', '...122W31101131W21...', '...122W0######0W21...', '....12WW0rrrr0WW1....',
      '....1222222222221....','.....12233333221.....','......111222211......','........00000........',
    ]);
  }

  // O estado guarda distâncias em casas, não em quadros. Assim as passadas também desaceleram no gelo.
  const bichos = { goblin, lobo, orc, esqueleto, xama, ogro, morcego };
  for (const [tipo, pintar] of Object.entries(bichos)) {
    const w = tipo === 'ogro' ? 48 : 32, h = tipo === 'morcego' ? 24 : w;
    const ciclo = serie(8, q => pintar(new Spr(w, h), q, q % 4 === 2 ? -1 : 0, 0));
    const ataca = serie(4, q => pintar(new Spr(w, h), 0, [-1,0,1,0][q], q+1));
    ARTE.inimigos[tipo] = { w, h, ciclo, ataca, anda: [ciclo[0], ciclo[2], ciclo[4], ciclo[6]] };
  }

  // Duas elipses de contato em vez de uma sombra presa ao corpo que sobe e desce.
  function sombra(x, y, raio, alfa) {
    sombraChao(x+2, y+1, raio+2, alfa * 0.55);
    sombraChao(x, y, raio, alfa);
  }
  function poeira(x, y, t, lado) {
    const fase = t % 1, k = fase * 5;
    if (fase > 0.8) return;
    ctx.globalAlpha = 0.57 - fase * 0.67;
    ctx.fillStyle = '#f0d4a4';
    ctx.fillRect(Math.round(x-lado*k),Math.round(y-k),2,1);
    ctx.fillRect(Math.round(x+lado*(1-k)),Math.round(y-0.3*k),1,1);
    ctx.globalAlpha = 1;
  }
  function pintarMonstro(e, quadro, x, y, alpha) {
    const esq = e.lado < 0;
    ctx.globalAlpha = alpha;
    ctx.drawImage(esq ? quadro.e : quadro.n, x, y);
    if (e.flash > 0) {
      ctx.globalAlpha = alpha * Math.min(0.84, e.flash * 10);
      ctx.drawImage(esq ? quadro.be : quadro.b, x, y);
    } else if (e.lentoT > 0) {
      ctx.globalAlpha = alpha * (0.31 + 0.09 * Math.sin(state.t * 9 + e.id));
      ctx.drawImage(esq ? quadro.ge : quadro.g, x, y);
    }
    ctx.globalAlpha = 1;
  }
  window.desenharInimigo = function (e) {
    const A = ARTE.inimigos[e.tipo], def = TABELAS.INIMIGOS[e.tipo];
    const px = Math.round(cxPx(e.x)), py = Math.round(cyPx(e.y)), t = state.t;
    const ataque = e.lutando || e.atacando;
    const recarga = e.lutando ? ritmoLuta(def) : def.golpe_recarga;
    const restante = e.lutando ? e.golpeHeroiT : e.golpeT;
    const parado = e.espera > 0 || e.atordoadoT > 0;
    const conjurando = def.cura && (e.curaT < 0.14 || e.curaT > def.cura_recarga-0.16);
    const passo = e.anda * (e.tipo === 'ogro' ? 12 : 10);
    let f = -1;
    if (!parado && ataque) {
      const desde = recarga - restante;
      if (restante < 0.18) f = 0;
      else if (desde < 0.29) f = desde < 0.08 ? 1 : desde < 0.18 ? 2 : 3;
    }
    if (!parado && conjurando) f = e.curaT < 0.14 ? 0 : 1;
    const pose = f >= 0 ? A.ataca[f] : A.ciclo[ataque || parado ? 0 : Math.floor(passo)%8];
    const avanco = f === 0 ? -1 : f === 1 ? 3 : f === 2 ? 2 : 0;
    const recuo = e.flash > 0.045 ? 1 : 0;
    const dx = (avanco-recuo) * e.lado;
    const dy = (parado || ataque) && f < 0 && Math.sin(t*4+e.id) > 0.6 ? -1 : 0;
    const surge = limitar((e.y-0.5)/0.6, 0, 1);
    const y = py + 10 - A.h + dy + Math.round((1-surge)*5);
    sombra(px, py+6, A.w === 48 ? 14 : 8, 0.38*surge);
    if (!parado && !ataque && surge === 1 && (e.tipo === 'lobo' || e.tipo === 'ogro')) {
      poeira(px - e.lado * 7, py+7, passo/4, e.lado);
    }
    pintarMonstro(e, pose, px+dx-A.w/2, y, 0.24 + 0.76*surge);
    if (e.lentoT > 0) {
      pontoPx(px-6, py+4, '#bceaff'); pontoPx(px+4, py+6, '#79bef6');
      if (Math.sin(t*7+e.id)>0.42) estrelinha(px+6,py+2,'#e6f7ff');
    }
    if (conjurando) estrelinha(px-10*e.lado, y+3, '#e9ffa4');
    if (e.tipo === 'ogro' && Math.floor(t*3)%4===0) estrelinha(px-2, y+3, '#fffbe0');
  };
  window.desenharVoadores = function () {
    const A = ARTE.inimigos.morcego;
    for (const e of state.inimigos) {
      if (!e.voa) continue;
      const px = Math.round(cxPx(e.x)), py = Math.round(cyPx(e.y));
      const fase = state.t * 21 + e.id*3;
      const voo = Math.round(2*Math.sin(state.t*6+e.id) + Math.cos(fase*Math.PI/4));
      sombraChao(px+2,py+7,voo>0 ? 6 : 5,0.26);
      pintarMonstro(e, A.ciclo[Math.floor(fase)%8], px-16, py-28+voo, 1);
    }
  };

  const poseHeroi = function (h) {
    const A = arteHeroi(aparencia(perfil));
    if (h.golpeT > 0) return A.ataca[h.golpeT > 0.18 ? 0 : h.golpeT > 0.12 ? 1 : h.golpeT > 0.06 ? 2 : 3];
    if (h.andando) return A.ciclo[Math.floor(h.passo*17)%8];
    if (h.cd < 0.11 && h.cd > 0 && h.semLuta < 1.2) return A.ataca[0];
    return A.repouso[state.t % 3.7 > 3.58 ? 2 : Math.sin(state.t * 3.8) > 0.35 ? 1 : 0];
  };

  function marcarHeroi(px, py, t) {
    const pulso = 0.12*Math.sin(t*3);
    ctx.fillStyle = '#39221d';
    ctx.fillRect(px-9, py+8, 18, 3);
    ctx.fillRect(px-11, py+5, 22, 4);
    ctx.fillStyle = '#ffce58';
    ctx.fillRect(px-8,py+9,16,1);
    for (const k of [-1,1]) {
      ctx.fillRect(px+k*9-1,py+8,3,1);
      ctx.fillRect(px+k*10,py+5,1,3);
      ctx.fillRect(px+k*9-1,py+4,3,1);
    }
    ctx.fillStyle = '#fff5b4';
    ctx.fillRect(px-2,py+9,4,1);
    ctx.fillRect(px-1,py+10,2,1);
    halo(px,py,20,'255, 190, 64',0.32+pulso);
    ctx.globalAlpha = 1;
  }
  // Enquanto o herói renasce, o vulto e a contagem ficam sobre o portão.
  function caido(h) {
    const px = Math.round(cxPx(MAPA.portao[0] + 0.5)), py = Math.round(cyPx(MAPA.portao[1] - 0.55));
    ctx.globalAlpha = 0.3 + 0.1 * Math.sin(state.t * 6);
    ctx.drawImage(arteHeroi(aparencia(perfil)).anda[0].n, px - 16, py + 6 - 28);
    ctx.globalAlpha = 1;
    escrever(String(Math.max(1, Math.ceil(h.renascerT))), px, py - 36, UI.ruim, { alinhar: 'c', escala: 2 });
  }
  window.desenharHeroi = function () {
    const h = state.heroi, t = state.t;
    if (h.morto) { caido(h); return; }
    const px = Math.round(cxPx(h.x)), py = Math.round(cyPx(h.y)), quadro = poseHeroi(h);
    const dx = h.lado * (h.golpeT > 0.05 && h.golpeT < 0.18 ? 2 : h.dorT > 0.15 ? -1 : 0);
    marcarHeroi(px,py,t);
    sombraChao(px,py+6,8,0.47);
    if (h.andando) poeira(px - 6*h.fx, py+6 - 5*h.fy, h.passo*4.25, h.lado);
    const esq = h.lado < 0;
    ctx.drawImage(esq ? quadro.e : quadro.n, px+dx-16, py-22);
    if (h.dorT > 0) {
      ctx.globalAlpha = h.dorT > 0.12 ? 0.56 : h.dorT*2;
      ctx.drawImage(esq ? quadro.be : quadro.b, px+dx-16, py-22);
      ctx.globalAlpha = 1;
    }
    const nivel = nivelDe(perfil.xp);
    if (TABELAS.HEROI.arte[Math.min(nivel, TABELAS.HEROI.arte.length)-1] >= 5 && Math.floor(t*3)%3 === 0) {
      estrelinha(px+Math.cos(t*2.3)*10,py-11+Math.sin(t*3.9)*9,'#fffbe0');
    }
  };
})();
