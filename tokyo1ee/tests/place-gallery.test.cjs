// 장소 분위기 사진 검증: node tests/place-gallery.test.cjs
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');

for (const asset of ['assets/place-photos.js', 'assets/place-gallery.js', 'assets/place-gallery.css']) {
  assert(html.includes(asset), `missing asset link in index.html: ${asset}`);
}
assert(html.indexOf('assets/store-photos.js') < html.indexOf('assets/place-photos.js'), 'place-photos.js must load after store-photos.js');
assert(html.indexOf('assets/place-photos.js') < html.indexOf('assets/store-gallery.js'), 'place-photos.js must load before store-gallery.js');

// 1. 모든 사진 파일이 있고, 장소마다 2장 이상
const ctx = { console };
vm.createContext(ctx);
vm.runInContext(read('assets/store-photos.js') + ';this.storePhotos=storePhotos', ctx);
vm.runInContext(read('assets/shop-options.js') + ';this.shopClusters=shopClusters', ctx);
vm.runInContext(read('assets/place-photos.js') + ';this.placePhotos=placePhotos', ctx);
const { placePhotos, storePhotos, shopClusters } = ctx;
for (const [key, photos] of Object.entries(placePhotos)) {
  // KONCENT 고마가타 본점·안요인은 검증된 큰 사진이 공식 1장뿐이에요.
  assert(photos.length >= (['koncent', 'arch-anyoin'].includes(key) ? 1 : 2), `${key}: needs at least 2 vibe photos, has ${photos.length}`);
  for (const p of photos) {
    assert(fs.existsSync(path.join(root, p.src)), `${key}: missing file ${p.src}`);
    assert(p.alt && p.source, `${key}: photo needs alt text and source (${p.src})`);
  }
}

// 2. 일정에 나오는 모든 매장 카드에 사진이 있음
for (const cluster of Object.values(shopClusters)) {
  for (const store of cluster.stores) {
    assert((storePhotos[store.id] || []).length >= 1, `store card without photos: ${store.id}`);
  }
}

// 3. 감도 지수 리스트의 모든 장소가 사진 키에 매칭됨
const gallerySrc = read('assets/place-gallery.js');
const gctx = { document: { readyState: 'complete', body: {}, addEventListener() {}, querySelectorAll: () => [], getElementById: () => null }, window: {}, MutationObserver: undefined, requestAnimationFrame: (f) => f(), matchMedia: () => ({ matches: false }), placePhotos, storePhotos };
vm.createContext(gctx);
vm.runInContext(gallerySrc, gctx);
const { keysForText, poolFor } = gctx.window.placeGallery;

const hctx = { document: { readyState: 'complete', getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, addEventListener() {} }, window: {}, MutationObserver: undefined };
vm.createContext(hctx);
vm.runInContext(read('assets/hip-index.js'), hctx);
for (const p of hctx.window.HIP_PLACES) {
  const pool = poolFor(keysForText(`${p.name} ${p.ja}`));
  assert(pool.length >= 2, `hip place without photos: ${p.name}`);
}

// 4. 오매칭 방지
assert.strictEqual(JSON.stringify(keysForText('CCX kitazawa')), '["ccx-kitazawa"]');
assert(!keysForText('킷사 뉴라이트').includes('kis-kuramae-rai'), '뉴라이트 must not match らい');
assert(keysForText('KITAZAWA · PASSAGE · ECHO RECORDS').includes('kitazawa-bookstore'));

console.log(`place-gallery ok · ${Object.keys(placePhotos).length} places · ${Object.values(placePhotos).flat().length} photos`);
