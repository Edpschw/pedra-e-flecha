// PROTOTYPE - NOT FOR PRODUCTION
// Question: Erguer o labirinto a pé, enquanto os brutos abrem brechas nele, rende 10 ondas de planejamento tenso e gostoso?
// Date: 2026-12-12
// As regras: o campo e o labirinto, o mestre de obras e a fila de obras, as torres, os inimigos,
// as ondas, o ouro e as vidas. Tudo roda no passo fixo de index.html e lê os números de CONFIG
// (tune.<nome>) e de TABELAS a cada uso. Todo sorteio do jogo passa por rng().
'use strict';

const INF = 9999;                 // distância de uma casa sem saída (finita: o estado segue serializável)
const PORTAL = [5, 0], PORTAO = [5, 11];
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]];                              // baixo, esquerda, direita, cima
const ORDEM_DIR = [[0, 1, 2, 3], [1, 0, 2, 3], [2, 0, 1, 3], [3, 0, 1, 2]];   // a direção anterior primeiro
const ORDEM_TORRES = ['arqueiros', 'catapulta', 'gelo', 'raio', 'guarda', 'santuario'];
const ONDAS_CAMPANHA = 10;
const CHAVE_RECORDE = 'pedra-e-flecha.recorde';
const COR_AVISO = { texto: '#efe6d2', bom: '#b4dc6a', ruim: '#e8704a', ouro: '#f2c14e', gelo: '#a6daff' };

function idx(c, l) { return l * COLS + c; }
function dentroCampo(c, l) { return c >= 0 && c < COLS && l >= 1 && l <= LINHAS - 2; }
function ehPortal(c, l) { return c === PORTAL[0] && l === PORTAL[1]; }
function ehPortao(c, l) { return c === PORTAO[0] && l === PORTAO[1]; }
/** Casa onde um inimigo pode pisar, sem contar as torres: o campo, o portal e o portão. */
function chao(c, l) { return dentroCampo(c, l) || ehPortal(c, l) || ehPortao(c, l); }
function limitar(v, a, b) { return v < a ? a : v > b ? b : v; }
function preco(v) { return Math.max(1, Math.round(v * tune.custo_torres * multCusto())); }

