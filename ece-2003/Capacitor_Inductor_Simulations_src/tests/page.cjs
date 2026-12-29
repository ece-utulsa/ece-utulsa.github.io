/* Opens a built page in a simulated browser (jsdom). page(name, {still}) → {w, $, T(simTest), errs, frames()} . Needs jsdom on NODE_PATH. */
const { JSDOM, VirtualConsole } = require('jsdom'), fs = require('fs'), path = require('path');
module.exports = (name, o = {}) => {
  const vc = new VirtualConsole(), errs = []; vc.on('jsdomError', e => errs.push(e.detail?.stack || e.message)); vc.on('error', (...a) => errs.push(a.join(' ')));
  let q = [], asked = 0, now = 1000;
  const d = new JSDOM(fs.readFileSync(path.join(require('./where.cjs'), name + '.html'), 'utf8'), { runScripts: 'dangerously', virtualConsole: vc, beforeParse(w) { w.matchMedia = () => ({ matches: !!o.still }); w.requestAnimationFrame = f => { asked++; q.push(f); return asked; }; w.HTMLElement.prototype.scrollIntoView = () => {}; } });
  const w = d.window, $ = id => w.document.getElementById(id);
  return { w, D: w.document, $, T: w.simTest, errs, frames(ms, step = 16.7) { const end = now + ms; while (now < end && q.length) { now += step; const f = q; q = []; f.forEach(g => g(now)); } return q.length; }, asked: () => asked,
    slide(id, v) { const e = $(id); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); }, press(t) { const b = [...w.document.querySelectorAll('button')].find(b => b.textContent.trim() === t); if (!b) throw Error('no button ' + t); b.click(); } };
};
