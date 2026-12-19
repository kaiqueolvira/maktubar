---
name: maktubar
description: Transforma qualquer app (web, React, Vue, Tailwind, shadcn, SwiftUI, Compose, Flutter, Rust/Slint, Electron) no Maktub, o design system "sóbrio na interface, vivo no fundo" — Catppuccin com 19 paletas, vidro Terminal, cantos G2, Ubuntu Sans, ícones Phosphor, fundo vivo e alma de terminal — com tela de Tema (paleta, cor principal, cor do sistema, fundo vivo) e uma régua de 0 a 100 aplicada em ciclo até a nota 100. Use quando pedirem pra "maktubar", "deixar no Maktub", "aplicar o Maktub", "converter pro Maktub", "tema Maktub" ou pra avaliar quanto um app está no Maktub.
---

# Maktubar

Leva um app que já existe pro **Maktub** e só para quando a régua dá **100 nas telas principais, no Mocha e no Latte**.
Responda na língua do usuário.

O Maktub em uma frase: **sóbrio na interface, vivo no fundo.** Vidro só no que flutua e sólido no conteúdo; fundo vivo
(lava, bolhas ou LCD) atrás de tudo; Catppuccin (Mocha no escuro, Latte no claro) com a cor do sistema como principal;
cantos contínuos (G2) em tudo; Ubuntu Sans e Ubuntu Sans Mono; ícones Phosphor; detalhes de terminal (barra de status
vim, Prompt "mk>", cursor em barra fina, etiquetas em Mono). *Maktub* é árabe pra "está escrito": a regra é escrita uma
vez, nos tokens, e cumprida em todo lugar.

## O que vem na skill

| Caminho | O que é |
|---|---|
| `references/criterios.md` | **A régua de 0 a 100**, 16 seções. Leia inteira antes de começar |
| `references/componentes.md` | Medida de cada componente e a marcação web de cada um |
| `references/tema.md` | A tela de Tema: paletas, tons, cor do sistema, fundo vivo, eventos, como guardar |
| `references/plataformas.md` | Passo a passo por stack (web e bibliotecas de UI, SwiftUI, Compose, Slint, Flutter, Figma) |
| `assets/web/` | O kit web pronto: `tokens.css`, `maktub.css` (todos os componentes), `theme.js` (motor de tema), `paletas.json` (19 paletas + 14 tons), `painel-tema.js` (tela de Tema), `walls.js` (fundo vivo em WebGL), `motion.js` (indicador que desliza), `g2.js` (G2 onde não tem `corner-shape`), `sound.js` e `exemplo.html` (app de exemplo completo) |
| `assets/tokens/` | Tokens pra Swift, Kotlin, Rust, Tailwind e o JSON W3C (Design Tokens 2025.10) |
| `scripts/checar.py` | Acha no código o que tira ponto (hex solto, degradê em sRGB, canto sem G2, ícone de outra biblioteca, fonte errada, foco escondido...) |
| `scripts/gerar_paletas.py` | Gera as 19 paletas e os 14 tons pra Swift, Kotlin, Rust, Dart ou CSS |

O caminho da skill é a pasta deste arquivo (normalmente `~/.claude/skills/maktubar`). Os scripts são Python 3 sem
dependências.

## Fluxo

### 1. Entender o app (sem mudar nada)

- Ache a stack, a biblioteca de UI, onde ficam as cores/tema, o layout raiz e as telas principais.
- Rode `python <skill>/scripts/checar.py <app>` pra medir o tamanho do trabalho.
- Liste as telas e dê a **nota inicial** de cada uma com a régua (pode ser estimada pelo código, se ainda não dá pra
  rodar). Mostre o quadro ao usuário junto do plano curto: o que entra, o que sai, o que muda de lugar.
- Pergunte só o que muda o resultado e não dá pra decidir sozinho. Exemplo: o app tem marca com cor própria que precisa
  ficar? (Vira o padrão da cor principal; o resto segue o Maktub.) Ou: pode tirar a biblioteca de UI ou só por cima?

### 2. Fundação

Siga `references/plataformas.md` pra stack. Sempre:
- tokens da paleta no lugar de toda cor (os 14 tokens: `bg`, `surf`, `surf2`, `ink`, `mute`, `accent`, `on-accent`,
  `acc2`, `acc3`, `base`, `line`, `ok`, `err`, `warn`);
