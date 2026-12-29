// Layout check of every value label in the nine schematics at its widest possible text (developer check).
// argv: test build, out.json, viewport width, height, deviceScaleFactor, theme ('light'|'dark')
// Each live label (id lv-<circuit>-<key>) is set to the widest string its formatter can produce over the whole
// range of its quantity (sources: every voltage −15 … 15 V the sources can reach, as the page formats it, with
// 3 significant figures and SI prefixes; parts: every slider value; rails: every V_CC), all at once. Then for every
// text in the figure: its glyph box (advance width from getBBox, ascent/descent of the glyphs measured on a
// canvas in the same font) must lie inside the svg viewBox with MARGIN, and must not overlap another text's glyph
// box, an element body (data-body) or a wire segment (path/polyline .wire, the op-amp triangle) by any amount.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [file, out, W, H, DSF, theme] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +DSF })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + file); await p.waitForTimeout(300);
  if (theme === 'dark') { await p.click('#theme'); await p.waitForTimeout(100); }
  const res = await p.evaluate(() => {
    const T = window.OPAMP_TEST, F = T.fmt, L = T.lists, MARGIN = 3, GAP = 0.5, SEP_CLEAR = 3;
    // every voltage a source label can show: dense sweep of −15 … 15 V plus each 3-figure decade edge
    const volts = new Set();
    for (let k = -15000; k <= 15000; k++) volts.add(k / 1000);
    for (let e = -6; e <= 1; e++) for (const m of [1, 1.11, 4.44, 8.88, 9.99, 9.995]) { volts.add(m * 10 ** e); volts.add(-m * 10 ** e); }
    const strV = [...new Set([...volts].filter(v => Math.abs(v) <= 15).map(v => F.fV(v)))];
    const vccs = []; for (let v = F.VCC_MIN; v <= F.VCC_MAX + 1e-9; v += F.VCC_STEP) vccs.push(v);
    const cands = { R: [...new Set(L.R_LIST.map(v => F.fR(v)))], C: [...new Set(L.C_LIST.map(v => F.fC(v)))], V: strV, P: vccs.map(v => '+' + F.fRail(v)), N: vccs.map(v => '−' + F.fRail(v)) };
    const cv = document.createElement('canvas').getContext('2d');
    const report = [];
    for (const cid of ['inv', 'ninv', 'buf', 'sum', 'diff', 'int', 'dif', 'cmp', 'sch']) {
      document.querySelector('#circs button[data-c="' + cid + '"]').click();
      const svg = document.getElementById('sch-' + cid), vb = svg.viewBox.baseVal;
      T.run(0.01);                                  // render once, then override the live labels
      const lv = [...svg.querySelectorAll('[id^="lv-' + cid + '-"]')];
      const chosen = {};
      for (const e of lv) {
        const key = e.id.slice(4 + cid.length), kind = key === 'vccp' ? 'P' : key === 'vccn' ? 'N' : key === 'C' ? 'C' : /^v/.test(key) ? 'V' : 'R';
        const host = e.closest('text'); let best = null, bw = -1;
        for (const s of cands[kind]) { e.textContent = s; const w = host.getBBox().width; if (w > bw) { bw = w; best = s; } }
        e.textContent = best; chosen[e.id] = best;
      }
      // glyph box of a text element in viewBox coordinates
      const box = t => {
        const bb = t.getBBox(), m = t.getCTM(), cs = getComputedStyle(t);
        let asc = 0, desc = 0; const base = +t.getAttribute('y');
        const runs = []; let dy = 0;
        for (const n of t.childNodes) {
          if (n.nodeType === 3) runs.push([n.textContent, dy, cs.fontSize, cs]);
          else { const d = +(n.getAttribute('dy') || 0); dy += d; const ns = getComputedStyle(n); runs.push([n.textContent, dy, ns.fontSize, ns]); for (const c of n.querySelectorAll ? n.querySelectorAll('tspan') : []) { } }
        }
        let top = Infinity, bot = -Infinity;
        for (const [s, d, fsz, st] of runs) {
          const str = s.replace(/\u200b/g, ''); if (!str.trim()) continue;
          cv.font = st.fontWeight + ' ' + fsz + ' ' + st.fontFamily; const mt = cv.measureText(str);
          top = Math.min(top, base + d - mt.actualBoundingBoxAscent); bot = Math.max(bot, base + d + mt.actualBoundingBoxDescent);
        }
        if (!isFinite(top)) return null;
        const pts = [[bb.x, top], [bb.x + bb.width, top], [bb.x, bot], [bb.x + bb.width, bot]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
        return { x0: Math.min(...pts.map(q => q[0])), x1: Math.max(...pts.map(q => q[0])), y0: Math.min(...pts.map(q => q[1])), y1: Math.max(...pts.map(q => q[1])) };
      };
      const tf = (el, x, y) => { const m = el.getCTM(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
      const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.replace(/\u200b/g, '').trim()).map(t => ({ t, b: box(t), id: (t.querySelector('[id^=lv-]') || t).id || '', s: t.textContent.replace(/\u200b/g, ''), el: t.closest('g.el') })).filter(x => x.b);
      // wire segments and element bodies in viewBox coordinates
      const segs = [];
      for (const w of svg.querySelectorAll('.wire, polygon.oa')) {
        if (w.tagName === 'circle') continue;
        let pts = [];
        if (w.tagName === 'path') { let x = 0, y = 0; const d = w.getAttribute('d').match(/[MHV][^MHV]*/g); let sub = [];
          for (const c of d) { const v = c.slice(1).split(/[ ,]+/).filter(Boolean).map(Number);
            if (c[0] === 'M') { if (sub.length) pts.push(sub); x = v[0]; y = v[1]; sub = [[x, y]]; } else if (c[0] === 'H') { x = v[0]; sub.push([x, y]); } else { y = v[0]; sub.push([x, y]); } }
          pts.push(sub);
        } else { const q = w.getAttribute('points').trim().split(/\s+/).map(s => s.split(',').map(Number)); if (w.tagName === 'polygon') q.push(q[0]); pts = [q]; }
        for (const run of pts) for (let k = 1; k < run.length; k++) segs.push({ a: tf(w, ...run[k - 1]), b: tf(w, ...run[k]), w });
      }
      // element bodies: circles and boxes as their boxes; the op-amp triangle ('t') as its three corners (tested as a triangle)
      const bodies = [...svg.querySelectorAll('g.el')].map(g => { const d = g.dataset.body.split(','); const k = d[0], v = d.slice(1).map(Number);
        if (k === 't') { const tri = [0, 2, 4].map(i => tf(g, v[i], v[i + 1])); return { g, tri, desc: 'op-amp triangle' }; }
        if (k === 'c') { const ctr = tf(g, v[0], v[1]), r = v[2] * g.getCTM().a; return { g, circ: [ctr[0], ctr[1], r], desc: 'source circle' }; }
        const c = [[v[0], v[1]], [v[2], v[3]]];
        const a = tf(g, ...c[0]), z = tf(g, ...c[1]); return { g, desc: g.dataset.body, x0: Math.min(a[0], z[0]), x1: Math.max(a[0], z[0]), y0: Math.min(a[1], z[1]), y1: Math.max(a[1], z[1]) }; });
      // the dashed readout separator, as a box SEP_CLEAR units wide each side (VIS-OA46-001: a label needs clear space from it)
      for (const l of svg.querySelectorAll('line.sep')) { const a = tf(l, +l.getAttribute('x1'), +l.getAttribute('y1')), z = tf(l, +l.getAttribute('x2'), +l.getAttribute('y2'));
        bodies.push({ g: null, desc: 'readout separator', x0: Math.min(a[0], z[0]) - SEP_CLEAR, x1: Math.max(a[0], z[0]) + SEP_CLEAR, y0: Math.min(a[1], z[1]), y1: Math.max(a[1], z[1]) }); }
      const inTri = (t, x, y) => { const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); const a = s(t[0], t[1]), b = s(t[1], t[2]), c = s(t[2], t[0]); return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0); };
      const hitsBody = (R, B) => {
        if (B.circ) { const [cx, cy, r] = B.circ, nx = Math.max(R.x0, Math.min(cx, R.x1)), ny = Math.max(R.y0, Math.min(cy, R.y1)); return Math.hypot(nx - cx, ny - cy) < r + GAP; }
        if (!B.tri) return ov(R, B);
        for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) if (inTri(B.tri, R.x0 + (R.x1 - R.x0) * i / 10, R.y0 + (R.y1 - R.y0) * j / 10)) return true;
        return false; };
      const ov = (A, B) => Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0) > -GAP && Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0) > -GAP;
      const segHits = (R, s) => { // axis-parallel or general segment against rect (grown by GAP)
        const x0 = R.x0 - GAP, x1 = R.x1 + GAP, y0 = R.y0 - GAP, y1 = R.y1 + GAP;
        for (let k = 0; k <= 40; k++) { const t = k / 40, x = s.a[0] + (s.b[0] - s.a[0]) * t, y = s.a[1] + (s.b[1] - s.a[1]) * t; if (x > x0 && x < x1 && y > y0 && y < y1) return true; }
        return false; };
      const issues = [];
      for (const X of texts) {
        const isLv = X.id.startsWith('lv-');
        if (X.b.x0 < MARGIN || X.b.y0 < MARGIN || X.b.x1 > vb.width - MARGIN || X.b.y1 > vb.height - MARGIN) issues.push({ kind: 'outside viewBox', text: X.s, id: X.id, box: X.b, vb: [vb.width, vb.height], live: isLv });
        for (const Y of texts) if (Y !== X && Y.t.compareDocumentPosition(X.t) & Node.DOCUMENT_POSITION_PRECEDING && ov(X.b, Y.b) && !(X.el && X.el === Y.el)) issues.push({ kind: 'text overlap', text: X.s, other: Y.s, live: isLv || Y.id.startsWith('lv-') });
        for (const B of bodies) if ((B.g === null || B.g !== X.el) && hitsBody(X.b, B)) issues.push({ kind: 'over element body', body: B.desc, text: X.s, live: isLv });
        for (const S of segs) if ((!X.el || !X.el.contains(S.w)) && segHits(X.b, S)) { issues.push({ kind: 'over wire', seg: [S.a.map(Math.round), S.b.map(Math.round)], box: [X.b.x0, X.b.y0, X.b.x1, X.b.y1].map(Math.round), text: X.s, live: isLv }); break; }
      }
      const minMargin = Math.min(...texts.map(X => Math.min(X.b.x0, X.b.y0, vb.width - X.b.x1, vb.height - X.b.y1)));
      const vs = texts.find(X => X.id === 'lv-' + cid + '-vs');
      report.push({ cid, labels: lv.length, texts: texts.length, chosen, issues, minMargin, vsBox: vs ? vs.b : null });
    }
    // the readout column: random valid states of every circuit (extreme resistors, negative and tiny source levels,
    // both models), every readout line inside the viewBox with MARGIN and inside the column (right of the separator)
    const ro = { states: 0, worstRight: 0, worstCid: '', outside: [] };
    let seed = 20261229; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const pick = a => a[Math.floor(rnd() * a.length)];
    const Rs = L.R_LIST.filter(r => r >= 100 && r <= 1e8), Cs = L.C_LIST;
    for (const cid of ['inv', 'ninv', 'buf', 'sum', 'diff', 'int', 'dif', 'cmp', 'sch']) for (let k = 0; k < 40; k++) {
      const d = T.snapshot(); d.circ = cid; d.mode = rnd() < 0.5 ? 'ideal' : 'real'; const c = d.c[cid];
      for (const key in c.p) c.p[key] = key === 'C' ? pick(Cs) : pick(rnd() < 0.5 ? [Rs[0], Rs[Rs.length - 1], 1e3, 1e4] : Rs);
      c.vcc = pick([3, 10.5, 12.5, 18]); c.RL = pick([100, 1e3, 1e8]);
      for (const sk in c.s) { const sv = c.s[sk]; if (cid !== 'int') { sv.wave = 'dc'; sv.amp = pick([-10, -9.95, -0.05, 0.05, -1.55, 7.35]); sv.off = 0; } }
      if (T.load(d)) continue;
      T.run(0.2); ro.states++;
      const svg = document.getElementById('sch-' + cid), vb = svg.viewBox.baseVal;
      for (const t of svg.querySelectorAll('text.ro')) { if (!t.textContent) continue; const bb = t.getBBox();
        if (bb.x + bb.width > ro.worstRight) { ro.worstRight = bb.x + bb.width; ro.worstCid = cid + ': ' + t.textContent.replace(/\u200b/g, ''); }
        if (bb.x + bb.width > vb.width - MARGIN || bb.x < 490) ro.outside.push(cid + ': ' + t.textContent.replace(/\u200b/g, '')); }
    }
    return { report, ro };
  });
  fs.writeFileSync(out, JSON.stringify({ errs, res: res.report, ro: res.ro }, null, 1)); await b.close();
})();
