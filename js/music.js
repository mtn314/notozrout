// Hudební základ bez závislosti na prohlížeči, aby se dal testovat v Node.
// "step" je diatonický stupeň: c1 = 0, d1 = 1 … c2 = 7. Midi c1 = 60.
/** Co říct po špatné klávese: co zaznělo a kterým směrem hledat. */
export function keyHint(pressed, wanted) {
  const nm = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'H' }[pressed % 12], dir = wanted > pressed ? 'vpravo' : 'vlevo';
  if (!nm) return `To byla černá. Zkus to víc ${dir}.`;
  return pressed % 12 === wanted % 12 ? `Hledej jiné ${nm}, víc ${dir}.` : `To bylo ${nm}. Zkus to víc ${dir}.`;
}
/** Bílá klávesa → stupeň na osnově (c1 = 0), černá → null. */
export const stepOf = m => { const i = [0, 2, 4, 5, 7, 9, 11].indexOf(m % 12); return i < 0 ? null : i + 7 * (Math.floor(m / 12) - 5); };
export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'H'];
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const mod = (n, m) => ((n % m) + m) % m;

export const letter = step => LETTERS[mod(step, 7)];
export const midi = (step, acc = 0) => 60 + 12 * Math.floor(step / 7) + SEMI[mod(step, 7)] + acc;
export const octave = step => Math.floor(step / 7) + 1; // 0 = malá, 1 = jednočárkovaná …

// České názvy: cis, fis, es, as, b (ne „hes“).
export function noteName(step, acc = 0) {
  const l = letter(step).toLowerCase();
  if (acc === 1) return l + 'is';
  if (acc === -1) return l === 'h' ? 'b' : l === 'e' || l === 'a' ? l + 's' : l + 'es';
  return l;
}
export const fullName = (step, acc = 0) => noteName(step, acc) + (octave(step) || '');

export const DUR = {
  w: { beats: 4, name: 'celá' }, 'h.': { beats: 3, name: 'půlová s tečkou' }, h: { beats: 2, name: 'půlová' },
  'q.': { beats: 1.5, name: 'čtvrťová s tečkou' }, q: { beats: 1, name: 'čtvrťová' }, e: { beats: 0.5, name: 'osminová' },
};
export const beatsText = b => ({ 4: '4 doby', 3: '3 doby', 2: '2 doby', 1.5: 'jednu a půl doby', 1: '1 dobu', 0.5: 'půl doby' })[b];

const PLACE = {
  '-3': 'pod druhou pomocnou linkou dole', '-2': 'na druhé pomocné lince dole', '-1': 'pod první pomocnou linkou dole',
  0: 'na pomocné lince pod osnovou', 1: 'těsně pod první linkou', 2: 'na první lince', 3: 'v první mezeře', 4: 'na druhé lince',
  5: 've druhé mezeře', 6: 'na třetí lince', 7: 've třetí mezeře', 8: 'na čtvrté lince', 9: 've čtvrté mezeře', 10: 'na páté lince',
  11: 'těsně nad pátou linkou', 12: 'na první pomocné lince nahoře', 13: 'nad první pomocnou linkou nahoře', 14: 'na druhé pomocné lince nahoře',
};
export const place = step => PLACE[step];

export const SCALES = {
  C: { root: 0, acc: {}, name: 'C dur' },
  G: { root: 4, acc: { F: 1 }, name: 'G dur' },
  D: { root: 1, acc: { F: 1, C: 1 }, name: 'D dur' },
  F: { root: 3, acc: { H: -1 }, name: 'F dur' },
};
export function scaleNotes(k) {
  const s = SCALES[k];
  return Array.from({ length: 8 }, (_, i) => ({ s: s.root + i, acc: s.acc[letter(s.root + i)] || 0 }));
}
export const triad = k => [0, 2, 4].map(i => scaleNotes(k)[i]);

// Písničky: noty v rozsahu c1–a1. Takty odděluje „|“.
export const SONGS = [
  { id: 'kocka', name: 'Kočka leze dírou', beats: 2, bpm: 92, src: 'c:e d:e e:e f:e | g:q g:q | a:q a:q | g:h | a:q a:q | g:h | f:e f:e f:e f:e | e:q e:q | d:q d:q | g:h | f:e f:e f:e f:e | e:q e:q | d:q d:q | c:h' },
  { id: 'ovcaci', name: 'Ovčáci, čtveráci', beats: 2, bpm: 96, src: 'c:q e:q | g:h | c:q e:q | g:h | e:e e:e d:e e:e | f:q d:q | e:e e:e d:e e:e | f:q d:q | e:q d:q | c:h' },
  { id: 'hvezda', name: 'Třpyť se, hvězdičko', beats: 4, bpm: 104, src: 'c:q c:q g:q g:q | a:q a:q g:h | f:q f:q e:q e:q | d:q d:q c:h | g:q g:q f:q f:q | e:q e:q d:h | g:q g:q f:q f:q | e:q e:q d:h | c:q c:q g:q g:q | a:q a:q g:h | f:q f:q e:q e:q | d:q d:q c:h' },
  { id: 'rolnicky', name: 'Rolničky', beats: 4, bpm: 126, src: 'e:q e:q e:h | e:q e:q e:h | e:q g:q c:q. d:e | e:w | f:q f:q f:q. f:e | f:q e:q e:q e:e e:e | g:q g:q f:q d:q | c:w' },
  { id: 'oda', name: 'Óda na radost', beats: 4, bpm: 112, src: 'e:q e:q f:q g:q | g:q f:q e:q d:q | c:q c:q d:q e:q | e:q. d:e d:h | e:q e:q f:q g:q | g:q f:q e:q d:q | c:q c:q d:q e:q | d:q. c:e c:h' },
].map(s => ({ ...s, bars: s.src.split('|').map(b => b.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return { t: 'note', s: 'cdefgah'.indexOf(n), d }; })) }));

// Dvojice osmin na jedné době dostanou společný trámec.
let beamNo = 0; // číslo trámce musí být jedinečné v celé osnově, ne jen v taktu
export function beam(bar) {
  let pos = 0;
  bar.forEach((n, i) => {
    const nx = bar[i + 1];
    if (n.t === 'note' && n.d === 'e' && !n.b && Number.isInteger(pos) && nx?.t === 'note' && nx.d === 'e') n.b = nx.b = 'b' + beamNo++;
    pos += DUR[n.d].beats;
  });
  return bar;
}

// Porovná ťuknutí s očekávanými časy (v sekundách). Stálé zpoždění (zvuk, prst) se odečte.
export function gradeRhythm(expected, taps, tol = 0.17, maxShift = 0.18) {
  const near = expected.map(e => taps.length ? taps.reduce((a, t) => Math.abs(t - e) < Math.abs(a - e) ? t : a) - e : 9).filter(d => Math.abs(d) < 0.35).sort((a, b) => a - b);
  const med = near.length ? near[near.length >> 1] : 0;
  const shift = Math.max(-maxShift, Math.min(maxShift, med));
  const left = [...taps];
  const hits = expected.map(e => {
    let best = -1;
    left.forEach((t, i) => { const d = Math.abs(t - shift - e); if (d <= tol && (best < 0 || d < Math.abs(left[best] - shift - e))) best = i; });
    if (best < 0) return false;
    left.splice(best, 1);
    return true;
  });
  const ok = hits.filter(Boolean).length;
  return { hits, extra: left.length, pass: ok / expected.length >= 0.75 && left.length <= Math.max(1, Math.floor(expected.length / 4)) };
}

export const starsFor = ratio => ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
