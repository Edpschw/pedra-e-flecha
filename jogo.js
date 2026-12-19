// PROTOTYPE - NOT FOR PRODUCTION
// Question: Erguer o labirinto enquanto o herói luta na trilha, fase após fase, rende um herói que dá gosto evoluir?
// Date: 2026-12-13
// As regras: as fases e seus mapas, o labirinto, as obras, as torres, o herói em campo, os inimigos,
// as ondas, o ouro e as vidas, e o perfil do herói (experiência, atributos, ofício, classe e estrelas),
// que fica no navegador de uma fase para a outra. Tudo roda no passo fixo de index.html e lê os
// números de CONFIG (tune.<nome>) e de TABELAS a cada uso. Todo sorteio do jogo passa por rng().
'use strict';

const INF = 9999;                 // distância de uma casa sem saída (finita: o estado segue serializável)
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]];                              // baixo, esquerda, direita, cima
const ORDEM_DIR = [[0, 1, 2, 3], [1, 0, 2, 3], [2, 0, 1, 3], [3, 0, 1, 2]];   // a direção anterior primeiro
const ORDEM_TORRES = ['arqueiros', 'catapulta', 'gelo', 'raio', 'guarda', 'santuario'];
const ATRIBUTOS = ['forca', 'vigor', 'agilidade', 'engenho'];
const CHAVE_PERFIL = 'pedra-e-flecha.heroi.v1';
const COR_AVISO = { texto: '#efe6d2', bom: '#b4dc6a', ruim: '#e8704a', ouro: '#f2c14e', gelo: '#a6daff' };

function idx(c, l) { return l * COLS + c; }
function dentroCampo(c, l) { return c >= 0 && c < COLS && l >= 1 && l <= LINHAS - 2; }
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

// ---- O mapa da fase em jogo (lerMapa fica em arte.js, que desenha o mesmo mapa) ------------------
let MAPA = null; // { n, def, portais: [[c, 0]...], portao: [c, 11], bloq }
function montarMapa(n) { MAPA = Object.assign({ n, def: TABELAS.FASES[n] }, lerMapa(TABELAS.FASES[n])); }
function totalOndas() { return MAPA.def.ondas.length; }
function ehPortal(c, l) { return l === 0 && MAPA.portais.some(p => p[0] === c); }
function ehPortao(c, l) { return c === MAPA.portao[0] && l === MAPA.portao[1]; }
/** A casa do campo fechada por rocha (1) ou água (2); 0 quando é chão. */
function bloqueio(c, l) { return dentroCampo(c, l) ? MAPA.bloq[idx(c, l)] : 0; }
/** Casa onde um inimigo pode pisar, sem contar as torres: o campo livre, os portais e o portão. */
function chao(c, l) { return (dentroCampo(c, l) && !MAPA.bloq[idx(c, l)]) || ehPortal(c, l) || ehPortao(c, l); }

// ---- O perfil do herói: fica no navegador de uma fase para a outra -------------------------------------
let perfil = null;      // raça, experiência, atributos, ofício, classe, estrelas e recordes de cada fase
let perfilDemo = false; // um perfil de teste (?nivel= no endereço): nunca vai para o navegador
function perfilNovo(raca) {
  return { v: 1, raca: Object.hasOwn(TABELAS.HEROI.racas, raca) ? raca : 'humano', xp: 0, forca: 0, vigor: 0, agilidade: 0, engenho: 0,
    construcao: '', guerra: '', estrelas: TABELAS.FASES.map(() => 0), recordes: TABELAS.FASES.map(() => 0),
    magias: MAGIAS_INICIAIS.slice(), talentos: ['nascente'],
    mochila: [], equip: equipVazio(), itemSeq: 1 };
}
/** O perfil guardado, conferido campo a campo; null quando não há (ou não dá para ler). */
function lerPerfil() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem(CHAVE_PERFIL) || 'null'); } catch (e) { return null; }
  if (!p || typeof p.raca !== 'string') return null;
  // Só sugerimos uma raça. O salvamento original continua intacto até a confirmação.
  const antigas = ['gnomo', 'meioorc', 'dracano', 'vulpino', 'silvano', 'nereida', 'forjado'];
  const reescolher = antigas.includes(p.raca);
  if (!reescolher && !Object.hasOwn(TABELAS.HEROI.racas, p.raca)) return null;
  const sugestao = p.raca === 'meioorc' ? 'orc' : p.raca === 'gnomo' ? 'halfling' : 'humano';
  const q = perfilNovo(reescolher ? sugestao : p.raca), max = TABELAS.HEROI.atributo_max;
  if (reescolher) q.reescolherRaca = true;
  q.xp = Math.max(0, Number(p.xp) || 0);
  for (const a of ATRIBUTOS) q[a] = limitar(Math.floor(Number(p[a]) || 0), 0, max);
  if (Object.hasOwn(TABELAS.HEROI.construcao, p.construcao)) q.construcao = p.construcao;
  if (Object.hasOwn(TABELAS.HEROI.guerra, p.guerra)) q.guerra = p.guerra;
  q.estrelas = TABELAS.FASES.map((_, i) => limitar(Math.floor(Number(p.estrelas && p.estrelas[i]) || 0), 0, 3));
  q.recordes = TABELAS.FASES.map((_, i) => Math.max(0, Math.floor(Number(p.recordes && p.recordes[i]) || 0)));
  // os itens chegaram na iteração 5: um herói salvo antes vem sem mochila e começa com ela vazia
  q.mochila = (Array.isArray(p.mochila) ? p.mochila : []).map(lerItem).filter(Boolean).slice(0, 60);
  for (const sl of SLOTS) { const it = lerItem(p.equip && p.equip[sl]); if (it && it.slot === sl) q.equip[sl] = it; }
  let n = 1;
  for (const it of q.mochila) it.id = n++;
  for (const sl of SLOTS) if (q.equip[sl]) q.equip[sl].id = n++;
  prepararPoderes(q, p);
  q.itemSeq = n;
  return q;
}
function salvarPerfil() {
  if (perfilDemo || !perfil || perfil.reescolherRaca) return;
  try { localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil)); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
}
function apagarPerfil() {
  perfil = null;
  if (perfilDemo) return;
  try { localStorage.removeItem(CHAVE_PERFIL); } catch (e) { /* nada a apagar */ }
}
function nivelDe(xp) { const L = TABELAS.HEROI.niveis; let n = 1; while (n < L.length && xp >= L[n]) n++; return n; }
function nivelHeroi() { return nivelDe(perfil.xp); }
/** A experiência que leva ao próximo nível, ou null no nível máximo. */
function xpProximo(n) { const L = TABELAS.HEROI.niveis; return n < L.length ? L[n] : null; }
function pontosLivres(p) {
  return Math.max(0, (nivelDe(p.xp) - 1) * tune.pontos_por_nivel - ATRIBUTOS.reduce((a, k) => a + p[k], 0));
}
/** A escolha que o herói ainda deve: o ofício (construção) no nível 2, a classe (guerra) no 3. */
function escolhaPendente(p) {
  const n = nivelDe(p.xp);
  if (n >= 2 && !p.construcao) return 'construcao';
  if (n >= 3 && !p.guerra) return 'guerra';
  return '';
}
function temPendencia(p) { return pontosLivres(p) > 0 || !!escolhaPendente(p); }
function gastarPonto(attr) {
  if (!ATRIBUTOS.includes(attr) || pontosLivres(perfil) <= 0 || perfil[attr] >= TABELAS.HEROI.atributo_max) return false;
  perfil[attr] += 1; salvarPerfil();
  return true;
}
function escolherEspecialidade(tipo, id) {
  if (escolhaPendente(perfil) !== tipo || !TABELAS.HEROI[tipo][id]) return false;
  perfil[tipo] = id; salvarPerfil();
  return true;
}
/** A fase n já pode ser jogada: a primeira sempre; as outras depois de vencer a anterior. */
function faseAberta(n) { return n === 0 || (perfil && perfil.estrelas[n - 1] > 0); }

function fichaRaca(p) { return TABELAS.HEROI.racas[p.raca] || TABELAS.HEROI.racas.humano; }
function fichaConstrucao(p) { return p.construcao ? TABELAS.HEROI.construcao[p.construcao] : null; }
// Os pontos raciais não consomem os pontos ganhos ao subir de nível.
function atributoHeroi(p, chave) { return p[chave] + (fichaRaca(p).atributos || 0); }
function fichaGuerra(p) { return p.guerra ? TABELAS.HEROI.guerra[p.guerra] : null; }
/** O nome que a ficha mostra: a raça e o que ele já escolheu. */
function nomeHeroi(p) {
  const partes = [fichaRaca(p).nome];
  if (p.construcao) partes.push(fichaConstrucao(p).nome);
  if (p.guerra) partes.push(fichaGuerra(p).nome);
  return partes.join(' ');
}
/** A aparência que arte.js desenha: a raça, a figura do nível e as duas escolhas. */
function aparencia(p) {
  const A = TABELAS.HEROI.arte;
  const eq = {};
  for (const sl of SLOTS) { const it = p.equip && p.equip[sl]; if (it) eq[sl] = { base: it.base, r: it.r }; }
  return { raca: p.raca, nivel: A[Math.min(A.length, nivelDe(p.xp)) - 1] || 1, construcao: p.construcao, guerra: p.guerra, eq };
}
/** Uma especialidade escolhida, com o valor da mestria quando o herói já chegou lá. */
function valorEsp(f, k, p) { return f ? (nivelDe(p.xp) >= TABELAS.HEROI.mestria && f[k + '5'] !== undefined ? f[k + '5'] : f[k]) : undefined; }
function mestria(p) { return nivelDe(p.xp) >= TABELAS.HEROI.mestria; }
function multCusto() {
  const p = perfil;
  if (!p) return 1;
  return (fichaRaca(p).custo || 1) * (p.construcao === 'arquiteto' ? valorEsp(fichaConstrucao(p), 'custo', p) : 1);
}
/** Raça, ofício e equipamentos se combinam mesmo depois de o herói atingir a mestria. */
function bonusDeRaca(chave, p = perfil) { return (p && fichaRaca(p)[chave]) || 1; }
function multVidaTorres() { const p = perfil; return bonusDeRaca('vida_torres') * (p && p.construcao === 'pedreiro' ? valorEsp(fichaConstrucao(p), 'vida', p) : 1); }
function multMartelo() { const p = perfil; return bonusDeRaca('martelo') * (p && p.construcao === 'engenheiro' ? valorEsp(fichaConstrucao(p), 'martelo', p) : 1); }
function multAlcanceTorres() { const p = perfil; return bonusDeRaca('alcance_torres') * (p && p.construcao === 'engenheiro' ? valorEsp(fichaConstrucao(p), 'alcance_torres', p) : 1); }
/** O dano das torres: o ajuste geral e o Engenho do herói. */
function multDanoTorres() {
  return tune.dano_torres * bonusDeRaca('dano_torres') * (1 + (perfil ? atributoHeroi(perfil, 'engenho') : 0) * tune.engenho_passo) * Math.max(0.2, 1 + bonusItens(perfil).torres / 100);
}
function multDanoHeroi(p = perfil) {
  return tune.dano_heroi * (1 + atributoHeroi(p, 'forca') * tune.forca_passo) * bonusDeRaca('dano', p) * Math.max(0.2, 1 + bonusItens(p).dano / 100);
}
function multRitmoHeroi(p = perfil) { return bonusDeRaca('ritmo', p) * (1 + atributoHeroi(p, 'agilidade') * tune.agilidade_passo) * Math.max(0.3, 1 + bonusItens(p).ritmo / 100); }
function passoHeroi() {
  return tune.heroi_passo * (fichaRaca(perfil).passo || 1) * (1 + atributoHeroi(perfil, 'agilidade') * tune.agilidade_passo) * Math.max(0.5, 1 + bonusItens(perfil).passo / 100);
}
function vidaMaxHeroi() {
  const p = perfil;
  return Math.round((tune.heroi_vida + atributoHeroi(p, 'vigor') * tune.vigor_passo + (nivelDe(p.xp) - 1) * tune.heroi_vida_nivel + bonusItens(p).vida) * (fichaRaca(p).vida_heroi || 1));
}
/** A experiência: o bônus da raça e o dos itens. */
function multXp(p) { return (fichaRaca(p).xp || 1) * Math.max(0, 1 + bonusItens(p).xp / 100); }
/** A fração do dano que passa pela defesa dos itens: defesa_meia de defesa corta pela metade. */
function fatorDefesa(p) { const d = Math.max(0, bonusItens(p).defesa); return tune.defesa_meia / (tune.defesa_meia + d); }

