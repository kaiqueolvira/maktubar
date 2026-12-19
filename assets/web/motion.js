// Movimento nas trocas de estado: em grupos de botões, segmentos e abas, o fundo (ou o traço) do item
// escolhido desliza até o novo com a mola suave, em vez de pular. Se o grupo for redesenhado, o fundo
// sai de onde estava. O CSS (.mk-ind) fica no maktub.css.
const GROUPS = ".seg, .bgroup:not(.join), .mtabs, [role=tablist]";
const LINE = ".mtabs, [role=tablist]"; // abas: o traço embaixo, não o fundo inteiro
const SEL = '[aria-pressed="true"], [aria-selected="true"]';
const last = new WeakMap();

function place(g, instant = false) {
  const on = [...g.querySelectorAll(SEL)].find((x) => x.closest(GROUPS) === g);
  let ind = g.querySelector(":scope > .mk-ind");
  if (!on) { if (ind) ind.style.opacity = "0"; return; }
  g.classList.add("mk-has-ind"); // antes de medir: a classe põe o grupo como referência (position: relative) dos offsets
  const line = g.matches(LINE), mt = g.matches(".mtabs");
  const geo = {
    x: on.offsetLeft + (mt ? 8 : 0), w: on.offsetWidth - (mt ? 16 : 0),
    y: line ? on.offsetTop + on.offsetHeight - 2 + (mt ? 1 : 0) : on.offsetTop, h: line ? 2 : on.offsetHeight,
  };
  const set = (p) => Object.assign(ind.style, { opacity: "1", width: `${p.w}px`, height: `${p.h}px`, transform: `translate(${p.x}px, ${p.y}px)` });
  if (!ind) {
    ind = document.createElement("span");
    ind.className = "mk-ind";
    ind.setAttribute("aria-hidden", "true");
    g.prepend(ind);
    g.classList.add("mk-has-ind");
    const prev = last.get(g);
    if (prev && !instant) { ind.style.transition = "none"; set(prev); ind.offsetWidth; ind.style.transition = ""; }
    else instant = true;
  }
  if (instant) ind.style.transition = "none";
  set(geo);
  if (instant) { ind.offsetWidth; ind.style.transition = ""; }
  last.set(g, geo);
}

const all = (instant) => document.querySelectorAll(GROUPS).forEach((g) => place(g, instant));
const ro = new ResizeObserver((es) => es.forEach((e) => place(e.target, true)));
const watch = () => document.querySelectorAll(GROUPS).forEach((g) => { if (!g.mkRo) { g.mkRo = 1; ro.observe(g); } });
new MutationObserver((ms) => {
  const gs = new Set();
  for (const m of ms) { const g = m.target.closest?.(GROUPS) ?? (m.target.matches?.(GROUPS) ? m.target : null); if (g) gs.add(g); }
  const added = ms.some((m) => m.type === "childList");
  if (gs.size || added) requestAnimationFrame(() => { if (added) watch(); (added ? document.querySelectorAll(GROUPS) : gs).forEach((g) => place(g)); });
}).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-pressed", "aria-selected"] });
watch();
document.fonts?.ready.then(() => all(true));
all(true);
