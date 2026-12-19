#!/usr/bin/env python3
"""Confere no código o que dá pra ver sem abrir o app: a parte automática da régua do Maktub.

    python scripts/checar.py caminho/do/app [--json] [--ignorar pasta1,pasta2]

Acusa, com arquivo e linha, e diz de qual seção da régua (references/criterios.md) cada achado tira ponto:
- hex solto fora dos arquivos de tokens (6. Segue o tema)
- degradê ou mistura de cor sem "in oklch" (6. Segue o tema)
- canto que não é G2: CSS sem corner-shape, SwiftUI sem .continuous, Compose com RoundedCornerShape/CircleShape (8. Cantos)
- ícones de outra biblioteca no lugar do Phosphor (5. Ícones)
- fonte fora da Ubuntu Sans / Ubuntu Sans Mono (7. Tipografia)
- outline: none sem :focus-visible no arquivo (11. Anel de vidro)
- blur de vidro fora de 2, 4 e 8 px (2. Vidro Terminal)
- barra colorida na esquerda (border-left grossa) em nota ou alerta (12. Nota, alerta e etiqueta)
- projeto sem prefers-reduced-motion (13. Movimento)

O que o script não vê (material de cada peça, alinhamento, contraste de verdade, movimento) vem do print no Mocha e no
Latte. Uma linha com "mk-ok" num comentário é exceção consciente e não conta. Sai com código 1 se achou alguma coisa, pra usar em CI.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

EXT = {".css", ".scss", ".sass", ".less", ".html", ".htm", ".vue", ".svelte", ".astro", ".js", ".jsx", ".ts", ".tsx",
       ".mjs", ".swift", ".kt", ".kts", ".dart", ".rs", ".slint", ".xaml", ".axaml", ".qml"}
PULA = {"node_modules", ".git", "dist", "build", "out", ".next", ".nuxt", ".svelte-kit", "target", "vendor", "Pods",
        ".gradle", ".dart_tool", "coverage", ".turbo", ".cache", "public/tokens"}
# arquivos que podem ter hex: os de tokens e paletas
TOKENS = re.compile(r"(tokens?|maktub|paletas?|palette|theme\.json|colors?\.(json|ts|js))", re.I)

HEX = re.compile(r"(?<![\w&/])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")
HEX_OK = {"#fff", "#ffffff", "#000", "#000000", "#fff8", "#0000", "#ffffff00", "#00000000", "#1a1625"}
GRAD = re.compile(r"\b(linear|radial|conic|repeating-linear|repeating-radial)-gradient\(\s*([^;{}]{0,80})", re.I)
MIX = re.compile(r"color-mix\(\s*in\s+([a-z-]+)", re.I)
ICONES = re.compile(r"(lucide|heroicons|@mui/icons-material|react-icons|font-?awesome|fontawesome|material-symbols|"
                    r"material-icons|bootstrap-icons|feather-icons|tabler-icons|@iconify|ionicons|remixicon|"
                    r"Image\(systemName:|Icons\.(Default|Filled|Outlined|Rounded|Sharp)\.|Icons\.[a-z_]+\b(?=.*flutter)|CupertinoIcons\.)", re.I)
FONTE = re.compile(r"font-family\s*:\s*([^;}{]+)", re.I)
FONTE_OK = re.compile(r"(var\(--(sans|mono|font)|Ubuntu Sans|inherit|initial|unset|monospace|system-ui|ui-monospace)", re.I)
OUTLINE = re.compile(r"outline\s*:\s*(none|0)\b", re.I)
BLUR = re.compile(r"backdrop-filter\s*:\s*blur\(\s*([\d.]+)px", re.I)
BARRA = re.compile(r"border-left\s*:\s*([3-9]|\d{2,})px\s+solid", re.I)
SWIFT_CANTO = re.compile(r"(RoundedRectangle\(cornerRadius:[^)]*\)|\.cornerRadius\(|\bCircle\(\)|\bCapsule\(\))")
KT_CANTO = re.compile(r"\b(RoundedCornerShape\(|CircleShape\b)")
CSS_RAIO = re.compile(r"border-radius\s*:", re.I)


def arquivos(raiz, ignorar):
    for p in raiz.rglob("*"):
        if not p.is_file() or p.suffix.lower() not in EXT:
            continue
        rel = p.relative_to(raiz).as_posix()
        if any(part in PULA for part in p.relative_to(raiz).parts) or any(rel.startswith(i) for i in ignorar):
            continue
        if p.name.endswith((".min.js", ".min.css", ".d.ts")):
            continue
        yield p, rel


def checar(raiz, ignorar=()):
    achados = []
    tem_corner = tem_reduzido = tem_css = False
    add = lambda rel, n, sec, msg, trecho: achados.append({"arquivo": rel, "linha": n, "secao": sec, "achado": msg, "trecho": trecho.strip()[:140]})

    for p, rel in arquivos(raiz, ignorar):
        try:
            txt = p.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        suf = p.suffix.lower()
        web = suf not in {".swift", ".kt", ".kts", ".dart", ".rs", ".slint", ".xaml", ".axaml", ".qml"}
        if web and ("border-radius" in txt or "{" in txt):
            tem_css = tem_css or bool(CSS_RAIO.search(txt))
        tem_corner = tem_corner or "corner-shape" in txt
        tem_reduzido = tem_reduzido or "prefers-reduced-motion" in txt or "accessibilityReduceMotion" in txt or "areAnimationsEnabled" in txt.lower()
        eh_token = bool(TOKENS.search(p.name))
        tem_focus = ":focus-visible" in txt

        for n, linha in enumerate(txt.splitlines(), 1):
            s = linha.strip()
            if "mk-ok" in linha:  # exceção consciente: "// mk-ok" ou "/* mk-ok */" na linha
                continue
            if s.startswith(("//", "/*", "*", "#!", "<!--")) and "gradient" not in s:
                continue
            if not eh_token:
                for m in HEX.finditer(linha):
                    if m.group(0).lower() not in HEX_OK and not re.search(r"(href|src|url)\s*=?\s*[\"'(][^\"')]*" + re.escape(m.group(0)), linha):
                        add(rel, n, "6. Segue o tema", f"cor solta {m.group(0)}: use um token da paleta", linha)
            for m in GRAD.finditer(linha):
                if "in oklch" not in m.group(2).lower():
                    add(rel, n, "6. Segue o tema", "degradê sem 'in oklch' (em sRGB o meio fica cinza)", linha)
            for m in MIX.finditer(linha):
                if m.group(1).lower() != "oklch":
                    add(rel, n, "6. Segue o tema", f"color-mix em {m.group(1)}: use 'in oklch'", linha)
            if ICONES.search(linha):
                add(rel, n, "5. Ícones", "ícone de outra biblioteca: troque pelo Phosphor (regular, negrito ou cheio)", linha)
            for m in FONTE.finditer(linha):
                if not FONTE_OK.search(m.group(1)):
                    add(rel, n, "7. Tipografia", f"fonte {m.group(1).strip()[:40]}: use var(--sans) ou var(--mono)", linha)
            if OUTLINE.search(linha) and not tem_focus:
                add(rel, n, "11. Anel de vidro", "outline: none sem :focus-visible no arquivo: o foco do teclado some", linha)
            for m in BLUR.finditer(linha):
                if float(m.group(1)) not in (2, 4, 8) and "lava" not in linha and "bubl" not in linha:
                    add(rel, n, "2. Vidro Terminal", f"blur de {m.group(1)} px: o vidro usa 2, 4 ou 8", linha)
            if BARRA.search(linha):
                add(rel, n, "12. Nota, alerta e etiqueta", "barra grossa na esquerda: nota e alerta usam a caixa Terminal tracejada", linha)
            if suf == ".swift":
                for m in SWIFT_CANTO.finditer(linha):
                    if ".continuous" not in linha:
                        add(rel, n, "8. Cantos G2", f"{m.group(0)[:30]} sem .continuous: use Mk.shape(...) ou style: .continuous", linha)
            if suf in {".kt", ".kts"} and KT_CANTO.search(linha):
                add(rel, n, "8. Cantos G2", "RoundedCornerShape/CircleShape: use MkCornerShape(...)", linha)

    if tem_css and not tem_corner:
        add("(projeto)", 0, "8. Cantos G2", "nenhum corner-shape no CSS: inclua o maktub.css ou ':where(*) { corner-shape: var(--corner) }'", "")
    if not tem_reduzido:
        add("(projeto)", 0, "13. Movimento", "nada respeita o movimento reduzido (prefers-reduced-motion)", "")
    return achados


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    a = sys.argv[1:]
    if not a or a[0] in {"-h", "--help"}:
        print(__doc__)
        sys.exit(0)
    raiz = Path(a[0]).resolve()
    ignorar = a[a.index("--ignorar") + 1].split(",") if "--ignorar" in a else []
    achados = checar(raiz, ignorar)
    if "--json" in a:
        print(json.dumps(achados, ensure_ascii=False, indent=1))
    else:
        for x in achados:
            onde = f"{x['arquivo']}:{x['linha']}" if x["linha"] else x["arquivo"]
            print(f"[{x['secao']}] {onde}  {x['achado']}")
            if x["trecho"]:
                print(f"    {x['trecho']}")
        print()
        cont = Counter(x["secao"] for x in achados)
        if not achados:
            print("Nada no código tira ponto. Falta a parte do print (Mocha e Latte).")
        else:
            print(f"{len(achados)} achados:")
            for sec, q in sorted(cont.items(), key=lambda kv: int(kv[0].split(".")[0])):
                print(f"  {sec}: {q}")
    sys.exit(1 if achados else 0)


if __name__ == "__main__":
    main()
