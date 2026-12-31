/* Developer test of C22 Maximum Power Transfer v2.0.7 (own page layout, the page Doug played on 30 Dec 2026, artifact
   version 1798637007-dc2a). Not acceptance. Built on tests/c17_page_test.js (C17 v2.0.0) for the player, voice, layout and
   Back to the lecture runs, and on the v1.x C22 test for the lab (its hand solution, every readout, live line, warning,
   curve and marker) and the exit ticket and worksheet.
   Usage: PAGE_URL=http://host/…/C22_Maximum_Power_Transfer_v2.0.7.html node tests/c22_page_test.js <absolute path to the
   built file>; NO_REAL_CLIPS=1 leaves out the real-time run with the voice on.
   Checks: the shipped file (version in title, meta, header comment, badge and footer; CSP without unsafe sources; no
   innerHTML, eval, new Function, speechSynthesis, document.write or window.__ outside the data; 165 clips; footer links);
   no console or page error and no request outside the page in any run; every stage of the seven players with the voice
   off on a fake clock (caption word for word as notes.json joins it, "Stage k of N", the next stage only after 7.5 s);
   Restart, Back, Next, Pause and Play, a stage chip, the arrow keys; Voice off during a stage stops the clip and the
   stage runs on; one voice at a time across players; every stage with the voice on and the real clips in real time (each
   stage plays its own clips, one per sentence, in order and each to its end, one audio element at a time, the next stage
   only after its last clip and its 7.5 s); the predict answer, the Model panel, the dark switch and its kept choice; the
   node-voltage side rows of slides 3 to 5 at their stages; the exit ticket (right, within 2 %, not a number, wrong names
   its slide); the lab (both ends of every slider, a short, an ideal source, both, and 200 random settings against this
   test's hand solution, with the circuit identities on the printed numbers); the worksheet (stored, restored, a record of
   v1.x loads, 5 bad stores refused with their reason, Export's file); only this page's storage keys; Back to the lecture
   (the Lab and Experiments buttons and the Lecture tab) at 1130×880, 1366×640 and 390×844: back on the slide last
   played, at the stage it was left on; at 1366×768, 1093×614 (125 %) and 390×844, light and dark: no sideways scroll. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL || pathToFileURL(FILE).href;
const OWN = URL_.startsWith('file:') ? 'file://' : new URL(URL_).origin + '/';
const VERSION = 'v2.0.7', TITLE = 'Maximum Power Transfer';
const PREV_HREF = 'C21_Effective_Values_and_Complex_Power_v1.0.20.html', NEXT_HREF = '../Week_11/C23_Power_Factor_and_Its_Correction_v1.0.6.html';
const SRC = path.join(__dirname, '..', 'C22_MaxPower');
const META = JSON.parse(fs.readFileSync(path.join(SRC, 'meta.json'), 'utf8'));
const NOTE_SLIDES = JSON.parse(fs.readFileSync(path.join(SRC, 'notes.json'), 'utf8')).slides;
const PLAYERS = [['op', 'opening'], ['s1', 'derive'], ['s2', 'curve'], ['s3', 'type-1'], ['s4', 'efficiency'], ['s5', 'type-2'], ['s6', 'fixed-load']];
const COUNTS = META.players;
const N_CLIPS = 165;
const STAGE_MS = 7500;
const KEY = 'ece2003-C22-worksheet', KEYS = [KEY, 'ece2003-theme'];
const PX0 = 60, PY0 = 262, PW = 520, PH = 210, RL_MAX = 60, N_PTS = 240, RL_MIN_IDEAL = 0.5, FAR = 5;   /* the lab plot (the page's, written again) */
const SWEEP_N = 200;
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Captions and clip names per player from notes.json, as the build groups them; the shell draws x_k as x with subscript k. */
const SUB = /([A-Za-z])_\{([^{}]+)\}/g;   /* the shell's SUB_RE */
const shown = t => t.replace(SUB, '$1$2');
const CAPS = [], CLIPN = [];
let at = 0;
COUNTS.forEach((n, p) => { CAPS.push(NOTE_SLIDES.slice(at, at + n).map(s => shown(s.join(' ')))); CLIPN.push(NOTE_SLIDES.slice(at, at + n).map((s, k) => s.map((_, j) => 's' + (at + k + 1) + '_' + (j + 1)))); at += n; });
/** Clip signature (length and an FNV-1a hash of the whole data URI): the same in Node and in the page. */
function sig(uri) { let h = 2166136261; for (let i = 0; i < uri.length; i++) h = Math.imul(h ^ uri.charCodeAt(i), 16777619) >>> 0; return uri.length + ':' + h; }
const SIG = {}, SIG_OF = {};
CLIPN.flat(2).forEach(n => { const g = sig('data:audio/mpeg;base64,' + fs.readFileSync(path.join(SRC, 'clips', n + '.mp3')).toString('base64')); SIG_OF[n] = g; SIG[g] = (SIG[g] ? SIG[g] + '=' : '') + n; });
const errors = [], requests = [];