// ---- Itens: caem dos monstros, o herói recolhe andando e equipa entre as fases -------------------------
// Um item: { id, slot, base, r (raridade, 0 a 3), f (a fase onde caiu), st: { atributo: valor }, novo }.
// Só dados simples: vai inteiro para o navegador dentro do perfil.
const SLOTS = ['arma', 'elmo', 'armadura', 'botas', 'amuleto'];
function equipVazio() { const e = {}; for (const sl of SLOTS) e[sl] = null; return e; }
function raridade(it) { return TABELAS.ITENS.raridades[it.r] || TABELAS.ITENS.raridades[0]; }
function modeloItem(it) { return TABELAS.ITENS.slots[it.slot].bases[it.base]; }
/** Um item lido do navegador, conferido campo a campo; null quando não serve. */
function lerItem(o) {
  const I = TABELAS.ITENS;
  if (!o || !SLOTS.includes(o.slot) || typeof o.base !== 'string' || !Object.hasOwn(I.slots[o.slot].bases, o.base)) return null;
  const st = {};
  if (o.st && typeof o.st === 'object') for (const k of Object.keys(o.st)) {
    const v = Math.round(Number(o.st[k]));
    if (Object.hasOwn(I.stats, k) && Number.isFinite(v) && v !== 0) st[k] = limitar(v, -500, 5000);
  }
  return { id: 0, slot: o.slot, base: o.base, r: limitar(Math.floor(Number(o.r) || 0), 0, I.raridades.length - 1),
    f: limitar(Math.floor(Number(o.f) || 0), 0, TABELAS.FASES.length - 1), st, novo: !!o.novo };
}
/** Só os encaixes ocupados contam. A segunda e a quarta peças somam seus bônus uma vez cada. */
function bonusItens(p) {
  const b = { dano: 0, ritmo: 0, vida: 0, defesa: 0, passo: 0, torres: 0, xp: 0, mana: 0, magia: 0 };
  const pecas = {};
  if (p && p.equip) for (const sl of SLOTS) {
    const it = p.equip[sl];
    if (!it) continue;
    for (const k in it.st) if (k in b) b[k] += it.st[k];
    const id = modeloItem(it).conjunto;
    if (!id) continue;
    pecas[id] = (pecas[id] || 0) + 1;
    const extra = TABELAS.ITENS.conjuntos[id].bonus[pecas[id]];
    if (extra) for (const k in extra) b[k] += extra[k];
  }
  return b;
}
/** Sorteia a raridade: as melhores ficam mais prováveis a cada fase; nunca abaixo de rmin. */
function sortearRaridade(rmin, fase) {
  const R = TABELAS.ITENS.raridades, sorte = tune.sorte_por_fase * fase;
  let tot = 0;
  const pesos = R.map((x, i) => { const w = i < rmin ? 0 : x.peso * (1 + sorte * i); tot += w; return w; });
  let v = rng() * tot;
  for (let i = 0; i < R.length; i++) { if (pesos[i] <= 0) continue; v -= pesos[i]; if (v <= 0) return i; }
  return R.length - 1;
}
/** Um item novo, sorteado com rng(): o encaixe, o modelo, a raridade e os números (que crescem com a fase). */
function gerarItem(rmin, fase, slot, chefe) {
  const I = TABELAS.ITENS;
  let base;
  if (chefe) {
    const reliquias = [];
    for (const sl of SLOTS) for (const [id, m] of Object.entries(I.slots[sl].bases)) {
      if (m.chefe && (m.chefe === chefe || chefe === 'ogro')) reliquias.push([sl, id]);
    }
    if (reliquias.length) [slot, base] = reliquias[Math.floor(rng() * reliquias.length)];
  }
  if (!base) {
    slot = slot || SLOTS[Math.floor(rng() * SLOTS.length)];
    const bases = I.slots[slot].bases, modelos = Object.keys(bases).filter(id => !bases[id].chefe);
    base = modelos[Math.floor(rng() * modelos.length)];
  }
  const r = sortearRaridade(rmin || 0, fase), R = I.raridades[r];
  const escala = R.mult * (1 + tune.item_escala_fase * fase) * (0.9 + rng() * 0.2);
  const W = I.slots[slot].bases[base].st, st = {};
  for (const k of Object.keys(W)) st[k] = Math.round(I.stats[k].base * W[k] * escala) || (W[k] > 0 ? 1 : -1);
  const livres = Object.keys(I.stats).filter(k => !(k in W));
  for (let e = 0; e < R.extras && livres.length; e++) {
    const k = livres.splice(Math.floor(rng() * livres.length), 1)[0];
    st[k] = Math.max(1, Math.round(I.stats[k].base * 0.5 * escala));
  }
  return { id: 0, slot, base, r, f: fase, st, novo: true };
}
/** O nome do item. A arma toma a forma da classe do herói (Espada, Arco, Cajado, Maça; Martelo antes dela). */
function nomeItem(it, p) {
  const I = TABELAS.ITENS, B = modeloItem(it), q = I.qualidade[it.r] || I.qualidade[0];
  if (it.slot === 'arma') {
    const [nome, g] = I.armas[(p || perfil || {}).guerra || ''] || I.armas[''];
    if (B.nome) return nome + ' ' + B.nome;
    return [nome, B.adj[g === 'f' ? 1 : 0], q[g]].filter(Boolean).join(' ');
  }
  return B.g ? B.nome + ' ' + q[B.g] : B.nome;
}
/** Um atributo do item em texto: +12% dano do herói, +4 defesa. */
function textoAtributo(k, v) { const S = TABELAS.ITENS.stats[k]; return (v > 0 ? '+' : '') + v + (S.pct ? '%' : '') + ' ' + S.nome; }
function linhasItem(it) { return Object.keys(it.st).map(k => textoAtributo(k, it.st[k])); }
function itemPorId(p, id) {
  for (const it of p.mochila) if (it.id === id) return it;
  for (const sl of SLOTS) if (p.equip[sl] && p.equip[sl].id === id) return p.equip[sl];
  return null;
}
function itemEquipado(p, it) { return !!it && p.equip[it.slot] === it; }
function temItemNovo(p) { return !!p && p.mochila.some(it => it.novo); }
/** Equipa um item da mochila; o que estava no encaixe volta para a mochila, no lugar dele. */
function equiparItem(id) {
  const p = perfil, i = p.mochila.findIndex(it => it.id === id);
  if (i < 0) return false;
  const it = p.mochila[i], velho = p.equip[it.slot];
  p.mochila.splice(i, 1);
  if (velho) p.mochila.splice(i, 0, velho);
  it.novo = false; p.equip[it.slot] = it;
  salvarPerfil(); tocar('equipar');
  return true;
}
/** Tira o item do encaixe e o guarda na mochila (se couber). */
function tirarItem(sl) {
  const p = perfil, it = p.equip[sl];
  if (!it || p.mochila.length >= tune.mochila_max) return false;
  p.equip[sl] = null; p.mochila.push(it);
  salvarPerfil(); tocar('clique');
  return true;
}
function descartarItem(id) {
  const p = perfil, i = p.mochila.findIndex(it => it.id === id);
  if (i < 0) return false;
  p.mochila.splice(i, 1);
  salvarPerfil(); tocar('quebra');
  return true;
}
/** Simula a troca ou a retirada sem alterar o herói. Inclui conjuntos completados e desfeitos. */
function comparacao(p, it, tirar = false) {
  const antes = bonusItens(p), d = {};
  const depois = bonusItens({ equip: { ...p.equip, [it.slot]: tirar ? null : it } });
  for (const k in depois) if (depois[k] !== antes[k]) d[k] = depois[k] - antes[k];
  return d;
}

