/* Developer test (not acceptance) for the 3D motor's drawing limits and its fallback, v0.9.0 stage 2 (briefing §5 and §6).
 * Runs the built page in Chromium (software GL) and counts drawn pictures from outside the page: a picture is an animation
 * frame in which WebGL drew anything. Test-only instrumentation is injected by Playwright; nothing is added to the shipped file.
 * Usage: node tests/stage3d_quiet.js [--long]   (--long also waits out the 60 s rest)
 * Needs Playwright (NODE_PATH=$(npm root -g)). Exit 1 on any failure.
 */
'use strict';
const path = require('path');
const { chromium } = require('playwright');

const VERSION = require('fs').readFileSync(path.join(__dirname, '..', 'build.py'), 'utf8').match(/VERSION = '([^']+)'/)[1];
const FILE = path.resolve(__dirname, '..', '..', 'DC_Shunt_Motor_Design_' + VERSION + '.html');
const LONG = process.argv.includes('--long');
const GL_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const SETTLE_MS = 3500, COUNT_MS = 2000, SLACK = 1.1;          // ms to come to rest, ms counted, allowance for timer jitter
const TURN_FPS = 30, SAVER_FPS = 20, DRAG_FPS = 60, REST_S = 60, MAX_DOTS = 1.3e6, MAX_RATIO = 1.5;
const IGNORED = /deprecated with r150|GL Driver Message|GPU stall/;

/* Counts animation frames that drew, WebGL contexts made, and CSP violations. Injected before the page's own script. */
const PROBE = cheap => {
  const P = { drew: false, frames: 0, contexts: 0, csp: [] };
  Object.defineProperty(window, '__probe', { value: P });
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue;
    for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const o = C.prototype[f]; if (o) C.prototype[f] = function () { P.drew = true; return cheap ? undefined : o.apply(this, arguments); };
    }
  }
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t) { const had = this.__had; const c = gc.apply(this, arguments); if (c && /webgl/.test(t) && !had) { this.__had = 1; P.contexts++; } return c; };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(t => { P.drew = false; cb(t); if (P.drew) P.frames++; });
  document.addEventListener('securitypolicyviolation', e => P.csp.push(e.violatedDirective + ' ' + e.blockedURI));
};

let fails = 0, passes = 0;
function check(name, ok, detail) { if (ok) passes++; else fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? ' — ' + JSON.stringify(detail) : '')); }

/** Pictures drawn per second over ms. */
async function rate(p, ms) {
  const a = await p.evaluate(() => window.__probe.frames); await p.waitForTimeout(ms);
  const b = await p.evaluate(() => window.__probe.frames); return (b - a) / (ms / 1000);
}

/** v0.9.0: the opening screen shows first; a key finishes its build and "Start designing" opens the tool. */
async function passIntro(p) { await p.keyboard.press('Shift'); await p.click('#in-bdesign'); await p.waitForTimeout(SETTLE_MS); }
/** From the step screen to the old screen's machine views (v0.9.0 stage 4: one press away, in the menu). */
async function toMachine(p) { await p.click('#st-bmenu'); await p.click('#st-mbody .st-mall button:text-is("Test bench")'); await p.waitForTimeout(300); await p.click('.tabs button[data-view="machine"]'); await p.waitForTimeout(SETTLE_MS); }

