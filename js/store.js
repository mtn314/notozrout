// Postup se ukládá jen v zařízení (localStorage). Nic se nikam neposílá.
const KEY = 'notozrout';
const base = () => ({ v: 1, total: 0, best: {}, items: {}, worn: {}, off: [], say: true, vol: 0.8, plays: 0 });
export const S = base();
try { // přebírají se jen hodnoty správného typu, zbytek zůstane výchozí
  const d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}, kind = x => Array.isArray(x) ? 'array' : x === null ? 'null' : typeof x;
  for (const k of Object.keys(S)) if (kind(d[k]) === kind(S[k])) S[k] = d[k];
  for (const m of [S.best, S.items]) for (const k of Object.keys(m)) if (!m[k] || typeof m[k] !== 'object') delete m[k];
} catch { /* poškozená data = začínáme znovu */ }
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* soukromý režim */ } };
export const reset = () => { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, base()); save(); };
export const bestOf = (t, lv) => S.best[t]?.[lv] || 0;
export function award(t, lv, stars) { S.total += stars; if (t !== 'mix') { (S.best[t] ||= {})[lv] = Math.max(bestOf(t, lv), stars); } S.plays++; save(); }
// Klouzavá chybovost položky: 0 = jde, 1 = nejde.
export function record(t, key, ok, label) {
  const m = S.items[t] ||= {}, i = m[key] ||= { e: 0.4, n: 0 };
  i.e = i.e * 0.65 + (ok ? 0 : 0.35); i.n++; if (label) i.l = label; save();
}
export function pickWeighted(t, items, key, avoid = new Set()) {
  let pool = items.filter(x => !avoid.has(key(x))); if (!pool.length) pool = items;
  const w = pool.map(x => 0.35 + (S.items[t]?.[key(x)]?.e ?? 0.6) * 2);
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  return pool[Math.max(0, w.findIndex(v => (r -= v) <= 0))];
}
