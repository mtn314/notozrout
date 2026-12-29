// Obsah: vysvětlivky a generátory otázek podle ŠVP (hudební nauka, 1. ročník).
// Otázka: { kind, key, ask, say, visual, options|expect|rhythm|song, answer, hint, play }
import { LETTERS, letter, midi, noteName, place, DUR, beatsText, SCALES, scaleNotes, triad, SONGS, beam } from './music.js';
import { staff, keysPic, glyph, accGlyph, instrument, INSTR } from './draw.js';

export const rnd = n => Math.floor(Math.random() * n);
export const pickOne = a => a[rnd(a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const N = (s, d = 'q', o = {}) => ({ t: 'note', s, d, ...o });
const big = html => `<div class="big">${html}</div>`;
const word = t => `<div class="word">${t}</div>`;
const opt = (v, html, aria) => ({ v, html, aria });
const others = (all, right, n) => shuffle(all.filter(x => x !== right)).slice(0, n);

// ctx.pick(topic, položky, klíč) vybírá častěji to, co dítěti nejde.
const plain = { pick: (_, a) => pickOne(a) };

// ---------- Noty ----------
const NOTE_RANGES = [range(0, 4), range(0, 7), range(0, 11), range(-3, 14)];
function noteQ(lv, ctx = plain) {
  const set = NOTE_RANGES[lv], s = ctx.pick('noty', set, x => 'n' + x);
  const visual = staff([N(s, 'w', { cls: 'hl' })], { spread: 1.3 });
  const hint = `Tahle nota leží ${place(s)}.`, key = 'n' + s, label = noteName(s).toUpperCase();
  if (Math.random() < 0.5) return {
    kind: 'piano', key, ask: 'Zahraj tuhle notu', visual, expect: [[midi(s)]], hint, reveal: `Je to ${label}.`,
    keys: lv < 2 ? [60, 72] : lv === 2 ? [60, 79] : [55, 84], labels: 'all', label, shown: s,
  };
  const ls = lv === 0 ? LETTERS.slice(0, 5) : LETTERS;
  return { kind: 'choice', key, ask: 'Jak se jmenuje tahle nota?', visual, options: ls.map(l => opt(l, word(l))), answer: letter(s), hint, reveal: `Je to ${label}.`, play: [{ m: midi(s), b: 1.5 }], row: true, playAfter: true, label };
}

// ---------- Délky not ----------
const LEN = [['w', 'h', 'q'], ['w', 'h', 'q', 'e'], ['w', 'h.', 'h', 'q.', 'q', 'e']];
const Cap = s => s[0].toUpperCase() + s.slice(1);
const hold = d => [{ m: 67, b: DUR[d].beats }];
function lenQ(lv, ctx = plain) {
  const set = LEN[lv], d = ctx.pick('delky', set, x => 'd' + x), D = DUR[d], key = 'd' + d;
  const base = { kind: 'choice', key, play: hold(d), playAfter: true, reveal: `${Cap(D.name)} nota trvá ${beatsText(D.beats)}.`, label: `nota ${D.name}` };
  const mode = rnd(4);
  if (mode === 0) return { ...base, ask: 'Která nota to je?', visual: big(glyph(d)), options: set.length <= 4 ? set.map(x => opt(x, word(DUR[x].name))) : shuffle([d, ...others(set, d, 3)]).map(x => opt(x, word(DUR[x].name))), answer: d, hint: noteLook(d) };
  if (mode === 1) return { ...base, ask: `Najdi notu: ${D.name}`, options: shuffle([d, ...others(set, d, Math.min(3, set.length - 1))]).map(x => opt(x, glyph(x), `nota ${DUR[x].name}`)), answer: d, hint: noteLook(d) };
  if (mode === 2) return { ...base, ask: 'Kolik dob trvá?', visual: big(glyph(d)), options: shuffle([d, ...others(set, d, Math.min(3, set.length - 1))]).sort((a, b) => DUR[a].beats - DUR[b].beats).map(x => opt(x, word(beatsLabel(DUR[x].beats)), beatsText(DUR[x].beats))), answer: d, hint: 'Poslechni si ji a počítej: raz, dva, tři, čtyři.', listen: true };
  const e = pickOne(set.filter(x => x !== d)), w = DUR[d].beats > DUR[e].beats ? d : e;
  return { ...base, ask: 'Která nota je delší?', options: shuffle([d, e]).map(x => opt(x, glyph(x), `nota ${DUR[x].name}`)), answer: w, play: hold(w), hint: `${Cap(DUR[d].name)} trvá ${beatsText(DUR[d].beats)}, ${DUR[e].name} ${beatsText(DUR[e].beats)}.`, reveal: `Delší je ${DUR[w].name}.` };
}
const beatsLabel = b => ({ 0.5: '½', 1.5: '1 ½' })[b] || String(b);
const noteLook = d => ({ w: 'Celá nota je prázdná a nemá nožičku.', 'h.': 'Je prázdná, má nožičku a vedle sebe tečku.', h: 'Půlová nota je prázdná a má nožičku.', 'q.': 'Je plná, má nožičku a vedle sebe tečku.', q: 'Čtvrťová nota je plná a má nožičku.', e: 'Osminová nota je plná a na nožičce má praporek.' })[d];

// ---------- Pomlky ----------
const RESTS = ['w', 'h', 'q', 'e'];
const restLook = { w: 'Celá pomlka visí pod linkou.', h: 'Půlová pomlka sedí na lince.', q: 'Čtvrťová pomlka vypadá jako blesk.', e: 'Osminová pomlka vypadá jako sedmička s kuličkou.' };
function restQ(lv, ctx = plain) {
  const set = lv === 0 ? ['h', 'q', 'e'] : RESTS, d = ctx.pick('pomlky', set, x => 'r' + x), nm = DUR[d].name;
  const base = { kind: 'choice', key: 'r' + d, answer: d, hint: restLook[d], reveal: `Je to pomlka ${nm}.`, label: `pomlka ${nm}` };
  const mode = rnd(lv === 0 ? 2 : 3), mix = shuffle([d, ...others(set, d, set.length - 1)]);
  if (mode === 0) return { ...base, ask: 'Která pomlka to je?', visual: big(glyph(d, true)), options: set.map(x => opt(x, word(DUR[x].name))) };
  if (mode === 1) return { ...base, ask: `Najdi pomlku: ${nm}`, options: mix.map(x => opt(x, glyph(x, true), `pomlka ${DUR[x].name}`)), reveal: restLook[d] };
  return { ...base, ask: 'Která pomlka trvá stejně dlouho jako tahle nota?', visual: big(glyph(d)), options: mix.map(x => opt(x, glyph(x, true), `pomlka ${DUR[x].name}`)), hint: `Tahle nota je ${nm}. Hledej pomlku se stejným jménem.`, reveal: restLook[d] };
}

// ---------- Takty ----------
const TOK = { 2: ['q', 'h', 'ee'], 3: ['q', 'h', 'ee', 'h.'], 4: ['q', 'h', 'ee', 'h.', 'q', 'qr'] };
const tokBeats = t => t === 'ee' || t === 'qr' ? 1 : DUR[t].beats;
export function makeBar(beats, toks = TOK[beats]) {
  const out = []; let left = beats;
  while (left > 0) { const t = pickOne(toks.filter(x => tokBeats(x) <= left)); out.push(t); left -= tokBeats(t); }
  return out;
}
const expand = (toks, s) => beam(toks.flatMap(t => { const p = s ?? pickOne([2, 3, 4, 5]); return t === 'ee' ? [N(p, 'e'), N(p, 'e')] : t === 'qr' ? [{ t: 'rest', d: 'q' }] : [N(p, t)]; }));
const strike = (bar, beats) => { let p = 0; return bar.map(n => { const o = { m: n.t === 'note' ? midi(n.s ?? 4) : null, b: DUR[n.d].beats, g: p === 0 ? 0.9 : 0.55 }; p += DUR[n.d].beats; return o; }); };
function meterQ(lv, ctx = plain) {
  const sigs = [[2, 3], [2, 3, 4], [2, 3, 4]][lv];
  const b = ctx.pick('takty', sigs, x => 't' + x), key = 't' + b;
  if (Math.random() < 0.45) {
    const bar = expand(makeBar(b));
    return { kind: 'choice', key, label: `takt ${b}/4`, ask: 'Jaký je to takt?', visual: staff([...bar, { t: 'end' }], { spread: 1.35 }), options: [2, 3, 4].map(x => opt(x, `<div class="sig"><b>${x}</b><b>4</b></div>`, `${x} čtvrťový takt`)), answer: b, hint: 'Spočítej, kolik dob je v taktu dohromady.', reveal: `Jsou tam ${b} doby, takže ${['', '', 'dvoučtvrťový', 'tříčtvrťový', 'čtyřčtvrťový'][b]} takt.`, play: strike(bar, b), playAfter: true };
  }
  // Doplň chybějící notu: možnosti mají různou délku, takže správná je vždy jen jedna.
  let bar; do bar = makeBar(b, TOK[b].filter(t => t !== 'qr')); while (bar.length < 2 && b > 2);
  if (bar.length < 2) bar = ['q', 'q'];
  const i = rnd(bar.length), miss = tokBeats(bar[i]), D = { 1: 'q', 2: 'h', 3: 'h.' }[miss];
  const items = [{ t: 'time', n: b }, ...bar.flatMap((t, k) => k === i ? [{ t: 'gap' }] : expand([t])), { t: 'end' }];
  const full = expand(bar.map((t, k) => k === i ? D : t));
  const pool = lv === 2 ? ['q', 'h', 'h.', 'w', 'e'] : ['q', 'h', 'w', 'h.'];
  return { kind: 'choice', key, label: `takt ${b}/4`, ask: 'Která nota v taktu chybí?', visual: staff(items, { spread: 1.35 }), options: shuffle([D, ...others(pool, D, 2)]).map(x => opt(x, glyph(x), `nota ${DUR[x].name}`)), answer: D, hint: `V taktu musí být ${b} doby. Spočítej, kolik jich tam už je.`, reveal: `Chybí ${DUR[D].name} nota, ta trvá ${beatsText(miss)}.`, play: strike(full, b), playAfter: true };
}

// ---------- Rytmus ----------
const RH = [{ sig: [2], bars: 2, toks: ['q', 'q', 'h'] }, { sig: [2, 3], bars: 3, toks: ['q', 'q', 'h', 'ee'] }, { sig: [2, 3, 4], bars: 4, toks: ['q', 'q', 'h', 'ee', 'qr'] }];
function rhythmQ(lv) {
  const c = RH[lv], beats = pickOne(c.sig), n = beats === 4 ? 3 : c.bars;
  let bars; do bars = Array.from({ length: n }, () => makeBar(beats, c.toks)); while (bars.flat().every(t => t === 'q') || bars.flat().every(t => t === 'h') || bars.some(b => b.every(t => t === 'qr')));
  return { kind: 'rhythm', key: 'y' + lv, label: 'vyťukávání rytmu', ask: 'Poslechni si rytmus a vyťukej ho na buben', beats, bars: bars.map(b => expand(b, 6)), bpm: 76 };
}

// ---------- Posuvky ----------
const ACN = { 1: 'křížek', '-1': 'béčko', 0: 'odrážka' };
const ACT = { 1: 'zvýší notu na nejbližší klávesu vpravo', '-1': 'sníží notu na nejbližší klávesu vlevo', 0: 'zruší křížek nebo béčko' };
const ACC_SETS = [[[3, 1], [0, 1], [6, -1]], [[3, 1], [0, 1], [4, 1], [6, -1], [2, -1], [5, -1]]];
function accQ(lv, ctx = plain) {
  const mode = lv === 0 ? rnd(2) : lv === 1 ? 2 + rnd(2) : 1 + rnd(4);
  if (mode < 2) {
    const a = ctx.pick('posuvky', [1, -1, 0], x => 'p' + x), all = shuffle([1, -1, 0]), key = 'p' + a;
    if (mode === 0) return { kind: 'choice', key, label: ACN[a], ask: 'Jak se jmenuje tahle značka?', visual: big(accGlyph(a)), options: all.map(x => opt(x, word(ACN[x]))), answer: a, hint: { 1: 'Vypadá jako mřížka.', '-1': 'Vypadá jako malé písmeno b.', 0: 'Je to hranatá značka se dvěma nožičkami.' }[a], reveal: `Je to ${ACN[a]}.` };
    return { kind: 'choice', key, label: ACN[a], ask: `Co udělá ${ACN[a]}?`, visual: big(accGlyph(a)), options: all.map(x => opt(x, word({ 1: 'zvýší notu', '-1': 'sníží notu', 0: 'zruší posuvku' }[x]))), answer: a, hint: { 1: 'Křížek posouvá doprava.', '-1': 'Béčko posouvá doleva.', 0: 'Po odrážce hraješ zase bílou klávesu.' }[a], reveal: `${Cap(ACN[a])} ${ACT[a]}.`, play: { 1: [{ m: 65, b: 1 }, { m: 66, b: 1.5 }], '-1': [{ m: 71, b: 1 }, { m: 70, b: 1.5 }], 0: [{ m: 66, b: 1 }, { m: 65, b: 1.5 }] }[a], playAfter: true };
  }
  const [s, a] = ctx.pick('posuvky', ACC_SETS[lv === 1 ? 0 : 1], x => `a${x[0]}_${x[1]}`), nm = noteName(s, a), key = `a${s}_${a}`;
  if (mode === 4) return { kind: 'piano', key: 'p0', label: 'odrážka', ask: 'Zahraj obě noty za sebou', visual: staff([N(s, 'h', { acc: a }), N(s, 'h', { acc: 0, showAcc: true })], { spread: 1.5 }), expect: [[midi(s, a)], [midi(s)]], keys: [60, 72], labels: 'all', hint: `První je ${nm}. Odrážka ho pak zruší.`, reveal: `Nejdřív ${nm}, potom ${noteName(s)}.` };
  const visual = staff([N(s, 'w', { acc: a, cls: 'hl' })], { spread: 1.3 });
  if (mode === 2) return { kind: 'piano', key, label: nm, ask: 'Zahraj tuhle notu', visual, expect: [[midi(s, a)]], keys: [60, 72], labels: 'all', hint: `Najdi ${letter(s)} a posuň se o klávesu ${a > 0 ? 'doprava' : 'doleva'}.`, reveal: `Je to ${nm}.` };
  const wrong = [noteName(s), ...others(ACC_SETS[1].map(x => noteName(...x)), nm, 2)];
  return { kind: 'choice', key, label: nm, ask: 'Jak se jmenuje tahle nota?', visual, options: shuffle([nm, ...wrong]).map(x => opt(x, word(x))), answer: nm, hint: a > 0 ? `Je to ${letter(s)} s křížkem. Přidej na konec -is.` : s === 6 ? 'Pozor, snížené H má krátké jméno: B.' : `Je to ${letter(s)} s béčkem. Přidej na konec -s.`, reveal: `Je to ${nm}.`, play: [{ m: midi(s, a), b: 1.5 }], playAfter: true };
}

// ---------- Stupnice ----------
const SC = [['C'], ['G', 'F'], ['D', 'G', 'F', 'C']];
const accList = k => Object.entries(SCALES[k].acc).map(([l, a]) => noteName(LETTERS.indexOf(l), a));
function scaleQ(lv, ctx = plain) {
  const k = ctx.pick('stupnice', SC[lv], x => 's' + x), sc = scaleNotes(k), name = SCALES[k].name, key = 's' + k;
  const keys = [60, k === 'C' ? 72 : 79], tr = triad(k), names = accList(k);
  const mode = lv === 0 ? pickOne([0, 1, 2, 4]) : pickOne([0, 0, 1, 2, 3]);
  if (mode === 0) return { kind: 'piano', key, label: name, ask: `Zahraj stupnici ${name}`, visual: ch => staff(sc.map((n, i) => N(n.s, 'q', { acc: n.acc || null, cls: i < ch ? 'done' : i === ch ? 'hl' : 'ghost' })), { spread: 1.1 }), expect: sc.map(n => [midi(n.s, n.acc)]), keys, labels: 'all', hint: names.length ? `Pozor, tady se hraje ${names.join(' a ')}.` : 'Hraj jednu bílou klávesu za druhou.', reveal: 'Hraj klávesu, která svítí.' };
  if (mode === 1) return { kind: 'piano', key, label: `trojzvuk ${name}`, ask: `Zahraj trojzvuk ${name}`, visual: ch => staff(tr.map((n, i) => N(n.s, 'h', { acc: n.acc || null, cls: i < ch ? 'done' : i === ch ? 'hl' : 'ghost' })), { spread: 1.1 }), expect: tr.map(n => [midi(n.s, n.acc)]), keys, labels: 'all', hint: 'Trojzvuk je první, třetí a pátý tón stupnice.', reveal: 'Hraj klávesu, která svítí.', finale: tr.map(n => midi(n.s, n.acc)) };
  if (mode === 2) { // který tón ve stupnici chybí
    const i = 1 + rnd(6), nm = noteName(sc[i].s, sc[i].acc), pool = [...new Set([...sc.map(n => noteName(n.s, n.acc)), ...(sc[i].acc ? [noteName(sc[i].s)] : [])])];
    return { kind: 'choice', key, label: name, ask: `Který tón chybí ve stupnici ${name}?`, visual: `<div class="ladder">${sc.map((n, j) => `<span style="margin-bottom:${j * 10}px" class="${j === i ? 'q' : ''}">${j === i ? '?' : noteName(n.s, n.acc)}</span>`).join('')}</div>`, options: shuffle([nm, ...(sc[i].acc ? [noteName(sc[i].s), ...others(pool.filter(x => x !== noteName(sc[i].s)), nm, 1)] : others(pool, nm, 2))]).map(x => opt(x, word(x))), answer: nm, hint: sc[i].acc ? `Tady je posuvka: ${sc[i].acc > 0 ? 'křížek' : 'béčko'}.` : 'Říkej si noty popořadě: c, d, e, f, g, a, h, c.', reveal: `Chybí ${nm}.`, play: sc.map(n => ({ m: midi(n.s, n.acc), b: 0.6 })), playAfter: true };
  }
  if (mode === 4) return { kind: 'choice', key, label: name, ask: 'Kolik křížků a béček má C dur?', visual: big('<div class="word huge">C dur</div>'), options: ['žádné', 'jeden křížek', 'jedno béčko'].map(x => opt(x, word(x))), answer: 'žádné', hint: 'Hraje se jen na bílých klávesách.', reveal: 'C dur nemá žádné posuvky.' };
  const lab = { C: 'žádná', G: 'fis', D: 'fis a cis', F: 'b' };
  return { kind: 'choice', key, label: name, ask: `Které posuvky má ${name}?`, visual: big(`<div class="word huge">${name}</div>`), options: ['C', 'G', 'D', 'F'].map(x => opt(x, word(lab[x]))), answer: k, hint: { C: 'Hraje se jen na bílých klávesách.', G: 'Má jeden křížek.', D: 'Má dva křížky.', F: 'Má jedno béčko.' }[k], reveal: k === 'C' ? 'C dur nemá žádné posuvky.' : `${name} má ${names.join(' a ')}.`, play: sc.map(n => ({ m: midi(n.s, n.acc), b: 0.6 })), playAfter: true };
}

// ---------- Značky ----------
const mel = [4, 5, 6, 7, 6, 5, 4], M = (g, o = {}) => mel.map((s, i) => ({ m: midi(s), b: 0.6, g: typeof g === 'function' ? g(i / 6) : g, ...o }));
const DOT = up => `<circle cx="0" cy="${up ? 11 : -11}" r="2.1"/>`;
const dyn = t => `<svg class="glyph wide" viewBox="0 0 60 44"><text class="dynbig" x="30" y="32">${t}</text></svg>`;
const hair = u => `<svg class="glyph wide" viewBox="0 0 90 44"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="${u ? 'M84 8L6 22L84 36' : 'M6 8L84 22L6 36'}"/></svg>`;
const st = (items, o) => staff(items, { clef: false, box: [-22, 86], ...o });
export const SIGNS = {
  p: { n: 'piano', m: 'slabě', v: () => dyn('p'), pl: () => M(0.18) }, f: { n: 'forte', m: 'silně', v: () => dyn('f'), pl: () => M(1) },
  mf: { n: 'mezoforte', m: 'středně silně', v: () => dyn('mf'), pl: () => M(0.5) },
  cresc: { n: 'crescendo', m: 'zesilovat', v: () => hair(true), pl: () => M(t => 0.12 + t * 0.88) }, decresc: { n: 'decrescendo', m: 'zeslabovat', v: () => hair(false), pl: () => M(t => 1 - t * 0.88) },
  legato: { n: 'legato', m: 'hrát vázaně', v: () => st([N(3), N(4), N(5), N(4)], { slurs: [[0, 3]] }), pl: () => M(0.6) },
  staccato: { n: 'staccato', m: 'hrát krátce', v: () => st([3, 4, 5, 4].map(s => N(s, 'q', { ext: DOT(true) }))), pl: () => M(0.6, { short: true }) },
  repetice: { n: 'repetice', m: 'zahrát ještě jednou', v: () => st([N(3), N(5), N(4), N(4), { t: 'rep' }]), pl: () => [3, 5, 4, 4, 3, 5, 4, 4].map(s => ({ m: midi(s), b: 0.7 })) },
  ligatura: { n: 'ligatura', m: 'spojit dvě stejné noty', v: () => st([N(4, 'h'), { t: 'bar' }, N(4, 'h')], { slurs: [[0, 2]] }), pl: () => [{ m: 67, b: 4 }] },
  koruna: { n: 'koruna', m: 'vydržet notu déle', v: () => st([N(4, 'h', { ext: '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M-11 -36A11 11 0 0 1 11 -36"/><circle cx="0" cy="-38" r="2.4"/>' })], { spread: 1.4, box: [-30, 86] }), pl: () => [{ m: 64, b: 1 }, { m: 65, b: 1 }, { m: 67, b: 4 }] },
};
const SIGN_SETS = [['p', 'f', 'cresc', 'decresc', 'mf'], ['legato', 'staccato', 'repetice', 'ligatura', 'koruna'], Object.keys(SIGNS)];
const near = { cresc: 'decresc', decresc: 'cresc', legato: 'staccato', staccato: 'legato', p: 'f', f: 'p', ligatura: 'legato' };
const TERMS = [
  ['Tempo', 'jak rychle se hraje'], ['Rytmus', 'střídání dlouhých a krátkých not'], ['Dynamika', 'jak silně se hraje'], ['Pomlka', 'chvilka ticha'],
];
const LISTEN = [
  { k: 'l_dyn', ask: 'Hrálo to slabě, nebo silně?', o: [['slabě', M(0.15)], ['silně', M(1)]] },
  { k: 'l_cr', ask: 'Zesilovalo to, nebo zeslabovalo?', o: [['zesilovalo', M(t => 0.1 + t * 0.9)], ['zeslabovalo', M(t => 1 - t * 0.9)]] },
  { k: 'l_art', ask: 'Bylo to legato, nebo staccato?', o: [['legato', M(0.6)], ['staccato', M(0.6, { short: true })]] },
  { k: 'l_tempo', ask: 'Hrálo to pomalu, nebo rychle?', o: [['pomalu', M(0.6, { b: 1.3 })], ['rychle', M(0.6, { b: 0.3 })]] },
  { k: 'l_vys', ask: 'Byl to tón vysoký, nebo hluboký?', o: [['vysoký', [{ m: 88, b: 2 }]], ['hluboký', [{ m: 45, b: 2 }]]] },
  { k: 'l_dl', ask: 'Byl to tón dlouhý, nebo krátký?', o: [['dlouhý', [{ m: 67, b: 4 }]], ['krátký', [{ m: 67, b: 0.3 }]]] },
];
function signQ(lv, ctx = plain) {
  if (lv === 2) {
    const r = Math.random();
    if (r < 0.5) { const L = pickOne(LISTEN), i = rnd(2); return { kind: 'choice', key: L.k, label: 'poslech', ask: L.ask, say: 'Poslouchej. ' + L.ask, visual: 'ear', options: L.o.map(([t]) => opt(t, word(t))), answer: L.o[i][0], play: L.o[i][1], autoplay: true, hint: 'Pusť si to ještě jednou a dobře poslouchej.', reveal: `Bylo to: ${L.o[i][0]}.` }; }
    if (r < 0.7) { const t = pickOne(TERMS); return { kind: 'choice', key: 'w' + t[0], label: t[0], ask: `Co je to ${t[0].toLowerCase()}?`, visual: big(`<div class="word huge">${t[0]}</div>`), options: shuffle([t, ...others(TERMS, t, 2)]).map(x => opt(x[0], word(x[1]))), answer: t[0], hint: 'Přečti si všechny možnosti ještě jednou.', reveal: `${t[0]} je ${t[1]}.` }; }
  }
  const set = SIGN_SETS[lv], id = ctx.pick('znacky', set, x => 'z' + x), S = SIGNS[id], key = 'z' + id;
  const wr = [...new Set([near[id] && set.includes(near[id]) ? near[id] : null, ...others(set, id, 4)].filter(Boolean))].slice(0, 2), mix = shuffle([id, ...wr]);
  const base = { kind: 'choice', key, label: S.n, answer: id, play: S.pl(), playAfter: true, reveal: `${Cap(S.n)} znamená ${S.m}.` };
  const mode = rnd(3);
  if (mode === 0) return { ...base, ask: 'Co ta značka znamená?', visual: big(S.v()), options: mix.map(x => opt(x, word(SIGNS[x].m))), hint: `Tahle značka se jmenuje ${S.n}.` };
  if (mode === 1) return { ...base, ask: 'Jak se ta značka jmenuje?', visual: big(S.v()), options: mix.map(x => opt(x, word(SIGNS[x].n))), hint: `Znamená: ${S.m}.` };
  return { ...base, ask: `Která značka říká: ${S.m}?`, options: mix.map(x => opt(x, SIGNS[x].v(), SIGNS[x].n)), hint: `Jmenuje se ${S.n}.` };
}

// ---------- Nástroje ----------
const INS = [['klavir', 'housle', 'kytara', 'fletna', 'trubka', 'buben'], Object.keys(INSTR)];
const insNear = { housle: 'cello', cello: 'housle', fletna: 'klarinet', klarinet: 'fletna', trubka: 'saxofon', saxofon: 'trubka' };
const insHint = { klavir: 'Má černé a bílé klávesy a víko.', housle: 'Drží se pod bradou a hraje se na ně smyčcem.', kytara: 'Má struny a kulatou díru, hraje se prsty.', fletna: 'Je ze dřeva a fouká se do ní.', trubka: 'Je zlatá a má tři písty.', buben: 'Tluče se do něj paličkami.', cello: 'Je větší než housle a stojí na zemi.', klarinet: 'Je černý a má stříbrné klapky.', saxofon: 'Je zlatý a zahnutý.', akordeon: 'Roztahuje se a má měch.', triangl: 'Má tři rohy a cinká.', xylofon: 'Má barevné destičky a hraje se paličkou.' };
function insQ(lv, ctx = plain) {
  const set = INS[lv], id = ctx.pick('nastroje', set, x => 'i' + x), nr = set.includes(insNear[id]) ? [insNear[id]] : [];
  const mix = shuffle([id, ...[...new Set([...nr, ...others(set, id, 3)])].slice(0, 2)]);
  const base = { kind: 'choice', key: 'i' + id, label: INSTR[id].name, answer: id, hint: insHint[id], reveal: `${INSTR[id].pl ? 'Jsou' : 'Je'} to ${INSTR[id].name}.` };
  return Math.random() < 0.5
    ? { ...base, ask: 'Jak se jmenuje tenhle nástroj?', visual: big(instrument(id)), options: mix.map(x => opt(x, word(INSTR[x].name))) }
    : { ...base, ask: `Kde ${INSTR[id].pl ? 'jsou' : 'je'} ${INSTR[id].name}?`, options: mix.map(x => opt(x, instrument(x), INSTR[x].name)) };
}

// ---------- Přehled témat ----------
export const TOPICS = [
  { id: 'noty', name: 'Noty', color: '#2F6BFF', icon: () => staff([N(1, 'q'), N(4, 'q')], { box: [-16, 78] }), levels: ['c až g', 'c až c²', 'c až g²', 'Všechny'], make: noteQ,
    learn: [
      { t: 'Noty bydlí na osnově. Osnova má pět linek a čtyři mezery. Počítáme je odspodu.', v: () => staff([N(2, 'w'), N(3, 'w')]) },
      { t: 'Na začátku stojí houslový klíč. Obtáčí druhou linku, kde bydlí nota G.', v: () => staff([N(4, 'w', { cls: 'hl', label: 'g' })]), p: [{ m: 67, b: 2 }] },
      { t: 'Když noty stoupají nahoru, tóny jsou vyšší. Pořadí je C, D, E, F, G, A, H a zase C.', v: () => staff(range(0, 7).map(s => N(s, 'q', { label: noteName(s) }))), p: range(0, 7).map(s => ({ m: midi(s), b: 0.7 })) },
      { t: 'Nota C má vlastní pomocnou linku pod osnovou.', v: () => staff([N(0, 'w', { cls: 'hl', label: 'c' })]), p: [{ m: 60, b: 2 }] },
      { t: 'Každá nota má svou klávesu. Tahle je C, úplně vlevo.', v: () => staff([N(0, 'w', { cls: 'hl' })]) + keysPic(0), p: [{ m: 60, b: 2 }] },
      { t: 'Čím výš je nota na osnově, tím víc vpravo je její klávesa. Tohle je G.', v: () => staff([N(4, 'w', { cls: 'hl' })]) + keysPic(4), p: [{ m: 67, b: 2 }] },
    ] },
  { id: 'delky', name: 'Délky not', color: '#E8472B', icon: () => glyph('h') + glyph('q') + glyph('e'), levels: ['Tři noty', 'S osminou', 'S tečkou'], make: lenQ,
    learn: [
      { t: 'Celá nota je prázdná a nemá nožičku. Trvá čtyři doby.', v: () => big(glyph('w')), p: hold('w') },
      { t: 'Půlová nota má nožičku. Trvá dvě doby.', v: () => big(glyph('h')), p: hold('h') },
      { t: 'Čtvrťová nota je plná. Trvá jednu dobu.', v: () => big(glyph('q')), p: hold('q') },
      { t: 'Osminová nota má praporek a trvá půl doby. Dvě osminové se často drží za ruce.', v: () => staff([N(4, 'e'), N(4, 'e', { b: 'a' }), N(4, 'e', { b: 'a' })], { spread: 1.5 }), p: [0, 1, 2, 3].map(() => ({ m: 67, b: 0.5 })) },
      { t: 'Tečka notu prodlouží o polovinu. Půlová s tečkou trvá tři doby.', v: () => big(glyph('h.')), p: hold('h.') },
    ] },
  { id: 'pomlky', name: 'Pomlky', color: '#00897B', icon: () => glyph('q', true) + glyph('e', true), levels: ['Tři pomlky', 'Všechny'], make: restQ,
    learn: [
      { t: 'Pomlka je chvilka ticha. Každá nota má svou pomlku, která trvá stejně dlouho.', v: () => big(glyph('q') + glyph('q', true)) },
      { t: 'Celá pomlka visí pod linkou. Půlová pomlka na lince sedí.', v: () => big(glyph('w', true) + glyph('h', true)) },
      { t: 'Čtvrťová pomlka vypadá jako blesk. Osminová jako sedmička s kuličkou.', v: () => big(glyph('q', true) + glyph('e', true)) },
    ] },
  { id: 'takty', name: 'Takty', color: '#8E3FC7', icon: () => '<div class="sig"><b>3</b><b>4</b></div>', levels: ['2/4 a 3/4', 'I 4/4', 'Těžší'], make: meterQ,
    learn: [
      { t: 'Taktové čáry dělí hudbu na takty. Horní číslo říká, kolik dob je v každém taktu.', v: () => staff([{ t: 'time', n: 2 }, N(4), N(4), { t: 'bar' }, N(4, 'h'), { t: 'end' }]), p: [{ m: 67, b: 1, g: 0.9 }, { m: 67, b: 1, g: 0.4 }, { m: 67, b: 2, g: 0.9 }] },
      { t: 'V tříčtvrťovém taktu počítáme raz, dva, tři. První doba je nejsilnější.', v: () => staff([{ t: 'time', n: 3 }, N(4), N(4), N(4), { t: 'bar' }, N(4, 'h.'), { t: 'end' }]), p: [0.9, 0.4, 0.4, 0.9].map((g, i) => ({ m: 67, b: i === 3 ? 3 : 1, g })) },
      { t: 'Ve čtyřčtvrťovém taktu jsou čtyři doby.', v: () => staff([{ t: 'time', n: 4 }, N(4), N(4), N(4), N(4), { t: 'end' }]), p: [0.9, 0.4, 0.6, 0.4].map(g => ({ m: 67, b: 1, g })) },
    ] },
  { id: 'rytmus', name: 'Rytmus', color: '#D6246E', icon: () => instrument('buben'), levels: ['Lehký', 'S osminami', 'S pomlkami'], make: rhythmQ, count: 4,
    learn: [
      { t: 'Nejdřív rytmus poslouchej. Pak ho zopakuj na buben.', v: () => big(instrument('buben')) },
      { t: 'Klepání ti ukazuje doby. Čtvrťová nota je jedno ťuknutí na každou dobu.', v: () => staff([N(6), N(6), N(6), N(6)], { single: true, spread: 1.4 }) },
      { t: 'Dvě osminové se vejdou do jedné doby. Říkej si: já-dro.', v: () => staff(beam([N(6, 'e'), N(6, 'e'), N(6)]), { single: true, spread: 1.4 }) },
    ] },
  { id: 'posuvky', name: 'Posuvky', color: '#C77700', icon: () => accGlyph(1) + accGlyph(-1), levels: ['Značky', 'Fis, cis, b', 'Všechny'], make: accQ,
    learn: [
      { t: 'Křížek notu zvýší. Zahraj nejbližší klávesu vpravo. Z F je fis.', v: () => staff([N(3, 'h', { label: 'f' }), N(3, 'h', { acc: 1, label: 'fis' })], { spread: 1.4 }), p: [{ m: 65, b: 1 }, { m: 66, b: 2 }] },
      { t: 'Béčko notu sníží. Zahraj nejbližší klávesu vlevo. Z H je b.', v: () => staff([N(6, 'h', { label: 'h' }), N(6, 'h', { acc: -1, label: 'b' })], { spread: 1.4 }), p: [{ m: 71, b: 1 }, { m: 70, b: 2 }] },
      { t: 'Odrážka křížek i béčko zruší.', v: () => staff([N(3, 'h', { acc: 1, label: 'fis' }), N(3, 'h', { acc: 0, showAcc: true, label: 'f' })], { spread: 1.4 }), p: [{ m: 66, b: 1 }, { m: 65, b: 2 }] },
    ] },
  { id: 'stupnice', name: 'Stupnice', color: '#1F8A3B', icon: () => staff([0, 2, 4, 6].map(s => N(s)), { clef: false, box: [-16, 78] }), levels: ['C dur', 'G a F dur', 'D dur a mix'], make: scaleQ,
    learn: [
      { t: 'Stupnice je osm tónů, které jdou po schodech nahoru. C dur se hraje jen na bílých klávesách.', v: () => staff(scaleNotes('C').map(n => N(n.s, 'q', { label: noteName(n.s) }))), p: scaleNotes('C').map(n => ({ m: midi(n.s), b: 0.7 })) },
      ...['G', 'D', 'F'].map(k => ({ t: `${SCALES[k].name} má ${accList(k).join(' a ')}.`, v: () => staff(scaleNotes(k).map(n => N(n.s, 'q', { acc: n.acc || null, label: noteName(n.s, n.acc) }))), p: scaleNotes(k).map(n => ({ m: midi(n.s, n.acc), b: 0.7 })) })),
      { t: 'Trojzvuk je první, třetí a pátý tón stupnice. V C dur je to c, e, g.', v: () => staff(triad('C').map(n => N(n.s, 'h', { label: noteName(n.s) }))), p: [{ m: 60, b: 1 }, { m: 64, b: 1 }, { m: 67, b: 1 }, { m: [60, 64, 67], b: 2 }] },
    ] },
  { id: 'znacky', name: 'Značky', color: '#0878B8', icon: () => dyn('mf'), levels: ['Síla', 'Jak hrát', 'Poslech a mix'], make: signQ,
    learn: Object.values(SIGNS).map(S => ({ t: `${Cap(S.n)} znamená ${S.m}.`, v: () => big(S.v()), p: S.pl() })) },
  { id: 'nastroje', name: 'Nástroje', color: '#B5482A', icon: () => instrument('housle'), levels: ['Šest nástrojů', 'Dvanáct'], make: insQ,
    learn: Object.keys(INSTR).map(id => ({ t: `${Cap(INSTR[id].name)}. ${insHint[id]}`, v: () => big(instrument(id)) })) },
  { id: 'pisnicky', name: 'Písničky', color: '#5B4BE0', icon: () => instrument('klavir'), levels: SONGS.map(s => s.name), song: true, count: 1,
    make: lv => ({ kind: 'song', key: 'o' + lv, label: SONGS[lv].name, song: SONGS[lv], ask: SONGS[lv].name }), learn: null },
];
export const topic = id => TOPICS.find(t => t.id === id);
