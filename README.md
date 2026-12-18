# Pedra e Flecha

Tower defense com herói de RPG, em pé para o celular. Os monstros descem dos portais até o portão do castelo. Você ergue as torres que formam o labirinto e leva o herói pela trilha, onde ele luta sozinho. São 6 fases, cada uma com seu mapa e suas ondas, e o Ogro Rei espera na última. Depois de vencer uma fase, você pode continuar no modo sem fim.

O herói evolui de uma fase para a outra. Abates, ondas e vitórias dão experiência. Se perder ou sair antes da vitória, você guarda metade da experiência da fase. Cada nível dá pontos de Força, Vigor, Agilidade e Engenho. No nível 2 o herói escolhe o ofício de construção (Pedreiro, Engenheiro ou Arquiteto), no 3 a classe de guerra (Guerreiro, Patrulheiro, Mago ou Clérigo) e no 5 ganha a mestria das duas. A figura dele muda conforme sobe, e ele fica guardado no navegador.

Os monstros também deixam itens no chão, e o herói recolhe andando por cima. Há itens para 5 encaixes (arma, cabeça, corpo, pés e pescoço), em 4 raridades (Comum, Incomum, Raro e Épico). Eles melhoram o dano, o ritmo, a vida, a defesa e o passo do herói, o dano das torres ou a experiência. Vencer a fase recolhe o que ficou no chão e abre um baú. Cada peça equipada aparece na figura do herói.

[**Jogar Pedra e Flecha**](https://edpschw.github.io/pedra-e-flecha/)

## Como jogar

Na abertura, toque em **Jogar** para criar um herói ou em **Continuar** para voltar à campanha salva. **Como jogar** abre o guia de controles. No mapa, toque numa fase para ver o terreno, as ondas e o ouro inicial. Toque de novo na fase escolhida ou use **Jogar**.

- Arraste o controle no canto inferior direito para mover o herói. Ele ataca sozinho quem chega perto.
- Toque numa casa para ver o preço, o alcance e o caminho novo. Toque de novo para erguer a torre. O andaime sobe sozinho.
- Toque numa torre para evoluir, escolher um dos dois ramos ou vender (também com dois toques).
- **Chamar onda** inicia a batalha. Entre ondas, **Chamar já** antecipa a próxima e rende ouro extra.
- No mapa, use **Evoluir** para distribuir pontos e escolher o ofício e a classe do herói.
- **Itens** mostra o equipamento e a mochila. Toque num item para comparar os atributos e toque de novo para equipar.

### Controles no computador

| Tela | Ações |
| --- | --- |
| Abertura | **Enter** ou **Espaço** para jogar ou continuar. **H** abre o guia e **Esc** o fecha. |
| Mapa | **↑** e **↓** ou **1 a 6** escolhem a fase. **Enter** joga, **H** abre a evolução e **I** abre os itens. |
| Campo | **Setas** ou **WASD** movem o herói. **1 a 6** escolhem a torre. Clique na casa para construir ou use **Espaço** para erguer à frente do herói. |
| Torre selecionada | **U** evolui, **Z** ou **X** escolhe o ramo e **V** vende. |
| Partida | **N** chama a onda, **F** alterna a velocidade, **H** mostra a ficha do herói, **P** pausa e **M** alterna o som. |

## Arte e animação

Na abertura, pássaros cruzam o vale e o vento move a capa da sentinela e as bandeiras do castelo. No mapa ilustrado, uma estrada liga a Clareira ao Covil do Ogro. Durante a defesa, cada região tem detalhes próprios, como a correnteza no Vau do Rio, a neve no desfiladeiro e as brasas no covil.

O herói tem animações de repouso, caminhada e ataque. Os monstros terrestres levantam poeira e os morcegos batem as asas. As torres recuam ao disparar e soltam fumaça quando estão muito danificadas. Os desenhos em pixel art dos personagens, das torres, dos cenários e da interface são originais, feitos em código com a perspectiva dos RPGs clássicos vistos de cima.

As animações de impacto de raio, gelo e fogo usam quatro folhas de sprites geradas com o [Pixelbolt 0.26.0](https://github.com/skulitom/Pixelbolt) e distribuídas sob a [licença MIT](assets/LICENCA-Pixelbolt.txt) © 2026 PixelForge contributors. Os arquivos `raio.png`, `gelo.png`, `gelo-menor.png` e `brasa.png` ficam em `assets/`. O jogo carrega essas imagens localmente, sem precisar instalar o Pixelbolt.

## Sobre

- HTML e JavaScript puros, sem biblioteca, sem CDN e sem passo de build. Os sons são gerados no navegador.
- A evolução do herói segue a estrutura de raça, classe e nível dos RPGs de mesa, com nomes genéricos de fantasia e arte própria.
- O herói fica no `localStorage` do navegador. `?novo=1` no fim do endereço apaga o herói guardado e começa outro.
- Este repositório é só a cópia publicada. O código-fonte, o brief e as evidências ficam em `game-studio-teste/prototypes/pedra-e-flecha/`, e esta cópia sai de `bash .claude/scripts/one-shot-share.sh prototypes/pedra-e-flecha` (a pasta `dist/`).
- Ao mudar um script, suba o `?v=N` dele no `index.html`, para quem já abriu o jogo receber a versão nova.
