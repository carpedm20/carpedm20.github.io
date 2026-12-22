/*
 * route-clarity.js — 일자별 "오늘의 동선 한눈에" 카드 & 모바일 지도 뷰 토글
 *
 * 기능:
 * 1) #dayRouteFlow: 선택된 날짜의 A → B → C 순서별 동선, 각 구간 도보/전철 소요시간,
 *    구간별 원탭 Google Maps 길찾기, 타임라인 점프, 구글 도보 루트 & 지도 바로가기 제공.
 * 2) #mapSection 모바일 뷰 전환: 휴대폰에서 [순서별 동선 리스트] ↔ [Google 지도] 원탭 전환으로
 *    스크롤 걸림 없이 동선과 지도를 모두 편하게 확인.
 */
(function () {
  'use strict';

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const HOTEL_EXIT_HINTS = [
    '🚇 18:30 가챠폰회관 출발 → 스에히로초(G14) → 아사쿠사(G19) → 19:00 APA 체크인',
    '🏨 APA ↔ 아사쿠사역(A18) A2b 도보 3분 · 신바시 환승 유리카모메 직결',
    '🏨 APA ↔ 오에도선 구라마에(E11) A6 도보 3분 · 동쪽 도쿄 콤팩트 루프',
    '♨️ 짐 보관 10:00부터 · 체크인 15:00–21:00 중 자유 · 전세탕 21:30 확정',
    '✈️ 15:30 짐 찾기 → 아사쿠사역 A2b 엘리베이터 → 16:23 나리타행'
  ];

  const WALK_LOOP_LABELS = [
    '진보초 → 아키하바라 도보 루트 ↗',
    '아사쿠사 송년 도보 루트 ↗',
    '우에노 도보 루트 ↗',
    '시모키타 도보 루트 ↗',
    '아사쿠사·구라마에 도보 루트 ↗'
  ];

  function jumpToTimelineStop(di, pointName, pointTime) {
    const stops = [...document.querySelectorAll('#timeline .stop')];
    if (!stops.length) return;
    const clean = String(pointName || '').replace(/🚬|♨️|\(.*?\)/g, '').trim();
    const keywords = clean.split(/[·/\s]+/).filter((w) => w.length >= 2);
    let target = stops.find((el) => {
      const t = el.querySelector('.stop-time')?.textContent?.trim();
      return pointTime && t === pointTime;
    });
    if (!target && keywords.length) {
      target = stops.find((el) => {
        const title = el.querySelector('.stop-title strong')?.textContent || '';
        return keywords.some((kw) => title.includes(kw));
      });
    }
    target = target || stops[0];
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('search-flash');
    void target.offsetWidth;
    target.classList.add('search-flash');
    setTimeout(() => target.classList.remove('search-flash'), 2200);
  }

  // 각 장소에서 머무는 시간: 타임라인 정류장(t–end)과 맞춰 "도착–출발 · N분"으로 보여줘요.
  const toMin = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? +m[1] * 60 + +m[2] : null; };
  const fmtDur = (n) => (n >= 60 ? `${Math.floor(n / 60)}시간${n % 60 ? ` ${n % 60}분` : ''}` : `${n}분`);
  function stayFor(point, stops, isLast) {
    const T = toMin(point[1]);
    if (T == null || !Array.isArray(stops)) return null;
    const byKey = key => stops.find(x => x.checkId === key);
    // Group consecutive activities at the same place, without treating a trip as a stay.
    if (point[5] === '공항') return null;
    if (isLast && ['호텔','숙소'].includes(point[5])) return { from: point[1], stay: true };
    if (byKey('move-ryokan')) {
      if (point[1] === '09:45') return { leave: point[1] };
      if (point[1] === '10:00') return { from: point[1], to: byKey('move-ryokan').end };
      if (point[1] === byKey('checkin-ryokan')?.t) return { from: point[1], to: byKey('ryokan-rest').end };
      if (point[1] === byKey('sensoji-night')?.t) return null;
    }
    if (point[1] === byKey('pickup-bags')?.t) return { leave: '15:40' };
    if (point[1] === byKey('comiket-meet')?.t) return { from: point[1], to: '15:35' };
    const s = stops.find(x => x.t === point[1]);
    if (!s || !s.end) return null;
    if (s.cat === '교통') return { leave: s.t };
    return { from: s.t, to: s.end };
  }
  function stayHtml(st) {
    if (!st) return '';
    if (st.leave) return `<span class="rf-stay">🚪 <b>${esc(st.leave)} 출발</b></span>`;
    if (st.stay) return `<span class="rf-stay">🛏️ ${esc(st.from)} 도착 · 숙박</span>`;
    const n = toMin(st.to) - toMin(st.from);
    if (!(n > 0)) return '';
    return `<span class="rf-stay">⏳ ${esc(st.from)}–${esc(st.to)} · <b>${fmtDur(n)}</b> 머무름 → <b>${esc(st.to)} 출발</b></span>`;
  }

  function renderDayRouteFlow(di) {
    const host = document.getElementById('dayRouteFlow');
    if (!host || typeof getMapRoute !== 'function' || typeof plannedDay !== 'function') return;

    const r = getMapRoute(di);
    const d = plannedDay(di);
    if (!r || !Array.isArray(r.points) || !r.points.length) {
      host.innerHTML = '';
      return;
    }

    const walkCount = (r.legs || []).filter((l) => l[0] === 'walking').length;
    const transitCount = (r.legs || []).filter((l) => l[0] === 'transit').length;
    const overviewUrl = typeof routeOverviewUrl === 'function' ? routeOverviewUrl(di) : '#mapSection';
    const exitHint = HOTEL_EXIT_HINTS[di] || '';
    const loopLabel = WALK_LOOP_LABELS[di] || '구글 지도 도보 루트 ↗';

    const stepsHtml = r.points.map((p, idx) => {
      const isHotel = p[5] === '호텔';
      const isKissaten = p[5] === '킷사텐' || String(p[0]).includes('🚬');
      const leg = r.legs && r.legs[idx];
      const legUrl = leg && typeof routeGoogleLink === 'function' ? routeGoogleLink(r, idx) : '';
      const mapUrl = typeof maps === 'function' ? maps(p[4]) : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p[4])}`;

      return `
        <li class="rf-item">
          <div class="rf-node ${isHotel ? 'is-hotel' : ''} ${isKissaten ? 'is-kissaten' : ''}">
            <button type="button" class="rf-node-main" data-rf-jump="${idx}" data-rf-name="${esc(p[0])}" data-rf-time="${esc(p[1])}" aria-label="${idx + 1}번 ${esc(p[0])} 일정으로 이동">
              <span class="rf-num" style="--rc:${esc(r.color)}">${idx + 1}</span>
              <span class="rf-copy">
                <span class="rf-meta"><time>${esc(p[1])}</time><span class="rf-cat">${esc(p[5])}</span></span>
                <strong>${esc(p[0])}</strong>
                ${stayHtml(stayFor(p, d && d.stops, idx === r.points.length - 1))}
              </span>
            </button>
            <a class="rf-pin" href="${esc(mapUrl)}" target="_blank" rel="noopener" aria-label="${esc(p[0])} 구글 지도 위치">위치 ↗</a>
          </div>
          ${leg ? `
            <div class="rf-leg ${leg[0] === 'walking' ? 'is-walk' : 'is-transit'}">
              <span class="rf-leg-arrow" aria-hidden="true">↓</span>
              <span class="rf-leg-badge">${leg[0] === 'walking' ? '🚶 도보' : '🚃 전철'}</span>
              <span class="rf-leg-text">${esc(leg[1])}</span>
              <a class="rf-leg-dir" href="${esc(legUrl)}" target="_blank" rel="noopener" aria-label="${esc(p[0])}에서 다음 장소까지 길찾기">길찾기 ↗</a>
            </div>
          ` : ''}
        </li>
      `;
    }).join('');

    host.innerHTML = `
      <div class="rf-card" style="--rc:${esc(r.color)}">
        <div class="rf-head">
          <div class="rf-head-copy">
            <span class="rf-kicker">DAY 0${di + 1} · 동선 한눈에</span>
            <strong>${esc(r.name)}</strong>
          </div>
          <div class="rf-stats">
            <span class="rf-stat">⏱ ${esc(d.transit || '')}</span>
            <span class="rf-stat">🚃 전철 ${transitCount} · 🚶 도보 ${walkCount}</span>
          </div>
        </div>
        ${exitHint ? `<p class="rf-exit-hint">${esc(exitHint)}</p>` : ''}
        <ol class="rf-list">${stepsHtml}</ol>
        <div class="rf-actions">
          <button type="button" class="rf-btn is-primary" data-rf-open-map="${di}">🗺️ 지도에서 동선 보기</button>
          <a class="rf-btn" href="${esc(overviewUrl)}" target="_blank" rel="noopener">🧭 ${esc(loopLabel)}</a>
          <button type="button" class="rf-btn" data-rf-open-rides>🚇 열차 탑승 요약 ↓</button>
        </div>
      </div>
    `;

    host.querySelectorAll('[data-rf-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        jumpToTimelineStop(di, btn.dataset.rfName, btn.dataset.rfTime);
      });
    });

    const mapBtn = host.querySelector('[data-rf-open-map]');
    if (mapBtn) {
      mapBtn.addEventListener('click', () => {
        if (typeof setMapDay === 'function') setMapDay(di, { fromSchedule: true });
        if (window.TokyoMapEngine?.setCenterMapEngine) window.TokyoMapEngine.setCenterMapEngine('overview');
        setMobileMapMode('list');
        document.getElementById('mapSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const ridesBtn = host.querySelector('[data-rf-open-rides]');
    if (ridesBtn) {
      ridesBtn.addEventListener('click', () => {
        const el = document.querySelector('#timeline .ride-summary') || document.querySelector('#timeline .ride-card');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.remove('search-flash');
          void el.offsetWidth;
          el.classList.add('search-flash');
          setTimeout(() => el.classList.remove('search-flash'), 2200);
        }
      });
    }
  }

  // Mobile map section switcher: List (step-by-step) vs Map Canvas
  let mobileMapMode = 'list';
  function setMobileMapMode(mode) {
    mobileMapMode = mode === 'map' ? 'map' : 'list';
    const body = document.querySelector('#mapSection .map-body');
    if (body) body.dataset.mobileView = mobileMapMode;
    document.querySelectorAll('[data-map-view-btn]').forEach((b) => {
      const active = b.dataset.mapViewBtn === mobileMapMode;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }

  function wireMobileMapToggle() {
    const switcher = document.getElementById('mobileMapSwitch');
    if (!switcher || switcher.dataset.wired) return;
    switcher.dataset.wired = '1';
    switcher.querySelectorAll('[data-map-view-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setMobileMapMode(btn.dataset.mapViewBtn);
        if (btn.dataset.mapViewBtn === 'map' && typeof renderMapCanvas === 'function') {
          setTimeout(renderMapCanvas, 60);
        }
      });
    });
    setMobileMapMode('list');
  }

  window.renderDayRouteFlow = renderDayRouteFlow;
  window.setMobileMapMode = setMobileMapMode;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireMobileMapToggle);
  } else {
    wireMobileMapToggle();
  }
})();
