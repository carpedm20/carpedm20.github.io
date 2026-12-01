/*
 * site-search.js — 전체 일정 · 흡연 킷사텐 · 맛집 · 빈티지/서점 · 로컬 지수 · 편의점 · 일본어 통합 검색
 *
 * 열기: 상단 검색창 / 모바일 하단 [검색] / 단축키 '/' 또는 Cmd/Ctrl+K
 * 기능: 한국어·일본어·영어·동의어 즉시 검색, 원탭 필터 칩, 결과 클릭 시
 *       해당 날짜 탭 전환 + 접힌 섹션 자동 펼침 + 스크롤 & 하이라이트.
 */
(function () {
  'use strict';

  const QUICK_CHIPS = [
    { label: '🚬 흡연 킷사텐', q: '흡연 킷사텐' },
    { label: '✏️ 스케치', q: '스케치' },
    { label: '🛍️ 빈티지·서점·LP', q: '빈티지 서점 레코드' },
    { label: '🍷 저녁·와인·바', q: '와인 바 저녁' },
    { label: '🚇 지하철·숙소', q: '숙소 지하철 료칸' },
    { label: '🗣️ 일본어', q: '일본어' }
  ];

  // Alias expansion so casual searches like "담배" or "그림" match everything relevant
  const ALIASES = {
    '담배': ['흡연', '지류흡연', '紙タバコ', '킷사텐', '재떨이'],
    '흡연': ['담배', '지류흡연', '紙タバコ', '킷사텐', '喫煙'],
    '그림': ['스케치', '킷사텐', 'スケッチ'],
    '스케치': ['그림', '킷사텐', 'スケッチ'],
    '술': ['와인', '맥주', '바', '이자카야', '덴키브란', '하이볼'],
    '와인': ['내추럴', '비스트로', 'cloudy', 'dochaku', 'path', 'dialogue'],
    '빈티지': ['구제', '아카이브', '시모키타', '하라주쿠', '신난', 'ccx', 'noill', 'kindal'],
    '레코드': ['바이닐', 'lp', '음반', 'echo', 'donato', 'pianola', 'jet set'],
    '서점': ['책', '고서', '독립서점', '진보초', 'bonus track', 'spbs', 'b&b'],
    '숙소': ['호텔', 'apa', '료칸', '카모가와', '구라마에', '아사쿠사', '택시'],
    '지하철': ['전철', '열차', '긴자선', '오에도선', '아사쿠사선', '신주쿠선', '이노카시라선', '액세스'],
    '코미케': ['빅사이트', 'c109', '유리카모메', '친구']
  };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

  function buildIndex() {
    const items = [];

    // 1. Smoking Kissaten
    if (Array.isArray(window.KISSATEN_SPOTS)) {
      const dNames = ['12/30', '12/31', '1/1', '1/2', '1/3'];
      window.KISSATEN_SPOTS.forEach((s) => {
        items.push({
          type: '🚬 흡연 킷사텐',
          badge: dNames[s.day] || '킷사텐',
          title: `${s.name} (${s.ja})`,
          sub: `${s.area} · ${s.smoke.split(' (')[0]}`,
          desc: s.why,
          mapQuery: `${s.ja} ${s.addr}`,
          text: norm([s.name, s.ja, s.area, s.smoke, s.vibe, s.why, s.walk, s.addr, ...(s.menu || []), '흡연 킷사텐 담배 그림 스케치 커피'].join(' ')),
          action: () => jumpToElement(`#kis-${s.id}`, 'kissaten')
        });
      });
    }

    // 2. 5-day Itinerary Stops
    if (typeof days !== 'undefined' && Array.isArray(days)) {
      days.forEach((d, di) => {
        const short = d.date.split(' ')[0];
        d.stops.forEach((s, si) => {
          const rideTxt = (s.ride || []).map((r) => [r.from, r.to, r.next, r.dir, r.walk, r.tip].join(' ')).join(' ');
          items.push({
            type: '📅 일정',
            badge: `${short} ${s.t}`,
            title: s.title,
            sub: `${d.tab} · ${s.cat}${s.place ? ' · ' + s.place.split(',')[0] : ''}`,
            desc: s.desc,
            mapQuery: s.place || '',
            text: norm([short, d.tab, d.head, s.t, s.title, s.cat, s.desc, s.place, rideTxt].join(' ')),
            action: () => jumpToDayStop(di, s.title)
          });
        });
      });
    }

    // 3. Curated Restaurants & Bars
    if (typeof foods !== 'undefined' && Array.isArray(foods)) {
      foods.filter((f) => Array.isArray(f.days) && f.days.length > 0).forEach((f) => {
        const dLabel = f.days.map((i) => (typeof days !== 'undefined' && days[i] ? days[i].date.split(' ')[0] : '')).join('/');
        const orderTxt = (f.orders || []).map((o) => `${o.jp} ${o.ko}`).join(' ');
        const drinkTxt = (f.drinks?.items || []).map((o) => `${o.jp} ${o.ko}`).join(' ');
        items.push({
          type: '🍴 맛집·술',
          badge: dLabel || '식당',
          title: f.name,
          sub: `${f.area} · ${f.kind}`,
          desc: f.why,
          mapQuery: f.query,
          text: norm([f.name, f.area, f.kind, f.why, f.note, orderTxt, drinkTxt, '식당 맛집 점심 저녁 술'].join(' ')),
          action: () => jumpToFood(f)
        });
      });
    }

    // 4. Shops (Books, Vinyl, Vintage, Select)
    if (typeof shopClusters !== 'undefined') {
      Object.values(shopClusters).forEach((cluster) => {
        (cluster.stores || []).forEach((st) => {
          items.push({
            type: '🛍️ 숍·서점·LP',
            badge: cluster.id === 'jinbocho-books' ? '12/30' : '1/2',
            title: st.name,
            sub: `${st.area} · ${st.tag}`,
            desc: `${cluster.title} 후보`,
            mapQuery: st.query,
            text: norm([st.name, st.area, st.tag, cluster.title, cluster.area, '쇼핑 빈티지 서점 레코드'].join(' ')),
            action: () => jumpToShop(cluster.id, st.id)
          });
        });
      });
    }

    // 5. Hip Index
    if (Array.isArray(window.HIP_PLACES)) {
      window.HIP_PLACES.forEach((p) => {
        items.push({
          type: '🔥 로컬 픽',
          badge: `로컬 ${p.hip}/5`,
          title: `${p.name} (${p.ja})`,
          sub: p.area,
          desc: p.why,
          mapQuery: p.addr || `${p.ja} Tokyo`,
          text: norm([p.name, p.ja, p.area, p.why, '힙 로컬 인디'].join(' ')),
          action: () => jumpToElement('#hip', 'hip')
        });
      });
    }

    // 6. Street Snacks & Cafes
    if (typeof streetSnackStops !== 'undefined' && Array.isArray(streetSnackStops)) {
      streetSnackStops.forEach((sn) => {
        const dLabel = typeof days !== 'undefined' && days[sn.day] ? days[sn.day].date.split(' ')[0] : '';
        items.push({
          type: '☕ 카페·간식',
          badge: dLabel || '카페',
          title: sn.name,
          sub: `${sn.area} · ${sn.category}`,
          desc: sn.why,
          mapQuery: sn.query,
          text: norm([sn.name, sn.area, sn.category, sn.why, ...(sn.menu || []).map((m) => m.ko + ' ' + m.jp), '카페 커피 간식 디저트'].join(' ')),
          action: () => {
            if (typeof setMapDay === 'function') setMapDay(sn.day);
            jumpToElement('#schedule', 'schedule');
          }
        });
      });
    }

    // 7. Confirmed Essentials (Hotels, Flights, Emergency)
    items.push(
      {
        type: '🏨 숙소·항공',
        badge: '12/30–1/2',
        title: 'APA 호텔 아사쿠사 구라마에키타 (アパホテル 浅草 蔵前北)',
        sub: '東京都台東区駒形2-4-10 · 3박 · 체크아웃 12:00',
        desc: '아사쿠사선 아사쿠사역(A18) A2b 엘리베이터 3분 · 오에도선 구라마에 A6 3분 · 택시 카드 바로 보기.',
        mapQuery: 'APA Hotel Asakusa Kuramaekita 2-4-10 Komagata Taito Tokyo',
        text: norm('apa 호텔 구라마에 아사쿠사 숙소 택시 주소 체크인 체크아웃 엘리베이터 a2b a6 アパホテル 蔵前北'),
        action: () => jumpToElement('#essentials', 'essentials')
      },
      {
        type: '♨️ 숙소·료칸',
        badge: '1/2–1/3',
        title: '료칸 카모가와 아사쿠사 (旅館 加茂川)',
        sub: '東京都台東区浅草1-30-10 · 1박 · 체크인 21:00 마감 · 전세탕 30분',
        desc: '아사쿠사역 도보 5분 · 짐 보관 가능 · 택시 카드 & 전화번호 바로 보기.',
        mapQuery: 'Ryokan Kamogawa Asakusa 1-30-10 Asakusa Taito Tokyo',
        text: norm('료칸 카모가와 아사쿠사 전세탕 온천 숙소 택시 주소 21시 마감 旅館 加茂川'),
        action: () => jumpToElement('#essentials', 'essentials')
      },
      {
        type: '✈️ 항공·긴급',
        badge: '트리니티',
        title: '항공편 TW241 / TW238 · Suica · 긴급 연락처 (110/119)',
        sub: '12/30 인천 08:35 → 나리타 T2 10:55 · 1/3 나리타 T2 20:10 → 인천 22:45',
        desc: '좌석 1A·1B · 위탁 15kg · Visit Japan Web · JNTO 한국어 핫라인.',
        mapQuery: 'Narita Airport Terminal 2',
        text: norm('항공 비행기 트리니티 나리타 인천 수하물 좌석 suica 스이카 긴급 경찰 구급 핫라인'),
        action: () => jumpToElement('#essentials', 'essentials')
      }
    );

    // 8. Japanese Phrases (DOM + Kissaten, deduplicated by Japanese text)
    const seenPhrases = new Set();
    const normJa = (s) => norm(String(s || '').replace(/[。？！?!\s]/g, ''));
    if (Array.isArray(window.KISSATEN_PHRASES)) {
      window.KISSATEN_PHRASES.forEach((p) => {
        const key = normJa(p.ja);
        if (key) seenPhrases.add(key);
        items.push({
          type: '🗣️ 일본어',
          badge: '흡연·스케치',
          title: `${p.ko} — ${p.ja}`,
          sub: p.rd,
          desc: '킷사텐 들어가자마자 크게 보여줄 수 있는 표현',
          mapQuery: '',
          text: norm([p.ko, p.ja, p.rd, '일본어 회화 킷사텐 담배 흡연 재떨이 스케치 그림'].join(' ')),
          action: () => jumpToElement('#kissaten', 'kissaten')
        });
      });
    }
    document.querySelectorAll('.phrase-card').forEach((card) => {
      const ko = card.querySelector('h5')?.textContent?.trim() || '';
      const ja = card.querySelector('.phrase-japanese')?.textContent?.trim() || '';
      const rd = card.querySelector('.phrase-korean')?.textContent?.trim() || '';
      if (!ko) return;
      const key = normJa(ja);
      if (key && seenPhrases.has(key)) return;
      if (key) seenPhrases.add(key);
      items.push({
        type: '🗣️ 일본어',
        badge: card.closest('.phrase-group')?.querySelector('h4')?.textContent?.trim() || '회화',
        title: `${ko} — ${ja}`,
        sub: rd,
        desc: '현장에서 그대로 읽거나 화면 보여주기',
        mapQuery: '',
        text: norm([ko, ja, rd, '일본어 회화 발음 주문 계산'].join(' ')),
        action: () => {
          expandParents(card);
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          flash(card);
        }
      });
    });

    // 9. Konbini picks
    if (typeof konbiniStores !== 'undefined' && Array.isArray(konbiniStores)) {
      konbiniStores.forEach((store) => {
        (store.items || []).forEach((it) => {
          items.push({
            type: '🏪 편의점',
            badge: store.name.split(' · ')[0],
            title: `${it.ko} (${it.jp})`,
            sub: store.name,
            desc: it.note || '',
            mapQuery: '',
            text: norm([it.ko, it.jp, it.note, store.name, '편의점 간식 야식 맥주'].join(' ')),
            action: () => jumpToElement('#konbini', 'konbini')
          });
        });
      });
    }

    return items;
  }

  function expandParents(el) {
    if (!el) return;
    let cur = el;
    while (cur && cur !== document.body) {
      if (cur.classList?.contains('qol-hidden')) {
        cur.classList.remove('qol-hidden');
        const prevBtn = cur.previousElementSibling;
        if (prevBtn?.classList?.contains('qol-toggle')) prevBtn.setAttribute('aria-expanded', 'true');
        if (prevBtn?.classList?.contains('qol-section-bar')) {
          const b = prevBtn.querySelector('button');
          if (b) { b.setAttribute('aria-expanded', 'true'); b.textContent = '▲ 섹션 접기'; }
        }
      }
      if (cur.tagName === 'DETAILS') cur.open = true;
      cur = cur.parentElement;
    }
  }

  function flash(el) {
    if (!el) return;
    el.classList.remove('search-flash');
    void el.offsetWidth;
    el.classList.add('search-flash');
    setTimeout(() => el.classList.remove('search-flash'), 2400);
  }

  function jumpToElement(selector, sectionId) {
    const sec = sectionId ? document.getElementById(sectionId) : null;
    const el = document.querySelector(selector) || sec;
    if (!el) return;
    expandParents(el);
    setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      flash(el);
    }, 60);
  }

  function jumpToDayStop(di, title) {
    if (typeof setMapDay === 'function') setMapDay(di);
    setTimeout(() => {
      const stops = [...document.querySelectorAll('#timeline .stop')];
      const target = stops.find((s) => s.querySelector('.stop-title strong')?.textContent?.includes(title.slice(0, 10))) || document.getElementById('schedule');
      if (target) {
        expandParents(target);
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        flash(target);
      }
    }, 80);
  }

  function jumpToFood(f) {
    if (typeof foodFilter !== 'undefined' && typeof renderFoods === 'function') {
      foodFilter = f.days[0] ?? -1;
      if (typeof restaurantKindFilter !== 'undefined') restaurantKindFilter.clear();
      renderFoods();
    }
    jumpToElement(`#food-${f.id}`, 'food');
  }

  function jumpToShop(clusterId, storeId) {
    const di = clusterId === 'jinbocho-books' ? 0 : 3;
    if (di === 3 && typeof planChoices !== 'undefined' && typeof refreshPlanViews === 'function') {
      const planForCluster = {
        'shimokita-indie': 'base',
        'okushibuya-select': 'base',
        'harajuku-vintage': 'harajuku',
        'shibuya-vintage': 'harajuku',
        'aoyama-design': 'fashion',
        'hatagaya-local': 'local',
        'ebisu-books': 'books',
        'east-art': 'east'
      }[clusterId];
      if (planForCluster && planChoices.shops !== planForCluster) {
        planChoices.shops = planForCluster;
        refreshPlanViews();
      }
    }
    if (typeof setMapDay === 'function') setMapDay(di);
    setTimeout(() => {
      const el = document.querySelector(`[data-store-id="${storeId}"]`) || document.getElementById(`shop-activity-${clusterId}`) || document.getElementById('schedule');
      if (el) {
        expandParents(el);
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        flash(el);
      }
    }, 100);
  }

  function scoreItem(item, tokens) {
    let score = 0;
    const titleN = norm(item.title);
    for (const tok of tokens) {
      const variants = [tok, ...(ALIASES[tok] || [])];
      let matched = false;
      for (const v of variants) {
        if (titleN.includes(v)) { score += (v === tok ? 10 : 5); matched = true; break; }
        if (item.text.includes(v)) { score += (v === tok ? 4 : 2); matched = true; break; }
      }
      if (!matched) return 0;
    }
    const wantsPhrase = tokens.some((t) => /^(일본어|회화|발음|재떨이|주문|계산|말|표현)$/.test(t));
    if (item.type === '🚬 흡연 킷사텐') score += 7;
    else if (item.type === '🏨 숙소·항공' || item.type === '♨️ 숙소·료칸' || item.type === '✈️ 항공·긴급') score += 3;
    else if (item.type === '📅 일정' || item.type === '🍴 맛집·술' || item.type === '🛍️ 숍·서점·LP' || item.type === '🔥 로컬 픽') score += 2;
    else if (item.type === '🗣️ 일본어') score += wantsPhrase ? 6 : -3;
    return Math.max(1, score);
  }

  function searchItems(index, rawQuery) {
    const q = norm(rawQuery);
    if (!q) {
      // Show curated highlights when empty
      return index.filter((x) => x.type === '🚬 흡연 킷사텐' || x.type === '🏨 숙소·항공' || x.type === '♨️ 숙소·료칸').slice(0, 12);
    }
    const tokens = q.split(' ').filter(Boolean);
    return index
      .map((item) => ({ item, score: scoreItem(item, tokens) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((x) => x.item);
  }

  let modal, input, listEl, countEl, indexCache = null;

  function ensureIndex() {
    if (!indexCache) indexCache = buildIndex();
    return indexCache;
  }

  function renderResults(q) {
    const results = searchItems(ensureIndex(), q);
    countEl.textContent = q.trim()
      ? `"${q.trim()}" 검색 결과 ${results.length}건`
      : `바로가기 · 흡연 킷사텐 & 확정 숙소 (${ensureIndex().length}개 항목 검색 가능)`;

    if (!results.length) {
      listEl.innerHTML = `<div class="ss-empty">
        <p>일치하는 결과가 없어요.</p>
        <small>예: 담배, 킷사텐, 스케치, 시모키타, 구라마에, 와인, 긴자선, 료칸, 재떨이</small>
      </div>`;
      return;
    }

    listEl.innerHTML = results.map((r, i) => `
      <div class="ss-row">
        <button type="button" class="ss-hit" data-ss-idx="${i}">
          <div class="ss-hit-top">
            <span class="ss-type">${esc(r.type)}</span>
            <span class="ss-badge">${esc(r.badge)}</span>
          </div>
          <strong>${esc(r.title)}</strong>
          <small class="ss-sub">${esc(r.sub)}</small>
          ${r.desc ? `<p class="ss-desc">${esc(r.desc)}</p>` : ''}
        </button>
        ${r.mapQuery ? `<a class="ss-map" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.mapQuery)}" target="_blank" rel="noopener" aria-label="${esc(r.title)} 구글 지도">지도 ↗</a>` : ''}
      </div>
    `).join('');

    listEl.querySelectorAll('[data-ss-idx]').forEach((btn) => {
      btn.onclick = () => {
        const hit = results[Number(btn.dataset.ssIdx)];
        closeSearch();
        hit?.action?.();
      };
    });
  }

  function openSearch(prefill = '') {
    if (!modal) mountModal();
    indexCache = buildIndex();
    modal.hidden = false;
    document.body.classList.add('ss-open');
    input.value = prefill;
    renderResults(prefill);
    setTimeout(() => input.focus(), 30);
  }

  function closeSearch() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('ss-open');
  }

  function mountModal() {
    modal = document.createElement('div');
    modal.id = 'siteSearchModal';
    modal.className = 'ss-modal';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '여행 전체 통합 검색');
    modal.innerHTML = `
      <div class="ss-backdrop" data-ss-close></div>
      <div class="ss-sheet">
        <div class="ss-head">
          <div class="ss-input-wrap">
            <span class="ss-icon" aria-hidden="true">🔍</span>
            <input id="siteSearchInput" type="search" placeholder="킷사텐, 담배, 시모키타, 와인, 지하철, 일본어 검색..." autocomplete="off" spellcheck="false" />
            <button type="button" class="ss-clear" id="siteSearchClear" aria-label="검색어 지우기">지우기</button>
          </div>
          <button type="button" class="ss-close" data-ss-close aria-label="검색 닫기">닫기 ✕</button>
        </div>
        <div class="ss-chips" role="group" aria-label="빠른 검색 칩">
          ${QUICK_CHIPS.map((c) => `<button type="button" class="ss-chip" data-ss-q="${esc(c.q)}">${esc(c.label)}</button>`).join('')}
        </div>
        <div class="ss-status" id="siteSearchCount" role="status" aria-live="polite"></div>
        <div class="ss-results" id="siteSearchResults"></div>
      </div>
    `;
    document.body.appendChild(modal);

    input = modal.querySelector('#siteSearchInput');
    listEl = modal.querySelector('#siteSearchResults');
    countEl = modal.querySelector('#siteSearchCount');

    modal.querySelectorAll('[data-ss-close]').forEach((el) => el.addEventListener('click', closeSearch));
    modal.querySelector('#siteSearchClear').addEventListener('click', () => {
      input.value = '';
      renderResults('');
      input.focus();
    });
    modal.querySelectorAll('[data-ss-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        input.value = btn.dataset.ssQ;
        renderResults(input.value);
        input.focus();
      });
    });
    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSearch();
      if (e.key === 'Enter') {
        const first = listEl.querySelector('[data-ss-idx]');
        if (first) first.click();
      }
    });
  }

  function wireTriggers() {
    document.addEventListener('click', (e) => {
      const trig = e.target.closest('[data-open-search]');
      if (!trig) return;
      e.preventDefault();
      openSearch(trig.dataset.openSearch || '');
    });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape' && modal && !modal.hidden) {
        closeSearch();
      }
    });
  }

  window.openSiteSearch = openSearch;
  window.__buildSearchIndex = buildIndex;
  window.__searchItems = searchItems;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireTriggers); else wireTriggers();
})();
