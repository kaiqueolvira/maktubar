# Componentes do Maktub: medidas e marcação

As medidas valem pra qualquer plataforma. Na web, o `assets/web/maktub.css` já tem cada um pronto, com a classe da
segunda tabela. Em app nativo, use a tabela de medidas e os tokens do `assets/tokens/`.

Cores nas medidas: "texto" = `ink`, "suave" = `mute`, "principal" = `accent`, "superfície 2" = `surf2`, "linha" = `line`.
"Texto a 9%" = `color-mix(in oklch, var(--ink) 9%, transparent)`. Raios em G2 (veja a régua, seção 8).

## Medidas

| Componente | Como é |
|---|---|
| Botão | M 36 de altura, padding 0/12, vão 8, ícone 18, rótulo 15 Medium; P 30, padding 10, rótulo 14, canto 6; G 44, padding 16, rótulo 16. Tipos Primário (gel), Secundário (texto a 9% com brilho branco por dentro, hover 16%), Fantasma (sem fundo, texto na principal puxada pro texto, hover principal a 12%), Perigo (erro a 18%, hover 28%) e Vidro (canto 12). Pressionado 96%; Desativado 45%; Carregando com braile "⠋" em Mono |
| Botão de ícone | quadrado do tamanho do botão (36, 30, 44), ícone 18; mesmos tipos |
| Grupo de botões | Segmentado: trilho texto a 7%, padding 3, vão 2; itens de 30, padding 0/12, vão 8; indicador em superfície 2 com linha e sombra `0 1px 3px rgba(0,0,0,.18)`, canto = canto de fora − 3, deslizando com a mola. Colado: itens de 36 em superfície 2, cantos de fora 8, vão −1 |
| Campo de texto | rótulo 14 suave, vão 6; caixa de 44 em superfície 2 com borda na linha e sombra de dentro; valor 16; ícone 18; padding 0/12. Erro: borda erro, mensagem 13 em erro; Desativado 50%; Terminal: "$" na principal + Mono 16 |
| Área de texto | igual ao campo, altura mínima 96, padding 10/12; contador em 13 |
| Busca | campo de 44 com lupa 18; atalho em kbd (texto a 9%, canto 6, padding 4/6, Mono 12 suave) |
| Seleção | rótulo 14 suave, vão 6, caixa de 44, valor 16, seta em V de 8 px suave |
| Checkbox e rádio | caixa 22, canto 4, borda texto a 34% (1,5 px); marcado na principal com brilho branco por dentro (`inset 0 1px 0 #fff8`) e traço de 2,5; rádio squircle com bolinha de 8. Rótulo 15, vão 12, linha mínima 32 (48 no toque). Estados Desativado 45% e Erro |
| Switch | trilho 48×28, desligado texto a 16% com sombra de dentro, ligado principal; bolinha 22 com sombra `0 2 6`, anda 20 com a mola |
| Slider | trilho de 36 em blocos de 10 com vão de 3, cheio na principal até o valor, vazio texto a 12%; puxador barra de 3×44 na cor do texto com brilho de 12 na principal a 70%; em cima "› Nome" e o valor na principal, Mono 14 Medium |
| Abas | 40 de altura, padding 0/12, vão 6, rótulo 15 Medium suave; ativa na cor do texto, ícone cheio; traço de 2 na principal recuado 8 dos lados, deslizando com a mola |
| Barra de abas (celular) | vidro fino, padding 6/8, item mínimo 48, ícone 24, rótulo 11 Medium; ativo sem fundo, ícone cheio e rótulo na principal; inativos suave |
| Barra superior | padding 0/8/0/10, vão 6; botões fantasma com ícone 18; título 16 Bold |
| Barra lateral | dentro do vidro da janela, padding 6, vão 2; grupo em 13 suave, padding 10/10/4; itens como o item de lista com ícone 20; selecionado principal a 18% + negrito + ícone cheio; contador Mono 13 suave |
| Item de lista | mínimo 44, padding 8/10, vão 12, canto 6, texto 15, ícone 20, subtítulo 13 suave; hover texto a 7%; selecionado principal a 18% |
| Lista | sólida, padding 6, canto 12, vão 2, borda na linha |
| Tabela | superfície 2, borda na linha, canto 8; cabeçalho texto a 3%, 13 Medium suave sem maiúsculas, padding 10/14; células 15, números em Mono alinhados à direita; linha escolhida principal a 12% |
| Card | superfície 2, linha, canto 8, padding 16, vão 10; ícone 22 na linha do título 18 Medium; descrição 14 suave; chips Mono (texto a 8%); barra de 6 com degradê OKLCH da principal até 75% com preto e brilho por dentro; linha de meta 13 suave ("72% pronto" / "há 2 h") |
| Etiqueta | 22 de altura, padding 0/7, vão 5, canto 4, Mono 11 600 maiúsculas com 0,06 em; fundo na cor a 12%, texto na cor misturada 72% com o texto; ícone negrito 13; variante Removível (x num squircle de 16) |
| Avatar | M 40 (iniciais 15 Medium), P 28 (12), G 56 (20); sempre squircle redondo; fundo destaque 2 (ou outra cor da paleta), iniciais em #1A1625, brilho branco por dentro a 35%. Online: ponto verde de 12 com borda de 2 na superfície. Pilha: borda de 2 na superfície, sobrepostos 10 px |
| Toast | vidro fino, canto 8, padding 10/12/10/10, vão 10; ícone 22 na cor do texto, sem círculo; título 15 e linha 13 suave; ação como botão secundário P; entra subindo com a mola |
| Alerta e nota | caixa Terminal (régua, seção 12): padding 12/14, vão 12, ícone 20, título Mono 14 Medium, texto 14 suave, fechar fantasma P, ações com 8 em cima |
| Diálogo | vidro regular, canto 12, largura até 440; corpo padding 20, título 20 SemiBold, texto 15 suave; rodapé padding 16/20/20, botões à direita com vão 8; abre saltando com a mola; fundo de trás escuro a 50% com blur 2 |
| Tooltip | fundo na cor do texto, texto na cor do fundo, 12 Medium, padding 5/8, canto 6, sem vidro; aparece em 0,4 s |
| Carregamento | braile "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏" em Mono 18 na principal; esqueleto em blocos texto a 8% com brilho passando |
| Progresso | Com valor: nome 14 e "██████░░░░ 62%" em Mono 13 suave em cima, vão 6; 20 blocos de 14 de altura, vão 2, canto 2, cheios na principal com brilho por dentro a 35%, vazios texto a 12%. Simples: 10 blocos de 10 |
| Bloco de código | sólido, linha, canto 8; cabeçalho padding 6/6/6/12, vão 8, ícone de arquivo 12, nome em Mono 12 suave, botão Copiar fantasma P; corpo padding 12/14, Mono 14/22,4; número da linha com 2ch à direita, suave a 70%, vão 14; palavra-chave na principal, texto entre aspas em ok, comentário suave itálico |
| Terminal | vidro regular, canto 12; cabeçalho padding 8/12 com três bolinhas de 10 (erro, aviso, ok); corpo padding 12/14, Mono 14/1,6; prompt na principal Medium |
| Prompt (paleta de comandos) | vidro regular, padding 8, até 440; entrada "mk>" Mono 16 Medium na principal + texto Mono 16, linha embaixo; grupos em 12 maiúsculas suave; item 15 padding 9/10, ícone 18; ativo principal a 20% + negrito + ícone cheio + kbd "Enter" |
| Barra de status | 26 de altura, fundo um pouco mais claro que o fundo, linha em cima, padding 0/4, vão 6, Mono 12 suave; segmentos padding 4/7, canto 3; ordem: NORMAL (modo em bloco na principal, Medium), ramo/contexto em pílula a 8%, espaço, "● sincronizado" em ok, codificação, porcentagem em pílula |
| Barra de rolagem | 6 px, puxador texto a 28% (50% no hover), trilho invisível |

