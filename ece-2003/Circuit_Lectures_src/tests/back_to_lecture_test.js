/* Developer test of "Back to the lecture" (shell v0.7.2; Doug's ruling of 30 Dec 2026). Not an acceptance test.
   Usage: NODE_PATH=<playwright> node tests/back_to_lecture_test.js [built page ...]
   With no arguments it takes every built shell-v0.7 lecture of Weeks 1 to 4 (C1, C2, C4 to C14; not C3a, C3b).
   For each page, at 1366×768, 1093×614 at 125 % and a 390-wide phone, it puts slide 1's player on stage 3, then from
   every lower part (each section with a Back to the lecture button) presses the button and checks: the button has its
   accessible name; the page lands on slide 1 with its first line below the sticky nav; the keyboard focus is on slide
   1's Play button; the player is still on stage 3; the nav is on screen; Enter on that button (Voice off) plays on.
   Shell 0.7.3 (round 3) adds: from the summary, every slide player in turn has its Play button focused and on screen
   (DEFECT-SH-T-R3-001); on a fresh page the button focuses the opening's Play button (SH-CQ-015).
   Pages are loaded over http (tests/_http.js); reduced motion is emulated so the scroll is immediate. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { pageUrl } = require('./_http');

/* ═══ CONSTANTS ═══ */
const SERIES = path.resolve(__dirname, '..', '..', 'Circuit_Lectures');
const WEEKS = ['Week_01', 'Week_02', 'Week_03', 'Week_04'];
const SKIP_RE = /^C3[ab]_/;                         /* the KCL and KVL lectures (shell v0.6) are not part of this change */
const VIEWS = [
  { name: '1366x768', viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 },
  { name: '1093x614@1.25', viewport: { width: 1093, height: 614 }, deviceScaleFactor: 1.25 },
  { name: 'phone 390', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }];
const PLAYER = 's1';                                /* slide 1's player (data-p) is the one used, then left on STAGE */
const STAGE = 3;                                    /* stage (from 1) the player is left on */
const SETTLE_MS = 250;                              /* ms after a press before the page is read */
const EDGE = 1;                                     /* px of rounding allowed when the section's top meets the nav */

/* ═══ HELPERS ═══ */
/** The built pages to test: the arguments, or every shell-v0.7 lecture of Weeks 1 to 4. */
function pages() {
  if (process.argv.length > 2) return process.argv.slice(2).map(function (f) { return path.resolve(f); });
  const out = [];
  WEEKS.forEach(function (w) {
    fs.readdirSync(path.join(SERIES, w)).filter(function (f) { return f.endsWith('.html') && !SKIP_RE.test(f); })
      .forEach(function (f) { out.push(path.join(SERIES, w, f)); });
  });
  return out;
}