// Sorteio só da aparência (faíscas, poeira): separado de rng() para não mexer no jogo.
let _semVis = 777;
function rv() {
  _semVis = (_semVis + 0x6D2B79F5) | 0;
  let t = Math.imul(_semVis ^ (_semVis >>> 15), _semVis | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// ---- Recorde (fica no navegador) ---------------------------------------------------------
function lerRecorde() {
  try { return Number(localStorage.getItem(CHAVE_RECORDE)) || 0; } catch (e) { return 0; }
}
function salvarRecorde(n) {
  if (n <= state.recorde) return;
  state.recorde = n;
  try { localStorage.setItem(CHAVE_RECORDE, String(n)); } catch (e) { /* sem armazenamento: vale só nesta partida */ }
}

// ---- Partida nova ---------------------------------------------------------------------------
/** O estado inteiro de uma partida: só dados simples, nada de imagem. */
function novoJogo() {
  _semVis = 777;
  return {
    t: 0, score: 0, gained: '',
    ouro: tune.ouro_inicial, vidas: tune.vidas_iniciais,
    onda: 0, fase: 'preparo', contagem: 0, semFim: false, fim: '', runas: 0,
    torres: [], ruinas: [], ordens: [], inimigos: [], tiros: [], fogos: [], efeitos: [], avisos: [],
    agenda: [], agendaT: 0, agendaI: 0, proxima: [], vistos: {},
    mestre: { x: 3.5, y: 10.4, dir: 'd', lado: 1, andando: false, martelando: false, esperando: false, passo: 0, batida: 0, ent: [0, 0],
      posto: null }, // posto: [x, y] para onde ele volta quando a fila de obras acaba
    heroi: novoHeroi(racaEscolhida),
    marcarPosto: false, // o próximo toque no campo marca o posto do mestre de obras
    sel: null, pincel: 'arqueiros', rapido: false, pedirPausa: false, fichaFixa: '',
    mira: null, armado: '', // no toque: a casa mirada antes de erguer e o botão que espera o segundo toque
    ob: [], dist: [], distOrc: [], distOgro: [], trilha: [], caminho: 0, versao: 0,
    recusa: null, tremor: 0, mouseT: -99,
    dorT: 0, vencida: null, subiu: null, // só aparência: o clarão do portão e as faixas de onda vencida e de nível
    idSeq: 1, recorde: lerRecorde(),
    stats: { abates: 0, erguidas: 0, derrubadas: 0 },
    primeiraTorre: false,
  };
}
function iniciarPartida() {
  recalcular();
  state.proxima = composicao(1);
}

// ---- O herói: o mestre de obras sobe de nível ------------------------------------------------------
let racaEscolhida = 'humano'; // a raça da tela de escolha; recomeçar mantém a mesma
/** Um herói novo, da raça escolhida, no nível 1. */
function novoHeroi(raca) {
  return { raca, nivel: 1, xp: 0, construcao: '', guerra: '', cd: 0, golpeT: 0, golpes: 0, alvoX: 0 };
}
function fichaRaca(h) { return TABELAS.HEROI.racas[h.raca]; }
function fichaConstrucao(h) { return h.construcao ? TABELAS.HEROI.construcao[h.construcao] : null; }
function fichaGuerra(h) { return h.guerra ? TABELAS.HEROI.guerra[h.guerra] : null; }
/** O nome que a ficha mostra: a raça e as especialidades já escolhidas. */
function nomeHeroi(h) {
  const partes = [fichaRaca(h).nome];
  if (h.construcao) partes.push(fichaConstrucao(h).nome);
  if (h.guerra) partes.push(fichaGuerra(h).nome);
  return partes.join(' ');
}
/** A aparência que arte.js desenha: muda com a raça, o nível e as duas especialidades. */
function aparencia(h) { return { raca: h.raca, nivel: h.nivel, construcao: h.construcao, guerra: h.guerra }; }
/** Uma especialidade escolhida, com o valor do nível 5 quando ele já chegou lá. */
function valorEsp(f, k, h) { return f ? (h.nivel >= 5 && f[k + '5'] !== undefined ? f[k + '5'] : f[k]) : undefined; }
function multCusto() {
  const h = state && state.heroi;
  if (!h) return 1;
  return (fichaRaca(h).custo || 1) * (h.construcao === 'arquiteto' ? valorEsp(fichaConstrucao(h), 'custo', h) : 1);
}
function multVidaTorres() {
  const h = state.heroi;
  return (fichaRaca(h).vida || 1) * (h.construcao === 'pedreiro' ? valorEsp(fichaConstrucao(h), 'vida', h) : 1);
}
function multMartelo() {
  const h = state.heroi;
  return (fichaRaca(h).martelo || 1) * (h.construcao === 'engenheiro' ? valorEsp(fichaConstrucao(h), 'martelo', h) : 1)
    * (h.nivel >= 4 ? tune.melhoria_nivel4 : 1);
}
function multPasso() { const h = state.heroi; return (fichaRaca(h).passo || 1) * (h.nivel >= 4 ? tune.melhoria_nivel4 : 1); }
/** A experiência que falta, e o total do próximo nível (null no nível máximo). */
function proximoNivel(h) { const L = TABELAS.HEROI.niveis; return h.nivel < L.length ? L[h.nivel] : null; }
/** Qual escolha o herói ainda deve: a de construção no nível 2, a de guerra no 3. */
function escolhaPendente(h) {
  if (h.nivel >= 2 && !h.construcao) return 'construcao';
  if (h.nivel >= 3 && !h.guerra) return 'guerra';
  return '';
}
function ganharXp(v) {
  const h = state.heroi;
  if (!(v > 0)) return;
  h.xp += v * (fichaRaca(h).xp || 1);
  for (let alvo = proximoNivel(h); alvo !== null && h.xp >= alvo; alvo = proximoNivel(h)) subirNivel(h);
}
function subirNivel(h) {
  h.nivel += 1;
  const m = state.mestre;
  efeito('nivel', m.x, m.y + 0.2, { dur: 1.6, n: h.nivel });
  for (let k = 0; k < 8; k++) efeito('estrela', m.x + (rv() - 0.5) * 1.4, m.y - 0.2 + (rv() - 0.5) * 0.6, { dur: 0.8 + rv() * 0.6 });
  tocar('nivel');
  const txt = h.nivel === 2 ? 'Escolha a especialidade de construção' : h.nivel === 3 ? 'Escolha a especialidade de guerra'
    : h.nivel === 4 ? 'Melhoria: martelo, passo e ataque +' + Math.round((tune.melhoria_nivel4 - 1) * 100) + '%'
    : 'Especialidades mais fortes';
  if (h.nivel >= 4) state.subiu = { n: h.nivel, txt, t: 0 }; // nos níveis 2 e 3 quem comemora é a tela da escolha
  if (h.nivel >= 4) aplicarVidaTorres();
  events.push({ tipo: 'nivel', n: h.nivel });
}
/** Guarda a escolha de especialidade (tipo 'construcao' ou 'guerra'). */
function escolherEspecialidade(tipo, id) {
  const h = state.heroi;
  if (escolhaPendente(h) !== tipo || !TABELAS.HEROI[tipo][id]) return;
  h[tipo] = id;
  aplicarVidaTorres();
  const m = state.mestre;
  efeito('pilar', m.x, m.y + 0.3, { dur: 1.0, ouro: true });
  aviso(TABELAS.HEROI[tipo][id].nome + '!', m.x, m.y - 0.6, COR_AVISO.ouro);
  tocar('fanfarra');
  events.push({ tipo: 'especialidade', qual: tipo, id });
}
/** A vida máxima das torres acompanha o bônus do herói; a fração que cada uma tem fica igual. */
function aplicarVidaTorres() {
  for (const t of state.torres) {
    if (t.estado !== 'pronta') continue;
    const f = t.vida / t.vidaMax;
    t.vidaMax = vidaTorre(t); t.vida = f * t.vidaMax;
  }
}
/** O ataque do herói conforme a especialidade de guerra e o nível. */
function ataqueHeroi(h) {
  const G = fichaGuerra(h);
  if (!G || G.aura) return null;
  const mult = tune.dano_heroi; // o nível 4 acelera o ataque (em atualizarHeroi), não o dano
  return { dano: G.dano * mult, recarga: G.recarga, alcance: G.alcance, ar: G.ar,
    golpes: h.nivel >= 5 ? (G.golpes5 || 1) : 1, flechas: h.nivel >= 5 ? (G.flechas5 || 1) : 1,
    dardos: valorEsp(G, 'dardos', h) || 0 };
}
/** O herói luta quando não está martelando; o Pedreiro conserta as torres em volta dele. */
function atualizarHeroi(dt) {
  const h = state.heroi, m = state.mestre;
  if (h.golpeT > 0) h.golpeT = Math.max(0, h.golpeT - dt);
  const C = fichaConstrucao(h);
  if (C && C.reparo) {
    const rep = valorEsp(C, 'reparo', h);
    for (const t of state.torres) {
      if (t.estado !== 'pronta' || t.vida >= t.vidaMax || Math.hypot(t.cx + 0.5 - m.x, t.cy + 0.5 - m.y) > C.alcance) continue;
      t.vida = Math.min(t.vidaMax, t.vida + rep * dt); t.curando = 0.3;
    }
  }
  const a = ataqueHeroi(h);
  if (!a) return;
  if (h.cd > 0) h.cd -= dt * (h.nivel >= 4 ? tune.melhoria_nivel4 : 1);
  if (h.cd > 0 || m.martelando) return;
  const ox = m.x, oy = m.y - 0.2, e = alvo(ox, oy, a.alcance, a.ar);
  if (!e) return;
  if (h.guerra === 'guerreiro') {
    const alvos = [e];
    for (const o of state.inimigos) {
      if (alvos.length >= a.golpes) break;
      if (o !== e && !o.morto && !o.voa && Math.hypot(o.x - ox, o.y - oy) <= a.alcance) alvos.push(o);
    }
    while (alvos.length < a.golpes) alvos.push(e); // sem um segundo alvo, os dois golpes vão no mesmo
    for (const o of alvos) { ferir(o, a.dano); efeito('corte', o.x, o.y - 0.3, { dur: 0.2 }); }
    tocar('espada', 0.07);
  } else if (h.guerra === 'patrulheiro') {
    const alvos = [e];
    for (const o of state.inimigos) {
      if (alvos.length >= a.flechas) break;
      if (o !== e && !o.morto && Math.hypot(o.x - ox, o.y - oy) <= a.alcance) alvos.push(o);
    }
    for (const o of alvos) state.tiros.push({ k: 'flecha', x: ox, y: oy - 0.4, alvo: o.id, ax: o.x, ay: o.y, dano: a.dano, perfura: false, ang: 0 });
    tocar('arco', 0.05);
  } else if (h.guerra === 'mago') {
    for (let k = 0; k < a.dardos; k++) {
      state.tiros.push({ k: 'dardo', x: ox, y: oy - 0.6, alvo: e.id, ax: e.x, ay: e.y, dano: a.dano, ang: 0,
        curva: (k - (a.dardos - 1) / 2) * 0.9 });
    }
    tocar('magia', 0.05);
  }
  h.cd = a.recarga; h.golpeT = 0.22; h.golpes += 1;
  if (!m.andando) { m.lado = e.x >= m.x ? 1 : -1; m.dir = m.lado > 0 ? 'd' : 'e'; }
}
/** O Clérigo abençoa as torres em volta dele: ritmo e cura (roda junto com os santuários). */
function auraHeroi(dt) {
  const h = state.heroi, G = fichaGuerra(h);
  if (!G || !G.aura) return;
  const m = state.mestre, pressa = valorEsp(G, 'pressa', h), cura = valorEsp(G, 'cura', h);
  for (const t of state.torres) {
    if (t.estado !== 'pronta' || Math.hypot(t.cx + 0.5 - m.x, t.cy + 0.5 - m.y) > G.aura) continue;
    t.pressa = Math.max(t.pressa, pressa); t.abencoada = 0.2;
    if (t.vida < t.vidaMax) { t.vida = Math.min(t.vidaMax, t.vida + cura * dt); t.curando = 0.3; }
  }
}

// ---- O labirinto --------------------------------------------------------------------------------
function obstaculos(extra) {
  const ob = new Array(COLS * LINHAS).fill(0);
  for (const t of state.torres) ob[idx(t.cx, t.cy)] = 1;
  if (extra) for (const [c, l] of extra) ob[idx(c, l)] = 1;
  return ob;
}
/** Passos de cada casa até o portão, andando só por casas livres (busca em largura). */
function bfs(ob) {
  const d = new Array(COLS * LINHAS).fill(INF);
  const g = idx(PORTAO[0], PORTAO[1]);
  d[g] = 0;
  const fila = [g];
  for (let k = 0; k < fila.length; k++) {
    const i = fila[k], c = i % COLS, l = (i - c) / COLS;
    for (const [dc, dl] of DIRS) {
      const nc = c + dc, nl = l + dl;
      if (!chao(nc, nl)) continue;
      const j = idx(nc, nl);
      if (ob[j] || d[j] !== INF) continue;
      d[j] = d[i] + 1;
      fila.push(j);
    }
  }
  return d;
}
/** O caminho dos brutos: entrar numa casa com torre custa `parede` passos a mais (Dijkstra). */
function dijkstraBruto(ob, parede) {
  const n = COLS * LINHAS, d = new Array(n).fill(INF), feito = new Array(n).fill(false);
  d[idx(PORTAO[0], PORTAO[1])] = 0;
  for (;;) {
    let i = -1, v = INF;
    for (let j = 0; j < n; j++) if (!feito[j] && d[j] < v) { v = d[j]; i = j; }
    if (i < 0) break;
    feito[i] = true;
    const c = i % COLS, l = (i - c) / COLS, entrar = 1 + (ob[i] ? parede : 0);
    for (const [dc, dl] of DIRS) {
      const nc = c + dc, nl = l + dl;
      if (!chao(nc, nl)) continue;
      const j = idx(nc, nl);
      if (d[i] + entrar < d[j]) d[j] = d[i] + entrar;
    }
  }
  return d;
}
/** A próxima direção (índice de DIRS) que mais se aproxima do portão; null quando não há. */
function proximaCasa(c, l, dir, d) {
  let melhor = null, mv = d[idx(c, l)];
  for (const k of ORDEM_DIR[dir < 0 ? 0 : dir]) {
    const nc = c + DIRS[k][0], nl = l + DIRS[k][1];
    if (!chao(nc, nl)) continue;
    const v = d[idx(nc, nl)];
    if (v < mv) { mv = v; melhor = k; }
  }
  return melhor;
}
function proximaBruto(c, l, dir, db, ob, parede) {
  let melhor = null, mv = INF * 8;
  for (const k of ORDEM_DIR[dir < 0 ? 0 : dir]) {
    const nc = c + DIRS[k][0], nl = l + DIRS[k][1];
    if (!chao(nc, nl)) continue;
    const j = idx(nc, nl), v = db[j] + 1 + (ob[j] ? parede : 0);
    if (v < mv) { mv = v; melhor = k; }
  }
  return melhor;
}
/** As casas da trilha, do portal ao portão, na ordem em que um inimigo as anda. */
function trilhaDe(d) {
  const out = [[PORTAL[0], PORTAL[1]]];
  let c = PORTAL[0], l = PORTAL[1], dir = 0;
  if (d[idx(c, l)] >= INF) return out;
  for (let guarda = 0; guarda < 200 && !ehPortao(c, l); guarda++) {
    const k = proximaCasa(c, l, dir, d);
    if (k === null) break;
    c += DIRS[k][0]; l += DIRS[k][1]; dir = k;
    out.push([c, l]);
  }
  return out;
}
/** Refaz os caminhos depois de qualquer mudança nas torres. */
function recalcular() {
  const ob = obstaculos();
  state.ob = ob;
  state.dist = bfs(ob);
  state.distOrc = dijkstraBruto(ob, tune.parede_vale_orc);
  state.distOgro = dijkstraBruto(ob, tune.parede_vale_chefe);
  state.trilha = trilhaDe(state.dist);
  state.caminho = state.dist[idx(PORTAL[0], PORTAL[1])];
  state.versao++;
}
function casasDaFila() {
  return state.ordens.filter(o => o.tipo !== 'evoluir' && !o.iniciada).map(o => [o.cx, o.cy]);
}
/** true quando fechar a casa (c, l) deixaria o portal, ou um inimigo no chão, sem caminho. */
function cercaria(c, l, comFila) {
  const extra = [[c, l]].concat(comFila ? casasDaFila() : []);
  const d = bfs(obstaculos(extra));
  if (d[idx(PORTAL[0], PORTAL[1])] >= INF) return true;
  const fechadas = new Set(extra.map(([a, b]) => idx(a, b)));
  for (const e of state.inimigos) {
    if (e.voa || e.morto) continue;
    for (const p of [e.de, e.para]) {
      const j = idx(p[0], p[1]);
      if (!fechadas.has(j) && d[j] >= INF) return true;
    }
  }
  return false;
}
/** O labirinto como ficará depois das obras da fila, com a casa (c, l) também fechada. */
function previaComCasa(c, l) {
  const d = bfs(obstaculos([[c, l]].concat(casasDaFila())));
  return { trilha: trilhaDe(d), caminho: d[idx(PORTAL[0], PORTAL[1])] };
}

// ---- Procuras -----------------------------------------------------------------------------------
function torreEm(c, l) { return state.torres.find(t => t.cx === c && t.cy === l) || null; }
function torrePorId(id) { return state.torres.find(t => t.id === id) || null; }
function ruinaEm(c, l) { return state.ruinas.find(r => r.cx === c && r.cy === l) || null; }
function ordemEm(c, l) { return state.ordens.find(o => o.tipo !== 'evoluir' && !o.iniciada && o.cx === c && o.cy === l) || null; }
function inimigoPorId(id) { return state.inimigos.find(e => e.id === id) || null; }
function inimigoNaCasa(c, l) {
  return state.inimigos.some(e => !e.morto && !e.voa &&
    ((e.de[0] === c && e.de[1] === l) || (e.para[0] === c && e.para[1] === l)));
}
function torreSelecionada() { return state.sel && state.sel.k === 'torre' ? torrePorId(state.sel.id) : null; }
function ordemSelecionada() { return state.sel && state.sel.k === 'ordem' ? state.ordens.find(o => o.id === state.sel.id) || null : null; }
function heroiSelecionado() { return !!(state.sel && state.sel.k === 'heroi'); }

// ---- Torres -------------------------------------------------------------------------------------
function dadosTorre(t) { const T = TABELAS.TORRES[t.tipo]; return t.nivel >= 3 ? T.ramos[t.ramo] : T.niveis[t.nivel - 1]; }
function nomeTorre(t) { const T = TABELAS.TORRES[t.tipo]; return t.nivel >= 3 ? T.ramos[t.ramo].nome : T.nome; }
function vidaTorre(t) { return Math.round(dadosTorre(t).vida * tune.vida_torres * multVidaTorres()); }
function custoErguer(tipo) { return preco(TABELAS.TORRES[tipo].niveis[0].custo); }
function custoReerguer(r) { return Math.max(1, Math.ceil(tune.reconstrucao * r.investido)); }
function custoEvolucao(t, ramo) {
  const T = TABELAS.TORRES[t.tipo];
  if (t.nivel === 1) return preco(T.niveis[1].custo);
  if (t.nivel === 2 && ramo >= 0) return preco(T.ramos[ramo].custo);
  return 0;
}
function valorVenda(t) { return Math.floor(tune.venda * t.investido); }
function novaTorre(tipo, cx, cy, nivel, ramo, investido) {
  return { id: state.idSeq++, tipo, cx, cy, nivel, ramo, estado: 'pronta', vida: 1, vidaMax: 1, investido,
    cd: 0, flash: 0, pressa: 0, evoluindo: false, mostrarAlcance: 0, atacadaT: 0, curando: 0 };
}

// ---- A fila de obras ------------------------------------------------------------------------------
function filaCheia(c, l) {
  if (state.ordens.length < tune.fila_maxima) return false;
  aviso('A fila de obras está cheia', c + 0.5, l + 0.4, COR_AVISO.ruim); tocar('erro');
  return true;
}
function semOuro(custo, c, l) {
  if (state.ouro >= custo) return false;
  aviso('Falta ouro', c + 0.5, l + 0.4, COR_AVISO.ruim); tocar('erro');
  return true;
}
function pedirErguer(c, l) {
  const tipo = state.pincel, custo = custoErguer(tipo);
  if (filaCheia(c, l) || semOuro(custo, c, l)) return false;
  if (cercaria(c, l, true)) {
    aviso('Isso fecharia o caminho', c + 0.5, l + 0.4, COR_AVISO.ruim);
    state.recusa = { c, l, t: 0.7 }; tocar('erro');
    return false;
  }
  state.ouro -= custo;
  state.ordens.push({ id: state.idSeq++, tipo: 'erguer', torre: tipo, cx: c, cy: l, custo, progresso: 0,
    iniciada: false, torreId: 0, ruinaId: 0, ruina: null, alvo: 1, ramo: -1 });
  state.sel = null; state.versao++;
  tocar('clique');
  return true;
}
function pedirReerguer(r) {
  if (r.reservada) return false;
  const custo = custoReerguer(r);
  if (filaCheia(r.cx, r.cy) || semOuro(custo, r.cx, r.cy)) return false;
  if (cercaria(r.cx, r.cy, true)) {
    aviso('Isso fecharia o caminho', r.cx + 0.5, r.cy + 0.4, COR_AVISO.ruim);
    state.recusa = { c: r.cx, l: r.cy, t: 0.7 }; tocar('erro');
    return false;
  }
  state.ouro -= custo; r.reservada = true;
  state.ordens.push({ id: state.idSeq++, tipo: 'reerguer', torre: r.tipo, cx: r.cx, cy: r.cy, custo, progresso: 0,
    iniciada: false, torreId: 0, ruinaId: r.id, ruina: null, alvo: r.nivel, ramo: r.ramo });
  state.sel = null; state.versao++;
  tocar('clique');
  return true;
}
function pedirEvolucao(t, ramo) {
  if (!t || t.estado !== 'pronta') return;
  const x = t.cx + 0.5, y = t.cy;
  if (t.nivel >= 3) { aviso('Nível máximo', x, y, COR_AVISO.texto); return; }
  if (t.evoluindo) { aviso('Já está na fila de obras', x, y, COR_AVISO.texto); return; }
  if (t.nivel === 2 && ramo < 0) { aviso('Escolha o ramo: Z ou X', x, y, COR_AVISO.ouro); tocar('erro'); return; }
  const custo = custoEvolucao(t, ramo);
  if (filaCheia(t.cx, t.cy) || semOuro(custo, t.cx, t.cy)) return;
  state.ouro -= custo; t.evoluindo = true;
  state.ordens.push({ id: state.idSeq++, tipo: 'evoluir', torre: t.tipo, cx: t.cx, cy: t.cy, custo, progresso: 0,
    iniciada: true, torreId: t.id, ruinaId: 0, ruina: null, alvo: t.nivel + 1, ramo: t.nivel === 2 ? ramo : -1 });
  tocar('clique');
}
function cancelarOrdem(o, msg) {
  state.ordens = state.ordens.filter(x => x !== o);
  state.ouro += o.custo;
  if (o.tipo === 'evoluir') {
    const t = torrePorId(o.torreId);
    if (t) t.evoluindo = false;
  } else if (o.iniciada) {
    state.torres = state.torres.filter(t => t.id !== o.torreId);
    if (o.ruina) state.ruinas.push(Object.assign({}, o.ruina, { reservada: false }));
    recalcular();
  } else if (o.tipo === 'reerguer') {
    const r = state.ruinas.find(x => x.id === o.ruinaId);
    if (r) r.reservada = false;
  }
  if (state.sel && (state.sel.id === o.id || state.sel.id === o.torreId)) state.sel = null;
  state.versao++;
  if (msg) aviso(msg, o.cx + 0.5, o.cy + 0.3, COR_AVISO.texto);
}
function venderTorre(t) {
  if (t.estado === 'obra') {
    const o = state.ordens.find(x => x.torreId === t.id);
    if (o) cancelarOrdem(o, 'Obra cancelada: +' + o.custo);
    return;
  }
  let volta = valorVenda(t);
  for (const o of state.ordens.filter(x => x.tipo === 'evoluir' && x.torreId === t.id)) {
    volta += o.custo;
    state.ordens = state.ordens.filter(x => x !== o);
  }
  state.ouro += volta;
  state.torres = state.torres.filter(x => x !== t);
  if (state.sel && state.sel.id === t.id) state.sel = null;
  efeito('poeira', t.cx + 0.5, t.cy + 0.7, { dur: 0.5 });
  aviso('+' + volta + ' de ouro', t.cx + 0.5, t.cy + 0.2, COR_AVISO.ouro);
  tocar('moeda');
  recalcular();
}
function venderSelecao() {
  const t = torreSelecionada();
  if (t) { venderTorre(t); return; }
  const o = ordemSelecionada();
  if (o) cancelarOrdem(o, 'Obra cancelada: +' + o.custo);
}
function tempoDaOrdem(o) {
  return o.tipo === 'erguer' ? tune.tempo_erguer : o.tipo === 'reerguer' ? tune.tempo_reconstruir : tune.tempo_evoluir;
}
/** O ponto onde o mestre de obras fica para martelar: ao lado da casa, do lado mais perto dele. */
function pontoDeTrabalho(o, m) {
  const esq = o.cx + 0.5 - 0.78, dir = o.cx + 0.5 + 0.78;
  let x;
  if (esq < 0.25) x = dir;
  else if (dir > COLS - 0.25) x = esq;
  else x = Math.abs(m.x - esq) <= Math.abs(m.x - dir) ? esq : dir;
  return { x, y: Math.min(o.cy + 0.72, LINHAS - 1.3) };
}
/** Põe o andaime na casa (fechando-a) quando o mestre de obras chega. */
function iniciarObra(o) {
  if (inimigoNaCasa(o.cx, o.cy)) return 'espera';
  if (cercaria(o.cx, o.cy, false)) { cancelarOrdem(o, 'Obra cancelada: fecharia o caminho'); return 'cancelada'; }
  let t;
  if (o.tipo === 'erguer') t = novaTorre(o.torre, o.cx, o.cy, 1, -1, o.custo);
  else {
    const r = state.ruinas.find(x => x.id === o.ruinaId);
    if (!r) { cancelarOrdem(o); return 'cancelada'; }
    o.ruina = Object.assign({}, r);
    state.ruinas = state.ruinas.filter(x => x !== r);
    t = novaTorre(r.tipo, r.cx, r.cy, r.nivel, r.ramo, r.investido);
  }
  t.estado = 'obra'; t.vida = t.vidaMax = tune.vida_andaime;
  state.torres.push(t);
  o.iniciada = true; o.torreId = t.id;
  recalcular();
  return 'ok';
}
function concluirOrdem(o) {
  state.ordens = state.ordens.filter(x => x !== o);
  const t = torrePorId(o.torreId);
  if (!t) return;
  if (o.tipo === 'evoluir') {
    t.nivel = o.alvo;
    if (o.alvo === 3) t.ramo = o.ramo;
    const antes = t.vidaMax;
    t.vidaMax = vidaTorre(t);
    t.vida = Math.min(t.vidaMax, t.vida + Math.max(0, t.vidaMax - antes));
    t.investido += o.custo; t.evoluindo = false;
    aviso(t.nivel === 3 ? nomeTorre(t) + '!' : nomeTorre(t) + ': nível 2', t.cx + 0.5, t.cy - 0.2, COR_AVISO.bom);
  } else {
    t.estado = 'pronta'; t.vidaMax = vidaTorre(t); t.vida = t.vidaMax; t.cd = 0.3;
    if (o.tipo === 'erguer') state.stats.erguidas++;
    state.primeiraTorre = true;
  }
  t.mostrarAlcance = 1.6;
  ganharXp(tune.xp_obra);
  efeito('pilar', t.cx + 0.5, t.cy + 0.85, { dur: 0.9, ouro: o.tipo === 'evoluir' });
  for (let k = 0; k < 4; k++) efeito('poeira', t.cx + 0.2 + rv() * 0.6, t.cy + 0.85 + rv() * 0.15, { dur: 0.45 + rv() * 0.2 });
  state.tremor = Math.max(state.tremor, 0.08);
  tocar('erguer');
}

// ---- O mestre de obras -------------------------------------------------------------------------
/** A casa logo à frente do mestre de obras (onde o Espaço age), ou null fora do campo. */
function casaFrente() {
  const m = state.mestre;
  let c = Math.floor(m.x), l = Math.floor(m.y);
  if (m.dir === 'd') c = Math.floor(m.x + 0.7);
  else if (m.dir === 'e') c = Math.floor(m.x - 0.7);
  else if (m.dir === 'b') l = Math.floor(m.y + 0.7);
  else l = Math.floor(m.y - 0.7);
  return dentroCampo(c, l) ? [c, l] : null;
}
function atualizarMestre(dt) {
  const m = state.mestre, vel = tune.construtor_velocidade * multPasso(), [dx, dy] = m.ent;
  m.andando = false; m.martelando = false; m.esperando = false;
  if (dx || dy) { // as setas mandam; a fila espera, e o posto sai: ele fica onde você o deixar
    m.posto = null;
    const n = Math.hypot(dx, dy);
    m.x = limitar(m.x + dx / n * vel * dt, 0.25, COLS - 0.25);
    m.y = limitar(m.y + dy / n * vel * dt, 1.05, LINHAS - 1.3);
    if (dx) { m.dir = dx > 0 ? 'd' : 'e'; m.lado = dx; } else m.dir = dy > 0 ? 'b' : 'c';
    m.andando = true; m.passo += dt;
    return;
  }
  const o = state.ordens[0];
  if (!o) { if (m.posto) andarAte(m, m.posto[0], m.posto[1], vel, dt); return; }
  const p = pontoDeTrabalho(o, m), ddx = p.x - m.x, ddy = p.y - m.y, dd = Math.hypot(ddx, ddy);
  if (dd > 0.04) {
    const passo = Math.min(dd, vel * dt);
    m.x += ddx / dd * passo; m.y += ddy / dd * passo;
    if (Math.abs(ddx) > 0.01) m.lado = ddx > 0 ? 1 : -1;
    m.dir = m.lado > 0 ? 'd' : 'e';
    m.andando = true; m.passo += dt;
    return;
  }
  m.lado = o.cx + 0.5 >= m.x ? 1 : -1; m.dir = m.lado > 0 ? 'd' : 'e';
  if (!o.iniciada) {
    const r = iniciarObra(o);
    if (r === 'espera') { m.esperando = true; return; }
    if (r !== 'ok') return;
  }
  m.martelando = true;
  o.progresso += dt / tempoDaOrdem(o) * multMartelo();
  m.batida -= dt;
  if (m.batida <= 0) {
    m.batida = 0.3;
    tocar('martelo', 0.08);
    efeito('faisca', o.cx + 0.5 - m.lado * 0.3, o.cy + 0.55, { dur: 0.25 });
  }
  if (o.progresso >= 1) concluirOrdem(o);
}

/** Um passo do mestre de obras em direção a um ponto (o posto). */
function andarAte(m, x, y, vel, dt) {
  const ddx = x - m.x, ddy = y - m.y, dd = Math.hypot(ddx, ddy);
  if (dd <= 0.04) return;
  const passo = Math.min(dd, vel * dt);
  m.x += ddx / dd * passo; m.y += ddy / dd * passo;
  if (Math.abs(ddx) > 0.01) m.lado = ddx > 0 ? 1 : -1;
  m.dir = Math.abs(ddx) >= Math.abs(ddy) ? (m.lado > 0 ? 'd' : 'e') : (ddy > 0 ? 'b' : 'c');
  m.andando = true; m.passo += dt;
}
/** Marca o posto do mestre de obras numa casa: ele vai para lá e volta para lá depois das obras. */
function marcarPosto(c, l) {
  const m = state.mestre;
  m.posto = [c + 0.5, Math.min(l + 0.72, LINHAS - 1.3)];
  state.marcarPosto = false;
  aviso('Posto marcado', c + 0.5, l + 0.2, COR_AVISO.bom);
  efeito('anel', c + 0.5, l + 0.72, { dur: 0.45, r: 0.6, cor: '#ffe68a' });
  tocar('clique');
}

// ---- Inimigos -----------------------------------------------------------------------------------
function multVida(n) {
  const base = n <= ONDAS_CAMPANHA ? 1 + tune.vida_por_onda * (Math.max(1, n) - 1)
    : (1 + tune.vida_por_onda * (ONDAS_CAMPANHA - 1)) * Math.pow(1 + tune.vida_sem_fim, n - ONDAS_CAMPANHA);
  return base * tune.vida_inimigos;
}
function vidaDe(tipo, n) {
  const def = TABELAS.INIMIGOS[tipo];
  const mult = def.chefe ? multVida(n) / multVida(ONDAS_CAMPANHA) * tune.vida_inimigos : multVida(n);
  return Math.max(1, Math.round(def.vida * mult));
}
function criarInimigo(tipo, base) {
  const def = TABELAS.INIMIGOS[tipo], vida = vidaDe(tipo, Math.max(1, state.onda));
  const e = { id: state.idSeq++, tipo, vida, vidaMax: vida, armadura: def.armadura, voa: !!def.voa,
    x: 5.5, y: 0.5, de: [5, 0], para: [5, 0], t: 0, dir: 0, lado: 1,
    lento: 1, lentoT: 0, atordoadoT: 0, quebra: 0, quebraT: 0, flash: 0,
    atacando: 0, golpeT: 0, espera: def.bruto ? tune.aviso_portal : 0,
    curaT: def.cura_recarga || 0, chamados: 0, anda: 0, morto: false };
  if (base) {
    e.de = base.de.slice(); e.para = base.para.slice(); e.t = base.t; e.dir = base.dir;
    e.x = base.x; e.y = base.y; e.espera = 0;
  }
  if (e.voa) e.y = 0.35;
  if (!base) efeito('surge', 5.5, 0.6, { dur: 0.55 });
  state.inimigos.push(e);
  state.vistos[tipo] = true;
  if (def.chefe) { tocar('rugido', 0.5); aviso('O Ogro Rei chegou!', 5.5, 1.4, COR_AVISO.ruim); state.tremor = 0.4; }
  return e;
}
function velocidade(e) {
  return TABELAS.INIMIGOS[e.tipo].vel * tune.velocidade_inimigos * (e.lentoT > 0 ? e.lento : 1);
}
function armaduraDe(e) { return Math.max(0, e.armadura - (e.quebraT > 0 ? e.quebra : 0)); }
/** Todo dano em inimigo passa aqui. op.magico e op.perfura ignoram a armadura. */
function ferir(e, dano, op) {
  if (e.morto) return;
  op = op || {};
  let d = dano * tune.dano_torres;
  if (!op.magico && !op.perfura) d = Math.max(1, d - armaduraDe(e));
  e.vida -= d;
  if (!op.semBrilho) e.flash = 0.09;
  numeroDano(e, d);
  if (e.vida <= 0) matar(e);
}
/** O número de dano que sobe do inimigo; golpes seguidos no mesmo alvo somam no mesmo número. */
function numeroDano(e, d) {
  const u = state.efeitos.find(f => f.k === 'dano' && f.alvo === e.id && f.t < 0.25);
  if (u) { u.v += d; u.t = 0; u.x = e.x; u.y = e.y; }
  else efeito('dano', e.x, e.y, { dur: 0.75, v: d, alvo: e.id, voa: e.voa });
}
function lentificar(e, f, tempo) {
  if (!f || e.morto) return;
  if (TABELAS.INIMIGOS[e.tipo].chefe) f = 1 - (1 - f) * 0.5;
  e.lento = e.lentoT > 0 ? Math.min(e.lento, f) : f;
  e.lentoT = Math.max(e.lentoT, tempo);
}
function atordoar(e, tempo) {
  if (TABELAS.INIMIGOS[e.tipo].chefe) tempo *= 0.4;
  e.atordoadoT = Math.max(e.atordoadoT, tempo);
}
function matar(e) {
  if (e.morto) return;
  e.morto = true;
  const def = TABELAS.INIMIGOS[e.tipo], ouro = Math.max(1, Math.round(def.ouro * tune.ouro_abates));
  state.ouro += ouro; state.score += 1; state.stats.abates += 1;
  ganharXp(def.ouro * tune.xp_por_ouro);
  efeito('morte', e.x, e.y, { dur: 0.4, voa: e.voa, chefe: !!def.chefe });
  efeito('moeda', e.x, e.y - 0.3, { dur: 0.6 });
  efeito('alma', e.x, e.y, { dur: 0.9, voa: e.voa });
  efeito('ganho', e.x, e.y, { dur: 0.9, v: ouro, voa: e.voa });
  if (!e.voa) efeito('mancha', e.x, e.y, { dur: 6, chefe: !!def.chefe });
  tocar('morte', 0.04); tocar('moeda', 0.07);
  if (def.chefe) { aviso('O Ogro Rei caiu! +' + ouro, e.x, e.y - 0.8, COR_AVISO.ouro); state.tremor = 0.5; tocar('quebra'); }
}
function chegarAoCastelo(e) {
  if (e.morto) return;
  e.morto = true;
  const def = TABELAS.INIMIGOS[e.tipo];
  state.vidas = Math.max(0, state.vidas - def.vidas);
  state.tremor = Math.max(state.tremor, 0.25);
  state.dorT = 0.6;
  efeito('impacto', e.x, 10.9, { dur: 0.5 });
  aviso('-' + def.vidas + (def.vidas > 1 ? ' vidas' : ' vida'), 5.5, 10.5, COR_AVISO.ruim);
  tocar('vida', 0.12);
  events.push({ tipo: 'vida', resta: state.vidas });
  if (state.vidas <= 0 && !state.fim) {
    state.fim = 'derrota';
    state.gained = 'Você resistiu até a onda ' + state.onda + '.';
    events.push({ tipo: 'derrota', onda: state.onda });
    tocar('derrota');
  }
}
/** Escolhe o próximo passo de um inimigo parado numa casa. false: ficou (atacando ou sem saída). */
function decidir(e) {
  const [c, l] = e.de, def = TABELAS.INIMIGOS[e.tipo];
  let k;
  if (def.bruto || state.dist[idx(c, l)] >= INF) {
    const ogro = e.tipo === 'ogro';
    k = proximaBruto(c, l, e.dir, ogro ? state.distOgro : state.distOrc, state.ob,
      ogro ? tune.parede_vale_chefe : tune.parede_vale_orc);
  } else k = proximaCasa(c, l, e.dir, state.dist);
  if (k === null) return false;
  const nc = c + DIRS[k][0], nl = l + DIRS[k][1];
  if (DIRS[k][0]) e.lado = DIRS[k][0];
  if (state.ob[idx(nc, nl)]) {
    const t = torreEm(nc, nl);
    if (t) { e.atacando = t.id; e.golpeT = 0.5; return false; }
  }
  e.dir = k; e.para = [nc, nl];
  return true;
}
function moverChao(e, dt) {
  let passo = velocidade(e) * dt;
  e.anda += passo;
  for (let guarda = 0; guarda < 4 && passo > 0; guarda++) {
    if (e.de[0] === e.para[0] && e.de[1] === e.para[1] && !decidir(e)) break;
    const resta = 1 - e.t;
    if (passo < resta) { e.t += passo; break; }
    passo -= resta;
    e.de = e.para; e.t = 0;
    if (ehPortao(e.de[0], e.de[1])) { chegarAoCastelo(e); return; }
  }
  e.x = e.de[0] + 0.5 + (e.para[0] - e.de[0]) * e.t;
  e.y = e.de[1] + 0.5 + (e.para[1] - e.de[1]) * e.t;
}
function moverVoo(e, dt) {
  const v = velocidade(e);
  e.y += v * dt; e.anda += v * dt;
  const fase = e.y * 1.4 + e.id * 1.7;
  e.x = 5.5 + Math.sin(fase) * 0.35;
  e.lado = Math.cos(fase) >= 0 ? 1 : -1;
  if (e.y >= 11.25) chegarAoCastelo(e);
}
function atacar(e, def, dt) {
  const t = torrePorId(e.atacando);
  if (!t) { e.atacando = 0; return; }
  e.golpeT -= dt * (e.lentoT > 0 ? e.lento : 1);
  if (e.golpeT > 0) return;
  e.golpeT = def.golpe_recarga;
  ferirTorre(t, def.golpe * tune.golpe_brutos, e);
}
/** Todo dano em torre passa aqui. */
function ferirTorre(t, dano, e) {
  t.vida -= dano; t.flash = 0.12; t.atacadaT = 1.2;
  efeito('golpe', t.cx + 0.5, t.cy + 0.45, { dur: 0.22 });
  tocar('pancada', 0.08);
  if (t.estado === 'pronta' && e) {
    const s = dadosTorre(t);
    if (s.espinhos) ferir(e, s.espinhos, { magico: true });
  }
  if (t.vida <= 0) destruirTorre(t);
}
/** A torre derrubada vira ruína (a passagem abre); o andaime derrubado só some e devolve o ouro. */
function destruirTorre(t) {
  state.torres = state.torres.filter(x => x !== t);
  if (state.sel && state.sel.id === t.id) state.sel = null;
  if (t.estado === 'obra') {
    const o = state.ordens.find(x => x.torreId === t.id);
    if (o) {
      state.ordens = state.ordens.filter(x => x !== o);
      state.ouro += o.custo;
      if (o.ruina) state.ruinas.push(Object.assign({}, o.ruina, { reservada: false }));
    }
    aviso('Andaime derrubado', t.cx + 0.5, t.cy, COR_AVISO.ruim);
  } else {
    for (const o of state.ordens.filter(x => x.tipo === 'evoluir' && x.torreId === t.id)) {
      state.ordens = state.ordens.filter(x => x !== o);
      state.ouro += o.custo;
    }
    state.ruinas.push({ id: state.idSeq++, tipo: t.tipo, nivel: t.nivel, ramo: t.ramo, cx: t.cx, cy: t.cy,
      investido: t.investido, reservada: false });
    state.stats.derrubadas++;
    aviso('Torre derrubada!', t.cx + 0.5, t.cy, COR_AVISO.ruim);
    events.push({ tipo: 'torre_derrubada', cx: t.cx, cy: t.cy });
  }
  efeito('quebra', t.cx + 0.5, t.cy + 0.6, { dur: 0.7 });
  tocar('quebra', 0.1);
  state.tremor = Math.max(state.tremor, 0.2);
  recalcular();
}
function curarVizinhos(e, def, dt) {
  e.curaT -= dt;
  if (e.curaT > 0) return;
  e.curaT = def.cura_recarga;
  const q = def.cura * multVida(state.onda);
  let algum = false;
  for (const o of state.inimigos) {
    if (o === e || o.morto || o.vida >= o.vidaMax) continue;
    if (Math.hypot(o.x - e.x, o.y - e.y) > def.cura_alcance) continue;
    o.vida = Math.min(o.vidaMax, o.vida + q);
    efeito('cura', o.x, o.y - 0.5, { dur: 0.6 });
    algum = true;
  }
  if (algum) { efeito('anel', e.x, e.y, { dur: 0.45, r: def.cura_alcance, cor: '#b4dc6a' }); tocar('cura', 0.2); }
}
function conferirChamado(e, def) {
  const marcos = [0.75, 0.5, 0.25];
  while (e.chamados < marcos.length && e.vida / e.vidaMax <= marcos[e.chamados]) {
    e.chamados++;
    for (let k = 0; k < def.chama; k++) {
      const g = criarInimigo('goblin', e);
      g.t = Math.max(0, e.t - 0.25 * (k + 1));
    }
    aviso('O Ogro Rei chama reforços!', e.x, e.y - 1, COR_AVISO.ruim);
    tocar('rugido', 0.4);
  }
}
function atualizarInimigos(dt) {
  for (const e of state.inimigos) {
    if (e.morto) continue;
    const def = TABELAS.INIMIGOS[e.tipo];
    if (e.flash > 0) e.flash -= dt;
    if (e.lentoT > 0) e.lentoT -= dt;
    if (e.quebraT > 0) e.quebraT -= dt;
    if (e.espera > 0) { e.espera -= dt; continue; }
    if (e.atordoadoT > 0) { e.atordoadoT -= dt; continue; }
    if (def.cura) curarVizinhos(e, def, dt);
    if (def.chama) conferirChamado(e, def);
    if (e.voa) moverVoo(e, dt);
    else if (e.atacando) atacar(e, def, dt);
    else moverChao(e, dt);
  }
  state.inimigos = state.inimigos.filter(e => !e.morto);
}

// ---- Torres em ação -------------------------------------------------------------------------------
/** Quanto falta para o inimigo chegar ao portão; a torre mira quem está mais perto dele. */
function restante(e) {
  if (e.voa) return Math.max(0, 11.3 - e.y);
  return Math.min(state.dist[idx(e.para[0], e.para[1])], 500) + (1 - e.t);
}
function alvo(ox, oy, alcance, ar) {
  let melhor = null, mv = 1e9;
  for (const e of state.inimigos) {
    if (e.morto || (e.voa && !ar)) continue;
    if (Math.hypot(e.x - ox, e.y - oy) > alcance) continue;
    const r = restante(e);
    if (r < mv) { mv = r; melhor = e; }
  }
  return melhor;
}
function prever(e, tempo) {
  if (e.voa) return [e.x, e.y + velocidade(e) * tempo];
  const s = Math.min(velocidade(e) * tempo, 1 - e.t) * 0.8;
  return [e.x + (e.para[0] - e.de[0]) * s, e.y + (e.para[1] - e.de[1]) * s];
}
function disparar(t) {
  const s = dadosTorre(t), ox = t.cx + 0.5, oy = t.cy + 0.5;
  switch (t.tipo) {
    case 'arqueiros': {
      const e = alvo(ox, oy, s.alcance, true);
      if (!e) return false;
      state.tiros.push({ k: s.perfura ? 'virote' : 'flecha', x: ox, y: oy - 0.75, alvo: e.id, ax: e.x, ay: e.y,
        dano: s.dano, perfura: !!s.perfura, ang: 0 });
      tocar(s.perfura ? 'virote' : 'arco', 0.05);
      return true;
    }
    case 'catapulta': {
      const e = alvo(ox, oy, s.alcance, false);
      if (!e) return false;
      const [px, py] = prever(e, tune.voo_pedra);
      state.tiros.push({ k: 'pedra', x0: ox, y0: oy - 0.7, x1: px, y1: py, t: 0, dur: tune.voo_pedra,
        dano: s.dano, area: s.area, fogo: s.fogo || 0, fogoT: s.fogo_tempo || 0, x: ox, y: oy });
      tocar('catapulta', 0.1);
      return true;
    }
    case 'gelo': {
      if (s.pulso) {
        let algum = false;
        for (const e of state.inimigos) {
          if (e.morto || Math.hypot(e.x - ox, e.y - oy) > s.alcance) continue;
          ferir(e, s.dano, { magico: true }); lentificar(e, s.lento, s.lento_tempo); algum = true;
        }
        if (!algum) return false;
        efeito('anel', ox, oy, { dur: 0.5, r: s.alcance, cor: '#a6daff' });
        tocar('gelo', 0.1);
        return true;
      }
      const e = alvo(ox, oy, s.alcance, true);
      if (!e) return false;
      state.tiros.push({ k: s.quebra ? 'lanca' : 'gelo', x: ox, y: oy - 0.75, alvo: e.id, ax: e.x, ay: e.y,
        dano: s.dano, lento: s.lento, lentoT: s.lento_tempo, quebra: s.quebra || 0, quebraT: s.quebra_tempo || 0, ang: 0 });
      tocar('gelo', 0.08);
      return true;
    }
    case 'raio': {
      const e = alvo(ox, oy, s.alcance, true);
      if (!e) return false;
      const pts = [[ox, oy - 0.85]], atingidos = new Set();
      let atual = e, dano = s.dano;
      for (let k = 0; k < s.saltos && atual; k++) {
        pts.push([atual.x, atual.y - (atual.voa ? 0.55 : 0.3)]);
        atingidos.add(atual.id);
        ferir(atual, dano, { magico: true });
        if (s.atordoa) atordoar(atual, s.atordoa);
        dano *= tune.perda_raio;
        let prox = null, pd = tune.salto_raio;
        for (const o of state.inimigos) {
          if (o.morto || atingidos.has(o.id)) continue;
          const dd = Math.hypot(o.x - atual.x, o.y - atual.y);
          if (dd <= pd) { pd = dd; prox = o; }
        }
        atual = prox;
      }
      efeito('raio', ox, oy, { dur: 0.18, pts, forte: !!s.atordoa });
      tocar('raio', 0.08);
      return true;
    }
    case 'guarda': {
      if (s.todos) {
        let algum = false;
        for (const e of state.inimigos) {
          if (e.morto || e.voa || Math.hypot(e.x - ox, e.y - oy) > s.alcance) continue;
          ferir(e, s.dano); efeito('corte', e.x, e.y - 0.3, { dur: 0.2 }); algum = true;
        }
        if (!algum) return false;
      } else {
        const e = alvo(ox, oy, s.alcance, false);
        if (!e) return false;
        ferir(e, s.dano); efeito('corte', e.x, e.y - 0.3, { dur: 0.2 });
      }
      tocar('espada', 0.07);
      return true;
    }
  }
  return false;
}
function atualizarTorres(dt) {
  for (const t of state.torres) t.pressa = 0;
  for (const a of state.torres) { // santuários: curam e (no Altar) apressam quem está em volta
    if (a.estado !== 'pronta' || a.tipo !== 'santuario') continue;
    const s = dadosTorre(a);
    for (const t of state.torres) {
      if (t.estado !== 'pronta' || Math.hypot(t.cx - a.cx, t.cy - a.cy) > s.alcance) continue;
      if (s.pressa && t !== a) t.pressa = Math.max(t.pressa, s.pressa);
      if (t.vida < t.vidaMax) { t.vida = Math.min(t.vidaMax, t.vida + s.cura * dt); t.curando = 0.3; }
    }
  }
  auraHeroi(dt);
  for (const t of state.torres) {
    if (t.estado !== 'pronta' || t.tipo === 'santuario') continue;
    t.cd -= dt * (1 + t.pressa);
    if (t.cd > 0) continue;
    if (disparar(t)) { t.cd = dadosTorre(t).recarga; t.tiroT = 0.14; } else t.cd = 0;
  }
}

// ---- Flechas, pedras e fogo ----------------------------------------------------------------------
function atualizarTiros(dt) {
  const vel = tune.velocidade_flecha;
  for (const p of state.tiros) {
    if (p.k === 'pedra') {
      p.t += dt;
      const k = Math.min(1, p.t / p.dur);
      p.x = p.x0 + (p.x1 - p.x0) * k; p.y = p.y0 + (p.y1 - p.y0) * k;
      if (p.t >= p.dur) { p.fim = true; pousarPedra(p); }
      continue;
    }
    const e = inimigoPorId(p.alvo);
    if (e && !e.morto) { p.ax = e.x; p.ay = e.y - (e.voa ? 0.55 : 0.3); }
    let dx = p.ax - p.x, dy = p.ay - p.y;
    const dd = Math.hypot(dx, dy), passo = vel * dt;
    if (p.curva && dd > 0.6) { // o dardo abre em leque e depois fecha no alvo
      const f = Math.min(1, (dd - 0.6) / 2) * p.curva;
      const nx = -dy / dd, ny = dx / dd;
      dx += nx * f * dd * 0.5; dy += ny * f * dd * 0.5;
      const n2 = Math.hypot(dx, dy); dx = dx / n2 * dd; dy = dy / n2 * dd;
    }
    if (dd > 0.0001) p.ang = Math.atan2(dy, dx);
    if (dd <= passo + 0.05) {
      p.fim = true;
      if (e && !e.morto) acertar(p, e);
    } else { p.x += dx / dd * passo; p.y += dy / dd * passo; }
  }
  state.tiros = state.tiros.filter(p => !p.fim);
}
function acertar(p, e) {
  if (p.k === 'flecha' || p.k === 'virote') { ferir(e, p.dano, { perfura: p.perfura }); return; }
  if (p.k === 'dardo') { ferir(e, p.dano, { magico: true }); efeito('estalo', e.x, e.y - 0.35, { dur: 0.25 }); return; }
  ferir(e, p.dano);
  lentificar(e, p.lento, p.lentoT);
  if (p.quebra) { e.quebra = p.quebra; e.quebraT = p.quebraT; }
  efeito('gelinho', e.x, e.y - 0.3, { dur: 0.25 });
}
function pousarPedra(p) {
  for (const e of state.inimigos) {
    if (!e.morto && !e.voa && Math.hypot(e.x - p.x1, e.y - p.y1) <= p.area) ferir(e, p.dano);
  }
  efeito('anel', p.x1, p.y1, { dur: 0.35, r: p.area, cor: '#cfa36e' });
  for (let k = 0; k < 3; k++) efeito('poeira', p.x1 + (rv() - 0.5) * p.area, p.y1 + (rv() - 0.5) * p.area * 0.6, { dur: 0.4 });
  tocar('pedra', 0.08);
  if (p.fogo) state.fogos.push({ x: p.x1, y: p.y1, r: p.area * 0.85, t: 0, dur: p.fogoT, dano: p.fogo });
}
function atualizarFogos(dt) {
  for (const f of state.fogos) {
    f.t += dt;
    for (const e of state.inimigos) {
      if (!e.morto && !e.voa && Math.hypot(e.x - f.x, e.y - f.y) <= f.r) ferir(e, f.dano * dt, { magico: true, semBrilho: true });
    }
  }
  state.fogos = state.fogos.filter(f => f.t < f.dur);
}

// ---- Ondas --------------------------------------------------------------------------------------
function composicao(n) {
  if (n <= ONDAS_CAMPANHA) return TABELAS.ONDAS[n - 1].map(g => Object.assign({}, g));
  return gerarOndaSemFim(n);
}
/** Uma onda do modo sem fim: grupos sorteados até gastar a ameaça da onda. */
function gerarOndaSemFim(n) {
  const S = TABELAS.SEM_FIM, tipos = Object.keys(S.custo), grupos = [];
  let verba = S.ameaca_base + n * S.ameaca_por_onda;
  while (verba > 0.5 && grupos.length < 8) {
    const tipo = tipos[Math.floor(rng() * tipos.length)], c = S.custo[tipo];
    const max = Math.max(1, Math.min(12, Math.floor(verba / c)));
    const qtd = Math.max(1, Math.min(max, 3 + Math.floor(rng() * 8)));
    grupos.push({ tipo, n: qtd, cada: S.cada[tipo], espera: 1.2 });
    verba -= qtd * c;
  }
  if (n % S.chefe_a_cada === 0) grupos.splice(Math.floor(grupos.length / 2), 0, { tipo: 'ogro', n: 1, cada: 1, espera: 2 });
  return grupos;
}
/** Os instantes de entrada de cada inimigo da onda. */
function montarAgenda(grupos) {
  const lista = [], ritmo = tune.ritmo_entrada;
  let t = 0;
  grupos.forEach((g, i) => {
    if (i > 0) t += grupos[i - 1].cada * ritmo + (g.espera || 0);
    for (let k = 0; k < g.n; k++) {
      lista.push({ t, tipo: g.tipo });
      if (k < g.n - 1) t += g.cada * ritmo;
    }
  });
  return lista;
}
function chamarOnda(cedo) {
  if (state.fase !== 'preparo' || state.fim) return;
  if (cedo && state.onda >= 1 && state.contagem > 0) {
    const b = Math.floor(tune.bonus_chamar_cedo * state.contagem);
    if (b > 0) { state.ouro += b; aviso('+' + b + ' de ouro por chamar cedo', 5.5, 2.2, COR_AVISO.ouro); }
  }
  state.onda += 1; state.fase = 'onda';
  state.agenda = montarAgenda(state.proxima); state.agendaI = 0; state.agendaT = -1; // 1 s de runas antes do primeiro
  state.fichaFixa = '';
  tocar('trompa', 0.5);
  events.push({ tipo: 'onda', n: state.onda });
}
function fimDaOnda() {
  const n = state.onda, b = Math.round(tune.bonus_onda + tune.bonus_onda_por_numero * n);
  state.ouro += b;
  state.vencida = { n, b, t: 0 }; // a faixa dourada de onda vencida
  for (let k = 0; k < 10; k++) efeito('estrela', 1 + rv() * 9, 4.4 + rv() * 2, { dur: 0.9 + rv() * 0.6 });
  for (const t of state.torres) if (t.estado === 'pronta') t.vida = t.vidaMax;
  salvarRecorde(n);
  state.fase = 'preparo'; state.contagem = tune.pausa_entre_ondas;
  state.tiros = []; state.fogos = []; state.fichaFixa = '';
  state.proxima = composicao(n + 1);
  const novo = state.proxima.find(g => !state.vistos[g.tipo]);
  if (novo) state.fichaFixa = novo.tipo; // um inimigo novo vem aí: a ficha dele já fica aberta
  events.push({ tipo: 'onda_vencida', n });
  if (n === ONDAS_CAMPANHA && !state.semFim) {
    state.fim = 'vitoria';
    state.gained = 'O Ogro Rei caiu e as 10 ondas foram contidas.';
    tocar('vitoria');
  } else tocar('fanfarra');
}
function atualizarOnda(dt) {
  if (state.fase === 'preparo') {
    if (state.onda >= 1) {
      state.contagem -= dt;
      state.runas = Math.min(6, Math.floor(6 * (1 - Math.max(0, state.contagem) / tune.pausa_entre_ondas)));
      if (state.contagem <= 0) chamarOnda(false);
    } else state.runas = 0;
    return;
  }
  state.runas = state.agendaT < 0 ? Math.max(state.runas, Math.min(6, 1 + Math.floor((state.agendaT + 1) * 6))) : 6;
  state.agendaT += dt;
  while (state.agendaI < state.agenda.length && state.agenda[state.agendaI].t <= state.agendaT) {
    criarInimigo(state.agenda[state.agendaI].tipo);
    state.agendaI++;
  }
  if (state.agendaI >= state.agenda.length && state.inimigos.length === 0) fimDaOnda();
}

// ---- Efeitos e avisos (só aparência; rodam no passo para ficarem iguais em toda partida) -----------
function efeito(k, x, y, extra) {
  const e = Object.assign({ k, x, y, t: 0, dur: 0.4, s: rv() }, extra);
  state.efeitos.push(e);
  if (state.efeitos.length > 260) state.efeitos.shift();
  return e;
}
function aviso(txt, x, y, cor) {
  state.avisos.push({ txt, x, y, cor: cor || COR_AVISO.texto, t: 0, dur: 1.8 });
  if (state.avisos.length > 6) state.avisos.shift();
}
function atualizarEfeitos(dt) {
  for (const e of state.efeitos) e.t += dt;
  state.efeitos = state.efeitos.filter(e => e.t < e.dur);
  for (const a of state.avisos) a.t += dt;
  state.avisos = state.avisos.filter(a => a.t < a.dur);
  if (state.tremor > 0) state.tremor = Math.max(0, state.tremor - dt);
  if (state.dorT > 0) state.dorT = Math.max(0, state.dorT - dt);
  if (state.vencida) { state.vencida.t += dt; if (state.vencida.t > 2.4) state.vencida = null; }
  if (state.subiu) { state.subiu.t += dt; if (state.subiu.t > 2.6) state.subiu = null; }
  if (state.recusa) { state.recusa.t -= dt; if (state.recusa.t <= 0) state.recusa = null; }
  for (const t of state.torres) {
    if (t.flash > 0) t.flash = Math.max(0, t.flash - dt);
    if (t.tiroT > 0) t.tiroT = Math.max(0, t.tiroT - dt);
    if (t.abencoada > 0) t.abencoada = Math.max(0, t.abencoada - dt);
    if (t.mostrarAlcance > 0) t.mostrarAlcance = Math.max(0, t.mostrarAlcance - dt);
    if (t.atacadaT > 0) t.atacadaT = Math.max(0, t.atacadaT - dt);
    if (t.curando > 0) t.curando = Math.max(0, t.curando - dt);
  }
}

// ---- Comandos do jogador ---------------------------------------------------------------------------
function escolherPincel(tipo) { state.pincel = tipo; state.sel = null; tocar('clique'); }
/** Espaço, clique ou toque numa casa: abre a torre ou a obra que está ali, reergue a ruína ou ergue a torre escolhida. */
function agirNaCasa(cel) {
  if (!cel) return;
  const [c, l] = cel;
  if (!dentroCampo(c, l)) return;
  state.armado = '';
  const t = torreEm(c, l);
  if (t) { state.sel = { k: 'torre', id: t.id }; tocar('clique'); return; }
  const o = ordemEm(c, l);
  if (o) { state.sel = { k: 'ordem', id: o.id }; tocar('clique'); return; }
  const r = ruinaEm(c, l);
  if (r) { pedirReerguer(r); return; }
  pedirErguer(c, l);
}
/** No toque, gastar ouro pede dois toques: o primeiro mostra o preço e o caminho novo. */
function pedeConfirmacao(cel) {
  const [c, l] = cel, r = ruinaEm(c, l);
  return !torreEm(c, l) && !ordemEm(c, l) && !(r && r.reservada);
}
function acionar(b, toque) {
  if (toque && (b.acao === 'evoluir' || b.acao === 'vender')) { // o primeiro toque só mostra o que vai acontecer
    const chave = b.acao + (b.ramo === undefined ? '' : b.ramo);
    if (state.armado !== chave) { state.armado = chave; tocar('clique', 0.03); return; }
  }
  state.armado = '';
  if (b.acao === 'pincel') escolherPincel(b.tipo);
  else if (b.acao === 'onda') chamarOnda(true);
  else if (b.acao === 'rapido') state.rapido = !state.rapido;
  else if (b.acao === 'pausa') state.pedirPausa = true;
  else if (b.acao === 'som') setMuted(!muted);
  else if (b.acao === 'evoluir') pedirEvolucao(torreSelecionada(), b.ramo);
  else if (b.acao === 'vender') venderSelecao();
  else if (b.acao === 'ficha') { state.fichaFixa = state.fichaFixa === b.tipo ? '' : b.tipo; state.sel = null; state.mira = null; }
  else if (b.acao === 'erguer') { const m = state.mira; state.mira = null; agirNaCasa(m); }
  else if (b.acao === 'desistir') { state.mira = null; state.sel = null; state.marcarPosto = false; }
  else if (b.acao === 'heroi') { state.sel = heroiSelecionado() ? null : { k: 'heroi' }; state.mira = null; state.fichaFixa = ''; state.marcarPosto = false; }
  else if (b.acao === 'posto') state.marcarPosto = !state.marcarPosto;
  tocar('clique', 0.03);
}
function clicar(c) {
  if (c.b === 2) { state.sel = null; state.mira = null; state.armado = ''; return; }
  const b = botaoEm(c.x, c.y);
  if (b) { acionar(b, c.toque); return; }
  const cel = casaNoPonto(c.x, c.y);
  if (state.marcarPosto) { if (cel) marcarPosto(cel[0], cel[1]); else state.marcarPosto = false; return; }
  if (!cel) { state.mira = null; state.armado = ''; return; }
  state.mouseT = c.toque ? -99 : state.t;
  if (c.toque && pedeConfirmacao(cel)) {
    const m = state.mira;
    if (m && m[0] === cel[0] && m[1] === cel[1]) { state.mira = null; agirNaCasa(cel); }
    else { state.mira = cel; state.sel = null; state.armado = ''; state.fichaFixa = ''; tocar('clique', 0.03); }
    return;
  }
  state.mira = null;
  agirNaCasa(cel);
}
function tratarEntrada() {
  if (mouse.mexeu) { mouse.mexeu = false; state.mouseT = state.t; }
  for (let k = 1; k <= 6; k++) if (pressed('Digit' + k) || pressed('Numpad' + k)) escolherPincel(ORDEM_TORRES[k - 1]);
  if (pressed('KeyN')) chamarOnda(true);
  if (pressed('KeyF')) state.rapido = !state.rapido;
  if (pressed('Space')) { state.mouseT = -99; state.mira = null; agirNaCasa(casaFrente()); }
  if (pressed('KeyU')) pedirEvolucao(torreSelecionada(), -1);
  if (pressed('KeyZ')) pedirEvolucao(torreSelecionada(), 0);
  if (pressed('KeyX')) pedirEvolucao(torreSelecionada(), 1);
  if (pressed('KeyV') || pressed('Delete') || pressed('Backspace')) venderSelecao();
  if (pressed('Escape')) { state.sel = null; state.mira = null; state.marcarPosto = false; }
  if (pressed('KeyH')) { state.sel = heroiSelecionado() ? null : { k: 'heroi' }; state.mira = null; state.marcarPosto = false; }
  const dx = (down.has('ArrowRight') ? 1 : 0) - (down.has('ArrowLeft') ? 1 : 0);
  const dy = (down.has('ArrowDown') ? 1 : 0) - (down.has('ArrowUp') ? 1 : 0);
  state.mestre.ent = [dx, dy];
  if (dx || dy) state.mouseT = -99;
  for (const c of cliques) clicar(c);
  if (state.mira && !pedeConfirmacao(state.mira)) state.mira = null; // a casa mirada ganhou uma obra
  if (state.armado && !torreSelecionada()) state.armado = '';
  if (state.marcarPosto && !heroiSelecionado()) state.marcarPosto = false;
}

// ---- O passo do jogo ----------------------------------------------------------------------------
/** Um passo de jogo: lê a entrada uma vez e roda a simulação uma vez (duas no modo 2×). */
function atualizarJogo(dt) {
  tratarEntrada();
  const n = state.rapido ? 2 : 1;
  for (let i = 0; i < n && !state.fim; i++) simular(dt);
}
function simular(dt) {
  state.t += dt;
  atualizarOnda(dt);
  atualizarMestre(dt);
  atualizarHeroi(dt);
  atualizarTorres(dt);
  atualizarInimigos(dt);
  atualizarTiros(dt);
  atualizarFogos(dt);
  atualizarEfeitos(dt);
}

// ---- Dicas (ensinam fazendo, uma de cada vez) ----------------------------------------------------
function dicaAtual() {
  const s = state, toque = ehToque();
  const verbo = toque ? 'Toque' : 'Clique';
  if (s.fase === 'preparo') {
    if (s.onda === 0) {
      const total = s.torres.length + s.ordens.filter(o => o.tipo === 'erguer').length;
      if (total === 0) return toque ? 'Toque numa casa para ver o caminho novo. Toque de novo para erguer.'
        : 'Clique numa casa para erguer a torre (ou ande com as setas e aperte Espaço).';
      if (!s.primeiraTorre) return 'O mestre de obras corre até a obra e martela o andaime.';
      if (total < 5) return 'A trilha desvia das torres. Faça um caminho longo, em zigue-zague.';
      return toque ? 'Pronto? Toque em Chamar para trazer a onda 1.' : 'Pronto? Aperte N ou o botão Chamar para trazer a onda 1.';
    }
    const novos = s.proxima.map(g => g.tipo).filter(tipo => !s.vistos[tipo]);
    if (novos.includes('ogro')) return 'O Ogro Rei vem aí: derruba paredes e chama goblins quando apanha.';
    if (novos.includes('orc')) return 'Orcs derrubam a parede que os faz dar a volta. A ruína vira brecha: reerga-a.';
    if (novos.includes('morcego')) return 'Morcegos voam reto pelo meio. Só Arqueiros, Gelo e Raio os acertam.';
    if (novos.includes('esqueleto')) return 'Esqueletos têm escudo. Raio e Balestra passam por ele.';
    if (novos.includes('xama')) return 'Xamãs curam quem está perto. Derrube-os primeiro.';
    if (novos.includes('lobo')) return 'Lobos são rápidos: caminho longo e Gelo os seguram.';
    if (s.ruinas.some(r => !r.reservada)) return verbo + ' na ruína para reerguê-la pela metade do preço.';
    const h = s.heroi;
    if (h.guerra && !s.mestre.posto && h.golpes < 12) return h.guerra === 'clerigo'
      ? (toque ? 'O Clérigo abençoa as torres perto dele. Toque no emblema dele e marque um posto.'
        : 'O Clérigo abençoa as torres perto dele. Leve-o com as setas para o meio delas.')
      : (toque ? 'O mestre de obras agora luta. Toque no emblema dele e marque um posto na trilha.'
        : 'O mestre de obras agora luta. Leve-o com as setas para perto da trilha.');
    if (!s.torres.some(t => t.nivel >= 2)) return toque ? 'Toque numa torre e depois em Evoluir.' : 'Clique numa torre e aperte U para evoluí-la.';
    if (!s.torres.some(t => t.nivel >= 3)) return toque ? 'Na torre de nível 2, escolha um dos dois ramos.' : 'Na torre de nível 2, Z e X escolhem um dos dois ramos.';
    return '';
  }
  if (s.ruinas.some(r => !r.reservada)) return 'Uma torre caiu e abriu uma brecha. ' + verbo + ' na ruína para reerguê-la!';
  if (s.onda === 1 && s.agendaT < 7) return 'As torres atiram sozinhas. Cada abate paga ouro e experiência.';
  if (s.heroi.nivel === 1 && s.onda <= 2) return 'Obras e abates dão experiência. No nível 2 o mestre de obras escolhe um ofício.';
  return '';
}
