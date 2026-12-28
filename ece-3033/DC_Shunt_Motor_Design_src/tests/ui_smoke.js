/* UI smoke test (developer test, not acceptance) for the built DC_Shunt_Motor_Design_v<VERSION>.html;
 * VERSION is read from build.py, so the test always loads the file the build just wrote.
 * Usage: node tests/ui_smoke.js <out-dir>
 * Loads the built page in Chromium, fails on any console error or CSP violation, drives the
 * guided decisions, checks a few results against the engine's one-change table, opens every view
 * and the data page, and takes screenshots at 1366×768 and at 125 % zoom (1093×614 CSS px).
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const VERSION = fs.readFileSync(path.resolve(__dirname, '..', 'build.py'), 'utf8').match(/^VERSION = '(v[0-9.]+)'$/m)[1];   // e.g. 'v0.4.4'
// expected, not errors: three.js r160's one notice about a future version (briefing §5) and the software GL driver's performance notes
const LIBRARY_NOTICE = /build\/three\.min\.js" are deprecated with r150|GL Driver Message/;
const FILE = path.resolve(__dirname, '..', '..', 'DC_Shunt_Motor_Design_' + VERSION + '.html');
const CUE_VIEW_PX = 1024;          // px, the small laptop width at which the Fit drawing is wider than its panel
const RESIZE_NARROW_PX = 800;      // px, a window narrow enough for the one-column layout
const RESIZE_SETTLE_MS = 400;      // ms, time for the resize observer and one animation frame
const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'out'));
const results = [];

/** Record one check. */
function check(name, ok, detail) { results.push({ name, ok: !!ok, detail: detail || '' }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); }

/** Speed shown in the results strip (rpm). */
async function speed(page) {
  const t = await page.locator('#results .item').first().locator('.val').textContent();
  return Number(t.replace(/[^\d.]/g, ''));
}

/** Open a decision from the path list. */
async function openDecision(page, no) { await page.locator('#path button').nth(no - 1).click(); }