/* ── hand solution of the lab (from the v1.x test, written for it) ── */
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** Solve A x = b by Gaussian elimination with partial pivoting (copies A and b): x. */
function gauss(A0, b0) {
  const n = b0.length, A = A0.map(function (r) { return r.slice(); }), b = b0.slice();
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let r = k + 1; r < n; r++) if (Math.abs(A[r][k]) > Math.abs(A[p][k])) p = r;
    const t = A[k]; A[k] = A[p]; A[p] = t; const u = b[k]; b[k] = b[p]; b[p] = u;
    for (let r = k + 1; r < n; r++) { const f = A[r][k] / A[k][k]; for (let c = k; c < n; c++) A[r][c] -= f * A[k][c]; b[r] -= f * b[k]; }
  }
  const x = new Array(n);
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let c = r + 1; c < n; c++) s -= A[r][c] * x[c]; x[r] = s / A[r][r]; }
  return x;
}
/** x to 3 significant figures, 0 below 5e-13, true minus (the page's f3, written again for this test). */
function f3(x) { if (Math.abs(x) < 5e-13) return '0'; return String(+x.toPrecision(3)).replace('-', '−'); }
/** A fraction as a percentage to 3 significant figures. */
function pc(x) { return f3(100 * x) + ' %'; }
/** Whether printed string s is x shown to 3 significant figures. */
function sig3(s, x) { return s === f3(x); }
/** The lab by hand: one loop, i_L = V/(R + R_L) from a through R_L to b; null for an ideal source shorted. */
function labHand(V, R, RL) {
  if (R + RL === 0) return null;
  const i = V / (R + RL), vL = i * RL, pL = vL * i, pR = i * i * R, ps = V * i, eta = RL / (R + RL), pmax = R > 0 ? V * V / (4 * R) : Infinity;
  let warn = '';
  if (RL === 0) warn = 'R_L = 0: a short. i_L = V_Th/R_Th = ' + f3(i) + ' A flows, but v_L = 0, so p_L = 0 and η = 0. All ' + f3(ps) + ' W heats R_Th.';
  else if (R === 0) warn = 'R_Th = 0: an ideal source has no peak. p_L = V_Th²/R_L keeps rising as R_L falls; every real source has some R_Th. The curve is plotted from R_L = 0.5 Ω: at R_Th = 0 a short draws unlimited current.';
  else if (RL < R / FAR) warn = 'R_L is far below R_Th: nearly a short. Large current, little voltage: p_L is only ' + pc(pL / pmax) + ' of p_max, and η = ' + pc(eta) + '.';
  else if (RL > FAR * R) warn = 'R_L is far above R_Th: nearly an open circuit. η = ' + pc(eta) + ' is high, but p_L is only ' + pc(pL / pmax) + ' of p_max.';
  const sub = function (s) { return s.replace(/_([A-Za-z0-9]+)/g, '$1'); };
  const eq = ['i_L = V_Th/(R_Th + R_L) = ' + V + '/(' + f3(R) + ' + ' + f3(RL) + ') = ' + f3(i) + ' A, from a through R_L to b', 'v_L = i_L R_L = ' + f3(vL) + ' V', 'p_L = i_L² R_L = ' + f3(pL) + ' W',
    R > 0 ? 'p_max = V_Th²/(4R_Th) = ' + f3(pmax) + ' W, at R_L = R_Th = ' + f3(R) + ' Ω' : 'p_max: none, R_Th = 0', 'η = R_L/(R_Th + R_L) = ' + pc(eta) + ' (the Thévenin equivalent)'].concat(warn ? [warn] : []).map(sub);
  return { i: i, vL: vL, pL: pL, pR: pR, ps: ps, eta: eta, pmax: pmax, warn: sub(warn), eq: eq,
    read: ['iL = ' + f3(i) + ' A', 'vL = ' + f3(vL) + ' V', 'pL = ' + f3(pL) + ' W', R > 0 ? 'pmax = ' + f3(pmax) + ' W at ' + f3(R) + ' Ω' : 'pmax: no peak (RTh = 0)', 'η = ' + pc(eta), 'source gives ' + f3(ps) + ' W'] };
}
/** A power-axis top for curve maximum y: 4 steps of 1, 2, 2.5, 5 or 10 times a power of ten (written again for this test). */
function niceTop(y) { const raw = y / 4, p = Math.pow(10, Math.floor(Math.log10(raw))); return 4 * [1, 2, 2.5, 5, 10].find(function (m) { return m * p >= raw - 1e-12; }) * p; }
/** Slide 3's circuit by hand: 30 V through 6 Ω to x, 12 Ω x to b, 1 A up into x, 4 Ω x to a; load RLoad (null: open,
    0: short). KCL at x in volts: v_x. */
