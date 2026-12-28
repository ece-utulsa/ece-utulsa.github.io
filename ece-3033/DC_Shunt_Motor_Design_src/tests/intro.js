/* TOC: INTRODUCTION CHECKS (v0.9.0 stage 3; developer tests, never acceptance)
 *   CONSTANTS   file, viewports, the approved page's "try it" numbers (approved/opening/data.js, made by the v0.8.16 engine)
 *   CHECKS      opening (silent build, any key finishes it, one line, two buttons), both ways out land on decision 1 with the
 *               same motor, coming back keeps the design, the stop counts, "try it" numbers, music and Escape, no-voice
 *               captions, reduced motion, layout at 1366×768 and 125 %
 * Run: NODE_PATH=$(npm root -g) node tests/intro.js [file]. Author: Claude Code.
 */
'use strict';
const path = require('path');
const { chromium } = require('playwright');

/* ═══ CONSTANTS ═══ */
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'DC_Shunt_Motor_Design_v0.9.0.html'));
const GL_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const SETTLE_MS = 1500, CAPTION_WAIT_MS = 9000;
const INTRO_STOPS = 11, INTRO_LINES = 21, FULL_STOPS = 12;           // briefing §7
/** Open an item of the step screen's menu (v0.9.0: the menu replaces the header buttons while the step screen is shown). */
async function menu(p, label) { await p.click('#st-bmenu'); await p.click('#st-mbody .st-mall button:text-is("' + label + '")'); }
/** approved/opening/data.js "res" (v0.8.16 engine; the engine folder is unchanged since): phi mWb, B T, n rpm, torque N·m. */
const APPROVED = {
  ref: { phi: 5.55769, B_y: 1.13081, B_p: 1.54129, B_t: 1.78197, n: 1757.35, T: 20.2685 },
  frame12: { stop: 'Frame', phi: 5.11569, B: ['B_y', 1.56132], n: 1909.02, T: 18.6582 },
  pole35: { stop: 'Poles', phi: 4.90298, B: ['B_p', 1.74821], n: 1991.74, T: 17.8833 },
  slot64: { stop: 'Core and teeth', phi: 4.79633, B: ['B_t', 1.89216], n: 2035.84, T: 17.4959 }
};

/* ═══ CHECKS ═══ */
let pass = 0, fail = 0;
/** Record one check. */
function check(name, ok, info) { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' — ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); }
/** Results panel text: the same motor gives the same text. */
const results = p => p.evaluate(() => document.getElementById(document.body.classList.contains('steps-on') ? 'st-read' : 'results').textContent);
/** Index of the step marked current in the tool. */
const current = p => p.evaluate(() => document.body.classList.contains('steps-on') ? document.getElementById('st-title').textContent.match(/^Decision (\d+)/)[1]
  : document.querySelector('#path [aria-current]').textContent.trim().match(/^\d+/)[0]);   // v0.9.0: the step screen when it is shown
/** Overlapping boxes among the given selectors. */
const overlaps = (p, sel) => p.evaluate(sel => { const b = sel.map(s => [s, document.querySelector(s).getBoundingClientRect()]), bad = []; for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const x = b[i][1], y = b[j][1]; if (x.width && y.width && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) bad.push(b[i][0] + ' / ' + b[j][0]); } return bad; }, sel);

