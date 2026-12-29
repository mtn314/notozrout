import { S, record, pickWeighted, award } from './store.js';
import { midi, DUR, starsFor, gradeRhythm, keyHint, stepOf } from './music.js';
import { staff, glyph, mascot, ico, instrument } from './draw.js';
import { piano } from './piano.js';
import * as A from './audio.js';
import { pickOne } from './topics.js';

const $ = (s, r = document) => r.querySelector(s);
const PRAISE = ['Mňam!', 'Výborně!', 'To bylo dobré!', 'Paráda!', 'Křup!', 'Trefa!', 'Ještě!'];
const RETRY = ['Skoro. Zkus to znovu.', 'Tahle to není. Zkus jinou.', 'Ještě jednou.'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** plan: [{topic, lv}] – jedna položka na otázku. onEnd({stars, right, total}) */
export function play(root, { plan, award: [aT, aL], title, onEnd, onQuit }) {
  const used = new Set(), results = [], timers = new Set();
  let queue = plan.map(p => ({ ...p })), idx = 0, dead = false, moodT;
  const total = plan.length;
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) f(); }, ms); timers.add(t); };
  const quit = () => { dead = true; timers.forEach(clearTimeout); A.stopSeq(); A.hush(); };

  root.innerHTML = `<section class="play" style="--c:${plan[0].topic.color}">
    <header class="bar"><button class="round" data-a="quit" aria-label="Konec hry">${ico.close}</button>
      <div class="belly" role="progressbar" aria-label="${title}" aria-valuemin="0" aria-valuemax="${total}">${Array.from({ length: total }, () => '<i></i>').join('')}</div>
      <button class="cta small say" data-a="say">${ico.say} Přečíst</button></header>
    <div class="stage"><aside class="buddy"><div class="bubble" aria-live="polite" hidden></div><div class="monster"></div></aside><main class="card"><h2 data-a="say"></h2><div class="visual"></div></main></div>
    <div class="answers"></div></section>`;
  const el = { bar: $('.belly', root), h: $('h2', root), v: $('.visual', root), a: $('.answers', root), m: $('.monster', root), b: $('.bubble', root), card: $('.card', root), sec: $('.play', root) };
  $('.say', root).hidden = !A.hasSpeech;
  let q, tries, helped;

  const mood = (m, back) => { clearTimeout(moodT); el.m.innerHTML = mascot(S.worn, m); if (back) moodT = setTimeout(() => !dead && (el.m.innerHTML = mascot(S.worn)), back); };
  const bubble = t => { el.b.hidden = !t; el.b.textContent = t || ''; if (t) { el.b.classList.remove('pop'); void el.b.offsetWidth; el.b.classList.add('pop'); } };
  const speak = t => S.say && A.say(t);
  root.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'quit') { quit(); onQuit(); } if (a === 'say' && A.hasSpeech) { q.heard = true; A.read(q.say || q.ask); } };

  function feed(from) { // nota odletí Notožroutovi do pusy
    const g = document.createElement('div'); g.className = 'food'; g.innerHTML = glyph(pickOne(['q', 'e', 'h']));
    const r = (from || el.v).getBoundingClientRect(), t = el.m.getBoundingClientRect();
    document.body.append(g);
    const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, x1 = t.left + t.width / 2, y1 = t.top + t.height * 0.64;
    const done = () => { g.remove(); if (dead) return; A.sfx.chomp(); mood('happy', 1500); };
    mood('eat');
    if (calm.matches || !g.animate) return done();
    g.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 90}px) scale(1.35) rotate(-25deg)`, offset: 0.5 }, { transform: `translate(${x1}px,${y1}px) scale(.25) rotate(-70deg)` }], { duration: 480, easing: 'ease-in-out' }).onfinish = done;
  }
  const clearGo = () => el.card.querySelectorAll('.go').forEach(b => b.remove());
  const dots = () => { [...el.bar.children].forEach((d, i) => { d.className = i < results.length ? (results[i] ? 'ok' : 'meh') : i === results.length ? 'now' : ''; }); el.bar.setAttribute('aria-valuenow', results.length); };

  function solved({ from, wait = 0, first = tries === 0 && !helped } = {}) {
    if (!q || q.over) return; q.over = true;
    record(q.t.id, q.key, first, q.label);
    if (q.again) { /* oprava na konci kola už skóre nemění */ } else { results.push(first); if (!first && !q.t.song && q.kind !== 'rhythm' && queue.filter(x => x.again).length < 2) queue.push({ topic: q.t, lv: q.lv, again: q }); }
    dots(); A.sfx.good(); feed(from);
    let len = 0;
    if (q.playAfter && q.play) { later(() => { len = A.playSeq(q.play, { bpm: 110 }); }, 520); len = q.play.reduce((a, n) => a + n.b, 0) * 60 / 110; }
    if (first) { bubble(pickOne(PRAISE)); later(next, Math.max(1250, 700 + len * 1000, wait)); }
    else { bubble(q.reveal || 'Správně!'); speak(q.reveal); showNext(); }
  }
  function showNext() {
    clearGo();
    const b = document.createElement('button'); b.className = 'cta go'; b.innerHTML = `Dál ${ico.next}`; b.onclick = next;
    el.card.append(b);
  }
  function missed(btn, text) {
    tries++; A.sfx.bad(); mood('oops', 1100);
    if (btn) { btn.classList.add('no'); }
    const t = text || (tries <= 2 ? q.hint : q.reveal); bubble(t || pickOne(RETRY)); speak(t || '');
  }

  function next() {
    A.stopSeq(); A.hush(); timers.forEach(clearTimeout); timers.clear(); clearGo();
    const it = queue[idx++]; if (!it) return finish();
    if (it.again) q = { ...it.again, over: false, again: true, heard: false };
    else {
      const c = { pick: (t, a, k = String) => pickWeighted(t, a, k, used) };
      for (let i = 0; i < 14; i++) { q = it.topic.make(it.lv, c); if (!used.has(q.key)) break; }
      if (used.size > 5 || used.has(q.key)) used.clear();
      used.add(q.key); q.t = it.topic; q.lv = it.lv;
    }
    tries = 0; helped = false; dots(); mood('idle'); bubble(it.again ? 'Tuhle si dáme ještě jednou.' : '');
    el.sec.style.setProperty('--c', q.t.color); el.sec.dataset.kind = q.kind; el.h.textContent = q.ask;
    el.v.innerHTML = ''; el.a.className = 'answers'; el.a.innerHTML = ''; el.a.onclick = el.a.onpointerdown = null; el.v.onclick = null; el.a.removeAttribute('style');
    ({ choice, piano: keysQ, rhythm, song })[q.kind]();
    const text = q.say || q.ask;
    if (!q.autoplay) return later(() => speak(text), 250);
    // Ukázka začne, až hlas domluví. Když se hlas neozve, spustí se sama.
    const cur = q, start = () => { if (!dead && q === cur && !q.over && !q.heard) hearIt(); };
    if (S.say && A.canSay()) { later(() => A.say(text, start), 250); later(start, 7000); } else later(start, 700);
  }

  const hearIt = () => { q.heard = true; A.hush(); A.playSeq(q.play, { bpm: 110 }); };

  // --- výběr z možností ---
  function choice() {
    const listen = q.listen || q.autoplay;
    const btn = listen ? `<button class="cta listen">${ico.play} Poslechnout</button>` : '';
    el.v.innerHTML = (q.visual === 'ear' ? '' : q.visual || '') + btn; el.v.classList.toggle('none', !q.visual && !btn);
    el.card.classList.toggle('short', !q.visual);
    if (listen) { const b = $('.listen', el.v); b.onclick = hearIt; }
    el.a.classList.add('opts', q.row ? 'row' : 'grid');
    el.a.innerHTML = q.options.map((o, i) => `<button class="opt" data-i="${i}" ${o.aria ? `aria-label="${o.aria}"` : ''}>${o.html}</button>`).join('');
    el.a.onclick = e => {
      const b = e.target.closest('.opt'); if (!b || q.over || b.disabled) return;
      if (q.options[b.dataset.i].v === q.answer) { b.classList.add('yes'); solved({ from: b }); }
      else { b.disabled = true; missed(b); if (tries >= 2) [...el.a.children].forEach((x, i) => q.options[i].v === q.answer && x.classList.add('tip')); }
    };
  }

  // --- hraní na klaviaturu ---
  function keysQ() {
    let i = 0, miss = 0, held = [];
    // 1. chyba: co zaznělo a kam se posunout. 2. chyba: správná klávesa svítí a ostatní nehrají, aby nešlo jen zkoušet všechno.
    const wrong = m => {
      const want = q.expect[i][0]; P.mark(m, 'no', 350); miss++;
      if (miss === 1) { missed(null, stepOf(want) == null ? q.hint : keyHint(m, want)); if (q.shown != null && stepOf(m) != null) el.v.innerHTML = staff([{ t: 'note', s: q.shown, d: 'w', cls: 'hl' }, { t: 'note', s: stepOf(m), d: 'w', cls: 'played' }], { spread: 1.5 }) + '<p class="legend"><b class="hl">hledáš tuhle</b><b class="played">zahráno</b></p>'; }
      else { missed(null, (q.shown != null ? q.reveal + ' ' : '') + 'Zmáčkni klávesu, která svítí.'); show(); P.mark(want, 'tip'); P.lock(q.finale ? q.expect.slice(i).map(e => e[0]) : [want]); }
    };
    const show = () => { el.v.innerHTML = typeof q.visual === 'function' ? q.visual(i) : q.visual; };
    show(); el.card.classList.remove('short'); el.v.classList.remove('none');
    const P = piano(el.a, q.keys, q.labels, m => {
      if (q.over) return;
      if (m === q.expect[i][0]) {
        P.clear('tip'); P.lock(null); P.mark(m, 'yes', 500); i++; miss = 0; if (q.shown != null) show();
        while (i < q.expect.length && held.includes(q.expect[i][0])) { held = held.filter(x => x !== q.expect[i][0]); P.mark(q.expect[i][0], 'yes', 500); i++; }
        if (typeof q.visual === 'function') show();
        if (i === q.expect.length) { if (q.finale) later(() => q.finale.forEach(x => A.tone(x, 0, 1.2, 0.5)), 350); solved({ wait: q.finale ? 1900 : 0, first: tries <= (q.expect.length >= 8 ? 1 : 0) }); }
      } else if (q.finale && q.expect.slice(i).some(e => e[0] === m)) { // trojzvuk zmáčknutý naráz: na pořadí prstů nezáleží
        held.push(m); later(() => { if (held.includes(m) && !q.over) { held = held.filter(x => x !== m); wrong(m); } }, 160);
      } else wrong(m);
    });
  }

  // --- vyťukávání rytmu ---
  function rhythm() {
    el.card.classList.remove('short'); el.v.classList.remove('none');
    const flat = q.bars.flat(), B = 60 / q.bpm, exp = []; let id = 0, pos = 0;
    const items = []; q.bars.forEach((b, k) => { if (k) items.push({ t: 'bar' }); b.forEach(n => items.push({ ...n, id: id++ })); }); items.push({ t: 'end' });
    flat.forEach((n, i) => { if (n.t === 'note') exp.push({ i, t: pos * B }); pos += DUR[n.d].beats; });
    const len = pos * B, draw = () => { el.v.innerHTML = `<div class="count" aria-hidden="true">${Array.from({ length: q.beats }, (_, i) => `<b>${i + 1}</b>`).join('')}</div>` + staff(items, { single: true, spread: 1.15 }); };
    draw();
    el.a.classList.add('drumrow');
    el.a.innerHTML = `<button class="cta alt" data-r="hear">${ico.play} Poslechnout</button><button class="drum" aria-label="Buben">${instrument('buben')}</button><button class="cta" data-r="go">Ťukat ${ico.next}</button>`;
    const drum = $('.drum', el.a), hear = $('[data-r=hear]', el.a), go = $('[data-r=go]', el.a);
    let taps = null, t0 = 0, busy = false;
    const lit = (i, c) => el.v.querySelector(`[data-i="${i}"]`)?.classList.add(c);
    const beat = i => { [...$('.count', el.v).children].forEach((b, k) => b.classList.toggle('on', k === ((i % q.beats) + q.beats) % q.beats)); };
    const start = withDrum => { // doby běží podle hodin AudioContextu
      A.stopSeq(); A.hush(); timers.forEach(clearTimeout); timers.clear(); draw(); busy = true; hear.disabled = go.disabled = true;
      const a = A.ctx(), now = a.currentTime + 0.15; t0 = now + q.beats * B;
      for (let i = 0; i < q.beats + Math.round(len / B); i++) { A.click(now + i * B, i % q.beats === 0); later(() => beat(i), (0.15 + i * B) * 1000); }
      if (withDrum) flat.forEach((n, i) => { if (n.t !== 'note') return; const e = exp.find(x => x.i === i); A.drum(t0 + e.t); later(() => { lit(i, 'hl'); }, (t0 + e.t - a.currentTime) * 1000); });
      return (t0 - a.currentTime + len) * 1000;
    };
    const free = () => { busy = false; hear.disabled = go.disabled = false; [...$('.count', el.v).children].forEach(b => b.classList.remove('on')); };
    hear.onclick = () => { if (!busy && !q.over) { bubble('Poslouchej.'); later(free, start(true) + 100); } };
    go.onclick = () => {
      if (busy || q.over) return; taps = []; const ms = start(false); let away = false; const left = () => { away = true; }; document.addEventListener('visibilitychange', left); bubble(`Počítám do ${q.beats === 2 ? 'dvou' : q.beats === 3 ? 'tří' : 'čtyř'}, pak ťukej.`); drum.classList.add('ready');
      later(() => {
        document.removeEventListener('visibilitychange', left);
        if (away) { taps = null; drum.classList.remove('ready'); free(); return bubble('Zkusíme to ještě jednou.'); }
        const g = gradeRhythm(exp.map(e => e.t), taps.filter(t => t > -0.35)); taps = null; drum.classList.remove('ready'); free();
        exp.forEach((e, k) => lit(e.i, g.hits[k] ? 'done' : 'bad'));
        if (g.pass) { hear.disabled = go.disabled = true; return solved({ from: drum, wait: 1900 }); }
        tries++; A.sfx.bad(); mood('oops', 1200);
        if (tries >= 3) { helped = true; if (!$('.go', el.card)) skip(); }
        bubble(g.extra > 1 && g.hits.every(Boolean) ? 'Ťuknutí bylo moc. Zkus to znovu.' : g.hits.some(Boolean) ? 'Zelené noty se povedly. Poslechni si to a zkus znovu.' : 'Poslechni si to a pak ťukej se mnou.');
      }, ms + 250);
    };
    const skip = () => { const b = document.createElement('button'); b.className = 'cta go'; b.innerHTML = `Dál ${ico.next}`; b.onclick = () => { if (!q.over) { q.over = true; record(q.t.id, q.key, false, q.label); results.push(false); } next(); }; el.card.append(b); };
    const hit = () => { const a = A.ctx(); A.drum(); drum.classList.remove('hit'); void drum.offsetWidth; drum.classList.add('hit'); if (taps) taps.push(a.currentTime - (a.outputLatency || 0) - t0); };
    drum.onpointerdown = e => { e.preventDefault(); hit(); };
    drum.onclick = e => { if (e.detail === 0) hit(); }; // klávesnice
  }

  // --- písnička na klaviatuře ---
  function song() {
    el.card.classList.remove('short'); el.v.classList.remove('none');
    const s = q.song, all = s.bars.flatMap((b, k) => b.map(n => ({ ...n, bar: k }))), per = s.beats === 2 ? 4 : 2; let i = 0, miss = 0, bad = 0;
    const show = (at = i, demo) => {
      const page = Math.floor((all[Math.min(at, all.length - 1)].bar) / per), items = [{ t: 'time', n: s.beats }]; let id = s.bars.slice(0, page * per).flat().length;
      s.bars.slice(page * per, (page + 1) * per).forEach((b, k) => { if (k) items.push({ t: 'bar' }); beamCopy(b).forEach(n => { items.push({ ...n, cls: id < at ? 'done' : id === at ? 'hl' : '' }); id++; }); });
      items.push({ t: (page + 1) * per >= s.bars.length ? 'end' : 'bar' });
      // Vyměňuje se jen osnova. Tlačítko zůstává, aby se ťuknutí při přehrávání neztratilo.
      if (!$('.listen', el.v)) el.v.innerHTML = '<svg class="staff"></svg><button class="cta alt listen small"></button>';
      $('.staff', el.v).outerHTML = staff(items, { spread: 1.15 });
      const b = $('.listen', el.v), label = demo ? 'Zastavit' : 'Přehrát';
      if (b.dataset.l !== label) { b.dataset.l = label; b.innerHTML = `${ico.play} ${label}`; b.onclick = () => { if (demo) { A.stopSeq(); show(); } else run(); }; }
    };
    const run = () => { A.hush(); A.playSeq(all.map(n => ({ m: midi(n.s), b: DUR[n.d].beats })), { bpm: s.bpm, onNote: k => !dead && show(k, true), onEnd: () => !dead && show() }); };
    show(); bubble('Hraj noty jednu po druhé.');
    const P = piano(el.a, [60, 72], 'all', m => {
      if (q.over) return;
      if (m === midi(all[i].s)) {
        P.clear('tip'); P.lock(null); P.mark(m, 'yes', 250); i++; miss = 0; bubble(''); show();
        if (i === all.length) { q.ratio = bad <= 2 ? 1 : bad <= 7 ? 0.7 : 0.4; q.over = true; record('pisnicky', q.key, bad <= 2, q.label); results.push(bad <= 2); dots(); feed(); bubble('To byla celá písnička!'); later(finish, 2200); }
      } else { P.mark(m, 'no', 300); bad++; miss++; const want = midi(all[i].s); if (miss === 1) bubble(keyHint(m, want)); else { bubble('Zmáčkni klávesu, která svítí.'); P.mark(want, 'tip'); P.lock([want]); } }
    });
  }
  const beamCopy = b => { const c = b.map(n => ({ ...n })); let p = 0; c.forEach((n, i) => { const x = c[i + 1]; if (n.d === 'e' && !n.b && p % 1 === 0 && x?.d === 'e') n.b = x.b = 'g' + n.bar + '_' + i + '_' + Math.random(); p += DUR[n.d].beats; }); return c; };

  function finish() {
    const right = results.filter(Boolean).length, ratio = q?.ratio ?? right / total, st = starsFor(ratio), before = S.total;
    quit(); award(aT, aL, st); onEnd({ stars: st, right, total, before, song: !!q?.t.song });
  }
  next();
  return quit;
}
