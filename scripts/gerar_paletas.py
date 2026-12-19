#!/usr/bin/env python3
"""Gera as 19 paletas e os 14 tons de cor principal do Maktub pra apps nativos.

Lê assets/web/paletas.json (a mesma fonte do theme.js da web) e escreve um arquivo por linguagem,
que completa os tokens de assets/tokens/ (que só trazem Mocha e Latte):

    python scripts/gerar_paletas.py swift  saida/MkPaletas.swift
    python scripts/gerar_paletas.py kotlin saida/MkPaletas.kt [--pacote com.exemplo.ui]
    python scripts/gerar_paletas.py rust   saida/paletas.rs
    python scripts/gerar_paletas.py dart   saida/mk_paletas.dart
    python scripts/gerar_paletas.py css    saida/paletas.css   (uma regra [data-mk-pal="id"] por paleta, pra web sem JS)

Swift, Kotlin e Rust usam o tipo de paleta de assets/tokens/maktub.{swift,kt,rs} (MkPalette / Palette).
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent.parent
CHAVES = ["bg", "surf", "surf2", "ink", "mute", "accent", "on", "acc2", "acc3", "base", "line", "ok", "err", "warn"]


def rgba(v):
    v = v.strip()
    m = re.fullmatch(r"#([0-9a-fA-F]{6})", v)
    if m:
        n = int(m.group(1), 16)
        return (n >> 16 & 255, n >> 8 & 255, n & 255, 1.0)
    m = re.fullmatch(r"rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)", v)
    if m:
        return (int(float(m.group(1))), int(float(m.group(2))), int(float(m.group(3))), float(m.group(4)))
    raise ValueError(f"cor que não entendi: {v}")


def ident(i, estilo):
    partes = re.split(r"[^a-zA-Z0-9]+", i)
    if estilo == "camel":
        return partes[0] + "".join(p.capitalize() for p in partes[1:])
    if estilo == "upper":
        return "_".join(p.upper() for p in partes)
    if estilo == "pascal":
        return "".join(p.capitalize() for p in partes)
    return i


def swift(d):
    c = lambda v: (lambda r, g, b, a: f"Color(red: {r/255:.3f}, green: {g/255:.3f}, blue: {b/255:.3f}" + (f", opacity: {a:.2f})" if a < 1 else ")"))(*rgba(v))
    o = ["// Maktub: as 19 paletas e os 14 tons. Gerado por scripts/gerar_paletas.py. Precisa do maktub.swift.", "import SwiftUI", "",
         "public struct MkPaletaInfo: Sendable, Identifiable { public let id: String; public let nome: String; public let grupo: String; public let escura: Bool; public let cores: MkPalette }",
         "public struct MkTom: Sendable, Identifiable { public let id: String; public let nome: String; public let escuro: Color; public let claro: Color }", "",
         "public enum MkPaletas {", "    public static let todas: [MkPaletaInfo] = ["]
    for i, p in d["palettes"].items():
        cores = ", ".join(f"{k}: {c(p[k])}" for k in CHAVES)
        o.append(f'        MkPaletaInfo(id: "{i}", nome: "{p["n"]}", grupo: "{p["grp"]}", escura: {str(p["sc"] == "dark").lower()}, cores: MkPalette({cores})),')
    o += ["    ]", "    public static let tons: [MkTom] = ["]
    for a in d["accents"]:
        o.append(f'        MkTom(id: "{a["id"]}", nome: "{a["n"]}", escuro: {c(a["dark"])}, claro: {c(a["light"])}),')
    o += ["    ]", '    public static func paleta(_ id: String) -> MkPaletaInfo? { todas.first { $0.id == id } }', "}", ""]
    return "\n".join(o)


def kotlin(d, pacote):
    c = lambda v: (lambda r, g, b, a: f"Color(0x{round(a*255):02X}{r:02X}{g:02X}{b:02X})")(*rgba(v))
    o = ["// Maktub: as 19 paletas e os 14 tons. Gerado por scripts/gerar_paletas.py. Precisa do maktub.kt."]
    if pacote:
        o.append(f"package {pacote}")
    o += ["", "import androidx.compose.ui.graphics.Color", "",
          "data class MkPaletaInfo(val id: String, val nome: String, val grupo: String, val escura: Boolean, val cores: MkPalette)",
          "data class MkTom(val id: String, val nome: String, val escuro: Color, val claro: Color)", "",
          "object MkPaletas {", "    val todas = listOf("]
    for i, p in d["palettes"].items():
        cores = ", ".join(f"{k} = {c(p[k])}" for k in CHAVES)
        o.append(f'        MkPaletaInfo("{i}", "{p["n"]}", "{p["grp"]}", {str(p["sc"] == "dark").lower()}, MkPalette({cores})),')
    o += ["    )", "    val tons = listOf("]
    for a in d["accents"]:
        o.append(f'        MkTom("{a["id"]}", "{a["n"]}", {c(a["dark"])}, {c(a["light"])}),')
    o += ["    )", "    fun paleta(id: String) = todas.firstOrNull { it.id == id }", "}", ""]
    return "\n".join(o)


def rust(d):
    c = lambda v: (lambda r, g, b, a: f"Rgba({r}, {g}, {b}, {round(a*255)})")(*rgba(v))
    o = ["// Maktub: as 19 paletas e os 14 tons. Gerado por scripts/gerar_paletas.py. Precisa do maktub.rs (Rgba, Palette).",
         "use super::maktub::{Palette, Rgba};", "",
         "pub struct PaletaInfo { pub id: &'static str, pub nome: &'static str, pub grupo: &'static str, pub escura: bool, pub cores: Palette }",
         "pub struct Tom { pub id: &'static str, pub nome: &'static str, pub escuro: Rgba, pub claro: Rgba }", "",
         "pub const PALETAS: &[PaletaInfo] = &["]
    for i, p in d["palettes"].items():
        cores = ", ".join(f"{k}: {c(p[k])}" for k in CHAVES)
        o.append(f'    PaletaInfo {{ id: "{i}", nome: "{p["n"]}", grupo: "{p["grp"]}", escura: {str(p["sc"] == "dark").lower()}, cores: Palette {{ {cores} }} }},')
    o += ["];", "", "pub const TONS: &[Tom] = &["]
    for a in d["accents"]:
        o.append(f'    Tom {{ id: "{a["id"]}", nome: "{a["n"]}", escuro: {c(a["dark"])}, claro: {c(a["light"])} }},')
    o += ["];", "", "pub fn paleta(id: &str) -> Option<&'static PaletaInfo> { PALETAS.iter().find(|p| p.id == id) }", ""]
    return "\n".join(o)


def dart(d):
    c = lambda v: (lambda r, g, b, a: f"Color(0x{round(a*255):02X}{r:02X}{g:02X}{b:02X})")(*rgba(v))
    o = ["// Maktub: as 19 paletas e os 14 tons. Gerado por scripts/gerar_paletas.py.", "import 'package:flutter/widgets.dart';", "",
         "class MkPalette {", "  const MkPalette({" + ", ".join(f"required this.{k}" for k in CHAVES) + "});",
         "  final Color " + ", ".join(CHAVES) + ";", "}", "",
         "class MkPaletaInfo {", "  const MkPaletaInfo(this.id, this.nome, this.grupo, this.escura, this.cores);",
         "  final String id, nome, grupo;", "  final bool escura;", "  final MkPalette cores;", "}", "",
         "class MkTom {", "  const MkTom(this.id, this.nome, this.escuro, this.claro);", "  final String id, nome;", "  final Color escuro, claro;", "}", "",
         "const mkPaletas = <MkPaletaInfo>["]
    for i, p in d["palettes"].items():
        cores = ", ".join(f"{k}: {c(p[k])}" for k in CHAVES)
        o.append(f'  MkPaletaInfo("{i}", "{p["n"]}", "{p["grp"]}", {str(p["sc"] == "dark").lower()}, MkPalette({cores})),')
    o += ["];", "", "const mkTons = <MkTom>["]
    for a in d["accents"]:
        o.append(f'  MkTom("{a["id"]}", "{a["n"]}", {c(a["dark"])}, {c(a["light"])}),')
    o += ["];", ""]
    return "\n".join(o)


def css(d):
    o = ["/* Maktub: uma regra por paleta. Gerado por scripts/gerar_paletas.py. Use <html data-mk-pal=\"nord\">. */"]
    for i, p in d["palettes"].items():
        corpo = "; ".join(f"--{k}: {p[k]}" for k in CHAVES if k != "on") + f"; --on-accent: {p['on']}; color-scheme: {p['sc']}"
        o.append(f':root[data-mk-pal="{i}"] {{ {corpo} }}')
    return "\n".join(o) + "\n"


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in {"swift", "kotlin", "rust", "dart", "css"}:
        print(__doc__)
        sys.exit(1)
    pacote = a[a.index("--pacote") + 1] if "--pacote" in a else ""
    d = json.loads((AQUI / "assets/web/paletas.json").read_text(encoding="utf-8"))
    txt = {"swift": lambda: swift(d), "kotlin": lambda: kotlin(d, pacote), "rust": lambda: rust(d), "dart": lambda: dart(d), "css": lambda: css(d)}[a[0]]()
    saida = Path(a[1])
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(txt, encoding="utf-8")
    print(f"{saida}: {len(d['palettes'])} paletas e {len(d['accents'])} tons")


if __name__ == "__main__":
    main()
