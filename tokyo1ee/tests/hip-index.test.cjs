// 힙 지수 데이터 확인: node tests/hip-index.test.cjs
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const els = {};
const fake = (id) => (els[id] ||= { id, innerHTML: '', querySelectorAll: () => [], querySelector: () => ({ addEventListener() {}, classList: { toggle() {} } }) });
const document = { readyState: 'complete', getElementById: fake, querySelectorAll: () => [], querySelector: () => null };
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/hip-index.js'), 'utf8'), { window, document });
const places = window.HIP_PLACES;
assert(places.length >= 15, 'too few places');
for (const p of places) {
  assert(p.name && p.ja && p.area && p.why, `missing text: ${p.name}`);
  for (const k of ['pop', 'hip']) assert(Number.isInteger(p[k]) && p[k] >= 1 && p[k] <= 5, `${p.name}: ${k} out of range`);
}
assert(els.hipList.innerHTML.includes('hip-fill'), 'bars not rendered');
console.log(`ok - ${places.length} places, ${places.filter((p) => !p.inPlan).length} new`);
