// Veškerá kresba je vlastní SVG: notopis, hudební nástroje i maskot.
import { DUR } from './music.js';

const r1 = n => Math.round(n * 10) / 10;

// Obrys tahu s proměnnou šířkou podél Catmull-Rom křivky. Body: [x, y, šířka].
function brush(pts, n = 14) {
  const c = [];
  const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2);
    c.push([0, 1, 2].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3)));
  }
  c.push(pts.at(-1));
  const L = [], R = [];
  c.forEach((p, i) => {
    const q = c[Math.min(i + 1, c.length - 1)], o = c[Math.max(i - 1, 0)];
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = p[2] / 2;
    L.push(`${r1(p[0] - dy / l * w)} ${r1(p[1] + dx / l * w)}`); R.unshift(`${r1(p[0] + dy / l * w)} ${r1(p[1] - dx / l * w)}`);
  });
  return `M${L.join('L')}L${R.join('L')}Z`;
}

const CLEF = brush([[11.2, 33.6, 1], [9, 29.6, 2], [12.6, 25.4, 3.2], [18.4, 27.6, 3.4], [19, 35, 2.8], [12.5, 39.9, 1.9], [4.8, 37, 3.4], [2, 28.5, 4.4], [6, 18.5, 4], [13, 9.5, 3.4], [17, 0, 3.2], [16.6, -8.5, 2.2], [14, -12.6, 1.2], [11, -7, 2.2], [10.6, 2, 2], [12.6, 18, 1.7], [15.6, 38, 1.7], [16, 47.5, 1.9], [12.4, 53, 2], [7.4, 51.5, 1.6]]);
export const clef = (x = 0) => `<g transform="translate(${x} 0)"><path d="${CLEF}"/><circle cx="7.6" cy="48.6" r="3.2"/></g>`;

const HEAD = (d, cls = '') => {
  if (d === 'w') return `<path fill-rule="evenodd" class="${cls}" d="M-7.6 0A7.6 4.7 0 1 0 7.6 0A7.6 4.7 0 1 0 -7.6 0ZM-3 -2.2A3.1 4 -30 1 0 3 2.2A3.1 4 -30 1 0 -3 -2.2Z"/>`;
  if (d[0] === 'h') return `<path fill-rule="evenodd" class="${cls}" transform="rotate(-22)" d="M-6.6 0A6.6 4.6 0 1 0 6.6 0A6.6 4.6 0 1 0 -6.6 0ZM-5.2 0A5.2 2.4 0 1 0 5.2 0A5.2 2.4 0 1 0 -5.2 0Z"/>`;
  return `<ellipse class="${cls}" rx="6.5" ry="4.6" transform="rotate(-22)"/>`;
};
const REST = {
  w: '<rect x="-7" y="10" width="14" height="5.4" rx=".6"/>',
  h: '<rect x="-7" y="14.6" width="14" height="5.4" rx=".6"/>',
  q: '<path transform="translate(-6 0)" d="M3.4 5.5L10 14C6.8 17.4 6.9 19.4 11.2 25.6C6.4 23.8 4 26.6 8.2 33.4C-.4 28.6 1.2 22.4 6.8 23.4L1.8 17C5.8 13.4 6 11 3.4 5.5Z"/>',
  e: '<circle cx="-3" cy="14" r="2.7"/><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M-4 15.6C0 17.4 3 15.6 5 12.4L.4 29"/>',
};
export const ACC = {
  1: '<path fill="none" stroke="currentColor" stroke-width="1.5" d="M-1.9 -9.5V11M2.1 -11V9.5"/><path fill="none" stroke="currentColor" stroke-width="3.2" d="M-4.6 -2.4L4.8 -5.2M-4.6 5L4.8 2.2"/>',
  '-1': '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M-3 -15V6C2 3 4.6 .4 3.6 -2.4C2.6 -4.6 -1 -3.4 -3 -1"/>',
  0: '<path fill="none" stroke="currentColor" stroke-width="1.5" d="M-2.8 -12V5.4M2.8 -5.4V12"/><path fill="none" stroke="currentColor" stroke-width="3" d="M-2.8 -3L2.8 -4.8M-2.8 4.6L2.8 2.8"/>',
};
const yOf = s => 40 - (s - 2) * 5;
const ADV = { w: 46, 'h.': 44, h: 38, 'q.': 36, q: 30, e: 24 };

