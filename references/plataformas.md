# Maktubar por plataforma

O jeito de trocar o visual muda com a stack. Ache a stack do app primeiro (`package.json`, `*.xcodeproj`,
`build.gradle`, `Cargo.toml`, `pubspec.yaml`...) e siga a seção dela.

## Web (HTML, React, Vue, Svelte, Angular, Astro, Electron, Tauri)

1. Copie `assets/web/` pra dentro do projeto (ex.: `src/maktub/`): `tokens.css`, `maktub.css`, `theme.js`,
   `paletas.json`, `painel-tema.js`, `walls.js`, `motion.js`, `g2.js` e, se quiser som, `sound.js`.
2. Fontes: Ubuntu Sans e Ubuntu Sans Mono (Google Fonts, `@fontsource/ubuntu-sans` ou arquivo local).
3. Ícones: `@phosphor-icons/web` (classes `ph`, `ph-bold`, `ph-fill`) ou `@phosphor-icons/react` / `@phosphor-icons/vue`
   (`weight="regular" | "bold" | "fill"`).
4. Importe `tokens.css` e `maktub.css` antes do CSS do app, e no ponto de entrada:
   `import "./maktub/theme.js"; import "./maktub/walls.js"; import "./maktub/motion.js"; import "./maktub/g2.js";`
   O `theme.js` importa o JSON com `with { type: "json" }` (Vite, esbuild, Webpack 5, Node e navegadores novos aceitam);
   numa ferramenta velha, troque por `import THEME from "./paletas.json"` ou um `fetch`.
5. Cole no `<head>` o script curto do `assets/web/exemplo.html` (tema salvo antes de pintar).
6. Ponha `class="wall"` no fundo do app e o layout em vidro e sólido (régua, seção 1).
7. Troque os componentes pelos do Maktub (classes em `references/componentes.md`). Em React/Vue, faça componentes finos
   que só renderizam essa marcação (`<Button variant="pri">` → `<button class="btn pri">`).
8. Tire a biblioteca de UI antiga ou sobreponha os tokens dela:

| Biblioteca | Como |
|---|---|
| **Tailwind 4** | `@import "./maktub/maktub.tailwind.css"` (está em `assets/tokens/`): classes `bg-mk-bg`, `text-mk-ink`, `rounded-mk corner-mk`. Tire cores fixas (`bg-blue-500`) |
| **Tailwind 3** | no `tailwind.config`, `colors: { mk: { bg: "var(--bg)", ink: "var(--ink)", ... } }`, `borderRadius: { mk: "var(--r)" }`, `fontFamily: { sans: "var(--sans)", mono: "var(--mono)" }` |
| **shadcn/ui** | aponte as variáveis dele pros tokens: `--background: var(--bg)`, `--foreground: var(--ink)`, `--card: var(--surf2)`, `--primary: var(--accent)`, `--primary-foreground: var(--on-accent)`, `--muted-foreground: var(--mute)`, `--border: var(--line)`, `--destructive: var(--err)`, `--radius: var(--r)` (sem `hsl()` em volta). Depois troque Lucide por Phosphor e ajuste cada componente pela tabela |
| **MUI** | `createTheme` com `palette` lendo `getComputedStyle` dos tokens a cada `mk:theme`, `shape.borderRadius: 8`, `typography.fontFamily: "Ubuntu Sans"`; troque `@mui/icons-material` por Phosphor |
| **Bootstrap** | `--bs-body-bg: var(--bg)`, `--bs-body-color: var(--ink)`, `--bs-primary: var(--accent)`, `--bs-border-radius: var(--r)`... e Phosphor no lugar de Bootstrap Icons |
| **Chakra, Mantine, Ant** | o tema deles apontando pra `var(--...)`; onde exigem hex, leia os tokens no `mk:theme` |

## iOS, iPadOS e Mac (SwiftUI)

- `assets/tokens/maktub.swift` (paleta, espaços, raios, `Mk.shape`, `Mk.spring`) + `MkPaletas.swift` gerado
  (`python scripts/gerar_paletas.py swift ...`).
- **Canto**: `Mk.shape(r)` ou `RoundedRectangle(cornerRadius: r, style: .continuous)`; `Capsule(style: .continuous)`.
  Nada de `.cornerRadius()` nem `Circle()` em controle.
