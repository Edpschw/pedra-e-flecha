// PROTOTYPE - NOT FOR PRODUCTION
// Question: Erguer o labirinto a pé, enquanto os brutos abrem brechas nele, rende 10 ondas de planejamento tenso e gostoso?
// Date: 2026-12-12
// Os sons, feitos na hora com Web Audio: osciladores e um ruído com filtro. Nada é baixado.
// Cada som tem um intervalo mínimo para dez flechas juntas não virarem um estrondo.
'use strict';

const _ultimoSom = {};
let _ruidoBuf = null, _somSeq = 0;

function bufferRuido() {
  if (_ruidoBuf) return _ruidoBuf;
  const ac = audio.ac, n = Math.floor(ac.sampleRate);
  _ruidoBuf = ac.createBuffer(1, n, ac.sampleRate);
  const d = _ruidoBuf.getChannelData(0);
  let s = 22222;
  for (let i = 0; i < n; i++) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; d[i] = s / 0x3fffffff - 1; }
  return _ruidoBuf;
}
/** Um tom que desliza de f0 a f1 Hz. */
function somTom(f0, f1, dur, tipo, vol, atraso = 0) {
  const ac = audio.ac, t = ac.currentTime + atraso;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.out);
  o.start(t); o.stop(t + dur + 0.03);
}
/** Um sopro de ruído filtrado: pancadas, passos de pedra, estalos. */
function somRuido(dur, vol, freq, filtro = 'lowpass', atraso = 0, q = 1) {
  const ac = audio.ac, t = ac.currentTime + atraso;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = bufferRuido();
  f.type = filtro; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(audio.out);
  s.start(t, (_somSeq++ * 0.137) % 0.8); s.stop(t + dur + 0.03);
}

const SONS = {
  clique() { somTom(880, 880, 0.035, 'square', 0.035); },
  erro() { somTom(170, 140, 0.13, 'square', 0.07); },
  erguer() { somRuido(0.28, 0.5, 260); somTom(120, 45, 0.28, 'sine', 0.55); },
  martelo() { somRuido(0.05, 0.3, 2600, 'bandpass', 0, 5); somTom(1100, 820, 0.04, 'square', 0.035); },
  arco() { somTom(560, 260, 0.07, 'triangle', 0.1); somRuido(0.05, 0.05, 3200, 'highpass'); },
  virote() { somTom(320, 140, 0.1, 'triangle', 0.13); somRuido(0.08, 0.1, 1800, 'bandpass', 0, 2); },
  catapulta() { somRuido(0.22, 0.18, 600); somTom(200, 90, 0.18, 'triangle', 0.08); },
  pedra() { somRuido(0.2, 0.35, 240); somTom(95, 50, 0.16, 'sine', 0.3); },
  gelo() { somTom(1500, 2300, 0.11, 'sine', 0.07); somTom(2300, 3000, 0.07, 'triangle', 0.035, 0.04); },
  raio() { somTom(1300, 160, 0.16, 'sawtooth', 0.06); somRuido(0.12, 0.12, 4200, 'highpass'); },
  espada() { somRuido(0.07, 0.16, 1500, 'bandpass', 0, 3); somTom(700, 520, 0.05, 'square', 0.03); },
  pancada() { somRuido(0.12, 0.3, 420); somTom(80, 55, 0.1, 'sine', 0.25); },
  moeda() { somTom(1320, 1320, 0.05, 'square', 0.035); somTom(1760, 1760, 0.08, 'square', 0.035, 0.05); },
  morte() { somRuido(0.12, 0.12, 900); somTom(340, 120, 0.14, 'square', 0.045); },
  cura() { somTom(880, 1320, 0.12, 'sine', 0.05); somTom(1320, 1760, 0.12, 'sine', 0.035, 0.07); },
  vida() { somTom(240, 110, 0.35, 'square', 0.09); somTom(180, 82, 0.35, 'square', 0.06, 0.06); },
  quebra() { somRuido(0.45, 0.5, 380); somTom(85, 38, 0.4, 'sine', 0.45); somRuido(0.3, 0.15, 1800, 'bandpass', 0.06, 2); },
  rugido() { somRuido(0.85, 0.35, 240); somTom(95, 52, 0.85, 'sawtooth', 0.12); },
  trompa() {
    somTom(196, 196, 0.75, 'sawtooth', 0.055); somTom(294, 294, 0.6, 'sawtooth', 0.04, 0.12);
    somTom(392, 392, 0.5, 'triangle', 0.04, 0.24);
  },
  fanfarra() { [523, 659, 784, 1047].forEach((f, i) => somTom(f, f, 0.18, 'square', 0.05, i * 0.11)); },
  nivel() { // subir de nível: arpejo que sobe e um brilho no fim
    [392, 523, 659, 784, 1047, 1319].forEach((f, i) => somTom(f, f, 0.2, 'triangle', 0.06, i * 0.07));
    somTom(1568, 2093, 0.45, 'sine', 0.04, 0.42);
  },
  item() { somTom(988, 1319, 0.07, 'triangle', 0.05); somTom(1319, 1760, 0.09, 'triangle', 0.04, 0.06); },
  raro() { // um item raro ou melhor: um brilho que sobe e fica soando
    [784, 1047, 1319, 1568, 2093].forEach((f, i) => somTom(f, f, 0.16, 'triangle', 0.05, i * 0.06));
    somTom(2093, 3136, 0.5, 'sine', 0.03, 0.3);
  },
  equipar() { somRuido(0.06, 0.18, 2200, 'bandpass', 0, 4); somTom(620, 900, 0.07, 'square', 0.03, 0.03); },
  magia() { somTom(900, 1700, 0.12, 'sine', 0.05); somTom(1350, 2400, 0.1, 'triangle', 0.025, 0.03); },
  vitoria() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => somTom(f, f, 0.22, 'square', 0.05, i * 0.13));
    somTom(262, 262, 1.1, 'triangle', 0.06, 0.1);
  },
  derrota() { [392, 330, 262, 196].forEach((f, i) => somTom(f, f * 0.97, 0.3, 'square', 0.05, i * 0.22)); },
};

/** Toca um som de SONS, se não tocou há menos de `intervalo` segundos. */
function tocar(nome, intervalo = 0.05) {
  if (!audio || muted || !SONS[nome]) return;
  const t = audio.ac.currentTime;
  if (_ultimoSom[nome] !== undefined && t - _ultimoSom[nome] < intervalo) return;
  _ultimoSom[nome] = t;
  SONS[nome]();
}