/** Obrázek klaviatury c1–c2 s názvy; hl = pořadí zvýrazněné bílé klávesy. */
export const keysPic = hl => `<svg class="keysvg" viewBox="0 0 210 66" aria-hidden="true">${['C', 'D', 'E', 'F', 'G', 'A', 'H', 'C'].map((n, i) => `<rect x="${i * 26 + 1}" y="1" width="25" height="64" rx="3" fill="${i === hl ? '#FFC62E' : '#fff'}" stroke="#17213F" stroke-width="1.5"/><text x="${i * 26 + 13.5}" y="58">${n}</text>`).join('')}${[1, 2, 4, 5, 6].map(i => `<rect x="${i * 26 - 7}" y="1" width="15" height="38" rx="2" fill="#17213F"/>`).join('')}</svg>`;

/** Osnova. items: note {t,s,d,acc,cls,b,id,ext} | rest | bar | end | gap | time {n} | rep */
export function staff(items, o = {}) {
  const single = o.single, X = [];
  let x = o.clef === false || single ? 12 : 36, out = '';
  const sp = o.spread || 1;
  const body = [], groups = {};
  for (const it of items) {
    if (it.t === 'time') { body.push(`<g class="time"><text x="${x + 6}" y="19">${it.n}</text><text x="${x + 6}" y="39">4</text></g>`); X.push(x + 6); x += 22; continue; }
    if (it.t === 'bar') { body.push(`<path class="ln" d="M${x} ${single ? 8 : 0}V${single ? 32 : 40}"/>`); X.push(x); x += 14; continue; }
    if (it.t === 'end') { body.push(`<path class="ln" d="M${x} ${single ? 8 : 0}V${single ? 32 : 40}"/><path stroke="currentColor" stroke-width="4" d="M${x + 5.5} ${single ? 8 : 0}V${single ? 32 : 40}"/>`); X.push(x); x += 7.5; continue; }
    if (it.t === 'rep') { body.push(`<circle cx="${x - 5}" cy="15" r="2.3"/><circle cx="${x - 5}" cy="25" r="2.3"/><path class="ln" d="M${x} 0V40"/><path stroke="currentColor" stroke-width="4" d="M${x + 5.5} 0V40"/>`); X.push(x); x += 7.5; continue; }
    if (it.t === 'gap') { body.push(`<g class="gapbox"><rect x="${x - 2}" y="-4" width="30" height="48" rx="8"/><text x="${x + 13}" y="28">?</text></g>`); X.push(x + 13); x += 40; continue; }
    if (it.acc !== undefined && it.acc !== null && it.showAcc !== false && (it.acc !== 0 || it.showAcc)) x += 11;
    const cx = x + 7; X.push(cx);
    if (it.t === 'rest') { body.push(`<g class="${it.cls || ''}" ${it.id != null ? `data-i="${it.id}"` : ''} transform="translate(${cx} 0)">${REST[it.d]}</g>`); x += ADV[it.d] * sp; continue; }
    const s = single ? 6 : it.s, y = yOf(s), up = single || (it.up ?? s < 6);
    let g = '';
    if (!single) { for (let l = 0; l >= s; l -= 2) g += `<path class="ln" d="M${cx - 11} ${yOf(l)}h22"/>`; for (let l = 12; l <= s; l += 2) g += `<path class="ln" d="M${cx - 11} ${yOf(l)}h22"/>`; }
    if (it.acc !== undefined && it.acc !== null && (it.acc !== 0 || it.showAcc) && it.showAcc !== false) g += `<g transform="translate(${cx - 14} ${y})">${ACC[it.acc]}</g>`;
    g += `<g transform="translate(${cx} ${y})">${HEAD(it.d)}${it.d.endsWith('.') ? `<circle cx="11.5" cy="${s % 2 === 0 ? -5 : 0}" r="1.9"/>` : ''}</g>`;
    if (it.d !== 'w') {
      const sx = up ? cx + 5.6 : cx - 5.6;
      if (it.b) (groups[it.b] ||= []).push({ sx, y, up, cls: it.cls });
      else {
        const ey = up ? y - 31 : y + 31;
        g += `<path stroke="currentColor" stroke-width="1.5" d="M${sx} ${y + (up ? -1.5 : 1.5)}V${ey}"/>`;
        if (it.d === 'e') g += `<path transform="translate(${sx - .7} ${ey})${up ? '' : ' scale(1 -1)'}" d="M0 -1C1 7 11.5 10 7.6 22C8.6 14.5 4 11 0 9.6Z"/>`;
      }
    }
    if (it.ext) g += `<g transform="translate(${cx} ${y})">${it.ext}</g>`;
    if (it.label) g += `<text class="nl" x="${cx}" y="${Math.max(62, y + 20)}">${it.label}</text>`;
    body.push(`<g class="n ${it.cls || ''}" ${it.id != null ? `data-i="${it.id}"` : ''}>${g}</g>`);
    x += ADV[it.d] * sp;
  }
  for (const g of Object.values(groups)) {
    const up = g.reduce((a, n) => a + (n.up ? 1 : -1), 0) >= 0;
    const by = up ? Math.min(...g.map(n => n.y)) - 30 : Math.max(...g.map(n => n.y)) + 30;
    const fx = n => n.up === up ? n.sx : n.sx + (up ? 11.2 : -11.2);
    body.push(`<g class="${g.every(n => n.cls === g[0].cls) ? g[0].cls || '' : ''}">${g.map(n => `<path stroke="currentColor" stroke-width="1.5" d="M${fx(n)} ${n.y}V${by}"/>`).join('')}<path stroke="currentColor" stroke-width="5" d="M${fx(g[0]) - .7} ${by + (up ? 1.5 : -1.5)}H${fx(g.at(-1)) + .7}"/></g>`);
  }
  for (const s of o.slurs || []) {
    const a = X[s[0]], b = X[s[1]], y = s[2] ?? 48;
    body.push(`<path d="M${a} ${y}Q${(a + b) / 2} ${y + 15} ${b} ${y}Q${(a + b) / 2} ${y + 11} ${a} ${y}Z"/>`);
  }
  const w = x + (['end', 'rep'].includes(items.at(-1)?.t) ? 0 : 6);
  if (o.under) out += `<text class="dyn" x="${w / 2 + 10}" y="70">${o.under}</text>`;
  if (o.hair) { const a = 44, b = w - 14; out += `<path fill="none" stroke="currentColor" stroke-width="1.8" d="${o.hair > 0 ? `M${b} 52L${a} 60L${b} 68` : `M${a} 52L${b} 60L${a} 68`}"/>`; }
  const lines = single ? `<path class="ln" d="M2 20H${w}"/>` : [0, 10, 20, 30, 40].map(y => `<path class="ln" d="M2 ${y}H${w}"/>`).join('');
  const [t, h] = single ? [-16, 58] : o.box || [-30, 106];
  return `<svg class="staff" viewBox="0 ${t} ${r1(w + 2)} ${h}" style="--w:${r1(w + 2)};--h:${h}" role="img" aria-label="Notová osnova">${lines}${o.clef === false || single ? '' : clef(5)}${body.join('')}${out}</svg>`;
}

