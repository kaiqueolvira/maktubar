// Painel de tema do Maktub: paleta, cor principal, fundo vivo e cor do fundo.
// Uso: import { montarPainelTema } from "./painel-tema.js"; montarPainelTema(document.querySelector("#tema"));
// Precisa de tokens.css + maktub.css na página e do theme.js (que aplica e guarda a escolha no navegador).
import { PALS, ACCENTS, SYS, state, set, reset, pal, accName, sysOn } from "./theme.js";

const css = `
.mk-tema { display: grid; gap: 20px; max-width: 440px }
.mk-tema h3 { margin: 0 0 8px; font: 500 14px var(--sans); color: var(--mute) }
.mk-tema .sws { display: flex; flex-wrap: wrap; gap: 8px }
.mk-tema .sw { --ring: var(--c); width: 28px; height: 28px; border-radius: 50%; border: 0; padding: 0; cursor: pointer;
  background: var(--c); box-shadow: inset 0 1px 0 rgba(255,255,255,.35); outline: 2px solid transparent; outline-offset: 2px;
  transition: outline-color .2s, box-shadow .25s, transform var(--dur) var(--spring) }
.mk-tema .sw:is(:hover, :focus-visible, [aria-pressed=true]) { outline-color: var(--ring-c); box-shadow: inset 0 1px 0 rgba(255,255,255,.35), var(--ring-glow) }
.mk-tema .sw:active { transform: scale(.96) }
.mk-tema .sw.sys { background: conic-gradient(in oklch longer hue, #F38BA8, #F9E2AF, #A6E3A1, #89DCEB, #CBA6F7, #F38BA8) } /* mk-ok: arco-íris da cor do sistema */
.mk-tema .sw.livre { position: relative; display: grid; place-items: center; font-size: 16px; color: var(--ink); background: var(--c, var(--surf2)); box-shadow: inset 0 0 0 1px var(--line) }
.mk-tema .sw.livre[style*="--c"] i { display: none }
.mk-tema .sw.livre input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; border: 0; padding: 0 }
.mk-tema .acts { display: flex; justify-content: flex-end }
`;

const ESCURO = () => pal().sc === "dark";
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...kids.flat().filter((k) => k != null));
  return e;
};

