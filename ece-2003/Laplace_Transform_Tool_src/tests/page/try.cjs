// Check-my-answer and drag, through the page
const P = require('./page.cjs'), { w, $ } = P; P.click('tab-inv');
const check = (F, list) => { P.type('inv', F); for (const x of list) { P.type('mine', x); console.log(`${F}  |  ${x}\n   ` + (P.text('mineRead') + ' / ' + P.text('verdict')).replace(/\n/g, ' ; ')); } };
P.click(P.D.querySelector('[data-mode=check]'));
check('(2s+3)/(s^2+5s+6)', ['', '3e^(-3t) - e^(-2t)', '-e^(-2t)+3e^(-3t)u(t)', '3e^(-3t) + e^(-2t)', '3e^(-2t) - e^(-3t)', '3e^(3t) - e^(-2t)', '-e^(-2t)', '1.508sin(3.317t)', '3e^-3t', 'x+1']);
check('(s+3)/(s^2+2s+5)', ['e^(-t)(cos(2t)+sin(2t))', '1.41e^(-t)cos(2t-45°)', 'e^(-t)cos(2t)', 'e^(-t)(cos(2t)+3sin(2t))']);
check('(2s^2+3s+1)/(2s^2+8s+6)', ['-2.5e^(-3t)', 'δ(t)-2.5e^(-3t)', '1-2.5e^(-3t)']);
check('(3s+1)/(s+2)^3', ['3t e^(-2t)-5t^2e^(-2t)', '3t e^(-2t)-2.5t^2e^(-2t)']);
check('1/(s^2+3s+1)', ['0.447e^(-0.382t)-0.447e^(-2.62t)']);
check('e^(-2s)/s', ['u(t-2)', 'u(t)', 'u(t-3)']);
console.log('hidden answer:', JSON.stringify(P.text('invOut')), 'steps hidden', $('invStepsBox').hidden);
P.click(P.D.querySelector('[data-mode=show]'));
// drag: svg box 640x236 in client pixels
const svg = $('invPlane'); svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 236 });
const ev = (t, x, y, el = svg) => el.dispatchEvent(new w.PointerEvent(t, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));
const at = i => { const g = P.D.querySelector(`#invPlane .drag[data-i="${i}"]`), m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform')); return [g, +m[1], +m[2]]; };
const raf = () => new Promise(r => w.requestAnimationFrame(() => r()));
const drag = async (i, dx, dy) => { const [g, x, y] = at(i); ev('pointerdown', x, y, g); for (let k = 1; k <= 4; k++) { ev('pointermove', x + dx * k / 4, y + dy * k / 4); await raf(); await raf(); } ev('pointerup', x + dx, y + dy); console.log(`drag ${i} by ${dx},${dy}: ${$('inv').value}\n   ${P.text('invOut').replace(/\n/g, ' ; ')}\n   ${P.text('planeCap')}  back:${!$('putBack').hidden}`); };
(async () => {
  P.type('inv', '(2s+3)/(s^2+5s+6)'); await drag(0, 40, 0); await drag(0, -60, 10); P.click('putBack'); console.log('back to', $('inv').value);
  P.type('inv', '10/(s+2)^2'); await drag(0, 0, -60); await drag(0, 100, 0); await drag(0, 0, 80); await drag(0, -80, 0);
  P.type('inv', '(s+3)/(s^2+2s+5)'); await drag(0, 90, -10); await drag(0, 60, 0);
  P.type('inv', '-10^4/(s^2+10^4s+10^9)'); await drag(0, -100, 20);
  P.type('inv', '(s+1)/((s+2)(s+3))'); await drag(0, 200, 0);
  P.type('inv', '1/(s^2+3s+1)'); await drag(1, 30, 0);
  P.type('inv', 'e^(-s)/(s+1)'); await drag(0, -50, 0);
  P.type('inv', '(s+a)/((s+a)^2+w^2)'); await drag(0, -50, 0);
  P.type('inv', '1/(s(s+1))'); await drag(0, -30, 0);
  const g = P.D.querySelector('#invPlane .drag[data-i="1"]'); g.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); console.log('key', $('inv').value, P.D.activeElement.getAttribute('aria-valuetext'));
  if (P.errs.length) console.log('ERRORS', P.errs.slice(0, 3)); process.exit(0);
})();