/** Samostatná nota nebo pomlka bez osnovy – na tlačítka a kartičky. */
export function glyph(d, rest = false) {
  if (rest) {
    const line = d === 'w' ? '<path class="ln" d="M-14 10H14"/>' : d === 'h' ? '<path class="ln" d="M-14 20H14"/>' : '';
    return `<svg class="glyph" viewBox="-18 -2 36 44">${line}${REST[d]}</svg>`;
  }
  const stem = d === 'w' ? '' : `<path stroke="currentColor" stroke-width="1.5" d="M5.6 28V0"/>${d === 'e' ? '<path transform="translate(4.9 0)" d="M0 -1C1 7 11.5 10 7.6 22C8.6 14.5 4 11 0 9.6Z"/>' : ''}`;
  return `<svg class="glyph" viewBox="-18 -4 36 44">${stem}<g transform="translate(0 30)">${HEAD(d)}${d.endsWith('.') ? '<circle cx="12" cy="0" r="2.1"/>' : ''}</g></svg>`;
}
export const accGlyph = a => `<svg class="glyph" viewBox="-14 -18 28 34">${ACC[a]}</svg>`;
export const clefGlyph = () => `<svg class="glyph" viewBox="-8 -16 38 74">${clef(0)}</svg>`;

// ---- Hudební nástroje (viewBox 120 × 120) ----
const wood = '#C4692B', dark = '#5B2C14', gold = '#F5B82E', goldD = '#B9780B', ink = '#17213F', steel = '#C9D3E3';
const bowed = (k, pin) => `<g transform="translate(60 62) scale(${k}) translate(-60 -62)"><path fill="${wood}" d="M60 44C76 42 82 52 78 62C74 69 75 73 80 79C88 92 78 106 60 106C42 106 32 92 40 79C45 73 46 69 42 62C38 52 44 42 60 44Z"/><rect x="56" y="12" width="8" height="60" rx="3" fill="${dark}"/><path d="M52 14h16M52 21h16" stroke="${dark}" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="10" r="5" fill="${dark}"/><rect x="50" y="80" width="20" height="4" rx="2" fill="#F3D9A4"/><path d="M55 88h10l-2 14h-6z" fill="${dark}"/><path d="M47 70q-5 6 0 14M73 70q5 6 0 14" stroke="${dark}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M58 20V88M62 20V88" stroke="#F3D9A4" stroke-width=".9"/>${pin ? `<path d="M60 106V122" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>` : ''}</g>`;
const BOW = `<path d="M96 16L104 104" stroke="${dark}" stroke-width="4" stroke-linecap="round"/><path d="M92 18L99 103" stroke="#F3E8D2" stroke-width="2"/>`;
const holes = (x, ys, r = 2.6, c = ink) => ys.map(y => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
export const INSTR = {
  klavir: { name: 'klavír', svg: `<path fill="${ink}" d="M16 34C16 20 50 16 66 26C80 35 104 32 104 52V70H16Z"/><path fill="#31406E" d="M24 36C28 27 50 25 62 33C76 42 96 40 96 53V56H24Z"/><rect x="12" y="66" width="96" height="16" rx="4" fill="${ink}"/><rect x="18" y="69" width="84" height="10" fill="#fff"/>${[24, 30, 42, 48, 54, 66, 72, 84, 90, 96].map(x => `<rect x="${x}" y="69" width="3.4" height="6" fill="${ink}"/>`).join('')}<path d="M22 82V108M98 82V108M60 82V106" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>` },
  housle: { name: 'housle', pl: true, svg: `<g transform="translate(-6 8)">${bowed(.8)}</g>` + BOW },
  kytara: { name: 'kytara', svg: `<g transform="rotate(32 60 60)"><rect x="55.5" y="4" width="9" height="62" fill="${dark}"/><rect x="52" y="-6" width="16" height="17" rx="3" fill="${dark}"/><path fill="#E59A3C" d="M60 50C76 48 80 58 76 67C73 74 76 77 81 84C89 98 77 114 60 114C43 114 31 98 39 84C44 77 47 74 44 67C40 58 44 48 60 50Z"/><circle cx="60" cy="78" r="9" fill="${dark}"/><rect x="48" y="97" width="24" height="5" rx="2" fill="${dark}"/><path d="M57 0V98M60 0V98M63 0V98" stroke="#FFF3DC" stroke-width=".9"/></g>` },
  fletna: { name: 'zobcová flétna', svg: `<g transform="rotate(38 60 60)"><path fill="#F0D7A6" d="M54 6h12l2 16v70l3 18H49l3-18V22Z"/><path fill="${wood}" d="M51 24h18v6H51zM50 90h20v6H50z"/><rect x="55" y="15" width="10" height="5" rx="1" fill="${dark}"/>${holes(60, [40, 48, 56, 66, 74, 82], 2.8, dark)}</g>` },
  trubka: { name: 'trubka', svg: `<path fill="${gold}" d="M82 50C94 48 104 38 110 26V82C104 70 94 62 82 60Z"/><path d="M14 55H88" stroke="${gold}" stroke-width="7"/><rect x="26" y="55" width="54" height="28" rx="14" fill="none" stroke="${gold}" stroke-width="6"/><path d="M8 48v14" stroke="${goldD}" stroke-width="6" stroke-linecap="round"/>${[42, 53, 64].map(x => `<rect x="${x - 4}" y="42" width="8" height="44" rx="3" fill="${goldD}"/><path d="M${x} 42V34M${x - 4} 33h8" stroke="${goldD}" stroke-width="3" stroke-linecap="round"/>`).join('')}` },
  buben: { name: 'buben', svg: `<path fill="#E2463F" d="M18 50V88C18 99 37 107 60 107S102 99 102 88V50Z"/><path d="M20 60L36 101L52 66L68 105L84 65L100 96" fill="none" stroke="#FFE7B0" stroke-width="3"/><ellipse cx="60" cy="50" rx="42" ry="15" fill="#FFF8EA" stroke="${gold}" stroke-width="5"/><path d="M30 12L58 47M92 10L68 46" stroke="${wood}" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="47" r="5" fill="${wood}"/><circle cx="68" cy="46" r="5" fill="${wood}"/>` },
  cello: { name: 'violoncello', svg: `<path d="M22 78h76M32 78v32M88 78v32M88 78V44" stroke="${steel}" stroke-width="6" stroke-linecap="round"/>` + bowed(1.06, true) },
  klarinet: { name: 'klarinet', svg: `<g transform="rotate(34 60 60)"><path fill="${ink}" d="M57 2h6l2 16h-10zM54 18h12v76l8 20H46l8-20Z"/><path d="M54 24h12M54 58h12M52 95h16M47 113h26" stroke="${steel}" stroke-width="3.5"/>${holes(60, [34, 43, 51, 68, 77, 86], 3.1, steel)}<path d="M68 36v16M68 66v18" stroke="${steel}" stroke-width="3" stroke-linecap="round"/></g>` },
  saxofon: { name: 'saxofon', svg: `<path d="M22 24L34 14Q48 8 50 24L56 82Q60 104 78 98Q90 92 89 70" fill="none" stroke="${gold}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path fill="${gold}" d="M83 78C82 62 78 56 70 48L108 44C102 54 97 64 96 80Z"/><ellipse cx="89" cy="46" rx="19" ry="5" fill="${goldD}" transform="rotate(-6 89 46)"/><path d="M20 26L30 17" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>${[[52, 38], [54, 50], [55, 62], [57, 74], [61, 87]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#FFF1C4" stroke="${goldD}" stroke-width="2"/>`).join('')}` },
  akordeon: { name: 'akordeon', svg: `<path fill="#E2463F" d="M12 30h26v64H12zM82 30h26v64H82z"/>${[38, 47, 56, 65, 74].map((x, i) => `<path fill="${i % 2 ? '#31406E' : ink}" d="M${x} 34l4.5 5 4.5-5v56l-4.5-5-4.5 5z"/>`).join('')}<rect x="88" y="35" width="15" height="54" fill="#fff"/>${[41, 47, 57, 63, 69, 79].map(y => `<rect x="88" y="${y}" width="9" height="3.4" fill="${ink}"/>`).join('')}${[40, 50, 60, 70, 80].map(y => holes(20, [y], 2.6, '#fff') + holes(29, [y], 2.6, '#fff')).join('')}` },
  triangl: { name: 'triangl', svg: `<path d="M48 96H20L60 26L100 96H64" fill="none" stroke="#9FB0CC" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 24V6" stroke="#E2463F" stroke-width="4" stroke-linecap="round"/><path d="M76 74L108 40" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>` },
  xylofon: { name: 'xylofon', svg: `<path d="M14 40L106 52M14 98L106 84" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>${['#E2463F', '#F58A2B', '#F5C62E', '#33AF6A', '#2B8FD9', '#5A58D6', '#B14CC4'].map((c, i) => `<rect x="${15 + i * 13}" y="${28 + i * 4}" width="10.5" height="${80 - i * 7.4}" rx="4" fill="${c}"/>`).join('')}<path d="M62 12L92 34" stroke="${wood}" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="10" r="7" fill="${ink}"/>` },
};
export const instrument = id => `<svg class="instr" viewBox="0 0 120 124">${INSTR[id].svg}</svg>`;

