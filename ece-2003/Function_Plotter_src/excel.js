/* ═══ EXCEL ═══ reads and writes .xlsx files. An .xlsx file is a zip of XML: the browser's own
   DecompressionStream, CompressionStream and DOMParser do the work. No library, no network.
   Reading grew from the Fourier Tool's excel.js. TOC: ZIP IN · READ · ZIP OUT · WRITE */
const Excel = (() => {
  const MAX_BYTES = 120e6;      /* unpacked size allowed for one part of the file */
  const fail = why => { const e = new Error(why); e.why = why; return e; };

  /* ═══ ZIP IN ═══ */
  /** Parts of the zip as {name: {method, packed, start}}, read from its directory at the end. */
  function parts(v) {
    let e = v.byteLength - 22; const stop = Math.max(0, e - 65535);
    while (e >= stop && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < stop) throw fail('This isn’t an .xlsx file. In Excel, save it as .xlsx or CSV.');
    const out = Object.create(null), dec = new TextDecoder(); let p = v.getUint32(e + 16, true);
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
    if (q.method !== 0 && q.method !== 8) throw fail('This Excel file is packed in a way I can’t read. Save the sheet as CSV.');
    let s = new Blob([new Uint8Array(v.buffer, q.start, q.packed)]).stream(); if (q.method === 8) s = s.pipeThrough(new DecompressionStream('deflate-raw'));
    const r = s.getReader(), got = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX_BYTES) { r.cancel(); throw fail('This Excel file is too large. Save the columns you need as CSV.'); } got.push(value); }
    const doc = new DOMParser().parseFromString(await new Blob(got).text(), 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw fail('This Excel file is damaged.');
    return doc;
  }

  /* ═══ READ ═══ */
  const all = (d, tag) => d ? [...d.getElementsByTagNameNS('*', tag)] : [], textOf = e => all(e, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
  /** Column number from a cell name: A1 → 0, AB7 → 27. */
  const column = ref => { let c = 0; for (let i = 0, x; (x = ref.charCodeAt(i)) > 64 && x < 91; i++) c = c * 26 + x - 64; return c - 1; };
  /** For each cell style, whether it shows a date or a clock time. */
  function clocks(styles) {
    const own = {}; for (const f of all(styles, 'numFmt')) own[f.getAttribute('numFmtId')] = /[dhmsy]/i.test(f.getAttribute('formatCode').replace(/"[^"]*"|\\.|\[(?![hms]+\])[^\]]*\]|General/gi, ''));
    const xfs = all(styles, 'cellXfs')[0]; return all(xfs, 'xf').map(x => { const id = Number(x.getAttribute('numFmtId')); return own[id] ?? ((id >= 14 && id <= 22) || (id >= 45 && id <= 47)); });
  }
  /** Rows of one sheet: numbers as numbers, dates and clock times as the word "date", empty cells as ''. */
  function rowsOf(page, words, clock) {
    let left = Infinity, wide = 0;
    const rows = all(page, 'row').map(r => {
      const line = []; let i = -1;
      for (let c = r.firstElementChild; c; c = c.nextElementSibling) {
        if (c.localName !== 'c') continue;
        const ref = c.getAttribute('r'), kind = c.getAttribute('t') || 'n'; i = ref ? column(ref) : i + 1;
        let q = c.lastElementChild; while (q && q.localName !== 'v') q = q.previousElementSibling; const raw = q ? q.textContent : ''; let y = raw;
        if (kind === 's') y = words[Number(raw)] ?? ''; else if (kind === 'inlineStr') y = textOf(c); else if (kind === 'e') y = ''; else if (kind === 'd') y = 'date'; else if (kind === 'b') y = raw === '1' ? 'TRUE' : 'FALSE';
        else if (kind === 'n' && raw !== '') y = clock[Number(c.getAttribute('s'))] ? 'date' : Number(raw);
        if (y !== '') { line[i] = y; if (i < left) left = i; if (i >= wide) wide = i + 1; }
      }
      return line;
    });
    return rows.filter(r => r.length).map(r => { const q = []; for (let i = left; i < wide; i++) q.push(r[i] ?? ''); return q; });
  }
  /** Every sheet of the file as [{name, rows}]. */
  async function read(buffer) {
    try {
      const v = new DataView(buffer), z = parts(v), book = await xml(v, z, 'xl/workbook.xml'), rels = all(await xml(v, z, 'xl/_rels/workbook.xml.rels'), 'Relationship');
      const words = all(await xml(v, z, 'xl/sharedStrings.xml'), 'si').map(textOf), clock = clocks(await xml(v, z, 'xl/styles.xml')), out = [];
      for (const s of all(book, 'sheet')) {
        const id = [...s.attributes].find(a => a.localName === 'id' && a.prefix)?.value, to = rels.find(r => r.getAttribute('Id') === id)?.getAttribute('Target'); if (!to) continue;
        const page = await xml(v, z, to.startsWith('/') ? to.slice(1) : 'xl/' + to); if (page) out.push({ name: s.getAttribute('name'), rows: rowsOf(page, words, clock) });
      }
      if (!out.length) throw fail('This Excel file has no sheet I can read.'); return out;
    } catch (e) { throw e.why ? e : fail('This Excel file couldn’t be read. Save the sheet as CSV.'); }
  }

  /* ═══ ZIP OUT ═══ */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const bytes = (...f) => { const v = new DataView(new ArrayBuffer(f.reduce((n, q) => n + q[0], 0))); let p = 0; for (const [n, x] of f) { n === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true); p += n; } return new Uint8Array(v.buffer); };
  /** A zip of [[name, text]…] as a list of byte blocks. */
  async function zip(files) {
    const out = [], index = [], enc = new TextEncoder(), DAY0 = 0x21; let at = 0, size = 0;   /* 1 Jan 1980, the first date a zip can hold */
    for (const [name, text] of files) {
      const raw = enc.encode(text), n = enc.encode(name), q = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
      const same = [[2, 20], [2, 0x800], [2, 8], [2, 0], [2, DAY0], [4, crc(raw)], [4, q.length], [4, raw.length], [2, n.length], [2, 0]];
      out.push(bytes([4, 0x04034b50], ...same), n, q); index.push(bytes([4, 0x02014b50], [2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), n); at += 30 + n.length + q.length; size += 46 + n.length;
    }
    return [...out, ...index, bytes([4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0])];
  }

  /* ═══ WRITE ═══ */
  const esc = t => String(t).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', TYPE = 'application/vnd.openxmlformats-';
  const cell = c => c === '' || c == null ? '<c/>' : typeof c === 'number' && isFinite(c) ? `<c><v>${c}</v></c>` : `<c t="inlineStr"><is><t xml:space="preserve">${esc(c)}</t></is></c>`;
  /** An .xlsx file from [{name, rows}]. Text is always stored as text, never as a formula. */
  async function write(sheets) {
    const each = f => sheets.map((s, i) => f(s, i + 1)).join('');
    const files = [['[Content_Types].xml', `${HEAD}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="${TYPE}package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${TYPE}officedocument.spreadsheetml.sheet.main+xml"/>${each((_, i) => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="${TYPE}officedocument.spreadsheetml.worksheet+xml"/>`)}</Types>`],
      ['_rels/.rels', `${HEAD}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${HEAD}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${each((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i}" r:id="rId${i}"/>`)}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="${NS}package/2006/relationships">${each((_, i) => `<Relationship Id="rId${i}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`)}</Relationships>`],
      ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, `${HEAD}<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetData>${s.rows.map(r => `<row>${r.map(cell).join('')}</row>`).join('')}</sheetData></worksheet>`])];
    return new Blob(await zip(files), { type: TYPE + 'officedocument.spreadsheetml.sheet' });
  }
  return { read, write };
})();
