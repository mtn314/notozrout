import { S, save, reset, bestOf } from './store.js';
import { TOPICS, topic, shuffle } from './topics.js';
import { mascot, stars, star, ico, WEAR } from './draw.js';
import { play } from './play.js';
import * as A from './audio.js';

const root = document.getElementById('app');
let stop = null;
const upcoming = () => WEAR.find(w => S.total < w.at);
A.vol.v = S.vol;

const go = (name, ...a) => { stop?.(); stop = null; A.stopSeq(); A.hush(); root.onclick = null; root.dataset.screen = name; screens[name](...a); scrollTo(0, 0); };
const act = map => { root.onclick = e => { const b = e.target.closest('[data-a]'); if (b) map[b.dataset.a]?.(b); }; };
// Tlačítko zpět na Androidu vrací na domovskou obrazovku místo ukončení aplikace.
const deep = () => { if (!history.state?.in) history.pushState({ in: 1 }, ''); };
let leaving = false; // druhé rychlé ťuknutí na zpět nesmí aplikaci zavřít
addEventListener('popstate', () => { leaving = false; go('home'); });
const home = () => { if (leaving) return; if (history.state?.in) { leaving = true; history.back(); } else go('home'); };

const levelNow = t => { let l = 0; t.levels.forEach((_, i) => { if (bestOf(t.id, i) >= 2) l = Math.min(i + 1, t.levels.length - 1); }); return l; };
const start = (t, lv) => { deep(); root.dataset.screen = 'play'; stop = play(root, { plan: Array.from({ length: t.count || 8 }, () => ({ topic: t, lv })), award: [t.id, lv], title: t.name, onQuit: () => go('topic', t), onEnd: r => go('result', r, () => start(t, lv), t, lv) }); };
const mixTopics = () => { const on = TOPICS.filter(t => !t.song && !S.off.includes(t.id)), quick = on.filter(t => t.id !== 'rytmus'); return quick.length ? quick : on; };
const mix = () => {
  const ts = shuffle(mixTopics());
  if (!ts.length) return go('home');
  deep(); root.dataset.screen = 'play';
  stop = play(root, { plan: Array.from({ length: ts[0].count || 8 }, (_, i) => { const t = ts[i % ts.length]; return { topic: t, lv: levelNow(t) }; }), award: ['mix', 0], title: 'Dnešní porce', onQuit: home, onEnd: r => go('result', r, mix) });
};

