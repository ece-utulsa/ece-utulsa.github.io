// Developer tests for Maxwell D v1.1.1 (QUICK FIX AT-041 rev 1). Not acceptance.
// Usage: node mdx111.js <path/to/maxwell_D_consequence_en.html>
// 1) DEFECT-MXD-001: S10 review links on a served HTTP origin (python3 -m http.server), three layouts:
//    "site"    = D with B and C beside it, A2 absent (as ece-4123/ on main);
//    "alone"   = D with no sibling;
//    "present" = D with a stub maxwell_A2_flux_en.html and maxwell_C_gap_en.html beside it.
//    Per click: a missing target shows the "not alongside" note, the tool stays up (S10 text and the three
//    problem cards still present) and there are 0 page errors; a present target navigates to file#S<n>/explore.
//    Plus file:// (no probe possible: navigates).
// 2) DEFECT-MXD-002 (part): 60 P1 problem sets solved independently (Ψ = D A cos θ); the ✓ note shows Ψ to
//    ≤ 4 significant figures and ≤ 2 decimals with an engineering prefix, within half a unit of the last shown digit.
// Chromium via Playwright; requests outside the test origin are aborted and counted.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const FILE = path.resolve(process.argv[2]);
const SIB = path.dirname(FILE);
const PORT0 = 8761;   // first test port; one per layout
const STUB = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>stub</title></head><body>stub sibling</body></html>\n';
const PF = { p: 1e-12, n: 1e-9, 'µ': 1e-6, m: 1e-3, '': 1 };

function layout(name) {
  // a temp folder holding D and the named siblings
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mxd-' + name + '-'));
  fs.copyFileSync(FILE, path.join(d, 'maxwell_D_consequence_en.html'));
  if (name === 'site') for (const f of ['maxwell_B_inherited_en.html', 'maxwell_C_gap_en.html'])
    fs.copyFileSync(path.join(SIB, f), path.join(d, f));
  if (name === 'present') for (const f of ['maxwell_A2_flux_en.html', 'maxwell_C_gap_en.html']) fs.writeFileSync(path.join(d, f), STUB);
  return d;
}

async function serve(dir, port) {
  // python3 -m http.server on 127.0.0.1:port, resolved once it answers
  const p = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
  for (let k = 0; k < 50; k++) {
    try { await fetch('http://127.0.0.1:' + port + '/'); return p; } catch (e) { await new Promise((r) => setTimeout(r, 100)); }
  }
  throw new Error('server did not start');
}

