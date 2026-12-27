let ac, master;
export const vol = { v: 0.8 };
export function ctx() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    const comp = ac.createDynamicsCompressor();
    master = ac.createGain(); master.connect(comp); comp.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  master.gain.value = vol.v;
  return ac;
}
let live = new Set();
const track = (o, end) => { live.add(o); o.onended = () => live.delete(o); o.start(o._t); o.stop(end); };
export function stopAll() { for (const o of live) try { o.stop(); } catch { /* už dohrál */ } live.clear(); }

const freq = m => 440 * 2 ** ((m - 69) / 12);
/** Tón podobný klavíru. at = zpoždění v s, len = délka v s, g = hlasitost 0–1. */
export function tone(m, at = 0, len = 0.6, g = 0.7, abs) {
  const a = ctx(), t = abs ?? a.currentTime + at, f = freq(m), env = a.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(g * 0.5, t + 0.008);
  env.gain.exponentialRampToValueAtTime(g * 0.16, t + Math.max(0.25, len * 0.7));
  env.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.18);
  env.connect(master);
  [[1, 'triangle', 1], [2, 'sine', 0.35], [3, 'sine', 0.14], [4, 'sine', 0.06]].forEach(([k, type, v]) => {
    const o = a.createOscillator(), og = a.createGain();
    o.type = type; o.frequency.value = f * k; og.gain.value = v; o.connect(og); og.connect(env); o._t = t; track(o, t + len + 0.2);
  });
}
function blip(type, f0, f1, t, len, g) {
  const a = ctx(), o = a.createOscillator(), e = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(e); e.connect(master); o._t = t; track(o, t + len);
}
export const drum = (t = ctx().currentTime) => { blip('sine', 190, 62, t, 0.2, 0.9); blip('triangle', 420, 120, t, 0.05, 0.4); };
export const click = (t, strong) => blip('square', strong ? 1500 : 1000, strong ? 1400 : 950, t, 0.035, strong ? 0.22 : 0.12);
export const sfx = {
  good() { const t = ctx().currentTime; blip('sine', 660, 670, t, 0.12, 0.3); blip('sine', 990, 1000, t + 0.09, 0.22, 0.3); },
  bad() { blip('sine', 260, 190, ctx().currentTime, 0.2, 0.3); },
  chomp() { const t = ctx().currentTime; blip('square', 180, 70, t, 0.07, 0.2); blip('square', 150, 60, t + 0.12, 0.07, 0.2); },
  win() { [60, 64, 67, 72].forEach((m, i) => tone(m, i * 0.13, i === 3 ? 0.9 : 0.25, 0.7)); },
};
/** seq: [{m, b(dob), rest}] – vrátí délku v s; onNote(i) se volá v rytmu. */
let timers = [];
export function stopSeq() { timers.forEach(clearTimeout); timers = []; stopAll(); }
export function playSeq(seq, { bpm = 100, onNote, onEnd, g = 0.7 } = {}) {
  stopSeq(); ctx();
  const B = 60 / bpm; let t = 0.06;
  seq.forEach((n, i) => {
    const len = n.b * B;
    if (n.m != null) [].concat(n.m).forEach(m => tone(m, t, n.short ? 0.09 : Math.max(0.12, len * 0.92), n.g ?? g));
    if (onNote) timers.push(setTimeout(() => onNote(i), t * 1000));
    t += len;
  });
  timers.push(setTimeout(() => onEnd?.(), t * 1000 + 80));
  return t;
}

// ---- Předčítání zadání českým hlasem, pokud ho zařízení má ----
let voice = null;
const syn = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
let known = 0; // kolik hlasů zařízení ohlásilo (některé telefony je dodají až po chvíli)
const pick = () => { const vs = syn?.getVoices() || []; known = vs.length; voice = vs.find(v => /^(cs|ces|cze)([-_]|$)/i.test(v.lang)) || null; };
pick(); syn?.addEventListener?.('voiceschanged', pick);
export const canSay = () => !!voice;
export const hasSpeech = !!syn;
/** Přečtení na ťuknutí. Bez českého hlasu poradí, místo aby mlčelo nebo četlo cizím přízvukem. */
export function read(text) {
  pick(); stopSeq();
  if (voice) return say(text);
  if (known) return noVoice();
  syn.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'cs-CZ'; u.rate = 0.92; u.volume = vol.v;
  u.onerror = e => { if (!/cancel|interrupt/.test(e.error)) noVoice(); }; syn.speak(u);
}
const noVoice = () => toast('Zařízení nemá český hlas. Rodič ho přidá v nastavení Androidu: Převod textu na řeč, modul Google, čeština.', 7000);
export function toast(text, ms = 2500) {
  document.querySelector('.toast')?.remove();
  const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status');
  d.textContent = text;
  document.body.append(d); setTimeout(() => d.remove(), ms);
}
export const hush = () => syn?.cancel();
export function say(text, done) {
  if (!voice || !text) return done?.();
  syn.cancel();
  const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = 0.92; u.volume = vol.v; u.onend = () => done?.(); syn.speak(u);
}
