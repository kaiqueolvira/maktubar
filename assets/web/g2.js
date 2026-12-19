/* G2 sem corner-shape: Firefox e Safari ainda não têm `corner-shape: superellipse()`.
   Aqui o canto contínuo é calculado na mão, sem dependência nenhuma.

   A conta: o canto G2 é a superelipse |x|^n + |y|^n = R^n com n = 2^1,78 (≈ 3,43),
   o mesmo superellipse(1.78) do CSS. R é o raio de sempre ×1,6 (a mesma conta dos tokens).
   O fundo continua com o canto redondo de raio R/1,6, que cobre a superelipse inteira
   (as duas curvas se encontram na diagonal), e o clip-path recorta só o pedacinho do canto.

   O recorte usa evenodd com três formas: um retângulo bem maior que a caixa, a caixa e a
   superelipse. Fora da caixa fica visível (sombra, brilho e o anel de foco continuam),
   dentro da superelipse fica visível, e só o canto entre a caixa e a curva some.

   Pra testar no Chrome: localStorage.g2js = "1" e recarregar. */
(() => {
  const nativo = typeof CSS !== "undefined" && CSS.supports && CSS.supports("corner-shape", "superellipse(2)");
  let forcado = false;
  try { forcado = localStorage.getItem("g2js") === "1"; } catch {}
  if (nativo && !forcado) return;

  const N = Math.pow(2, 1.78);   // expoente da superelipse
  const PASSOS = 10;              // pontos por canto
  const FOLGA = 200;              // espaço fora da caixa que continua visível (sombras e brilho)
  // sem corner-shape os tokens ficam no raio base (o G2 de verdade é esse raio ×1,6)
  const FATOR = 1.6;

  if (forcado) {
    const st = document.createElement("style");
    st.textContent = ":where(*, *::before, *::after) { corner-shape: round !important } :root { --g2: 1 !important; --rs: 6px !important; --r: 8px !important; --rb: 12px !important }";
    document.head.append(st);
    document.documentElement.classList.add("g2-js");
  }

  const nossos = new WeakSet();
  const r2 = (v) => Math.round(v * 100) / 100;

  function raio(v, w, h) {
    const p = String(v).split(" ")[0];
    if (p.endsWith("%")) return (parseFloat(p) / 100) * Math.min(w, h);
    return parseFloat(p) || 0;
  }

  // um canto: centro (cx, cy), raio R, quadrante (sx, sy) = sinais pra fora
  function canto(pts, cx, cy, R, sx, sy, de, ate) {
    for (let i = 0; i <= PASSOS; i++) {
      const t = de + ((ate - de) * i) / PASSOS;
      const c = Math.cos(t), s = Math.sin(t);
      const x = R * Math.pow(Math.abs(c), 2 / N);
      const y = R * Math.pow(Math.abs(s), 2 / N);
      pts.push(r2(cx + sx * x) + "," + r2(cy + sy * y));
    }
  }

  // raio G2 de cada canto: o de sempre ×1,6, sem passar da metade do lado
  const raiosG2 = (w, h, rs) => rs.map((r) => Math.min(r * FATOR, Math.min(w, h) / 2));

  function caminho(w, h, [a, b, c, d]) {
    const pts = [];
    const q = Math.PI / 2;
    canto(pts, a, a, a, -1, -1, 0, q);           // em cima à esquerda: da esquerda pro topo
    canto(pts, w - b, b, b, 1, -1, q, 0);        // em cima à direita
    canto(pts, w - c, h - c, c, 1, 1, 0, q);     // embaixo à direita
    canto(pts, d, h - d, d, -1, 1, q, 0);        // embaixo à esquerda
    return "M" + pts.join("L") + "Z";
  }

  function aplica(el) {
    if (!(el instanceof HTMLElement)) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none") return;
    if (cs.clipPath !== "none" && !nossos.has(el)) return;   // quem já usa clip-path fica como está
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    // pílula e círculo: o raio redondo já é o máximo, então o fundo ficaria por dentro da curva.
    // Nesses o fundo ganha um raio menor (o G2 ÷ 1,6), que cobre a superelipse, e o recorte faz o resto.
    if (el.dataset.g2r) { el.style.borderRadius = ""; delete el.dataset.g2r; }
    const rs = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => raio(v, w, h));
    if (!rs.some((r) => r > 0.5)) {
      if (nossos.has(el)) { el.style.clipPath = ""; nossos.delete(el); }
      return;
    }
    const g = raiosG2(w, h, rs);
    if (g.some((R, i) => R < rs[i] * FATOR - 0.5)) {
      el.style.borderRadius = g.map((R) => r2(R / FATOR) + "px").join(" ");
      el.dataset.g2r = "1";
    }
    const F = FOLGA;
    const d = `M${-F},${-F}H${w + F}V${h + F}H${-F}Z M0,0H${w}V${h}H0Z ` + caminho(w, h, g);
    el.style.clipPath = `path(evenodd, "${d}")`;
    if (!nossos.has(el)) { nossos.add(el); ro.observe(el); }
  }

  const ro = new ResizeObserver((es) => { for (const e of es) aplica(e.target); });

  function varre(raiz = document.body) {
    if (!raiz) return;
    if (raiz.nodeType === 1) aplica(raiz);
    raiz.querySelectorAll?.("*").forEach(aplica);
  }

  let fila = null;
  const pendentes = new Set();
  const mo = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "childList") m.addedNodes.forEach((n) => n.nodeType === 1 && pendentes.add(n));
      else pendentes.add(m.target);
    }
    if (fila) return;
    fila = requestAnimationFrame(() => {
      fila = null;
      const lista = [...pendentes]; pendentes.clear();
      lista.forEach((n) => (n.isConnected ? varre(n) : null));
    });
  });

  function liga() {
    varre();
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open", "data-theme", "data-pal"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", liga, { once: true });
  else liga();
  // troca de tema e de página (view transitions) mudam raios: varre tudo de novo
  addEventListener("astro:after-swap", () => varre());
  addEventListener("pageshow", () => varre());
})();