function type1(RLoad) { const gL = RLoad === null ? 0 : 1 / (4 + RLoad); return gauss([[1 / 6 + 1 / 12 + gL]], [30 / 6 + 1])[0]; }
/** Slide 5's circuit by hand: unknowns v_x and i₁; i₁ = (Vs − v_x)/12, KCL at x: i₁ + 2i₁ + I_test = v_x/4 + v_x/(2 + RLoad). */
function type2(Vs, RLoad, Itest) { const gL = RLoad === null ? 0 : 1 / (2 + RLoad); return gauss([[1 / 12, 1], [1 / 4 + gL, -3]], [Vs / 12, Itest]); }


/* ── lab helpers (from the v1.x test) ── */
/** Set the lab by its sliders. */
async function labSet(page, V, R, RL) {
  await page.evaluate(function (o) {
    [['V', o[0]], ['R', o[1]], ['RL', o[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [V, R, RL]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent.replace(/\u200b/g, ''); };
    const L = g('liveeq'), warn = L.querySelector('.warn');
    return { eq: Array.prototype.map.call(L.children, function (e) { return e.textContent.replace(/\u200b/g, ''); }), blocks: Array.prototype.map.call(L.children, function (e) { return getComputedStyle(e).display; }),
      read: ['lri', 'lrv', 'lrp', 'lrm', 'lre', 'lrs'].map(t), warn: warn ? warn.textContent : '', clip: L.classList.contains('clip'),
      figV: ['lV', 'lR', 'lRL'].map(t), out: ['vV', 'vR', 'vRL'].map(t), vt: ['V', 'R', 'RL'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['V', 'R', 'RL'].map(function (id) { return +g(id).value; }), ticks: ['ly1', 'ly2', 'ly3', 'ly4'].map(t),
      cp: g('lcp').getAttribute('points'), ce: g('lce').getAttribute('points'),
      op: [+g('lop').getAttribute('cx'), +g('lop').getAttribute('cy')], oe: [+g('loe').getAttribute('cx'), +g('loe').getAttribute('cy')],
      pkd: [+g('lpkd').getAttribute('cx'), +g('lpkd').getAttribute('cy')], pkl: ['x1', 'x2', 'y1', 'y2'].map(function (a) { return +g('lpk').getAttribute(a); }),
      label: g('flabplot').getAttribute('aria-label') };
  });
}
/** Check one lab setting against the hand solution: readouts, live lines, warning, curves, markers, axis, sliders. */
async function labCheck(page, V, R, RL, tag, audits) {
  await labSet(page, V, R, RL);
  const L = await labRead(page), h = labHand(V, R, RL), where = tag + ' lab ' + V + ' V ' + R + ' Ω ' + RL + ' Ω';
  const vtx = function (x, one, many) { return f3(x) + (x === 1 ? one : many); };
  ok(L.figV.join('|') === [V + ' V', f3(R) + ' Ω', f3(RL) + ' Ω'].join('|') && L.out.join('|') === L.figV.join('|'), where + ': figure and slider values ' + L.figV + ' / ' + L.out);
  ok(L.vt.join('|') === [vtx(V, ' volt', ' volts'), vtx(R, ' ohm', ' ohms'), vtx(RL, ' ohm', ' ohms')].join('|'), where + ': slider value texts ' + L.vt);
  ok(L.val.join('|') === [V, R, RL].join('|'), where + ': slider values ' + L.val);
  const X = function (r) { return PX0 + r / RL_MAX * PW; };
  if (!h) {
    L.short = L.read.join('|') === 'iL: no finite value|||||' && L.cp === '' && L.ce === '' && L.ticks.join('') === '' && L.op[0] < 0 && L.oe[0] < 0 && L.pkd[0] < 0 && L.pkl[0] < 0
      && L.eq.length === 1 && L.warn === 'RTh = 0 and RL = 0: an ideal source shorted. The current would be infinite; no real source can do this. Raise RTh or RL.' && L.clip;
    ok(L.short, where + ': an ideal source shorted: no values, nothing plotted, the warning ' + JSON.stringify(L));
  } else {
    ok(L.read.join('|') === h.read.join('|'), where + ': readouts ' + JSON.stringify(L.read) + ' vs ' + JSON.stringify(h.read));
    ok(L.eq.join('|') === h.eq.join('|') && L.blocks.every(function (d) { return d === 'block'; }), where + ': live lines ' + JSON.stringify(L.eq) + ' vs ' + JSON.stringify(h.eq));
    ok(L.warn === h.warn && L.clip === !!h.warn, where + ': warning ' + L.warn);
    /* the curves, sampled as the page samples them, and the markers on them */
    const pts = [];
    let top = 0;
    for (let k = 0; k <= N_PTS; k++) { const r = R > 0 ? RL_MAX * k / N_PTS : Math.max(RL_MIN_IDEAL, RL_MAX * k / N_PTS), p = V * V * r / ((R + r) * (R + r)); pts.push([r, p]); top = Math.max(top, p); }
    top = niceTop(top);
    const Y = function (p) { return PY0 - p / top * PH; };
    const cp = pts.map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' '), ce = pts.map(function (q) { return X(q[0]).toFixed(1) + ',' + (PY0 - q[0] / (R + q[0]) * PH).toFixed(1); }).join(' ');
    ok(L.cp === cp && L.ce === ce, where + ': the power and efficiency curves, ' + (N_PTS + 1) + ' points each');
    ok(L.ticks.join('|') === [1, 2, 3, 4].map(function (k) { return f3(top * k / 4); }).join('|') && top >= Math.max.apply(null, pts.map(function (q) { return q[1]; })) - 1e-9, where + ': power axis ' + L.ticks);
    ok(Math.abs(L.op[0] - X(RL)) < 0.06 && Math.abs(L.op[1] - Y(h.pL)) < 0.06 && Math.abs(L.oe[0] - X(RL)) < 0.06 && Math.abs(L.oe[1] - (PY0 - h.eta * PH)) < 0.06, where + ': operating point markers ' + L.op + ' ' + L.oe);
    L.pk = R > 0 ? (Math.abs(L.pkd[0] - X(R)) < 0.06 && Math.abs(L.pkd[1] - Y(h.pmax)) < 0.06 && Math.abs(L.pkl[0] - X(R)) < 1e-9 && L.pkl[2] === PY0 && Math.abs(L.pkl[3] - Y(h.pmax)) < 1e-9 ? 'on' : 'wrong') : (L.pkd[0] < 0 && L.pkl[0] < 0 ? 'off' : 'wrong');
    ok(L.pk !== 'wrong', where + ': peak marker and guide ' + L.pkd + ' ' + L.pkl);
    ok(L.label === 'Load power and efficiency against load resistance for the slider values. ' + L.eq.join('; '), where + ': plot label ' + L.label);
  }
  return L;
}
/** The printed number of a readout ("iL = 1.23 A", "η = 33.3 %"). */
function pv(s) { return +String(s).replace(/^source gives /, '').replace(/^.*= /, '').replace(/ (V|A|W|%)$/, '').replace(/ W at .*$/, '').replace('−', '-'); }
/** Half a unit in the last of 3 significant figures of x: the rounding of a printed readout. */
function half(x) { return x === 0 ? 5e-13 : 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(x))) - 2); }
/** One random lab setting checked against the hand solution and the circuit laws on the printed numbers within their
    rounding: v_L = i_L R_L, p_L = v_L i_L, source power = p_L + p_R (p_R = i_L² R_Th) and η = p_L/p_source. */