## Classes do maktub.css (web)

| Componente | Marcação |
|---|---|
| Vidro | `<div class="g">` (regular), `g fino`, `g grosso`; sólido `solido` |
| Fundo vivo | `<div class="wall">` (o `walls.js` põe a lava e as bolhas dentro); texto direto nele com `class="onwall"` |
| Botão | `<button class="btn pri">`, `btn sec`, `btn gh`, `btn dng`, `btn glass`; tamanho `p` ou `gg`; só ícone `ico` |
| Grupo | `<div class="bgroup" role="group">` com `.btn` e `aria-pressed`; colado `bgroup join` |
| Campo | `<div class="field"><label>…</label><div class="inp"><i class="ph ph-…"></i><input></div><small>…</small></div>`; erro `field err`; terminal `inp cli` com `<b>$</b>`; área de texto `<textarea class="inp">` |
| Seleção | `<div class="sel"><select>…</select></div>` |
| Checkbox e rádio | `<label class="cr"><input type="checkbox" class="ck">Rótulo</label>`; rádio `ck rd`; erro `cr err` |
| Switch | `<input type="checkbox" class="sw2" role="switch">` |
| Slider | `<div class="rng-h"><span>Nome</span><output>50%</output></div><input type="range" class="rng" style="--v:50%">` (atualize `--v` no input) |
| Abas | `<div class="mtabs" role="tablist"><button role="tab" aria-selected="true">…` |
| Barra de abas | `<nav class="tabbar g fino">` com `<a aria-current="page">` |
| Trilha | `<ol class="trail"><li><a>…</a></li><li aria-current="page">…</li></ol>` |
| Lista | `<ul class="list"><li><a class="li">…<span class="tx">Título<small>sub</small></span><span class="end">12</span></a></li></ul>`; selecionado `li on` ou `aria-current="true"`; grupo `<div class="lh">`, separador `<div class="sep">` |
| Tabela | `<table class="tbl">`; número `<td class="num">`; linha escolhida `aria-selected="true"` |
| Card | `<article class="card"><i class="ic ph ph-…"></i><h3>…</h3><p>…</p><div class="chips"><span class="chip">…</span></div><div class="pbar"><b style="width:72%"></b></div><div class="meta">…</div></article>`; clicável com `<a class="card">` |
| Etiqueta | `<span class="tag ok"><i class="ph-bold ph-check-circle"></i>Publicado</span>`; `acc`, `ok`, `err`, `warn` ou neutra |
| Avatar | `<span class="av">AL<i class="on"></i></span>`; `av s`, `av l`; pilha `<span class="avs">` |
| Toast | `<div class="toasts"><div class="toast g fino"><i class="ph ph-check-circle"></i><span class="tx">Salvo<small>…</small></span></div></div>` |
| Alerta e nota | `<div class="alert warn"><i class="ph ph-warning"></i><div><b>Título</b><p>Texto</p></div><button class="btn gh p ico">…</button></div>` |
| Diálogo | `<dialog class="dlg g"><div class="bd"><h2>…</h2><p>…</p></div><div class="ft">…botões…</div></dialog>` |
| Tooltip | `data-tip="Texto"` em qualquer controle |
| Carregamento | `<span class="braille" role="status" aria-label="Carregando"></span>`; esqueleto `<span class="skel" style="width:..;height:..">` |
| Progresso | `<div class="blocks" role="progressbar" aria-valuenow="62"><i class="on"></i>…20 itens…</div>` e `<span class="blocks-txt">██████░░░░ 62%</span>` |
| Bloco de código | `<div class="codeb"><div class="hd"><i class="ph ph-file-code"></i>tema.ts<button class="btn gh p">Copiar</button></div><pre><span class="ln">1</span><span class="k">import</span> …</pre></div>` |
| Terminal | `<div class="term g"><div class="hd"><i class="d"></i><i class="d"></i><i class="d"></i><span>zsh</span></div><pre><span class="p">mk&gt;</span> …</pre></div>` |
| Prompt | `<div class="mkprompt g"><div class="pl"><b>mk&gt;</b><input><span class="caret"></span></div><div class="grp">Ações</div><div class="op on"><i class="ph-fill ph-…"></i>…<kbd>Enter</kbd></div></div>` |
| Barra de status | `<div class="sbar"><span class="m">NORMAL</span><span class="b">main</span><span class="sp"></span><span class="ok">● sincronizado</span><span>UTF-8</span></div>` |
| Diagrama | `<div class="mkdg" tabindex="0"><svg class="cv">…</svg><div class="mkdg-mm g fino">…</div></div>` |

Ícones: Phosphor na web com `@phosphor-icons/web` (`ph` regular, `ph-bold` negrito, `ph-fill` cheio); no iOS
`PhosphorSwift`; no Android `phosphor-android` / `phosphor-compose`; em outros, os SVG de `@phosphor-icons/core`.
