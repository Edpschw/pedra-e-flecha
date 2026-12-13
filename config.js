// PROTOTYPE - NOT FOR PRODUCTION
// Question: Erguer o labirinto a pé, enquanto os brutos abrem brechas nele, rende 10 ondas de planejamento tenso e gostoso?
// Date: 2026-12-12
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// TABELAS, no fim do arquivo, guarda a ficha de cada torre, inimigo e onda. Os ajustes de cima
// (custo_torres, vida_inimigos, dano_torres...) multiplicam as tabelas inteiras. O jogo lê tudo a
// cada uso, então uma mudança vale na hora.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Economia e ritmo -------------------------------------------------------------------
  ouro_inicial: { value: 120, min: 40, max: 400, step: 5 },          // ouro no começo da partida
  vidas_iniciais: { value: 20, min: 1, max: 50, step: 1 },           // vidas do castelo
  pausa_entre_ondas: { value: 25, min: 5, max: 60, step: 1 },        // s até a próxima onda partir sozinha (a 1ª espera você)
  bonus_chamar_cedo: { value: 1, min: 0, max: 5, step: 0.25 },       // ouro por segundo de pausa que sobra ao chamar a onda
  bonus_onda: { value: 10, min: 0, max: 60, step: 1 },               // ouro fixo por onda vencida
  bonus_onda_por_numero: { value: 2, min: 0, max: 10, step: 1 },     // mais este tanto vezes o número da onda
  ouro_abates: { value: 1, min: 0.25, max: 3, step: 0.05 },          // multiplica o ouro de cada abate
  custo_torres: { value: 1, min: 0.5, max: 2, step: 0.05 },          // multiplica o preço de erguer e de evoluir
  venda: { value: 0.7, min: 0, max: 1, step: 0.05 },                 // fração do que a torre custou que volta ao vender
  reconstrucao: { value: 0.5, min: 0, max: 1, step: 0.05 },          // fração do que a torre custou para reerguer a ruína

  // ---- Mestre de obras --------------------------------------------------------------------
  construtor_velocidade: { value: 3.2, min: 1, max: 8, step: 0.1 },  // casas por segundo
  tempo_erguer: { value: 1.4, min: 0.2, max: 5, step: 0.1 },         // s de martelo numa torre nova
  tempo_evoluir: { value: 1.1, min: 0.2, max: 5, step: 0.1 },        // s de martelo para subir de nível ou escolher o ramo
  tempo_reconstruir: { value: 1.0, min: 0.2, max: 5, step: 0.1 },    // s de martelo para reerguer uma ruína
  vida_andaime: { value: 30, min: 5, max: 200, step: 5 },            // vida do andaime enquanto a torre não fica pronta
  fila_maxima: { value: 12, min: 1, max: 30, step: 1 },              // obras que cabem na fila

  // ---- O mestre de obras sobe de nível (raças e especialidades: TABELAS.HEROI) ---------------
  xp_por_ouro: { value: 1, min: 0, max: 5, step: 0.1 },              // experiência de um abate: o ouro do inimigo vezes isto
  xp_obra: { value: 4, min: 0, max: 30, step: 1 },                   // experiência por obra terminada
  dano_heroi: { value: 1, min: 0.3, max: 3, step: 0.05 },            // multiplica o dano do herói (por cima de dano_torres)
  melhoria_nivel4: { value: 1.2, min: 1, max: 2, step: 0.05 },       // no nível 4: multiplica o ataque, o martelo e o passo

  // ---- Inimigos ---------------------------------------------------------------------------
  vida_inimigos: { value: 1, min: 0.3, max: 3, step: 0.05 },         // multiplica a vida de todos
  vida_por_onda: { value: 0.13, min: 0, max: 0.5, step: 0.01 },      // +13% de vida a cada onda da campanha
  vida_sem_fim: { value: 0.09, min: 0, max: 0.3, step: 0.01 },       // crescimento composto por onda no modo sem fim
  velocidade_inimigos: { value: 1, min: 0.5, max: 2, step: 0.05 },   // multiplica a velocidade de todos
  ritmo_entrada: { value: 1, min: 0.3, max: 3, step: 0.05 },         // multiplica o intervalo entre dois inimigos de um grupo
  golpe_brutos: { value: 1, min: 0.2, max: 4, step: 0.05 },          // multiplica o dano dos brutos nas torres
  parede_vale_orc: { value: 7, min: 2, max: 30, step: 1 },           // casas de volta que fazem o orc preferir derrubar uma torre
  parede_vale_chefe: { value: 4, min: 2, max: 30, step: 1 },         // o mesmo para o Ogro Rei
  aviso_portal: { value: 1.2, min: 0, max: 4, step: 0.1 },           // s que um bruto fica anunciado no portal antes de entrar

  // ---- Torres -----------------------------------------------------------------------------
  dano_torres: { value: 1, min: 0.5, max: 2, step: 0.05 },           // multiplica o dano de todas as torres
  vida_torres: { value: 1, min: 0.3, max: 3, step: 0.05 },           // multiplica a vida de todas as torres
  salto_raio: { value: 1.7, min: 0.5, max: 4, step: 0.1 },           // casas que o raio alcança de um alvo ao seguinte
  perda_raio: { value: 0.82, min: 0.3, max: 1, step: 0.02 },         // fração do dano que sobra a cada salto do raio
  voo_pedra: { value: 0.75, min: 0.2, max: 2, step: 0.05 },          // s de voo da pedra da catapulta
  velocidade_flecha: { value: 12, min: 3, max: 30, step: 1 },        // casas por segundo das flechas, virotes e lascas de gelo
};