/** Find any element pair whose boxes overlap among visible text blocks of the main layout. */
async function overlaps(page) {
  return page.evaluate(() => {
    const sel = ['header', '#path', '#decision', '#fitline', '#views', '#results', '#checks'];
    const boxes = sel.map(s => [s, document.querySelector(s).getBoundingClientRect()]);
    const bad = [];
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i][1], b = boxes[j][1];
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(boxes[i][0] + ' / ' + boxes[j][0]);
    }
    const wide = document.documentElement.scrollWidth > window.innerWidth + 1;
    return { bad, wide };
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  for (const vp of [{ name: '1366x768', width: 1366, height: 768 }, { name: 'zoom125', width: 1093, height: 614 }]) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.name === 'zoom125' ? 1.25 : 1 });
    page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !LIBRARY_NOTICE.test(m.text())) errors.push(vp.name + ': ' + m.text()); });
    page.on('pageerror', e => errors.push(vp.name + ': ' + e.message));
    await page.goto('file://' + FILE);
    // v0.9.0: the opening screen shows first; a key finishes the build, then "Start designing" opens the tool at decision 1
    check(vp.name + ' opening screen shows on load', await page.locator('#in-root').isVisible());
    await page.keyboard.press('Shift'); await page.click('#in-bdesign');
    check(vp.name + ' "Start designing" lands on decision 1', await page.evaluate(() => document.getElementById('in-root').hidden && /^1/.test(document.querySelector('#path [aria-current]').textContent)));
    // v0.9.0 stage 4: the fourteen-decision screen comes first; these checks drive the old screen, one press away from its menu
    check(vp.name + ' the step screen shows decision 1 of 14', (await page.locator('#st-title').textContent()).startsWith('Decision 1 of 14'));
    await page.click('#st-bmenu'); await page.click('#st-mbody .st-mall button:text-is("Test bench")');
    check(vp.name + ' the menu opens the old screen with "Back to decision 1"', await page.locator('#btnSteps').isVisible() && (await page.locator('#btnSteps').textContent()) === 'Back to decision 1');
    await page.click('.tabs button[data-view="machine"]').catch(() => {});
    check(vp.name + ' title', (await page.title()) === 'DC Shunt Motor Design Simulation ' + VERSION);
    check(vp.name + ' no window test hooks (three.js\u2019s own __THREE__ marker allowed, briefing §5)', await page.evaluate(() => Object.keys(window).filter(k => k.startsWith('__') && k !== '__THREE__').length === 0));
    const n0 = await speed(page);
    check(vp.name + ' reference speed 1757 rpm', Math.abs(n0 - 1757) <= 1, n0 + ' rpm');
    const ov = await overlaps(page);
    check(vp.name + ' no overlapping panels, no sideways scroll', !ov.bad.length && !ov.wide, JSON.stringify(ov));
    await page.screenshot({ path: path.join(OUT, vp.name + '_start.png'), fullPage: true });
    if (vp.name !== '1366x768') { await page.close(); continue; }

    // v0.8.0: machine views first, a one-line fit verdict, decision 1 answer first, the design guide, no static section
    check('machine views open first, above the results; one-line fit verdict; no Full section button', (await page.getByRole('tab', { name: 'Machine views' }).getAttribute('aria-selected')) === 'true' &&
      await page.evaluate(() => document.getElementById('views').getBoundingClientRect().top < document.getElementById('results').getBoundingClientRect().top) &&
      (await page.locator('#fitline').textContent()).includes('Fits') && (await page.getByRole('button', { name: /Full section/ }).count()) === 0, await page.locator('#fitline').textContent());
    check('decision 1 shows the answer first: rotor 160 mm × 97 mm for 5 hp', (await page.locator('#decision .answer1').textContent()).includes('Rotor about 160 mm × 97 mm (diameter × length) for 5 hp'), await page.locator('#decision .answer1').textContent());
    await page.getByRole('button', { name: 'Design guide', exact: true }).click();
    const tut = await page.locator('#tutPage').textContent();
    check('design guide: decisions, output equation, rotor size and torque, Rule S and the decision chain, with this design\'s values', tut.includes('Design guide') && tut.includes('The decisions you make') && tut.includes('The output equation sizes the rotor') && tut.includes('Rotor size and torque') && tut.includes('1.242') && tut.includes('Rule S') && tut.includes('How each decision feeds the next') && tut.includes('k = 1.000'), tut.slice(0, 120));
    check('design guide (v0.8.4): rotor table has a status column naming amber checks; sources listed', tut.includes('Status (every check)') && tut.includes('Amber: Commutator bar pitch') && tut.includes('Still and Siskind 1954') && tut.includes('Gray 1913') && tut.includes('Further reading'), '');
    await page.screenshot({ path: path.join(OUT, '1366x768_design_guide.png'), fullPage: true });
    await page.getByRole('button', { name: 'Back to the design' }).click();
    // Decision 1 → lock; goes to 2. Decisions 2 and 3 locked as they stand
    await page.getByRole('button', { name: 'Lock and go on' }).click();
    check('decision 1 locks and opens decision 2', (await page.locator('#decision h2').textContent()).includes('Decision 2'));
    // v0.5.0: decision 2 with P = 6 shows the impact table and a See it link into the machine views
    await page.getByLabel('6 poles').check();
    check('decision 2 (v0.8.9): to-scale sections of the locked design and the change, 4 and 6 poles', (await page.locator('#decision .drawpair figure').count()) === 2 &&
      (await page.locator('#decision .drawpair').textContent()).includes('4 poles') && (await page.locator('#decision .drawpair').textContent()).includes('6 poles'));
    check('decision 2: the change shows at once (6 poles: this winding does not close, so it does not run), impact table folded, See it link', (await page.locator('#decision .moved').textContent()).includes('does not run at 5 hp: Winding does not close') &&
      (await page.locator('#decision table.impact').textContent()).includes('brush contact') && (await page.locator('#seeIt').count()) === 1, await page.locator('#decision .moved').textContent());
    // v0.8.3: decision 2 is judged on its own checks; the winding is settled later, so 6 poles can be locked, with a grey note
    const later2 = await page.locator('#decision .status.none').textContent();
    check('decision 2 with 6 poles: not red here, lock on, the winding listed as still to settle in decision 7', !(await page.getByRole('button', { name: /^Lock/ }).isDisabled()) &&
      (await page.locator('#decision .status.fail').count()) === 0 && later2.includes('decision 7') && later2.includes('Winding'), later2);
    check('no prediction buttons anywhere', (await page.getByRole('button', { name: /Speed goes|About the same/ }).count()) === 0);
    await page.locator('#seeIt').click();
    check('See it opens the machine views at the field under load', (await page.getByRole('tab', { name: 'Machine views' }).getAttribute('aria-selected')) === 'true' &&
      (await page.locator('#viewBody .subtabs button[aria-pressed=true]').textContent()).includes('Field under load'));
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('button', { name: /^Lock/ }).click();
    // electric loading ac belongs to decision 3 and is shown there live; green on the reference since the 11,000 A/m floor (ruling 21 Dec 2026, J13)
    const ac3 = await page.locator('#decision .note.ratios').textContent(), st3 = await page.locator('#decision .status').first().textContent();
    check('decision 3: ac shown live, 11,723 A/m inside 11,000 to 50,000 A/m, green, the floor named as the course\'s choice (J13)', ac3.includes('= 11,723 A/m') && ac3.includes('usual 11,000 to 50,000 A/m') &&
      ac3.includes('course\u2019s choice, not from a source') && (await page.locator('#decision .note.ratios.ok').count()) === 1, ac3 + ' | ' + st3);
    // v0.8.2: a longer core gives more torque per ampere, named in the What moved line and in the decision 3 equations
    await page.locator('#len').selectOption('121');
    check('decision 3 (v0.8.9): side view of the core to scale, L 121 mm, locked 160 × 97 mm', (await page.locator('#decision .decdraw svg').count()) === 1 &&
      (await page.locator('#decision .decdraw svg').textContent()).includes('L 121 mm') && (await page.locator('#decision .decdraw').textContent()).includes('Locked (grey dashed): 160 × 97 mm'),
      await page.locator('#decision .decdraw').textContent());
    const mv3 = await page.locator('#decision .moved').textContent();
    check('decision 3 (v0.8.7): what moved drawn as bars, the ac check drawn as a gauge, the ac note does not credit a shorter core', (await page.locator('#decision .moved svg.movedbars').count()) === 1 &&
      (await page.locator('#decision .checks svg.gauge').evaluateAll(g => g.map(x => x.getAttribute('aria-label')).join('|'))).includes('Electric loading ac: 11,698 A/m') &&
      !(await page.locator('#decision .note.ratios').textContent()).includes('shorter core') && (await page.locator('#decision details.notes').count()) === 1,
      await page.locator('#decision .checks').textContent());
    check('decision 3: L 97 → 121 mm names torque per ampere 1.242 → 1.471 N·m/A and the speed fall', mv3.includes('torque per ampere 1.242 → 1.471') && mv3.includes('Speed 1,757 → 1,479'), mv3);
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('button', { name: /^Lock/ }).click();
    check('decisions 2 and 3 locked; now at decision 4, lap or wave (v0.8.3 order)', (await page.locator('#decision h2').textContent()).includes('Decision 4') && (await page.locator('#decision h2').textContent()).includes('Lap or wave'));
    // Decisions 4 and 5 locked as they stand; decision 6 is slots
    for (let i = 0; i < 2; i++) await page.getByRole('button', { name: /^Lock/ }).click();
    check('now at decision 6, slots', (await page.locator('#decision h2').textContent()).includes('Decision 6') && (await page.locator('#decision h2').textContent()).includes('Slots'));
    check('decision 6 (v0.8.7): its own checks as gauges (tooth B 1.78 T), later decisions drawn grey', (await page.locator('#decision .checks svg.gauge').evaluateAll(g => g.map(x => x.getAttribute('aria-label')).join('|'))).includes('Tooth flux density B_t: 1.78 T') &&
      (await page.locator('#decision .status.later svg.gauge.grey').count()) >= 1);
    // v0.8.5: decision 6 shows the slot ratios the checks use, amber when outside the usual range
    const ratios6 = await page.locator('#decision .note.ratios').textContent();
    check('decision 6 (v0.8.5): slot pitch and both slot ratios shown; reference depth/width 3.70 amber', ratios6.includes('Slot width / slot pitch = 0.42') && ratios6.includes('Slot depth / slot width = 3.70') &&
      (await page.locator('#decision .note.ratios.warn').count()) === 1 && (await page.locator('#ds option:checked').textContent()).includes('3.70 × the slot width'), ratios6);
    // v0.8.0 (Doug's review: "changing the slot values did nothing"): a slot-width change moves the results at once
    const nWs0 = await speed(page);
    await page.locator('#ws').selectOption({ index: 0 });
    const nWs1 = await speed(page);
    check('decision 6: a slot-width change moves the speed at once', nWs1 !== nWs0 && (await page.locator('#results h2').textContent()).includes('your trial'), nWs0 + ' → ' + nWs1 + ' rpm');
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    // S = 38 with wave does not close: settled in decision 7, so not red at decision 6
    await page.locator('#slots').selectOption('38');
    const later6 = await page.locator('#decision .status.none').textContent();
    check('S = 38 wave at decision 6: not red here, closure listed for decision 7', (await page.locator('#decision .status.fail').count()) === 0 && later6.includes('decision 7'), later6);
    await page.getByRole('tab', { name: 'Winding diagram' }).click();
    check('winding view says it does not close', (await page.locator('#viewBody').textContent()).includes('does not close'));
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('button', { name: /^Lock/ }).click();
    // Decision 7: u = 2 makes the wave winding not close: red here, and Lock is off
    check('now at decision 7, layers', (await page.locator('#decision h2').textContent()).includes('Decision 7'));
    const later7 = await page.locator('#decision .status.none').textContent();
    check('decision 7 (v0.8.5): later note names the decision by title first; ac no longer listed for a later decision (v0.8.6)', later7.includes('Commutator and brushes (decision 10): Commutator bar pitch') && !later7.includes('decision 10 (commutator') && !later7.includes('Electric loading'), later7);
    await page.locator('#u').selectOption('2');
    check('u = 2 wave is red at decision 7 and cannot be locked', (await page.locator('#decision .status.fail').count()) === 1 && await page.getByRole('button', { name: /^Lock/ }).isDisabled(),
      await page.locator('#decision .status.fail').textContent());
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('button', { name: /^Lock/ }).click();
    // Decision 8: T_c = 2 → 2639 rpm
    check('now at decision 8', (await page.locator('#decision h2').textContent()).includes('Decision 8'));
    await page.locator('#tc').selectOption('2');
    const n2 = await speed(page);
    check('T_c = 2 gives 2639 rpm (one-change table)', Math.abs(n2 - 2639) / 2639 < 0.01, n2 + ' rpm');
    check('what moved names the speed change', (await page.locator('#decision .moved').textContent()).includes('Speed 1,757 → 2,6'), await page.locator('#decision .moved').textContent());
    // winding stepper
    await page.getByRole('button', { name: 'Reset' }).click();
    await page.getByRole('button', { name: 'Step one coil' }).click();
    check('stepper shows coil 1', (await page.locator('#viewBody').textContent()).includes('Coil 1 of 117'));
    await page.getByRole('button', { name: 'Play' }).click();
    await page.waitForTimeout(700);
    await page.getByRole('button', { name: 'Pause' }).click();
    const t = await page.locator('#viewBody').textContent();
    check('play advances and pauses', /Coil ([2-9]|\d\d) of 117/.test(t), (t.match(/Coil \d+ of 117/) || [''])[0]);
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    // Decision 8 back to reference; lock. Decision 9: AWG 16 → 1714 rpm
    await page.getByRole('button', { name: /^Lock/ }).click();
    await page.locator('#awgA').selectOption('16');
    const n16 = await speed(page);
    check('armature AWG 16 gives 1714 rpm', Math.abs(n16 - 1714) / 1714 < 0.01, n16 + ' rpm');
    check('reference is within Class F', !(await page.locator('#checks tr.fail').allTextContents()).some(x => x.includes('Class F')));
    await page.locator('#awgA').selectOption('20');
    check('armature AWG 20: Class F rise exceeded, red', (await page.locator('#checks tr.fail').allTextContents()).some(x => x.includes('Armature temperature rise (Class F)')));
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('button', { name: /^Lock/ }).click();
    // v0.7.2: decision 10 (commutator and brushes) at the overview level
    check('now at decision 10', (await page.locator('#decision h2').textContent()).includes('Decision 10'));
    await page.locator('#lcomm').selectOption('20');
    check('commutator 20 mm long under a 12.5 mm brush is fine; 25 mm brush on it is red', !(await page.locator('#decision .status.fail').count()));
    await page.locator('#wb').selectOption('25');
    check('brush 25 mm on a 20 mm commutator: red, fit band says no', (await page.locator('#decision .status.fail').textContent()).includes('Brush sits on the commutator') &&
      (await page.locator('#fitline').textContent()).includes('Does not fit: the brush is longer than the commutator'));
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.locator('#tb').selectOption('12');
    const d10 = await page.locator('#decision').textContent();
    check('decision 10 explains commutation time, brush current density and commutator speed', d10.includes('A/cm²') && d10.includes('ms; e') && d10.includes('m/s (shown, not graded)'));
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('button', { name: /^Lock/ }).click();
    // Decision 11: N_F 3000 → 1791; N_F 4000 with AWG 22 → coil fit red
    await page.locator('#nf').selectOption('3000');
    const n3000 = await speed(page);
    check('N_F 3000 gives 1791 rpm', Math.abs(n3000 - 1791) / 1791 < 0.01, n3000 + ' rpm');
    await page.locator('#nf').selectOption('4000');
    await page.locator('#awgF').selectOption('22');
    check('N_F 4000, AWG 22: coil does not fit, red', (await page.locator('#checks tr.fail').allTextContents()).some(s => s.includes('Field coil clears')));
    await page.getByRole('tab', { name: 'Cross section' }).click();
    await page.screenshot({ path: path.join(OUT, '1366x768_coil_red.png'), fullPage: true });
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('button', { name: /^Lock/ }).click();
    // v0.7.2: decision 12 (frame steel and thickness)
    check('now at decision 12, three frame materials offered', (await page.locator('#decision h2').textContent()).includes('Decision 12') && (await page.locator('#decision input[name="steel"]').count()) === 3);
    const nRefFrame = await speed(page);
    await page.getByRole('radio', { name: /Gray cast iron/ }).check();
    const nIron = await speed(page), d12t = await page.locator('#decision').textContent();
    check('gray cast iron frame at 18 mm: flux falls, speed rises', nIron > nRefFrame && d12t.includes('Gray cast iron'), nRefFrame + ' → ' + nIron + ' rpm');
    await page.locator('#ty').selectOption('30');
    check('decision 12 (v0.8.9): the sections show the frame 18 → 30 mm thick', (await page.locator('#decision .drawpair').textContent()).includes('Frame 18 mm thick') && (await page.locator('#decision .drawpair').textContent()).includes('Frame 30 mm thick'));
    const nIron30 = await speed(page);
    check('thicker cast-iron frame brings the speed back down', nIron30 < nIron, nIron + ' → ' + nIron30 + ' rpm');
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('button', { name: /^Lock/ }).click();
    // v0.7.0: decision 13 (shaft, bearings) and 14 (pole bolts) at the overview level
    check('now at decision 13', (await page.locator('#decision h2').textContent()).includes('Decision 13'));
    await page.locator('#span').selectOption('260');
    check('bearing span 260 mm: bearings sit on the commutator, red; fit band says no', (await page.locator('#decision .status.fail').textContent()).includes('Bearings clear the core') &&
      (await page.locator('#fitline').textContent()).includes('Does not fit: the bearings hit'));
    await page.locator('#fitSee').click();
    check('fit line opens Machine views at Fit and size, which lists the failing fit check first', (await page.locator('#viewBody .subtabs button[aria-pressed=true]').textContent()).includes('Fit and size') &&
      (await page.locator('#viewBody .fitchecks > ul').textContent()).includes('Bearings clear the core'));
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.locator('#dsh').selectOption('30');
    check('shaft 30 mm with a 35 mm bearing bore: no shoulder, red', (await page.locator('#decision .status.fail').textContent()).includes('shoulder'));
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    check('decision 13 explains deflection and critical speed', (await page.locator('#decision').textContent()).includes('n_crit') || (await page.locator('#decision').textContent()).includes('ncrit'));
    await page.getByRole('button', { name: /^Lock/ }).click();
    await page.getByRole('radio', { name: 'M12' }).check();
    check('decision 14: bolt stress shown with M12', (await page.locator('#decision').textContent()).includes('84.3 mm²'));
    await page.getByRole('button', { name: /^Lock/ }).click();
    check('all fourteen decisions locked', (await page.locator('#progress').textContent()).includes('Locked 14 of 14'));
    // views
    for (const [tab, shot] of [['Cross section', 'view_section'], ['Slot detail', 'view_slot'], ['Winding diagram', 'view_winding'], ['B–H chart', 'view_bh']]) {
      await page.getByRole('tab', { name: tab }).click();
      await page.locator('#views').screenshot({ path: path.join(OUT, shot + '.png') });
    }
    // v0.5.0 machine views: every sub-view draws on the locked reference design
    await page.getByRole('tab', { name: 'Machine views' }).click();
    for (const sub of ['Fit and size', 'Running motor', 'Field under load', 'Commutation', 'Parts (isometric)', 'Shaft and bearings', 'Housing and fasteners']) {
      await page.locator('#viewBody .subtabs button', { hasText: sub }).click();
      await page.waitForTimeout(150);
      const nCanvas = await page.locator('#viewBody canvas').count();
      check('machine view "' + sub + '" draws', nCanvas >= 1, nCanvas + ' canvas');
      await page.locator('#views').screenshot({ path: path.join(OUT, 'view_machine_' + sub.replace(/\W+/g, '_') + '.png') });
    }
    await page.getByRole('button', { name: 'Colour by flux density' }).count();
    await page.getByRole('tab', { name: 'B–H chart' }).click();
    await page.getByRole('button', { name: 'Switch to linear H' }).click();
    await page.getByRole('button', { name: 'Frame', exact: true }).click();
    check('B–H readout for the frame', (await page.locator('#viewBody .readout').textContent()).includes('1020'));
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_bh_linear.png') });
    await page.getByRole('tab', { name: 'Cross section' }).click();
    await page.getByLabel('Colour by flux density').check();
    await page.getByRole('button', { name: 'Field coil', exact: true }).click();
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_section_colour.png') });
    // decision 12 reopened, and the data page
    await openDecision(page, 12);
    check('decision 12 reopens with 1020 steel chosen', await page.getByRole('radio', { name: /1020 steel/ }).isChecked());
    await page.getByRole('button', { name: 'Data page' }).click();
    check('data page lists placeholders', (await page.locator('#dataPage').textContent()).includes('placeholder range'));
    check('data page open: the design app is hidden on screen', await page.evaluate(() => getComputedStyle(document.getElementById('app')).display === 'none'));
    await page.screenshot({ path: path.join(OUT, '1366x768_data.png'), fullPage: true });
    await page.getByRole('button', { name: 'Back to the design' }).click();
    // lap S38 T_c 6 AWG 17 → 1783 rpm, through decisions 5, 6, 8, 9 (trial of each locked)
    await page.getByRole('button', { name: 'Start again from the reference motor' }).click();
    await page.getByRole('button', { name: 'Lock and go on' }).click();
    await openDecision(page, 4);
    await page.getByRole('radio', { name: 'Lap' }).check();
    const later4 = await page.locator('#decision .status.none').textContent();
    check('lap at decision 4: lock on; rotor speed (decision 8) and lap slots (decision 6) listed as still to settle', !(await page.getByRole('button', { name: /^Lock/ }).isDisabled()) &&
      later4.includes('Rotor surface speed') && later4.includes('decision 8') && later4.includes('decision 6'), later4);
    await page.getByRole('button', { name: /^Lock/ }).click();
    await openDecision(page, 6);
    await page.locator('#slots').selectOption('38');
    await page.getByRole('button', { name: /^Lock/ }).click();
    await openDecision(page, 8);
    await page.locator('#tc').selectOption('6');
    await page.getByRole('button', { name: /^Lock/ }).click();
    await openDecision(page, 9);
    await page.locator('#awgA').selectOption('17');
    const nLap = await speed(page);
    check('double-layer simplex lap, S 38, T_c 6, AWG 17 gives 1783 rpm', Math.abs(nLap - 1783) / 1783 < 0.01, nLap + ' rpm ');
    await page.getByRole('button', { name: /^Lock/ }).click();
    for (let i = 0; i < 16 && !(await page.locator('#progress').textContent()).includes('Locked 14 of 14'); i++) await page.getByRole('button', { name: /^Lock/ }).click();
    check('lap design: all fourteen locked', (await page.locator('#progress').textContent()).includes('Locked 14 of 14'), (await page.locator('#path button').evaluateAll(b => b.map(x => x.getAttribute('aria-label')))).join(' / '));
    await page.getByRole('tab', { name: 'Winding diagram' }).click();
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_winding_lap.png') });
    // Phase 3: tests and score on the lap design, then on the reference
    await page.getByRole('tab', { name: 'Tests and score' }).click();
    await page.getByRole('button', { name: 'Run the tests' }).click();
    await page.getByRole('heading', { name: /^Trial score/ }).waitFor({ timeout: 20000 });
    const lapScore = await page.getByRole('heading', { name: /^Trial score/ }).textContent();
    await page.getByRole('button', { name: 'Start again from the reference motor' }).click();
    await page.getByRole('tab', { name: 'Tests and score' }).click();
    check('stale results flagged after a design change', (await page.locator('#viewBody').textContent()).includes('design has changed'));
    await page.getByRole('button', { name: 'Run the tests again' }).click();
    await page.getByRole('heading', { name: /^Trial score/ }).waitFor({ timeout: 20000 });
    await page.waitForFunction(() => !document.querySelector('#viewBody').textContent.includes('Running'));
    const refScore = await page.getByRole('heading', { name: /^Trial score/ }).textContent();
    check('reference trial score 74.6: 80.6 earned less 3 amber checks × 2 points (Doug, 21 Dec 2026)', refScore.includes('74.6'), refScore + ' (lap design: ' + lapScore + ')');
    const amberRowText = await page.locator('.scorecard tr.warn').first().textContent();
    check('score card has an amber row naming the three amber checks and taking 6.0 points off', amberRowText.includes('3 amber') && amberRowText.includes('−6.0'), amberRowText);
    const sumRows = await page.locator('.scorecard tr.sum').allTextContents();
    check('score card shows points earned 80.6 before the amber row and the total 74.6 after it (VIS-DSM-046)', sumRows.length === 2 && sumRows[0].includes('Points earned') && sumRows[0].includes('80.6') &&
      sumRows[1].includes('Total') && sumRows[1].includes('74.6'), sumRows.join(' | '));
    const cardText = await page.locator('.scorecard').first().textContent();
    check('score card words the amber cost honestly: a cost to weigh, 2 points confirmed 22 Dec 2026, never "never scores as well" (PPR-DSM-037)', cardText.includes('a cost to weigh, not a bar') && cardText.includes('confirmed 22 Dec 2026') && !cardText.includes('awaiting a ruling') && !cardText.includes('never scores as well'), cardText.slice(0, 300));
    check('the total right-aligns with the points column (VIS-DSM-047)', await page.evaluate(() => getComputedStyle(document.querySelector('.scorecard tr.sum th.n')).textAlign === 'right'));
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_tests_top.png') });
    const ovText = await page.locator('#viewBody').textContent();
    check('overload: armature fails first at 225 %, shown without a prediction (v0.8.1)', ovText.includes('Failed first at 225 %') && !ovText.includes('Which part fails first') && !ovText.includes('You predicted'));
    await page.locator('.failview').last().screenshot({ path: path.join(OUT, 'view_failure.png') });
    await page.screenshot({ path: path.join(OUT, '1366x768_tests.png'), fullPage: true });
    // bench and power flow
    await page.getByRole('tab', { name: 'Test bench' }).click();
    const meterSpeed = async () => Number((await page.locator('.meter').nth(4).locator('.val').textContent()).replace(/[^\d.]/g, ''));
    check('bench at 100 % shows 1757 rpm', Math.abs(await meterSpeed() - 1757) <= 1, String(await meterSpeed()));
    await page.locator('#kRadd').fill('400');
    await page.locator('#kRadd').dispatchEvent('change');
    await page.waitForTimeout(300);
    check('bench with 400 Ω in the field: 2633 rpm', Math.abs(await meterSpeed() - 2633) / 2633 < 0.01, String(await meterSpeed()));
    await page.locator('#kRadd').fill('0'); await page.locator('#kRadd').dispatchEvent('change');
    await page.locator('#kVt').focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    check('bench: keyboard keeps focus on the slider and steps it (240 → 246 V)', await page.evaluate(() => document.activeElement && document.activeElement.id === 'kVt') &&
      (await page.locator('#kVtOut').textContent()).includes('246'), await page.locator('#kVtOut').textContent());
    const box = await page.locator('#kLoad').boundingBox();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2); await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2, { steps: 5 }); await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up(); await page.waitForTimeout(200);
    const dragged = Number((await page.locator('#kLoadOut').textContent()).replace(/[^\d]/g, ''));
    check('bench: a mouse drag moves the load slider past the first step', dragged >= 100, dragged + ' %');
    await page.locator('#kVt').fill('240'); await page.locator('#kVt').dispatchEvent('change');
    await page.locator('#kLoad').fill('150'); await page.locator('#kLoad').dispatchEvent('change');
    await page.getByRole('button', { name: 'Efficiency', exact: true }).click();
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_bench.png') });
    await page.locator('#kLoad').fill('100'); await page.locator('#kLoad').dispatchEvent('change');
    await page.getByRole('tab', { name: 'Power flow' }).click();
    await page.getByRole('button', { name: /^Armature copper/ }).click();
    const fl = await page.locator('#viewBody').textContent();
    check('power flow: armature copper about 158.7 W (brief) and the balance closes', /Armature copper: 158\.[5-9] W/.test(fl) && /Losses ([\d,.]+) W \+ output ([\d,.]+) W = ([\d,.]+) W; input \3 W/.test(fl), (fl.match(/Losses.*?Efficiency/) || [''])[0]);
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_flow.png') });
    // v0.4.2: chart text size at this width
    await page.getByRole('tab', { name: 'Tests and score' }).click();
    const minFont = await page.evaluate(() => Math.min(...[...document.querySelectorAll('#viewBody svg text')].map(t => parseFloat(getComputedStyle(t).fontSize) * (t.closest('svg').getBoundingClientRect().width / t.closest('svg').viewBox.baseVal.width))));
    check('tests view: chart text at least 11 px', minFont >= 11, minFont.toFixed(1) + ' px');
    // Phase 4: lesson layer
    await openDecision(page, 11);
    check('decision 11 shows "What this changes"', (await page.locator('#decision .whatchanges').textContent()).includes('Wire gauge sets the field ampere-turns'));
    await openDecision(page, 12);
    check('decision 12 shows "What this changes"', (await page.locator('#decision .whatchanges').textContent()).includes('part of the magnetic circuit'));
    await page.getByRole('tab', { name: 'Lessons' }).click();
    await page.locator('#viewBody .lessons table').waitFor({ timeout: 20000 });
    const les = await page.locator('#viewBody').textContent();
    const m24 = les.match(/Field wire AWG 25 → 24([\d,]+) \(printed 1,667\)/);
    check('lessons: one-change row AWG 24 within 1 % of the printed 1667 rpm', m24 && Math.abs(Number(m24[1].replace(/,/g, '')) - 1667) / 1667 < 0.01, m24 ? m24[1] : les.slice(0, 200));
    check('lessons: armature-reaction chart and series winding text', (await page.locator('#viewBody .chartwrap svg.fig').count()) === 1 && les.includes('stabilized shunt motors'));
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_lessons.png') });
    await page.locator('tr', { hasText: 'Field turns 2,200 → 3,000' }).getByRole('button').click();
    check('Try takes the student to decision 11 with N_F 3,000 and shows the result at once (speed rises)', (await page.locator('#decision h2').textContent()).includes('Decision 11') &&
      (await page.locator('#nf').inputValue()) === '3000' && (await page.locator('#decision .moved').textContent()).includes('Speed 1,757 → 1,79'), await page.locator('#decision .moved').textContent());
    await page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await page.getByRole('tab', { name: 'Homework' }).click();
    const hwClosed = await page.locator('#viewBody').textContent();
    check('homework closed until the design is locked and tested', hwClosed.includes('The homework comes at the end') && hwClosed.includes('Locked 0 of 14') && !(await page.locator('#hw-q1').count()), hwClosed.slice(0, 200));
    for (let i = 0; i < 16 && !(await page.locator('#progress').textContent()).includes('Locked 14 of 14'); i++) await page.getByRole('button', { name: /^Lock/ }).click();
    await page.getByRole('tab', { name: 'Homework' }).click();
    const hwText = await page.locator('#viewBody').textContent();
    check('homework opens once every decision is locked and the tests ran: four tasks, no prediction task, tests done', !hwText.includes('DRAFT') && !hwText.includes('Predict') &&
      hwText.includes('Lock every open decision — done') && hwText.includes('Meet the rating and pass every gate — done') && (await page.locator('#viewBody ol.tasks > li').count()) === 4, hwText.slice(0, 300));
    await page.locator('#hwName').fill('Team Test');
    await page.locator('#hw-q2').fill('Gauge moves the speed more: turns cancel out of N_F I_F.');
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_homework.png') });
    // certificate
    await page.getByRole('button', { name: 'Test certificate' }).first().click();
    const cert = await page.locator('#certPage').textContent();
    check('certificate open: the design app is hidden on screen', await page.evaluate(() => getComputedStyle(document.getElementById('app')).display === 'none'));
    check('certificate shows nameplate and score', cert.includes('Nameplate') && cert.includes('74.6') && cert.includes('Amber checks') && cert.includes('Points earned') && cert.includes('Total (trial score)') && cert.includes('Insulation class'));
    check('certificate carries the homework and the answer, no prediction table', cert.includes('Homework — Team Test') && !cert.includes('DRAFT') && cert.includes('turns cancel out of N_F I_F') &&
      !cert.includes('prediction') && cert.includes('first failure at 225 %'), cert.slice(cert.indexOf('Homework'), cert.indexOf('Homework') + 400));
    await page.screenshot({ path: path.join(OUT, '1366x768_certificate.png'), fullPage: true });
    await page.emulateMedia({ media: 'print' });
    await page.screenshot({ path: path.join(OUT, 'certificate_print.png'), fullPage: true });
    check('print shows only the certificate', await page.evaluate(() => getComputedStyle(document.getElementById('app')).display === 'none' && getComputedStyle(document.querySelector('header .actions')).display === 'none'));
    await page.emulateMedia({ media: 'screen' });
    await page.getByRole('button', { name: 'Back to the design' }).click();
    // v0.4.2: a kept red design (slot fill) earns no score and the certificate names the gate and decision
    await page.getByRole('button', { name: 'Start again from the reference motor' }).click();
    await page.getByRole('button', { name: 'Lock and go on' }).click();
    await openDecision(page, 8);
    await page.locator('#tc').selectOption('6');
    check('decision 8 (v0.8.9): the slot drawing shows 18 → 36 conductors and the too-full fill in red', (await page.locator('#decision .drawpair figure').count()) === 2 &&
      (await page.locator('#decision .drawpair').textContent()).includes('36 conductors per slot') && (await page.locator('#decision .drawpair li.bad').count()) === 1 &&
      (await page.locator('#decision .drawpair figure').nth(1).locator('circle').count()) === 36, await page.locator('#decision .drawpair').textContent());
    await page.getByRole('button', { name: /^Lock/ }).click();   // v0.8.3: the slot fill belongs to decision 9, so decision 8 locks
    await openDecision(page, 9);
    check('T_c 6 locked at decision 8; decision 9 is red (slot fill)', (await page.locator('#decision h2').textContent()).includes('Decision 9') && (await page.locator('#decision .status.fail').count()) === 1);
    await page.getByRole('tab', { name: 'Tests and score' }).click();
    await page.getByRole('button', { name: /^Run the tests/ }).click();
    await page.getByRole('heading', { name: /^Trial score/ }).waitFor({ timeout: 20000 });
    check('red slot fill: no score, gate names decision 9', (await page.getByRole('heading', { name: /^Trial score/ }).textContent()).includes('no score') &&
      (await page.locator('.gates').textContent()).includes('decision 9'));
    await page.getByRole('button', { name: 'Test certificate' }).first().click();
    const cert2 = await page.locator('#certPage').textContent();
    check('certificate for a red design names the failed gate and the decision', cert2.includes('Gates failed') && cert2.includes('Conductors fit the slot') && cert2.includes('decision 9'), cert2.slice(cert2.indexOf('Trial score'), cert2.indexOf('Trial score') + 200));
    await page.getByRole('button', { name: 'Back to the design' }).click();
    // v0.7.3: the rating. 25 hp loads its starting design, which runs near 1750 rpm with no red check
    await page.getByRole('button', { name: 'Start again from the reference motor' }).click();
    // v0.8.10: drawings in decisions 4, 5, 10, 11, 13 and 14 (locked beside the change, one scale)
    const drawText = async () => page.locator('#decision .decdraw').textContent();
    const undoTrial = async () => page.getByRole('button', { name: 'Revise: undo this change' }).click();
    await openDecision(page, 4); await page.getByRole('radio', { name: 'Lap' }).check();
    let dt = await drawText();
    check('decision 4 (v0.8.10): winding circles, wave y_c 59 bars beside lap y_c 1 bar, a = 4', (await page.locator('#decision .decdraw svg').count()) === 2 && dt.includes('steps yc = 59 bars') && dt.includes('steps yc = 1 bar') && dt.includes('a = 4 parallel paths'), dt);
    await undoTrial();
    await openDecision(page, 10); await page.locator('#tb').selectOption({ index: 0 });
    dt = await drawText();
    check('decision 10 (v0.8.10): commutator end views, 117 bars, brush covers 2.5 bars when locked', (await page.locator('#decision .decdraw svg').count()) === 2 && dt.includes('117 bars') && dt.includes('covers 2.5 bars'), dt);
    await undoTrial();
    await openDecision(page, 11); await page.locator('#nf').selectOption('3000');
    dt = await drawText();
    check('decision 11 (v0.8.10): pole close-up, N_F 3000 coil hits the frame bore, named in red', (await page.locator('#decision .decdraw svg').count()) === 2 && (await page.locator('#decision .decdraw li.bad').textContent()).includes('Overlaps the frame bore by'), dt);
    await undoTrial();
    await openDecision(page, 13); await page.locator('#span').selectOption({ index: 0 });
    dt = await drawText();
    check('decision 13 (v0.8.10): shaft side views stacked; a short span is named in red', (await page.locator('#decision .drawstack svg').count()) === 2 && (await page.locator('#decision .decdraw li.bad').count()) >= 1 && dt.includes('needs ≥ 278 mm'), dt);
    await undoTrial();
    await openDecision(page, 14); await page.getByRole('radio', { name: 'M12' }).check();
    dt = await drawText();
    check('decision 14 (v0.8.10): pole plan views with the bolts, M10 beside M12', (await page.locator('#decision .decdraw svg circle').count()) === 4 && dt.includes('2 × M10') && dt.includes('2 × M12'), dt);
    await undoTrial();
    // gate fixes: tooth root (PPR-017), commutator under the coil ends (PPR-018), drawings redraw on resize (DSM-018)
    await openDecision(page, 6); await page.locator('#ws').selectOption({ index: -1 + await page.locator('#ws option').count() });
    dt = await drawText();
    check('decision 6: the widest slot leaves a tooth root under 2 mm, named in red; the slot drawing tapers', dt.includes('Tooth at the slot bottom') &&
      (await page.locator('#decision .decdraw li.bad').allTextContents()).some(t => t.includes('Tooth at the slot bottom')) && (await page.locator('#decision .decdraw polygon').count()) >= 2, dt);
    await undoTrial();
    await openDecision(page, 10); await page.locator('#dcomm').selectOption('125');
    dt = await drawText();
    check('decision 10: a 125 mm commutator does not fit under the coil ends (120 mm), named in red', (await page.locator('#decision .decdraw li.bad').allTextContents()).some(t => t.includes('Fits under the coil ends') && t.includes('it does not')), dt);
    await undoTrial();
    await page.locator('#dcomm').selectOption('70');
    dt = await drawText();
    check('decision 10: a 70 mm commutator is not larger than its 75 mm hub bore: red, said in words, lock off, fit line names it (DSM-021, DSM-022)',
      (await page.locator('#decision .checks').textContent()).includes('Commutator is larger than its hub bore') && (await page.locator('#decision .status.fail').count()) >= 1 &&
      await page.getByRole('button', { name: 'Lock and go on' }).isDisabled() && (await page.locator('#fitline').textContent()).includes('hub bore'),
      (await page.locator('#fitline').textContent()) + ' | ' + (await page.locator('#decision .status').first().textContent()));
    const redText = (await page.locator('#decision .status.fail').allTextContents()).join(' | ');
    check('red messages set their subscripts: no raw _{…} or y_c (DSM-026)', redText.length > 0 && !/_\{|y_c|D_comm/.test(redText), redText.slice(0, 200));
    await undoTrial();
    await page.locator('#dcomm').selectOption('90');
    dt = await drawText();
    check('decision 10: a 90 mm commutator leaves 7.5 mm of bar above the 75 mm hub bore: amber (J14), named in amber in the end view',
      (await page.locator('#decision .checks .chkhead').filter({ hasText: 'Commutator bar depth' }).locator('.light.warn').count()) === 1 &&
      (await page.locator('#decision .decdraw li.warn').allTextContents()).some(t => t.includes('7.5 mm deep')), dt);
    const flAmber = await page.locator('#fitline').textContent();
    check('fit line turns amber with the shallow bars and never counts the bar depth as a clearance (VIS-DSM-041, PPR-DSM-033)',
      (await page.locator('#fitline .status.warn').count()) === 1 && flAmber.includes('commutator bars only 7.5 mm (0.295 in) deep') && !flAmber.includes('hub bore (on the radius)') && !flAmber.includes('every fit check has'), flAmber);
    check('amber fit line gives its reason first, then the close list (VIS-DSM-045)', flAmber.indexOf('commutator bars only') > -1 && flAmber.indexOf('commutator bars only') < (flAmber.indexOf('close to a limit') > -1 ? flAmber.indexOf('close to a limit') : Infinity) && !/\([^()]*\(/.test(flAmber.replace(/\(\d[^()]*in\)/g, '')), flAmber);
    await undoTrial();
    const lockAmber = (await page.locator('#decision .step .status').allTextContents()).join(' | ');
    check('decision 10 at the reference (bar pitch amber): the lock status names the cost in the trial score (PPR-DSM-040)', lockAmber.includes('Amber: you may lock') && lockAmber.includes('takes 2 points off the trial score'), lockAmber);
    check('fit line at the reference lists the commutator, which sits on its limit, as close (VIS-DSM-036)', (await page.locator('#fitline').textContent()).includes('commutator to coil ends'),
      await page.locator('#fitline').textContent());
    await page.setViewportSize({ width: CUE_VIEW_PX, height: vp.height }); await page.waitForTimeout(RESIZE_SETTLE_MS);
    await page.getByRole('tab', { name: 'Machine views' }).click();
    await page.locator('#viewBody .subtabs button', { hasText: 'Fit and size' }).click(); await page.waitForTimeout(RESIZE_SETTLE_MS);
    check('at 1024 px a drawing wider than its panel says it scrolls, and its scroll region is named and focusable (VIS-DSM-038)',
      await page.locator('#viewBody .mvcanvas .scrollcue').first().isVisible() && (await page.locator('#viewBody .mvcanvas[role="region"][tabindex="0"]').count()) >= 1);
    await page.setViewportSize({ width: vp.width, height: vp.height }); await page.waitForTimeout(RESIZE_SETTLE_MS);
    check('at 1366 px the Fit drawing fits its panel and shows no scroll cue', !(await page.locator('#viewBody .mvcanvas .scrollcue').first().isVisible()));
    await openDecision(page, 3); await page.locator('#dia').selectOption({ index: 0 });
    const w0 = await page.locator('#decision .decdraw svg').first().getAttribute('width');
    await page.setViewportSize({ width: RESIZE_NARROW_PX, height: vp.height }); await page.waitForTimeout(RESIZE_SETTLE_MS);   // one-column layout: the panel widens
    const w1 = await page.locator('#decision .decdraw svg').first().getAttribute('width');
    check('decision drawings redraw when the panel width changes (DSM-018)', Number(w1) > Number(w0), w0 + ' px → ' + w1 + ' px');
    await page.setViewportSize({ width: vp.width, height: vp.height }); await page.waitForTimeout(RESIZE_SETTLE_MS);
    await undoTrial();
    await page.getByRole('button', { name: 'Start again from the reference motor' }).click();
    await page.getByRole('radio', { name: '25 hp' }).check();
    const d1 = await page.locator('#decision').textContent();
    check('1 and 2 hp are named but not offered, with the reason beside them', await page.getByRole('radio', { name: /^1 hp/ }).isDisabled() && await page.getByRole('radio', { name: /^2 hp/ }).isDisabled() &&
      d1.includes('1 hp (not offered: no 240 V catalog current found)') && d1.includes('120 V (not offered'), d1.slice(0, 300));
    await page.getByRole('button', { name: 'Lock and go on' }).click();
    const n25 = await speed(page);
    check('rated-output check names the design\'s own rating (PPR-DSM-031)', (await page.locator('#checks').textContent()).includes('Motor reaches rated output (25 hp)'));
    const sum25 = await page.locator('#checks > p.note').first().textContent();
    check('25 hp checks summary tells a usual-range amber from the model-validity flag (PPR-DSM-042)', sum25.includes('is a model-validity flag (outside the tool\u2019s model') && /\d+ values? (is|are) outside the usual range/.test(sum25), sum25);
    check('header chip names the locked rating', (await page.locator('#ratingChip').textContent()) === '25 hp · 240 V · 1750 rpm');
    check('25 hp: starting design runs within 3 % of 1750 rpm and passes the overspeed surface-speed gate, Baldor D2025P shown, no red, results titled 25 hp', d1.includes('D2025P') && d1.includes('89.2') && !(await page.locator('#checks tr.fail').allTextContents()).some(x => x.includes('surface speed')) && Math.abs(n25 - 1750) / 1750 < 0.03 &&
      !(await page.locator('#checks tr.fail').count()) && (await page.locator('#results h2').textContent()).includes('25 hp'), n25 + ' rpm');
    check('25 hp locked: decision 2 next, 1 of 14 locked', (await page.locator('#decision h2').textContent()).includes('Decision 2') && (await page.locator('#progress').textContent()).includes('Locked 1 of 14'));
    await openDecision(page, 3);
    const dias = await page.locator('#dia option').evaluateAll(o => o.map(x => Number(x.value)));
    check('25 hp: rotor diameter range scales with the rating', dias[0] > 190 && dias.includes(Number(await page.locator('#dia').inputValue())), dias[0] + '–' + dias[dias.length - 1] + ' mm');
    await page.getByRole('tab', { name: 'Machine views' }).click();
    for (const sub of ['Fit and size', 'Running motor', 'Parts (isometric)', 'Shaft and bearings']) {
      await page.locator('#viewBody .subtabs button', { hasText: sub }).click();
      await page.waitForTimeout(120);
    }
    await page.locator('#views').screenshot({ path: path.join(OUT, 'view_machine_25hp_shaft.png') });
    check('25 hp: fit line says it fits', (await page.locator('#fitline').textContent()).includes('Fits'), await page.locator('#fitline').textContent());
    const flShoulder = await page.locator('#fitline').textContent();
    check('25 hp: the fit line measures the bearing shoulder (1.8 mm to its limit) and lists it as close, never "at least 2 mm" (DSM-027)', flShoulder.includes('bearing bore to its shoulder limit (on the diameter) 1.8 mm') && !flShoulder.includes('every fit check has'), flShoulder);
    await page.getByRole('tab', { name: 'Machine views' }).click();
    await page.locator('#viewBody .subtabs button', { hasText: 'Fit and size' }).click();
    const foldText = await page.locator('#viewBody .fitchecks details').textContent();
    check('fit fold names the way each margin is measured: radius, diameter, axis (PPR-DSM-039)', foldText.includes('on the radius, on the diameter or along the axis') && foldText.includes('measured along the axis') && !foldText.includes('on the diameter unless marked'), foldText.slice(-400));
    check('bearing-span margin says both ends together (DSM-028)', /Bearings clear the core, end windings and commutator: [\d.]+ mm \([\d.]+ in\) to its limit, measured along the axis, both ends together/.test(foldText), foldText.slice(0, 600));
    check('bar-depth minimum is one fixed 10 mm at every rating, no "× k" and no value awaiting a ruling', !foldText.includes('× k, a course choice') && foldText.includes('at least 10 mm (0.394 in), a course choice, the same at every rating'), foldText.slice(-300));
    const bodyText = await page.locator('body').innerText(), jAt = bodyText.search(/\bJ1[0-5]\b/);
    check('no internal ruling ID (J10..J15) anywhere on the page (VIS-DSM-045)', jAt < 0, bodyText.slice(Math.max(0, jAt - 150), jAt + 40));
    check('machine view has a colour key naming the copper windings and the air gap', (await page.locator('#viewBody .partlegend').count()) === 1);
    await openDecision(page, 1);
    await page.getByRole('radio', { name: '3 hp' }).check();
    const d3 = await page.locator('#decision').textContent();
    check('3 hp shows at once as a trial, before it is locked', (await page.locator('#results h2').textContent()).includes('3 hp: your trial'));
    await page.getByRole('button', { name: 'Lock and go on' }).click();
    const n3 = await speed(page);
    check('3 hp: starting design runs within 3 % of 1750 rpm, Baldor CD2003P-2 shown, locks reset to 1 of 14', d3.includes('CD2003P-2') && Math.abs(n3 - 1750) / 1750 < 0.03 &&
      (await page.locator('#progress').textContent()).includes('Locked 1 of 14'), n3 + ' rpm');
    await page.close();
  }
  check('no console errors, warnings or CSP violations', errors.length === 0, errors.join(' | '));
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'ui_results.json'), JSON.stringify(results, null, 1));
  const failed = results.filter(r => !r.ok).length;
  console.log(results.length - failed + ' of ' + results.length + ' UI checks pass');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
