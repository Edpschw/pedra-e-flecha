// PROTOTYPE - NOT FOR PRODUCTION
// Question: Erguer o labirinto enquanto o herói luta na trilha e recolhe o que os monstros deixam cair rende um herói que dá gosto evoluir e equipar?
// Date: 2026-12-13
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// TABELAS, no fim do arquivo, guarda a ficha de cada torre, inimigo, fase e do herói. Os ajustes de
// cima (custo_torres, vida_inimigos, dano_torres...) multiplicam as tabelas inteiras. O jogo lê tudo
// a cada uso, então uma mudança vale na hora.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Economia e ritmo (o ouro do começo de cada fase fica em TABELAS.FASES) ---------------
  vidas_iniciais: { value: 20, min: 1, max: 50, step: 1 },           // vidas do castelo em cada fase
  pausa_entre_ondas: { value: 25, min: 5, max: 60, step: 1 },        // s até a próxima onda partir sozinha (a 1ª espera você)
  bonus_chamar_cedo: { value: 1, min: 0, max: 5, step: 0.25 },       // ouro por segundo de pausa que sobra ao chamar a onda
  bonus_onda: { value: 10, min: 0, max: 60, step: 1 },               // ouro fixo por onda vencida
  bonus_onda_por_numero: { value: 2, min: 0, max: 10, step: 1 },     // mais este tanto vezes o número da onda
  ouro_abates: { value: 1, min: 0.25, max: 3, step: 0.05 },          // multiplica o ouro de cada abate
  custo_torres: { value: 1, min: 0.5, max: 2, step: 0.05 },          // multiplica o preço de erguer e de evoluir
  venda: { value: 0.7, min: 0, max: 1, step: 0.05 },                 // fração do que a torre custou que volta ao vender
  reconstrucao: { value: 0.5, min: 0, max: 1, step: 0.05 },          // fração do que a torre custou para reerguer a ruína

  // ---- Obras: o toque põe o andaime na hora e a torre sobe sozinha -------------------------
  tempo_erguer: { value: 1.0, min: 0.1, max: 5, step: 0.1 },         // s até o andaime virar torre
  tempo_evoluir: { value: 0.9, min: 0.1, max: 5, step: 0.1 },        // s para subir de nível ou escolher o ramo
  tempo_reconstruir: { value: 0.8, min: 0.1, max: 5, step: 0.1 },    // s para reerguer uma ruína
  vida_andaime: { value: 30, min: 5, max: 200, step: 5 },            // vida do andaime enquanto a torre não fica pronta

  // ---- O herói em campo (raças, classes e atributos: TABELAS.HEROI) -------------------------
  heroi_vida: { value: 120, min: 20, max: 600, step: 5 },            // vida no nível 1, sem Vigor
  heroi_vida_nivel: { value: 8, min: 0, max: 40, step: 1 },         // vida a mais a cada nível do herói
  heroi_regen: { value: 3, min: 0, max: 30, step: 0.5 },             // vida que ele recupera por segundo
  heroi_passo: { value: 2.8, min: 1, max: 6, step: 0.1 },            // casas por segundo
  heroi_renascer: { value: 8, min: 1, max: 30, step: 0.5 },          // s até o herói caído voltar no portão
  heroi_segura: { value: 2, min: 0, max: 6, step: 1 },               // inimigos que param para lutar com ele de uma vez
  heroi_contato: { value: 0.55, min: 0.2, max: 1.5, step: 0.05 },    // casas: a distância em que um inimigo para e briga
  dano_heroi: { value: 1, min: 0.3, max: 3, step: 0.05 },            // multiplica o dano do herói
  golpe_no_heroi: { value: 1, min: 0.2, max: 4, step: 0.05 },        // multiplica o dano que os inimigos fazem nele
  ritmo_golpe_heroi: { value: 1.0, min: 0.3, max: 3, step: 0.05 },   // s entre dois golpes de um inimigo comum nele
  joystick_zona_morta: { value: 0.15, min: 0, max: 0.6, step: 0.05 }, // fração do círculo que ainda não anda

  // ---- Experiência e evolução, entre as fases ------------------------------------------------
  xp_abate: { value: 1, min: 0, max: 5, step: 0.1 },                 // experiência de um abate: o ouro do inimigo vezes isto
  xp_onda: { value: 8, min: 0, max: 60, step: 1 },                   // experiência fixa por onda vencida
  xp_onda_por_numero: { value: 2, min: 0, max: 10, step: 1 },        // mais este tanto vezes o número da onda
  xp_vitoria: { value: 40, min: 0, max: 300, step: 5 },              // experiência por vencer a fase
  xp_vitoria_por_fase: { value: 20, min: 0, max: 100, step: 5 },     // mais este tanto por fase depois da primeira
  xp_derrota: { value: 0.5, min: 0, max: 1, step: 0.05 },            // fração da experiência que fica quando a fase cai
  pontos_por_nivel: { value: 2, min: 1, max: 5, step: 1 },           // pontos de atributo a cada nível
  forca_passo: { value: 0.12, min: 0, max: 0.5, step: 0.01 },        // Força: +12% de dano do herói por ponto
  vigor_passo: { value: 25, min: 0, max: 100, step: 5 },             // Vigor: +25 de vida por ponto
  agilidade_passo: { value: 0.06, min: 0, max: 0.3, step: 0.01 },    // Agilidade: +6% de ritmo de ataque e de passo por ponto
  engenho_passo: { value: 0.06, min: 0, max: 0.3, step: 0.01 },      // Engenho: +6% de dano de todas as torres por ponto
  estrelas_3: { value: 0.9, min: 0.5, max: 1, step: 0.05 },          // fração das vidas que precisa sobrar para 3 estrelas
  estrelas_2: { value: 0.5, min: 0.1, max: 0.9, step: 0.05 },        // e para 2 estrelas

  // ---- Itens: caem dos monstros, o herói recolhe andando e equipa entre as fases ----------------
  item_chance: { value: 1, min: 0, max: 4, step: 0.1 },              // multiplica a chance de cada inimigo deixar cair um item
  item_duracao: { value: 30, min: 5, max: 120, step: 5 },            // s que um item fica no chão antes de sumir
  coleta_raio: { value: 0.7, min: 0.2, max: 2, step: 0.05 },         // casas: o herói recolhe o que estiver a esta distância
  mochila_max: { value: 30, min: 6, max: 30, step: 6 },              // itens que cabem na mochila (a tela mostra até 30)
  item_escala_fase: { value: 0.2, min: 0, max: 1, step: 0.05 },      // +20% nos números do item a cada fase depois da primeira
  sorte_por_fase: { value: 0.25, min: 0, max: 1, step: 0.05 },       // quanto as raridades melhores ficam mais prováveis a cada fase
  defesa_meia: { value: 60, min: 10, max: 300, step: 5 },            // a defesa que corta pela metade o dano no herói

  // ---- Inimigos ---------------------------------------------------------------------------
  vida_inimigos: { value: 1, min: 0.3, max: 3, step: 0.05 },         // multiplica a vida de todos
  vida_por_onda: { value: 0.1, min: 0, max: 0.5, step: 0.01 },       // +10% de vida a cada onda dentro da fase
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

  // ---- Os inimigos: vida na onda 1 da primeira fase (o Ogro Rei: a vida dele, sempre), velocidade
  //      em casas/s, armadura (tirada de cada golpe físico), ouro por abate (a experiência sai dele),
  //      vidas que tira ao passar pelo portão e fere: o golpe no herói quando para para lutar.
  INIMIGOS: {
    goblin: { nome: 'Goblin', vida: 30, vel: 1.0, armadura: 0, ouro: 3, vidas: 1, fere: 5,
      texto: 'Pequeno e teimoso. Segue o labirinto.' },
    lobo: { nome: 'Lobo', vida: 22, vel: 1.9, armadura: 0, ouro: 2, vidas: 1, fere: 4,
      texto: 'Muito rápido. Caminho longo e gelo o seguram.' },
    orc: { nome: 'Orc', vida: 150, vel: 0.65, armadura: 2, ouro: 9, vidas: 2, bruto: true, golpe: 12, golpe_recarga: 1.0, fere: 12,
      texto: 'Bruto: derruba a parede que o faz dar a volta.' },
    esqueleto: { nome: 'Esqueleto', vida: 62, vel: 0.8, armadura: 3, ouro: 5, vidas: 1, fere: 7,
      texto: 'O escudo tira 3 de cada golpe. Use golpes pesados ou raio.' },
    morcego: { nome: 'Morcego', vida: 26, vel: 1.3, armadura: 0, ouro: 3, vidas: 1, voa: true, fere: 0,
      texto: 'Voa reto por cima do labirinto, do portal ao portão.' },
    xama: { nome: 'Xamã', vida: 60, vel: 0.8, armadura: 0, ouro: 8, vidas: 2, fere: 3, cura: 12, cura_recarga: 2.5, cura_alcance: 1.6,
      texto: 'Cura quem está perto dele. Derrube-o primeiro.' },
    ogro: { nome: 'Ogro Rei', vida: 4200, vel: 0.45, armadura: 4, ouro: 120, vidas: 10, bruto: true, chefe: true, fere: 45,
      golpe: 60, golpe_recarga: 1.2, chama: 3, texto: 'Chefe. Derruba paredes e chama goblins quando apanha.' },
  },

  // ---- As fases, em ordem: vencer uma abre a seguinte. mapa: 12 linhas de 11 casas, de cima para
  //      baixo. Linha 0: P marca cada portal. Linha 11: G marca o portão. Nas linhas 1 a 10, r é rocha
  //      e w é água (ninguém pisa nem constrói ali). bioma: o chão e a floresta em volta (arte.js).
  //      ouro: o do começo; vida: multiplica a vida dos inimigos da fase. Cada onda é uma lista de
  //      grupos que saem em sequência: n inimigos do tipo, um a cada `cada` s; `espera` s de folga
  //      antes do grupo; portal: o número do portal (0, 1); sem ele, os dois portais se revezam.
  FASES: [
    {
      nome: 'Clareira', bioma: 'clareira', ouro: 120, vida: 1.0,
      texto: 'Os goblins saem do bosque. Erga o primeiro labirinto.',
      mapa: [
        '.....P.....',
        '...........',
        '...........',
        '.r.......r.',
        '...........',
        '...........',
        '.....r.....',
        '...........',
        '..r.....r..',
        '...........',
        '...........',
        '.....G.....',
      ],
      ondas: [
        [{ tipo: 'goblin', n: 6, cada: 1.3 }],
        [{ tipo: 'goblin', n: 8, cada: 1.1 }],
        [{ tipo: 'goblin', n: 6, cada: 1.1 }, { tipo: 'lobo', n: 5, cada: 0.7, espera: 2 }],
        [{ tipo: 'lobo', n: 8, cada: 0.6 }, { tipo: 'goblin', n: 8, cada: 0.8, espera: 2 }],
        [{ tipo: 'goblin', n: 10, cada: 0.8 }, { tipo: 'lobo', n: 8, cada: 0.5, espera: 2 },
          { tipo: 'goblin', n: 6, cada: 0.7, espera: 1.5 }],
      ],
    },
    {
      nome: 'Vau do Rio', bioma: 'vau', ouro: 140, vida: 1.1,
      texto: 'O rio só se cruza nos dois vaus. Orcs e morcegos aparecem.',
      mapa: [
        '..P........',
        '...........',
        '...........',
        '......r....',
        '...........',
        'w.wwww.....',
        '......ww.ww',
        '...........',
        '..r........',
        '...........',
        '...........',
        '........G..',
      ],
      ondas: [
        [{ tipo: 'goblin', n: 8, cada: 1.0 }, { tipo: 'lobo', n: 4, cada: 0.7, espera: 2 }],
        [{ tipo: 'goblin', n: 6, cada: 1.0 }, { tipo: 'orc', n: 2, cada: 4, espera: 1.5 }],
        [{ tipo: 'lobo', n: 10, cada: 0.55 }, { tipo: 'goblin', n: 6, cada: 0.8, espera: 2 }],
        [{ tipo: 'morcego', n: 6, cada: 1.0 }, { tipo: 'goblin', n: 8, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'orc', n: 3, cada: 3 }, { tipo: 'lobo', n: 8, cada: 0.5, espera: 1.5 },
          { tipo: 'morcego', n: 4, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'goblin', n: 12, cada: 0.6 }, { tipo: 'orc', n: 3, cada: 2.5, espera: 1 },
          { tipo: 'morcego', n: 6, cada: 0.7, espera: 1.5 }],
      ],
    },
    {
      nome: 'Pedreira', bioma: 'pedreira', ouro: 160, vida: 1.25,
      texto: 'Rochas no caminho, esqueletos de escudo e xamãs que curam.',
      mapa: [
        '........P..',
        '...........',
        '.rr........',
        '......rrr..',
        '...........',
        '..rrr......',
        '...........',
        '.......rr..',
        '...........',
        '.r...r.....',
        '...........',
        '..G........',
      ],
      ondas: [
        [{ tipo: 'esqueleto', n: 5, cada: 1.5 }, { tipo: 'goblin', n: 6, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'goblin', n: 8, cada: 0.8 }, { tipo: 'xama', n: 1, cada: 1, espera: 0.5 },
          { tipo: 'goblin', n: 6, cada: 0.8, espera: 0.5 }],
        [{ tipo: 'esqueleto', n: 8, cada: 1.1 }, { tipo: 'lobo', n: 8, cada: 0.5, espera: 2 }],
        [{ tipo: 'orc', n: 3, cada: 3 }, { tipo: 'xama', n: 1, cada: 1, espera: 0.5 },
          { tipo: 'esqueleto', n: 6, cada: 1.0, espera: 1 }],
        [{ tipo: 'morcego', n: 8, cada: 0.7 }, { tipo: 'esqueleto', n: 8, cada: 0.9, espera: 1.5 }],
        [{ tipo: 'esqueleto', n: 8, cada: 0.9 }, { tipo: 'xama', n: 2, cada: 2.5, espera: 0.5 },
          { tipo: 'orc', n: 3, cada: 2.5, espera: 1.5 }, { tipo: 'lobo', n: 10, cada: 0.45, espera: 2 }],
      ],
    },
    {
      nome: 'Pântano', bioma: 'pantano', ouro: 180, vida: 1.4,
      texto: 'Dois portais: os inimigos chegam pelos dois lados.',
      mapa: [
        '..P.....P..',
        '...........',
        '....w.w....',
        '....www....',
        '...........',
        'ww.......ww',
        'w.........w',
        '...........',
        '...w...w...',
        '...........',
        '...........',
        '.....G.....',
      ],
      ondas: [
        [{ tipo: 'goblin', n: 12, cada: 0.7 }],
        [{ tipo: 'lobo', n: 10, cada: 0.5 }, { tipo: 'esqueleto', n: 4, cada: 1.2, espera: 1.5, portal: 0 }],
        [{ tipo: 'orc', n: 2, cada: 3, portal: 1 }, { tipo: 'xama', n: 2, cada: 2, espera: 0.5, portal: 0 },
          { tipo: 'goblin', n: 10, cada: 0.6, espera: 1 }],
        [{ tipo: 'morcego', n: 10, cada: 0.6 }, { tipo: 'esqueleto', n: 6, cada: 1.0, espera: 1.5, portal: 1 }],
        [{ tipo: 'esqueleto', n: 8, cada: 0.9 }, { tipo: 'orc', n: 3, cada: 2.5, espera: 1.5, portal: 0 },
          { tipo: 'lobo', n: 10, cada: 0.45, espera: 1.5 }],
        [{ tipo: 'xama', n: 2, cada: 2 }, { tipo: 'goblin', n: 14, cada: 0.5, espera: 0.5 },
          { tipo: 'morcego', n: 6, cada: 0.7, espera: 1.5 }],
        [{ tipo: 'orc', n: 4, cada: 2.2 }, { tipo: 'esqueleto', n: 10, cada: 0.8, espera: 1.5 },
          { tipo: 'xama', n: 2, cada: 2, espera: 0.5 }, { tipo: 'lobo', n: 12, cada: 0.4, espera: 2 }],
      ],
    },
    {
      nome: 'Passo Nevado', bioma: 'neve', ouro: 200, vida: 1.6,
      texto: 'Um desfiladeiro estreito e um castelo no canto.',
      mapa: [
        '.....P.....',
        '...........',
        '...........',
        'rrr.....rrr',
        'rr.......rr',
        '...........',
        '...........',
        '....rrrrr..',
        '...........',
        '...........',
        '...........',
        '.G.........',
      ],
      ondas: [
        [{ tipo: 'lobo', n: 12, cada: 0.45 }, { tipo: 'goblin', n: 8, cada: 0.7, espera: 1.5 }],
        [{ tipo: 'esqueleto', n: 10, cada: 0.9 }, { tipo: 'xama', n: 1, cada: 1, espera: 0.5 }],
        [{ tipo: 'orc', n: 4, cada: 2.5 }, { tipo: 'morcego', n: 8, cada: 0.6, espera: 1.5 }],
        [{ tipo: 'goblin', n: 14, cada: 0.5 }, { tipo: 'xama', n: 2, cada: 2, espera: 0.5 },
          { tipo: 'esqueleto', n: 8, cada: 0.8, espera: 1 }],
        [{ tipo: 'morcego', n: 12, cada: 0.5 }, { tipo: 'lobo', n: 12, cada: 0.4, espera: 1.5 }],
        [{ tipo: 'orc', n: 5, cada: 2.2 }, { tipo: 'xama', n: 2, cada: 2, espera: 0.5 },
          { tipo: 'esqueleto', n: 10, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'lobo', n: 14, cada: 0.4 }, { tipo: 'orc', n: 4, cada: 2, espera: 1.5 },
          { tipo: 'morcego', n: 10, cada: 0.5, espera: 1.5 }, { tipo: 'esqueleto', n: 10, cada: 0.7, espera: 1.5 }],
      ],
    },
    {
      nome: 'Covil do Ogro', bioma: 'covil', ouro: 230, vida: 1.8,
      texto: 'Dois portais, e o Ogro Rei na última onda.',
      mapa: [
        '.P.......P.',
        '...........',
        '...........',
        '...r...r...',
        '...........',
        '.r..r.r..r.',
        '...........',
        '....r.r....',
        '...........',
        '..r.....r..',
        '...........',
        '.....G.....',
      ],
      ondas: [
        [{ tipo: 'goblin', n: 16, cada: 0.5 }],
        [{ tipo: 'esqueleto', n: 10, cada: 0.8 }, { tipo: 'xama', n: 2, cada: 2, espera: 0.5 }],
        [{ tipo: 'orc', n: 4, cada: 2.2 }, { tipo: 'lobo', n: 12, cada: 0.4, espera: 1.5 }],
        [{ tipo: 'morcego', n: 12, cada: 0.5 }, { tipo: 'esqueleto', n: 10, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'orc', n: 6, cada: 2 }, { tipo: 'xama', n: 3, cada: 2, espera: 0.5 },
          { tipo: 'goblin', n: 12, cada: 0.5, espera: 1 }],
        [{ tipo: 'lobo', n: 16, cada: 0.35 }, { tipo: 'morcego', n: 10, cada: 0.5, espera: 1.5 },
          { tipo: 'esqueleto', n: 10, cada: 0.7, espera: 1.5 }],
        [{ tipo: 'esqueleto', n: 12, cada: 0.7 }, { tipo: 'orc', n: 6, cada: 1.8, espera: 1.5 },
          { tipo: 'xama', n: 3, cada: 1.8, espera: 0.5 }, { tipo: 'lobo', n: 12, cada: 0.4, espera: 1.5 }],
        [{ tipo: 'goblin', n: 12, cada: 0.5 }, { tipo: 'orc', n: 4, cada: 2, espera: 1 },
          { tipo: 'xama', n: 2, cada: 2, espera: 0.5 }, { tipo: 'ogro', n: 1, cada: 1, espera: 2, portal: 0 },
          { tipo: 'esqueleto', n: 10, cada: 0.8, espera: 3 }],
      ],
    },
  ],

  // ---- O herói: guarda o nível de uma fase para a outra. niveis: a experiência total que leva a
  //      cada nível (o 1 é o começo). arte: a figura de cada nível (1 a 5 em arte.js). Nível 2: o
  //      ofício (construção); nível 3: a classe de guerra; nível `mestria`: os dois ficam mais fortes
  //      (os campos `5`). Cada nível dá pontos (pontos_por_nivel) para os quatro atributos, até
  //      atributo_max em cada. A raça vem na criação. Os nomes são genéricos de fantasia; a
  //      progressão segue a estrutura de raça, classe e nível dos RPGs de mesa.
  HEROI: {
    niveis: [0, 80, 220, 420, 700, 1050, 1500, 2050, 2700, 3500],
    arte: [1, 2, 3, 3, 4, 4, 4, 5, 5, 5],
    mestria: 5,
    atributo_max: 8,
    racas: {
      humano: { nome: 'Humano', lema: 'Versátil: aprende com tudo.', xp: 1.2 },
      anao: { nome: 'Anão', lema: 'Duro como a pedra.', vida_heroi: 1.3 },
      elfo: { nome: 'Elfo', lema: 'Ágil e de olhar longe.', passo: 1.3, alcance: 1.15 },
      gnomo: { nome: 'Gnomo', lema: 'Engenhoso: gasta pouco.', custo: 0.9 },
      meioorc: { nome: 'Meio-orc', lema: 'Braço forte na briga.', dano: 1.25 },
    },
    atributos: {
      forca: { nome: 'Força', curto: 'dano do herói' },
      vigor: { nome: 'Vigor', curto: 'vida do herói' },
      agilidade: { nome: 'Agilidade', curto: 'ritmo e passo' },
      engenho: { nome: 'Engenho', curto: 'dano das torres' },
    },
    construcao: {
      pedreiro: { nome: 'Pedreiro', curto: 'Torres mais fortes; conserta as vizinhas.',
        vida: 1.25, reparo: 5, alcance: 1.6, vida5: 1.45, reparo5: 10 },
      engenheiro: { nome: 'Engenheiro', curto: 'Torres alcançam mais longe; obras rápidas.',
        alcance_torres: 1.1, alcance_torres5: 1.18, martelo: 1.5, martelo5: 2 },
      arquiteto: { nome: 'Arquiteto', curto: 'Torres e evoluções mais baratas.', custo: 0.85, custo5: 0.75 },
    },
    // basico: o golpe de martelo de antes da classe. segura: inimigos a mais que param nele.
    basico: { nome: 'Martelo', dano: 7, recarga: 0.9, alcance: 1.25, ar: false },
    guerra: {
      guerreiro: { nome: 'Guerreiro', curto: 'Espada forte; segura mais inimigos.', dano: 14, recarga: 0.85, alcance: 1.3,
        ar: false, segura: 1, golpes5: 2 },
      patrulheiro: { nome: 'Patrulheiro', curto: 'Arco de longe; acerta voadores.', dano: 9, recarga: 0.8, alcance: 3.0,
        ar: true, flechas5: 2 },
      mago: { nome: 'Mago', curto: 'Dardos mágicos que não erram.', dano: 4, recarga: 1.2, alcance: 2.6, ar: true,
        dardos: 3, dardos5: 5 },
      clerigo: { nome: 'Clérigo', curto: 'Maça e bênção: as torres perto dele saram.', dano: 6, recarga: 1.0, alcance: 1.3,
        ar: false, aura: 2.0, pressa: 0.2, cura: 4, pressa5: 0.35, cura5: 8 },
    },
  },

  // ---- Itens. drop: a chance de cada inimigo deixar cair um item (vezes item_chance); drop_min: a
  //      raridade mínima (o Ogro Rei: rara). raridades: a cor, a rampa da paleta que pinta o item no
  //      herói, o multiplicador dos números, o peso no sorteio e quantos atributos extras o item traz.
  //      stats: o valor-base de cada atributo (pct: em %). Cada modelo pesa os atributos com st.
  //      O nome da arma segue a classe do herói (armas); qualidade é o adjetivo de cada raridade.
  ITENS: {
    drop: { goblin: 0.05, lobo: 0.04, orc: 0.14, esqueleto: 0.09, morcego: 0.06, xama: 0.14, ogro: 1 },
    drop_min: { ogro: 2 },
    vitoria_min: 1, // o baú da vitória: incomum ou melhor
    raridades: [
      { nome: 'Comum', cor: '#c3cad8', rampa: 'pedra', mult: 1, peso: 62, extras: 0 },
      { nome: 'Incomum', cor: '#b4dc6a', rampa: 'gob', mult: 1.6, peso: 27, extras: 0 },
      { nome: 'Raro', cor: '#68ace6', rampa: 'gelo', mult: 2.4, peso: 9, extras: 1 },
      { nome: 'Épico', cor: '#cba2ee', rampa: 'roxo', mult: 3.4, peso: 2, extras: 2 },
    ],
    stats: {
      dano: { nome: 'dano do herói', base: 6, pct: true },
      ritmo: { nome: 'ritmo do herói', base: 5, pct: true },
      vida: { nome: 'vida do herói', base: 12 },
      defesa: { nome: 'defesa', base: 4 },
      passo: { nome: 'passo do herói', base: 5, pct: true },
      torres: { nome: 'dano das torres', base: 4, pct: true },
      xp: { nome: 'experiência', base: 6, pct: true },
    },
    slots: {
      arma: { nome: 'Arma', bases: {
        leve: { adj: ['Leve', 'Leve'], st: { ritmo: 1.2, dano: 0.5 } },
        firme: { adj: ['', ''], st: { dano: 1.1 } },
        pesada: { adj: ['Pesado', 'Pesada'], st: { dano: 1.7, ritmo: -0.4 } } } },
      elmo: { nome: 'Cabeça', bases: {
        capuz: { nome: 'Capuz', g: 'm', st: { vida: 0.7, passo: 0.5 } },
        elmo: { nome: 'Elmo', g: 'm', st: { defesa: 1 } },
        chifres: { nome: 'Elmo de Chifres', g: 'm', st: { vida: 0.6, defesa: 0.8 } } } },
      armadura: { nome: 'Corpo', bases: {
        gibao: { nome: 'Gibão', g: 'm', st: { vida: 1.2 } },
        malha: { nome: 'Cota de Malha', g: 'f', st: { defesa: 1.2 } },
        peitoral: { nome: 'Peitoral', g: 'm', st: { vida: 0.8, defesa: 0.9, passo: -0.3 } } } },
      botas: { nome: 'Pés', bases: {
        botas: { nome: 'Botas', g: 'fp', st: { passo: 1 } },
        ferro: { nome: 'Botas de Ferro', g: 'fp', st: { passo: 0.5, defesa: 0.6 } },
        grevas: { nome: 'Grevas', g: 'fp', st: { defesa: 1, vida: 0.3 } } } },
      amuleto: { nome: 'Pescoço', bases: {
        amuleto: { nome: 'Amuleto', g: 'm', st: { torres: 1 } },
        talisma: { nome: 'Talismã', g: 'm', st: { dano: 0.6, torres: 0.6 } },
        pingente: { nome: 'Pingente', g: 'm', st: { xp: 1 } } } },
    },
    qualidade: [
      { m: 'Simples', f: 'Simples', fp: 'Simples' },
      { m: 'Reforçado', f: 'Reforçada', fp: 'Reforçadas' },
      { m: 'Rúnico', f: 'Rúnica', fp: 'Rúnicas' },
      { m: 'Ancestral', f: 'Ancestral', fp: 'Ancestrais' },
    ],
    armas: { '': ['Martelo', 'm'], guerreiro: ['Espada', 'f'], patrulheiro: ['Arco', 'm'], mago: ['Cajado', 'm'], clerigo: ['Maça', 'f'] },
  },

  // ---- Modo sem fim, depois de vencer uma fase: a onda n gasta ameaca_base + n × ameaca_por_onda
  //      pontos em grupos sorteados com rng(); o Ogro Rei volta a cada `chefe_a_cada` ondas.
  SEM_FIM: {
    ameaca_base: 12, ameaca_por_onda: 4, chefe_a_cada: 5,
    custo: { goblin: 1, lobo: 1, morcego: 1.5, esqueleto: 2, xama: 4, orc: 5 },
    cada: { goblin: 0.7, lobo: 0.4, morcego: 0.7, esqueleto: 0.9, xama: 2, orc: 2.2 },
  },
};
