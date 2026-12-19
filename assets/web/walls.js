// Fundo vivo: lava lamp (metaballs) e raios de sol nas bolhas, os dois em WebGL num canvas fora da tela.
// Cada área com .wall recebe uma cópia do quadro. Fora da tela, com a aba escondida ou no LCD, nada roda.
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const P = (s) => {
  s = (s || "").trim();
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (m) return m[1].split(/[ ,/]+/).slice(0, 3).map((v) => parseFloat(v) / 255);
  s = s.replace("#", "");
  if (s.length === 3) s = [...s].map((c) => c + c).join("");
  const n = parseInt(s, 16);
  return isNaN(n) ? null : [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
};
const toHue = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
const hsl = (h, s, l) => { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r + m, g + m, b + m]; };

/* bolhas espalhadas em cada área de fundo */
const bubs = (n) => { let o = ""; for (let i = 0; i < n; i++) { const r = Math.random; o += `<span class="bub" style="--x:${(r() * 94).toFixed(1)}%;--y:${(10 + r() * 75).toFixed(0)}%;--s:${(5 + r() * r() * 18).toFixed(1)};--d:${(10 + r() * 10).toFixed(1)}s;--dl:-${(r() * 20).toFixed(1)}s;--sw:${(4 + r() * 14).toFixed(0)}px;--r:${(r() * 360).toFixed(0)}deg"><i></i></span>`; } return o; };
document.querySelectorAll(".wall").forEach((w) => w.insertAdjacentHTML("afterbegin", `<div class="lava" aria-hidden="true"><canvas></canvas></div><div class="bubl" aria-hidden="true">${bubs(w.dataset.bubbles ? +w.dataset.bubbles : 12)}</div>`));

const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
function program(FS, names) {
  const off = document.createElement("canvas");
  const g = off.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
  if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };
  const pr = g.createProgram();
  g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
  const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const al = g.getAttribLocation(pr, "a"); g.enableVertexAttribArray(al); g.vertexAttribPointer(al, 2, g.FLOAT, false, 0, 0);
  const U = {}; names.forEach((k) => (U[k] = g.getUniformLocation(pr, k)));
  return { off, g, U };
}
/* copia o quadro pras áreas visíveis, cortando como object-fit: cover */
function blit(off, targets) {
  targets.forEach(([c, r]) => {
    const W = Math.round(r.width / 2), H = Math.round(r.height / 2);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const s = Math.max(W / off.width, H / off.height), sw = W / s, sh = H / s;
    c.getContext("2d").drawImage(off, (off.width - sw) / 2, (off.height - sh) / 2, sw, sh, 0, 0, W, H);
  });
}
const visible = (sel, make) => {
  const out = [];
  document.querySelectorAll(sel).forEach((el) => {
    if (!el.offsetParent && getComputedStyle(el).position !== "fixed") return;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
    out.push([make(el), r]);
  });
  return out;
};
const sizeFor = (targets, k = 0.45, max = 720) => {
  const big = targets.reduce((m, [, r]) => (r.width * r.height > m.width * m.height ? r : m), targets[0][1]);
  const w = Math.max(240, Math.min(max, Math.round(big.width * k)));
  return [w, Math.max(160, Math.round((w * big.height) / big.width))];
};

/* ---------- lava lamp ---------- */
const LAVA = program(`precision highp float;
uniform vec2 R;uniform float T;uniform vec3 C1,C2,C3,BG;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){
 vec2 uv=gl_FragCoord.xy/R;float a=R.x/R.y;vec2 p=vec2(uv.x*a,uv.y);
 float f=0.;vec3 col=vec3(0.);vec2 g=vec2(0.);
 for(int i=0;i<11;i++){
  float fi=float(i);float sp=.16+.15*h(fi*7.13+1.);float ph=h(fi*3.31+2.)*6.2831;
  float y=.5+.62*sin(T*sp+ph);float x=(.08+.84*h(fi*1.77+3.))*a+.05*sin(T*sp*1.6+ph*1.3);
  float r=.05+.05*h(fi*5.93+4.);vec2 d=p-vec2(x,y);d.y*=.8+.25*cos(T*sp+ph);
  float dd=max(dot(d,d),1e-5);float k=r*r/dd;f+=k;float m=mod(fi,3.);
  col+=(m<.5?C1:(m<1.5?C2:C3))*k;g+=-2.*k*d/dd;
 }
 float yb=uv.y+.035;float pb=.05/yb;f+=pb;col+=C1*pb;g.y+=-.05/(yb*yb);
 float yt=1.02-uv.y;float pt=.012/yt;f+=pt;col+=C2*pt;g.y+=.012/(yt*yt);
 vec3 base=col/f;float inside=smoothstep(.96,1.04,f);
 vec3 n=normalize(vec3(-(g/(f*f))*.09,1.));vec3 L=normalize(vec3(-.35,.55,.75));
 float df=max(dot(n,L),0.);float sp2=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),40.);float rim=pow(1.-n.z,1.5);
 vec3 blob=base*(.45+.75*df)+vec3(sp2*.55)+base*rim*.6;
 vec3 bg=BG*.55+C1*.35*pow(1.-uv.y,3.)+base*.28*smoothstep(.25,.95,f)+vec3(.035)*(1.-abs(uv.x*2.-1.));
 gl_FragColor=vec4(mix(bg,blob,inside),1.);
}`, ["R", "T", "C1", "C2", "C3", "BG"]);