// ---- Itens em campo ---------------------------------------------------------------------------------
/** Um inimigo morto pode deixar um item no chão (a chance de TABELAS.ITENS.drop, sorteada com rng()). */
function soltarItem(e) {
  const I = TABELAS.ITENS, ch = (I.drop[e.tipo] || 0) * tune.item_chance;
  if (!(ch > 0) || rng() >= ch) return;
  const minimo = I.drop_min[e.tipo] || 0;
  const it = gerarItem(minimo, state.fase, null, TABELAS.INIMIGOS[e.tipo].chefe ? e.tipo : null);
  const x = limitar(e.x, 0.4, COLS - 0.4), y = limitar(e.y + (e.voa ? 0.4 : 0), 1.2, LINHAS - 1.3);
  state.chao.push({ x, y, it, t: 0 });
  efeito('cai', x, y, { dur: 0.7, r: it.r });
  const reliquia = modeloItem(it).chefe;
  if (reliquia || it.r >= 2) {
    if (reliquia) aviso('Relíquia!', x, y - 1.35, COR_AVISO.ouro);
    else aviso(raridade(it).nome + '!', x, y - 0.7, raridade(it).cor);
    tocar('raro', 0.3);
  }
}
/** O herói recolhe o item: ele vai para a bolsa da fase e entra na mochila no fim. */
function recolher(it, x, y, quieto) {
  state.achados.push(it);
  efeito('pega', x, y, { dur: 0.6, r: it.r });
  if (quieto) return;
  aviso(nomeItem(it), x, y - 0.5, raridade(it).cor);
  tocar(it.r >= 2 ? 'raro' : 'item', 0.08);
  events.push({ tipo: 'item', slot: it.slot, r: it.r });
}
function atualizarItens(dt) {
  const h = state.heroi;
  for (const c of state.chao) c.t += dt;
  state.chao = state.chao.filter(c => {
    if (!h.morto && Math.hypot(c.x - h.x, c.y - (h.y - 0.1)) <= tune.coleta_raio) { recolher(c.it, c.x, c.y); return false; }
    return c.t < tune.item_duracao;
  });
}
/** No fim da fase: a bolsa da fase vai para a mochila do perfil (o que não couber se perde). */
function guardarAchados() {
  const novos = [], perdidos = [];
  // Uma relíquia tem prioridade em caso de aperto. Nunca desloca o que o jogador já guardou.
  if (perfil.mochila.length + state.achados.length > tune.mochila_max)
    state.achados.sort((a, b) => Number(!!modeloItem(b).chefe) - Number(!!modeloItem(a).chefe));
  for (const it of state.achados) {
    if (perfil.mochila.length < tune.mochila_max) { it.id = perfil.itemSeq++; it.novo = true; perfil.mochila.push(it); novos.push(it); }
    else perdidos.push(it);
  }
  state.achados = [];
  return { novos, perdidos };
}
function maxSegura() { const G = fichaGuerra(perfil); return tune.heroi_segura + (G && G.segura ? G.segura : 0); }
/** O ataque do herói: o martelo antes da classe; depois, o da classe, com Força, Agilidade e a raça. */
function ataqueHeroi(p) {
  const G = fichaGuerra(p) || TABELAS.HEROI.basico, m = mestria(p);
  return { dano: valorEsp(G, 'dano', p) * multDanoHeroi(p), recarga: G.recarga / multRitmoHeroi(p), alcance: G.alcance * bonusDeRaca('alcance', p),
    ar: !!G.ar, golpes: m ? (G.golpes5 || 1) : 1, flechas: m ? (G.flechas5 || 1) : 1, dardos: valorEsp(G, 'dardos', p) || 0 };
}
function ataqueEmCampo(p) {
  const a = ataqueHeroi(p);
  if (p.guerra === 'barbaro' && state.arcano.furia > 0) a.dano *= valorEsp(fichaGuerra(p), 'furia', p);
  return a;
}

// ---- Partida nova: uma fase ------------------------------------------------------------------------
/** O estado inteiro de uma fase: só dados simples, nada de imagem. */
function novoJogo(n) {
  _semVis = 777;
  montarMapa(n);
  return {
    t: 0, score: 0, gained: '', fase: n,
    ouro: MAPA.def.ouro, vidas: tune.vidas_iniciais,
    onda: 0, etapa: 'preparo', contagem: 0, semFim: false, fim: '', runas: 0, ondasVencidas: 0,
    torres: [], ruinas: [], inimigos: [], tiros: [], fogos: [], efeitos: [], avisos: [],
    agenda: [], agendaT: 0, agendaI: 0, proxima: [], vistos: {},
    heroi: novoHeroiEmCampo(), arcano: novaConjuracao(),
    sel: null, pincel: 'arqueiros', rapido: false, pedirPausa: false, fichaFixa: '',
    mira: null, armado: '', // no toque: a casa mirada antes de erguer e o botão que espera o segundo toque
    ob: [], dist: [], distOrc: [], distOgro: [], trilhas: [], caminho: 0, versao: 0, caca: null,
    recusa: null, tremor: 0, mouseT: -99,
    dorT: 0, vencida: null, // só aparência: o clarão do portão e a faixa de onda vencida
    idSeq: 1,
    xp: { abates: 0, ondas: 0, vitoria: 0 }, // a experiência desta fase, por origem; vai para o perfil no fim
    chao: [], achados: [], bau: null, // os itens no chão, os recolhidos nesta fase e o do baú da vitória
    stats: { abates: 0, erguidas: 0, derrubadas: 0, quedas: 0 },
    andou: false, resultado: null,
  };
}
function iniciarPartida() {
  recalcular();
  state.proxima = composicao(1);
}

