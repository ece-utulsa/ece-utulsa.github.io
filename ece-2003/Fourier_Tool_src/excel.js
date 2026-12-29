/* ═══ EXCEL ═══ reads the first sheet of an .xlsx file. An .xlsx file is a zip of XML; the browser's own
   DecompressionStream and DOMParser read it. No library, no network, no typed text run as code. */
const Excel = (() => {
  const MAX_BYTES = 40e6;       /* unpacked size allowed for one part of the file */
  const DAY = 86400;            /* s in a day: Excel stores clock times as parts of a day */
  const fail = why => { const e = new Error(why); e.why = why; return e; };

  /** Parts of the zip as {name: {method, size, start, packed}}, read from its directory at the end. */
  function parts(v) {
    let e = v.byteLength - 22; const stop = Math.max(0, e - 65535);
    while (e >= stop && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < stop) throw fail('This is not an .xlsx file. An older .xls file has to be saved as .xlsx or CSV first.');
    const out = {}, dec = new TextDecoder(); let p = v.getUint32(e + 16, true);
    for (let n = v.getUint16(e + 10, true); n > 0; n--) {
      if (v.getUint32(p, true) !== 0x02014b50) throw fail('This Excel file is damaged.');
      const name = v.getUint16(p + 28, true), extra = v.getUint16(p + 30, true), note = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true);
      out[dec.decode(new Uint8Array(v.buffer, p + 46, name))] = { method: v.getUint16(p + 10, true), packed: v.getUint32(p + 20, true), start: at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true) };
      p += 46 + name + extra + note;
    }
    return out;
  }
  /** One part as an XML document, or null when the file does not have it. Stops at MAX_BYTES. */
  async function xml(v, z, name) {
    const q = z[name]; if (!q) return null;
    if (q.method !== 0 && q.method !== 8) throw fail('This Excel file is packed in a way I can’t read. Save it as CSV.');
    let s = new Blob([new Uint8Array(v.buffer, q.start, q.packed)]).stream(); if (q.method === 8) s = s.pipeThrough(new DecompressionStream('deflate-raw'));
    const r = s.getReader(), got = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX_BYTES) { r.cancel(); throw fail('This sheet is too large. Save the two columns you need as CSV.'); } got.push(value); }
    const doc = new DOMParser().parseFromString(await new Blob(got).text(), 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw fail('This Excel file is damaged.');
    return doc;
  }
  const all = (d, tag) => d ? [...d.getElementsByTagNameNS('*', tag)] : [], textOf = e => all(e, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
  /** Column number from a cell name: A1 → 0, AB7 → 27. */
  const column = ref => { let c = 0; for (const x of ref.match(/^[A-Z]+/)[0]) c = c * 26 + x.charCodeAt(0) - 64; return c - 1; };
  /** For each cell style, whether it shows a date or a clock time. */
  function clocks(styles) {
    const own = {}; for (const f of all(styles, 'numFmt')) own[f.getAttribute('numFmtId')] = /[dhmsy]/i.test(f.getAttribute('formatCode').replace(/"[^"]*"|\\.|\[(?![hms]+\])[^\]]*\]|General/gi, ''));
    const xfs = all(styles, 'cellXfs')[0]; return all(xfs, 'xf').map(x => { const id = Number(x.getAttribute('numFmtId')); return own[id] ?? ((id >= 14 && id <= 22) || (id >= 45 && id <= 47)); });
  }
  /** {text, sheet, sheets, clock}: the first sheet as tab-separated text for Engine.table. Clock times become seconds. */
  async function read(buffer) {
    try {
      const v = new DataView(buffer), z = parts(v), book = await xml(v, z, 'xl/workbook.xml'), sheets = all(book, 'sheet');
      if (!sheets.length) throw fail('This Excel file has no sheet.');
      const id = [...sheets[0].attributes].find(a => a.localName === 'id' && a.prefix)?.value, rel = all(await xml(v, z, 'xl/_rels/workbook.xml.rels'), 'Relationship').find(r => r.getAttribute('Id') === id), to = rel ? rel.getAttribute('Target') : 'worksheets/sheet1.xml';
      const page = await xml(v, z, to.startsWith('/') ? to.slice(1) : 'xl/' + to); if (!page) throw fail('This Excel file is damaged.');
      const words = all(await xml(v, z, 'xl/sharedStrings.xml'), 'si').map(textOf), clock = clocks(await xml(v, z, 'xl/styles.xml')); let timed = false;
      const rows = all(page, 'row').map(r => {
        const line = [];
        all(r, 'c').forEach((c, i) => {
          const kind = c.getAttribute('t') || 'n', raw = all(c, 'v')[0]?.textContent ?? ''; let y = raw;
          if (kind === 's') y = words[Number(raw)] ?? ''; else if (kind === 'inlineStr') y = textOf(c); else if (kind === 'e') y = '';
          else if (kind === 'n' && raw !== '' && clock[Number(c.getAttribute('s'))]) { y = String(Number((Number(raw) * DAY).toFixed(6))); timed = true; }
          line[c.getAttribute('r') ? column(c.getAttribute('r')) : i] = y;
        });
        return Array.from(line, y => /[\t"\n\r]/.test(y ?? '') ? '"' + y.replace(/\s+/g, ' ').replace(/"/g, '""') + '"' : y ?? '').join('\t');
      }).filter(r => r.trim() !== ''), tabs = r => r.split('\t').length, wide = Math.max(1, ...rows.map(tabs));
      return { text: rows.map(r => r + '\t'.repeat(wide - tabs(r))).join('\n'), sheet: sheets[0].getAttribute('name'), sheets: sheets.length, clock: timed };
    } catch (e) { throw e.why ? e : fail('This Excel file could not be read. Save the sheet as CSV.'); }
  }
  return { read };
})();
