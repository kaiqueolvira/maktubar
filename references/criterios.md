# Quanto Maktub está: a régua de 0 a 100

Régua pra dar nota a qualquer tela de app convertido pro Maktub. Cada item vale um tanto de pontos e a nota é a soma.
**100 é o mínimo pra dar a tela por pronta.** Ela veio do kit oficial do Maktub (FigCraft) e do site de documentação,
onde foi usada pra levar cada tela a 100.

## Como avaliar

1. Tira print de cada tela no **Mocha** (escuro) e no **Latte** (claro), de longe e de perto (zoom no controle).
2. Passa item por item, com o código aberto do lado. Um item só ganha nota cheia se estiver certo **nos dois temas**.
3. Escreve a nota de cada seção e o que tirou ponto, num quadro (veja o modelo no fim).
4. Corrige o que tirou ponto e avalia de novo. Repete até dar 100.
5. Rode `scripts/checar.py` no projeto: ele acha hex solto, degradê em sRGB, raio sem G2 e outras coisas que dá pra
   ver no código. O que ele acusa tira ponto; o que ele não vê (material, alinhamento, movimento) é com o print.

Pesos: 12, 7, 6, 8, 4, 10, 4, 5, 4, 4, 5, 7, 2, 4, 4, 14. A soma dá 100.

## 1. Material certo: 12 pontos

A regra: **vidro só no que flutua, sólido no conteúdo.**

| Onde | Material |
|---|---|
| Janela do app (computador), diálogo, barra lateral | vidro **grosso** (blur 8, superfície a 94%) |
| Menus, Prompt (paleta de comandos), popover, card que flutua | vidro **regular** (blur 4, 88%) |
| Barra superior, barra de abas, tooltip, toast | vidro **fino** (blur 2, 80%) |
| Área de conteúdo, listas, tabelas, cards de conteúdo, campos | **sólido** (superfície ou superfície 2, sem blur) |

- A barra lateral faz parte do vidro da janela: não tem fundo sólido próprio.
- A área de conteúdo é um **painel sólido** dentro da janela de vidro, com os cards dentro.
- **O celular segue o mesmo desenho do computador**: uma janela de vidro grosso por cima do fundo vivo, com a barra de
  cima e a barra de abas dentro dela (sem vidro próprio), e dentro um painel de conteúdo sólido. Só o toast flutua em
  vidro por cima. Nada de peças soltas direto sobre o fundo vivo.
- **Barra de rolagem fina de vidro** em tudo que rola: 6 px, puxador na cor do texto a 28% (50% com o mouse em cima),
  trilho invisível.
- Tira 4 pontos por peça no material errado.

## 2. Vidro Terminal fiel: 7 pontos

- Fundo na cor da superfície, na opacidade da espessura (80, 88 ou 94%), e desfoque de fundo de 2, 4 ou 8 px.
  Saturação 100% (sem "vibrância"): 3.
- Borda de 1 px na cor principal a 50%: 2.
- Brilho de 28 px na cor principal a 14% (sombra colorida, sem deslocamento): 1.
- Linhas de CRT (branco a 4%, 1 px a cada 3 px) e **sem reflexo brilhante** nem refração: 1.

## 3. Fundo vivo: 6 pontos

- Tem fundo vivo atrás da interface: lava (padrão), bolhas ou LCD, pintado com a cor do fundo (que segue a principal
  se a pessoa não escolheu outra). Nada de foto ou PNG parado: 2.
- O fundo aparece de verdade atrás do vidro (não é apagado por um véu forte) e reage a eventos: verde quando dá certo,
  vermelho quando dá errado, amarelo na atenção, por uns 2,4 s: 2.
- Granulado leve por cima do fundo; modo economia (bateria baixa fora da tomada, ou economia do sistema) troca pro LCD,
  que não anima: 2.

## 4. Selecionado = preenchido e negrito: 8 pontos

- Todo item selecionado (barra lateral, barra de abas, item de lista, aba, botão ligado em grupo, página atual) usa o
  ícone **preenchido** do Phosphor **e** o texto em **negrito (700)**. Os dois ou nenhum. Vale pra `aria-pressed`,
  `aria-selected`, `aria-current` e `.on` (e o equivalente nativo: `isSelected`, `selected`): 5.
- O fundo do item fica na principal a 16–20% (na barra de abas do celular não tem fundo: ícone cheio e rótulo na
  principal): 3.

## 5. Ícones: 4 pontos

- São do **Phosphor** (fino, regular, negrito e cheio), não desenhados à mão nem de outra biblioteca: 1.
- **O ícone tem sempre a cor do texto ao lado** (e o texto a do ícone). Se o ícone precisa de cor (sucesso, erro), o
  texto vai junto: 2.