// ---- O herói em campo: anda pelo controle, ataca sozinho, cai e volta -------------------------------------
function novoHeroiEmCampo() {
  const [gc, gl] = MAPA.portao;
  return { x: gc + 0.5, y: gl - 0.55, fx: 0, fy: -1, lado: 1, andando: false, passo: 0, vida: vidaMaxHeroi(),
    morto: false, renascerT: 0, cd: 0.4, golpeT: 0, golpes: 0, ondaSorte: -1, resistiu: false, dorT: 0, ent: [0, 0], semLuta: 9 };
}
/** A casa logo à frente do herói (onde o Espaço ergue), ou null fora do campo. */
function casaFrente() {
  const h = state.heroi;
  if (h.morto) return null;
  const c = Math.floor(h.x + h.fx * 0.8), l = Math.floor(h.y - 0.1 + h.fy * 0.8);
  return dentroCampo(c, l) ? [c, l] : null;
}
function atualizarHeroi(dt) {
  const h = state.heroi, p = perfil;
  if (h.golpeT > 0) h.golpeT = Math.max(0, h.golpeT - dt);
  if (h.dorT > 0) h.dorT = Math.max(0, h.dorT - dt);
  h.andando = false;
  if (h.morto) {
    h.renascerT -= dt;
    if (h.renascerT <= 0) renascerHeroi();
    return;
  }
  let [dx, dy] = h.ent;
  const n = Math.hypot(dx, dy);
  if (n > 0.01) {
    if (n > 1) { dx /= n; dy /= n; }
    const v = passoHeroi() * dt;
    moverHeroi(h, dx * v, dy * v);
    h.andando = true; h.passo += dt * Math.min(1, n); state.andou = true;
    if (Math.abs(dx) > 0.2) h.lado = dx > 0 ? 1 : -1;
    if (Math.abs(dx) >= Math.abs(dy)) { h.fx = Math.sign(dx); h.fy = 0; } else { h.fx = 0; h.fy = Math.sign(dy); }
  }
  const vmax = vidaMaxHeroi();
  h.semLuta += dt;
  const regen = tune.heroi_regen * (state.etapa === 'preparo' ? 4 : h.semLuta > 3 ? 2 : 1);
  h.vida = Math.min(vmax, h.vida + regen * dt);
  const C = fichaConstrucao(p);
  if (C && C.reparo) { // o Pedreiro conserta as torres em volta dele
    const rep = valorEsp(C, 'reparo', p);
    for (const t of state.torres) {
      if (t.estado !== 'pronta' || t.vida >= t.vidaMax || Math.hypot(t.cx + 0.5 - h.x, t.cy + 0.5 - h.y) > C.alcance) continue;
      t.vida = Math.min(t.vidaMax, t.vida + rep * dt); t.curando = 0.3;
    }
  }
  if (h.cd > 0) h.cd -= dt * (state.arcano.vigor > 0 ? 1 + valorMagia('vigor') / 100 : 1);
  if (h.cd > 0) return;
  const a = ataqueEmCampo(p);
  const ox = h.x, oy = h.y - 0.2;
  let e = null; // quem está brigando com ele vem primeiro
  for (const o of state.inimigos) if (!o.morto && o.lutando && Math.hypot(o.x - ox, o.y - oy) <= a.alcance + 0.4) { e = o; break; }
  if (!e) e = alvo(ox, oy, a.alcance, a.ar);
  if (!e) return;
  if (p.guerra === 'patrulheiro') {
    const alvos = [e];
    for (const o of state.inimigos) {
      if (alvos.length >= a.flechas) break;
      if (o !== e && !o.morto && Math.hypot(o.x - ox, o.y - oy) <= a.alcance) alvos.push(o);
    }
    for (const o of alvos) state.tiros.push({ k: 'flecha', x: ox, y: oy - 0.4, alvo: o.id, ax: o.x, ay: o.y, dano: a.dano, perfura: false, ang: 0, heroi: true });
    tocar('arco', 0.05);
  } else if (a.dardos) {
    for (let k = 0; k < a.dardos; k++) {
      state.tiros.push({ k: 'dardo', classe: p.guerra, x: ox, y: oy - 0.6, alvo: e.id, ax: e.x, ay: e.y, dano: a.dano, ang: 0, heroi: true,
        curva: (k - (a.dardos - 1) / 2) * 0.9 });
    }
    tocar('magia', 0.05);
  } else { // ataques corpo a corpo
    const alvos = [e];
    for (const o of state.inimigos) {
      if (alvos.length >= a.golpes) break;
      if (o !== e && !o.morto && (a.ar || !o.voa) && Math.hypot(o.x - ox, o.y - oy) <= a.alcance) alvos.push(o);
    }
    while (alvos.length < a.golpes) alvos.push(e); // sem um segundo alvo, os dois golpes vão no mesmo
    for (const o of alvos) { ferir(o, a.dano, { heroi: true }); efeito('corte', o.x, o.y - 0.3, { dur: 0.2 }); }
    tocar(p.guerra === 'guerreiro' ? 'espada' : 'pancada', 0.07);
  }
  h.cd = a.recarga; h.golpeT = 0.22; h.golpes += 1;
  ativarTecnica(h, e, a.dano);
  if (!h.andando) h.lado = e.x >= h.x ? 1 : -1;
}
/** Anda um passo; rocha e água seguram o herói (as torres não: ele passa entre elas). */
function moverHeroi(h, dx, dy) {
  const nx = limitar(h.x + dx, 0.3, COLS - 0.3);
  if (!bloqueio(Math.floor(nx), Math.floor(h.y))) h.x = nx;
  const ny = limitar(h.y + dy, 1.0, LINHAS - 1.05);
  if (!bloqueio(Math.floor(h.x), Math.floor(ny))) h.y = ny;
}
/** Todo dano no herói passa aqui. */
function ferirHeroi(dano) {
  const h = state.heroi;
  if (h.morto || !(dano > 0)) return;
  dano = danoAposProtecao(dano * fatorDefesa(perfil));
  if (dano <= 0) return;
  const raca = fichaRaca(perfil);
  if (raca.sorte && h.ondaSorte !== state.onda) {
    h.ondaSorte = state.onda;
    aviso('Sorte!', h.x, h.y - .8, COR_AVISO.ouro);
    efeito('faisca', h.x, h.y - .4, {dur: .3});
    return;
  }
  if (raca.implacavel && !h.resistiu && dano >= h.vida) {
    h.resistiu = true;
    dano = Math.max(0, h.vida - 1);
    h.vida = Math.max(h.vida, 1);
    aviso('Implacável!', h.x, h.y - .8, COR_AVISO.ouro);
    marcaMagica('vigor', h.x, h.y, 1);
  }
  h.vida -= dano; h.dorT = 0.2; h.semLuta = 0;
  const u = state.efeitos.find(f => f.k === 'dano' && f.alvo === -1 && f.t < 0.25);
  if (u) { u.v += dano; u.t = 0; u.x = h.x; u.y = h.y; }
  else efeito('dano', h.x, h.y, { dur: 0.75, v: dano, alvo: -1, heroi: true });
  tocar('pancada', 0.09);
  if (h.vida <= 0 && !segundaLuz()) heroiCaiu();
}
function heroiCaiu() {
  const h = state.heroi;
  h.vida = 0; h.morto = true; h.renascerT = tune.heroi_renascer; h.golpeT = 0;
  state.stats.quedas++;
  for (const e of state.inimigos) if (e.perseguindo) retomarMarcha(e);
  efeito('morte', h.x, h.y, { dur: 0.5 }); efeito('alma', h.x, h.y, { dur: 1.2 });
  aviso('O herói caiu! Volta em ' + Math.round(tune.heroi_renascer) + ' s', h.x, h.y - 0.6, COR_AVISO.ruim);
  state.tremor = Math.max(state.tremor, 0.2);
  tocar('vida', 0.2);
  events.push({ tipo: 'heroi_caiu' });
}
function renascerHeroi() {
  const h = state.heroi, [gc, gl] = MAPA.portao;
  Object.assign(h, { morto: false, vida: vidaMaxHeroi(), x: gc + 0.5, y: gl - 0.55, cd: 0.5, semLuta: 9 });
  efeito('pilar', h.x, h.y + 0.2, { dur: 0.9, ouro: true });
  aviso('O herói voltou!', h.x, h.y - 0.6, COR_AVISO.bom);
  tocar('cura', 0.2);
}
/** O Clérigo abençoa as torres em volta dele: ritmo e cura (roda junto com os santuários). */
function auraHeroi(dt) {
  const h = state.heroi, p = perfil, G = fichaGuerra(p);
  if (!G || !G.aura || h.morto) return;
  const pressa = valorEsp(G, 'pressa', p), cura = valorEsp(G, 'cura', p);
  for (const t of state.torres) {
    if (t.estado !== 'pronta' || Math.hypot(t.cx + 0.5 - h.x, t.cy + 0.5 - h.y) > G.aura) continue;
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
/** Passos até o destino mais próximo, andando só por casas livres (busca em largura). */
function bfs(ob, destinos = [MAPA.portao]) {
  const d = new Array(COLS * LINHAS).fill(INF);
  const fila = destinos.map(([c,l]) => idx(c,l));
  for (const g of fila) d[g] = 0;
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
/** O caminho dos brutos: entrar numa casa com torre custa `parede` passos a mais (Dijkstra). A rocha e a água nunca. */
function dijkstraBruto(ob, parede) {
  const n = COLS * LINHAS, d = new Array(n).fill(INF), feito = new Array(n).fill(false);
  d[idx(MAPA.portao[0], MAPA.portao[1])] = 0;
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
/** As casas da trilha, de um portal ao portão, na ordem em que um inimigo as anda. */
function trilhaDe(d, p) {
  const out = [[p[0], p[1]]];
  let c = p[0], l = p[1], dir = 0;
  if (d[idx(c, l)] >= INF) return out;
  for (let guarda = 0; guarda < 200 && !ehPortao(c, l); guarda++) {
    const k = proximaCasa(c, l, dir, d);
    if (k === null) break;
    c += DIRS[k][0]; l += DIRS[k][1]; dir = k;
    out.push([c, l]);
  }
  return out;
}
/** O caminho mais curto entre os portais e o portão: o placar do labirinto. */
function menorCaminho(d) { return Math.min(...MAPA.portais.map(p => d[idx(p[0], p[1])])); }
/** Refaz os caminhos depois de qualquer mudança nas torres. */
function recalcular() {
  const ob = obstaculos();
  state.ob = ob;
  state.dist = bfs(ob);
  state.distOrc = dijkstraBruto(ob, tune.parede_vale_orc);
  state.distOgro = dijkstraBruto(ob, tune.parede_vale_chefe);
  state.trilhas = MAPA.portais.map(p => trilhaDe(state.dist, p));
  state.caminho = menorCaminho(state.dist);
  state.versao++;
}
/** true quando fechar a casa (c, l) deixaria um portal, ou um inimigo no chão, sem caminho. */
function cercaria(c, l) {
  const d = bfs(obstaculos([[c, l]]));
  if (MAPA.portais.some(p => d[idx(p[0], p[1])] >= INF)) return true;
  const fechada = idx(c, l);
  for (const e of state.inimigos) {
    if (e.voa || e.morto) continue;
    for (const p of [e.de, e.para]) {
      const j = idx(p[0], p[1]);
      if (j !== fechada && d[j] >= INF) return true;
    }
  }
  return false;
}
/** O labirinto como ficará com a casa (c, l) fechada. */
function previaComCasa(c, l) {
  const d = bfs(obstaculos([[c, l]]));
  return { trilhas: MAPA.portais.map(p => trilhaDe(d, p)), caminho: menorCaminho(d) };
}

// ---- Procuras -----------------------------------------------------------------------------------
function torreEm(c, l) { return state.torres.find(t => t.cx === c && t.cy === l) || null; }
function torrePorId(id) { return state.torres.find(t => t.id === id) || null; }
function ruinaEm(c, l) { return state.ruinas.find(r => r.cx === c && r.cy === l) || null; }
function inimigoPorId(id) { return state.inimigos.find(e => e.id === id) || null; }
function inimigoNaCasa(c, l) {
  return state.inimigos.some(e => !e.morto && !e.voa &&
    ((e.de[0] === c && e.de[1] === l) || (e.para[0] === c && e.para[1] === l)));
}
function torreSelecionada() { return state.sel && state.sel.k === 'torre' ? torrePorId(state.sel.id) : null; }
function heroiSelecionado() { return !!(state.sel && state.sel.k === 'heroi'); }

// ---- Torres -------------------------------------------------------------------------------------
function dadosTorre(t) { const T = TABELAS.TORRES[t.tipo]; return t.nivel >= 3 ? T.ramos[t.ramo] : T.niveis[t.nivel - 1]; }
function nomeTorre(t) { const T = TABELAS.TORRES[t.tipo]; return t.nivel >= 3 ? T.ramos[t.ramo].nome : T.nome; }
function vidaTorre(t) { return Math.round(dadosTorre(t).vida * tune.vida_torres * multVidaTorres()); }
/** O alcance de uma ficha de torre, com o bônus do Engenheiro. */
function alcanceDe(s) { return s.alcance * multAlcanceTorres(); }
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
  return { id: state.idSeq++, tipo, cx, cy, nivel, ramo, estado: 'pronta', vida: 1, vidaMax: 1, investido, obra: null,
    cd: 0, flash: 0, pressa: 0, evoluindo: false, mostrarAlcance: 0, atacadaT: 0, curando: 0 };
}

// ---- Obras: o toque paga e põe o andaime na hora; a torre sobe sozinha --------------------------------
function semOuro(custo, c, l) {
  if (state.ouro >= custo) return false;
  aviso('Falta ouro', c + 0.5, l + 0.4, COR_AVISO.ruim); tocar('erro');
  return true;
}
function recusar(c, l, msg) {
  aviso(msg, c + 0.5, l + 0.4, COR_AVISO.ruim);
  state.recusa = { c, l, t: 0.7 }; tocar('erro');
}
/** Põe a obra na torre: andaime (erguer, reerguer) ou evolução de uma torre pronta. */
function iniciarObra(t, o) {
  t.obra = Object.assign({ prog: 0, batida: 0 }, o);
  if (o.tipo === 'evoluir') t.evoluindo = true;
  else { t.estado = 'obra'; t.vida = t.vidaMax = tune.vida_andaime; }
}
function pedirErguer(c, l) {
  const tipo = state.pincel, custo = custoErguer(tipo);
  if (semOuro(custo, c, l)) return false;
  if (inimigoNaCasa(c, l)) { recusar(c, l, 'Há um inimigo nessa casa'); return false; }
  if (cercaria(c, l)) { recusar(c, l, 'Isso fecharia o caminho'); return false; }
  state.ouro -= custo;
  const t = novaTorre(tipo, c, l, 1, -1, custo);
  iniciarObra(t, { tipo: 'erguer', custo, total: tune.tempo_erguer });
  state.torres.push(t);
  state.sel = null;
  recalcular();
  efeito('poeira', c + 0.5, l + 0.85, { dur: 0.45 });
  tocar('clique');
  return true;
}
function pedirReerguer(r) {
  const custo = custoReerguer(r);
  if (semOuro(custo, r.cx, r.cy)) return false;
  if (inimigoNaCasa(r.cx, r.cy)) { recusar(r.cx, r.cy, 'Há um inimigo nessa casa'); return false; }
  if (cercaria(r.cx, r.cy)) { recusar(r.cx, r.cy, 'Isso fecharia o caminho'); return false; }
  state.ouro -= custo;
  state.ruinas = state.ruinas.filter(x => x !== r);
  const t = novaTorre(r.tipo, r.cx, r.cy, r.nivel, r.ramo, r.investido);
  iniciarObra(t, { tipo: 'reerguer', custo, total: tune.tempo_reconstruir, ruina: Object.assign({}, r) });
  state.torres.push(t);
  state.sel = null;
  recalcular();
  tocar('clique');
  return true;
}
function pedirEvolucao(t, ramo) {
  if (!t || t.estado !== 'pronta') return;
  const x = t.cx + 0.5, y = t.cy;
  if (t.nivel >= 3) { aviso('Nível máximo', x, y, COR_AVISO.texto); return; }
  if (t.obra) { aviso('Já está em obra', x, y, COR_AVISO.texto); return; }
  if (t.nivel === 2 && ramo < 0) { aviso('Escolha o ramo: Z ou X', x, y, COR_AVISO.ouro); tocar('erro'); return; }
  const custo = custoEvolucao(t, ramo);
  if (semOuro(custo, t.cx, t.cy)) return;
  state.ouro -= custo;
  iniciarObra(t, { tipo: 'evoluir', custo, total: tune.tempo_evoluir, nivel: t.nivel + 1, ramo: t.nivel === 2 ? ramo : -1 });
  tocar('clique');
}
/** Desfaz a obra e devolve o ouro inteiro: o andaime some (e a ruína volta); a evolução para. */
function cancelarObra(t, msg) {
  const o = t.obra;
  if (!o) return;
  t.obra = null; state.ouro += o.custo;
  if (o.tipo === 'evoluir') t.evoluindo = false;
  else {
    state.torres = state.torres.filter(x => x !== t);
    if (o.ruina) state.ruinas.push(o.ruina);
    if (state.sel && state.sel.id === t.id) state.sel = null;
    recalcular();
  }
  state.versao++;
  if (msg) aviso(msg + o.custo, t.cx + 0.5, t.cy + 0.3, COR_AVISO.texto);
}
function venderTorre(t) {
  if (t.estado === 'obra') { cancelarObra(t, 'Obra cancelada: +'); return; }
  const volta = valorVenda(t) + (t.obra ? t.obra.custo : 0); // a evolução em curso volta inteira
  state.ouro += volta;
  state.torres = state.torres.filter(x => x !== t);
  if (state.sel && state.sel.id === t.id) state.sel = null;
  efeito('poeira', t.cx + 0.5, t.cy + 0.7, { dur: 0.5 });
  aviso('+' + volta + ' de ouro', t.cx + 0.5, t.cy + 0.2, COR_AVISO.ouro);
  tocar('moeda');
  recalcular();
}
function venderSelecao() { const t = torreSelecionada(); if (t) venderTorre(t); }
function atualizarObras(dt) {
  for (const t of state.torres) {
    const o = t.obra;
    if (!o) continue;
    o.prog += dt / o.total * multMartelo();
    o.batida -= dt;
    if (o.batida <= 0) {
      o.batida = 0.3;
      tocar('martelo', 0.1);
      efeito('faisca', t.cx + 0.5 + (rv() - 0.5) * 0.5, t.cy + 0.55, { dur: 0.25 });
    }
    if (o.prog >= 1) concluirObra(t);
  }
}
function concluirObra(t) {
  const o = t.obra;
  t.obra = null;
  if (o.tipo === 'evoluir') {
    t.nivel = o.nivel;
    if (o.nivel === 3) t.ramo = o.ramo;
    const antes = t.vidaMax;
    t.vidaMax = vidaTorre(t);
    t.vida = Math.min(t.vidaMax, t.vida + Math.max(0, t.vidaMax - antes));
    t.investido += o.custo; t.evoluindo = false;
    aviso(t.nivel === 3 ? nomeTorre(t) + '!' : nomeTorre(t) + ': nível 2', t.cx + 0.5, t.cy - 0.2, COR_AVISO.bom);
  } else {
    t.estado = 'pronta'; t.vidaMax = vidaTorre(t); t.vida = t.vidaMax; t.cd = 0.3;
    if (o.tipo === 'erguer') state.stats.erguidas++;
  }
  t.mostrarAlcance = 1.6;
  efeito('pilar', t.cx + 0.5, t.cy + 0.85, { dur: 0.9, ouro: o.tipo === 'evoluir' });
  for (let k = 0; k < 4; k++) efeito('poeira', t.cx + 0.2 + rv() * 0.6, t.cy + 0.85 + rv() * 0.15, { dur: 0.45 + rv() * 0.2 });
  state.tremor = Math.max(state.tremor, 0.08);
  tocar('erguer');
}

// ---- Inimigos -----------------------------------------------------------------------------------
/** A vida de um inimigo comum na onda n: cresce na fase e, no modo sem fim, de forma composta. */
function multVida(n) {
  const total = totalOndas();
  const k = n <= total ? 1 + tune.vida_por_onda * (Math.max(1, n) - 1)
    : (1 + tune.vida_por_onda * (total - 1)) * Math.pow(1 + tune.vida_sem_fim, n - total);
  return k * MAPA.def.vida * tune.vida_inimigos;
}
function vidaDe(tipo, n) {
  const def = TABELAS.INIMIGOS[tipo], total = totalOndas();
  const mult = def.chefe ? tune.vida_inimigos * (n > total ? Math.pow(1 + tune.vida_sem_fim, n - total) : 1) : multVida(n);
  return Math.max(1, Math.round(def.vida * mult));
}
/** Um inimigo novo no portal `ip` (ou nascido de outro, `base`, como os goblins que o Ogro chama). */
function criarInimigo(tipo, base, ip) {
  const def = TABELAS.INIMIGOS[tipo], vida = vidaDe(tipo, Math.max(1, state.onda));
  const P = MAPA.portais[(ip || 0) % MAPA.portais.length];
  const e = { id: state.idSeq++, tipo, vida, vidaMax: vida, armadura: def.armadura, voa: !!def.voa,
    x: P[0] + 0.5, y: 0.5, de: [P[0], 0], para: [P[0], 0], t: 0, dir: 0, lado: 1,
    perseguindo: false, folego: 0, retomadaT: 0, limiteCaca: INF,
    lento: 1, lentoT: 0, atordoadoT: 0, quebra: 0, quebraT: 0, flash: 0,
    atacando: 0, golpeT: 0, lutando: false, golpeHeroiT: 0, espera: def.bruto || def.chefe ? tune.aviso_portal : 0,
    especialT: def.especial ? def.especial.espera : 0, preparoT: 0, marcas: [], impactoT: 0,
    pressa: 1, pressaT: 0, chamados: 0, anda: 0, morto: false };
  if (base) {
    e.de = base.de.slice(); e.para = base.para.slice(); e.t = base.t; e.dir = base.dir;
    e.x = base.x; e.y = base.y; e.espera = 0;
  }
  if (e.voa) e.y = 0.35;
  if (!base) efeito('surge', P[0] + 0.5, 0.6, { dur: 0.55 });
  state.inimigos.push(e);
  state.vistos[tipo] = true;
  if (def.chefe) { tocar('rugido', 0.5); aviso(def.nome + ' chegou!', P[0] + 0.5, 1.4, COR_AVISO.ruim); state.tremor = 0.4; }
  return e;
}
function velocidade(e) {
  return TABELAS.INIMIGOS[e.tipo].vel * tune.velocidade_inimigos * (e.perseguindo ? tune.passo_perseguicao : 1) *
    (e.lentoT > 0 ? e.lento : 1) * (e.pressaT > 0 ? e.pressa : 1);
}
function armaduraDe(e) {
  const d = TABELAS.INIMIGOS[e.tipo];
  if ((d.baixaEscudo && e.lutando) || (d.abreNucleo && e.preparoT > 0)) return 0;
  return Math.max(0, e.armadura - (e.quebraT > 0 ? e.quebra : 0));
}
/** Todo dano em inimigo passa aqui. op.magico e op.perfura ignoram a armadura; op.heroi já vem com os bônus do herói. */
function ferir(e, dano, op) {
  if (e.morto) return;
  op = op || {};
  let d = dano * (op.heroi ? 1 : multDanoTorres());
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
  if (e.morto || !(tempo > 0)) return;
  const def = TABELAS.INIMIGOS[e.tipo];
  if (e.preparoT > 0) {
    e.preparoT = 0; e.marcas = []; e.especialT = def.especial.espera;
    aviso('Interrompido!', e.x, e.y - 0.8, COR_AVISO.bom);
  }
  if (def.chefe) tempo *= 0.4;
  e.atordoadoT = Math.max(e.atordoadoT, tempo);
}
/** A experiência da fase, por origem (abates, ondas, vitoria); vai para o perfil no fim da fase. */
function ganharXp(origem, v) { if (v > 0) state.xp[origem] += v; }
/** A experiência ganha nesta fase até agora, já com o bônus da raça. */
function xpDaFase() { const x = state.xp; return Math.round((x.abates + x.ondas + x.vitoria) * multXp(perfil)); }
function matar(e) {
  if (e.morto) return;
  e.morto = true;
  const def = TABELAS.INIMIGOS[e.tipo], ouro = Math.max(1, Math.round(def.ouro * tune.ouro_abates));
  state.ouro += ouro; state.score += 1; state.stats.abates += 1;
  ganharXp('abates', def.ouro * tune.xp_abate);
  soltarItem(e);
  efeito('morte', e.x, e.y, { dur: 0.4, voa: e.voa, chefe: !!def.chefe });
  efeito('moeda', e.x, e.y - 0.3, { dur: 0.6 });
  efeito('alma', e.x, e.y, { dur: 0.9, voa: e.voa });
  efeito('ganho', e.x, e.y, { dur: 0.9, v: ouro, voa: e.voa });
  if (!e.voa) efeito('mancha', e.x, e.y, { dur: 6, chefe: !!def.chefe });
  tocar('morte', 0.04); tocar('moeda', 0.07);
  if (def.chefe) { aviso(def.nome + ' caiu! +' + ouro, e.x, e.y - 0.8, COR_AVISO.ouro); state.tremor = 0.5; tocar('quebra'); }
}
function chegarAoCastelo(e) {
  if (e.morto) return;
  e.morto = true;
  const def = TABELAS.INIMIGOS[e.tipo];
  state.vidas = Math.max(0, state.vidas - def.vidas);
  state.tremor = Math.max(state.tremor, 0.25);
  state.dorT = 0.6;
  efeito('impacto', e.x, 10.9, { dur: 0.5 });
  aviso('-' + def.vidas + (def.vidas > 1 ? ' vidas' : ' vida'), MAPA.portao[0] + 0.5, 10.5, COR_AVISO.ruim);
  tocar('vida', 0.12);
  events.push({ tipo: 'vida', resta: state.vidas });
  if (state.vidas <= 0 && !state.fim) {
    state.fim = 'derrota';
    state.gained = state.semFim ? 'Você foi até a onda ' + state.onda + ' no modo sem fim.'
      : 'Você resistiu até a onda ' + state.onda + ' de ' + totalOndas() + '.';
    events.push({ tipo: 'derrota', onda: state.onda });
    tocar('derrota');
  }
}
/** Escolhe o próximo passo de um inimigo parado numa casa. false: ficou (atacando ou sem saída). */
function decidir(e) {
  const [c, l] = e.de, def = TABELAS.INIMIGOS[e.tipo];
  let k;
  if (e.perseguindo) k = proximaCasa(c, l, e.dir, state.caca.dist);
  else if (def.bruto || state.dist[idx(c, l)] >= INF) {
    k = proximaBruto(c, l, e.dir, def.chefe ? state.distOgro : state.distOrc, state.ob,
      def.chefe ? tune.parede_vale_chefe : tune.parede_vale_orc);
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
/** Os voadores partem sempre da posição atual, inclusive ao abandonar a perseguição. */
function moverVoo(e, dt) {
  const dx = (e.perseguindo ? state.heroi.x : MAPA.portao[0] + 0.5) - e.x;
  const dy = (e.perseguindo ? state.heroi.y : 11.25) - e.y;
  const dist = Math.hypot(dx, dy), passo = Math.min(dist, velocidade(e) * dt);
  const curva = e.perseguindo ? 0 : Math.cos(e.anda * 1.4 + e.id * 1.7) * 0.32 * Math.min(1, dist);
  const angulo = Math.atan2(dy, dx) - curva;
  const vx = Math.cos(angulo);
  e.x += vx * passo; e.y += Math.sin(angulo) * passo; e.anda += passo;
  if (Math.abs(vx) > 0.05) e.lado = Math.sign(vx);
  if (!e.perseguindo && dist <= passo + 0.001) chegarAoCastelo(e);
}
function atacar(e, def, dt) {
  const t = torrePorId(e.atacando);
  if (!t) { e.atacando = 0; return; }
  e.golpeT -= dt * (e.lentoT > 0 ? e.lento : 1);
  if (e.golpeT > 0) return;
  e.golpeT = def.golpe_recarga;
  ferirTorre(t, def.golpe * tune.golpe_brutos, e);
}
/** O ritmo dos golpes de um inimigo no herói (os brutos usam a recarga do golpe deles). */
function ritmoLuta(def) { return (def.golpe_recarga || 1) * tune.ritmo_golpe_heroi; }
/** O inimigo que parou para brigar com o herói: fica de frente e bate no ritmo dele. */
function lutar(e, def, dt) {
  const h = state.heroi;
  e.lado = h.x >= e.x ? 1 : -1;
  e.golpeHeroiT -= dt * (e.lentoT > 0 ? e.lento : 1);
  if (e.golpeHeroiT > 0) return;
  e.golpeHeroiT = ritmoLuta(def);
  ferirHeroi(def.fere * tune.golpe_no_heroi);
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
  const o = t.obra;
  if (t.estado === 'obra') {
    if (o) { state.ouro += o.custo; if (o.ruina) state.ruinas.push(o.ruina); }
    aviso('Andaime derrubado', t.cx + 0.5, t.cy, COR_AVISO.ruim);
  } else {
    if (o) state.ouro += o.custo; // a evolução em curso volta inteira
    state.ruinas.push({ id: state.idSeq++, tipo: t.tipo, nivel: t.nivel, ramo: t.ramo, cx: t.cx, cy: t.cy, investido: t.investido });
    state.stats.derrubadas++;
    aviso('Torre derrubada!', t.cx + 0.5, t.cy, COR_AVISO.ruim);
    events.push({ tipo: 'torre_derrubada', cx: t.cx, cy: t.cy });
  }
  efeito('quebra', t.cx + 0.5, t.cy + 0.6, { dur: 0.7 });
  tocar('quebra', 0.1);
  state.tremor = Math.max(state.tremor, 0.2);
  recalcular();
}
// A marca é uma posição fixa. Sair dela esquiva o golpe mesmo que o inimigo ainda veja o herói.
function marcarEspecial(e, a) {
  const h = state.heroi;
  const distancia = (x, y) => Math.hypot(e.x - x, e.y - y);
  const perto = !h.morto && distancia(h.x, h.y) <= a.alcance;
  if (a.regenera && e.vida > e.vidaMax * (1 - a.regenera)) return [];
  if (a.cura && !state.inimigos.some(o => o !== e && !o.morto && o.vida < o.vidaMax && distancia(o.x, o.y) <= a.raio)) return [];
  if (a.faixa) { // O sopro fixa a direção no começo do preparo. Depois dá para esquivar.
    let dx = MAPA.portao[0] + 0.5 - e.x, dy = MAPA.portao[1] + 0.5 - e.y;
    if (e.perseguindo && !h.morto && distancia(h.x, h.y) > 0.01) { dx = h.x - e.x; dy = h.y - e.y; }
    const passo = 1.3 / Math.hypot(dx, dy);
    return Array.from({ length: a.faixa }, (_, i) => ({ x: e.x + dx * passo * i, y: e.y + dy * passo * i }));
  }
  if (!a.alcance) return [{ x: e.x, y: e.y }];
  const alvos = perto ? [{ x: h.x, y: h.y }] : [];
  if (!a.alvos) return alvos;
  const torres = state.torres.filter(t => t.estado === 'pronta' && !(a.atraso && t.tipo === 'santuario'))
    .map(t => ({ x: t.cx + 0.5, y: t.cy + 0.5 }))
    .filter(t => distancia(t.x, t.y) <= a.alcance)
    .sort((p, q) => distancia(p.x, p.y) - distancia(q.x, q.y));
  // A teia mira a torre mais próxima. O veneno prioriza o herói e completa a salva nas torres.
  if (a.atraso && torres.length) return torres.slice(0, a.alvos);
  for (const t of torres) {
    if (alvos.length === a.alvos) break;
    if (alvos.every(m => Math.hypot(t.x - m.x, t.y - m.y) > a.raio)) alvos.push(t);
  }
  return alvos;
}

function aplicarEspecial(e, def) {
  const a = def.especial, h = state.heroi;
  // Mesmo onde dois círculos se sobrepõem, cada alvo só sofre um acerto.
  const atingiu = (x, y) => e.marcas.some(m => Math.hypot(m.x - x, m.y - y) <= a.raio);
  for (const m of e.marcas) efeito('anel', m.x, m.y, { dur: 0.45, r: a.raio, cor: a.cor });
  if (a.dano && atingiu(h.x, h.y)) ferirHeroi(a.dano * tune.golpe_no_heroi * (a.veneno ? bonusDeRaca('veneno') : 1));
  if (a.torre || a.atraso) for (const t of state.torres) {
    if (!atingiu(t.cx + 0.5, t.cy + 0.5)) continue;
    if (a.torre) ferirTorre(t, a.torre * tune.golpe_brutos, e);
    if (a.atraso && t.tipo !== 'santuario' && t.estado === 'pronta') {
      t.cd += a.atraso;
      efeito('anel', t.cx + 0.5, t.cy + 0.4, { dur: a.atraso, r: 0.65, cor: a.cor });
    }
  }
  if (a.cura || a.regenera || a.pressa) for (const o of state.inimigos) {
    if (o.morto || !atingiu(o.x, o.y)) continue;
    if (a.cura && o !== e && o.vida < o.vidaMax || a.regenera && o === e) {
      const q = a.regenera ? a.regenera * o.vidaMax : a.cura * multVida(state.onda);
      o.vida = Math.min(o.vidaMax, o.vida + q);
      efeito('cura', o.x, o.y - 0.5, { dur: 0.6 });
    }
    if (a.pressa && (e.tipo === 'cultista' ? o !== e : o === e)) {
      o.pressa = a.pressa; o.pressaT = a.duracao;
    }
  }
  if (def.chama && !e.morto) {
    for (let k = 0; k < def.chama; k++) {
      const g = criarInimigo('goblin', e);
      g.espera = k * 0.24;
    }
    aviso('Reforços!', e.x, e.y - 1, COR_AVISO.ruim);
  }
  tocar(a.cura || a.regenera ? 'cura' : def.chefe ? 'rugido' : 'magia', 0.2);
}

/** true enquanto o inimigo se dedica ao especial. O Ogro gasta o chamado ao começar,
 *  assim o atordoamento cancela de vez os reforços daquele quarto de vida. */
function usarEspecial(e, def, dt) {
  const a = def.especial;
  if (e.preparoT > 0) {
    e.preparoT = Math.max(0, e.preparoT - dt);
    if (e.preparoT === 0) {
      aplicarEspecial(e, def);
      e.impactoT = 0.3; e.especialT = a.espera; e.marcas = [];
    }
    return true;
  }
  e.especialT -= dt;
  if (def.chama) {
    if (e.chamados >= 3 || e.vida / e.vidaMax > 0.75 - 0.25 * e.chamados) return false;
    if (e.chamados > 0 && e.especialT > 0) return false;
  } else if (e.especialT > 0) return false;
  e.marcas = marcarEspecial(e, a);
  if (!e.marcas.length) { e.especialT = 0.2; return false; }
  if (def.chama) e.chamados++;
  e.preparoT = a.preparo;
  if (def.chefe) tocar('trompa', 0.35);
  return true;
}

// A rota para o herói é comum a todos os terrestres. O mapa do portão continua
// independente, inclusive para as prévias de obra e para a escolha do alvo das torres.
function mapaDaCaca(h) {
  const c = Math.floor(h.x), l = Math.floor(h.y), casa = idx(c, l);
  const torre = !!state.ob[casa];
  // O herói pode pisar nas torres. Só as casas vizinhas ao alcance servem de destino.
  const destinos = torre ? DIRS.map(([x,y]) => [c+x,l+y]).filter(([x,y]) =>
    dentroCampo(x,y) && chao(x,y) && !state.ob[idx(x,y)] && Math.hypot(x+.5-h.x,y+.5-h.y) <= 1.2
  ) : [[c,l]];
  const chave = torre ? casa + '/' + destinos.join('/') : casa;
  if (!state.caca || state.caca.chave !== chave || state.caca.versao !== state.versao) {
    state.caca = { chave, versao: state.versao, torre, dist: bfs(state.ob, destinos) };
  }
  return state.caca;
}
/** Inverta o trecho já em curso sem alterar a posição nem as casas reservadas. */
function orientarTrecho(e, d) {
  if (e.voa || d[idx(...e.de)] >= d[idx(...e.para)]) return;
  if (!e.t) { e.para = e.de; return; }
  [e.de, e.para] = [e.para, e.de];
  e.t = 1 - e.t; e.dir = 3 - e.dir;
  if (DIRS[e.dir][0]) e.lado = DIRS[e.dir][0];
}
function retomarMarcha(e) {
  e.perseguindo = e.lutando = false;
  e.retomadaT = 4; // dá tempo de voltar a avançar antes de outra distração
  orientarTrecho(e, state.dist);
}
function atualizarPerseguicoes(dt) {
  const h = state.heroi, raio = tune.raio_perseguicao;
  let vagas = maxSegura(), caminho = null;
  const novos = [];
  for (const e of state.inimigos) {
    if (e.morto) continue;
    if (e.retomadaT > 0) e.retomadaT = Math.max(0, e.retomadaT - dt);
    if (e.perseguindo) e.folego -= dt;
    const perto = Math.hypot(e.x - h.x, e.y - h.y);
    if (h.morto || (e.perseguindo && e.folego <= 0) || perto > raio + (e.perseguindo ? 1.25 : 0)) {
      if (e.perseguindo) retomarMarcha(e);
      continue;
    }
    if (e.retomadaT > 0 || e.espera > 0 || !TABELAS.INIMIGOS[e.tipo].fere) continue;
    if (!e.perseguindo && (e.atordoadoT > 0 || e.preparoT > 0 || restante(e) > e.limiteCaca)) continue;
    let custo = perto, contato = tune.heroi_contato;
    if (!e.voa) {
      caminho ||= mapaDaCaca(h);
      const d = caminho.dist;
      custo = Math.min(d[idx(...e.de)] + e.t, d[idx(...e.para)] + 1 - e.t);
      // Um desvio longo demais faz o monstro priorizar o portão.
      if (custo > raio + (e.perseguindo ? 3 : 2)) {
        if (e.perseguindo) retomarMarcha(e);
        continue;
      }
      if (caminho.torre && custo <= 1) contato = Math.max(contato, 1.2);
    }
    const alcance = contato + (e.lutando ? 0.12 : 0);
    const emContato = perto <= alcance && (e.voa || custo <= 1.5);
    if (e.perseguindo) {
      vagas--;
      e.lutando = emContato;
      if (!emContato && !e.voa) orientarTrecho(e, caminho.dist);
    } else novos.push({ e, perto, emContato });
  }
  // Conserva quem já assumiu o duelo. Os mais próximos preenchem as vagas restantes.
  novos.sort((a,b) => a.perto - b.perto);
  for (const { e, emContato } of novos) {
    if (vagas <= 0) break;
    vagas--;
    // Uma volta em torno do mesmo inimigo não pode prender a onda indefinidamente.
    // Só distraia o invasor de novo quando estiver 1,5 casa mais perto do portão.
    e.limiteCaca = restante(e) - 1.5;
    e.perseguindo = true; e.folego = tune.folego_inimigo;
    e.atacando = 0; e.lutando = emContato; e.golpeHeroiT = 0.35;
    if (!emContato && !e.voa) orientarTrecho(e, caminho.dist);
  }
}
function atualizarInimigos(dt) {
  atualizarPerseguicoes(dt);
  for (const e of state.inimigos) {
    if (e.morto) continue;
    const def = TABELAS.INIMIGOS[e.tipo];
    if (e.flash > 0) e.flash -= dt;
    if (e.lentoT > 0) e.lentoT -= dt;
    if (e.quebraT > 0) e.quebraT -= dt;
    if (e.pressaT > 0) e.pressaT -= dt;
    if (e.impactoT > 0) e.impactoT -= dt;
    if (e.espera > 0) { e.espera -= dt; continue; }
    if (e.atordoadoT > 0) { e.atordoadoT -= dt; continue; }
    if (def.especial && usarEspecial(e, def, dt)) continue;
    if (e.lutando) { lutar(e, def, dt); continue; }
    if (e.voa) { moverVoo(e, dt); continue; }
    if (e.atacando) atacar(e, def, dt);
    else moverChao(e, dt);
  }
  state.inimigos = state.inimigos.filter(e => !e.morto);
}

// ---- Torres em ação -------------------------------------------------------------------------------
/** Quanto falta para o inimigo chegar ao portão; a torre mira quem está mais perto dele. */
function restante(e) {
  if (e.voa) return Math.hypot(MAPA.portao[0] + 0.5 - e.x, 11.25 - e.y);
  return Math.min(state.dist[idx(...e.de)] + e.t, state.dist[idx(...e.para)] + 1 - e.t, 500);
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
  if (e.lutando || e.atacando) return [e.x, e.y];
  const s = Math.min(velocidade(e) * tempo, 1 - e.t) * 0.8;
  return [e.x + (e.para[0] - e.de[0]) * s, e.y + (e.para[1] - e.de[1]) * s];
}
function disparar(t) {
  const s = dadosTorre(t), ox = t.cx + 0.5, oy = t.cy + 0.5, alc = alcanceDe(s);
  switch (t.tipo) {
    case 'arqueiros': {
      const e = alvo(ox, oy, alc, true);
      if (!e) return false;
      state.tiros.push({ k: s.perfura ? 'virote' : 'flecha', x: ox, y: oy - 0.75, alvo: e.id, ax: e.x, ay: e.y,
        dano: s.dano, perfura: !!s.perfura, ang: 0 });
      tocar(s.perfura ? 'virote' : 'arco', 0.05);
      return true;
    }
    case 'catapulta': {
      const e = alvo(ox, oy, alc, false);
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
          if (e.morto || Math.hypot(e.x - ox, e.y - oy) > alc) continue;
          ferir(e, s.dano, { magico: true }); lentificar(e, s.lento, s.lento_tempo); algum = true;
        }
        if (!algum) return false;
        efeito('anel', ox, oy, { dur: 0.5, r: alc, cor: '#a6daff' });
        tocar('gelo', 0.1);
        return true;
      }
      const e = alvo(ox, oy, alc, true);
      if (!e) return false;
      state.tiros.push({ k: s.quebra ? 'lanca' : 'gelo', x: ox, y: oy - 0.75, alvo: e.id, ax: e.x, ay: e.y,
        dano: s.dano, lento: s.lento, lentoT: s.lento_tempo, quebra: s.quebra || 0, quebraT: s.quebra_tempo || 0, ang: 0 });
      tocar('gelo', 0.08);
      return true;
    }
    case 'raio': {
      const e = alvo(ox, oy, alc, true);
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
          if (e.morto || e.voa || Math.hypot(e.x - ox, e.y - oy) > alc) continue;
          ferir(e, s.dano); efeito('corte', e.x, e.y - 0.3, { dur: 0.2 }); algum = true;
        }
        if (!algum) return false;
      } else {
        const e = alvo(ox, oy, alc, false);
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
  const rapidez = ritmoDasTorres();
  for (const t of state.torres) t.pressa = 0;
  for (const a of state.torres) { // santuários: curam e (no Altar) apressam quem está em volta
    if (a.estado !== 'pronta' || a.tipo !== 'santuario') continue;
    const s = dadosTorre(a), alc = alcanceDe(s);
    for (const t of state.torres) {
      if (t.estado !== 'pronta' || Math.hypot(t.cx - a.cx, t.cy - a.cy) > alc) continue;
      if (s.pressa && t !== a) t.pressa = Math.max(t.pressa, s.pressa);
      if (t.vida < t.vidaMax) { t.vida = Math.min(t.vidaMax, t.vida + s.cura * dt); t.curando = 0.3; }
    }
  }
  auraHeroi(dt);
  for (const t of state.torres) {
    if (t.estado !== 'pronta' || t.tipo === 'santuario') continue;
    t.cd -= dt * (1 + t.pressa + rapidez);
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
  if (p.k === 'flecha' || p.k === 'virote') { ferir(e, p.dano, { perfura: p.perfura, heroi: p.heroi }); return; }
  if (p.k === 'dardo') { ferir(e, p.dano, { magico: true, heroi: p.heroi }); efeito('estalo', e.x, e.y - 0.35, { dur: 0.25 }); return; }
  ferir(e, p.dano);
  lentificar(e, p.lento, p.lentoT);
  if (p.quebra && (e.quebraT <= 0 || p.quebra >= e.quebra)) {
    e.quebra = p.quebra; e.quebraT = Math.max(e.quebraT, p.quebraT);
  }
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
  const L = MAPA.def.ondas;
  if (n <= L.length) return L[n - 1].map(g => Object.assign({}, g));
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
  const extra = n - totalOndas();
  if (extra > 0 && extra % S.chefe_a_cada === 0) {
    const i = (state.fase + extra / S.chefe_a_cada - 1) % TABELAS.FASES.length;
    grupos.splice(Math.min(3, Math.floor(grupos.length / 2)), 0,
      { tipo: TABELAS.FASES[i].chefe, n: 1, cada: 1, espera: 2 });
  }
  return grupos;
}
/** Os instantes de entrada de cada inimigo da onda e o portal de cada um (sem portal marcado, eles se revezam). */
function montarAgenda(grupos) {
  const lista = [], ritmo = tune.ritmo_entrada, np = MAPA.portais.length;
  let t = 0, vez = 0;
  grupos.forEach((g, i) => {
    if (i > 0) t += grupos[i - 1].cada * ritmo + (g.espera || 0);
    for (let k = 0; k < g.n; k++) {
      lista.push({ t, tipo: g.tipo, portal: g.portal !== undefined ? g.portal % np : vez++ % np });
      if (k < g.n - 1) t += g.cada * ritmo;
    }
  });
  return lista;
}
function chamarOnda(cedo) {
  if (state.etapa !== 'preparo' || state.fim) return;
  if (cedo && state.onda >= 1 && state.contagem > 0) {
    const b = Math.floor(tune.bonus_chamar_cedo * state.contagem);
    if (b > 0) { state.ouro += b; aviso('+' + b + ' de ouro por chamar cedo', 5.5, 2.2, COR_AVISO.ouro); }
  }
  state.onda += 1; state.etapa = 'onda';
  state.agenda = montarAgenda(state.proxima); state.agendaI = 0; state.agendaT = -1; // 1 s de runas antes do primeiro
  state.fichaFixa = '';
  tocar('trompa', 0.5);
  events.push({ tipo: 'onda', n: state.onda });
}
function fimDaOnda() {
  const n = state.onda, b = Math.round(tune.bonus_onda + tune.bonus_onda_por_numero * n) + (temTalento('alquimia') ? 5 : 0);
  const xo = Math.round(tune.xp_onda + tune.xp_onda_por_numero * n);
  state.ouro += b;
  ganharXp('ondas', xo);
  state.ondasVencidas = n;
  state.vencida = { n, b, xp: Math.round(xo * multXp(perfil)), t: 0 }; // a faixa dourada de onda vencida
  for (let k = 0; k < 10; k++) efeito('estrela', 1 + rv() * 9, 4.4 + rv() * 2, { dur: 0.9 + rv() * 0.6 });
  for (const t of state.torres) if (t.estado === 'pronta') t.vida = t.vidaMax;
  state.etapa = 'preparo'; state.contagem = tune.pausa_entre_ondas;
  state.tiros = []; state.fogos = []; state.fichaFixa = '';
  state.proxima = composicao(n + 1);
  const novo = state.proxima.find(g => !state.vistos[g.tipo]);
  if (novo) state.fichaFixa = novo.tipo; // um inimigo novo vem aí: a ficha dele já fica aberta
  events.push({ tipo: 'onda_vencida', n });
  if (n === totalOndas() && !state.semFim) vencerFase();
  else tocar('fanfarra');
}
function vencerFase() {
  state.fim = 'vitoria';
  ganharXp('vitoria', Math.round(tune.xp_vitoria + tune.xp_vitoria_por_fase * state.fase));
  state.gained = 'As ' + totalOndas() + ' ondas de ' + MAPA.def.nome + ' foram contidas.';
  for (const c of state.chao) recolher(c.it, c.x, c.y, true); // vencer recolhe o que ficou no chão
  state.chao = [];
  state.bau = gerarItem(TABELAS.ITENS.vitoria_min, state.fase);
  state.achados.push(state.bau);
  tocar('vitoria');
  events.push({ tipo: 'vitoria', fase: state.fase });
}
function atualizarOnda(dt) {
  if (state.etapa === 'preparo') {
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
    const a = state.agenda[state.agendaI];
    criarInimigo(a.tipo, null, a.portal);
    state.agendaI++;
  }
  if (state.agendaI >= state.agenda.length && state.inimigos.length === 0) fimDaOnda();
}

// ---- O fim da fase: a experiência vai para o perfil ------------------------------------------------------
/** Leva o que a fase rendeu para o perfil, uma vez só: a experiência (só uma parte quando a fase cai
 *  ou é largada), as estrelas e o recorde do modo sem fim. Devolve o resumo que a tela mostra. */
function encerrarFase() {
  if (state.resultado) return state.resultado;
  const venceu = state.fim === 'vitoria', semFim = state.semFim;
  const bruto = xpDaFase(), frac = venceu || semFim ? 1 : tune.xp_derrota, ganho = Math.round(bruto * frac);
  const antes = nivelDe(perfil.xp);
  perfil.xp += ganho;
  const depois = nivelDe(perfil.xp);
  let estrelas = 0;
  if (venceu) {
    const f = state.vidas / tune.vidas_iniciais;
    estrelas = f >= tune.estrelas_3 ? 3 : f >= tune.estrelas_2 ? 2 : 1;
    perfil.estrelas[state.fase] = Math.max(perfil.estrelas[state.fase] || 0, estrelas);
  }
  if (semFim) perfil.recordes[state.fase] = Math.max(perfil.recordes[state.fase] || 0, state.ondasVencidas);
  const chao = state.chao.length; // o que ficou no chão numa derrota se perde
  state.chao = [];
  const { novos, perdidos } = guardarAchados();
  salvarPerfil();
  state.resultado = { venceu, semFim, bruto, frac, ganho, antes, depois, estrelas, pontos: pontosLivres(perfil),
    itens: novos, perdidos: perdidos.length, noChao: chao, bau: state.bau };
  state.bau = null;
  events.push({ tipo: 'fim_da_fase', ganho, nivel: depois });
  return state.resultado;
}
/** Largar a fase pela pausa: conta como derrota (guarda a parte da experiência). */
function largarFase() { if (!state.fim) state.fim = 'largou'; return encerrarFase(); }
/** Depois da vitória: a mesma fase segue com ondas sorteadas; a experiência volta a contar do zero. */
function continuarSemFim() {
  state.fim = ''; state.semFim = true; state.resultado = null;
  state.heroi.vida = Math.min(state.heroi.vida, vidaMaxHeroi()); // o equipamento pode ter mudado na tela de itens
  state.arcano.mana = Math.min(state.arcano.mana, manaMaxima());
  state.xp = { abates: 0, ondas: 0, vitoria: 0 };
  state.etapa = 'preparo'; state.contagem = tune.pausa_entre_ondas;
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
function escolherPincel(tipo) { state.pincel = tipo; fecharFicha(); tocar('clique'); }
/** Espaço, clique ou toque numa casa: abre a torre que está ali, reergue a ruína ou ergue a torre escolhida. */
function agirNaCasa(cel) {
  if (!cel) return;
  const [c, l] = cel;
  if (!dentroCampo(c, l)) return;
  state.armado = '';
  const b = bloqueio(c, l);
  if (b) { recusar(c, l, b === 2 ? 'Água: não dá para construir' : 'Rocha: não dá para construir'); return; }
  const t = torreEm(c, l);
  if (t) { state.sel = { k: 'torre', id: t.id }; tocar('clique'); return; }
  const r = ruinaEm(c, l);
  if (r) { pedirReerguer(r); return; }
  pedirErguer(c, l);
}
/** No toque, gastar ouro pede dois toques: o primeiro mostra o preço e o caminho novo. */
function pedeConfirmacao(cel) {
  const [c, l] = cel;
  return !torreEm(c, l) && !bloqueio(c, l);
}
function fecharFicha() {
  state.sel = state.mira = null;
  state.fichaFixa = state.armado = '';
}
function acionar(b, toque) {
  if (b.acao === 'magia') { conjurar(b.slot); return; }
  if (b.acao === 'fecharFicha') { fecharFicha(); tocar('clique'); return; }
  if (toque && (b.acao === 'evoluir' || b.acao === 'vender')) { // o primeiro toque só mostra o que vai acontecer
    const chave = b.acao + (b.ramo === undefined ? '' : b.ramo);
    if (state.armado !== chave) { state.armado = chave; tocar('clique', 0.03); return; }
  }
  state.armado = '';
  if (b.acao === 'pincel') escolherPincel(b.tipo);
  else if (b.acao === 'onda') chamarOnda(true);
  else if (b.acao === 'rapido') state.rapido = !state.rapido;
  else if (b.acao === 'pausa') state.pedirPausa = true;
  else if (b.acao === 'evoluir') pedirEvolucao(torreSelecionada(), b.ramo);
  else if (b.acao === 'vender') venderSelecao();
  else if (b.acao === 'ficha') { state.fichaFixa = state.fichaFixa === b.tipo ? '' : b.tipo; state.sel = null; state.mira = null; }
  else if (b.acao === 'erguer') { const m = state.mira; state.mira = null; agirNaCasa(m); }
  else if (b.acao === 'desistir') { state.mira = null; state.sel = null; }
  else if (b.acao === 'heroi') { state.sel = heroiSelecionado() ? null : { k: 'heroi' }; state.mira = null; state.fichaFixa = ''; }
  tocar('clique', 0.03);
}
function clicar(c) {
  if (c.b === 2) { fecharFicha(); return; }
  const b = botaoEm(c.x, c.y);
  if (b) { acionar(b, c.toque); return; }
  const cel = casaNoPonto(c.x, c.y);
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
  ATALHOS_MAGIA.forEach((tecla, i) => { if (pressed('Key' + tecla)) conjurar(i); });
  if (mouse.mexeu) { mouse.mexeu = false; state.mouseT = state.t; }
  for (let k = 1; k <= 6; k++) if (pressed('Digit' + k) || pressed('Numpad' + k)) escolherPincel(ORDEM_TORRES[k - 1]);
  if (pressed('KeyN')) chamarOnda(true);
  if (pressed('KeyF')) state.rapido = !state.rapido;
  if (pressed('Space')) { state.mouseT = -99; state.mira = null; agirNaCasa(casaFrente()); }
  if (pressed('KeyU')) pedirEvolucao(torreSelecionada(), -1);
  if (pressed('KeyZ')) pedirEvolucao(torreSelecionada(), 0);
  if (pressed('KeyX')) pedirEvolucao(torreSelecionada(), 1);
  if (pressed('KeyV') || pressed('Delete') || pressed('Backspace')) venderSelecao();
  if (pressed('Escape')) fecharFicha();
  if (pressed('KeyH')) { state.sel = heroiSelecionado() ? null : { k: 'heroi' }; state.mira = null; }
  // o herói anda pelas setas (ou WASD) e pelo controle redondo da tela
  const kx = (down.has('ArrowRight') || down.has('KeyD') ? 1 : 0) - (down.has('ArrowLeft') || down.has('KeyA') ? 1 : 0);
  const ky = (down.has('ArrowDown') || down.has('KeyS') ? 1 : 0) - (down.has('ArrowUp') || down.has('KeyW') ? 1 : 0);
  state.heroi.ent = kx || ky ? [kx, ky] : controle.ativo ? [controle.dx, controle.dy] : [0, 0];
  if (kx || ky) state.mouseT = -99;
  for (const c of cliques) clicar(c);
  if (state.mira && !pedeConfirmacao(state.mira)) state.mira = null; // a casa mirada ganhou uma obra
  if (state.armado && !torreSelecionada()) state.armado = '';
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
  atualizarPoderes(dt);
  atualizarObras(dt);
  atualizarHeroi(dt);
  atualizarItens(dt);
  atualizarTorres(dt);
  atualizarInimigos(dt);
  atualizarTiros(dt);
  atualizarFogos(dt);
  atualizarEfeitos(dt);
}

// ---- Dicas (ensinam fazendo, uma de cada vez) ----------------------------------------------------
function dicaAtual() {
  const s = state, toque = ehToque(), verbo = toque ? 'Toque' : 'Clique';
  if (s.etapa === 'preparo') {
    if (s.onda === 0) {
      if (s.fase === 0 && s.torres.length === 0) return toque ? 'Toque numa casa para ver o caminho novo. Toque de novo para erguer.'
        : 'Clique numa casa para erguer a torre escolhida embaixo.';
      if (s.fase === 0 && !s.andou) return toque ? 'Arraste o controle à direita para andar com o herói.'
        : 'Ande com o herói pelas setas ou WASD. Ele ataca sozinho.';
      if (s.fase === 0 && s.torres.length < 5) return 'A trilha desvia das torres. Faça um caminho longo, em zigue-zague.';
      if (MAPA.portais.length > 1 && s.torres.length < 4) return 'Dois portais: os inimigos vêm pelos dois lados.';
      return toque ? 'Pronto? Toque em Chamar para trazer a onda 1.' : 'Pronto? Aperte N ou o botão Chamar para trazer a onda 1.';
    }
    const novos = s.proxima.map(g => g.tipo).filter(tipo => !s.vistos[tipo]);
    const chefe = s.proxima.find(g => TABELAS.INIMIGOS[g.tipo].chefe);
    if (chefe) return TABELAS.INIMIGOS[chefe.tipo].nome + ' vem aí! ' + TABELAS.INIMIGOS[chefe.tipo].texto;
    if (novos.includes('orc')) return 'Orcs derrubam a parede que os faz dar a volta. A ruína vira brecha: reerga-a.';
    if (novos.includes('morcego')) return 'Morcegos mergulham no herói. Atraia-os para perto de Arqueiros, Gelo ou Raio.';
    if (novos.includes('esqueleto')) return 'Esqueletos têm escudo. Raio e Balestra passam por ele.';
    if (novos.includes('xama')) return 'Xamãs curam quem está perto. Derrube-os primeiro.';
    if (novos.includes('lobo')) return 'Lobos são rápidos: caminho longo e Gelo os seguram.';
    if (s.ruinas.length) return verbo + ' na ruína para reerguê-la pela metade do preço.';
    if (!s.torres.some(t => t.nivel >= 2)) return toque ? 'Toque numa torre e depois em Evoluir.' : 'Clique numa torre e aperte U para evoluí-la.';
    if (!s.torres.some(t => t.nivel >= 3)) return toque ? 'Na torre de nível 2, escolha um dos dois ramos.' : 'Na torre de nível 2, Z e X escolhem um dos dois ramos.';
    return '';
  }
  const h = s.heroi;
  if (h.morto) return 'O herói caiu. Ele volta no portão em ' + Math.max(1, Math.ceil(h.renascerT)) + ' s.';
  if (s.ruinas.length) return 'Uma torre caiu e abriu uma brecha. ' + verbo + ' na ruína para reerguê-la!';
  if (s.fase === 0 && s.onda === 1 && s.agendaT < 9) return 'O sinal ! indica perseguição. Atraia os monstros para o alcance das torres.';
  if (s.fase === 0 && s.onda === 2 && s.agendaT < 9) return 'Cada abate e cada onda dão experiência. Entre as fases, ela evolui o herói.';
  return '';
}
