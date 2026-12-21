// 흡연 킷사텐 가이드 + 통합 검색 검증: node tests/kissaten-and-search.test.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const html = read('index.html');
for (const asset of [
  'assets/kissaten-guide.css',
  'assets/site-search.css',
  'assets/editorial-additions.css',
  'assets/route-clarity.css',
  'assets/kissaten-guide.js',
  'assets/site-search.js',
  'assets/route-clarity.js'
]) {
  assert(html.includes(asset), `missing asset link in index.html: ${asset}`);
  assert(fs.existsSync(path.join(root, asset)), `missing asset file on disk: ${asset}`);
}
assert(html.includes('id="kissaten"'), 'missing #kissaten section');
assert(html.includes('id="dayRouteFlow"'), 'missing #dayRouteFlow');
assert(html.includes('id="mobileMapSwitch"'), 'missing #mobileMapSwitch');
assert(html.includes('data-open-search'), 'missing search triggers');

// 1. Kissaten Guide test
const els = {};
const fakeEl = (id) => (els[id] ||= {
  id,
  innerHTML: '',
  querySelectorAll: () => [],
  querySelector: () => ({ addEventListener() {}, classList: { toggle() {} } })
});
const doc = {
  readyState: 'complete',
  getElementById: fakeEl,
  querySelectorAll: () => [],
  querySelector: () => null,
  addEventListener() {}
};
const win = {};
vm.runInNewContext(read('assets/kissaten-guide.js'), { window: win, document: doc });
assert(Array.isArray(win.KISSATEN_SPOTS) && win.KISSATEN_SPOTS.length === 2, 'expected Galant + one backup');
for (const s of win.KISSATEN_SPOTS) {
  assert(s.name && s.ja && s.addr && s.why && s.walk, `missing fields on ${s.id}`);
  assert(s.smoke.includes('紙タバコ'), `${s.name}: paper cigarette status missing`);
  assert(s.sketch >= 4 && s.sketch <= 5, `${s.name}: sketch rating out of range`);
  assert(s.day >= 0 && s.day <= 4, `${s.name}: invalid day ${s.day}`);
}
assert(els.kissatenGrid.innerHTML.includes('갤런'), 'kissaten grid did not render Galant');
assert(els.kissatenGuide.innerHTML.includes('紙巻きタバコ'), 'kissaten Japanese phrases missing');

// 2. Site-wide Search test
const ctx = vm.createContext({
  window: win,
  document: doc,
  localStorage: { getItem: () => null },
  shortStayOptions: [],
  venueGuides: {}
});
vm.runInContext(read('assets/food-options.js').split('\n')[1], ctx);
vm.runInContext(read('assets/food-guide.js').split('\n').slice(0, 2).join('\n'), ctx);
vm.runInContext(read('assets/shop-options.js'), ctx);
vm.runInContext(read('assets/hip-index.js'), ctx);
vm.runInContext(html.slice(html.indexOf('const days=['), html.indexOf('// 예약 완료된 숙소')), ctx);
vm.runInContext(read('assets/site-search.js'), ctx);

// 흡연 킷사텐·스케치는 1/1 하루, 한 번만
const kisStops = vm.runInContext("days.flatMap((d,di)=>d.stops.filter(s=>/킷사|흡연|담배|스케치|🚬/.test(s.title+s.desc)).map(s=>di+':'+s.checkId))", ctx);
assert.strictEqual(kisStops.join(), '2:kissaten-day3', `kissaten must appear once, on 1/1: ${kisStops}`);

const idx = win.__buildSearchIndex();
assert(idx.length >= 60, `search index too small: ${idx.length}`);

for (const [q, expectedSub] of [
  ['담배', '흡연 킷사텐'],
  ['그림', '갤런'],
  ['시모키타', '시모키타자와'],
  ['구라마에', 'cloudy'],
  ['와인', 'Dochaku'],
  ['긴자선', '아사쿠사'],
  ['코미케', '코미케'],
  ['재떨이', '灰皿']
]) {
  const hits = win.__searchItems(idx, q);
  assert(hits.length > 0, `no search hits for "${q}"`);
  assert(
    hits.some((h) => (h.title + ' ' + h.type + ' ' + h.sub + ' ' + h.desc).includes(expectedSub)),
    `query "${q}" did not surface "${expectedSub}"`
  );
}

const smokeHits = win.__searchItems(idx, '담배');
assert.strictEqual(smokeHits[0].type, '🚬 흡연 킷사텐', `expected smoking kissaten first for "담배", got ${smokeHits[0].type}`);
const ashtrayHits = win.__searchItems(idx, '재떨이');
assert(ashtrayHits[0].title.includes('灰皿'), `expected 灰皿 phrase first for "재떨이", got ${ashtrayHits[0].title}`);

// Verify phrase deduplication when DOM contains overlapping Group 09 phrase cards
const origQSA = doc.querySelectorAll;
doc.querySelectorAll = (sel) => sel === '.phrase-card' ? [{
  querySelector: (q) => ({
    h5: { textContent: '자리에서 종이담배 피울 수 있나요?' },
    '.phrase-japanese': { textContent: '紙巻きタバコは席で吸えますか。' },
    '.phrase-korean': { textContent: '카미마키 타바코와 세키데 스에마스카' }
  }[q] || null),
  closest: () => ({ querySelector: () => ({ textContent: '09 흡연 킷사텐' }) })
}] : [];
const dedupedHits = win.__searchItems(win.__buildSearchIndex(), '紙巻きタバコ');
doc.querySelectorAll = origQSA;
const matchingSmokingPhrases = dedupedHits.filter((h) => h.title.includes('紙巻きタバコ'));
assert.strictEqual(matchingSmokingPhrases.length, 1, `expected 1 deduplicated smoking phrase, got ${matchingSmokingPhrases.length}`);

console.log(`ok - ${win.KISSATEN_SPOTS.length} smoking kissaten & ${idx.length} searchable items verified`);
