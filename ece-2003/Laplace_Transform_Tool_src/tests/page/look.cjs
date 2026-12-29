// node look.cjs tab "entry" …: prints the answer and every step
const P = require('./page.cjs'), [tab, ...list] = process.argv.slice(2);
P.click('tab-' + tab); P.openSteps(tab);
for (const x of list) { P.type(tab, x); console.log('\n=== ' + x + '\n' + P.text(tab + 'Read') + '\n' + P.text(tab + 'Out') + '\n--\n' + P.text(tab + 'Steps')); }
if (P.errs.length) console.log('ERRORS', P.errs.slice(0, 3)); process.exit(0);
