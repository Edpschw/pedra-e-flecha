# Pedra e Flecha

Tower defense em pé para o celular. Os monstros descem de um portal até o portão do castelo, e você é o mestre de obras: ergue as torres que viram o labirinto deles, enquanto os orcs derrubam as paredes para cortar caminho. São 10 ondas com um chefe e depois o modo sem fim.

O mestre de obras também sobe de nível. Antes da partida você escolhe a raça dele; obras e abates dão experiência; no nível 2 ele ganha uma especialidade de construção (Pedreiro, Engenheiro ou Arquiteto) e no nível 3 uma de guerra (Guerreiro, Patrulheiro, Mago ou Clérigo). A figura dele muda a cada nível, até o 5.

**Jogar:** https://edpschw.github.io/pedra-e-flecha/

## Como jogar
- Toque numa casa para ver o preço, o alcance e o caminho novo; toque de novo para construir.
- Toque numa torre para evoluir, escolher um dos dois ramos ou vender (também com dois toques).
- **Chamar** traz a onda antes da hora, com ouro extra.
- Toque no emblema do mestre de obras, no muro, para ver a ficha dele e marcar um posto, onde ele espera (e luta) entre as obras.
- No computador: clique, setas e Espaço, 1 a 6, U, Z/X, V, N, F, P, M e H (a ficha do mestre de obras).

## Sobre
- HTML e JavaScript puros, sem biblioteca, sem CDN e sem passo de build; os sons são gerados no navegador.
- Toda a arte é pixel art original desenhada em código, no gênero dos RPGs online clássicos vistos de cima. Não copia sprite, mapa nem interface de nenhum jogo.
- A evolução do mestre de obras segue a estrutura de raça, classe e nível dos RPGs de mesa, com nomes genéricos de fantasia e arte própria.
- Este repositório é só a cópia publicada. O código-fonte, o brief e as evidências ficam em `game-studio-teste/prototypes/pedra-e-flecha/`, e esta cópia sai de `bash .claude/scripts/one-shot-share.sh prototypes/pedra-e-flecha` (a pasta `dist/`).
- Ao mudar um script, suba o `?v=N` dele no `index.html`, para quem já abriu o jogo receber a versão nova.
