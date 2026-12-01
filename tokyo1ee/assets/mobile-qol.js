/*
 * mobile-qol.js — 여행 중 휴대폰으로 쓰기 편하게 만드는 작은 기능 모음
 *
 * 1) 긴 블록 접기: 매장 갤러리·간식·메뉴 사진·편의점 등은 휴대폰에서 기본으로 접고
 *    "펼치기" 버튼을 붙여요. (화면이 다시 그려져도 MutationObserver 로 다시 적용)
 * 2) 섹션 접기: 참고용 섹션(료칸 비교·건축·취향 코스)은 휴대폰에서 접어둬요.
 * 3) 떠 있는 버튼: [오늘] 여행 날짜면 오늘 일정의 다음 일정으로, 아니면 D-day 표시 / [↑] 맨 위로
 * 4) 택시 카드: 숙소 일본어 주소를 크게 보여주기
 */
(function () {
  'use strict';

  const MOBILE = window.matchMedia('(max-width: 760px)');
  const TRIP_START = '2026-12-30';
  const TRIP_DAYS = 5;

  // 휴대폰에서 기본으로 접을 블록: [CSS 선택자, 버튼 글자]
  const COLLAPSE_BLOCKS = [
    ['.stop-body > .stop-shopping', '근처 매장 목록'],
    ['.stop-body > .street-snack-options', '근처 간식·편의점'],
    ['.day-food-card > :not(.context-head)', '이날 먹을 것 전체'],
    ['.restaurant-card .menu-photo-grid', '메뉴 사진'],
    ['.restaurant-card .drink-pair', '같이 마실 술'],
    ['.restaurant-card .food-caveat', '주의할 점'],
    ['#overnightGuide', '테마룸 대안 (예전 하네다 출발용 · 지금 일정과 무관)', true]
  ];
  // 참고용·아카이브 섹션 접어두기 (검색에서 누르면 자동으로 펼쳐져요!)
  const COLLAPSE_SECTIONS = [
    ['hip', '로컬 vs 유명도 지수는 이제 각 킷사텐·일정·맛집·숍 카드 안에 바로 표시돼요! 전체 24곳 한눈에 비교만 필요할 때 펼치기.', true],
    ['hotel', '확정 숙소 정보·택시 카드·전화는 맨 위 [01 확정 숙소·항공·택시]에 있어요. (중복 요약 접어둠)', true],
    ['ryokan', '이미 료칸 카모가와 아사쿠사로 예약 완료! 다른 료칸 비교는 참고용으로 접어뒀어요.', true],
    ['discovery', '1/2 시모키타 대신 갈 수 있는 다른 동네 코스 비교 (참고용)', true],
    ['architecture', '법륭사보물관(1/1)·아사쿠사센터(1/3)는 일정에 반영했어요. 나머지 건축 후보는 펼치기.', false],
    ['konbini', '편의점 45개 추천 · 영양정보 가이드 (길어서 접어뒀어요 · 검색으로 바로 찾기 가능)', false]
  ];

  const openState = new Set(); // 사용자가 펼친 블록 기억 (다시 그려져도 유지)

  function keyFor(el, label) {
    const stop = el.closest('.stop');
    const card = el.closest('.restaurant-card');
    const ctx = stop ? stop.querySelector('.stop-title strong')?.textContent : card ? card.querySelector('h3')?.textContent : '';
    return `${label}|${ctx || ''}`;
  }

  function collapseBlock(el, label) {
    if (el.dataset.qol) return;
    el.dataset.qol = '1';
    const key = keyFor(el, label);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'qol-toggle';
    const set = (open) => {
      el.classList.toggle('qol-hidden', !open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = `${open ? '▲ 접기' : '▼ 펼치기'} · ${label}`;
      if (open) openState.add(key); else openState.delete(key);
    };
    btn.addEventListener('click', () => set(el.classList.contains('qol-hidden')));
    el.before(btn);
    set(openState.has(key));
  }

  function applyBlocks() {
    COLLAPSE_BLOCKS.forEach(([sel, label, always]) => {
      if (!always && !MOBILE.matches) return;
      document.querySelectorAll(sel).forEach((el) => collapseBlock(el, label));
    });
  }

  function applySections() {
    COLLAPSE_SECTIONS.forEach(([id, note, always]) => {
      const sec = document.getElementById(id);
      if (!sec || sec.dataset.qol || (!always && !MOBILE.matches)) return;
      sec.dataset.qol = '1';
      const head = sec.querySelector(':scope > .section-line') || sec.querySelector(':scope > h2, :scope > h3') || sec.firstElementChild;
      const body = document.createElement('div');
      body.className = 'qol-section-body qol-hidden';
      while (head.nextSibling) body.appendChild(head.nextSibling);
      const bar = document.createElement('div');
      bar.className = 'qol-section-bar';
      bar.innerHTML = `<p>${note}</p><button type="button" class="qol-toggle" aria-expanded="false">▼ 섹션 펼치기</button>`;
      const btn = bar.querySelector('button');
      btn.addEventListener('click', () => {
        const open = body.classList.toggle('qol-hidden') === false;
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? '▲ 섹션 접기' : '▼ 섹션 펼치기';
      });
      head.after(bar, body);
    });
  }

  // ---------- 떠 있는 버튼
  function tokyoDateString() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date());
  }
  function tokyoMinutes() {
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':').map(Number);
    return h * 60 + m;
  }
  function tripDayIndex() {
    const diff = Math.round((Date.parse(tokyoDateString()) - Date.parse(TRIP_START)) / 86400000);
    return diff;
  }

  function goToday() {
    const idx = tripDayIndex();
    if (idx < 0 || idx >= TRIP_DAYS) {
      document.querySelector('#schedule')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const tab = document.querySelector(`#dayTabs [data-day="${idx}"]`);
    if (tab && !tab.classList.contains('active')) tab.click();
    setTimeout(() => {
      const now = tokyoMinutes();
      const stops = [...document.querySelectorAll('#timeline .stop')];
      const next = stops.find((s) => {
        const t = (s.querySelector('.stop-time')?.textContent || '').match(/(\d{1,2}):(\d{2})/);
        return t && Number(t[1]) * 60 + Number(t[2]) >= now - 30;
      }) || stops[stops.length - 1];
      if (next) {
        next.scrollIntoView({ behavior: 'smooth', block: 'center' });
        next.classList.add('qol-flash');
        setTimeout(() => next.classList.remove('qol-flash'), 2200);
      }
    }, 350);
  }

  function mountFab() {
    if (document.querySelector('.qol-fab')) return;
    const idx = tripDayIndex();
    const label = idx < 0 ? `D-${-idx}` : idx < TRIP_DAYS ? `DAY ${idx + 1} 지금` : '일정';
    const wrap = document.createElement('div');
    wrap.className = 'qol-fab';
    wrap.innerHTML = `<button type="button" class="qol-fab-today" aria-label="오늘 일정으로 이동">${label}</button><button type="button" class="qol-fab-top" aria-label="맨 위로">↑</button>`;
    wrap.querySelector('.qol-fab-today').addEventListener('click', goToday);
    wrap.querySelector('.qol-fab-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(wrap);
    const toggle = () => wrap.classList.toggle('show', window.scrollY > 500);
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  }

  // ---------- 택시 카드 (essentials 섹션의 [data-taxi] 버튼)
  function mountTaxi() {
    document.querySelectorAll('[data-taxi]').forEach((btn) => {
      if (btn.dataset.qol) return;
      btn.dataset.qol = '1';
      btn.addEventListener('click', () => {
        const overlay = document.createElement('div');
        overlay.className = 'qol-taxi';
        overlay.innerHTML = `<div class="qol-taxi-card" role="dialog" aria-label="택시 기사님께 보여줄 주소">
          <p class="qol-taxi-ask">ここまでお願いします。</p>
          <p class="qol-taxi-name">${btn.dataset.name}</p>
          <p class="qol-taxi-addr">${btn.dataset.taxi}</p>
          <p class="qol-taxi-tel">☎ ${btn.dataset.tel}</p>
          <button type="button">닫기</button></div>`;
        overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target.tagName === 'BUTTON') overlay.remove(); });
        document.body.appendChild(overlay);
      });
    });
  }

  function applyAll() { applyBlocks(); applySections(); mountTaxi(); }

  function start() {
    applyAll();
    mountFab();
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; applyAll(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
