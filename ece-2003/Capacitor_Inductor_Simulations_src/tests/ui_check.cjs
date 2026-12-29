/* Presses everything in a simulated browser: every control updates while paused (with and without reduced motion), nothing is drawn while idle, shown numbers match the engine. */
const open = require('./page.cjs'); let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL', t); } };
const PF = { G: 1e9, M: 1e6, k: 1e3, '': 1, m: 1e-3, 'µ': 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 };
const read = t => { const m = t.replace(/−/g, '-').match(/=?\s*(-?[\d.]+) ([GMkmµnpf]?)(V·s|Wb-turns|[VACJWFHT])/); return m ? [+m[1] * PF[m[2]], .51 * PF[m[2]] * 10 ** -((m[1].split('.')[1] || '').length)] : null; };
for (const name of ['capacitor', 'inductor']) for (const still of [false, true]) {
  const P = open(name, { still }), { D, $, T, w } = P, tag = name + (still ? ' still ' : ' ');
  ok(!P.errs.length, tag + 'load ' + P.errs[0]); ok(P.asked() === 0, tag + 'draws at rest');
  const words = () => $('stage').textContent;
  const match = where => { const o = T.run.at(T.st[T.st.tab].t), cap = name === 'capacitor';
    const G = [...D.querySelectorAll('#gr text[font-size="20"]')].map(x => read(x.textContent)); [o.x, o.y, T.st.third === 'w' ? o.w : o.p].forEach((v, j) => ok(G[j] && Math.abs(G[j][0] - v) <= G[j][1], `${tag}${where} graph ${j}: ${G[j]} vs ${v}`));
    const L = [...D.querySelectorAll('#pic text')].map(x => x.textContent); for (const [s, v] of [['v', cap ? o.x : o.y], ['i', cap ? o.y : o.x], [cap ? 'q' : 'ψ', o.s], ['w', o.w]]) { const t = L.find(t => t.startsWith(s) && / = /.test(t)), r = t && read(t); ok(r && Math.abs(r[0] - v) <= r[1], `${tag}${where} picture ${s}: ${t} vs ${v}`); }
    const r = read($('rule').textContent.split('=').pop().replace(/^/, '= ')), v = T.st.tab === 'sh' && T.st.sh.drive === 'y' ? o.x : o.y; ok(/infinite/.test($('rule').textContent) || r && Math.abs(r[0] - v) <= r[1], tag + where + ' rule ' + $('rule').textContent + ' ' + v); };
  for (const tab of ['sw', 'sh', 'bd']) {
    T.setTab(tab); const shapes = tab === 'sh' ? ['ramp', 'triangle', 'sine', 'square', 'pulse', 'sawtooth'] : [null];
    for (const drive of tab === 'sh' ? ['x', 'y'] : [null]) for (const sh of shapes) {
      if (sh) { T.st.sh.drive = drive; T.st.sh.shape = sh; T.setTab('sh'); T.st.sh.t = 1.1e-3; T.changed(); }
      for (const id of [...D.querySelectorAll('#ctl input[type=range]')].map(x => x.id)) {
        if (id === 'rb') { T.st.sw.events = [{ t: 0, pos: 'A' }, { t: 1, pos: 'B' }]; T.st.sw.t = 1.001; T.changed(); }
        if (id === 'duty') { T.st.sh.t = 1.9e-3; T.changed(); } if (id === 'edge') { T.st.sh.t = sh === 'sawtooth' ? 3.95e-3 : .1e-3; T.changed(); }
        const e = $(id), a = words(), old = e.value; for (const v of [e.min, e.max, (+e.min + +e.max) / 2]) { P.slide(id, v); if (tab !== 'bd') match(`${tab} ${sh || ''} ${drive || ''} ${id}=${v}`); ok(!/NaN|undefined|Infinity/.test($('stage').innerHTML), `${tag} NaN ${tab} ${id} ${v}`); }
        P.slide(id, e.max); const b = words(); P.slide(id, e.min); ok(words() !== b, `${tag}${tab} ${sh} ${id} changes nothing`); P.slide(id, old); }
      if (tab !== 'bd') for (const f of [0, 137, 500, 823, 1000]) { P.slide('scrub', f); match(`${tab} ${sh} t=${f}`); }
    }
    ok(P.asked() === 0, tag + tab + ' drew frames while paused');
  }
  T.setTab('sw'); P.press('Start over'); P.press('Play'.replace(/^/, '▶ '));
  if (!still) { P.frames(3000); ok(Math.abs(T.st.sw.t - .75) < .05, tag + 'pace ' + T.st.sw.t); $('flip').click(); ok(T.playing, 'flip keeps playing'); P.frames(1000); match('flipped'); ok(T.run.pieces.length === 2, 'flip'); $('play').click(); ok(P.frames(2000) === 0, tag + 'runs after pause'); $('play').click(); const left = P.frames(20000); ok(left === 0 && !T.playing && T.st.sw.t === 3, tag + 'stops at end'); const x = T.run.at(3).x; $('flip').click(); ok(T.st.sw.t === 0 && Math.abs(T.run.at(0).x - x) < 1e-9, tag + 'flip at end carries on'); match('carried'); }
  else { ok(P.asked() === 0, tag + 'reduced motion uses frames'); $('play').click(); }
  $('auto').click(); ok(T.run.pieces.length === 6, 'auto'); match('auto'); P.press('Power p'); match('power'); $('darkBtn').click(); ok(D.documentElement.dataset.view === 'dark', 'dark'); $('helpBtn').click(); ok(!$('help').hidden, 'help');
  for (const b of [...$('exps').querySelectorAll('button')]) { b.click(); ok(!P.errs.length, tag + 'try ' + P.errs[0]); console.log(tag, T.st.tab, $('stage').textContent.replace(/\s+/g, ' ').match(/(Nothing|Nearly|Zero|Charging|Settled|Turning|Storing|Holding|Dying|Building|Giving|The current|[\d.]+ \wF is).{0,60}/)?.[0]); }
  ok(!P.errs.length, tag + P.errs[0]);
}
console.log(n, 'checks,', bad, 'failed'); process.exit(bad ? 1 : 0);
