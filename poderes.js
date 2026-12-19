'use strict';
// Livro do herói. Os IDs abaixo são estáveis nos perfis salvos. Só a simulação avança os relógios.
const MAGIAS = {
  cometa: { nome: 'Cometa de cobre', curto: 'Cometa', nivel: 1, custo: 28, recarga: 7, cor: '#ff9961', som: 'catapulta',
    texto: 'Explode no invasor mais próximo do portão. Atinge também os voadores em um raio de 1,5 casa.' },
  geada: { nome: 'Sopro de inverno', curto: 'Geada', nivel: 1, custo: 24, recarga: 10, cor: '#90e7ff', som: 'gelo',
    texto: 'Atinge a frente da onda num raio de 2 casas. Reduz o passo em 60% por 4 s. Chefes resistem à metade.' },
  seiva: { nome: 'Seiva da aurora', curto: 'Seiva', nivel: 1, custo: 30, recarga: 13, cor: '#73efaa', som: 'cura',
    texto: 'Cura o herói e repara todas as torres prontas em até 3 casas dele. Use perto de uma defesa ferida.' },
  pulso: { nome: 'Pulso do trovão', curto: 'Pulso', nivel: 1, custo: 22, recarga: 9, cor: '#ffdc65', som: 'raio',
    texto: 'Interrompe o especial em preparo mais próximo do portão ou atordoa o primeiro inimigo. Dano dobrado contra alvos lentos.' },
  escudo: { nome: 'Égide de âmbar', curto: 'Égide', nivel: 2, custo: 25, recarga: 13, cor: '#ffbd69', som: 'equipar',
    texto: 'Cria um escudo no herói por até 8 s. Ele absorve o dano que passaria pela defesa da armadura.' },
  rajada: { nome: 'Rajada de espinhos', curto: 'Rajada', nivel: 2, custo: 32, recarga: 9, cor: '#bce675', som: 'arco',
    texto: 'Dispara do herói uma flecha perfurante para cada um dos 6 invasores mais adiantados. Ignora armadura.' },
  vigor: { nome: 'Ímpeto rubro', curto: 'Ímpeto', nivel: 3, custo: 24, recarga: 15, cor: '#ff7775', som: 'espada',
    texto: 'O herói dispara ou golpeia mais rápido durante 6 s. Também acelera a próxima técnica da classe.' },
  fenda: { nome: 'Fenda de ônix', curto: 'Fenda', nivel: 3, custo: 36, recarga: 12, cor: '#d2a7ff', som: 'quebra',
    texto: 'Acerta o inimigo de maior vida atual e rompe até 8 de armadura por 6 s. Favorece flechas e golpes físicos.' },
  forja: { nome: 'Canto da forja', curto: 'Forja', nivel: 4, custo: 42, recarga: 20, cor: '#ffad61', som: 'martelo',
    texto: 'Acelera o disparo de todas as torres ofensivas por 5 s. Soma com os bônus dos santuários.' },
  halo: { nome: 'Órbita das marés', curto: 'Órbita', nivel: 5, custo: 38, recarga: 16, cor: '#69f3e4', som: 'magia',
    texto: 'Quatro ondas acompanham o herói. A cada segundo, atingem os inimigos em até 2,5 casas e devolvem vida se acertarem.' },
  corrente: { nome: 'Corrente celeste', curto: 'Faísca', nivel: 6, custo: 45, recarga: 15, cor: '#fff18c', som: 'raio',
    texto: 'O raio salta do primeiro invasor para até 6 vizinhos em até 3 casas por salto. Dano dobrado contra alvos lentos.' },
  eclipse: { nome: 'Eclipse de sangue', curto: 'Eclipse', nivel: 8, custo: 62, recarga: 24, cor: '#ee95dc', som: 'raro',
    texto: 'Drena o inimigo com mais vida. O herói recupera um quarto do dano causado, limitado à vida que o alvo tinha.' },
};
const TALENTOS = {
  nascente: { nome: 'Nascente', nivel: 1, cor: '#83dfff', texto: 'A cada segundo, recupera 1 de mana extra, inclusive entre as ondas.' },
  casca: { nome: 'Pele de ferro', nivel: 1, cor: '#ffc279', texto: 'O herói sofre 15% menos dano depois de aplicar a defesa do equipamento.' },
  alquimia: { nome: 'Alquimia', nivel: 2, cor: '#ffe17b', texto: 'Ao vencer uma onda, recebe 5 de ouro além da recompensa normal.' },
  canal: { nome: 'Canalização', nivel: 3, cor: '#c9a6ff', texto: 'Ganha 20 pontos percentuais de potência em dano, cura, escudo e aceleração das magias.' },
  ritmo: { nome: 'Cadência', nivel: 4, cor: '#77efc0', texto: 'Diminui em 20% o tempo de recarga das três magias preparadas.' },
  sintonia: { nome: 'Sintonia', nivel: 5, cor: '#ff9661', texto: 'Cada magia lançada acelera os disparos de todas as torres em 18% por 3 s. Renova a duração.' },
  pericia: { nome: 'Perícia', nivel: 6, cor: '#ff9392', texto: 'A técnica de sua classe é ativada a cada 3 ataques em vez de 4.' },
  alvorada: { nome: 'Segunda luz', nivel: 7, cor: '#ffe59b', texto: 'Uma vez por fase, sobreviva a um golpe fatal com 35% da vida e atordoe os inimigos próximos.' },
};
const TECNICAS = {
  barbaro: ['Fúria', 'Por 3 s, aumenta o dano em 40% e reduz em 25% o dano recebido.'],
  bruxo: ['Toque vampírico', 'Drena a vida de um inimigo e recupera metade dos pontos drenados.'],
  clerigo: ['Preservar a vida', 'Cura o herói e as torres prontas a até 3 casas dele.'],
  druida: ['Constrição', 'Raízes ferem e prendem inimigos terrestres por 1,6 s. Chefes resistem em parte.'],
  feiticeiro: ['Magia duplicada', 'Uma centelha com dano dobrado atinge outro inimigo ou repete o alvo se ele estiver só.'],
  guerreiro: ['Surto de ação', 'Um golpe circular fere e atordoa os inimigos terrestres em até 1,9 casa.'],
  ladino: ['Ataque furtivo', 'Um golpe extra ignora a armadura e causa o dobro do dano.'],
  mago: ['Recuperação arcana', 'Recupera 5 de mana e emite um pulso de gelo que fere e desacelera os inimigos.'],
  monge: ['Rajada de golpes', 'Desfere dois golpes extras e atordoa o alvo.'],
  paladino: ['Destruição divina', 'Concede um escudo por 4 s e causa dano sagrado, maior contra mortos-vivos.'],
  patrulheiro: ['Saraivada', 'Duas flechas extras perfuram a armadura do inimigo mais próximo do portão.'],
};
function descricaoTecnica(id, p) {
  const texto = TECNICAS[id][1];
  if (!mestria(p)) return texto;
  if (id === 'barbaro') return texto.replace('40%', '65%');
  if (id === 'ladino') return texto.replace('dobro', 'triplo');
  return texto;
}
const ATALHOS_MAGIA = ['Q', 'E', 'R'];
const MAGIAS_INICIAIS = ['cometa', 'geada', 'seiva'];
function temTalento(id, p = perfil) { return p.talentos.includes(id); }
function vagasTalento(p) { return nivelDe(p.xp) >= 5 ? 2 : 1; }
function prepararPoderes(p, salvo) {
  const filtrar = (lista, tabela) => [...new Set(Array.isArray(lista) ? lista : [])].filter(id =>
    typeof id === 'string' && Object.hasOwn(tabela, id) && tabela[id].nivel <= nivelDe(p.xp));
  p.magias = filtrar([...(Array.isArray(salvo.magias) ? salvo.magias : []), ...MAGIAS_INICIAIS], MAGIAS).slice(0, 3);
  p.talentos = filtrar(salvo.talentos, TALENTOS).slice(0, vagasTalento(p));
  if (!p.talentos.length) p.talentos.push('nascente');
}
function manaMaxima(p = perfil) { return 100 + 4 * (nivelDe(p.xp) - 1) + (bonusItens(p).mana || 0); }
function regeneracaoMana(p = perfil) { return temTalento('nascente', p) ? 4 : 3; }
function recargaDeMagia(id) { return MAGIAS[id].recarga * (temTalento('ritmo') ? .8 : 1); }
function potenciaMagica() { return 1 + (bonusItens(perfil).magia || 0) / 100 + (temTalento('canal') ? .2 : 0); }
function valorMagia(id) {
  const nivel = nivelHeroi() - 1;
  const valores = {
    cometa: 22 + 4*nivel, geada: 8 + 2*nivel, seiva: 38 + 6*nivel, pulso: 18 + 3*nivel,
    escudo: 60 + 7*nivel, rajada: 15 + 3*nivel, vigor: 80, fenda: 55 + 9*nivel,
    forja: 50, halo: 12 + 2*nivel, corrente: 24 + 3*nivel, eclipse: 120 + 18*nivel,
  };
  return Math.round(valores[id] * potenciaMagica());
}
function resumoMagia(id) {
  const v = valorMagia(id);
  return ({
    escudo: 'Bloqueia ' + v + ' de dano', seiva: 'Cura ' + v + ' de vida',
    vigor: '+' + v + '% de ritmo', forja: '+' + v + '% de ritmo',
    halo: v + ' de dano por onda', rajada: v + ' por flecha', corrente: v + ' por alvo',
  })[id] || v + ' de dano';
}
function novaConjuracao() {
  return { mana: manaMaxima(), recargas: {}, escudo: 0, escudoT: 0, furia: 0, vigor: 0, forja: 0, sintonia: 0,
    halo: 0, pulsos: 0, renasceu: false, lacre: 0, lancamentos: 0, tecnicas: 0 };
}
function inimigosEm(x, y, raio) {
  return state.inimigos.filter(e => !e.morto && Math.hypot(e.x-x, e.y-y) <= raio);
}
function curarAoRedor(v) {
  const h = state.heroi;
  let curou = false;
  if (h.vida < vidaMaxHeroi()) {
    h.vida = Math.min(vidaMaxHeroi(), h.vida + v);
    curou = true;
  }
  for (const t of state.torres) {
    if (t.estado !== 'pronta' || t.vida >= t.vidaMax || Math.hypot(t.cx+.5-h.x,t.cy+.5-h.y)>3) continue;
    t.vida = Math.min(t.vidaMax, t.vida+v);
    t.curando = .8;
    curou = true;
  }
  return curou;
}
function flechaDoHeroi(e, v) {
  const h = state.heroi;
  state.tiros.push({ k:'flecha', x:h.x, y:h.y-.6, alvo:e.id, ax:e.x, ay:e.y, dano:v, perfura:true, ang:0, heroi:true });
}
function magiaNoAlvo(e, v) { ferir(e, v, { heroi:true, magico:true }); }
function marcaMagica(id, x, y, raio) {
  efeito('runa', x, y, { idMagia:id, r:raio, dur:.58 });
}
function recusarMagia(motivo) {
  aviso(motivo, 5.5, 9.8, COR_AVISO.ouro);
  tocar('erro', .2);
  return false;
}
// A prioridade automática deixa o polegar direito livre para mover o herói.
function conjurar(slot) {
  const id = perfil.magias[slot], poder = MAGIAS[id], m = state.arcano, h = state.heroi;
  if (!poder || state.fim || scene !== 'play') return false;
  if (h.morto) return recusarMagia('Aguarde o herói voltar');
  if (m.recargas[id] > 0) return recusarMagia('Recarga de ' + Math.ceil(m.recargas[id]) + ' s');
  if (m.mana < poder.custo) return recusarMagia('Mana insuficiente');
  const fila = state.inimigos.filter(e => !e.morto).sort((a,b) => restante(a) - restante(b));
  const primeiro = fila[0];
  const forte = fila.reduce((a,b) => !a || b.vida > a.vida ? b : a, null);
  const v = valorMagia(id);
  if (!primeiro && !['escudo','seiva','vigor','forja','halo'].includes(id)) return recusarMagia('Nenhum inimigo no campo');
  switch (id) {
    case 'cometa':
    case 'geada': {
      const raio = id === 'geada' ? 2 : 1.5;
      for (const e of inimigosEm(primeiro.x, primeiro.y, raio)) {
        if (id === 'geada') lentificar(e, .4, 4);
        magiaNoAlvo(e, v);
      }
      marcaMagica(id, primeiro.x, primeiro.y, raio);
      break;
    }
    case 'seiva':
      if (!curarAoRedor(v)) return recusarMagia('Vida e torres próximas já estão cheias');
      marcaMagica(id, h.x, h.y, 3);
      break;
    case 'pulso': {
      const e = fila.find(o => o.preparoT > 0) || primeiro;
      atordoar(e, 1.5);
      magiaNoAlvo(e, e.lentoT > 0 ? v*2 : v);
      efeito('raio', h.x, h.y, { dur:.32, pts:[[h.x,h.y-.5],[e.x,e.y-.4]], forte:true });
      break;
    }
    case 'escudo':
      m.escudo = v; m.escudoT = 8;
      marcaMagica(id,h.x,h.y,1);
      break;
    case 'rajada':
      for (const e of fila.slice(0,6)) flechaDoHeroi(e, v);
      marcaMagica(id,h.x,h.y,1);
      break;
    case 'vigor':
      m.vigor = 6;
      marcaMagica(id,h.x,h.y,1);
      break;
    case 'fenda':
      forte.quebra = Math.max(forte.quebra || 0, 8); forte.quebraT = Math.max(forte.quebraT || 0, 6);
      magiaNoAlvo(forte,v); marcaMagica(id, forte.x, forte.y, 1);
      break;
    case 'forja':
      if (!state.torres.some(t => t.estado === 'pronta' && t.tipo !== 'santuario')) return recusarMagia('Erga uma torre de ataque');
      m.forja = 5;
      for (const t of state.torres) if (t.estado === 'pronta' && t.tipo !== 'santuario') marcaMagica(id,t.cx+.5,t.cy+.4,.6);
      break;
    case 'halo':
      m.pulsos = 4; m.halo = 0;
      break;
    case 'corrente': {
      const atingidos = new Set(), pts = [[h.x,h.y-.6]];
      let e = primeiro;
      while (e && atingidos.size < 7) {
        atingidos.add(e); pts.push([e.x,e.y-.4]);
        magiaNoAlvo(e, e.lentoT > 0 ? v*2 : v);
        const atual = e;
        e = fila.find(o => !atingidos.has(o) && Math.hypot(atual.x-o.x,atual.y-o.y)<=3);
      }
      efeito('raio', h.x, h.y, { dur:.4, pts, forte:true });
      break;
    }
    case 'eclipse': {
      const dreno = Math.min(forte.vida, v);
      magiaNoAlvo(forte, v);
      h.vida = Math.min(vidaMaxHeroi(),h.vida + dreno/4);
      marcaMagica(id, forte.x, forte.y, 1.3);
      efeito('sorver', forte.x, forte.y-.4, { dur:.45 });
      break;
    }
    default: return false;
  }
  m.lancamentos++;
  m.mana -= poder.custo;
  m.recargas[id] = recargaDeMagia(id);
  if (temTalento('sintonia')) m.sintonia = 3;
  m.lacre = .4;
  tocar(poder.som, .06);
  events.push({tipo:'magia', id});
  return true;
}
function atualizarPoderes(dt) {
  const m = state.arcano, h = state.heroi;
  m.mana = Math.min(manaMaxima(), m.mana + dt * regeneracaoMana());
  for (const id in m.recargas) m.recargas[id] = Math.max(0, m.recargas[id]-dt);
  for (const k of ['escudoT','furia','forja','vigor','sintonia','lacre']) m[k] = Math.max(0,m[k]-dt);
  if (m.escudoT <= 0) m.escudo = 0;
  if (h.morto) { m.pulsos = m.escudo = m.vigor = m.furia = 0; return; }
  if (m.pulsos && (m.halo -= dt) <= 0) {
    const v = valorMagia('halo'), perto = inimigosEm(h.x,h.y,2.5);
    for (const e of perto) magiaNoAlvo(e, v);
    if (perto.length) h.vida = Math.min(vidaMaxHeroi(), h.vida+Math.round(v/3));
    marcaMagica('halo',h.x,h.y,2.5);
    m.halo += 1; m.pulsos--;
  }
}
function danoAposProtecao(dano) {
  const m = state.arcano;
  if (temTalento('casca')) dano *= .85;
  if (m.furia > 0) dano *= .75;
  const absorvido = Math.min(m.escudo,dano);
  m.escudo -= absorvido;
  if (absorvido) efeito('faisca',state.heroi.x,state.heroi.y-.4,{dur:.23});
  return dano-absorvido;
}
function segundaLuz() {
  const m = state.arcano, h = state.heroi;
  if (!temTalento('alvorada') || m.renasceu) return false;
  m.renasceu = true;
  h.vida = .35*vidaMaxHeroi();
  for (const e of inimigosEm(h.x,h.y,2)) atordoar(e,1.6);
  marcaMagica('seiva',h.x,h.y,2);
  aviso('Segunda luz!',h.x,h.y-.8,COR_AVISO.ouro);
  tocar('cura');
  return true;
}
function ritmoDasTorres() {
  const m = state.arcano;
  return (m.forja > 0 ? valorMagia('forja')/100 : 0) + (m.sintonia > 0 ? .18 : 0);
}
function intervaloTecnica() { return temTalento('pericia') ? 3 : 4; }
function ativarTecnica(h, alvoAtual, dano) {
  const tipo = perfil.guerra;
  if (!tipo || h.golpes % intervaloTecnica()) return;
  const m = state.arcano, G = fichaGuerra(perfil);
  const valor = chave => valorEsp(G, chave, perfil);
  // O golpe normal pode ter abatido o alvo antes de a técnica começar.
  const alcance = ataqueHeroi(perfil).alcance;
  const vivo = alvoAtual.morto ? alvo(h.x, h.y, alcance+.4, G.ar) : alvoAtual;
  m.tecnicas++;
  if (tipo === 'barbaro') {
    m.furia = 3;
    marcaMagica('vigor',h.x,h.y,1.25);
  } else if (tipo === 'bruxo' && vivo) {
    const drenado = Math.min(vivo.vida, dano*1.5);
    magiaNoAlvo(vivo,drenado);
    h.vida = Math.min(vidaMaxHeroi(),h.vida+drenado/2);
    efeito('sorver',vivo.x,vivo.y-.4,{dur:.45});
    marcaMagica('eclipse',vivo.x,vivo.y,.9);
  } else if (tipo === 'druida') {
    const {x,y} = alvoAtual, raio = valor('raio');
    for (const e of inimigosEm(x,y,raio)) if (!e.voa) {
      lentificar(e,.01,1.6);
      magiaNoAlvo(e,dano);
    }
    marcaMagica('seiva',x,y,raio);
  } else if (tipo === 'feiticeiro' && vivo) {
    const outro = inimigosEm(h.x,h.y,alcance).find(e=>e!==vivo) || vivo;
    magiaNoAlvo(outro,2*dano);
    efeito('raio',h.x,h.y,{dur:.32,pts:[[h.x,h.y-.5],[outro.x,outro.y-.4]],forte:true});
    marcaMagica('cometa',outro.x,outro.y,.8);
  } else if (tipo === 'ladino' && vivo) {
    ferir(vivo,dano*valor('furtivo'),{heroi:true,perfura:true});
    marcaMagica('fenda',vivo.x,vivo.y,.8);
  } else if (tipo === 'monge' && vivo) {
    atordoar(vivo,valor('atordoa'));
    for (let i=0; i<2 && !vivo.morto; i++) ferir(vivo,dano,{heroi:true});
    marcaMagica('pulso',vivo.x,vivo.y,.8);
  } else if (tipo === 'paladino') {
    if (vivo) magiaNoAlvo(vivo,dano*(TABELAS.INIMIGOS[vivo.tipo].mortoVivo ? 2.5 : 1.5));
    m.escudo = Math.max(m.escudo,valor('protecao'));
    m.escudoT = Math.max(m.escudoT,4);
    marcaMagica('escudo',h.x,h.y,1);
  } else if (tipo === 'guerreiro') {
    for (const e of inimigosEm(h.x,h.y,1.9)) if (!e.voa) {
      atordoar(e,.55); ferir(e,dano*.7,{heroi:true});
    }
    marcaMagica('vigor',h.x,h.y,1.9);
  } else if (tipo === 'patrulheiro') {
    const e = alvo(h.x,h.y,20,true);
    if (e) { flechaDoHeroi(e,dano*.65); flechaDoHeroi(e,dano*.65); }
    marcaMagica('rajada',h.x,h.y,1);
  } else if (tipo === 'mago') {
    m.mana = Math.min(manaMaxima(),m.mana+5);
    for (const e of inimigosEm(alvoAtual.x,alvoAtual.y,1.4)) {
      lentificar(e,.68,2); magiaNoAlvo(e,dano*1.6);
    }
    marcaMagica('geada',alvoAtual.x,alvoAtual.y,1.4);
  } else if (tipo === 'clerigo') {
    curarAoRedor(12+nivelHeroi());
    marcaMagica('seiva',h.x,h.y,2);
  }
  aviso(TECNICAS[tipo][0],h.x,h.y-.5,COR_AVISO.gelo);
}