- O peso e o tamanho acompanham o texto ao lado. Peso pela equação `t = s · (0,06 + 0,06 · N) + 0,4` (s = tamanho do
  texto, N = 1 se negrito): na prática, negrito até 11 px, regular de 12 a 52 px, leve acima; texto em negrito, ícone
  sempre negrito: 1.

## 6. Segue o tema: 10 pontos

- Toda cor sai de um token da paleta (`--bg`, `--surf`, `--surf2`, `--ink`, `--mute`, `--accent`, `--on-accent`,
  `--acc2`, `--acc3`, `--base`, `--line`, `--ok`, `--err`, `--warn`), **sem hex solto**. Pode: branco e preto puros
  nas linhas de CRT, nos brilhos do gel e nas sombras; transparência por cima do token (`color-mix`): 5.
- A tela funciona nas **19 paletas** e com qualquer cor principal; conferido no Mocha e no Latte. Tem a tela de **Tema**
  (paleta, cor principal, fundo vivo, cor do fundo) e o padrão segue o sistema (Mocha no escuro, Latte no claro): 4.
- **Todo degradê e toda mistura de cor em OKLCH**, nunca em sRGB (em sRGB o meio fica cinza):
  `linear-gradient(in oklch, …)`, `color-mix(in oklch, …)`. Onde a plataforma não tem OKLCH, o valor já vem
  calculado em OKLCH ou o degradê ganha 3 a 5 paradas calculadas em OKLCH: 1.

## 7. Tipografia: 4 pontos

- **Ubuntu Sans** na interface e **Ubuntu Sans Mono** em dado, comando, número, etiqueta e barra de status: 1.
- Tamanhos da escala (12, 14, 16, 18, 22, 28, 36, 48, 64; mais 11 e 13 nos rótulos pequenos e legendas), pesos 400,
  500 e 700 (600 só na etiqueta), corpo 16/24, títulos com entrelinha 1,2 e títulos grandes com −1% de espaço; texto
  pequeno sobre vidro ganha um peso a mais: 3.

## 8. Cantos G2: 5 pontos

- Raios da escala: 4 nas etiquetas, chips, notas e alertas; 6 nos detalhes; 8 em botões, campos e cards; 12 em
  janelas, painéis e diálogos: 1.
- **Tudo que tem raio é contínuo (G2), sem exceção.** Pílulas (trilho do switch, progresso, chips) viram cápsula
  contínua e círculos (avatar, bolinhas, rádio, bolinha do switch) viram squircle. Na web: `corner-shape: var(--corner)`
  em tudo (o `maktub.css` já põe) e os raios dos tokens; no iOS `RoundedRectangle(cornerRadius:, style: .continuous)`;
  no Android `MkCornerShape`; no Slint `corner_path`; no Figma/FigCraft smoothing de 60% (raio cheio 999 com smoothing
  **não** vira G2: use meia altura ÷ 1,6): 2.
- **Canto de dentro = canto de fora − vão.** Peça dentro de peça (botão no trilho do grupo, item na barra de abas,
  painel de conteúdo dentro da janela, logo na barra) tem raio igual ao de fora menos o espaço entre as bordas, pras
  curvas ficarem paralelas: `calc(var(--r) - 3px)`. Nunca um token pequeno fixo dentro de um grande. Vão maior que 8 não
  conta como peça encaixada. Avatar é sempre o squircle redondinho, nunca quadrado: 2.

## 9. Espaço e ordem: 4 pontos

- Espaços na grade de 4 (0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80); quebras em 600, 840 e 1200 px: 1.
- Nada sobreposto sem querer, nada cortado, nada saindo da tela; toque mínimo de 44 (iOS) e 48 (Android e toque na
  web): 3.

## 10. Botão gel e ícone do cartão: 4 pontos

- Primário na cor principal, com brilho branco por cima (15% → 3% até a metade, some em 53%), reflexo de 1 px no
  topo (`inset 0 1px 0 rgba(255,255,255,.32)`) e sombra curta embaixo (`0 1px 3px rgba(0,0,0,.14)`): 2.
- Borda de 1 px na principal escurecida 8%; pressionado encolhe pra 96%: 1.
- **Ícone de cartão fica na linha do título**: sem caixa, à esquerda do título, com 22 px e a cor do título. Nada de
  ícone solto em cima nem plaquinha colorida: 1.

## 11. Anel de vidro no hover e no foco: 5 pontos

- O controle **não se mexe** no hover (só o aperto encolhe pra 96%). Hover e foco do teclado mostram o mesmo anel:
  contorno de 2 px, a 2 px de distância, mais um brilho de 28 px a 30%: 3.
