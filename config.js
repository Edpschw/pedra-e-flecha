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
  bonus_chamar_cedo: { value: 0.5, min: 0, max: 5, step: 0.25 },       // ouro por segundo de pausa que sobra ao chamar a onda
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
  heroi_contato: { value: 0.75, min: 0.2, max: 1.5, step: 0.05 },    // casas: a distância em que um inimigo para e briga
  dano_heroi: { value: 1, min: 0.3, max: 3, step: 0.05 },            // multiplica o dano do herói
  raio_perseguicao: { value: 2.5, min: 1, max: 5, step: 0.25 },       // casas até o herói para iniciar a caçada
  folego_inimigo: { value: 6, min: 2, max: 12, step: 0.5 },           // segundos antes de voltar ao ataque ao portão
  passo_perseguicao: { value: 1.25, min: 1, max: 2, step: 0.05 },      // multiplicador de velocidade durante a aproximação
  golpe_no_heroi: { value: 1.3, min: 0.2, max: 4, step: 0.05 },        // multiplica o dano que os inimigos fazem nele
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
  vida_inimigos: { value: 1.15, min: 0.3, max: 3, step: 0.05 },         // multiplica a vida de todos
  vida_por_onda: { value: 0.1, min: 0, max: 0.5, step: 0.01 },       // +10% de vida a cada onda dentro da fase
  vida_sem_fim: { value: 0.09, min: 0, max: 0.3, step: 0.01 },       // crescimento composto por onda no modo sem fim
  velocidade_inimigos: { value: 1, min: 0.5, max: 2, step: 0.05 },   // multiplica a velocidade de todos
  ritmo_entrada: { value: 1, min: 0.3, max: 3, step: 0.05 },         // multiplica o intervalo entre dois inimigos de um grupo
  golpe_brutos: { value: 1.2, min: 0.2, max: 4, step: 0.05 },          // multiplica o dano dos brutos nas torres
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

  // ---- Inimigos. A vida dos chefes já considera a fase. Velocidade e raios em casas,
  //      espera e preparo em segundos. O especial fixa os alvos antes do impacto.
  INIMIGOS: {
    goblin: { nome: 'Goblin', vida: 30, vel: 1, armadura: 0, ouro: 3, vidas: 1, fere: 5,
      texto: 'Alongue a trilha para os arqueiros acertarem o bando.' },
    lobo: { nome: 'Lobo', vida: 22, vel: 1.9, armadura: 0, ouro: 2, vidas: 1, fere: 4,
      texto: 'Muito rápido. Cubra as curvas com gelo.' },
    orc: { nome: 'Orc', vida: 150, vel: 0.65, armadura: 2, ouro: 9, vidas: 2, bruto: true, golpe: 12, golpe_recarga: 1, fere: 12,
      texto: 'Abre atalhos a golpes. Use Guardas nas paredes.' },
    esqueleto: { nome: 'Esqueleto', mortoVivo: true, vida: 62, vel: 0.8, armadura: 3, ouro: 5, vidas: 1, fere: 7,
      texto: 'O escudo corta 3 de dano físico. Use Raio ou Balestra.' },
    morcego: { nome: 'Morcego', vida: 26, vel: 1.3, armadura: 0, ouro: 3, vidas: 1, voa: true, fere: 4,
      texto: 'Mergulha no herói. Atraia-o para perto dos arqueiros.' },
    xama: { nome: 'Xamã', vida: 60, vel: 0.8, armadura: 0, ouro: 8, vidas: 2, fere: 3,
      especial: { nome: 'Cura tribal', espera: 2, preparo: 0.65, raio: 1.6, cura: 12, cor: '#b4dc6a' },
      texto: 'Cura os aliados próximos. Isole-o com o herói.' },
    javali: { nome: 'Javali ruivo', vida: 52, vel: 1.05, armadura: 1, ouro: 4, vidas: 1, fere: 8,
      especial: { nome: 'Disparada', espera: 3, preparo: 0.8, raio: 0.5, pressa: 2.3, duracao: 1.7, cor: '#ffd279' },
      texto: 'Arranca em disparada. Bloqueie-o com o herói ou use gelo.' },
    lodo: { nome: 'Lodo de rio', vida: 86, vel: 0.76, armadura: 0, ouro: 6, vidas: 1, fere: 6,
      especial: { nome: 'Recompor', espera: 3, preparo: 0.85, raio: 0.6, regenera: 0.25, cor: '#bef560' },
      texto: 'Recupera 25% da vida. Concentre os ataques.' },
    sentinela: { nome: 'Sentinela', vida: 102, vel: 0.72, armadura: 6, ouro: 8, vidas: 2, fere: 11, baixaEscudo: true,
      texto: 'Baixa o escudo no corpo a corpo. Intercepte com o herói.' },
    bruxa: { nome: 'Bruxa do brejo', vida: 70, vel: 0.83, armadura: 0, ouro: 8, vidas: 2, fere: 4,
      especial: { nome: 'Mau-olhado', espera: 3.1, preparo: 1.15, raio: 0.85, alcance: 3.3, dano: 24, cor: '#ff82cf' },
      texto: 'Marca o chão sob o herói. Saia do círculo rosa.' },
    espectro: { nome: 'Espectro', mortoVivo: true, vida: 48, vel: 1.14, armadura: 4, ouro: 6, vidas: 2, fere: 8, voa: true,
      texto: 'Voa com armadura. Raio e Gelo atravessam o véu.' },
    cultista: { nome: 'Cultista', vida: 85, vel: 0.82, armadura: 1, ouro: 9, vidas: 2, fere: 8,
      especial: { nome: 'Fervor', espera: 3.4, preparo: 1.1, raio: 2, pressa: 1.6, duracao: 2.5, cor: '#ffad54' },
      texto: 'Acelera aliados no círculo. Separe o grupo com gelo.' },

    cervo: { nome: 'Galhardo', vida: 335, vel: 0.72, armadura: 1, ouro: 24, vidas: 3, fere: 12, chefe: true,
      especial: { nome: 'Galope real', espera: 4, preparo: 1.3, raio: 1.05, dano: 20, pressa: 2.4, duracao: 1.7, cor: '#ffae43' },
      texto: 'Saia do círculo da pisada. Use gelo durante o galope.' },
    hidra: { nome: 'Hidra do Vau', vida: 936, vel: 0.6, armadura: 1, ouro: 38, vidas: 4, fere: 16, chefe: true,
      especial: { nome: 'Triplo veneno', veneno: true, espera: 4.2, preparo: 1.4, raio: 0.74, alcance: 3, alvos: 3, dano: 30, torre: 14, cor: '#b6f558' },
      texto: 'Cospe em até três alvos. Saia das marcas verdes.' },
    colosso: { nome: 'Colosso de Cobre', vida: 1680, vel: 0.5, armadura: 6, ouro: 55, vidas: 5, fere: 24, chefe: true,
      bruto: true, golpe: 30, golpe_recarga: 1.5, abreNucleo: true,
      especial: { nome: 'Abalo sísmico', espera: 4.7, preparo: 1.7, raio: 1.65, dano: 40, torre: 30, cor: '#ffa65c' },
      texto: 'Esmaga torres. Perde a armadura ao preparar o abalo.' },
    matriarca: { nome: 'Mãe das Teias', vida: 2928, vel: 0.65, armadura: 3, ouro: 70, vidas: 6, fere: 22, chefe: true,
      especial: { nome: 'Casulo', espera: 3.6, preparo: 1.25, raio: 1.45, alcance: 3, alvos: 1, atraso: 1.8, dano: 28, cor: '#ebb2ff' },
      texto: 'A teia atrasa disparos. Espalhe as torres e saia da marca.' },
    draco: { nome: 'Draco Boreal', vida: 2682, vel: 0.45, armadura: 2, ouro: 90, vidas: 7, fere: 24, voa: true, chefe: true,
      especial: { nome: 'Bafo polar', espera: 4.1, preparo: 1.5, raio: 1, faixa: 3, dano: 42, torre: 20, cor: '#89edff' },
      texto: 'Mira o sopro em quem persegue. Saia da faixa de gelo e use Raio.' },
    ogro: { nome: 'Ogro Rei', vida: 6300, vel: 0.45, armadura: 4, ouro: 120, vidas: 10, bruto: true, chefe: true, fere: 45,
      golpe: 60, golpe_recarga: 1.2, chama: 3,
      especial: { nome: 'Rugido de guerra', espera: 5, preparo: 1.5, raio: 1.85, dano: 52, torre: 28, cor: '#ff745b' },
      texto: 'A cada 25% de vida perdida, atordoe-o no rugido para impedir reforços.' },
  },

  // ---- As fases, em ordem: vencer uma abre a seguinte. mapa: 12 linhas de 11 casas, de cima para
  //      baixo. Linha 0: P marca cada portal. Linha 11: G marca o portão. Nas linhas 1 a 10, r é rocha
  //      e w é água (ninguém pisa nem constrói ali). bioma: o chão e a floresta em volta (arte.js).
  //      ouro: o do começo; vida: multiplica a vida dos inimigos da fase. Cada onda é uma lista de
  //      grupos que saem em sequência: n inimigos do tipo, um a cada `cada` s; `espera` s de folga
  //      antes do grupo; portal: o número do portal (0, 1); sem ele, os dois portais se revezam.
  FASES: [
    {
      nome: 'Clareira', bioma: 'clareira', chefe: 'cervo', ouro: 120, vida: 1.0,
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
        [{ tipo: 'lobo', n: 8, cada: 0.6 }, { tipo: 'javali', n: 4, cada: 1.2, espera: 2 }],
        [{ tipo: 'goblin', n: 10, cada: 0.8 }, { tipo: 'lobo', n: 8, cada: 0.5, espera: 2 },
          { tipo: 'cervo', n: 1, cada: 1, espera: 1.5 }],
      ],
    },
    {
      nome: 'Vau do Rio', bioma: 'vau', chefe: 'hidra', ouro: 140, vida: 1.1,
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
        [{ tipo: 'lobo', n: 10, cada: 0.55 }, { tipo: 'lodo', n: 3, cada: 1.3, espera: 2 }],
        [{ tipo: 'morcego', n: 6, cada: 1.0 }, { tipo: 'goblin', n: 8, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'orc', n: 3, cada: 3 }, { tipo: 'lobo', n: 8, cada: 0.5, espera: 1.5 },
          { tipo: 'morcego', n: 4, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'lodo', n: 4, cada: 1.1 }, { tipo: 'hidra', n: 1, cada: 1, espera: 1 },
          { tipo: 'morcego', n: 5, cada: 0.7, espera: 1.5 }],
      ],
    },
    {
      nome: 'Pedreira', bioma: 'pedreira', chefe: 'colosso', ouro: 160, vida: 1.5,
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
        [{ tipo: 'sentinela', n: 4, cada: 1.4 }, { tipo: 'lobo', n: 8, cada: 0.5, espera: 2 }],
        [{ tipo: 'orc', n: 3, cada: 3 }, { tipo: 'xama', n: 1, cada: 1, espera: 0.5 },
          { tipo: 'esqueleto', n: 6, cada: 1.0, espera: 1 }],
        [{ tipo: 'morcego', n: 8, cada: 0.7 }, { tipo: 'esqueleto', n: 8, cada: 0.9, espera: 1.5 }],
        [{ tipo: 'esqueleto', n: 8, cada: 0.9 }, { tipo: 'xama', n: 2, cada: 2.5, espera: 0.5 },
          { tipo: 'colosso', n: 1, cada: 1, espera: 1.5 }, { tipo: 'javali', n: 5, cada: 0.9, espera: 2 }],
      ],
    },
    {
      nome: 'Pântano', bioma: 'pantano', chefe: 'matriarca', ouro: 180, vida: 1.68,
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
        [{ tipo: 'goblin', n: 8, cada: 0.7 }, { tipo: 'bruxa', n: 2, cada: 1.2 }],
        [{ tipo: 'lobo', n: 10, cada: 0.5 }, { tipo: 'esqueleto', n: 4, cada: 1.2, espera: 1.5, portal: 0 }],
        [{ tipo: 'orc', n: 2, cada: 3, portal: 1 }, { tipo: 'xama', n: 2, cada: 2, espera: 0.5, portal: 0 },
          { tipo: 'goblin', n: 10, cada: 0.6, espera: 1 }],
        [{ tipo: 'morcego', n: 10, cada: 0.6 }, { tipo: 'esqueleto', n: 6, cada: 1.0, espera: 1.5, portal: 1 }],
        [{ tipo: 'esqueleto', n: 8, cada: 0.9 }, { tipo: 'orc', n: 3, cada: 2.5, espera: 1.5, portal: 0 },
          { tipo: 'lobo', n: 10, cada: 0.45, espera: 1.5 }],
        [{ tipo: 'xama', n: 2, cada: 2 }, { tipo: 'lodo', n: 5, cada: 1, espera: 0.5 },
          { tipo: 'morcego', n: 6, cada: 0.7, espera: 1.5 }],
        [{ tipo: 'orc', n: 3, cada: 2.2 }, { tipo: 'bruxa', n: 3, cada: 1.4, espera: 1.5 },
          { tipo: 'matriarca', n: 1, cada: 1, espera: 1 }, { tipo: 'lobo', n: 10, cada: 0.4, espera: 2 }],
      ],
    },
    {
      nome: 'Passo Nevado', bioma: 'neve', chefe: 'draco', ouro: 200, vida: 1.92,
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
        [{ tipo: 'lobo', n: 12, cada: 0.45 }, { tipo: 'espectro', n: 4, cada: 1.1, espera: 1.5 }],
        [{ tipo: 'esqueleto', n: 10, cada: 0.9 }, { tipo: 'xama', n: 1, cada: 1, espera: 0.5 }],
        [{ tipo: 'orc', n: 4, cada: 2.5 }, { tipo: 'morcego', n: 8, cada: 0.6, espera: 1.5 }],
        [{ tipo: 'goblin', n: 14, cada: 0.5 }, { tipo: 'xama', n: 2, cada: 2, espera: 0.5 },
          { tipo: 'esqueleto', n: 8, cada: 0.8, espera: 1 }],
        [{ tipo: 'morcego', n: 12, cada: 0.5 }, { tipo: 'lobo', n: 12, cada: 0.4, espera: 1.5 }],
        [{ tipo: 'orc', n: 5, cada: 2.2 }, { tipo: 'xama', n: 2, cada: 2, espera: 0.5 },
          { tipo: 'esqueleto', n: 10, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'lobo', n: 14, cada: 0.4 }, { tipo: 'orc', n: 4, cada: 2, espera: 1.5 },
          { tipo: 'draco', n: 1, cada: 1, espera: 1.5 }, { tipo: 'espectro', n: 5, cada: 0.9, espera: 1.5 }],
      ],
    },
    {
      nome: 'Covil do Ogro', bioma: 'covil', chefe: 'ogro', ouro: 230, vida: 2.16,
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
        [{ tipo: 'goblin', n: 6, cada: 0.5 }, { tipo: 'cultista', n: 2, cada: 1.2 }, { tipo: 'goblin', n: 6, cada: 0.5 }],
        [{ tipo: 'esqueleto', n: 10, cada: 0.8 }, { tipo: 'xama', n: 2, cada: 2, espera: 0.5 }],
        [{ tipo: 'orc', n: 4, cada: 2.2 }, { tipo: 'lobo', n: 12, cada: 0.4, espera: 1.5 }],
        [{ tipo: 'morcego', n: 12, cada: 0.5 }, { tipo: 'esqueleto', n: 10, cada: 0.8, espera: 1.5 }],
        [{ tipo: 'orc', n: 6, cada: 2 }, { tipo: 'xama', n: 3, cada: 2, espera: 0.5 },
          { tipo: 'goblin', n: 12, cada: 0.5, espera: 1 }],
        [{ tipo: 'lobo', n: 16, cada: 0.35 }, { tipo: 'morcego', n: 10, cada: 0.5, espera: 1.5 },
          { tipo: 'esqueleto', n: 10, cada: 0.7, espera: 1.5 }],
        [{ tipo: 'sentinela', n: 7, cada: 0.9 }, { tipo: 'orc', n: 6, cada: 1.8, espera: 1.5 },
          { tipo: 'xama', n: 3, cada: 1.8, espera: 0.5 }, { tipo: 'lobo', n: 12, cada: 0.4, espera: 1.5 }],
        [{ tipo: 'goblin', n: 12, cada: 0.5 }, { tipo: 'orc', n: 4, cada: 2, espera: 1 },
          { tipo: 'cultista', n: 2, cada: 2, espera: 0.5 }, { tipo: 'ogro', n: 1, cada: 1, espera: 2, portal: 0 },
          { tipo: 'goblin', n: 12, cada: 0.6, espera: 3 }],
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
    // Adaptação dos traços do Livro do Jogador para a defesa em tempo real.
    racas: {
      elfo: { nome: 'Elfo', lema: 'Sentidos aguçados e pés ligeiros.', passo: 1.15, alcance: 1.15 },
      anao: { nome: 'Anão', lema: 'Tenacidade e resistência a veneno.', vida_heroi: 1.25, veneno: 0.5 },
      halfling: { nome: 'Halfling', lema: 'Sorte e agilidade para escapar do perigo.', ritmo: 1.12, sorte: true },
      humano: { nome: 'Humano', lema: 'Aprende um pouco de cada ofício.', atributos: 1 },
      orc: { nome: 'Orc', lema: 'Força e resistência implacável.', dano: 1.2, implacavel: true },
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
      barbaro: { nome: 'Bárbaro', curto: 'Machado pesado e fúria em combate.', dano: 18, recarga: 1.05, alcance: 1.35, ar: false,
        furia: 1.4, furia5: 1.65, mestria: 'A Fúria aumenta o dano em 65% em vez de 40%.' },
      bruxo: { nome: 'Bruxo', curto: 'Rajada mística que atravessa armadura.', dano: 11, recarga: 1, alcance: 3.1, ar: true,
        dardos: 1, dardos5: 2, mestria: 'Dispara dois raios de Rajada mística por ataque.' },
      clerigo: { nome: 'Clérigo', curto: 'Abençoa e repara torres em até 2 casas.', dano: 8, recarga: 1, alcance: 1.3, ar: false,
        aura: 2, pressa: 0.2, cura: 4, pressa5: 0.35, cura5: 8, mestria: 'Aura de +35% de ritmo e 8 de vida por segundo.' },
      druida: { nome: 'Druida', curto: 'Lança espinhos e prende invasores.', dano: 12, recarga: 0.95, alcance: 2.8, ar: true,
        dardos: 1, raio: 1.5, raio5: 2.3, mestria: 'As raízes cobrem um raio de 2,3 casas.' },
      feiticeiro: { nome: 'Feiticeiro', curto: 'Dispara centelhas em rápida sucessão.', dano: 9, recarga: 0.65, alcance: 2.65, ar: true,
        dardos: 1, dano5: 13, mestria: 'A centelha passa de 9 para 13 de dano base.' },
      guerreiro: { nome: 'Guerreiro', curto: 'Espada e guarda contra um inimigo extra.', dano: 14, recarga: 0.85, alcance: 1.3,
        ar: false, segura: 1, golpes5: 2, mestria: 'Dois golpes de espada a cada ataque.' },
      ladino: { nome: 'Ladino', curto: 'Adaga veloz e ataques perfurantes.', dano: 9, recarga: 0.65, alcance: 1.25, ar: false,
        furtivo: 2, furtivo5: 3, mestria: 'O dano extra do Ataque furtivo sobe de 2× para 3×.' },
      mago: { nome: 'Mago', curto: 'Dardos mágicos que ignoram armadura.', dano: 4, recarga: 1.2, alcance: 2.6, ar: true,
        dardos: 3, dardos5: 5, mestria: 'Cinco dardos mágicos em vez de três.' },
      monge: { nome: 'Monge', curto: 'Golpes curtos em ritmo acelerado.', dano: 7, recarga: 0.5, alcance: 1.25, ar: false,
        atordoa: 0.45, atordoa5: 1.2, mestria: 'A Rajada atordoa por 1,2 s em vez de 0,45 s.' },
      paladino: { nome: 'Paladino', curto: 'Malho sagrado contra os mortos-vivos.', dano: 16, recarga: 1, alcance: 1.4, ar: false,
        protecao: 8, protecao5: 20, mestria: 'A técnica concede 20 de escudo em vez de 8.' },
      patrulheiro: { nome: 'Patrulheiro', curto: 'Arco preciso de longo alcance.', dano: 10, recarga: 0.8, alcance: 3.1, ar: true,
        flechas5: 2, mestria: 'Dispara em até dois inimigos por ataque.' },
    },
  },

  // ---- Itens. drop: a chance de cada inimigo deixar cair um item (vezes item_chance); drop_min: a
  //      raridade mínima (o Ogro Rei: rara). raridades: a cor, a rampa da paleta que pinta o item no
  //      herói, o multiplicador dos números, o peso no sorteio e quantos atributos extras o item traz.
  //      stats: o valor-base de cada atributo (pct: em %). Cada modelo pesa os atributos com st.
  //      O nome da arma segue a classe do herói (armas); qualidade é o adjetivo de cada raridade.
  ITENS: {
    drop: {
      goblin: 0.05, lobo: 0.04, orc: 0.14, esqueleto: 0.09, morcego: 0.06, xama: 0.14,
      javali: 0.08, lodo: 0.07, sentinela: 0.14, bruxa: 0.13, espectro: 0.10, cultista: 0.15,
      cervo: 1, hidra: 1, colosso: 1, matriarca: 1, draco: 1, ogro: 1,
    },
    drop_min: { cervo: 1, hidra: 1, colosso: 2, matriarca: 2, draco: 2, ogro: 2 },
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
      mana: { nome: 'mana máxima', base: 6 },
      magia: { nome: 'potência mágica', base: 5, pct: true },
    },
    // As duas faixas se somam. A quinta peça é opcional, deixando lugar para uma relíquia.
    conjuntos: {
      bosque: { nome: 'Bosque', rampa: 'folha', bonus: { 2: { passo: 10 }, 4: { ritmo: 20 } } },
      brasa: { nome: 'Brasa', rampa: 'escama', bonus: { 2: { dano: 12 }, 4: { dano: 24 } } },
      mare: { nome: 'Maré', rampa: 'mare', bonus: { 2: { mana: 16 }, 4: { magia: 25 } } },
      forja: { nome: 'Forja', rampa: 'ouro', bonus: { 2: { defesa: 10 }, 4: { torres: 20 } } },
      lua: { nome: 'Lua', rampa: 'roxo', bonus: { 2: { xp: 15 }, 4: { vida: 50 } } },
    },
    // Modelos com chefe são relíquias. Cada guardião deixa a sua e o Ogro Rei pode deixar qualquer uma.
    slots: {
      arma: { nome: 'Arma', bases: {
        leve: { adj: ['Leve', 'Leve'], st: { ritmo: 1.2, dano: 0.5 } },
        firme: { adj: ['', ''], st: { dano: 1.1 } },
        pesada: { adj: ['Pesado', 'Pesada'], st: { dano: 1.7, ritmo: -0.4 } },
        espinho: { nome: 'de Espinho', conjunto: 'bosque', st: { ritmo: 1, passo: 0.6 } },
        faisca: { nome: 'de Faísca', conjunto: 'brasa', st: { dano: 1.3, vida: 0.4 } },
        ressaca: { nome: 'de Ressaca', conjunto: 'mare', st: { magia: 1.2, dano: 0.5 } },
        bigorna: { nome: 'da Bigorna', conjunto: 'forja', st: { torres: 1, dano: 0.6 } },
        eclipse: { nome: 'do Eclipse', conjunto: 'lua', st: { ritmo: 0.7, xp: 0.8 } },
        presaDraco: { nome: 'do Draco Boreal', chefe: 'draco', rampa: 'gelo', st: { dano: 1.3, ritmo: 0.6, magia: 0.7 } },
      } },
      elmo: { nome: 'Cabeça', bases: {
        capuz: { nome: 'Capuz', g: 'm', st: { vida: 0.7, passo: 0.5 } },
        elmo: { nome: 'Elmo', g: 'm', st: { defesa: 1 } },
        chifres: { nome: 'Elmo de Chifres', g: 'm', st: { vida: 0.6, defesa: 0.8 } },
        capuzBosque: { nome: 'Capuz de Hera', conjunto: 'bosque', st: { passo: 0.7, ritmo: 0.5 } },
        crista: { nome: 'Crista de Fogo', conjunto: 'brasa', st: { defesa: 0.8, dano: 0.5 } },
        diadema: { nome: 'Tiara de Coral', conjunto: 'mare', st: { mana: 1.2, vida: 0.4 } },
        viseira: { nome: 'Visor de Latão', conjunto: 'forja', st: { defesa: 1.1, torres: 0.4 } },
        capuzLua: { nome: 'Capuz de Névoa', conjunto: 'lua', st: { xp: 0.8, magia: 0.5 } },
        galhada: { nome: 'Coroa de Galhos', chefe: 'cervo', rampa: 'folha', st: { vida: 1, passo: 0.7, xp: 0.8 } },
      } },
      armadura: { nome: 'Corpo', bases: {
        gibao: { nome: 'Gibão', g: 'm', st: { vida: 1.2 } },
        malha: { nome: 'Cota de Malha', g: 'f', st: { defesa: 1.2 } },
        peitoral: { nome: 'Peitoral', g: 'm', st: { vida: 0.8, defesa: 0.9, passo: -0.3 } },
        casca: { nome: 'Cota de Casca', conjunto: 'bosque', st: { vida: 1, ritmo: 0.4 } },
        carvao: { nome: 'Malha de Carvão', conjunto: 'brasa', st: { vida: 0.9, dano: 0.6 } },
        escamas: { nome: 'Manto de Escamas', conjunto: 'mare', st: { defesa: 0.7, mana: 0.8 } },
        couraca: { nome: 'Malha de Bronze', conjunto: 'forja', st: { defesa: 0.9, torres: 0.6 } },
        veu: { nome: 'Véu do Ocaso', conjunto: 'lua', st: { vida: 1.1, xp: 0.4 } },
        basalto: { nome: 'Peito de Basalto', chefe: 'colosso', rampa: 'liga', st: { defesa: 1.2, vida: 1, torres: 0.7 } },
      } },
      botas: { nome: 'Pés', bases: {
        botas: { nome: 'Botas', g: 'fp', st: { passo: 1 } },
        ferro: { nome: 'Botas de Ferro', g: 'fp', st: { passo: 0.5, defesa: 0.6 } },
        grevas: { nome: 'Grevas', g: 'fp', st: { defesa: 1, vida: 0.3 } },
        plumas: { nome: 'Pés de Pluma', conjunto: 'bosque', st: { passo: 1.1, ritmo: 0.3 } },
        grevasBrasa: { nome: 'Grevas de Cinza', conjunto: 'brasa', st: { passo: 0.5, dano: 0.7 } },
        espuma: { nome: 'Botas de Espuma', conjunto: 'mare', st: { passo: 0.8, magia: 0.5 } },
        grevasForja: { nome: 'Grevas de Aço', conjunto: 'forja', st: { defesa: 1, torres: 0.4 } },
        sombra: { nome: 'Botas de Sombra', conjunto: 'lua', st: { passo: 0.6, xp: 0.8 } },
        seda: { nome: 'Passos de Seda', chefe: 'matriarca', rampa: 'roxo', st: { passo: 1.2, ritmo: 0.8, defesa: 0.6 } },
      } },
      amuleto: { nome: 'Pescoço', bases: {
        amuleto: { nome: 'Amuleto', g: 'm', st: { torres: 1 } },
        talisma: { nome: 'Talismã', g: 'm', st: { dano: 0.6, torres: 0.6 } },
        pingente: { nome: 'Pingente', g: 'm', st: { xp: 1 } },
        semente: { nome: 'Semente Viva', conjunto: 'bosque', st: { ritmo: 0.8, vida: 0.6 } },
        rubi: { nome: 'Rubi em Chamas', conjunto: 'brasa', st: { dano: 0.9, magia: 0.5 } },
        perola: { nome: 'Pérola do Abismo', conjunto: 'mare', st: { magia: 0.8, mana: 0.8 } },
        engrenagem: { nome: 'Roda de Cobre', conjunto: 'forja', st: { torres: 1.1, defesa: 0.4 } },
        crescente: { nome: 'Lua Crescente', conjunto: 'lua', st: { xp: 1, mana: 0.5 } },
        olhoHidra: { nome: 'Olho da Hidra', chefe: 'hidra', rampa: 'mare', st: { mana: 1.2, magia: 1, ritmo: 0.4 } },
      } },
    },
    qualidade: [
      { m: 'Simples', f: 'Simples', fp: 'Simples' },
      { m: 'Reforçado', f: 'Reforçada', fp: 'Reforçadas' },
      { m: 'Rúnico', f: 'Rúnica', fp: 'Rúnicas' },
      { m: 'Ancestral', f: 'Ancestral', fp: 'Ancestrais' },
    ],
    armas: {
      '': ['Martelo', 'm'], barbaro: ['Machado', 'm'], bruxo: ['Bastão', 'm'], clerigo: ['Maça', 'f'],
      druida: ['Foice', 'f'], feiticeiro: ['Varinha', 'f'], guerreiro: ['Espada', 'f'], ladino: ['Adaga', 'f'],
      mago: ['Cajado', 'm'], monge: ['Bordão', 'm'], paladino: ['Malho', 'm'], patrulheiro: ['Arco', 'm'],
    },
  },

  // ---- Modo sem fim, depois de vencer uma fase: a onda n gasta ameaca_base + n × ameaca_por_onda
  //      pontos em grupos sorteados com rng(). Os chefes se revezam a cada `chefe_a_cada` ondas.
  SEM_FIM: {
    ameaca_base: 12, ameaca_por_onda: 4, chefe_a_cada: 5,
    custo: { goblin: 1, lobo: 1, morcego: 1.5, esqueleto: 2, xama: 4, orc: 5,
      javali: 2, lodo: 3, sentinela: 4, bruxa: 3, espectro: 3, cultista: 4 },
    cada: { goblin: 0.7, lobo: 0.4, morcego: 0.7, esqueleto: 0.9, xama: 2, orc: 2.2,
      javali: 0.8, lodo: 1.2, sentinela: 1.5, bruxa: 1.5, espectro: 1, cultista: 1.8 },
  },
};
