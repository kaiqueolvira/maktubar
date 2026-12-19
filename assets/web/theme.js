// Motor de tema do Maktub no site: paleta, cor principal, cor do fundo, fundo vivo, eventos e modo economia.
// Padrão: Mocha no escuro e Latte no claro (segue o sistema), cor principal = cor do sistema ou Sky, fundo = lava.
import THEME from "./paletas.json" with { type: "json" };

const root = document.documentElement;
const KEY = "mk-tema";
const VARS_KEY = "mk-tema-vars";
export const PALS = { ...THEME.palettes };
/* paletas criadas no Criador de paleta: ficam neste navegador */
const MINE_KEY = "mk-tema-pals";
export const MINE_GROUP = "Minhas paletas"; // chave interna (fica salva junto da paleta); o nome na tela é MINE_LABEL
export const MINE_LABEL = root.lang === "en" ? "My palettes" : "Minhas paletas";
const CK = ["bg", "surf", "surf2", "ink", "mute", "accent", "on", "acc2", "acc3", "base", "line", "ok", "err", "warn"];
const validPal = (p) => p && typeof p.n === "string" && (p.sc === "dark" || p.sc === "light") && CK.every((k) => typeof p[k] === "string" && /^(#[0-9a-f]{6}|rgba\([\d.,\s]+\))$/i.test(p[k]));
export const minePals = () => { try { const o = JSON.parse(localStorage.getItem(MINE_KEY) || "{}"); return Object.fromEntries(Object.entries(o).filter(([id, p]) => /^meu-[a-z0-9-]+$/.test(id) && validPal(p))); } catch { return {}; } };
for (const [id, p] of Object.entries(minePals())) PALS[id] = { ...p, grp: MINE_GROUP };
export function savePalette(id, p) {
  const all = minePals(); all[id] = { ...p, grp: MINE_GROUP };
  localStorage.setItem(MINE_KEY, JSON.stringify(all));
  PALS[id] = all[id];
  window.dispatchEvent(new CustomEvent("mk:palettes"));
}
export function removePalette(id) {
  const all = minePals(); delete all[id];
  localStorage.setItem(MINE_KEY, JSON.stringify(all));
  delete PALS[id];
  if (state.p === id) state.p = "auto";
  window.dispatchEvent(new CustomEvent("mk:palettes"));
  apply();
}
export const ACCENTS = THEME.accents;

/* ---------- contraste ---------- */
const rgb = (h) => { h = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
const lin = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (h) => { const c = rgb(h).map(lin); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hx = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hx(x.map((v, i) => v + (y[i] - v) * t)); };
/* texto em cima de uma cor: o que der mais contraste, branco ou quase preto */
export const onFor = (h) => { const Y = lum(h); return 1.05 / (Y + 0.05) >= (Y + 0.05) / 0.0595 ? "#FFFFFF" : "#1A1625"; };

/* ---------- cor do sistema (Android 12+, Windows, Mac, GNOME; no navegador, AccentColor) ---------- */
export const SYS = (() => {
  const read = () => {
    if (!window.CSS?.supports?.("color", "AccentColor")) return null;
    const e = document.createElement("i");
    e.style.cssText = "color:AccentColor;display:none";
    document.body.appendChild(e);
    const m = getComputedStyle(e).color.match(/[\d.]+/g);
    e.remove();
    if (!m || m.length < 3) return null;
    const c = hx(m.slice(0, 3).map((v) => v / 255));
    return c === "#0075FF" ? null : c; // mk-ok: azul fixo do Chrome quando ele esconde a cor de verdade
  };
  const ok = (o, bgs) => Math.min(...bgs.map((b) => contrast(o, b))) >= 4.5 && Math.max(contrast(o, "#FFFFFF"), contrast(o, "#1A1625")) >= 4.5;
  /* deixa legível: clareia no tema escuro e escurece no claro até 4,5:1, e o texto em cima também passa */
  const fit = (c, bgs) => {
    const pole = contrast("#FFFFFF", bgs[0]) > contrast("#000000", bgs[0]) ? "#FFFFFF" : "#000000";
    let o = c;
    for (let t = 0.04; t <= 1.001 && !ok(o, bgs); t += 0.04) o = mix(c, pole, t);
    return o;
  };
  return { read, fit, color: null };
})();

/* ---------- estado ---------- */
const DEFAULT = { p: "auto", acc: null, accN: null, w: "lava", wc: null };
export const state = { ...DEFAULT };
try {
  const d = JSON.parse(localStorage.getItem(KEY) || "null");
  if (d) {
    if (d.p === "auto" || PALS[d.p]) state.p = d.p;
    if (/^#[0-9a-f]{6}$/i.test(d.acc || "")) state.acc = d.acc;
    if (ACCENTS.some((a) => a.id === d.accN)) state.accN = d.accN;
    if (["lava", "bolhas", "crt"].includes(d.w)) state.w = d.w;
    if (/^#[0-9a-f]{6}$/i.test(d.wc || "") || d.wc === "sys") state.wc = d.wc;
  }
} catch {}

const mqDark = matchMedia("(prefers-color-scheme: dark)");
let saver = false;
export const palId = () => (state.p === "auto" ? (mqDark.matches ? "mocha" : "latte") : state.p);
export const pal = () => PALS[palId()];
/* paleta própria sem cor escolhida usa a principal dela, não a do sistema */
export const sysOn = (p = pal()) => !state.acc && !state.accN && !!SYS.color && p.grp !== MINE_GROUP;
export const isCatppuccin = (p) => p.grp.startsWith("Oficiais");
/* nome do tom do Catppuccin em uso (null quando é cor livre, do sistema ou da paleta) */
export const accName = (p = pal()) => (state.acc || sysOn(p) ? null : state.accN || (isCatppuccin(p) ? "sky" : null));
export const accentFor = (p = pal()) => {
  if (state.acc) return state.acc;
  if (sysOn(p)) return SYS.fit(SYS.color, [p.bg, p.surf]);
  const n = accName(p);
  if (!n) return p.accent;
  const a = ACCENTS.find((x) => x.id === n);
  return p.sc === "light" ? a.light : a.dark;
};
export const wallMode = () => (saver ? "crt" : state.w);
export const isSaver = () => saver;

const COLOR_KEYS = ["bg", "surf", "surf2", "ink", "mute", "line", "base", "acc2", "acc3", "ok", "err", "warn"];
export function apply() {
  const p = pal();
  const vars = {};
  COLOR_KEYS.forEach((k) => (vars["--" + k] = p[k]));
  const a = accentFor(p);
  vars["--accent"] = a;
  vars["--on-accent"] = a === p.accent ? p.on : onFor(a);
  const wc = state.wc === "sys" ? SYS.color : state.wc;
  if (wc) vars["--wcol"] = wc; else root.style.removeProperty("--wcol");
  for (const k in vars) root.style.setProperty(k, vars[k]);
  root.style.colorScheme = p.sc;
  root.dataset.scheme = p.sc;
  const w = wallMode();
  root.classList.remove("w-lava", "w-bolhas", "w-crt");
  root.classList.add("w-" + w);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    localStorage.setItem(VARS_KEY, JSON.stringify({ v: vars, sc: p.sc, w, auto: state.p === "auto" }));
  } catch {}
  window.dispatchEvent(new CustomEvent("mk:theme", { detail: { pal: p, accent: a } }));
}
// troca de tema feita pela pessoa: as cores cruzam (view transition) em vez de piscar
let vtT = 0;
export function set(patch) {
  const go = () => { Object.assign(state, patch); apply(); };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches || Date.now() - vtT < 400) return go();
  vtT = Date.now();
  const r = document.documentElement; r.dataset.vt = "tema";
  document.startViewTransition(go).finished.finally(() => delete r.dataset.vt);
}
export function reset() { Object.assign(state, DEFAULT); apply(); }

/* ---------- eventos: o fundo fica verde, vermelho ou amarelo por 2,4 s e volta ---------- */
let evT;
window.lavaEvent = 0;
export function mkEvent(kind) {
  const c = pal()[kind] || "#22C55E"; // mk-ok: paleta sem a cor de estado
  root.style.setProperty("--wacc", c);
  window.lavaEvent = performance.now() + 3600;
  clearTimeout(evT);
  evT = setTimeout(() => root.style.removeProperty("--wacc"), 2400);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".wall").forEach((w) => {
    let f = w.querySelector(":scope>.evf");
    if (!f) { f = document.createElement("div"); f.className = "evf"; w.prepend(f); }
    f.style.setProperty("--evc", c + "66");
    f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }], { duration: 1600, easing: "ease-out" });
  });
}

/* ---------- início ---------- */
SYS.color = SYS.read();
apply();
mqDark.addEventListener("change", () => state.p === "auto" && apply());
const recheck = () => { const c = SYS.read(); if (c !== SYS.color) { SYS.color = c; apply(); } };
addEventListener("focus", recheck);
document.addEventListener("visibilitychange", recheck);
/* modo economia: bateria em 20% ou menos e fora da tomada, o fundo vira o LCD (que não anima) */
navigator.getBattery?.().then((b) => {
  const u = () => { const v = !b.charging && b.level <= 0.2; if (v !== saver) { saver = v; apply(); } };
  u();
  b.addEventListener("levelchange", u);
  b.addEventListener("chargingchange", u);
}).catch(() => {});