/* ═══ RUN ═══ */
(async function main() {
  const browser = await chromium.launch();
  let pass = 0, fail = 0;
  /** Record one check. */
  const ok = function (cond, what) { if (cond) pass++; else { fail++; console.log('  FAIL ' + what); } };
  for (const file of pages()) {
    const url = await pageUrl(file), name = path.basename(file);
    for (const v of VIEWS) {
      const ctx = await browser.newContext(Object.assign({ reducedMotion: 'reduce' }, v));
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', function (e) { errors.push(String(e)); });
      await page.goto(url);
      const box = '[data-p="' + PLAYER + '"]';
      const steps = STAGE - 1;
      for (let k = 0; k < steps; k++) await page.click(box + ' button.n');
      await page.uncheck(box + ' input.spk');               /* Voice off: Play runs on its timer, no audio device needed */
      const posText = 'Stage ' + STAGE + ' of ';
      ok((await page.textContent(box + ' .pos')).startsWith(posText), name + ' ' + v.name + ': player set to stage ' + STAGE);
      const n = await page.locator('button.back-lec').count();
      ok(n >= 4, name + ' ' + v.name + ': a Back to the lecture button in each of the 4 lower parts (found ' + n + ')');
      for (let i = 0; i < n; i++) {
        const b = page.locator('button.back-lec').nth(i);
        const where = name + ' ' + v.name + ' from #' + (await b.evaluate(function (e) { return e.closest('section').id; }));
        await b.scrollIntoViewIfNeeded();
        await page.evaluate(function () { window.scrollBy(0, 200); });   /* the student is further down the part */
        ok((await b.evaluate(function (e) { return e.textContent.indexOf('Back to the lecture') >= 0 && e.type === 'button'; })), where + ': accessible name');
        await b.click();
        await page.waitForTimeout(SETTLE_MS);
        const r = await page.evaluate(function (sel) {
          const nav = document.querySelector('nav').getBoundingClientRect(), sec = document.querySelector(sel).closest('section');
          const top = sec.getBoundingClientRect().top, pl = document.querySelector(sel + ' button.pl');
          return { navTop: nav.top, navBottom: nav.bottom, top: top, h: innerHeight, focus: document.activeElement === pl,
            pos: document.querySelector(sel + ' .pos').textContent, label: pl.textContent };
        }, box);
        ok(r.navTop >= -EDGE && r.navBottom > 0, where + ': nav on screen (top ' + r.navTop + ')');
        ok(r.top >= r.navBottom - EDGE && r.top < r.h / 2, where + ': lands on the lecture below the nav (section top ' + r.top.toFixed(1) + ', nav bottom ' + r.navBottom.toFixed(1) + ')');
        ok(r.focus, where + ': focus on the lecture\'s Play button');
        ok(r.pos.startsWith(posText), where + ': same stage (' + r.pos + ')');
        ok(r.label.indexOf('Play') >= 0, where + ': lecture player not playing on arrival');
        await page.keyboard.press('Enter');                 /* Play from the focused button (Voice off, set above) */
        await page.waitForTimeout(SETTLE_MS);
        const after = await page.evaluate(function (sel) {
          return { pos: document.querySelector(sel + ' .pos').textContent, label: document.querySelector(sel + ' button.pl').textContent };
        }, box);
        ok(after.pos.startsWith(posText) && after.label.indexOf('Pause') >= 0, where + ': Play resumes from stage ' + STAGE + ' (' + after.pos + ', ' + after.label + ')');
        await page.keyboard.press('Enter');                 /* pause again, still on the same stage */
      }
      /* Shell 0.7.3, DEFECT-SH-T-R3-001: from the summary's button, every slide player in turn: its Play button is
         focused and on screen below the nav, and nothing above it is under the nav unless the slide is taller than the
         screen. */
      const players = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('main [data-p]'), function (e) { return e.dataset.p; }); });
      for (const p of players) {
        const sel = '[data-p="' + p + '"]';
        await page.locator(sel + ' button.n').scrollIntoViewIfNeeded();
        await page.click(sel + ' button.n'); await page.click(sel + ' button.b');   /* used: the last lecture player, same stage */
        const b = page.locator('button.back-lec').last();
        await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(SETTLE_MS);
        const q = await page.evaluate(function (s) {
          const pl = document.querySelector(s + ' button.pl').getBoundingClientRect(), nav = document.querySelector('nav').getBoundingClientRect();
          return { top: pl.top, bottom: pl.bottom, h: innerHeight, navBottom: nav.bottom, focus: document.activeElement === document.querySelector(s + ' button.pl') };
        }, sel);
        ok(q.focus && q.top >= q.navBottom - EDGE && q.bottom <= q.h + EDGE, name + ' ' + v.name + ' player ' + p + ': Play focused and on screen (top ' + q.top.toFixed(1) + ', bottom ' + q.bottom.toFixed(1) + ' of ' + q.h + ')');
      }
      ok(errors.length === 0, name + ' ' + v.name + ': no page errors ' + errors.join('; '));
      await ctx.close();
      /* Shell 0.7.3, SH-CQ-015: on a fresh page (no player used), the button focuses the opening's Play button. */
      const fctx = await browser.newContext(Object.assign({ reducedMotion: 'reduce' }, v));
      const fp = await fctx.newPage();
      await fp.goto(url);
      const fb = fp.locator('button.back-lec').first();
      await fb.scrollIntoViewIfNeeded(); await fb.click(); await fp.waitForTimeout(SETTLE_MS);
      const fr = await fp.evaluate(function () {
        const pl = document.querySelector('[data-p="op"] button.pl'), r = pl.getBoundingClientRect();
        return { focus: document.activeElement === pl, bottom: r.bottom, h: innerHeight };
      });
      ok(fr.focus && fr.bottom <= fr.h + EDGE, name + ' ' + v.name + ': fresh page, focus on the opening\'s Play button, on screen');
      await fctx.close();
    }
  }
  await browser.close();
  console.log((fail ? 'FAILED' : 'ALL PASS') + ': ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
