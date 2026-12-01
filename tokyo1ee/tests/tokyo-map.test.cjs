// 도쿄 전체 오버뷰 지도 엔진 + 킷사텐 사진/좌표 정합성 검증: node tests/tokyo-map.test.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');

for (const asset of ['assets/tokyo-map-engine.js', 'assets/tokyo-map-engine.css']) {
  assert(html.includes(asset), `index.html missing ${asset}`);
  assert(fs.existsSync(path.join(root, asset)), `missing file ${asset}`);
}
assert(html.includes('id="tokyoOverviewMap"'), 'missing #tokyoOverviewMap');
assert(html.includes('id="tokyoMapCallout"'), 'missing #tokyoMapCallout');

// Load TokyoMapEngine + Kissaten + routeDays in VM
const rStart = html.indexOf('const routeDays=') + 'const routeDays='.length;
const routeDays = JSON.parse(html.slice(rStart, html.indexOf('\n];', rStart) + 2));

const doc = {
  readyState: 'complete',
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener() {}
};
const win = {};
const ctx = vm.createContext({ window: win, document: doc, routeDays });
vm.runInContext(read('assets/tokyo-map-engine.js'), ctx);
vm.runInContext(read('assets/kissaten-guide.js'), ctx);

const eng = win.TokyoMapEngine;
assert(eng, 'TokyoMapEngine missing');

// 1. Narita must be flagged outside Tokyo bounds so central Tokyo never squishes
assert.strictEqual(eng.isOutsideTokyo(35.772, 140.3929), true, 'Narita should be outside central Tokyo');
assert.strictEqual(eng.isOutsideTokyo(35.6604, 139.6673), false, 'Shimokitazawa should be inside central Tokyo');

// 2. All 10 kissaten must have real local photo files on disk + valid coords + gamdo ratings
assert.strictEqual(win.KISSATEN_SPOTS.length, 10, 'expected 10 kissaten spots');
for (const s of win.KISSATEN_SPOTS) {
  assert(s.photo, `${s.id}: missing photo path`);
  const fullPath = path.join(root, s.photo);
  assert(fs.existsSync(fullPath), `${s.id}: photo missing on disk (${s.photo})`);
  assert(fs.statSync(fullPath).size > 15000, `${s.id}: photo suspiciously small`);
  assert(s.hip >= 1 && s.hip <= 5 && s.pop >= 1 && s.pop <= 5, `${s.id}: missing hip/pop`);
  const c = eng.resolveCoord(`${s.ja} ${s.addr}`, s.name);
  assert(c && !c.outside, `${s.id}: failed to resolve Tokyo coord`);
}

// 3. SVG rendering test with pulsing beacon on full Tokyo map
const svg = eng.renderTokyoSvg({
  routes: [{ di: 3, route: routeDays[3] }],
  highlight: { lat: 35.6604, lng: 139.6673, title: '카페 트로와 샹브르', di: 3, pi: 3 },
  zoomMode: 'full',
  compact: false
});
assert(svg.includes('<svg'), 'SVG not rendered');
assert(svg.includes('tm-beacon'), 'pulsing highlight beacon missing');
assert(svg.includes('카페 트로와 샹브르'), 'highlight label missing');
assert(svg.includes('시모키타자와'), 'district orientation label missing');
assert(svg.includes('APA'), 'hotel anchor APA missing');

// 4. Relative distance & direction helper
const rel = eng.relativeToBase(35.6604, 139.6673, 3);
assert(rel.includes('료칸') && rel.includes('km'), `unexpected relativeToBase: ${rel}`);

// 5. Day switching keeps every map in sync (schedule tab → section-04 map, floating radar, mobile sheet)
assert(html.includes("setMapDay(day,{fromSchedule:true});document.querySelector('#schedule')"),
  'schedule day tabs must always sync the map day (also from the 5-day view)');
assert(html.includes("new CustomEvent('tokyo:daysync'"), 'renderDays must broadcast tokyo:daysync');
assert(read('assets/hover-minimap.js').includes("addEventListener('tokyo:daysync', syncToDay)"),
  'floating radar must follow tokyo:daysync');

console.log(`ok - Tokyo overview map engine, 10 local kissaten photos & beacon rendering verified`);