const screens = {
  home() {
    const n = upcoming(), prev = [...WEAR].reverse().find(w => S.total >= w.at)?.at || 0;
    root.innerHTML = `<section class="home"><aside class="hero"><div class="top"><div class="count">${star(true)}<b>${S.total}</b></div><button class="round parents" data-hold aria-label="Pro rodiče, podržte">${ico.gear}</button></div><div class="monster" data-a="poke">${mascot(S.worn)}</div>
      <h1>Notožrout má hlad</h1>${mixTopics().length ? `<button class="cta big" data-a="mix">Nakrmit ${ico.next}</button>` : ''}
      <button class="gift" data-a="wear">${ico.hanger}<span>${n ? `<em>${n.name}</em><i class="track"><i style="width:${Math.round((S.total - prev) / (n.at - prev) * 100)}%"></i></i><small>ještě ${n.at - S.total} ★</small>` : '<em>Šatník je plný!</em>'}</span></button></aside>
      <main class="tiles">${TOPICS.filter(t => !S.off.includes(t.id)).map(t => { const got = t.levels.reduce((a, _, i) => a + bestOf(t.id, i), 0); return `<button class="tile" style="--c:${t.color}" data-a="open" data-id="${t.id}"><span class="pic">${t.icon()}</span><b>${t.name}</b><i class="track" aria-label="${got} z ${t.levels.length * 3} hvězd"><i style="width:${got / t.levels.length / 3 * 100}%"></i></i></button>`; }).join('')}</main></section>`;
    act({ mix, wear: () => { deep(); go('wear'); }, open: b => { deep(); go('topic', topic(b.dataset.id)); }, poke: b => { b.innerHTML = mascot(S.worn, 'happy'); A.sfx.chomp(); setTimeout(() => { if (b.isConnected) b.innerHTML = mascot(S.worn); }, 900); } });
    const h = root.querySelector('[data-hold]'); let t;
    const off = () => { clearTimeout(t); h.classList.remove('holding'); };
    h.onpointerdown = () => { h.classList.add('holding'); t = setTimeout(() => { deep(); go('parents'); }, 1200); }; h.onpointerup = h.onpointerleave = h.onpointercancel = off; h.oncontextmenu = e => e.preventDefault();
    h.onclick = e => { if (e.detail === 0) { deep(); go('parents'); } else A.toast('Pro rodiče: tlačítko chvíli podržte.'); };
  },

  topic(t) {
    root.innerHTML = `<section class="topic" style="--c:${t.color}"><header class="bar"><button class="round" data-a="home" aria-label="Zpět">${ico.back}</button><h1>${t.name}</h1><span class="pic">${t.icon()}</span></header>
      <div class="levels ${t.song ? 'songs' : ''}">${t.learn ? `<button class="level learn" data-a="learn"><span class="num">${ico.play}</span><b>Ukaž mi to</b></button>` : ''}
      ${t.levels.map((l, i) => `<button class="level" data-a="play" data-i="${i}"><span class="num">${i + 1}</span><b>${l}</b>${stars(bestOf(t.id, i))}</button>`).join('')}</div></section>`;
    act({ home, learn: () => go('learn', t), play: b => start(t, +b.dataset.i) });
  },

  learn(t, i = 0) {
    const L = t.learn[i], last = i === t.learn.length - 1;
    root.innerHTML = `<section class="learnview" style="--c:${t.color}"><header class="bar"><button class="round" data-a="back" aria-label="Zpět">${ico.back}</button><div class="belly">${t.learn.map((_, k) => `<i class="${k <= i ? 'ok' : ''}"></i>`).join('')}</div>${A.hasSpeech ? `<button class="cta small" data-a="say">${ico.say} Přečíst</button>` : ''}</header>
      <main class="card"><div class="visual">${L.v()}</div><p data-a="say">${L.t}</p></main>
      <footer>${i ? `<button class="round light" data-a="prev" aria-label="Předchozí">${ico.back}</button>` : '<span></span>'}${L.p ? `<button class="cta alt" data-a="play">${ico.play} Přehrát</button>` : ''}<button class="cta" data-a="next">${last ? 'Jdu hrát' : 'Dál'} ${ico.next}</button></footer></section>`;
    if (S.say) A.say(L.t);
    act({ back: () => go('topic', t), prev: () => go('learn', t, i - 1), next: () => last ? start(t, levelNow(t)) : go('learn', t, i + 1), say: () => A.hasSpeech && A.read(L.t), play: () => { A.hush(); A.playSeq(L.p, { bpm: 96 }); } });
  },

  result(r, again, t, lv) {
    const fresh = WEAR.filter(w => w.at > r.before && w.at <= S.total)[0];
    if (fresh) { S.worn[fresh.slot] = fresh.id; save(); }
    const nextLv = t && r.stars >= 2 && lv + 1 < t.levels.length;
    const msg = r.stars === 3 ? 'To byla hostina!' : r.stars === 2 ? 'Dobře jsem se najedl!' : 'Mňam, dej mi ještě!';
    root.innerHTML = `<section class="result"><div class="monster">${mascot(S.worn, 'happy')}</div><div><h1>${msg}</h1><div class="bigstars">${[0, 1, 2].map(i => star(i < r.stars)).join('')}</div>
      <p>${r.song ? 'Písnička dohrána.' : `Napoprvé správně: ${r.right} z ${r.total}`}</p>${fresh ? `<p class="fresh">Nová věc do šatníku: <b>${fresh.name}</b></p>` : ''}
      <div class="btns">${nextLv ? `<button class="cta big" data-a="next">${t.song ? "Další písnička" : "Další úroveň"} ${ico.next}</button><button class="cta alt" data-a="again">Znovu</button>` : `<button class="cta big" data-a="again">Ještě jednou</button>`}<button class="cta alt" data-a="home">Domů</button></div></div></section>`;
    A.sfx.win(); if (S.say) A.say(fresh ? `${msg} Máš novou věc do šatníku.` : msg);
    act({ home, again, next: () => start(t, lv + 1) });
  },

  wear() {
    root.innerHTML = `<section class="wear"><header class="bar"><button class="round" data-a="home" aria-label="Zpět">${ico.back}</button><h1>Šatník</h1><span class="count">${star(true)}<b>${S.total}</b></span></header>
      <div class="split"><div class="monster">${mascot(S.worn, 'happy')}</div><div class="items">${WEAR.map(w => { const ok = S.total >= w.at, on = S.worn[w.slot] === w.id; return `<button class="item ${on ? 'on' : ''}" data-a="put" data-id="${w.id}" ${ok ? '' : 'disabled'} aria-pressed="${on}">${mascot({ [w.slot]: w.id })}<b>${ok ? w.name : `${w.at} ★`}</b>${ok ? '' : ico.lock}</button>`; }).join('')}</div></div></section>`;
    act({ home, put: b => { const w = WEAR.find(x => x.id === b.dataset.id); if (S.worn[w.slot] === w.id) delete S.worn[w.slot]; else S.worn[w.slot] = w.id; save(); A.sfx.good(); screens.wear(); } });
  },

  parents() {
    const hard = Object.entries(S.items).flatMap(([t, m]) => Object.values(m).filter(i => i.n >= 2 && i.e > 0.3 && i.l).map(i => ({ t: topic(t)?.name, ...i }))).sort((a, b) => b.e - a.e).slice(0, 8);
    root.innerHTML = `<section class="parentsview"><header class="bar"><button class="round" data-a="home" aria-label="Zpět">${ico.back}</button><h1>Pro rodiče</h1></header><div class="cols">
      <div class="panel"><h2>Co se teď učí</h2><p>Vypnutá témata zmizí z domovské obrazovky i z tlačítka Nakrmit.</p>${TOPICS.map(t => `<label class="sw"><span>${t.name}</span><input type="checkbox" data-t="${t.id}" ${S.off.includes(t.id) ? '' : 'checked'}></label>`).join('')}</div>
      <div class="panel"><h2>Co procvičit</h2>${hard.length ? `<ul>${hard.map(h => `<li><b>${h.l}</b><span>${h.t}</span></li>`).join('')}</ul>` : '<p>Až bude odehráno víc kol, uvidíte tu, co dělá potíže.</p>'}<p>Odehraná kola: ${S.plays}</p></div>
      <div class="panel"><h2>Zvuk</h2><label class="sw"><span>Hlasitost</span><input type="range" min="0.1" max="1" step="0.1" value="${S.vol}" data-vol></label>
      <label class="sw"><span>Předčítat zadání</span><input type="checkbox" data-say ${S.say ? 'checked' : ''} ${A.canSay() ? '' : 'disabled'}></label>${A.canSay() ? '' : '<p>V zařízení není český hlas. Přidáte ho v nastavení Androidu: Převod textu na řeč, modul Google, čeština. Pak aplikaci zavřete a otevřete.</p>'}
      <h2>Data</h2><p>Postup je uložený jen v tomto zařízení.</p><button class="cta danger" data-a="wipe">Smazat postup</button></div></div></section>`;
    act({ home, wipe: b => { if (b.dataset.sure) { if (Date.now() - b.dataset.sure < 1000) return; // dvojklik nestačí
      reset(); A.vol.v = S.vol; home(); } else { b.dataset.sure = Date.now(); b.textContent = 'Opravdu smazat všechny hvězdy?'; } } });
    root.querySelector('.cols').onchange = e => { const x = e.target; if (x.dataset.t) S.off = TOPICS.map(t => t.id).filter(id => !root.querySelector(`[data-t="${id}"]`).checked); if ('vol' in x.dataset) { S.vol = A.vol.v = +x.value; A.tone(67); } if ('say' in x.dataset) S.say = x.checked; save(); };
  },
};
go('home');
// Celá obrazovka na šířku se zapíná až ťuknutím. V manifestu být nesmí: Xiaomi pak aplikaci z plochy nespustí.
const installed = matchMedia('(display-mode: standalone)');
document.addEventListener('click', () => {
  if (!installed.matches || document.fullscreenElement) return;
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => { /* jde to i bez toho */ });
}, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { A.stopSeq(); A.hush(); } });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'))) navigator.serviceWorker.register('sw.js');
