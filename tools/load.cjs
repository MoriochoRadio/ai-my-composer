// node 에서 페이지와 같은 순서로 파일을 켭니다
const fs = require('fs'), path = require('path'), vm = require('vm');
for (const f of ['kernel', 'theory', 'known', 'genres', 'genome', 'composer', 'engine', 'taste', 'mind', 'midi']) { const p = path.join(__dirname, '../src', f + '.js'); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p }); }
module.exports = globalThis.MC;
