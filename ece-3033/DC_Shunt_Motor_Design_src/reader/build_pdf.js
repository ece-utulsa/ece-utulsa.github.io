'use strict';
/* Renders reader.html to the shipped PDF beside the course index. Run: NODE_PATH=$(npm root -g) node build_pdf.js */
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', '..', 'Designing_a_DC_Shunt_Motor_reader_v0.1.3.pdf');
const FOOTER = '<div style="font-family:Arial;font-size:8pt;color:#444;width:100%;text-align:center">Designing a DC Shunt Motor · ECE 3033 reader v0.1.3 (draft) · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'reader.html')); await p.waitForTimeout(500);
  await p.pdf({ path: OUT, format: 'Letter', preferCSSPageSize: true, printBackground: true, tagged: true, outline: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: FOOTER });
  await b.close(); console.log('wrote', OUT);
})();