/* ---------- bolhas: raios de sol entrando na água ---------- */
const RAYS = program(`precision highp float;
uniform vec2 R;uniform float T;uniform vec3 C,BG;
float hs(float n){return fract(sin(n)*43758.5453);}
float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f);}
float caus(vec2 p,float t){vec2 i=p;float c=1.,k=.005;for(int n=0;n<4;n++){float tt=t*(1.-3.5/float(n+1));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
void main(){
 vec2 uv=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2(uv.x*as,uv.y);
 vec2 src=vec2(as*.38,1.55);vec2 d=p-src;float an=atan(d.x,-d.y),dist=length(d);
 float wv=sin(T*.21)*.035+sin(T*.13+1.7)*.02;float a=an+wv*(1.-uv.y);
 float r=pow(ns(a*24.+T*.32),3.)*.85;r+=pow(ns(a*47.-T*.47+3.1),4.)*.75;r+=pow(ns(a*11.+T*.17+7.3),2.)*.45;
 r*=.7+.3*ns(a*17.+T*1.1+dist*2.);r*=pow(smoothstep(-.15,1.,uv.y),1.6);
 float c=caus(p*5.5+vec2(T*.05,0.),T*.35+23.);float band=smoothstep(.6,1.,uv.y);
 vec3 col=mix(BG*.32,mix(BG,C,.08),pow(uv.y,1.3));
 col+=C*r*.5;col+=mix(C,vec3(1.),.35)*min(c,1.2)*.16*band;col+=C*.1*pow(uv.y,8.);col+=C*.05*ns(uv.x*60.+uv.y*90.+floor(T*2.));
 gl_FragColor=vec4(col,1.);
}`, ["R", "T", "C", "BG"]);

let cols = { C1: [0.5, 0.8, 0.9], C2: [0.4, 0.6, 0.9], C3: [0.5, 0.9, 0.8], BG: [0.07, 0.07, 0.1] }, rayC = [0.5, 0.8, 0.9];
const readColors = () => {
  const cs = getComputedStyle(root), a = P(cs.getPropertyValue("--wacc")), bg = P(cs.getPropertyValue("--base"));
  if (a) { const H = toHue(a); cols.C1 = hsl(H, 1, 0.52); cols.C2 = hsl(H - 24, 1, 0.5); cols.C3 = hsl(H + 24, 1, 0.55); rayC = a; }
  if (bg) cols.BG = bg;
};
window.addEventListener("mk:theme", () => { readColors(); kick(); });

let t = 20, last = 0, lastC = 0, lastStill = 0;
function frame(now) {
  if (document.hidden) return;
  if (now - lastC > 90) { lastC = now; readColors(); }
  if (reduce && now - lastStill < 400) return;
  lastStill = now;
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; t += dt;
  const T = reduce ? 40 : t;
  if (LAVA && root.classList.contains("w-lava")) {
    const tg = visible(".lava", (el) => el.querySelector("canvas"));
    if (tg.length) {
      const { off, g, U } = LAVA, [w, h] = sizeFor(tg);
      if (off.width !== w || off.height !== h) { off.width = w; off.height = h; }
      g.viewport(0, 0, w, h); g.uniform2f(U.R, w, h); g.uniform1f(U.T, T);
      ["C1", "C2", "C3", "BG"].forEach((k) => g.uniform3fv(U[k], cols[k]));
      g.drawArrays(g.TRIANGLES, 0, 3); blit(off, tg);
    }
  }
  if (RAYS && root.classList.contains("w-bolhas")) {
    const tg = visible(".bubl", (el) => { let c = el.querySelector(":scope>canvas.raycv"); if (!c) { c = document.createElement("canvas"); c.className = "raycv"; el.prepend(c); } return c; });
    if (tg.length) {
      const { off, g, U } = RAYS, [w, h] = sizeFor(tg, 0.4, 520);
      if (off.width !== w || off.height !== h) { off.width = w; off.height = h; }
      g.viewport(0, 0, w, h); g.uniform2f(U.R, w, h); g.uniform1f(U.T, T + 40);
      g.uniform3fv(U.C, rayC); g.uniform3fv(U.BG, cols.BG);
      g.drawArrays(g.TRIANGLES, 0, 3); blit(off, tg);
    }
  }
}
let raf = 0;
const loop = (now) => { frame(now); raf = requestAnimationFrame(loop); };
function kick() { if (reduce) { lastStill = 0; frame(performance.now()); } }
readColors();
if (reduce) { kick(); setInterval(() => frame(performance.now()), 400); } else raf = requestAnimationFrame(loop);
addEventListener("resize", kick);