export function montarPainelTema(alvo, { lang = document.documentElement.lang || "pt" } = {}) {
  const en = lang.startsWith("en");
  const T = en
    ? { pal: "Palette", auto: "Automatic (Mocha dark, Latte light)", acc: "Accent colour", sys: "System colour", livre: "Any colour", fundo: "Living background", lava: "Lava", bolhas: "Bubbles", lcd: "LCD", wc: "Background colour", igual: "Same as accent", reset: "Reset" }
    : { pal: "Paleta", auto: "Automático (Mocha no escuro, Latte no claro)", acc: "Cor principal", sys: "Cor do sistema", livre: "Qualquer cor", fundo: "Fundo vivo", lava: "Lava", bolhas: "Bolhas", lcd: "LCD", wc: "Cor do fundo", igual: "Igual à principal", reset: "Restaurar" };

  if (!document.getElementById("mk-tema-css")) document.head.append(h("style", { id: "mk-tema-css" }, css));
  const raiz = h("div", { class: "mk-tema" });
  alvo.replaceChildren(raiz);

  const desenhar = () => {
    // paleta: Automático + grupos
    const grupos = {};
    for (const [id, p] of Object.entries(PALS)) (grupos[p.grp] ||= []).push([id, p]);
    const sel = h("select", { "aria-label": T.pal, onchange: (e) => set({ p: e.target.value }) },
      h("option", { value: "auto", selected: state.p === "auto" }, T.auto),
      Object.entries(grupos).map(([g, ps]) => h("optgroup", { label: g }, ps.map(([id, p]) => h("option", { value: id, selected: state.p === id }, p.n)))));

    // cor principal: sistema (ou padrão), 14 tons do Catppuccin, cor livre
    const nome = accName();
    const sws = [];
    if (SYS.color) sws.push(h("button", { class: "sw sys", type: "button", "aria-label": T.sys, "data-tip": T.sys, "aria-pressed": String(sysOn()), style: `--c:${SYS.color}`, onclick: () => set({ acc: null, accN: null }) }));
    for (const a of ACCENTS) {
      const c = ESCURO() ? a.dark : a.light;
      sws.push(h("button", { class: "sw", type: "button", "aria-label": a.n, "data-tip": a.n, "aria-pressed": String(!state.acc && !sysOn() && nome === a.id), style: `--c:${c}`, onclick: () => set({ acc: null, accN: a.id }) }));
    }
    sws.push(h("label", { class: "sw livre", "aria-label": T.livre, "data-tip": T.livre, "aria-pressed": String(!!state.acc), style: state.acc ? `--c:${state.acc}` : "" },
      h("i", { class: "ph ph-eyedropper", "aria-hidden": "true" }),
      h("input", { type: "color", value: state.acc || "#89dceb" /* mk-ok */, oninput: (e) => set({ acc: e.target.value.toUpperCase(), accN: null }) })));

    // fundo vivo: lava (padrão), bolhas, LCD
    const fundo = h("div", { class: "bgroup", role: "group", "aria-label": T.fundo },
      [["lava", T.lava], ["bolhas", T.bolhas], ["crt", T.lcd]].map(([v, n]) =>
        h("button", { class: "btn", type: "button", "aria-pressed": String(state.w === v), onclick: () => set({ w: v }) }, n)));

    // cor do fundo: igual à principal, do sistema ou livre
    const wcs = [h("button", { class: "sw", type: "button", "aria-label": T.igual, "data-tip": T.igual, "aria-pressed": String(!state.wc), style: "--c:var(--accent)", onclick: () => set({ wc: null }) })];
    if (SYS.color) wcs.push(h("button", { class: "sw sys", type: "button", "aria-label": T.sys, "data-tip": T.sys, "aria-pressed": String(state.wc === "sys"), onclick: () => set({ wc: "sys" }) }));
    wcs.push(h("label", { class: "sw livre", "aria-label": T.livre, "data-tip": T.livre, "aria-pressed": String(!!state.wc && state.wc !== "sys"), style: state.wc && state.wc !== "sys" ? `--c:${state.wc}` : "" },
      h("i", { class: "ph ph-eyedropper", "aria-hidden": "true" }),
      h("input", { type: "color", value: state.wc && state.wc !== "sys" ? state.wc : "#cba6f7" /* mk-ok */, oninput: (e) => set({ wc: e.target.value.toUpperCase() }) })));

    raiz.replaceChildren(
      h("section", {}, h("h3", {}, T.pal), h("div", { class: "sel" }, sel)),
      h("section", {}, h("h3", {}, T.acc), h("div", { class: "sws" }, sws)),
      h("section", {}, h("h3", {}, T.fundo), fundo),
      h("section", {}, h("h3", {}, T.wc), h("div", { class: "sws" }, wcs)),
      h("div", { class: "acts" }, h("button", { class: "btn gh p", type: "button", onclick: () => reset() }, T.reset)),
    );
  };

  // redesenha quando o tema muda, sem perder o foco do teclado nem cortar o arraste do seletor de cor
  const redesenhar = () => {
    const a = document.activeElement;
    if (raiz.contains(a) && a.type === "color") return;
    const chave = raiz.contains(a) ? a.getAttribute("aria-label") : null;
    desenhar();
    if (chave) raiz.querySelector(`[aria-label="${CSS.escape(chave)}"]`)?.focus();
  };
  desenhar();
  window.addEventListener("mk:theme", redesenhar);
  window.addEventListener("mk:palettes", redesenhar);
  return raiz;
}
