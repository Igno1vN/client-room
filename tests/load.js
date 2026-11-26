// Loads the browser scripts into Node's global scope for testing.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'web', 'js');
const files = ['data-arch-a.js','data-arch-b.js','data-shared.js','people.js','avatar.js','engine.js','scoring.js'];
for (const f of files) {
  const p = path.join(dir, f);
  if (!fs.existsSync(p)) continue;
  vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: f });
}
module.exports = globalThis.LR;
