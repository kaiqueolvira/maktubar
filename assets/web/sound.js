// Sons do Maktub: cristalinos, curtos, feitos na hora com Web Audio (nenhum arquivo).
// Desligados por padrão, menos a notificação. A vibração é leve e só existe onde o aparelho tem.
let ac = null;
const tone = (notes, { gain = 0.08, len = 0.35, type = "sine" } = {}) => {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ac.currentTime;
    notes.forEach(([fr, at = 0, g = 1]) => {
      const o = ac.createOscillator(), v = ac.createGain();
      o.type = type; o.frequency.value = fr;
      v.gain.setValueAtTime(0, t0 + at);
      v.gain.linearRampToValueAtTime(gain * g, t0 + at + 0.005);
      v.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
      o.connect(v).connect(ac.destination);
      o.start(t0 + at); o.stop(t0 + at + len + 0.05);
    });
  } catch {}
};
export const SOUNDS = {
  ligar: () => tone([[1568], [2349, 0, 0.5]]),
  desligar: () => tone([[1175], [1760, 0, 0.5]]),
  sucesso: () => tone([[1319], [1760, 0.09], [2637, 0.09, 0.4]], { len: 0.45 }),
  erro: () => tone([[392], [370, 0.11]], { gain: 0.07, len: 0.3, type: "triangle" }),
  notificacao: () => tone([[1760], [2637, 0.12], [3520, 0.12, 0.35]], { gain: 0.06, len: 0.6 }),
};
export const HAPTICS = { ligar: [8], desligar: [8], sucesso: [10, 40, 10], erro: [18, 50, 18], notificacao: [12] };
export function play(kind, { haptic = true } = {}) {
  SOUNDS[kind]?.();
  if (haptic && navigator.vibrate) navigator.vibrate(HAPTICS[kind] || 0);
}
