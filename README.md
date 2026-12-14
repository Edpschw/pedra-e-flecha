# Pedra e Flecha

Tower defense com herói de RPG, em pé para o celular. Os monstros descem de um portal até o portão do castelo. Você ergue as torres que viram o labirinto deles e leva o herói pela trilha, onde ele luta sozinho. São 6 fases, cada uma com seu mapa e suas ondas, e o Ogro Rei espera na última. Depois de vencer uma fase, ela segue no modo sem fim.

O herói evolui de uma fase para a outra. Abates, ondas e vitórias dão experiência; perder ou sair da fase guarda metade dela. Cada nível dá pontos de Força, Vigor, Agilidade e Engenho. No nível 2 o herói escolhe o ofício de construção (Pedreiro, Engenheiro ou Arquiteto), no 3 a classe de guerra (Guerreiro, Patrulheiro, Mago ou Clérigo) e no 5 ganha a mestria das duas. A figura dele muda conforme sobe, e ele fica guardado no navegador.

Os monstros também deixam itens no chão, e o herói recolhe andando por cima. Há itens para 5 encaixes (arma, cabeça, corpo, pés e pescoço), em 4 raridades: Comum, Incomum, Raro e Épico. Eles melhoram o dano, o ritmo, a vida, a defesa e o passo do herói, o dano das torres ou a experiência. Vencer a fase recolhe o que ficou no chão e abre um baú. Cada peça equipada aparece na figura do herói.

**Jogar:** https://edpschw.github.io/pedra-e-flecha/

## Como jogar
- O controle redondo, embaixo à esquerda, anda com o herói. Ele ataca sozinho quem chega perto.
- Toque numa casa para ver o preço, o alcance e o caminho novo; toque de novo para erguer a torre. O andaime sobe sozinho.
- Toque numa torre para evoluir, escolher um dos dois ramos ou vender (também com dois toques).
- **Chamar** traz a onda antes da hora, com ouro extra.
- Entre as fases, no mapa, **Evoluir** gasta os pontos e escolhe o ofício e a classe do herói.
- **Itens** mostra o equipamento e a mochila: toque num item para ver o que muda, toque de novo para equipar.
- No computador: setas ou WASD andam, clique ergue, Espaço ergue à frente do herói, 1 a 6 trocam a torre, U, Z/X, V, N, F, P, M e H (a ficha do herói); I abre os itens.

## Sobre
- HTML e JavaScript puros, sem biblioteca, sem CDN e sem passo de build; os sons são gerados no navegador.
- Toda a arte é pixel art original desenhada em código, no gênero dos RPGs online clássicos vistos de cima. Não copia sprite, mapa nem interface de nenhum jogo.
- A evolução do herói segue a estrutura de raça, classe e nível dos RPGs de mesa, com nomes genéricos de fantasia e arte própria.
- O herói fica no `localStorage` do navegador. `?novo=1` no fim do endereço apaga o herói guardado e começa outro.
- Este repositório é só a cópia publicada. O código-fonte, o brief e as evidências ficam em `game-studio-teste/prototypes/pedra-e-flecha/`, e esta cópia sai de `bash .claude/scripts/one-shot-share.sh prototypes/pedra-e-flecha` (a pasta `dist/`).
- Ao mudar um script, suba o `?v=N` dele no `index.html`, para quem já abriu o jogo receber a versão nova.