- motor de tema com Automático (Mocha/Latte pelo sistema), cor do sistema ajustada a 4,5:1 e Sky como reserva;
- Ubuntu Sans + Mono, ícones Phosphor, canto G2 global, mola `cubic-bezier(.34, 1.2, .64, 1)` 420 ms;
- fundo vivo (`.wall`) atrás de tudo, com o modo economia.

### 3. Estrutura: material certo

Monte a casca como manda a régua (seção 1): **janela de vidro grosso** por cima do fundo vivo, **barra lateral dentro
desse vidro** (sem fundo próprio), **painel de conteúdo sólido** dentro da janela (canto = canto da janela − vão),
**barra de status vim** embaixo dentro da janela, barra de cima e barra de abas do celular dentro da janela. Menus,
Prompt e popovers em vidro regular; tooltip e toast em vidro fino; listas, tabelas, cards e campos sólidos.

### 4. Componentes

Troque cada controle pelo do Maktub, com as medidas de `references/componentes.md`. As regras que mais escapam:
- **selecionado = ícone cheio + texto em negrito**, os dois ou nenhum;
- **ícone tem a cor do texto ao lado**; ícone de cartão na linha do título, sem plaquinha;
- **anel de vidro** no hover e no foco (2 px, a 2 px, brilho de 28 px a 30%) na cor do controle; o controle não se
  mexe no hover, só encolhe pra 96% no aperto;
- **botão primário gel** (brilho por cima, reflexo de 1 px, borda escurecida);
- **nota e alerta = caixa Terminal tracejada**, sem barra na esquerda; **etiqueta Mono** maiúscula, nunca pílula;
- **canto de dentro = canto de fora − vão**; avatar sempre squircle redondo;
- **todo degradê e mistura em OKLCH**;
- grupo, segmento e abas com o **fundo/traço que desliza** com a mola.

### 5. Tela de Tema

Toda conversão entrega a tela **Tema** (`references/tema.md`): paleta (Automático + 19), cor principal (sistema + 14
tons + livre), fundo vivo (lava, bolhas, LCD), cor do fundo e Restaurar. Na web, `montarPainelTema(elemento)` do
`painel-tema.js`, num diálogo ou na página de configurações que o app já tem. Ligue os eventos do fundo
(`mkEvent("ok" | "err" | "warn")`) nos sucessos e erros de verdade do app.

### 6. Ciclo da régua até 100

Pra cada tela principal:
1. Rode o app e tire print no **Mocha** e no **Latte** (na web, `set({ p: "mocha" })` / `set({ p: "latte" })`, ou o
   modo escuro e claro do sistema), de longe e com zoom nos controles. Teste também hover, foco com Tab, uma outra
   paleta (ex.: Nord) e uma cor principal diferente.
2. Rode `scripts/checar.py` de novo.
3. Preencha o quadro da régua (modelo no fim de `criterios.md`) com a nota de cada seção e o que tirou ponto.
4. Corrija e volte ao passo 1. **Só para com 100 nos dois temas.** Se algo não dá pra fazer na plataforma (ex.: vidro
   com blur num Android velho), diga qual item ficou e por quê.

### 7. Entrega

Mostre o quadro final de cada tela (antes → depois), os prints no Mocha e no Latte e a lista do que mudou. Se o
projeto tem README ou guia de estilo, acrescente uma seção curta "Tema e visual: Maktub" dizendo onde ficam os tokens,
o motor de tema e a régua.

## Cuidados

- Não troque comportamento nem texto do app: só visual, tema e a tela de Tema (mais os eventos do fundo).
- Não deixe hex solto "só dessa vez": exceção consciente leva o comentário `mk-ok` e um motivo.
- Contraste vem antes de estética: texto 4,5:1, principal e ícones 3:1, em todas as paletas.
- Movimento reduzido vira só fade de 150 ms; reduzir transparência vira sólido; toque mínimo 44/48.
- O Maktub não é néon cyberpunk, vidro em tudo, corporativo frio nem brilho exagerado. Na dúvida: interface calma,
  fundo vivo.