async function labSweep(page, V, R, RL, tag, audits) {
  const where = tag + ' ' + V + ' V ' + R + ' Ω ' + RL + ' Ω';
  const L = await labCheck(page, V, R, RL, tag, audits), h = labHand(V, R, RL);
  if (!h) return;
  ok(near(h.vL, h.i * RL) && near(h.pL, h.vL * h.i) && near(h.ps, h.pL + h.pR) && near(h.eta, h.pL / h.ps) && (R === 0 || h.pL <= h.pmax * (1 + 1e-12)), where + ': the identities hold by hand');
  const i = pv(L.read[0]), vL = pv(L.read[1]), p = pv(L.read[2]), eta = pv(L.read[4]) / 100, ps = pv(L.read[5]);
  const ei = half(i), ev = half(vL), ep = half(p), es = half(ps), ee = half(eta * 100) / 100;
  ok(Math.abs(vL - i * RL) <= ev + ei * RL + 1e-9, where + ': printed v_L = i_L R_L within rounding ' + [vL, i, RL]);
  ok(Math.abs(p - vL * i) <= ep + ev * i + ei * vL + ev * ei + 1e-9, where + ': printed p_L = v_L i_L within rounding ' + [p, vL, i]);
  ok(Math.abs(ps - V * i) <= es + V * ei + 1e-9 && Math.abs(ps - p - i * i * R) <= es + ep + (2 * i * ei + ei * ei) * R + 1e-9, where + ': printed source power = V_Th i_L = p_L + p_R within rounding ' + [ps, p, i]);
  if (ps > 0) ok(Math.abs(eta - p / ps) <= ee + (ep * ps + es * p) / (ps * (ps - es)) + 1e-9, where + ': printed η = p_L/p_source within rounding ' + [eta, p, ps]);
}


