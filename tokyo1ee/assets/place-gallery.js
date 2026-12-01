/*
 * place-gallery.js — 장소를 소개하는 모든 카드에 '분위기 사진' 여러 장을 붙여요.
 *
 * 사진 데이터: assets/place-photos.js (placePhotos, 출처는 PLACE-PHOTOS-SOURCES.md)
 *   + 기존 매장 사진(storePhotos)을 'store:<id>' 키로 재사용.
 * 적용 대상: 로컬 지수(hip-item) · 하루 동선(rf-item) · 타임라인 정류장 · 식당 카드 · 숙소/필수 정보 카드 ·
 *   킷사텐 · 건축 · 료칸 카드(사진 1장 → '사진 더 보기' 줄) · 길거리 간식/커피 카드.
 * 매장 카드(store-option-card)는 place-photos.js 가 storePhotos 에 합쳐 기존 갤러리로 보여줘요.
 */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  // [제목 정규식, 사진 키...] — 카드 제목(또는 data-mini-name)에 맞는 모든 키의 사진을 합쳐 보여줘요.
  const MATCHERS = [
    // 흡연 킷사텐
    [/트로와|trois chambres|トロワ/i, 'kis-trois-chambres'],
    [/らい|\(라이\)|Coffee Shop 라이/, 'kis-kuramae-rai'],
    [/smoco|スモコ/i, 'kis-smoco-asakusa'],
    [/간다 브라질|神田伯剌西爾|kanda brazil/i, 'kis-kanda-brazil'],
    [/뉴라이트|ニューライト/, 'kis-newlight-asakusa'],
    [/갤런|ギャラン/, 'kis-galant-ueno'],
    [/란즈|和蘭豆/, 'kis-ginza-ranzu'],
    [/코조|古城/, 'kis-kojo-ueno'],
    [/샤르망|シャルマン/, 'kis-charmant-shoto'],
    [/카요|カヨ/, 'kis-kayo-monnaka'],
    // 건축
    [/법륭사|法隆寺/, 'arch-horyuji'],
    [/국제포럼|国際フォーラム/, 'arch-forum'],
    [/문화관광센터|観光センター/, 'arch-asakusa'],
    [/루리코인|瑠璃光院/, 'rurikoin'],
    [/다마미술|多摩美/, 'tama-library'],
    // 숙소
    [/\bAPA\b|アパホテル/i, 'apa-kuramaekita'],
    [/카모가와|가모가와|加茂川|kamogawa/i, 'ryokan-kamogawa'],
    // 진보초 · 고엔지
    [/KITAZAWA BOOK|KITAZAWA · PASSAGE|기타자와 서점|北沢書店/, 'kitazawa-bookstore'],
    [/passage/i, 'passage-jinbocho'],
    [/echo records/i, 'echo-records-jinbocho'],
    [/donato|도나토/i, 'donato-jinbocho'],
    [/교에이도|共栄堂/, 'kyoeido'],
    [/진보초 고서|神保町 古書|스즈란/, 'jinbocho-street'],
    [/고엔지|高円寺/, 'koenji-vintage'],
    [/만다라케|まんだらけ/, 'store:akiba-mandarake-complex'],
    // 시모키타자와
    [/bonus track|ボーナストラック/i, 'bonus-track'],
    [/B&B|book ?& ?beer/i, 'book-and-beer'],
    [/pianola/i, 'pianola-records'],
    [/日記屋|月日|일기 전문/, 'tsukihi'],
    [/ccx/i, 'ccx-kitazawa'],
    [/noill|노일/i, 'noill'],
    [/new york joe/i, 'new-york-joe'],
    [/jet set|flash disc/i, 'jet-set'],
    [/dialogue|디아로그/i, 'dialogue-shimokita'],
    // 오쿠시부야
    [/오쿠시부야/, 'okushibuya-street'],
    [/spbs/i, 'spbs'],
    [/fuglen|푸글렌/i, 'fuglen'],
    [/monocle/i, 'monocle-shop'],
    [/camelback/i, 'camelback'],
    [/\bPATH\b|파스 도미가야/, 'path-tomigaya'],
    [/kindal/i, 'store:kindal-harajuku'],
    [/sullen/i, 'store:sullen-tokyo'],
    // 구라마에 · 아사쿠사
    [/cloudy/i, 'cloudy-kuramae'],
    [/nui\./i, 'nui-hostel'],
    [/lucent|루센트/i, 'lucent-coffee'],
    [/koncent/i, 'koncent'],
    [/nobori|노보리/i, 'store:east-douguya-nobori'],
    [/플리마켓|MOTTAINAI|TOC/i, 'toc-flea'],
    [/leaves coffee|리브스 커피/i, 'leaves-coffee'],
    [/シノノメ|시노노메/, 'shinonome'],
    [/半月|한게쓰|반게츠/, 'hangetsu'],
    [/유와에루|結わえる/, 'yuwaeru'],
    [/스기타|すぎ田/, 'sugita'],
    [/dochaku|도차쿠/i, 'dochaku'],
    [/가미야 바|神谷バー/, 'kamiya-bar'],
    [/나미키|並木藪/, 'namiki-yabusoba'],
    [/madei|마데이/i, 'madei'],
    [/몬블랑|モンブラン/, 'montblanc-asakusa'],
    [/기요스미|清澄|스미다강/, 'sumida-kiyosumi'],
    // 1/2 대안 동네(하루 동선 요약) → 그 동네 매장 사진
    [/캣스트리트/, 'store:kindal-harajuku'], [/캣스트리트/, 'store:chicago-jingumae'], [/캣스트리트/, 'store:ragtag-harajuku'],
    [/시부야 신난/, 'store:kindal-jinnan'], [/시부야 신난/, 'store:archive-store-jinnan'],
    [/아오야마·오모테산도/, 'store:yoke-aoyama'], [/아오야마·오모테산도/, 'store:auralee-tokyo'], [/아오야마·오모테산도/, 'store:graphpaper-aoyama'],
    [/하타가야·니시하라/, 'store:bullpen-nishihara'], [/하타가야·니시하라/, 'store:ella-records'], [/하타가야·니시하라/, 'store:roundabout-uehara'],
    [/에비스 · 아트북/, 'store:post-ebisu'], [/에비스 · 아트북/, 'store:niceness-ebisu'],
    [/나카메구로 · 강변/, 'store:cow-books'], [/나카메구로 · 강변/, 'store:travelers-nakameguro'],
    [/빅사이트|코미케|comiket/i, 'trip:bigsight'], [/빅사이트|코미케|comiket/i, 'trip:comiket'],
    // 동쪽 · 나리타
    [/skac|twelvebooks/i, 'store:east-twelvebooks'],
    [/skac|vds/i, 'store:east-vds'],
    [/소지보|そじ坊/, 'sojibo-narita'],
    [/간소즈시|元祖寿司/, 'ganso-sushi-narita']
  ];

  // 카드 id → 사진 키 (사진이 이미 1장 있는 카드는 '더 보기' 줄로 붙여요)
  const ID_KEYS = {
    'architecture-rurikoin': 'rurikoin',
    'architecture-tama': 'tama-library'
  };
  const idKey = (id) => ID_KEYS[id] || (/^(kis|ryokan)-/.test(id) ? id : /^architecture-/.test(id) ? id.replace(/^architecture-/, 'arch-') : null);

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const registry = () => (typeof placePhotos !== 'undefined' ? placePhotos : {});

  function photosForKey(key) {
    if (key.startsWith('store:')) return (typeof storePhotos !== 'undefined' && storePhotos[key.slice(6)]) || [];
    if (key.startsWith('trip:')) {
      const p = typeof tripPhotos !== 'undefined' && tripPhotos[key.slice(5)];
      return p ? [{ src: p.src, alt: `${p.title} · ${p.caption}`, source: p.source, credit: p.credit, license: p.license, licenseUrl: p.licenseUrl, width: p.width, height: p.height }] : [];
    }
    return registry()[key] || [];
  }
  function keysForText(text) {
    if (!text) return [];
    const keys = [];
    for (const [re, key] of MATCHERS) if (re.test(text) && !keys.includes(key)) keys.push(key);
    return keys;
  }
  function poolFor(keys, skipSrc) {
    const seen = new Set(skipSrc || []);
    const out = [];
    for (const key of keys) for (const p of photosForKey(key)) {
      if (!p || !p.src || seen.has(p.src)) continue;
      seen.add(p.src); out.push(p);
    }
    return out;
  }

  // 라이트박스용 현재 묶음
  const pools = new Map();
  let poolSeq = 0;

  function galleryHtml(photos, variant, label) {
    const id = 'pg' + (++poolSeq);
    pools.set(id, { photos, label });
    const n = photos.length;
    if (variant === 'hero') {
      return `<section class="pg pg-hero" data-pg="${id}" aria-label="${esc(label)} 사진 ${n}장"><div class="pg-track" tabindex="0" role="region" aria-label="${esc(label)} 사진 · 좌우로 넘기기">${photos.map((p, i) => `<button type="button" class="pg-shot" data-pg-open="${i}" aria-label="${esc(p.alt)} · ${i + 1}/${n} 크게 보기"><img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width || 960}" height="${p.height || 720}" loading="lazy" decoding="async"><span class="pg-expand" aria-hidden="true">⤢</span></button>`).join('')}</div><div class="pg-tools"><span class="pg-count" aria-live="polite">사진 1 / ${n}</span><span class="pg-nav"><button type="button" data-pg-step="-1" aria-label="이전 사진" disabled>←</button><button type="button" data-pg-step="1" aria-label="다음 사진" ${n < 2 ? 'disabled' : ''}>→</button></span></div></section>`;
    }
    const shown = photos.slice(0, 3);
    const more = n - shown.length;
    return `<div class="pg pg-row pg-${variant}" data-pg="${id}" aria-label="${esc(label)} 사진 ${n}장"><div class="pg-row-grid" style="--pg-cols:${shown.length}">${shown.map((p, i) => `<button type="button" class="pg-thumb" data-pg-open="${i}" aria-label="${esc(p.alt)} 크게 보기"><img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width || 960}" height="${p.height || 720}" loading="lazy" decoding="async">${i === shown.length - 1 && more > 0 ? `<span class="pg-more-count" aria-hidden="true">+${more}</span>` : ''}</button>`).join('')}</div></div>`;
  }

  // ---------- 라이트박스 ----------
  function openDialog(poolId, index) {
    const pool = pools.get(poolId);
    if (!pool || !pool.photos.length) return;
    let dialog = document.getElementById('placePhotoDialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'placePhotoDialog';
      dialog.className = 'pg-dialog';
      dialog.setAttribute('aria-labelledby', 'placePhotoTitle');
      dialog.innerHTML = '<div class="pg-dialog-top"><strong id="placePhotoTitle"></strong><button type="button" data-pg-close aria-label="사진 닫기">닫기 ×</button></div><div class="pg-dialog-stage"><img alt=""></div><div class="pg-dialog-controls"><button type="button" data-pg-dstep="-1" aria-label="이전 사진">←</button><span class="pg-dialog-count" aria-live="polite"></span><button type="button" data-pg-dstep="1" aria-label="다음 사진">→</button></div><p class="pg-dialog-caption"></p><div class="pg-dialog-source"></div>';
      document.body.append(dialog);
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog || e.target.closest('[data-pg-close]')) return dialog.close();
        const b = e.target.closest('[data-pg-dstep]');
        if (b) openDialog(dialog.dataset.pool, Number(dialog.dataset.index) + Number(b.dataset.pgDstep));
      });
      dialog.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); openDialog(dialog.dataset.pool, Number(dialog.dataset.index) + (e.key === 'ArrowRight' ? 1 : -1)); }
      });
    }
    const n = pool.photos.length;
    index = Math.max(0, Math.min(n - 1, index));
    const p = pool.photos[index];
    dialog.dataset.pool = poolId; dialog.dataset.index = index;
    dialog.querySelector('#placePhotoTitle').textContent = pool.label;
    const img = dialog.querySelector('img'); img.src = p.src; img.alt = p.alt || '';
    dialog.querySelector('.pg-dialog-count').textContent = `${index + 1} / ${n}`;
    dialog.querySelector('.pg-dialog-caption').textContent = p.alt || '';
    dialog.querySelector('[data-pg-dstep="-1"]').disabled = index === 0;
    dialog.querySelector('[data-pg-dstep="1"]').disabled = index === n - 1;
    dialog.querySelector('.pg-dialog-source').innerHTML = (p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">${esc(p.credit || '사진 출처')} ↗</a>` : '') + (p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.license || '라이선스')} ↗</a>` : '');
    if (!dialog.open) dialog.showModal();
  }

  function updateHero(g) {
    const track = g.querySelector('.pg-track'); const items = [...track.children];
    if (!items.length) return 0;
    const index = items.reduce((best, item, i) => Math.abs(item.offsetLeft - track.scrollLeft) < Math.abs(items[best].offsetLeft - track.scrollLeft) ? i : best, 0);
    g.dataset.index = index;
    g.querySelector('.pg-count').textContent = `사진 ${index + 1} / ${items.length}`;
    g.querySelector('[data-pg-step="-1"]').disabled = index === 0;
    g.querySelector('[data-pg-step="1"]').disabled = index === items.length - 1;
    return index;
  }

  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-pg-open]');
    if (open) {
      const g = open.closest('[data-pg]');
      if (g) { e.preventDefault(); e.stopPropagation(); openDialog(g.dataset.pg, Number(open.dataset.pgOpen)); }
      return;
    }
    const step = e.target.closest('[data-pg-step]');
    if (step) {
      e.preventDefault(); e.stopPropagation();
      const g = step.closest('.pg-hero'); const track = g.querySelector('.pg-track');
      const index = Math.max(0, Math.min(track.children.length - 1, updateHero(g) + Number(step.dataset.pgStep)));
      track.scrollTo({ left: track.children[index].offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  }, true);
  document.addEventListener('scroll', (e) => { if (e.target.classList?.contains('pg-track')) updateHero(e.target.closest('.pg-hero')); }, true);

  // ---------- 카드에 붙이기 ----------
  const cardText = (el, sel) => (el.querySelector(sel)?.textContent || '').trim();
  const imgSrcs = (el) => [...el.querySelectorAll('img')].map((i) => i.getAttribute('src'));

  // existing: 카드에 이미 있는 대표 사진을 라이트박스 첫 장으로 포함
  function existingPhoto(card) {
    const img = card.querySelector('img');
    if (!img) return null;
    const link = card.querySelector('figcaption a, .kis-photo-credit');
    return { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '', width: img.naturalWidth || img.width, height: img.naturalHeight || img.height, source: link?.getAttribute?.('href') || '', credit: link ? link.textContent.replace(/[↗⤢]/g, '').trim() : '' };
  }

  function attach(card, keys, variant, label, placeFn) {
    if (!keys.length || card.dataset.pgDone) return;
    card.dataset.pgDone = '1';
    const photos = poolFor(keys, imgSrcs(card));
    if (photos.length) placeFn(galleryHtml(photos, variant, label));
  }

  function attachMore(card, keys, label, anchor) {
    if (!keys.length || card.dataset.pgDone) return;
    const extra = poolFor(keys, imgSrcs(card));
    card.dataset.pgDone = '1';
    if (!extra.length) return;
    const first = existingPhoto(card);
    const all = first ? [first, ...extra] : extra;
    // 줄에는 추가 사진만, 라이트박스는 전체 → 인덱스 보정을 위해 별도 풀 구성
    const id = 'pg' + (++poolSeq);
    pools.set(id, { photos: all, label });
    const offset = first ? 1 : 0;
    const shown = extra.slice(0, 3); const more = extra.length - shown.length;
    const html = `<div class="pg pg-row pg-more" data-pg="${id}" aria-label="${esc(label)} 사진 ${all.length}장"><span class="pg-row-label">분위기 사진 더 보기 · ${all.length}장</span><div class="pg-row-grid" style="--pg-cols:${shown.length}">${shown.map((p, i) => `<button type="button" class="pg-thumb" data-pg-open="${i + offset}" aria-label="${esc(p.alt)} 크게 보기"><img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width || 960}" height="${p.height || 720}" loading="lazy" decoding="async">${i === shown.length - 1 && more > 0 ? `<span class="pg-more-count" aria-hidden="true">+${more}</span>` : ''}</button>`).join('')}</div></div>`;
    anchor(html);
  }

  function enhance() {
    if (!Object.keys(registry()).length) return;
    const titleOf = (el, sel) => el.dataset.miniName || cardText(el, sel);

    // 1) 사진이 1장 있는 카드 → '분위기 사진 더 보기'
    document.querySelectorAll('.kis-card[id], .architecture-card[id], .ryokan-card[id]').forEach((card) => {
      const key = idKey(card.id);
      if (!key) return;
      const name = card.dataset.miniName || cardText(card, 'h3');
      const top = card.querySelector('.kis-photo-wrap, figure');
      if (!card.querySelector('img')) {
        // 사진이 없는 건축 카드(루리코인·다마미술대) → 큰 갤러리
        attach(card, [key], 'hero', name, (html) => (card.querySelector('.architecture-status') || card.firstElementChild).insertAdjacentHTML('afterend', html));
        return;
      }
      attachMore(card, [key], name, (html) => top ? top.insertAdjacentHTML('afterend', html) : card.insertAdjacentHTML('afterbegin', html));
    });

    // 2) 식당 카드
    document.querySelectorAll('.restaurant-card').forEach((card) => {
      const name = cardText(card, 'h3');
      const keys = keysForText(name);
      if (!keys.length) return;
      if (card.querySelector('img')) attachMore(card, keys, name, (html) => card.querySelector('figure')?.insertAdjacentHTML('afterend', html));
      else attach(card, keys, 'hero', name, (html) => card.insertAdjacentHTML('afterbegin', html));
    });

    // 3) 숙소 카드 · 필수 정보 카드
    document.querySelectorAll('.hotel-card, #essentials .ess-card').forEach((card) => {
      if (card.querySelector('img')) return;
      const name = cardText(card, 'h3');
      const keys = keysForText(name);
      attach(card, keys, card.classList.contains('hotel-card') ? 'hero' : 'row', name.replace(/^[^\w가-힣ぁ-んァ-ン一-龥]+/u, ''), (html) => card.querySelector('h3').insertAdjacentHTML(card.classList.contains('hotel-card') ? 'beforebegin' : 'afterend', html));
    });

    // 4) 로컬 지수 리스트
    document.querySelectorAll('.hip-item').forEach((item) => {
      if (item.querySelector('img')) return;
      const name = item.dataset.miniName || cardText(item, '.hip-head strong');
      attach(item, keysForText(name + ' ' + cardText(item, '.hip-ja')), 'row', name, (html) => item.querySelector('.hip-area')?.insertAdjacentHTML('afterend', html));
    });

    // 5) 하루 동선 흐름
    document.querySelectorAll('#dayRouteFlow .rf-item').forEach((item) => {
      if (item.querySelector('img')) return;
      const name = item.querySelector('[data-rf-name]')?.dataset.rfName || cardText(item, 'strong');
      attach(item, keysForText(name), 'rf', name, (html) => item.querySelector('.rf-node')?.insertAdjacentHTML('afterend', html));
    });

    // 6) 타임라인 정류장 (사진이 없는 곳만)
    document.querySelectorAll('#timeline .stop').forEach((stop) => {
      if (stop.querySelector('img')) return;
      const name = cardText(stop, '.stop-title strong');
      if (!name || /^[\d~약 분]+$/.test(name)) return;
      attach(stop, keysForText(name), 'row', name, (html) => {
        const after = stop.querySelector('.stop-summary') || stop.querySelector('.stop-title');
        after?.insertAdjacentHTML('afterend', html);
      });
    });

    // 7) 길거리 간식·커피 카드
    document.querySelectorAll('.street-snack-card').forEach((card) => {
      if (card.querySelector('img')) return;
      const name = card.dataset.miniName || cardText(card, 'h5');
      attach(card, keysForText(name), 'row', name, (html) => card.insertAdjacentHTML('afterbegin', html));
    });
  }

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; enhance(); });
  };
  function mount() {
    enhance();
    if (typeof MutationObserver !== 'undefined') new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  }

  window.placeGallery = { keysForText, poolFor, photosForKey, enhance, MATCHERS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