// ---- Maskot Notožrout ----
export const WEAR = [
  { id: 'kulich', slot: 'hat', at: 3, name: 'Čepice' }, { id: 'zelena', slot: 'skin', at: 8, name: 'Zelený kožich', c: ['#3DBB6C', '#23894A'] },
  { id: 'bryle', slot: 'face', at: 14, name: 'Brýle' }, { id: 'sluchatka', slot: 'hat', at: 22, name: 'Sluchátka' },
  { id: 'motylek', slot: 'neck', at: 30, name: 'Motýlek' }, { id: 'modra', slot: 'skin', at: 40, name: 'Modrý kožich', c: ['#3BA7F0', '#1B74B8'] },
  { id: 'cylindr', slot: 'hat', at: 52, name: 'Cylindr' }, { id: 'paska', slot: 'face', at: 65, name: 'Pirátská páska' },
  { id: 'duha', slot: 'skin', at: 80, name: 'Duhový kožich', c: ['url(#duha)', '#8A3FB5'] }, { id: 'koruna', slot: 'hat', at: 100, name: 'Koruna' },
];
const WSVG = {
  kulich: '<path fill="#E2463F" d="M54 52C56 18 144 18 146 52Z"/><rect x="48" y="46" width="104" height="15" rx="7.5" fill="#fff"/><circle cx="100" cy="20" r="12" fill="#fff"/>',
  cylindr: '<path fill="#17213F" d="M66 50L62 0H138L134 50Z"/><path fill="#E2463F" d="M65 36h70l-1 12H66z"/><rect x="44" y="46" width="112" height="11" rx="5.5" fill="#17213F"/>',
  koruna: '<path fill="#F5B82E" d="M56 56L50 14L76 34L100 6L124 34L150 14L144 56Z"/><circle cx="100" cy="42" r="6" fill="#E2463F"/><circle cx="74" cy="44" r="4.5" fill="#3BA7F0"/><circle cx="126" cy="44" r="4.5" fill="#3BA7F0"/>',
  sluchatka: '<path d="M34 96C30 20 170 20 166 96" fill="none" stroke="#17213F" stroke-width="10"/><rect x="18" y="82" width="26" height="42" rx="12" fill="#E2463F"/><rect x="156" y="82" width="26" height="42" rx="12" fill="#E2463F"/>',
  bryle: '<g fill="#fff" fill-opacity=".25" stroke="#17213F" stroke-width="6"><circle cx="74" cy="88" r="25"/><circle cx="126" cy="88" r="25"/></g>',
  paska: '<path d="M38 66L164 88" stroke="#17213F" stroke-width="6"/><path fill="#17213F" d="M102 72q26-8 48 8q-2 32-24 32t-24-40z"/>',
  motylek: '<path fill="#E2463F" d="M100 178L70 162V196ZM100 178L130 162V196Z"/><circle cx="100" cy="179" r="8" fill="#A82620"/>',
};
/** mood: idle | happy | oops | eat */
export function mascot(worn = {}, mood = 'idle') {
  const [c, d] = WEAR.find(w => w.id === worn.skin)?.c || ['#FF7F3F', '#D4551A'];
  const mouth = {
    idle: '<path d="M66 124Q100 156 134 124Q100 134 66 124Z" fill="#5A1230"/><path fill="#fff" d="M78 128l7 9 6-7zM109 130l6 7 7-9z"/>',
    happy: '<path d="M58 118Q100 128 142 118Q138 168 100 168T58 118Z" fill="#5A1230"/><path fill="#fff" d="M68 121l9 12 8-10zM115 123l8 10 9-12z"/><ellipse cx="100" cy="158" rx="20" ry="8" fill="#FF6B8B"/>',
    eat: '<ellipse cx="100" cy="140" rx="36" ry="30" fill="#5A1230"/><path fill="#fff" d="M76 118l9 11 7-15zM108 114l7 15 9-11z"/><ellipse cx="100" cy="160" rx="19" ry="8" fill="#FF6B8B"/>',
    oops: '<path d="M78 140Q100 126 122 140" fill="none" stroke="#5A1230" stroke-width="7" stroke-linecap="round"/>',
  }[mood];
  const p = mood === 'oops' ? 6 : 0;
  const eyes = `<g class="eyes"><circle cx="74" cy="88" r="21" fill="#fff"/><circle cx="126" cy="88" r="21" fill="#fff"/><circle cx="77" cy="${89 + p}" r="10" fill="#17213F"/><circle cx="123" cy="${89 + p}" r="10" fill="#17213F"/><circle cx="80" cy="${85 + p}" r="3.4" fill="#fff"/><circle cx="126" cy="${85 + p}" r="3.4" fill="#fff"/></g>`;
  const horns = `<g fill="${d}"><path d="M58 58C40 44 38 22 50 10C50 26 62 34 78 44Z"/><path d="M142 58C160 44 162 22 150 10C150 26 138 34 122 44Z"/></g>`;
  return `<svg class="mascot ${mood}" viewBox="0 -6 200 226" role="img" aria-label="Notožrout"><defs><linearGradient id="duha" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FF5D5D"/><stop offset=".35" stop-color="#FFC933"/><stop offset=".65" stop-color="#3DBB6C"/><stop offset="1" stop-color="#4C6FFF"/></linearGradient></defs>
  <ellipse cx="100" cy="212" rx="62" ry="7" fill="#17213F" opacity=".16"/>
  ${worn.hat && worn.hat !== 'sluchatka' ? '' : horns}<g fill="${d}"><ellipse cx="68" cy="206" rx="22" ry="10"/><ellipse cx="132" cy="206" rx="22" ry="10"/><path class="armL" d="M36 128C14 130 8 150 16 162C24 166 34 158 42 150Z"/><path class="armR" d="M164 128C186 130 192 150 184 162C176 166 166 158 158 150Z"/></g>
  <path fill="${c}" d="M100 40C148 40 168 74 168 122C168 178 146 206 100 206S32 178 32 122C32 74 52 40 100 40Z"/><ellipse cx="100" cy="176" rx="40" ry="24" fill="#fff" opacity=".22"/>
  ${eyes}${mouth}${['face', 'neck', 'hat'].map(s => WSVG[worn[s]] || '').join('')}</svg>`;
}

// ---- Drobné ikony ----
const I = p => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const ico = {
  back: I('<path d="M15 5l-7 7 7 7"/>'), play: I('<path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/>'), say: I('<path fill="currentColor" d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 010 6M18.3 6.2a8.5 8.5 0 010 11.6"/>'),
  close: I('<path d="M6 6l12 12M18 6L6 18"/>'), lock: I('<rect x="5" y="11" width="14" height="9" rx="2.5" fill="currentColor"/><path d="M8 11V8a4 4 0 018 0v3"/>'), hanger: I('<path d="M12 9V8a2.2 2.2 0 10-2.2-2.2M12 9l9 7.5H3z"/>'),
  gear: I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'), next: I('<path d="M9 5l7 7-7 7"/>'),
};
export const star = on => `<svg class="star ${on ? 'on' : ''}" viewBox="0 0 24 24"><path stroke-linejoin="round" stroke-width="2" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L12 17.3l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>`;
export const stars = (n, of = 3) => `<span class="stars" aria-label="${n} z ${of} hvězd">${Array.from({ length: of }, (_, i) => star(i < n)).join('')}</span>`;
export { DUR };
