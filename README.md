# maktubar

Skill do Claude Code que transforma **qualquer app** no **Maktub**, o design system "sóbrio na interface, vivo no
fundo": Catppuccin com 19 paletas, vidro Terminal, cantos contínuos (G2), Ubuntu Sans, ícones Phosphor, fundo vivo em
WebGL e alma de terminal.

Ela troca o visual, monta a tela de **Tema** (paleta, cor principal com a cor do sistema, fundo vivo, cor do fundo) e
avalia cada tela com uma **régua de 0 a 100**, corrigindo em ciclo até dar 100 no tema escuro (Mocha) e no claro
(Latte).

| Mocha | Latte |
|---|---|
| ![App de exemplo no Mocha](assets/demo/mocha.png) | ![App de exemplo no Latte](assets/demo/latte.png) |

## Instalar

```sh
git clone https://github.com/kaiqueolvira/maktubar ~/.claude/skills/maktubar
```

No Windows (PowerShell):

```powershell
git clone https://github.com/kaiqueolvira/maktubar "$HOME\.claude\skills\maktubar"
```

Depois é só pedir no Claude Code, dentro do projeto: **"maktuba esse app"**, "aplica o Maktub", "converte pro Maktub"
ou "quanto Maktub está essa tela?".

## O que vem

| Pasta | O que tem |
|---|---|
| `SKILL.md` | O fluxo: entender o app, fundação, estrutura, componentes, tela de Tema, ciclo da régua e entrega |
| `references/criterios.md` | A régua de 0 a 100 em 16 seções |
| `references/componentes.md` | Medidas de cada componente e a marcação web |
| `references/tema.md` | Paletas, tons, cor do sistema por plataforma, fundo vivo e eventos |
| `references/plataformas.md` | Web (Tailwind, shadcn/ui, MUI, Bootstrap...), SwiftUI, Compose, Rust/Slint, Flutter, Figma |
| `assets/web/` | Kit web pronto: tokens, CSS de todos os componentes, motor de tema, painel de Tema, fundo vivo, G2 e `exemplo.html` |
| `assets/tokens/` | Tokens pra Swift, Kotlin, Rust, Tailwind e JSON (W3C Design Tokens 2025.10) |
| `scripts/checar.py` | Acha no código o que tira ponto na régua (hex solto, degradê em sRGB, canto sem G2, ícone de outra biblioteca...) |
| `scripts/gerar_paletas.py` | Gera as 19 paletas e os 14 tons pra Swift, Kotlin, Rust, Dart ou CSS |

Ver o exemplo:

```sh
python -m http.server 4344 --directory assets/web
# abra http://localhost:4344/exemplo.html
```

Conferir um projeto:

```sh
python scripts/checar.py caminho/do/app
```

Requisitos: Python 3.9+ (sem dependências) pros scripts. O kit web usa ES modules e `import ... with { type: "json" }`
(navegadores atuais, Vite, esbuild, Webpack 5).

## O Maktub em poucas regras

- **Vidro só no que flutua, sólido no conteúdo.** Vidro Terminal: superfície a 80/88/94%, blur 2/4/8, borda na cor
  principal a 50%, brilho de 28 px e linhas de CRT.
- **Catppuccin**: Mocha no escuro e Latte no claro, seguindo o sistema; a **cor do sistema** vira a principal (ajustada
  pra 4,5:1); sem ela, Sky.
- **Canto contínuo G2 em tudo**, pílulas e círculos também; canto de dentro = canto de fora − vão.
- **Selecionado = ícone cheio + negrito.** Ícone sempre na cor do texto ao lado.
- **Anel de vidro** no hover e no foco, na cor do controle; o controle não se mexe.
- **Botão gel** no primário; **caixa Terminal** tracejada em nota e alerta; **etiqueta Mono**.
- **Todo degradê em OKLCH.** Mola suave de 420 ms em tudo que se toca.
- **Fundo vivo** (lava, bolhas ou LCD) que reage: verde no sucesso, vermelho no erro, amarelo na atenção.
- **Alma de terminal**: barra de status vim, Prompt "mk>", cursor em barra fina, números em Mono.

## Licença

MIT (veja `LICENSE`). As cores das paletas vêm do [Catppuccin](https://github.com/catppuccin/catppuccin) (MIT) e dos
temas citados em `NOTICE.md`. A Ubuntu Sans e os ícones Phosphor não vêm no pacote: o exemplo carrega os dois de CDN.