/** In-page instrument (test only, added before the page's scripts): log each Audio made, played, ended, paused. */
function instrument() {
  const L = window.TEST_LOG = { audio: [], playing: 0, maxPlaying: 0 };
  const A = window.Audio;
  window.Audio = function (src) {
    const a = new A(src), rec = { src: (function (u) { let h = 2166136261; for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u.charCodeAt(i), 16777619) >>> 0; return u.length + ':' + h; })(src), t0: null, t1: null, paused: false };
    L.audio.push(rec);
    const play = a.play.bind(a), pause = a.pause.bind(a);
    a.play = function () { rec.t0 = performance.now(); L.playing++; L.maxPlaying = Math.max(L.maxPlaying, L.playing); return play(); };
    a.pause = function () { if (rec.t0 !== null && rec.t1 === null) { rec.paused = true; rec.t1 = performance.now(); L.playing--; } return pause(); };
    a.addEventListener('ended', function () { if (rec.t1 === null) { rec.t1 = performance.now(); rec.ended = true; L.playing--; } });
    return a;
  };
}
/** A fresh page at width w × h, logging errors and requests. */
async function open(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith(OWN) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) requests.push(r.url()); });
  if (opts.instrument) await page.addInitScript(instrument);
  if (opts.clock) await page.clock.install();
  if (opts.store !== undefined) await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); } }, [KEY, opts.store]);
  await page.goto(URL_);
  return { ctx, page };
}
/** Player p's caption, counter and Play button text. */
async function state(page, p) {
  return page.evaluate(q => { const b = document.querySelector('[data-p="' + q + '"]'); return { cap: b.querySelector('.txt').textContent, pos: b.querySelector('.pos').textContent, pl: b.querySelector('.pl').textContent }; }, p);
}
/** Click a control of player p by class (rs, b, pl, n). */
async function press(page, p, cls) { await page.click('[data-p="' + p + '"] .ctl .' + cls); }
/** Text of the side rows of section sec that show now (not .off), markup dropped. */
async function rowsShown(page, sec) { return page.evaluate(s => Array.prototype.filter.call(document.querySelectorAll('#' + s + ' .row.st'), e => !e.classList.contains('off')).map(e => e.textContent.replace(/\u200b/g, '')), sec); }