- **Vidro Terminal**: `.background(.ultraThinMaterial)` não serve (é a vibrância da Apple). Use a superfície da paleta
  na opacidade (80/88/94%) por cima de um `.blur` do fundo, borda `strokeBorder(accent.opacity(0.5), lineWidth: 1)`,
  `.shadow(color: accent.opacity(0.14), radius: 14)` e as linhas de CRT num `Canvas`. O Liquid Glass nativo só onde o
  sistema obriga.
- **Ícones**: PhosphorSwift (`Ph.house.regular`, `.bold`, `.fill`). Nada de SF Symbols nos controles do app.
- **Fonte**: Ubuntu Sans nos `Info.plist` / `UIAppFonts`, `Font.custom("Ubuntu Sans", size:)`.
- **Movimento**: `Mk.spring`; respeite `@Environment(\.accessibilityReduceMotion)`.
- **Mac**: cor do sistema em `NSColor.controlAccentColor`.

## Android (Jetpack Compose)

- `assets/tokens/maktub.kt` (`MkPalette`, `Mk`, `MkCornerShape`) + `MkPaletas.kt` gerado.
- **Canto**: `MkCornerShape(Mk.radiusM)` no `clip` e no `background`. Nada de `RoundedCornerShape` nem `CircleShape`.
- **Tema**: `CompositionLocalProvider(LocalMk provides paleta)`; se o app usa `MaterialTheme`, mapeie
  `colorScheme.primary = accent`, `background = bg`, `surface = surf`, `onSurface = ink`, `outline = line`,
  `error = err`, e `shapes` com `MkCornerShape`.
- **Cor do sistema**: `dynamicDarkColorScheme(context).primary` (Android 12+).
- **Ícones**: SVGs do Phosphor (`@phosphor-icons/core`) importados como Vector Asset, ou uma biblioteca Compose do
  Phosphor. Nada de `Icons.Default`.
- **Vidro**: `Modifier.blur` no fundo (Android 12+) com a superfície na opacidade; abaixo disso, sólido.
- **Toque**: 48 dp mínimo.

## Windows e Linux (Rust com Slint)

- `assets/tokens/maktub.rs` (`Palette`, `palette(dark)`, `corner_path(w, h, r)`) + `paletas.rs` gerado.
- **Canto**: `Path { commands: corner_path(...) }` no lugar de `border-radius`.
- Exporte a paleta num `global Mk { in-out property <color> accent; ... }` e atualize quando o tema mudar.
- Cor do sistema: crate `windows` (`UISettings`) no Windows e o portal `org.freedesktop.appearance` no Linux.

## Flutter

- `python scripts/gerar_paletas.py dart lib/maktub/mk_paletas.dart` e um `ThemeExtension<MkTema>` com as cores.
- `ThemeData(colorScheme: ColorScheme(primary: accent, surface: surf, onSurface: ink, error: err, ...),
  fontFamily: "Ubuntu Sans")`.
- **Canto**: o pacote `figma_squircle` (`SmoothRectangleBorder` com `cornerSmoothing: 0.6`) é o G2 do Maktub. O
  `ContinuousRectangleBorder` do Flutter também é contínuo, mas desenha o canto bem menor: se usar ele, aumente o raio
  até bater com o print (perto de 2×) e confira.
- **Ícones**: pacote `phosphor_flutter` (`PhosphorIconsRegular`, `PhosphorIconsBold`, `PhosphorIconsFill`).

## Figma ou FigCraft

Variáveis da paleta numa coleção com os 19 modos, raios numa coleção de medidas, **corner smoothing 60%** em todo
canto (pílula e círculo com raio = meia altura ÷ 1,6, porque 999 com smoothing não vira G2), estilos de texto
"Maktub/" e componentes com variantes de estado. A régua é a mesma.

## Outros (Qt, WPF, WinUI, GTK, terminal)

Leve os 14 tokens pro sistema de estilo da plataforma (QML `QtObject`, `ResourceDictionary`, CSS do GTK), troque os
ícones por SVG do Phosphor, use Ubuntu Sans e desenhe o canto G2 com um path (a conta do `corner_path` do Rust serve
em qualquer lugar). Num app de terminal (TUI), só as cores da paleta, Mono e a barra de status.
