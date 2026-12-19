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
      if (estilo === 'descalco') selo(s, x - 2, y - 2, 'pele', ['1tT21..', '2333332', '1221211']);
      if (estilo === 'grevas') s.ret(x - 1, alto - 1, 2, 2, 'ouro2');
    }
  }
  function braco(s, x, y, rampa) {
    selo(s, x - 2, y - 2, rampa, ['.10.', '1320', '1220', '.10.']);
  }

  // A manta presa à mochila e a faixa do pescoço acompanham a passada.
  function mochilaHalfling(s, y, gesto) {
    selo(s, 3, y+13+gesto, 'terra', [
      '..11ttt1.', '.3422221.', '.33A3110.', '.3200000.', '.2211110.', '.1222110.', '..11110..',
    ]);
    selo(s, 3, y+10+gesto, 'folha', ['.32213322.', '4322132321', '1222112211', '.10010000.']);
    selo(s, 1, y+15-gesto, 'verm', ['......23', '...23322', '23322211', '..2211..', '.21.....']);
  }

  // O cabelo nas têmporas, as orelhas e as presas continuam visíveis sob o elmo.
  function rosto(s, r, y, pisca, gesto) {
    if (r === 'orc') {
      selo(s, 5, y+8, 'folha', [
        '3.................', '232..122223333321.', '.1322133222222221.', '..122100011220001.',
        pisca?'...11122311222111.':'...11122#B123#B21.', '....A122222332221.', '....B12W2321122W2.',
        '.....12WW1####WW1.', '.....12WE22322EW1.', '......1222222221..', '.......11111111...',
      ]);
      s.px(11, y+13, 'gelo3');
      s.px(12, y+13, 'gelo4');
      return;
    }
    if (r === 'halfling') {
      selo(s, 10, y+9, 'pele', [
        '...11222321.', '..1233333321', '23123#333#21', '12223#333#31', '.12V33323V2.', '...122tt221.', '....122221..',
      ]);
      if (pisca) { s.ret(14, y+11, 6, 1, 'pele3'); s.ret(14, y+12, 2, 1, 'terra0'); s.ret(19, y+12, 2, 1, 'terra0'); }
      selo(s, 7, y+8, 'terra', [
        '...231.231.....', '..242233220.231', '.130112011.2211', '.21021.....1.10',
        '..01.1.......0.', '.231...........', '1211...........', '.10............',
      ]);
      selo(s, 11, y+15, 'verm', ['.233....12.', '23332222221', '.22B111110.', '..101.....']);
      return;
    }
    selo(s, 12, y+9, 'pele', ['012222221', '012333321', pisca?'012t222t1':'012#322#1', pisca?'012333331':'012#333#1', '.1223222.', '..11221..']);
    if (r === 'humano') selo(s, 11, y+10, 'terra', ['12.......', '01.......', '01.......', '.012....1', '..1210011', '...01110.']);
    if (r === 'anao') selo(s, 10, y+12, 'laranja', ['21.........1', '321.13311321', '.21321221120', '.1210101101.', '..21122111..', '..11A1A01...', '...20.10....']);
    if (r === 'elfo') {
      selo(s, 8, y+10, 'ouro', ['.2331', '23221', '3221.', '2321.', '231..', '31...', '21...', 'A....']);
      selo(s, 4, y+8, 'pele', ['3........','233......','.22333...','..2113332','....21122','......22B']);
      selo(s, 6+gesto, y+16, 'ouro', ['.12.', '.21.', '.12.', '.A..', '23..', '1...']);
    }
  }
  // Silhuetas de aprendiz antes da escolha do ofício.
  const adornos = {
    elfo: ['folha', [
      '.....43.......','...4331.......','..432.....32..','.432..333321..',
      '..2243322211..','...322222211..','...ADDDDDDDD..','..33333222211.',
    ]],
    anao: ['cobre', [
      '......221.....','....233321....','...33222221...','..3222ABA221..',
      '..322ACFCA21..','..2211ABA111..','.ADDDDDADDDDA.', '.233333222221.',
    ]],
    halfling: ['terra', [
      '....23..231...', '..2332213321..', '.3421223421231', '.2212302212311',
      '13234222124221', '12112113121101', '.012102211001.',
    ]],
    humano: ['laranja', [
      'F.............', 'IF..1221......', '.IF1233221....', '.2I33222221...',
      '.12332222221..', '..1211111111..', '..1DDADDDDDD..', '.1233332222221',
    ]],
    orc: ['mare', [
      '..231.........', '.34210........', '222111........', '11.AAA12......',
      '0.103222221...', '.12231121121..', '.22111010011..', '.ADDAAAABAAAA.',
      '11121122222221',
    ]],
  };
  // Cada peça termina na testa. O rosto e os acessórios da raça vêm por cima.
  const chapeus = {
    barbaro: ['cobre', [
      '..W............W.', '..WW..23332...WW.', '..EW.23333221.WE.', '...EW32121221WE..',
      '...1E111A1111E1..', '...233321233321..', '...121tttttt110..', '..121........01..',
    ]],
    bruxo: ['roxo', [
      '...3211..........', '..3412221........', '.3312222221......', '.21233332121.....',
      '0112334A43221....', '01233A111A321....', '0123A1ttt1A21....', '012A1......A1....',
      '0111.......11....', '121.........1....', '110.........0....',
    ]],
    druida: ['folha', [
      '..T..........T...', 'T.T..........T.T.', 'T4T..43..4...T4T.', '.TT.4323321..TT..',
      '..TT13223221TT...', '..341123A32234...', '...3432AAA243....', '...1211111111....',
    ]],
    feiticeiro: ['escama', [
      '......3....4.....', '...4.32.4.32.....', '...323232321.....', '...13233321..3...',
      '..133322222221...', '..22221111111....', '..111BAACAB11....', '..11001rA1001....',
    ]],
    ladino: ['mare', [
      '........21.......', '.....122221......', '....12233211.....', '...1223113211....',
      '..12231..13211...', '..131..0000121...', '..210000000001...', '.121.............',
      '.120.............', '.11..............', '010..............',
    ]],
    monge: ['pelo', [
      '.....232.........', '....23211........', '....12110........', '....DAAAA221.....',
      '...2332222221....', '...12221111111...', '..RRRVVVVVVVVR...', '..rRRRRRRAARRr...',
    ]],
    paladino: ['ouro', [
      '......23B2.......', 'W....233432...W..', 'WW..2333W321.WW..', 'EWW.233IFI21WWE..',
      '.EWW2323I221WE...', '..EW21122111E....', '...ABBBBABBBBA...', '...2111iA11111...',
    ]],
  };
  function cabeca(s, L, y, pisca, gesto) {
    const r = L.raca, c = L.construcao, g = L.guerra, elmo = L.eq.elmo;
    const alto = L.nivel >= 5;
    if (elmo || g === 'guerreiro' || g === 'patrulheiro' || g === 'clerigo') {
      const capuz = elmo ? elmo.base.startsWith('capuz') : g === 'patrulheiro';
      const mat = elmo ? rampaEquipamento('elmo', elmo) : capuz ? 'grama' : g === 'clerigo' ? 'osso' : 'pedra';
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
        if (elmo?.base === 'chifres') {
          selo(s, 7, Math.max(1, y+2), 'osso', ['3...............3', '32.............23', '231...........132', '.231.........132.', '..21.........12..']);
        }
        if (elmo?.base === 'galhada') selo(s, 7, Math.max(1, y+2), mat, ['..B...........B..','B.3...........3.B','3.2...........2.3','.332.........233.','...32.......23...']);
        if (elmo?.base === 'crista') selo(s, 8, Math.max(1, y+1), mat, ['..233332.','.23443221','232....21','21......1']);
        if (elmo?.base === 'diadema') selo(s, 10, y+4, mat, ['4....4....4','34..434..43','.343343343.','..3224223..']);
        if (alto && !elmo && g === 'guerreiro') selo(s, 9, Math.max(1, y), 'verm', ['..233221.', '.23211121', '22....1A1', '1......A.']);
      }
      if (elmo && elmo.r >= 2) seloGema(s, 16, y + 6, elmo.r === 3 ? 'ouro' : 'gelo');
    } else if (chapeus[g]) {
      const [mat, linhas] = chapeus[g];
      selo(s, 8, Math.max(1, y+2), mat, linhas.slice(Math.max(0, -y-1)));
      if (g === 'monge') {
        s.lin(10, y+8, 5, y+10+gesto, 'verm2');
        s.lin(10, y+9, 6, y+13+gesto, 'verm1');
      }
      if (alto) s.px(16, y+7, 'ouro4');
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
      if (!c) {
        const [mat, linhas] = adornos[r] || adornos.humano;
        selo(s, 8, Math.max(1, y+10-linhas.length), mat, linhas);
      } else selo(s, 9, y + 3, c === 'engenheiro' ? 'cobre' : 'ouro', [
        '.....132.....', '...1333211...', '..134232221..', '.13322322221.',
        '.13222322221.', '.12222322211.', '2333333333221', '1111111111110',
      ]);
    }
    rosto(s, r, y, pisca, gesto);
    if (c === 'engenheiro') seloOculos(s, y);
  }
  function seloOculos(s, y) {
    selo(s, 11, y + 5, 'cobre', ['..000.000.', '00F310F310', '.0Ii10Ii10', '..000.000.']);
  }
  function seloGema(s, x, y, rampa) {
    selo(s, x - 1, y - 1, rampa, ['.3.', '341', '.1.']);
  }

  const materialArma = {
    bruxo: 'roxo', clerigo: 'ouro', druida: 'osso', feiticeiro: 'escama',
    ladino: 'mare', mago: 'gelo', monge: 'cobre', paladino: 'ouro',
  };

  function ferramenta(s, L, y, q, atacar, obra) {
    const g = obra ? '' : L.guerra, arma = L.eq.arma;
    const mat = arma ? rampaEquipamento('arma', arma) : (materialArma[g] || 'pedra');
    const mao = L.construcao === 'pedreiro' ? 'terra' : (RACA_ARTE[L.raca] || RACA_ARTE.humano).pele;
    const f = atacar + 1; // 0 em repouso, 1 a 4 no golpe
    const ax = [23, 22, 24, 24, 23][f], ay = 18 + Math.min(y, 2) + [ombro[q], -2, 0, 1, 0][f];
    const pesada = arma && ['pesada', 'bigorna', 'presaDraco'].includes(arma.base);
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
    } else if (g === 'bruxo' || g === 'druida') {
      const x = ax + (f === 2 ? 3 : 2), y0 = Math.max(5, ay - 10);
      s.lin(ax-1, ay+6, x-1, y0, 'terra1');
      s.lin(ax, ay+6, x, y0, 'terra3');
      if (g === 'bruxo') {
        selo(s, x-3, y0-4, mat, ['..B....', '.A.....', 'B..3..B', 'A.342.A', 'A..1..A', '.A...A.', '..AAA..', '...D...']);
        // A energia se concentra no centro da lua e se abre no disparo.
        if (f === 1) selo(s, x-1, y0-3, 'roxo', ['.3.', '343', '.4.']);
        if (f === 2) selo(s, x-2, y0-4, 'roxo', ['..3..4','..4.3.','3.F3..','4FF443','..4...','..3..3']);
        if (f === 3) { s.px(x+3, y0-4, 'roxo4'); s.px(x-2, y0-2, 'roxo3'); }
      } else {
        selo(s, x-4, y0-3, mat, ['..44321.', '.43..231', '4.....32', '......21', '.....32.', '...A21..', '..GAD...']);
        // Brotos sobem pela foice e soltam folhas quando os espinhos partem.
        if (f === 1) selo(s, x-3, y0, 'folha', ['43...','232..','.12.3','..23.']);
        if (f === 2) selo(s, x-3, y0-4, 'folha', ['4....34','....23.','..4.1..','.332...','..12..4','..2....']);
        if (f === 3) selo(s, x, y0-5, 'folha', ['...43','...2.','4....','.....','....3']);
      }
    } else if (g === 'feiticeiro') {
      const x = ax+[2,1,4,4,3][f], y0 = ay+[-8,-8,-6,-3,-7][f];
      s.lin(ax, ay, x, y0, mat+'3'); s.lin(ax+1, ay, x+1, y0, mat+'1');
      selo(s, x-2, y0-2, mat, ['..B..', '.A3A.', 'B3C3B', '.A2A.', '..A..']);
      if (f === 1 || f === 2) {
        s.px(x+2, y0-3, 'escama4'); s.px(x-3, y0-2, 'escama3'); s.px(x+2, y0+3, 'ouro4');
      }
    } else if (g === 'monge') {
      const dx = [2, 1, 5, 6, 4][f], dy = [-11, -10, -7, 0, -8][f];
      const x = ax+dx, y0 = ay+dy, bx = ax-dx, by = Math.min(29, ay-dy);
      const h = dy === 0 ? 0 : 1, v = dy === 0 ? -1 : 0;
      s.lin(bx, by, x, y0, 'terra1'); s.lin(bx-h, by-v, x-h, y0-v, 'terra4');
      for (const [u, w, d] of [[x, y0, 1], [bx, by, -1]]) {
        s.ret(u-1, w-1, 2, 2, mat+'2'); s.px(u-1, w-1, tomItem(mat, 4));
        const a = u-d*Math.round(dx/4), b = w-d*Math.round(dy/4);
        s.lin(a, b, a-h, b-v, 'ouro3');
      }
    } else if (g === 'ladino') {
      const x = ax+[5,3,6,6,5][f], y0 = ay+[-5,-7,-2,2,-4][f];
      const h = f===2 || f===3 ? 0 : 1;
      s.lin(ax, ay, x, y0, mat+'2');
      s.lin(ax-h, ay-1, x, y0-1, tomItem(mat, 4));
      s.lin(ax+1-h, ay-2, ax+1+h, ay, 'ouro2');
      s.px(x, y0-1, 'gelo4');
    } else if (g === 'mago') {
      const x = ax + (f === 2 ? 3 : 1), y0 = Math.max(4, ay - 11);
      s.lin(22, 27, x, y0, 'terra1'); s.lin(23, 27, x + 1, y0, 'terra3');
      selo(s, x - 3, y0 - 3, mat, ['...3...', '..342..', 'B.432.B', 'A.322.A', '.A11.A.', '..AAA..', '...D...']);
      if (f) { s.px(Math.min(30, x + 4), y0 - 3, 'gelo4'); s.px(x - 3, Math.max(1, y0 - 4), 'ouro4'); }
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
        if (g === 'barbaro') {
          if (dy >= 0) selo(s, xc-3, y0-3, mat, ['..321..', '..221..', '...A...', '.AAAAD.', '.43221.', '4322211', '4333332', '4.....3']);
          else selo(s, xc-3, y0-3, mat, ['......4', '...A.43', '.32A432', '.32A321', '...D231', '.....32', '......3']);
        } else if (g === 'paladino') {
          if (dy >= 0) selo(s, xc-2, y0-4, mat, ['.AAAA.', 'B4321A', 'A3221D', 'A2WW1D', 'ABFIBA', 'A2WW1D', 'A3221D', 'B3211A', '.AAAA.']);
          else selo(s, xc-4, y0-3, mat, ['.BBAABB.', 'B433333A', 'A32WWW2D', 'A22IFI1D', 'A11WWW1D', '.AADDAA.']);
        } else if (maca) selo(s, xc - 3, y0 - 3, mat, ['...4...', '.23431.', '1343321', 'A33221A', '.22211.', '..1A1..']);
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
    const gesto = ataque >= 0 ? [-1, -1, 1, 0][ataque] : parado ? [0, -1, 1][q] : ombro[q];
    if (comCapa) {
      const [pano, dobra] = CAPA_GUERRA[g];
      s.poli([[11, 14+y], [19, 16+y], [15, 26], [6+vento, 27], [9, 20+y]], pano);
      s.lin(11, 16+y, 8+vento, 25, dobra);
      s.lin(7+vento, 26, 13, 25, dourado ? 'ouro2' : dobra);
    }
    if (c === 'arquiteto') {
      s.lin(8, 10+y, 13, 23+y, 'gelo2'); s.lin(9, 10+y, 14, 23+y, 'gelo3'); s.ret(7, 9+y, 3, 2, 'osso3');
    }
    const pequeno = L.raca === 'halfling';
    if (pequeno) mochilaHalfling(s, y, gesto);
    const bota = eq.botas?.base;
    const estilo = bota?.startsWith('grevas') ? 'grevas' : bota;
    passos(s, q, 16, pequeno ? 4 : 3, pequeno ? 29 : 28, 22 + R.dy,
      eq.botas ? rampaEquipamento('botas', eq.botas) : 'terra',
      pequeno && !bota ? 'descalco' : estilo, parado || ataque >= 0);
    bola(s, 16, 19+y, R.larg+1, 5.5, mat, tom);
    if (['mago','clerigo','druida','bruxo','feiticeiro','monge'].includes(g)) {
      s.poli([[11, 18+y], [21, 18+y], [24, 26], [9, 26]], mat+tom);
      s.lin(10, 25, 22, 25, dourado ? 'ouro3' : 'ouro1'); s.lin(19, 18+y, 19, 24, 'ouro2');
    } else if (!g && c !== 'arquiteto') {
      s.ret(12, 17+y, 8, 7, 'terra2'); s.ret(12, 16+y, 8, 1, 'terra4');
      s.lin(13, 16+y, 19, 22+y, 'terra1'); s.px(13, 18+y, 'ouro3');
    } else if (c === 'arquiteto' && !g) s.ret(14, 16+y, 4, 7, 'osso3');
    if (comCapa && g === 'guerreiro') bola(s, 16, 18+y, 5.5, 4, 'pedra', 3);
    if (g === 'patrulheiro' || g === 'guerreiro') s.lin(12, 15+y, 19, 22+y, 'terra1');
    if (eq.armadura) corpoItem(s, eq.armadura, y, R.larg+1);
    if (g === 'monge' || g === 'barbaro' || g === 'ladino') {
      const tira = g === 'monge' ? 'verm' : g === 'ladino' ? 'mare' : 'terra';
      s.lin(12, 15+y, 19, 21+y, tira+'1'); s.lin(12, 16+y, 19, 22+y, tira+'2');
    }
    const f = Math.min(24, 21+y);
    s.ret(10, f, 12, 2, 'terra0'); s.ret(15, f, 3, 2, 'ouro2'); s.px(15, f, 'ouro4');
    if (g === 'clerigo') s.ret(16, 17+y, 1, 3, 'ouro2');
    if (c === 'engenheiro') s.px(11, f, 'cobre3');
    if (c === 'pedreiro' && !g) selo(s, 5, 12+y, 'pedra', ['.444443.', '43333221', '32232221', '22222221', '11111110']);
    const br = 18+y-ombro[q];
    const placa = eq.armadura ? rampaEquipamento('armadura', eq.armadura) : comCapa ? 'pedra' : mat;
    if (L.raca === 'orc') {
      const liga = eq.armadura ? placa : 'mare';
      selo(s, 3, br-6, liga, [
        'W.........','EW..A.....','.EW43221..','.A433332A.', 'A43222221D',
        'A321BB121D', '.A21AA110D', '..DAAAAAD.',
      ]);
      selo(s, 19, 12+y, liga, ['.....W', '...AWE', '..32E.', '.2321.', '12221D', '.AAAD.']);
    } else ombreira(s, 10, br, placa, dourado);
    braco(s, 9, br+3, c === 'pedreiro' ? 'terra' : R.pele);
    if (g === 'guerreiro') selo(s, 4, br-3, 'verm', [
      '..AAAAA..', 'AA33322AA', 'A322A221D', 'A22ABA21D', 'A2ABBBA1D', '.A21A11D.', '..A111D..', '...AAD...',
    ]);
    if (g === 'paladino') selo(s, 4, br-2, 'gelo', [
      '...BAA...', '..A333A..', 'BA32W21AD', 'A22WWW11D', 'A2WWBWW1D', 'A12WWW11D', '.A11W10D.', '..A110D..', '...AAD...',
    ]);
    if (g === 'barbaro') selo(s, 5, br-4, 'osso', ['...3233.', '.3322322', '32212121', '21.12.1.', '1...1...']);
    if (g === 'ladino') selo(s, 5, br+1, 'mare', ['4.....', '34....', '.32B..', '..B3..', '.B..1.']);
    if (g === 'druida') selo(s, 6, br-4, 'folha', ['...4.3.', '4.3332.', '3432311', '.232221', '..211..']);
    if (g === 'bruxo' || g === 'feiticeiro') {
      const magia = g === 'bruxo' ? 'roxo' : 'escama';
      selo(s, 3, br-3+gesto, magia, ['..3..', '3.42.', '23432', '14321', '.111.']);
    }
    cabeca(s, L, y, parado && q === 2, gesto);
    if (eq.amuleto) {
      const gema = rampaEquipamento('amuleto', eq.amuleto);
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
      // A prancha de teste exibe seis aparências de cada raça ao mesmo tempo.
      if (aparencias.size >= 64) aparencias.delete(aparencias.keys().next().value);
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
  function morcego(s, q, altura, f) {
    if (f) q = [0,7,2,4,6][f];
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
  // A passada do par traseiro antecede a dianteira. O casco fica no mesmo chão em todos os quadros.
  function cascos(s,q,x1,x2,y,base,f) {
    for (const [x,q0,t] of [[x1+3,2,1],[x2+3,4,1],[x1,6,2],[x2,0,2]]) {
      const i = (q+q0)%8, k = balanco[i], ergue = f === 1 && x >= x2;
      const j = x + (x < x2 ? -1 : 1) + k;
      const px = x + k*2 + (ergue ? 5 : 0), py = base - elevacao[i] - (ergue ? 5 : 0);
      const meio = Math.round((y+py)/2);
      linGrossa(s,x,y,j,meio,'terra'+t,3);
      linGrossa(s,j,meio,px,py,'terra'+t,2);
      s.ret(px,py-1,3,2,'pelo0'); s.px(px,py-1,'pelo2');
    }
  }
  function javali(s,q,y,f) {
    const a = ombro[q], k = 16+y;
    cascos(s,q,8,18,k+3,28,f);
    selo(s,2,k-4+a,'terra',['.33..','3..3.','.323.','..122']);
    bola(s,14,k+2,10,7,'cobre',1);
    selo(s,6,k-10,'terra',[
      '.........2.3.2..','.......3232321..','....3233323211..','...33232121110..',
      '..322111110000..','.3210010012211..','12112212232322..','21221232222221..',
    ]);
    const x = [15,14,17,16,15][f], z = k + [a,1,-2,-1,0][f];
    selo(s,x,z-8,'cobre',[
      '.32.........2.', '.332......221.', '..1212221221..', '..1033222111..', '.13222332221..',
      '133222010021..','1322111#B#121.', '12222110#02221','12222211223321', '12222W12100111',
      '.1221W123RRRVr', '.1122WW1VrVRrr', '..112EW11RRRr.', '...011111110..', '.....00000....',
    ]);
    return s;
  }
  function lodo(s,q,y,f) {
    const k = f ? [0,3,-4,-1,1][f] : balanco[q], x = 16 + (f === 2 ? 3 : ombro[q]);
    const r = 10+k, h = 9-k;
    bola(s,x,29-h,r,h,'folha',2);
    s.elip(x-2,29-h,r-3,h-1,'folha3');
    s.elip(x+3,25,r-4,3,'folha2');
    s.elip(15,27,13,2,'folha1'); s.ret(5,26,6,1,'folha3');
    const z = 18+k;
    selo(s,x-4,z,'folha',['00...00','0#3.3#0','00...00','..000..','...1...']);
    s.ret(x-6,z-3,3,2,'folha4'); s.px(x-3,z-4,'ouro4');
    const p = 14-q;
    bola(s,9,p,2,2,'folha',3); s.px(x+5,p-2,'folha4');
    return s;
  }
  function sentinela(s,q,y,f) {
    passos(s,q,15,4,28,21,'pedra','grevas');
    s.ret(9,13+y,13,11,'pedra1');
    s.ret(10,17+y,10,6,'roxo2');
    const ponta = [3,2,13,17,8][f], punho = 23 + (f===2?2:0);
    s.lin(21,27,punho+2,ponta+3,'terra1'); s.lin(22,27,punho+3,ponta+3,'terra3');
    seloPonta(s,punho+2,ponta); braco(s,punho,17+y,'pedra');
    selo(s,9,2+y,'pedra',[
      '.....RVVRRRr..','....RRr...rRR.', '...222A222....','..2333B3221...', '.23333B32221..',
      '233222A222211.', '333333A333331.', '11####A####01.', '21#IF#A#FI#01.', '122222A22211..',
      '.12121A12101..', '.12121A12101..','..1111D1110...','....00000.....',
    ]);
    const x=3+ombro[q];
    selo(s,x,13+y+(f?2:0),'pedra',[
      '..333333333..','.3ABBBBBBBA2.','3A3322A2211A1','3A322ABA221A1','3A222AFA221A1','3A22ABFBA11A1',
      '3A22AIFIA11A1','2A222AIA111A0','.A1221A1111A.','.1A111A111A0.','..1A11A11A0..','...0A1A1A0...',
      '....0AAA0....','.....0A0.....','......0......',
    ]);
    return s;
  }
  function bruxa(s,q,y,f) {
    const b=balanco[q], x=12+b;
    s.poli([[13,14+y],[21,14+y],[25,27],[x-6,28]],'roxo1');
    s.poli([[15,14+y],[18,19],[15,27],[x-5,27]],'roxo2');
    s.lin(x-5,27,23,26,'verm3');
    selo(s,9,10+y,'gob',[
      '11W111111111...', '1WEM12222221...', 'WEMEW12##2#0...', 'WE.WE22B002221.',
      'WE.WE1222122211','EM..W1200001...', 'E...E.12211....', '.....rRRRr.....',
    ]);
    selo(s,3,2+y,'roxo',[
      '....2333321.........','...32.233221........','..32...232221.......','..1....2322221......',
      '......23222221......','.....2322222111.....','....1RRRABARRRr1....','.333322211111122221.',
      '32222222222222222211','011111111111111111110',
    ]);
    const k=[ombro[q],-4,-1,2,0][f];
    s.lin(26,7+k,24,27+k,'terra3'); s.lin(27,7+k,25,27+k,'terra1');
    selo(s,23,6+k,'roxo',['..333.','.34321','34VVR2','3VCVR1','.2RR1.','..A1..']);
    braco(s,25,18+k,'gob'); braco(s,12+balanco[(q+2)%8],20+y,'gob');
    return s;
  }
  function espectro(s,q,y,f) {
    const k = ombro[q]+y;
    for (let i=0; i<5; i++) {
      const x = 8+i*4, b = balanco[(q+i*2)%8];
      const z = 28 - (i%2)*3 + b;
      s.poli([[x-3,15+k],[x+4,15+k],[x+b+2,z-4],[x+b-2,z]],'mare'+(i%2?1:2));
      s.lin(x-1,16+k,x+b-2,z-2,'mare3');
    }
    for (const d of [-1,1]) {
      const x = 16+11*d, z = 15+k+balanco[q]*d-(f===2?6:0);
      linGrossa(s,16+5*d,15,x,z,'mare1',3);
      selo(s,x-2,z-2,'mare',['4.4.4','32323','.222.','.121.']);
    }
    selo(s,8,3+k,'mare',[
      '.....344432....','....34333321...','...3432222221..','..342211111121.', '.34210#####0121.',
      '.3210#######011.','3210#44###44#010','3210##3###3##010','32100#######0010','.21100#####0010.',
      '.210W0000000W10.', '..210W11111W10..','...210WWAWW10...', '.....210001.....',
    ]);
    return s;
  }
  function cultista(s,q,y,f) {
    const b=balanco[q];
    s.poli([[10,13+y],[21,13+y],[24+b,28],[6+b,28]],'escama1');
    s.poli([[13,16+y],[18,16+y],[20+b,28],[10+b,28]],'liga1');
    s.lin(11,17+y,9+b,27,'ouro2'); s.lin(20,17+y,21+b,27,'ouro1');
    selo(s,5,2+y,'escama',[
      '.W.................W.', '.WE.....332......EW..', '.EWW..3322221..WWE...', '..EWW33222221WWWE....',
      '...EWE222222EWE......', '....1122332211.......', '....122WWWWW21.......','....12W##W##W1.......',
      '....12W#VWV#W1.......', '....12EWWWWWE1.......','....122EW#WE21.......', '....1211WEW111.......',
      '....2211WWW112.......','...22111EWE1111......','..221111.A.11111.....',
    ]);
    const j = 16+y+[balanco[(q+2)%8],-1,-3,1,0][f];
    selo(s,10,j,'liga',['EEEEEE.EEEEEE','4WWWWWEWWWWW3','222222A222221','1A1111A1111A0','111111A111110','0AAAAADAAAAA0','.....000.....']);
    braco(s,9,j+3,'osso'); braco(s,23,j+3,'osso');
    if(f===1||f===2) seloFogo(s,16,j-1);
    return s;
  }
  function seloFogo(s,x,y) {
    selo(s,x-2,y-5,'escama',['..3..','.23..','23432','34C43','.343.']);
  }

  // A galhada dourada é assimétrica. A cabeça abaixa no impulso, junto das patas da frente.
  function cervo(s,q,y,f) {
    const x=31+[0,-2,2,1,0][f], z=14+y+[0,1,6,4,2][f];
    cascos(s,q,12,26,29+y,44,f);
    selo(s,4,17+y+ombro[q],'osso',['3.....','332...','3321..','23321.','.22110','..1100']);
    bola(s,21,26+y,14,8,'cobre',2);
    bola(s,13,26+y,6,8,'cobre',2,false);
    for (const [a,b] of [[9,23],[12,21],[12,25],[15,23],[19,21],[19,25],[22,23]]) s.ret(a,b+y,2,1,'osso3');
    s.poli([[19,22+y],[x-6,z+1],[x+5,z+5],[32,31+y],[27,35+y]],'terra2');
    s.poli([[x,z+3],[x+5,z+3],[35,31+y],[29,34+y],[28,27+y]],'osso3');
    for (const d of [-1,1]) {
      const a = x+3*d;
      linGrossa(s,a,z+1,a+5*d,z-6,'ouro2',2);
      linGrossa(s,a+5*d,z-6,a+6*d,z-12,'ouro3',2);
      s.lin(a+4*d,z-4,a+9*d,z-7,'ouro2'); s.lin(a+9*d,z-7,a+9*d,z-10,'ouro4');
      s.lin(a+4*d,z-6,a+2*d,z-10,'ouro3'); s.px(a+2*d,z-11,'ouro4');
      s.poli([[x+4*d,z+3],[x+10*d,z-1],[x+8*d,z+4],[x+4*d,z+6]],'cobre2');
      s.lin(x+5*d,z+3,x+9*d,z+1,'terra1');
    }
    selo(s,x-5,z,'cobre',[
      '..3322221..','.3322B2221.','3322BAB2211','33222B22211','12222222111',
      '12##2221##1','.2#G2211G#.','.2212332121', '..122332221.', '...122WWWWW1',
      '....12WWW##0','.....1WW000.','......1111..',
    ]);
    s.lin(x-7,z+10,x,z+13,'folha3'); s.lin(x,z+13,x+3,z+11,'folha2');
    seloFolha(s,x-8,z+11);
    seloGema(s,x, z+13,'mare');
    return s;
  }
  function seloFolha(s,x,y) {
    selo(s,x-3,y-2,'folha',['33..3..','2433221','.32121.','..121..','..0....']);
  }
  function hidra(s,q,y,f) {
    const onda = ombro[q], k = [0,-2,5,3,1][f];
    for (let i=0; i<3; i++) {
      const d=i-1, u = balanco[(q+i*2)%8];
      const x=23+d*15+u, z=7+y+Math.abs(d)*7+k+onda*d;
      // Anéis sobrepostos, do corpo à cabeça. A curva de cada pescoço tem fase própria.
      for (let j=0;j<11;j++) {
        const v=j/10, a=Math.round(23+(x-23)*v+(d*5+onda)*Math.sin(v*Math.PI)), b=Math.round(36+(z+7-36)*v);
        bola(s,a,b,5,5,'mare',2);
        s.ret(a-2,b+1,4,2,'gob3'); s.ret(a-1,b+3,3,1,'gob2');
      }
      selo(s,x-6,z-3,'mare',[
        '.3........3.', '.23..G...32.', '..12333221..', '.3433222221.', '332211111121',
        '231##0220##1','231#B#22#B#1','122102332011','012223333221','.10W0000W01.',
        '.1.WrRRrW.1.', '..12333221..','...111110...',
      ]);
      if(f===2) s.ret(x+2,z+8,2,4,'gob3');
    }
    bola(s,23,36+y,17,7,'mare',2);
    bola(s,24,39+y,13,5,'mare',1);
    for(let i=0;i<4;i++) {
      const x=8+i*9, z=42+ombro[(q+i*2)%8];
      seloFolha(s,x,z-5);
      s.lin(x-5,z,x+3,z,'mare3'); s.lin(x,z+1,x+6,z+1,'mare4');
    }
    return s;
  }
  function colosso(s,q,y,f) {
    for(const d of [-1,1]) {
      const x=23+d*(7+ombro[q]), z=44-elevacao[(q+(d>0?4:0))%8];
      s.ret(x-4,30,9,z-30,'liga1'); s.ret(x-5,z-6,11,6,'cobre1');
      s.ret(x-5,z-6,8,4,'cobre2'); s.ret(x-4,z-6,6,1,'cobre3');
      s.ret(x-6,z-1,13,2,'pedra0'); s.ret(x-5,z-1,9,1,'pedra2');
    }
    bola(s,24,22+y,15,15,'liga',2);
    s.ret(12,16+y,24,13,'cobre1'); s.ret(14,15+y,20,15,'cobre2');
    s.ret(14,30+y,20,4,'liga1'); s.ret(15,31+y,15,1,'liga3');
    for(const d of [-1,1]) {
      const x = 23 + d*15, z=28+y+[d*balanco[q],-10,5,7,2][f];
      s.ret(x-3,Math.min(z-2,14+y),8,Math.abs(z-16-y)+7,'pedra1');
      bola(s,x,15+y,7,7,'cobre',2); s.ret(x-6,17+y,12,3,'cobre0');
      s.ret(x-6,17+y,12,1,'cobre3');
      for(const dx of [-3,0,3]) s.px(x+dx,18+y,'ouro3');
      seloMao(s,x,z);
    }
    selo(s,15,2+y,'cobre',[
      '....133333331....','...13322222221...','..13321AAA12221..','..132210A012211..',
      '.1322222A2222211.', '.1222222A2222211.', '12211111A11111110','210############01',
      '210#IIFFFFFFII#01','.110##########01.', '.121111111111111.', '..1222121212211..',
      '...11102020111...','....000000000....',
    ]);
    bola(s,24,23+y,7,7,'liga',1);
    anel(s,24,23+y,6,6,'ouro2');
    bola(s,24,23+y,f===1?5:3,f===1?5:3,'mare',3);
    s.ret(23,21+y,2,4,'gelo4');
    return s;
  }
  function seloMao(s,x,y) {
    selo(s,x-6,y-3,'cobre',[
      '.33333333331.', '2333222222211','2222222222111','1111111111110','IIFFFFFFFFIIi',
      '1111111111110','2322322322321','2212212212211','2212212212211','1101101101100',
    ]);
  }
  function matriarca(s,q,y,f) {
    const k = [0,-3,3,2,0][f], z = 26+y+k;
    for (const d of [-1,1]) for(let i=0;i<4;i++) {
      const a=(q+i*2+(d>0?4:0))%8, x=23+d*[17,20,21,16][i], h=11+i*6+balanco[a]+k;
      const u=23+d*[21,21,17,11][i]+ombro[a], v=24+i*7-elevacao[a]-(f===1&&i===3?6:0);
      linGrossa(s,23+d*4,z+i,x,h,'liga1',3);
      linGrossa(s,x,h,u,v,'roxo1',2);
      s.lin(x,h,u,v-2,'roxo3');
      s.ret(x-1,h,4,2,'escama2'); s.px(x,h,'escama4');
      s.px(u,v,'osso2');
    }
    bola(s,24,z-8,13,13,'roxo',1);
    anel(s,24,z-8,12,12,'roxo3');
    selo(s,17,z-17,'escama',[
      '3............3','23..344443..32','123..2332..321','.123..22..321.','..1222222221..',
      '...01222210...','..1222332221..','.123..22..321.','123..2112..321',
    ]);
    bola(s,24,z+4,12,10,'liga',1);
    selo(s,14,z-3,'escama',[
      '..33............33..','.3A33..........33A3.','..32..344..443..23..','.....3C432234C3.....',
      '233..3432..2343..332','2B32..22....22..23B2','.22..............22.','....WW........WW....',
      '....WWW..rr..WWW....','.....WW.0RR0.WW.....','.....WW......WW.....','......W......W......',
    ]);
    if(f===2) for(const x of [21,25]) s.lin(x,z+7,x-1,z+13,'osso3');
    return s;
  }
  function draco(s,q,y,f) {
    const k=ombro[q]+y, ponta=[3,6,13,21,28,24,16,8][q]+(f===2?6:0);
    for(const d of [-1,1]) {
      const p=(x,h)=>[d<0?23-x:24+x,h];
      const u=Math.round(ponta/2)+4;
      const asas=[p(2,23+k),p(11,u),p(22,ponta),p(19,ponta+7),p(21,ponta+12),p(15,u+10),p(13,u+15),p(9,24+k),p(6,29+k)];
      s.poli(asas,'gelo1'); s.poli([asas[1],asas[4],asas[5],asas[6]],'gelo2');
      for(const i of [0,2,4,6,8]) s.lin(...asas[1],...asas[i],'gelo3');
      s.lin(...asas[0],...asas[1],'gelo4'); s.lin(...asas[1],...asas[2],'gelo4');
      s.lin(...asas[1],...p(11,u-3),'osso3');
    }
    const b=balanco[q];
    for(let i=0;i<14;i++) bola(s,24-Math.round(12*Math.sin(i/5))+b,43-i,1+Math.floor(i/3),3,'gelo',2);
    bola(s,24,26+k,8,11,'gelo',1);
    bola(s,25,27+k,5,8,'gelo',3);
    for(const i of [26,29,32]) s.ret(22,i+k,6,1,'gelo2');
    for(const d of [-1,1]) {
      const x=24+d*8, z=29+k+d*ombro[q];
      bola(s,x,z,3,4,'gelo',2); s.ret(x-2,z+2,4,2,'gelo3');
      s.ret(x-2,z+4,1,2,'osso3'); s.ret(x,z+4,1,2,'osso3');
    }
    const z=6+k+[0,-2,3,2,0][f];
    selo(s,13,z,'gelo',[
      '..4................4..','..43......4.......34..','...43....343.....34...','...432..34323...234...',
      '4...43223332222234...4','.43323223333332222334.', '..432233222222222234..','...3221112222111122...',
      '.43321###0220###12234.','..3221#B#2112#B#1223..','...2211022332201122...', '...4322233333322224...',
      '....32123333333313....','.....123303303332.....','......W00000000W......','......W..IIII..W......',
      '.......12233221.......','........111111........',
    ]);
    if(f===2) seloSopro(s,24,z+17);
    return s;
  }
  function seloSopro(s,x,y) {
    selo(s,x-5,y,'gelo',['...33433...','..2344432..','..24FFF42..','.341444143.','14..242..41','....141....','.....3.....']);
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
  const bichos = { goblin, lobo, orc, esqueleto, xama, morcego, javali, lodo, sentinela, bruxa, espectro, cultista,
    cervo, hidra, colosso, matriarca, draco, ogro };
  for (const [tipo, pintar] of Object.entries(bichos)) {
    const w = TABELAS.INIMIGOS[tipo].chefe ? 48 : 32, h = tipo === 'morcego' ? 24 : w;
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
  // O alerta acompanha a cabeça pelo lado de trás, fora da barra de vida e do centro dos danos.
  function sinalPerseguicao(e, px, y, largura) {
    if (!e.perseguindo || e.lutando || e.atacando || e.flash > 0 || e.espera > 0 || e.atordoadoT > 0 ||
        e.preparoT > 0 || e.impactoT > 0) return;
    const margem = largura / 2 - 2;
    let x = px - e.lado * margem;
    if (x < CAMPO_X + 3 || x > CAMPO_X + COLS * TAM - 3) x = px + e.lado * margem;
    x -= 2;
    y = Math.max(CAMPO_Y + 1, y + 2 + Math.round(Math.sin(state.t * 8)));
    faixaCor(x, y, 4, 10, '#231327');
    faixaCor(x+1, y+1, 2, 5, '#ff643d');
    faixaCor(x+1, y+1, 2, 2, '#ffe883');
    faixaCor(x+1, y+7, 2, 2, '#ffb04f');
  }
  function quadroGolpe(e, def) {
    if (e.espera > 0 || e.atordoadoT > 0) return -1;
    if (e.preparoT > 0) return 0;
    if (e.impactoT > 0) return e.impactoT > 0.2 ? 1 : e.impactoT > 0.1 ? 2 : 3;
    if (!e.lutando && !e.atacando) return -1;
    const recarga = e.lutando ? ritmoLuta(def) : def.golpe_recarga;
    const restante = e.lutando ? e.golpeHeroiT : e.golpeT;
    const desde = recarga - restante;
    if (restante < 0.18) return 0;
    if (desde < 0.29) return desde < 0.08 ? 1 : desde < 0.18 ? 2 : 3;
    return def.baixaEscudo && e.lutando ? 3 : -1;
  }
  window.desenharInimigo = function (e) {
    const A = ARTE.inimigos[e.tipo], def = TABELAS.INIMIGOS[e.tipo];
    const px = Math.round(cxPx(e.x)), py = Math.round(cyPx(e.y)), t = state.t;
    const ataque = e.lutando || e.atacando;
    const parado = e.espera > 0 || e.atordoadoT > 0;
    const passo = e.anda * (def.chefe ? 12 : 10);
    const f = quadroGolpe(e, def);
    const pose = f >= 0 ? A.ataca[f] : A.ciclo[ataque || parado ? 0 : Math.floor(passo)%8];
    const avanco = f === 0 ? -1 : f === 1 ? 3 : f === 2 ? 2 : 0;
    const recuo = e.flash > 0.045 ? 1 : 0;
    const dx = (avanco-recuo) * e.lado;
    const dy = (parado || ataque) && f < 0 && Math.sin(t*4+e.id) > 0.6 ? -1 : 0;
    const surge = limitar((e.y-0.5)/0.6, 0, 1);
    const y = py + 10 - A.h + dy + Math.round((1-surge)*5);
    sombra(px, py+6, A.w === 48 ? 14 : 8, 0.38*surge);
    if (!parado && !ataque && surge === 1 && (e.tipo === 'lobo' || def.bruto || e.pressaT > 0)) {
      poeira(px - e.lado * 7, py+7, passo/4, e.lado);
    }
    pintarMonstro(e, pose, px+dx-A.w/2, y, 0.24 + 0.76*surge);
    if (e.lentoT > 0) {
      pontoPx(px-6, py+4, '#bceaff'); pontoPx(px+4, py+6, '#79bef6');
      if (Math.sin(t*7+e.id)>0.42) estrelinha(px+6,py+2,'#e6f7ff');
    }
    if (e.preparoT > 0) estrelinha(px-10*e.lado, y+3, def.especial.cor);
    if (e.pressaT > 0) {
      for (const d of [-1,1]) linhaPx(px-d*7,py+6,px-d*10,py+8,'#ffcf69');
    }
    if (e.tipo === 'ogro' && Math.floor(t*3)%4===0) estrelinha(px-2, y+3, '#fffbe0');
    sinalPerseguicao(e, px, y, A.w);
  };
  window.desenharVoadores = function () {
    for (const e of state.inimigos) {
      if (!e.voa) continue;
      const A = ARTE.inimigos[e.tipo];
      const px = Math.round(cxPx(e.x)), py = Math.round(cyPx(e.y));
      const fase = state.t * (e.tipo === 'morcego' ? 21 : 11) + e.id*3;
      const voo = Math.round(2*Math.sin(state.t*6+e.id) + Math.cos(fase*Math.PI/4));
      const f = quadroGolpe(e, TABELAS.INIMIGOS[e.tipo]);
      // O mergulho curto termina na sombra, sem deslocar a área que o herói pode atingir.
      const mergulho = e.lutando && f >= 0 && e.preparoT <= 0 && e.impactoT <= 0 ? [-2, 6, 4, 1][f] : 0;
      const x = px + Math.round(mergulho * e.lado / 2);
      const y = py - A.h - 4 + voo + mergulho;
      sombraChao(px+2,py+7,A.w===48 ? 12 : voo>0 ? 6 : 5,0.26);
      pintarMonstro(e, f >= 0 ? A.ataca[f] : A.ciclo[Math.floor(fase)%8], x-A.w/2, y, 1);
      sinalPerseguicao(e, px, y, A.w);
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