async function main() {
  const b = await chromium.launch({ args: GL_ARGS });
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(PROBE, false);
  const p = await ctx.newPage(), logs = [];
  p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !IGNORED.test(m.text())) logs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => logs.push('pageerror: ' + e.message));
  const blank = path.join(require('os').tmpdir(), 'stage3d_blank.html'); require('fs').writeFileSync(blank, '<!DOCTYPE html><title>blank</title>');
  const bp = await ctx.newPage(); await bp.goto('file://' + blank); const base = await bp.evaluate(() => Object.keys(window)); await bp.close();
  await p.goto('file://' + FILE); await p.waitForTimeout(SETTLE_MS);
  check('opening screen: the one surface is in the introduction', await p.evaluate(() => document.querySelectorAll('.stage3d').length === 1 && !!document.querySelector('#in-stage > .stage3d')));
  await passIntro(p);
  // v0.9.0 stage 4: the fourteen-decision screen shows the surface first; the old screen's machine views are one press away
  check('step screen: the one surface is in the main view', await p.evaluate(() => document.querySelectorAll('.stage3d').length === 1 && !!document.querySelector('#st-stage > .stage3d')));
  await toMachine(p);

  check('one 3D surface, in its box', await p.evaluate(() => document.querySelectorAll('.stage3d').length === 1 && !!document.querySelector('#stageBox > .stage3d')));
  const extra = (await p.evaluate(() => Object.keys(window))).filter(k => !base.includes(k) && k !== '__probe');
  check('nothing left on window but the library marker', extra.every(k => k === '__THREE__'), extra);
  check('still: no pictures', await rate(p, COUNT_MS) === 0);

  // Save power is on by itself on a computer without a graphics chip (this test's software GL)
  check('Save power on by itself without a graphics chip', await p.getAttribute('#v3saver', 'aria-pressed') === 'true');
  await p.check('#v3turn'); await p.waitForTimeout(500);
  const saverRate = await rate(p, COUNT_MS);
  check('turning, Save power: at most ' + SAVER_FPS + ' a second', saverRate > 0 && saverRate <= SAVER_FPS * SLACK, saverRate);
  await p.click('#v3saver'); await p.check('#v3turn'); await p.waitForTimeout(500);
  const turnRate = await rate(p, COUNT_MS);
  check('turning: at most ' + TURN_FPS + ' a second', turnRate > 0 && turnRate <= TURN_FPS * SLACK, turnRate);
  const dots = await p.evaluate(() => { const c = document.querySelector('.stage3d-cv'); return { px: c.width * c.height, ratio: c.width / c.clientWidth }; });
  check('dots within ' + MAX_DOTS + ' and ' + MAX_RATIO + ' a screen unit', dots.px <= MAX_DOTS && dots.ratio <= MAX_RATIO + 1e-9, dots);

  // scrolled away, then tab hidden: nothing drawn while turning
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(400);
  check('scrolled away: no pictures', await rate(p, COUNT_MS) === 0);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
  check('scrolled back: turning again', await rate(p, COUNT_MS) > 0);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(400);
  check('tab hidden: no pictures', await rate(p, COUNT_MS) === 0);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(400);
  await p.uncheck('#v3turn'); await p.waitForTimeout(SETTLE_MS);
  check('turning off: still again', await rate(p, COUNT_MS) === 0);

  // dragging: at most 60 a second, and rest afterwards
  const box = await p.locator('.stage3d-cv').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await p.mouse.move(cx, cy); await p.mouse.down();
  const f0 = await p.evaluate(() => window.__probe.frames), t0 = Date.now();
  for (let i = 0; i < 120; i++) { await p.mouse.move(cx + 3 * (i % 40), cy + (i % 7)); }
  const dragRate = (await p.evaluate(() => window.__probe.frames) - f0) / ((Date.now() - t0) / 1000);
  await p.mouse.up();
  check('dragging: at most ' + DRAG_FPS + ' a second', dragRate > 0 && dragRate <= DRAG_FPS * SLACK, dragRate);
  await p.waitForTimeout(SETTLE_MS);
  check('after the drag: still', await rate(p, COUNT_MS) === 0);

  // a new design rebuilds the motor in the same surface: one graphics context for the life of the page
  await p.click('#tab-section'); await p.waitForTimeout(300);
  check('another tab: surface out of the page', await p.evaluate(() => !document.querySelector('.stage3d')));
  await p.click('#tab-machine'); await p.waitForTimeout(300);
  await p.check('input[name="hp"][value="10"]');                  // decision 1: a 10 hp motor, a new design
  await p.waitForTimeout(SETTLE_MS);
  check('a new design: the motor rebuilt at its own size', await p.evaluate(() => /10 hp/.test(document.body.textContent)));
  check('one graphics context', await p.evaluate(() => window.__probe.contexts) === 1, await p.evaluate(() => window.__probe.contexts));
  check('back at rest after the rebuild', await rate(p, COUNT_MS) === 0);

  // a click in the picture picks a part; the part buttons do the same by keyboard
  await p.focus('#p3-comm'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  check('part button gives the commutator readout', await p.evaluate(() => /Commutator/.test(document.querySelector('.stage3dcard .readout strong').textContent)));
  await p.mouse.click(cx, cy); await p.waitForTimeout(300);
  check('click in the picture picks a part', await p.evaluate(() => !!document.querySelector('.stage3dcard .legend button[aria-pressed="true"]')));

  if (LONG) {
    await p.check('#v3turn'); await p.waitForTimeout((REST_S + 3) * 1000);
    check('untouched for ' + REST_S + ' s while turning: stops', await rate(p, COUNT_MS) === 0);
    await p.uncheck('#v3turn');
  }

  // the graphics context is lost: the flat cross section takes the motor's place, and says so
  await p.evaluate(() => { const g = document.querySelector('.stage3d-cv').getContext('webgl2') || document.querySelector('.stage3d-cv').getContext('webgl'); g.getExtension('WEBGL_lose_context').loseContext(); });
  await p.waitForTimeout(800);
  check('context lost: flat cross section and a plain line', await p.evaluate(() => !!document.querySelector('.stagebox.flat svg') && /3D view stopped/.test(document.querySelector('.stagebox.flat .warnline').textContent) && !document.querySelector('.stage3d')));
  check('context lost: the part buttons still work', await p.evaluate(() => { document.getElementById('p3-shaft').click(); return /Shaft/.test(document.querySelector('.stage3dcard .readout strong').textContent); }));
  const csp = await p.evaluate(() => window.__probe.csp);
  check('no CSP violation', csp.length === 0, csp);
  check('no console error or warning but the library\'s own', logs.length === 0, logs.slice(0, 5));
  await ctx.close();

  // the pacing alone: draw calls made free, so only the page's own limits hold the rate down (software GL is slower than 30)
  const ctx3 = await b.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx3.addInitScript(PROBE, true);
  const p3 = await ctx3.newPage(); await p3.goto('file://' + FILE); await p3.waitForTimeout(SETTLE_MS); await passIntro(p3); await toMachine(p3);
  await p3.check('#v3turn'); await p3.waitForTimeout(500);
  const cheapSaver = await rate(p3, COUNT_MS);
  check('pacing, Save power: at most ' + SAVER_FPS + ' a second', cheapSaver > SAVER_FPS * 0.7 && cheapSaver <= SAVER_FPS * SLACK, cheapSaver);
  await p3.click('#v3saver'); await p3.check('#v3turn'); await p3.waitForTimeout(500);
  const cheapTurn = await rate(p3, COUNT_MS);
  check('pacing, turning: at most ' + TURN_FPS + ' a second', cheapTurn > TURN_FPS * 0.7 && cheapTurn <= TURN_FPS * SLACK, cheapTurn);
  await p3.uncheck('#v3turn'); await p3.waitForTimeout(SETTLE_MS);
  const bb = await p3.locator('.stage3d-cv').boundingBox(), x0 = bb.x + bb.width / 2, y0 = bb.y + bb.height / 2;
  await p3.mouse.move(x0, y0); await p3.mouse.down();
  const g0 = await p3.evaluate(() => window.__probe.frames), s0 = Date.now();
  while (Date.now() - s0 < COUNT_MS) { await p3.mouse.move(x0 + 40 * Math.sin((Date.now() - s0) / 200), y0); await p3.waitForTimeout(4); }
  const cheapDrag = (await p3.evaluate(() => window.__probe.frames) - g0) / ((Date.now() - s0) / 1000);
  await p3.mouse.up();
  check('pacing, dragging: at most ' + DRAG_FPS + ' a second', cheapDrag > TURN_FPS && cheapDrag <= DRAG_FPS * SLACK, cheapDrag);
  await p3.waitForTimeout(SETTLE_MS);
  check('pacing: still after the drag', await rate(p3, COUNT_MS) === 0);
  await ctx3.close();

  // a browser without 3D
  const b2 = await chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
  const p2 = await b2.newPage({ viewport: { width: 1366, height: 768 } }), logs2 = [];
  p2.on('pageerror', e => logs2.push(e.message));
  await p2.goto('file://' + FILE); await p2.waitForTimeout(1500); await passIntro(p2);
  check('no 3D, step screen: the flat cross section and a plain line', await p2.evaluate(() => !!document.querySelector('#st-flat svg') && document.getElementById('st-none').textContent.length > 0), await p2.evaluate(() => document.getElementById('st-none').textContent));
  await toMachine(p2);
  check('no 3D: flat cross section, a plain line, part buttons', await p2.evaluate(() => !!document.querySelector('.stagebox.flat svg') && /cannot draw 3D/.test(document.querySelector('.stagebox.flat .warnline').textContent) && document.querySelectorAll('.stage3dcard .legend button').length >= 12));
  check('no 3D: no page error', logs2.length === 0, logs2);
  await b2.close(); await b.close();
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