async function openS10(browser, base, out) {
  // fresh page on S10 explore; collects page errors and off-origin requests into out
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await page.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(base.split('/maxwell_')[0]) || /^(data|blob):/.test(u)) return r.continue(); out.net.push(u); return r.abort(); });
  page.on('pageerror', (e) => out.err.push(e.message.slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') out.cons.push(m.text().slice(0, 160)); });
  await page.goto(base + '#S10/explore');
  await page.waitForFunction(() => document.body.innerText.includes('Displacement vs conduction'), null, { timeout: 30000 });
  await page.waitForTimeout(500);
  return page;
}

async function clickReview(browser, base, n, expectNav) {
  // click "Review segment n"; returns a result line and pass flag
  const out = { err: [], cons: [], net: [] };
  const page = await openS10(browser, base, out);
  const target = n === 2 ? 'maxwell_A2_flux_en.html' : 'maxwell_C_gap_en.html';
  await page.locator('[role=button]', { hasText: 'Review segment ' + n }).click();
  await page.waitForTimeout(1200);
  const url = page.url();
  let pass, what;
  if (expectNav) {
    pass = url.endsWith(target + '#S' + n + '/explore') && out.err.length === 0;
    what = 'navigated to ' + url.slice(url.lastIndexOf('/') + 1);
  } else {
    const st = await page.evaluate(() => ({
      note: [...document.querySelectorAll('div')].filter((d) => !d.children.length).map((d) => d.textContent).find((t) => /which is not alongside this file/.test(t)) || '',
      up: document.body.innerText.includes('Displacement vs conduction') && document.body.innerText.includes('Flux through a tilted surface'),
      banner: /is not defined|error/i.test(document.body.innerText.slice(0, 400)) }));
    pass = !!st.note && st.up && !st.banner && out.err.length === 0 && url === base + '#S10/explore';
    what = 'note "' + st.note.slice(0, 70) + '…" tool up ' + st.up;
  }
  await page.close();
  return { pass, line: 'segment ' + n + ': ' + what + '; page errors ' + out.err.length + (out.err.length ? ' (' + out.err[0] + ')' : '') + '; console errors ' + out.cons.length + (out.cons.length ? ' (' + out.cons[0].slice(0, 60) + ')' : '') + '; off-origin requests ' + out.net.length };
}

function sigFigs(s) { return s.replace('.', '').replace(/^0+/, '').length; }

(async () => {
  const browser = await chromium.launch();
  let fails = 0;
  // ═══ 1) review-link matrix ═══
  const plan = [['site', [[2, false], [7, true]]], ['alone', [[2, false], [7, false]]], ['present', [[2, true], [7, true]]]];
  let port = PORT0;
  for (const [name, clicks] of plan) {
    const dir = layout(name), srv = await serve(dir, port);
    const base = 'http://127.0.0.1:' + port + '/maxwell_D_consequence_en.html';
    for (const [n, nav] of clicks) {
      const r = await clickReview(browser, base, n, nav);
      if (!r.pass) fails++;
      console.log((r.pass ? 'PASS ' : 'FAIL ') + 'http/' + name + ' ' + r.line);
    }
    srv.kill(); port++;
  }
  // file:// cannot probe: the link navigates (unchanged from v1.1.0)
  {
    const dir = layout('site'), base = 'file://' + path.join(dir, 'maxwell_D_consequence_en.html');
    const out = { err: [], cons: [], net: [] };
    const page = await openS10(browser, base, out);
    await page.locator('[role=button]', { hasText: 'Review segment 7' }).click();
    await page.waitForTimeout(1200);
    const ok = page.url().endsWith('maxwell_C_gap_en.html#S7/explore') && !out.err.length;
    if (!ok) fails++;
    console.log((ok ? 'PASS ' : 'FAIL ') + 'file/site segment 7: navigated to ' + page.url().slice(page.url().lastIndexOf('/') + 1));
    await page.close();
  }
  // ═══ 2) P1 ✓ note precision ═══
  {
    const dir = layout('alone'), base = 'file://' + path.join(dir, 'maxwell_D_consequence_en.html');
    const out = { err: [], cons: [], net: [] };
    const page = await openS10(browser, base, out);
    let ok = 0; const bad = [], seen = new Set();
    for (let k = 0; k < 60; k++) {
      const t = await page.evaluate(() => document.body.innerText);
      const m = /flux density of ([\d.]+) µC\/m² fills the region\.\s*A flat surface of (\d+) cm² sits in it; the angle θ between its normal n̂ and D is (\d+)°/.exec(t);
      if (!m) { bad.push('parse ' + k); break; }
      const D = parseFloat(m[1]) * 1e-6, A = parseFloat(m[2]) * 1e-4, th = parseFloat(m[3]);
      let psi = D * A * Math.cos(th * Math.PI / 180); if (Math.abs(psi) < 1e-18) psi = 0;
      await page.fill('input[aria-label="FLUX Ψ"]', String((psi * 1e9).toPrecision(8)));
      await page.locator('[role=button]', { hasText: 'Check' }).nth(0).click(); await page.waitForTimeout(50);
      const note = await page.evaluate(() => (document.body.innerText.match(/✓ Ψ = [^\n]*/) || [''])[0]);
      const q = /✓ Ψ = (−?)([\d.]+) ([pnµm]?)C/.exec(note);
      if (!q) { bad.push('not accepted/parsed: ' + note + ' for ' + psi); continue; }
      const v = (q[1] ? -1 : 1) * parseFloat(q[2]) * PF[q[3]];
      const dp = (q[2].split('.')[1] || '').length;
      const halfUlp = 0.5 * Math.pow(10, -dp) * PF[q[3]] * (1 + 1e-9);   // correct rounding of the shown digits
      const zeroOk = psi !== 0 || / — edge on, exactly zero/.test(note);
      if (psi !== 0 && (sigFigs(q[2]) > 4 || dp > 2)) bad.push('precision ' + note);
      else if (Math.abs(v - psi) > halfUlp || !zeroOk) bad.push('value ' + note + ' vs ' + psi);
      else { ok++; if (seen.size < 8) seen.add(note.slice(4)); }
      await page.locator('[role=button]', { hasText: 'New numbers' }).click(); await page.waitForTimeout(40);
    }
    if (bad.length || out.err.length) fails++;
    console.log((bad.length || out.err.length ? 'FAIL ' : 'PASS ') + 'P1 ✓ note: ' + ok + ' / 60 accepted at ≤ 4 sf, ≤ 2 decimals, correctly rounded; ' +
      'examples: ' + [...seen].join(' / ') + '; failures ' + bad.length + (bad.length ? ' ' + bad.slice(0, 4).join(' | ') : '') + '; page errors ' + out.err.length);
    await page.close();
  }
  await browser.close();
  console.log(fails ? fails + ' FAIL' : 'all PASS');
  process.exitCode = fails ? 1 : 0;
})();
