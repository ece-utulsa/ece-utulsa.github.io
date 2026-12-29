// Loads the built page in jsdom. NODE_PATH must hold jsdom. Exports helpers.
const { JSDOM, VirtualConsole } = require('jsdom'), fs = require('fs'), path = require('path');
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(e.detail?.stack || e.message)); vc.on('error', (...a) => errs.push(a.map(x => x && x.stack || x).join(' ')));
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.matchMedia = () => ({ matches: true }); w.SVGElement.prototype.setPointerCapture = () => {}; w.Element.prototype.setPointerCapture = () => {}; w.PointerEvent = class extends w.MouseEvent { constructor(t, o) { super(t, o); this.pointerId = 1; } }; } });
const w = dom.window, D = w.document, $ = id => D.getElementById(id);
const text = el => {  // fractions as (a)/(b), powers as ^( )
  if (el.nodeType === 3) return el.textContent; if (el.hidden || el.tagName === 'STYLE') return ''; const c = el.classList;
  if (c && c.contains('vh')) return ''; const k = [...el.childNodes].map(text).join('');
  if (c && c.contains('nu')) return '(' + k + ')'; if (c && c.contains('de')) return '/(' + k + ')'; if (el.tagName === 'SUP') return '^' + (k.length > 1 ? '(' + k + ')' : k); if (el.tagName === 'SUB') return '_' + k;
  return k + (/^(DIV|P|LI|TR|SUMMARY|BUTTON)$/.test(el.tagName) ? '\n' : /^(TD|TH)$/.test(el.tagName) ? ' | ' : '');
};
const type = (id, v) => { $(id).value = v; $(id).dispatchEvent(new w.Event('input', { bubbles: true })); };
const click = el => (typeof el === 'string' ? $(el) : el).dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const openSteps = id => { $(id + 'StepsBox').open = true; $(id + 'StepsBox').dispatchEvent(new w.Event('toggle')); };
const tidy = s => s.replace(/\n{2,}/g, '\n').trim();
module.exports = { w, D, $, text: x => tidy(text(typeof x === 'string' ? $(x) : x)), type, click, openSteps, errs };