async function main() {
  const b = await chromium.launch({ args: GL_ARGS }), errors = [];
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto('file://' + FILE); await p.waitForTimeout(300);

  // the opening
  check('opening shows on load, building (silent)', await p.evaluate(() => { const r = document.getElementById('in-root'); return !r.hidden && r.classList.contains('making') && !r.classList.contains('loud'); }));
  await p.keyboard.press('Shift');
  check('a key finishes the build at once', await p.evaluate(() => !document.getElementById('in-root').classList.contains('making')));
  check('one line and two buttons', await p.evaluate(() => document.querySelector('#in-hello p').textContent === 'You are going to design this motor.' && document.getElementById('in-bmeet').textContent === 'Meet the motor' && document.getElementById('in-bdesign').textContent === 'Start designing'));
  check('"Play it with music" offered', await p.locator('#in-bmusic').isVisible());

  // way out 1: straight to designing
  await p.click('#in-bdesign'); await p.waitForTimeout(SETTLE_MS);
  const r1 = await results(p);
  check('"Start designing" lands on decision 1', await current(p) === '1');
  check('v0.9.0: it lands on the fourteen-decision screen', await p.locator('#st-title').textContent().then(t => t.startsWith('Decision 1 of 14')));

  // way out 2: through Meet the motor
  await menu(p, 'Opening screen'); await p.waitForTimeout(300); await p.keyboard.press('Shift'); await p.click('#in-bmeet'); await p.waitForTimeout(SETTLE_MS);
  check('Meet the motor opens the tour with "Start designing" in view', await p.locator('#in-bdesign2').isVisible());
  const route = await p.evaluate(() => [...document.querySelectorAll('#in-stops button')].filter(x => getComputedStyle(x).display !== 'none').length);
  check('the introduction has ' + INTRO_STOPS + ' stops', route === INTRO_STOPS, route);
  let lines = 0; for (let i = 0; i < INTRO_STOPS; i++) { lines += await p.locator('#in-say li').count(); if (i < INTRO_STOPS - 1) await p.click('#in-bnext'); }
  check('the introduction says ' + INTRO_LINES + ' sentences', lines === INTRO_LINES, lines);
  check('the introduction says it shows the 5 hp reference', /5 hp reference motor/.test(await p.textContent('.in-title small')));
  await p.click('#in-bdesign2'); await p.waitForTimeout(SETTLE_MS);
  check('both ways out land on decision 1 with the same motor', await current(p) === '1' && await results(p) === r1);

  // coming back keeps the design
  await p.click('#st-bmenu'); await p.locator('#st-mbody .st-mdec button').nth(2).click(); await p.waitForTimeout(300); const r2 = await results(p), at = await current(p);
  await menu(p, 'Meet the motor'); await p.waitForTimeout(SETTLE_MS); await p.click('#in-bdesign2'); await p.waitForTimeout(SETTLE_MS);
  check('coming back from the introduction keeps the design and the decision', await results(p) === r2 && await current(p) === at, at);

  // the full tour and "try it"
  await menu(p, 'Meet the motor'); await p.waitForTimeout(SETTLE_MS); await p.click('#in-bmore'); await p.waitForTimeout(300);
  const full = await p.evaluate(() => [...document.querySelectorAll('#in-stops button')].filter(x => getComputedStyle(x).display !== 'none').length);
  check('"More about this part" opens the ' + FULL_STOPS + '-stop tour', full === FULL_STOPS, full);
  const f = (x, n) => x.toLocaleString('en-US', { minimumFractionDigits: n, maximumFractionDigits: n }), A = APPROVED.ref;
  for (const v of ['frame12', 'pole35', 'slot64']) {
    const e = APPROVED[v]; await p.locator('#in-stops button', { hasText: new RegExp('^' + e.stop + '$') }).click(); await p.waitForTimeout(300); await p.click('#in-btry'); await p.waitForTimeout(800);
    const rows = await p.evaluate(() => [...document.querySelectorAll('#in-cmp div span:last-child')].map(s => s.textContent));
    const want = [f(A.phi, 2) + ' → ' + f(e.phi, 2) + ' mWb', f(A[e.B[0]], 2) + ' → ' + f(e.B[1], 2) + ' T', f(A.n, 0) + ' → ' + f(e.n, 0) + ' rpm', f(A.T, 1) + ' → ' + f(e.T, 1) + ' N·m'];
    check('try it ' + v + ': the engine\u2019s numbers equal the approved page\u2019s', JSON.stringify(rows) === JSON.stringify(want), rows);
    await p.click('#in-btry');
  }
  await p.click('#in-bmore');

  // no voice here: captions run by themselves
  check('no voice on this computer: the Voice button is hidden', await p.evaluate(() => typeof speechSynthesis !== 'object' || speechSynthesis.getVoices().length ? true : document.getElementById('in-bvoice').hidden));
  await p.locator('#in-stops button').first().click(); await p.click('#in-bplay'); await p.waitForTimeout(CAPTION_WAIT_MS);
  check('captions run by themselves', await p.evaluate(() => [...document.querySelectorAll('#in-say li')].findIndex(l => l.classList.contains('on')) > 0 || document.querySelector('#in-stops [aria-current]').textContent !== 'Whole motor'));
  await p.click('#in-bplay');
  check('layout at 1366×768: no overlaps', !(await overlaps(p, ['.in-head', '#in-stage', '#in-panel', '.in-foot'])).length);

  // music and Escape
  await p.click('#in-bhello'); await p.keyboard.press('Shift'); await p.click('#in-bmusic'); await p.waitForTimeout(1200);
  const sound = await p.evaluate(() => document.getElementById('in-root').classList.contains('loud'));
  if (sound) {
    check('"Stop the music" in view while it plays', await p.locator('#in-bhush').isVisible());
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    check('Escape stops the music and finishes the motor', await p.evaluate(() => { const r = document.getElementById('in-root').classList; return !r.contains('loud') && !r.contains('making'); }));
  } else check('no sound here: built silent and said so', /no sound/.test(await p.textContent('#in-quiet')));
  await p.click('#in-bdesign'); await p.waitForTimeout(300);
  check('no page errors', !errors.length, errors.slice(0, 3));
  await p.close();

  // reduced motion: the finished motor at once
  const q = await b.newPage({ viewport: { width: 1093, height: 614 }, deviceScaleFactor: 1.25, reducedMotion: 'reduce' });
  await q.goto('file://' + FILE); await q.waitForTimeout(300);
  check('reduced motion: the finished motor shows at once', await q.evaluate(() => !document.getElementById('in-root').classList.contains('making')));
  await q.click('#in-bmeet'); await q.waitForTimeout(SETTLE_MS);
  check('layout at 125 %: no overlaps', !(await overlaps(q, ['.in-head', '#in-stage', '#in-panel', '.in-foot'])).length);
  await q.screenshot({ path: path.join(__dirname, 'out', 'intro_125.png') });
  await b.close();
  console.log(pass + ' passed, ' + fail + ' failed'); process.exitCode = fail ? 1 : 0;
}
main().catch(e => { console.error(e); process.exitCode = 1; });
