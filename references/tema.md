# Tema do Maktub: o que a pessoa escolhe e como o app aplica

Todo app maktubado tem uma tela (ou painel) **Tema** com quatro escolhas. Na web, `assets/web/painel-tema.js` já
monta esse painel; em app nativo, faça a mesma tela com os componentes do Maktub.

## As quatro escolhas

| Escolha | Opções | Padrão |
|---|---|---|
| **Paleta** | Automático + 19 paletas em 3 grupos (abaixo) | **Automático**: Catppuccin Mocha quando o sistema está no escuro, Latte no claro, trocando na hora |
| **Cor principal** | Cor do sistema, 14 tons do Catppuccin, qualquer cor | **Cor do sistema**; sem ela, **Sky** (`#89DCEB` no escuro, `#006EAB` no claro) |
| **Fundo vivo** | Lava, Bolhas, LCD | **Lava** (LCD entra sozinho no modo economia) |
| **Cor do fundo** | Igual à principal, cor do sistema, qualquer cor | **Igual à principal** |

Mais um botão **Restaurar**, que volta tudo pro padrão. A escolha fica guardada no aparelho (na web, `localStorage`
`mk-tema`; no nativo, `UserDefaults` / DataStore / arquivo de config) e vale na hora, sem reiniciar.

### Paletas (`assets/web/paletas.json`)

- **Oficiais · Catppuccin**: Mocha, Macchiato, Frappé (escuras) e Latte (clara).
- **Extras**: Ubuntu (berinjela com laranja), Aero claro, Fósforo (verde de terminal).
- **Temas do VS Code**: Dracula, One Dark Pro, Nord, Gruvbox, Tokyo Night, Solarized Dark e Light, GitHub Dark e
  Light, Monokai, Night Owl, Rosé Pine.

Cada paleta tem os 14 tokens: `bg`, `surf`, `surf2`, `ink`, `mute`, `accent`, `on`, `acc2`, `acc3`, `base`, `line`,
`ok`, `err`, `warn`, mais `sc` (dark ou light). Na web viram `--bg`, `--surf`... e `--on-accent`.

### Tons de cor principal (`accents` no mesmo JSON)

Rosewater, Flamingo, Pink, Mauve, Red, Maroon, Peach, Yellow, Green, Teal, Sky, Sapphire, Blue e Lavender. Cada tom tem
a versão `dark` (a do Mocha) e a `light` (escurecida até passar de 4,5:1 no Latte). Um tom escolhido vale pras paletas
claras e escuras, cada uma com a sua versão.

### Regras da cor principal

- **Cor do sistema** quando o aparelho tem uma (tabela abaixo). Ela é **ajustada pra ficar legível**: clareia nas
  paletas escuras e escurece nas claras, em passos de 4%, até passar de 4,5:1 contra o fundo e as superfícies; e o
  texto em cima dela (branco ou `#1A1625`, o que der mais contraste) também passa de 4,5:1. O `theme.js` faz isso em
  `SYS.fit`; no nativo, repita a conta.
- Atualiza sozinha quando a pessoa troca a cor no sistema.
- O texto em cima da principal (`on-accent`) é escolhido pela cor: branco ou `#1A1625`.
- Paleta escolhida que não é do Catppuccin, sem tom escolhido: usa a principal da própria paleta.

| Onde | De onde vem a cor do sistema | Sem ela |
|---|---|---|
| Android 12+ | `dynamicDarkColorScheme(context).primary` / `dynamicLightColorScheme(context).primary` | Sky |
| Windows 10 e 11 | `UISettings().GetColorValue(UIColorType::Accent)`, ouvindo `ColorValuesChanged` | — |
| Mac | `NSColor.controlAccentColor`, ouvindo `NSSystemColorsDidChangeNotification` | — |
| Linux (GNOME 47+) | portal `org.freedesktop.appearance`, chave `accent-color` | Sky |
| iPhone e iPad | não existe | sempre Sky |
| Web | cor CSS `AccentColor` (o Chrome devolve `#0075FF` fixo quando esconde a cor: conta como "sem cor") | Sky |

## Fundo vivo e eventos

- **Lava** (padrão): metaballs em WebGL com até 3 cores vizinhas da cor do fundo, atrás de vidro jateado.
- **Bolhas**: bolhas de sabão subindo, com raios de sol de cima.
- **LCD**: só linhas de CRT sobre um degradê da cor do fundo, parado. Entra sozinho com bateria em 20% ou menos fora
  da tomada, ou no modo economia do sistema, e volta quando sai.
- **Eventos**: `mkEvent("ok" | "err" | "warn")` pinta o fundo de verde, vermelho ou amarelo por 2,4 s. Chame quando
  algo dá certo (salvou, enviou), dá errado ou pede atenção.
- Com **reduzir transparência**, o vidro vira sólido e o fundo para; com **movimento reduzido**, o fundo não anima.

## Troca de tema

As cores cruzam em 300 ms (na web, `document.startViewTransition`, que o `theme.js` já usa) em vez de piscar. Na web,
ponha o script curto do `exemplo.html` no `<head>` pra aplicar o tema salvo antes de pintar.

## Na web, em código

```js
import { set, reset, state, pal, accentFor, mkEvent } from "./theme.js";
set({ p: "nord" });            // paleta ("auto" = segue o sistema)
set({ accN: "mauve" });        // tom do Catppuccin
set({ acc: "#FF8800" });       // qualquer cor
set({ acc: null, accN: null }); // volta pra cor do sistema
set({ w: "bolhas" });          // "lava" | "bolhas" | "crt"
set({ wc: "sys" });            // cor do fundo: null (igual à principal) | "sys" | "#RRGGBB"
mkEvent("ok");
window.addEventListener("mk:theme", (e) => console.log(e.detail.pal, e.detail.accent));
```

## No nativo

Gere as 19 paletas e os 14 tons com `scripts/gerar_paletas.py` (swift, kotlin, rust ou dart) e guarde a escolha
(`paleta`, `tom`, `corLivre`, `fundo`, `corDoFundo`). Monte o tema assim:

1. Paleta = a escolhida, ou Mocha/Latte pelo modo do sistema quando for Automático.
2. Principal = cor livre › tom (versão dark ou light pela paleta) › cor do sistema ajustada › principal da paleta
   (fora do Catppuccin) › Sky.
3. `on-accent` = branco ou `#1A1625`, o que der mais contraste com a principal.
4. Publique isso num objeto observável (SwiftUI `@Observable`/`EnvironmentValues`, Compose `CompositionLocal`,
   Slint `global`, Flutter `InheritedWidget`/`ThemeExtension`) e leia as cores só dele.