- **O anel tem a cor do controle**: principal na principal, perigo no vermelho, secundário na cor do texto, controle
  com cor própria (bolinha de cor) na cor dele. Linhas de navegação (lista, abas, barra lateral) só mostram o anel no
  Tab, pra a lista não piscar anéis: 2.

## 12. Nota, alerta e etiqueta: 7 pontos

- **Caixa Terminal**: nota e alerta têm borda **tracejada** de 1 px (na nota, a principal a 55%; no alerta, a cor do
  estado a 60%), fundo quase sem cor (texto a 4% sobre a superfície 2) e canto 4. A nota é em Mono e começa com "›"
  na principal; o alerta tem o ícone do estado e o título em Mono. **Sem barra colorida na esquerda, sem faixa no topo,
  sem fundo tingido forte**: 4.
- **Etiqueta Mono** (e chips): maiúsculas em Mono 11, peso 600, espaçamento 0,06 em, 22 de altura, canto 4, fundo na
  cor do estado a 12%, texto e ícone na cor do estado misturada 72% com a cor do texto. **Nunca pílula redonda**: 3.

## 13. Movimento: 2 pontos

- Mola suave `cubic-bezier(.34, 1.2, .64, 1)` em 420 ms em tudo que se toca; 150 ms seca e 300 ms fluida no resto.
  Grupo de botões, segmento e abas: o fundo (ou o traço) do escolhido **desliza** até o novo: 1.
- Troca de tela com a mola (o conteúdo sai subindo e o novo entra); troca de tema cruza as cores em 300 ms; painel que
  abre salta com a mola; a marca do checkbox nasce do centro. Movimento reduzido vira só fade de 150 ms: 1.

## 14. Alma de terminal: 4 pontos

- **Barra de status estilo vim** dentro da janela (modo em bloco na cor principal, ramo/contexto e estado em Mono): 2.
- Detalhes de terminal onde cabe: atalho em `kbd`, Prompt (paleta de comandos com "mk>"), Mono nos números, slider em
  blocos grossos, carregamento em braile "⠋". **O cursor é uma barra fina de 2 px na cor principal, nunca um bloco**: 2.

## 15. Legível: 4 pontos

- Texto e texto suave passam de **4,5:1** sobre o que estão (fundo, superfície e superfície 2); a principal e ícones
  passam de **3:1**; o texto em cima da principal passa de 4,5:1: 2.
- Texto solto direto sobre o fundo vivo usa o **degradê do lado** (texto branco à esquerda e o fundo escurecendo dali
  até sumir passando do meio). **Nada de mancha escura borrada atrás do texto.** Reduzir transparência vira sólido;
  alto contraste tira CRT e granulado: 2.

## 16. Igual aos componentes do Maktub: 14 pontos

Cada componente do app tem que ser o componente do Maktub: altura, padding, vão, tamanho do ícone, estilo de texto,
cor de cada parte e estados, como na tabela de `references/componentes.md`.

- Medidas iguais às da tabela (altura, padding, vão, ícone, texto), com no máximo 1 px de diferença: 4.
- Os estados que o componente tem no Maktub (padrão, hover/foco com anel, pressionado, desativado a 45%, erro,
  carregando) existem e estão certos: 4.
- O app usa os componentes do Maktub onde eles existem (botão, campo, seleção, checkbox, switch, slider, abas, barra
  de abas, barra lateral, lista, tabela, card, etiqueta, avatar, toast, alerta, diálogo, tooltip, progresso,
  carregamento, bloco de código, terminal, Prompt, barra de status) em vez de um componente próprio parecido: 2.
- O mesmo ícone e o mesmo peso em cada lugar (inativo regular, ativo cheio, etiqueta em negrito): 2.
- Nada da biblioteca de antes ficou aparecendo (cor, sombra, canto, fonte ou ícone velho escondido num canto): 2.

---

## Modelo do quadro de nota

| Seção | Pontos | Nota | O que tirou ponto |
|---|---|---|---|
| 1. Material | 12 | | |
| 2. Vidro Terminal | 7 | | |
| 3. Fundo vivo | 6 | | |
| 4. Selecionado | 8 | | |
| 5. Ícones | 4 | | |
| 6. Tema | 10 | | |
| 7. Tipografia | 4 | | |
| 8. Cantos G2 | 5 | | |
| 9. Espaço | 4 | | |
| 10. Gel e ícone do cartão | 4 | | |
| 11. Anel de vidro | 5 | | |
| 12. Nota, alerta e etiqueta | 7 | | |
| 13. Movimento | 2 | | |
| 14. Terminal | 4 | | |
| 15. Legível | 4 | | |
| 16. Componentes | 14 | | |
| **Total** | **100** | | |
