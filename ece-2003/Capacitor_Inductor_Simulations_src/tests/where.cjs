/* folder with the built pages and src/: approved/ in the package, mockup/ in the working copy */
const fs = require('fs'), path = require('path');
module.exports = [process.env.PAGES, path.join(__dirname, '../approved'), path.join(__dirname, '../mockup')].find(d => d && fs.existsSync(d));