window.TABELAS = {
  // ---- As torres: custo de cada nível (o nível 3 é um dos dois ramos), vida, dano, recarga (s),
  //      alcance (casas). area em casas; lento é o fator de velocidade (0.6 = 60%); cura em vida/s.
  TORRES: {
    arqueiros: {
      nome: 'Arqueiros', ar: true, papel: 'Atira longe e acerta voadores. A parede mais barata.',
      niveis: [
        { custo: 15, vida: 60, dano: 6, recarga: 1.0, alcance: 2.6 },
        { custo: 20, vida: 80, dano: 9, recarga: 0.85, alcance: 2.9 },
      ],
      ramos: [
        { nome: 'Balestra', custo: 40, vida: 110, dano: 26, recarga: 1.5, alcance: 3.8, perfura: true,
          texto: 'Virote pesado e de longe, que atravessa armadura.' },
        { nome: 'Flechas Ligeiras', custo: 40, vida: 110, dano: 7, recarga: 0.34, alcance: 3.0,
          texto: 'Três flechas por segundo, boas contra enxames.' },
      ],
    },
    catapulta: {
      nome: 'Catapulta', ar: false, papel: 'Pedra que acerta todos numa área. Não alcança voadores.',
      niveis: [
        { custo: 35, vida: 80, dano: 14, recarga: 2.0, alcance: 3.0, area: 0.9 },
        { custo: 30, vida: 100, dano: 22, recarga: 1.8, alcance: 3.2, area: 1.0 },
      ],
      ramos: [
        { nome: 'Trabuco', custo: 60, vida: 140, dano: 48, recarga: 2.3, alcance: 3.8, area: 1.25,
          texto: 'Pedra enorme, de longe, numa área maior.' },
        { nome: 'Piche em Chamas', custo: 55, vida: 140, dano: 18, recarga: 1.8, alcance: 3.2, area: 1.0,
          fogo: 10, fogo_tempo: 3, texto: 'O piche queima o chão por 3 s (10 de dano por s).' },
      ],
    },
    gelo: {
      nome: 'Gelo', ar: true, papel: 'Deixa os inimigos lentos. Acerta voadores.',
      niveis: [
        { custo: 30, vida: 70, dano: 3, recarga: 1.0, alcance: 2.4, lento: 0.6, lento_tempo: 1.6 },
        { custo: 25, vida: 90, dano: 5, recarga: 0.9, alcance: 2.6, lento: 0.5, lento_tempo: 1.8 },
      ],
      ramos: [
        { nome: 'Nevasca', custo: 50, vida: 120, dano: 6, recarga: 1.0, alcance: 2.4, lento: 0.45,
          lento_tempo: 1.3, pulso: true, texto: 'Pulso de frio que gela todos em volta.' },
        { nome: 'Lança de Gelo', custo: 50, vida: 120, dano: 30, recarga: 1.3, alcance: 3.0, lento: 0.4,
          lento_tempo: 2.2, quebra: 3, quebra_tempo: 4, texto: 'Lança pesada que racha a armadura (-3 por 4 s).' },
      ],
    },
    raio: {
      nome: 'Raio', ar: true, papel: 'Raio que salta entre inimigos e ignora armadura.',
      niveis: [
        { custo: 45, vida: 60, dano: 11, recarga: 1.5, alcance: 2.5, saltos: 3 },
        { custo: 35, vida: 80, dano: 15, recarga: 1.4, alcance: 2.7, saltos: 4 },
      ],
      ramos: [
        { nome: 'Tempestade', custo: 65, vida: 110, dano: 17, recarga: 1.3, alcance: 2.9, saltos: 7,
          texto: 'O raio salta em até 7 alvos.' },
        { nome: 'Bobina', custo: 65, vida: 110, dano: 32, recarga: 1.6, alcance: 2.7, saltos: 3, atordoa: 0.7,
          texto: 'Choque forte que paralisa por um instante.' },
      ],
    },
    guarda: {
      nome: 'Guarda', ar: false, papel: 'Parede forte. Golpeia quem passa ao lado.',
      niveis: [
        { custo: 25, vida: 240, dano: 9, recarga: 0.8, alcance: 1.45 },
        { custo: 25, vida: 340, dano: 13, recarga: 0.75, alcance: 1.45 },
      ],
      ramos: [
        { nome: 'Muro de Espinhos', custo: 45, vida: 650, dano: 12, recarga: 0.75, alcance: 1.45, espinhos: 12,
          texto: 'Muito mais vida; quem bate nele se fere.' },
        { nome: 'Lanceiros', custo: 45, vida: 420, dano: 20, recarga: 0.8, alcance: 1.45, todos: true,
          texto: 'Golpeia todos os vizinhos de uma vez.' },
      ],
    },
    santuario: {
      nome: 'Santuário', ar: false, papel: 'Não ataca: cura as torres em volta.',
      niveis: [
        { custo: 40, vida: 90, cura: 6, alcance: 2.0 },
        { custo: 30, vida: 120, cura: 10, alcance: 2.3 },
      ],
      ramos: [
        { nome: 'Templo', custo: 55, vida: 160, cura: 20, alcance: 2.8, texto: 'Cura forte e mais longe.' },
        { nome: 'Altar de Guerra', custo: 55, vida: 160, cura: 7, alcance: 2.3, pressa: 0.25,
          texto: 'As torres em volta atacam 25% mais rápido.' },
      ],
    },
  },

  // ---- Os inimigos: vida na onda 1 (o Ogro Rei: na onda 10), velocidade em casas/s, armadura
  //      (tirada de cada golpe físico), ouro por abate e vidas que tira ao passar pelo portão.
  INIMIGOS: {
    goblin: { nome: 'Goblin', vida: 30, vel: 1.0, armadura: 0, ouro: 3, vidas: 1,
      texto: 'Pequeno e teimoso. Segue o labirinto.' },
    lobo: { nome: 'Lobo', vida: 22, vel: 1.9, armadura: 0, ouro: 2, vidas: 1,
      texto: 'Muito rápido. Caminho longo e gelo o seguram.' },
    orc: { nome: 'Orc', vida: 150, vel: 0.65, armadura: 2, ouro: 9, vidas: 2, bruto: true, golpe: 12, golpe_recarga: 1.0,
      texto: 'Bruto: derruba a parede que o faz dar a volta.' },
    esqueleto: { nome: 'Esqueleto', vida: 62, vel: 0.8, armadura: 3, ouro: 5, vidas: 1,
      texto: 'O escudo tira 3 de cada golpe. Use golpes pesados ou raio.' },
    morcego: { nome: 'Morcego', vida: 26, vel: 1.3, armadura: 0, ouro: 3, vidas: 1, voa: true,
      texto: 'Voa reto por cima do labirinto, pelo meio.' },
    xama: { nome: 'Xamã', vida: 60, vel: 0.8, armadura: 0, ouro: 8, vidas: 2, cura: 12, cura_recarga: 2.5, cura_alcance: 1.6,
      texto: 'Cura quem está perto dele. Derrube-o primeiro.' },
    ogro: { nome: 'Ogro Rei', vida: 4200, vel: 0.45, armadura: 4, ouro: 120, vidas: 10, bruto: true, chefe: true,
      golpe: 60, golpe_recarga: 1.2, chama: 3, texto: 'Chefe. Derruba paredes e chama goblins quando apanha.' },
  },

  // ---- A campanha: cada onda é uma lista de grupos que saem em sequência. n inimigos do tipo,
  //      um a cada `cada` s; `espera` s de folga antes do grupo, depois do último do grupo anterior.
  ONDAS: [
    [{ tipo: 'goblin', n: 6, cada: 1.3 }],
    [{ tipo: 'goblin', n: 6, cada: 1.1 }, { tipo: 'lobo', n: 5, cada: 0.7, espera: 2 }],
    [{ tipo: 'goblin', n: 8, cada: 1.0 }, { tipo: 'orc', n: 2, cada: 4, espera: 1.5 },
      { tipo: 'goblin', n: 4, cada: 0.8, espera: 1 }],
    [{ tipo: 'lobo', n: 10, cada: 0.55 }, { tipo: 'goblin', n: 8, cada: 0.8, espera: 2 }],
    [{ tipo: 'morcego', n: 6, cada: 1.0 }, { tipo: 'goblin', n: 8, cada: 0.8, espera: 1.5 },
      { tipo: 'morcego', n: 4, cada: 0.8, espera: 1.5 }],
    [{ tipo: 'esqueleto', n: 6, cada: 1.5 }, { tipo: 'xama', n: 1, cada: 1, espera: 0.5 },
      { tipo: 'esqueleto', n: 4, cada: 1.3, espera: 0.5 }, { tipo: 'goblin', n: 6, cada: 0.7, espera: 2 }],
    [{ tipo: 'orc', n: 3, cada: 3.0 }, { tipo: 'lobo', n: 10, cada: 0.45, espera: 1.5 },
      { tipo: 'morcego', n: 5, cada: 0.9, espera: 1.5 }],
    [{ tipo: 'esqueleto', n: 8, cada: 1.0 }, { tipo: 'xama', n: 2, cada: 3, espera: 0.5 },
      { tipo: 'orc', n: 3, cada: 2.5, espera: 1.5 }, { tipo: 'lobo', n: 8, cada: 0.45, espera: 2 }],
    [{ tipo: 'morcego', n: 8, cada: 0.6 }, { tipo: 'esqueleto', n: 8, cada: 0.9, espera: 1.5 },
      { tipo: 'xama', n: 2, cada: 2, espera: 0.5 }, { tipo: 'orc', n: 3, cada: 2.5, espera: 1 },
      { tipo: 'lobo', n: 12, cada: 0.4, espera: 2 }],
    [{ tipo: 'goblin', n: 10, cada: 0.6 }, { tipo: 'orc', n: 3, cada: 2.5, espera: 1 },
      { tipo: 'xama', n: 2, cada: 2, espera: 0.5 }, { tipo: 'ogro', n: 1, cada: 1, espera: 2 },
      { tipo: 'esqueleto', n: 6, cada: 1.0, espera: 3 }],
  ],

  // ---- O herói: o mestre de obras que sobe de nível. niveis: a experiência total que leva a cada
  //      nível (o 1 é o começo). Nível 2: especialidade de construção; nível 3: de guerra; nível 4:
  //      melhoria (melhoria_nivel4); nível 5: as duas especialidades ficam mais fortes (os campos `5`).
  //      A raça vem na hora de começar. Os nomes são genéricos de fantasia; a progressão segue a
  //      estrutura de raça, classe e nível dos RPGs de mesa.
  HEROI: {
    niveis: [0, 35, 110, 230, 420],
    racas: {
      humano: { nome: 'Humano', lema: 'Versátil: aprende com tudo.', xp: 1.2 },
      anao: { nome: 'Anão', lema: 'Mestre da pedra e da forja.', vida: 1.25 },
      elfo: { nome: 'Elfo', lema: 'Ágil e de passo leve.', passo: 1.35 },
      gnomo: { nome: 'Gnomo', lema: 'Engenhoso: gasta pouco.', custo: 0.9 },
      meioorc: { nome: 'Meio-orc', lema: 'Braço forte no martelo.', martelo: 1.3 },
    },
    construcao: {
      pedreiro: { nome: 'Pedreiro', curto: 'Torres mais fortes; conserta as vizinhas.',
        vida: 1.25, reparo: 5, alcance: 1.6, vida5: 1.45, reparo5: 10 },
      engenheiro: { nome: 'Engenheiro', curto: 'Obras muito mais rápidas.', martelo: 1.5, martelo5: 1.9 },
      arquiteto: { nome: 'Arquiteto', curto: 'Torres e evoluções mais baratas.', custo: 0.85, custo5: 0.75 },
    },
    guerra: {
      guerreiro: { nome: 'Guerreiro', curto: 'Espada em quem passa ao lado.', dano: 12, recarga: 0.9, alcance: 1.35, ar: false, golpes5: 2 },
      patrulheiro: { nome: 'Patrulheiro', curto: 'Arco de longe; acerta voadores.', dano: 8, recarga: 0.8, alcance: 3.0, ar: true, flechas5: 2 },
      mago: { nome: 'Mago', curto: 'Dardos mágicos que não erram.', dano: 3, recarga: 1.2, alcance: 2.6, ar: true, dardos: 3, dardos5: 5 },
      clerigo: { nome: 'Clérigo', curto: 'Abençoa as torres em volta.', aura: 2.0, pressa: 0.2, cura: 4, pressa5: 0.35, cura5: 8 },
    },
  },

  // ---- Modo sem fim: a onda n (da 11 em diante) gasta ameaca_base + n × ameaca_por_onda pontos
  //      em grupos sorteados com rng(); o Ogro Rei volta a cada `chefe_a_cada` ondas.
  SEM_FIM: {
    ameaca_base: 12, ameaca_por_onda: 4, chefe_a_cada: 5,
    custo: { goblin: 1, lobo: 1, morcego: 1.5, esqueleto: 2, xama: 4, orc: 5 },
    cada: { goblin: 0.7, lobo: 0.4, morcego: 0.7, esqueleto: 0.9, xama: 2, orc: 2.2 },
  },
};
