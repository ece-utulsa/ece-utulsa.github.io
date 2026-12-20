'use strict';
/* Captures the reader's figures from the tool at the 5 hp reference motor into fig_raw/; crop.py then writes fig/.
 * Run: NODE_PATH=$(npm root -g) node figures.js && python3 -I crop.py */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const VERSION = fs.readFileSync(path.join(__dirname, '..', 'build.py'), 'utf8').match(/^VERSION = '(v[0-9.]+)'$/m)[1]; // the tool build the figures come from
const TOOL = path.join(__dirname, '..', '..', 'DC_Shunt_Motor_Design_' + VERSION + '.html');
const RAW = path.join(__dirname, 'fig_raw');
const SETTLE_MS = 1500;                                  // ms for a view to draw (and its opening animation to finish) after a click
const MACHINE_VIEWS = ['Running motor', 'Field under load', 'Commutation', 'Parts (isometric)', 'Shaft and bearings', 'Fit and size'];
const PANEL_VIEWS = ['section', 'winding', 'bh', 'flow'];
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1366, height: 1000 }, deviceScaleFactor: 2 });
  await page.goto('file://' + TOOL);
  await page.locator('[data-view=machine]').click();
  for (const s of MACHINE_VIEWS) {
    await page.locator('.subtabs button', { hasText: s }).click(); await page.waitForTimeout(SETTLE_MS);
    await page.locator('canvas').first().screenshot({ path: path.join(RAW, 'm_' + s.split(' ')[0].replace(/\W/g, '') + '.png') });
  }
  for (const v of PANEL_VIEWS) {
    await page.locator('[data-view=' + v + ']').click(); await page.waitForTimeout(SETTLE_MS);
    await page.locator('#viewBody').screenshot({ path: path.join(RAW, 'v_' + v + '.png') });
  }
  await b.close();
})();