(async () => {
  /* ── the shipped file ── */
  const html = fs.readFileSync(FILE, 'utf8');
  const code = html.slice(html.indexOf('<script>')).replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, 'data:');
  ok(html.includes('<title>' + TITLE + ' ' + VERSION + '</title>') && html.includes('<meta name="version" content="' + VERSION + '">'), 'title and meta version');
  ok(/\n {2}Version: v2\.0\.7\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(html.includes('<span class="badge" id="badge">' + VERSION + '</span>') && html.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  ok(!/unsafe-/.test(html.match(/Content-Security-Policy" content="([^"]*)"/)[1]), 'CSP without unsafe sources');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(code), 'forbidden script calls');
  ok(!/ style="/.test(html.replace(/<script>[\s\S]*<\/script>/, '')), 'no style attributes in the markup');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, N_CLIPS + ' clips embedded');
  ok(html.includes('href="' + PREV_HREF + '"') && html.includes('href="' + NEXT_HREF + '"') && html.includes('href="../../index.html"'), 'footer links');
  for (const f of [PREV_HREF, NEXT_HREF, '../../index.html']) ok(fs.existsSync(path.join(path.dirname(FILE), f)), 'footer link resolves: ' + f);

  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

  /* ── voice off, every stage, fake clock ── */
  {
    const { ctx, page } = await open(browser, 1366, 768, { clock: true });
    for (let p = 0; p < PLAYERS.length; p++) {
      const id = PLAYERS[p][0];
      await page.uncheck('[data-p="' + id + '"] .spk');
      await press(page, id, 'rs');
      const seen = [];
      for (let k = 0; k < COUNTS[p]; k++) {
        const s = await state(page, id);
        seen.push(s.cap);
        ok(s.pos === 'Stage ' + (k + 1) + ' of ' + COUNTS[p], id + ' counter at stage ' + (k + 1));
        await page.clock.runFor(STAGE_MS - 100);
        ok((await state(page, id)).cap === s.cap, id + ' stage ' + (k + 1) + ' still up before 7.5 s');
        await page.clock.runFor(100);
      }
      ok(JSON.stringify(seen) === JSON.stringify(CAPS[p]), id + ': every caption in order, voice off');
      const s = await state(page, id);
      ok(s.pl === '▶ Play' && s.pos === 'Stage ' + COUNTS[p] + ' of ' + COUNTS[p], id + ' stops at its last stage');
    }
    /* controls on slide 5 */
    const id = 's5';
    for (let k = 0; k < 8; k++) await press(page, id, 'n');
    ok((await state(page, id)).pos === 'Stage 6 of 6', 'Next at the last stage stays');
    await press(page, id, 'rs'); await page.clock.runFor(100);
    let s = await state(page, id); ok(s.pos === 'Stage 1 of 6' && s.pl === '❚❚ Pause', 'Restart plays from stage 1');
    await press(page, id, 'pl'); s = await state(page, id); ok(s.pl === '▶ Play', 'Pause');
    await press(page, id, 'n'); await press(page, id, 'n'); ok((await state(page, id)).pos === 'Stage 3 of 6', 'Next, Next');
    await press(page, id, 'b'); ok((await state(page, id)).pos === 'Stage 2 of 6', 'Back');
    await page.focus('[data-p="s5"] .ctl .n'); await page.keyboard.press('ArrowRight'); ok((await state(page, id)).pos === 'Stage 3 of 6', 'arrow right');
    await page.keyboard.press('ArrowLeft'); ok((await state(page, id)).pos === 'Stage 2 of 6', 'arrow left');
    await page.click('#s5-chips button[data-k="4"]');
    s = await state(page, id); ok(s.pos === 'Stage 5 of 6' && s.pl === '❚❚ Pause', 'chip 5 plays stage 5');
    ok(await page.evaluate(() => document.querySelector('#s5-chips button[data-k="4"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#type-2 .row.now').length === 1), 'chip pressed and one row ringed');
    await press(page, id, 'pl');
    /* node-voltage side rows at their stages */
    const rowAt = async (pid, sec, k) => { await page.click('#' + pid + '-chips button[data-k="' + k + '"]'); await press(page, pid, 'pl'); return (await rowsShown(page, sec)).join(' | '); };
    let r = await rowAt('s3', 'type-1', 1);
    ok(r.includes('Step 1: Voc, node voltage') && r.includes('VB(1/6 + 1/12) − VA(1/6) = 1') && r.includes('VB = 24 V') && r.includes('i1 = 1 A, i2 = 2 A'), 'slide 3 step 1 row: ' + r.slice(0, 300));
    r = await rowAt('s3', 'type-1', 2);
    ok(r.includes('VB(1/6 + 1/12 + 1/4) − VA(1/6) = 1') && r.includes('VB = 12 V') && r.includes('Isc = 12/4 = 3 A, from a to b through the short'), 'slide 3 step 2 row');
    r = await rowAt('s4', 'efficiency', 4);
    ok(r.includes('node B: VB(1/6 + 1/12 + 1/12) − VA(1/6) = 1') && r.includes('VB = 18 V'), 'slide 4 original circuit row');
    r = await rowAt('s5', 'type-2', 1);
    ok(r.includes('i1 = (VA − VB)/12') && r.includes('0.5VB − 0.25VA = 0') && r.includes('VTh = VB = 12 V; i1 = 1 A'), 'slide 5 step 1 row');
    r = await rowAt('s5', 'type-2', 4);
    ok(r.includes('VB(1/12 + 1/4) = 1 + 2i1, so VB = 2 V') && r.includes('vT = VB + 1 × 2 = 4 V, and RTh = 4 Ω') && r.includes('against its arrow'), 'slide 5 test-source row');
    await ctx.close();
  }

  /* ── page controls, one voice, Voice off mid-stage, exit, lab, worksheet ── */
  {
    const { ctx, page } = await open(browser, 1366, 768, { instrument: true });
    await press(page, 's1', 'pl'); await page.waitForTimeout(600);
    await press(page, 's3', 'pl'); await page.waitForTimeout(600);
    let a = await state(page, 's1'), b = await state(page, 's3');
    ok(a.pl === '▶ Play' && b.pl === '❚❚ Pause', 'one player at a time');
    let L = await page.evaluate(() => window.TEST_LOG);
    ok(L.maxPlaying === 1 && L.audio.filter(r => r.t0 !== null && r.t1 === null).length === 1, 'one voice at a time');
    await page.uncheck('[data-p="s3"] .spk'); await page.waitForTimeout(200);
    L = await page.evaluate(() => window.TEST_LOG);
    ok(L.audio.filter(r => r.t0 !== null && r.t1 === null).length === 0 && (await state(page, 's3')).pl === '❚❚ Pause', 'Voice off stops the clip, the stage runs on');
    await page.waitForTimeout(STAGE_MS + 300);
    ok((await state(page, 's3')).pos === 'Stage 2 of 5', 'with the voice off the stage moves on on its timer');
    await press(page, 's3', 'pl');
    /* header and predict */
    await page.click('#preBtn'); ok(await page.isVisible('#preAns') && (await page.textContent('#preAns')).startsWith('6 Ω, with 6 W.'), 'predict answer');
    await page.click('#modelbtn'); ok(await page.isVisible('#model') && (await page.getAttribute('#modelbtn', 'aria-expanded')) === 'true', 'Model panel opens');
    ok((await page.textContent('#model')).includes('node voltages'), 'Model panel names the node voltages');
    await page.click('#modelbtn'); ok(!(await page.isVisible('#model')), 'Model panel closes');
    await page.click('#theme'); ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'Dark view');
    /* exit ticket */
    const ex = await page.evaluate(function () {
      const ins = document.querySelectorAll('.exit [data-ans]');
      const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
        return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
      return [set(['9', '10', '5', '17.1']), set(['9.1', '−10', '5.08', '17.14']), set(['abc', '', 'x', '1e']), set(['8', '20', '6', '50'])];
    });
    ok(ex[0][2].join(',') === '9,10,5,17.1' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(m => m === ' ✓'), 'exit answers 9, 10, 5, 17.1 all right ' + JSON.stringify(ex[0]));
    ok(ex[1][0] === '3 of 4 right.' && ex[1][1][1] === ' ✗ try again (slide 1)', 'exit 2 % tolerance, sign and slide reference ' + JSON.stringify(ex[1]));
    ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(m => m === ' ✗ enter a number'), 'exit refusals ' + JSON.stringify(ex[2]));
    ok(ex[3][1].join('|') === ' ✗ try again (slide 1)| ✗ try again (slide 1)| ✗ try again (slide 3)| ✗ try again (slide 4)', 'exit slide references ' + JSON.stringify(ex[3]));
    ok((await page.textContent('.exit')).includes('A 20 V source is at node A.'), 'exit 3 in node words');
    /* lab: defaults, the ends, short, ideal source, both, and a random sweep */
    await page.locator('#lab').scrollIntoViewIfNeeded();
    await labCheck(page, 12, 6, 3, 'default', false);
    for (const [V, R, RL] of [[1, 0, 0.5], [24, 20, 60], [1, 20, 0], [24, 0, 60], [12, 6, 0], [12, 0, 6], [12, 0, 0], [12, 6, 6], [12, 10, 1], [12, 2, 60]]) await labCheck(page, V, R, RL, 'ends', false);
    let seed = 22;
    const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let n = 0; n < SWEEP_N; n++) await labSweep(page, 1 + Math.floor(rnd() * 24), Math.floor(rnd() * 41) / 2, Math.floor(rnd() * 121) / 2, 'sweep', false);
    await labSet(page, 12, 6, 3);
    /* worksheet */
    await page.fill('#wsn', 'Ada <b>x</b>'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-30');
    await page.fill('[data-k="e1"]', 'pmax = 12 W, 9 W at 9 Ω and 1 Ω');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
    const txt = fs.readFileSync(await dl.path(), 'utf8');
    ok(dl.suggestedFilename() === 'C22_worksheet.txt' && txt.startsWith('ECE 2003 · ' + TITLE + ' ' + VERSION + ' · Experiments\n') && txt.includes('Name: Ada <b>x</b>') && txt.includes('Experiment 1: Three times the match\npmax = 12 W, 9 W at 9 Ω and 1 Ω') && txt.includes('Experiment 4: Beat 50 %\n'), 'Export writes the worksheet: ' + JSON.stringify(txt.slice(0, 300)));
    ok((await page.textContent('#wsnote')) === 'Exported to C22_worksheet.txt.', 'export status');
    const keys = await page.evaluate(() => Object.keys(localStorage));
    ok(keys.length && keys.every(k => KEYS.includes(k)), 'only this page\'s storage keys: ' + keys);
    await page.reload();
    ok((await page.inputValue('#wsn')) === 'Ada <b>x</b>' && (await page.inputValue('[data-k="e1"]')) === 'pmax = 12 W, 9 W at 9 Ω and 1 Ω' && (await page.inputValue('#wsd')) === '2026-12-30', 'answers restored, markup stays text');
    ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'dark choice kept');
    await ctx.close();
    const v1rec = JSON.stringify({ name: 'Old', section: '2', date: '2026-12-01', e1: 'a', e2: 'b', e3: 'c', e4: 'd' });
    {
      const o = await open(browser, 1366, 768, { store: v1rec });
      ok((await o.page.inputValue('#wsn')) === 'Old' && (await o.page.inputValue('[data-k="e4"]')) === 'd' && (await o.page.inputValue('#wss')) === '2', 'a record saved by C22 v1.x loads in full (same key, same boxes)');
      await o.ctx.close();
    }
    for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
      const o = await open(browser, 1366, 768, { store: bad });
      const r = [await o.page.textContent('#wsnote'), await o.page.inputValue('#wsn')];
      ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
      await o.ctx.close();
    }
  }

  /* ── Back to the lecture ── */
  for (const [w, h] of [[1130, 880], [1366, 640], [390, 844]]) {
    const { ctx, page } = await open(browser, w, h, { reduced: true });
    const targets = [['#lab .bk', 's3', 'type-1'], ['#experiments .bk', 's5', 'type-2'], ['#backnav', 's2', 'curve']];
    for (const [sel, id, sec] of targets) {
      await page.locator('[data-p="' + id + '"] .ctl .n').scrollIntoViewIfNeeded();
      await press(page, id, 'n'); await press(page, id, 'n');
      if (sel !== '#backnav') await page.locator(sel).scrollIntoViewIfNeeded();
      else await page.locator('#experiments').scrollIntoViewIfNeeded();
      const vis = await page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight + 0.5; }, sel);
      ok(vis, w + '×' + h + ' ' + sel + ' fully on screen');
      if (sel === '#backnav') ok((await page.getAttribute('#backnav', 'href')) === '#' + sec, w + '×' + h + ' the Lecture tab names the slide last played');
      await page.click(sel);
      for (let k = 0, y = -1; k < 40; k++) { await page.waitForTimeout(150); const y2 = await page.evaluate(() => scrollY); if (y2 === y) break; y = y2; }   /* the page scrolls smoothly: wait until it stops */
      const top = await page.evaluate(s => document.getElementById(s).getBoundingClientRect().top, sec);
      ok(top > -2 && top < 140, w + '×' + h + ' ' + sel + ' lands on #' + sec + ' (top ' + Math.round(top) + ')');
      ok((await state(page, id)).pos === 'Stage 3 of ' + COUNTS[PLAYERS.findIndex(q => q[0] === id)], w + '×' + h + ' ' + sel + ': the slide still on stage 3');
    }
    await ctx.close();
  }

  /* ── layout ── */
  for (const [w, h] of [[1366, 768], [1093, 614], [390, 844]]) for (const dark of [false, true]) {
    const { ctx, page } = await open(browser, w, h, { reduced: true });
    if (dark) await page.click('#theme');
    const sx = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(sx <= 0, w + '×' + h + (dark ? ' dark' : ' light') + ': no sideways scroll (' + sx + ')');
    await ctx.close();
  }

  /* ── voice on, real clips, real time ── */
  if (!process.env.NO_REAL_CLIPS) {
    const { ctx, page } = await open(browser, 1366, 768, { instrument: true });
    for (let p = 0; p < PLAYERS.length; p++) {
      const id = PLAYERS[p][0];
      const n0 = await page.evaluate(() => window.TEST_LOG.audio.length);
      const caps = [];
      await press(page, id, 'rs');
      const t0 = Date.now();
      let last = '';
      for (;;) {
        const s = await state(page, id);
        if (s.pos !== last) { caps.push({ pos: s.pos, t: await page.evaluate(() => performance.now()) }); last = s.pos; }
        if (s.pl === '▶ Play') break;
        if (Date.now() - t0 > 600000) { fails.push(id + ': real-time run timed out'); break; }
        await page.waitForTimeout(100);
      }
      const L = await page.evaluate(() => window.TEST_LOG);
      const recs = L.audio.slice(n0);
      const names = recs.map(r => SIG[r.src]);
      ok(JSON.stringify(recs.map(r => r.src)) === JSON.stringify(CLIPN[p].flat().map(n => SIG_OF[n])), id + ': clips in order ' + names.join(','));
      ok(recs.every(r => r.ended && !r.paused), id + ': every clip played to its end');
      for (let i = 1; i < recs.length; i++) ok(recs[i].t0 >= recs[i - 1].t1, id + ': clip ' + names[i] + ' starts after the one before ended');
      let j = 0;
      for (let k = 1; k < caps.length; k++) {
        j += CLIPN[p][k - 1].length;
        const endPrev = recs[j - 1] ? recs[j - 1].t1 : 0;
        ok(caps[k].t >= endPrev - 5 && caps[k].t - caps[k - 1].t >= STAGE_MS - 150, id + ' stage ' + (k + 1) + ' only after the last clip and 7.5 s');
      }
      ok(caps.length === COUNTS[p], id + ': ' + caps.length + ' stages seen');
      ok(L.maxPlaying === 1, id + ': one audio element at a time');
    }
    await ctx.close();
  }
  await browser.close();
  ok(errors.length === 0, 'console or page errors: ' + errors.slice(0, 3).join(' | '));
  ok(requests.length === 0, 'requests outside the page: ' + requests.slice(0, 3).join(' | '));
  console.log((fails.length ? 'FAILED' : 'PASSED') + ': ' + checks + ' checks, ' + fails.length + ' failing');
  fails.forEach(f => console.log('  FAIL ' + f));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
