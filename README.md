# Turbo Rush 2D

Corridas locais para 1 a 4 jogadores no mesmo computador. Escolhe entre seis carros, dez pistas e quatro modos. O campeonato segue da pista escolhida até à décima. No treino, sai pela pausa.

[Jogar no GitHub Pages](https://hersonbilajr.github.io/turbo-rush-2d/)

![Grelha](docs/screenshots/lobby.jpg)
![Quatro câmaras](docs/screenshots/race.jpg)

## Condução na versão 4

A velocidade máxima foi reduzida em 28% para pessoas e adversários virtuais. O acelerador responde de forma mais gradual e a direcção suaviza mudanças bruscas. Os tempos anteriores continuam visíveis e ficam separados dos novos recordes.

Cada roda tem uma mola e um amortecedor simulados. Ao travar, a frente baixa. Nas curvas, a carroçaria inclina-se para fora. As bermas afectam a aderência. A suspensão da pickup tem mais curso que a do Fórmula. É um modelo simplificado para a vista superior.

Para repetir os testes de física, executa `node tests/physics.cjs` na raiz do projecto. Só os testes precisam de Node.js.

## Circuitos

Os percursos são fictícios e inspirados em paisagens de Moçambique. Na grelha, L1 e R1 percorrem a lista em ambos os sentidos.

| Nº | Pista | Cenário |
|---|---|---|
| 01 | Circuito de Maputo | Prédios e palmeiras |
| 02 | Costa do Sol | Praia com guarda-sóis |
| 03 | Deserto | Areia e rochas |
| 04 | Floresta | Árvores densas |
| 05 | Cidade Neon | Edifícios e luzes cor-de-rosa |
| 06 | Ilhas de Bazaruto | Ilhéus e águas turquesa |
| 07 | Serra da Gorongosa | Encostas rochosas e vegetação |
| 08 | Porto da Beira | Cais e contentores |
| 09 | Dunas de Bilene | Areia e canais |
| 10 | Noite em Pemba | Faróis e bermas iluminadas |

## Começar no Windows

Extrai o ZIP inteiro e abre index.html no Chrome ou Edge. A pasta assets contém a música. Para usar o VS Code, abre a pasta do projecto e selecciona Open with Live Server em index.html, caso tenhas a extensão instalada. Não precisas de Node.js. Se o navegador restringir os comandos no ficheiro local, usa localhost ou a versão HTTPS.

## DualShock 4

Liga os comandos via USB ou Bluetooth antes da partida. Na página, prime X em cada um para entrar. Usa esquerda e direita para escolher carro, cima e baixo para a cor. Confirma com X em cada comando. O primeiro piloto inicia com Options. Para misturar teclado e comandos, adiciona os teclados depois do primeiro comando.

| Acção | Comando |
|---|---|
| Acelerar, travar ou recuar | R2, L2 |
| Virar | Analógico esquerdo ou direccional |
| Nitro e drift | X e quadrado |
| Item e reposição | Círculo e triângulo |
| Zoom ou pista na grelha | L1 e R1 |
| Pausa | Options |

Na grelha, quadrado abre a garagem, triângulo configura a corrida, Share abre opções, L3 mostra controlos e R3 mostra recordes. Círculo sai. Nos menus usa cima e baixo para escolher o campo, esquerda e direita para alterar, X para activar e círculo para voltar. No nome, quadrado apaga e X adiciona uma letra. Se um comando se desligar, prime X num comando livre pela ordem indicada.

O jogo usa o mapeamento standard da Gamepad API. Outros comandos com este mapeamento também podem funcionar. A vibração depende do navegador e do dispositivo. Se o som ficar bloqueado, clica na página.

## Teclado

Selecciona Adicionar teclado por cada participante. As teclas podem ser alteradas em Controlos.

| Teclado | Acelerar, travar, esquerda, direita | Nitro | Drift | Item | Repor |
|---|---|---|---|---|---|
| 1 | W S A D | Shift esquerdo | Espaço | E | Q |
| 2 | ↑ ↓ ← → | Enter | Ctrl direito | / | . |
| 3 | I K J L | U | O | P | Y |
| 4 | Num 8 5 4 6 | Num 0 | Num 1 | Num 2 | Num 3 |

Esc pausa, R pede reinício, M silencia e F alterna ecrã inteiro. Alguns teclados limitam o número de teclas simultâneas.

## Desenvolvimento

HTML5, CSS e JavaScript sem dependências de execução. Em js, game gere física a 120 passos por segundo, adversários e classificação. tracks e camera desenham os circuitos e vistas em Canvas. gamepadManager gere teclado e comandos. menu guarda opções e recordes locais. main controla áudio e animação. Publicação estática a partir da raiz de main.

Testes em Chromium com comandos simulados de índices distintos, desconexão e regresso noutro índice. A IA completou os dez circuitos. Faltam ensaios com quatro comandos físicos, vibração e medição no Ryzen 5 7430U.

Autor · Herson Bila
