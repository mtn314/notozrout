import { tone, ctx } from './audio.js';
const WHITE = [0, 2, 4, 5, 7, 9, 11], NAMES = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'H' };
/** Klaviatura na dotyk. onKey(midi, element) */
export function piano(el, [lo, hi], labels, onKey) {
  const ws = []; for (let m = lo; m <= hi; m++) if (WHITE.includes(m % 12)) ws.push(m);
  const W = 100 / ws.length;
  el.className = 'answers piano'; el.style.setProperty('--n', ws.length);
  el.innerHTML = ws.map((m, i) => `<button class="wk" data-m="${m}" aria-label="klávesa ${NAMES[m % 12]}" style="left:${i * W}%;width:${W}%">${labels === 'all' || (labels === 'c' && m % 12 === 0) ? `<span>${NAMES[m % 12]}</span>` : ''}</button>`).join('')
    + ws.map((m, i) => m + 1 <= hi && !WHITE.includes((m + 1) % 12) ? `<button class="bk" data-m="${m + 1}" aria-label="černá klávesa" style="left:${(i + 1) * W - W * 0.31}%;width:${W * 0.62}%"></button>` : '').join('');
  const hit = b => { const m = +b.dataset.m; ctx(); tone(m, 0, 0.55, 0.8); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 170); onKey(m, b); };
  el.onpointerdown = e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); hit(b); } };
  el.onclick = e => { if (e.detail === 0) { const b = e.target.closest('button'); if (b) hit(b); } }; // klávesnice, čtečky
  const at = m => el.querySelector(`[data-m="${m}"]`);
  return {
    mark(m, cls, ms) { const b = at(m); if (!b) return; b.classList.add(cls); if (ms) setTimeout(() => b.classList.remove(cls), ms); },
    clear(cls) { el.querySelectorAll('.' + cls).forEach(b => b.classList.remove(cls)); },
  };
}
