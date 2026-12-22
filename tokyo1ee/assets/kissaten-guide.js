/*
 * kissaten-guide.js — 1/1 오후에 한 번 들르는 흡연 킷사텐(갤런)과 휴무 시 대안(SMOCO)
 */
(function () {
  'use strict';

  const KISSATEN_SPOTS = [
    {
      id: 'galant-ueno',
      day: 2,
      dayLabel: '1/1 (금) · 우에노',
      tier: '1/1 일정',
      name: 'Coffee Shop ギャラン (갤런)',
      ja: 'コーヒーショップ ギャラン',
      area: '우에노 · 박물관 도보 20–25분',
      smoke: '전석 지류흡연 OK (紙タバコ可 · 만 20세+)',
      sketch: 5,
      hip: 5,
      pop: 4,
      vibe: '1977년 쇼와 네온 · 가죽 소파 · 샹들리에 · 가요곡',
      why: '연중무휴로 안내하지만 1/1 영업시간은 당일 확인해요. 2층 넓은 테이블과 레트로 샹들리에 아래서 2027년 새해 첫 그림을 그려요.',
      walk: '법륭사보물관에서 20–25분 걸어 갤런으로. 이후 우에노오카치마치역 → 구라마에역 2정거장 → Nui.',
      hours: '08:00–22:30 (원칙 연중무휴 · 1/1 단축영업 확인)',
      menu: ['ブレンドコーヒー', 'チョコレートパフェ / クリームソーダ'],
      addr: '東京都台東区上野6-14-4',
      lat: 35.7107,
      lng: 139.7753,
      photo: 'assets/photos/kissaten-galant-ueno.jpg',
      photoCredit: 'るるぶ&more.',
      photoSource: 'https://rurubu.jp/andmore/article/7998'
    },
    {
      id: 'smoco-asakusa',
      day: 2,
      dayLabel: '1/1 대안 · 아사쿠사',
      tier: '갤런 휴무 시',
      name: 'SMOCO SMOKING & COFFEE BAR',
      ja: 'スモコ 浅草',
      area: '아사쿠사 가미나리몬 · 료칸 6분 · APA 8분',
      smoke: '전석 지류·전자흡연 OK (紙タバコ可 · 2F 18석)',
      sketch: 5,
      hip: 4,
      pop: 2,
      vibe: '2층 소파 테이블 · 콘센트·Wi-Fi · 심야 흡연 아지트',
      why: '갤런이 1/1에 닫았을 때만 쓰는 대안. 2층 테이블이 넉넉하고 숙소에서 가까워요.',
      walk: 'APA 호텔 도보 8분.',
      hours: '10:00–26:30 (새벽 2:30까지 · 연말연시 확인)',
      menu: ['ドリップコーヒー (드립 커피)', '浅草レモン茶ワー (아사쿠사 레몬차와)'],
      addr: '東京都台東区雷門2-19-11',
      lat: 35.7104,
      lng: 139.7936,
      photo: 'assets/photos/kissaten-smoco-asakusa.jpg',
      photoCredit: 'SMOCO 공식 사이트',
      photoSource: 'https://smoco.jp/'
    }
  ];

  const KISSATEN_PHRASES = [
    { ko: '자리에서 종이담배 피울 수 있나요?', ja: '紙巻きタバコは席で吸えますか？', rd: '카미마키 타바코와 세키데 스에마스카?' },
    { ko: '흡연석으로 부탁해요.', ja: '喫煙席をお願いします。', rd: '키츠엔세키오 오네가이시마스' },
    { ko: '재떨이 부탁드려요.', ja: '灰皿をお願いします。', rd: '하이자라오 오네가이시마스' },
    { ko: '잠깐 스케치해도 괜찮을까요?', ja: '少しスケッチしてもいいですか？', rd: '스코시 스케치 시테모 이이데스카?' }
  ];

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function registerTripPhotos() {
    if (typeof tripPhotos === 'undefined') return;
    KISSATEN_SPOTS.forEach((s) => {
      if (!s.photo) return;
      tripPhotos['kis-' + s.id] = {
        src: s.photo,
        width: 960,
        height: 640,
        title: `${s.name} (${s.ja})`,
        caption: `${s.vibe} · ${s.smoke}`,
        source: s.photoSource || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.ja + ' ' + s.addr)}`,
        credit: s.photoCredit || s.ja
      };
    });
  }

  function stars(n) {
    return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
  }

  function bars(n) {
    return '■'.repeat(n) + '□'.repeat(Math.max(0, 5 - n));
  }

  function renderCards() {
    const grid = document.getElementById('kissatenGrid');
    if (!grid) return;
    grid.innerHTML = KISSATEN_SPOTS.map((s, idx) => {
      const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.ja + ' ' + s.addr)}`;
      const isHiddenGem = s.hip >= 5 && s.pop <= 3;
      return `
        <article class="kis-card" id="kis-${s.id}" data-day="${s.day}" data-mini-query="${esc(s.ja + ' ' + s.addr)}" data-mini-name="${esc(s.name)}" data-mini-note="${esc(s.area + ' · ' + s.smoke.split(' (')[0])}" data-lat="${s.lat}" data-lng="${s.lng}">
          ${s.photo ? `
            <div class="kis-photo-wrap">
              <button type="button" class="kis-photo-btn" data-photo="kis-${s.id}" aria-label="${esc(s.name)} 사진 크게 보기">
                <img src="${esc(s.photo)}" alt="${esc(s.name)} 매장 분위기 사진" ${idx < 4 ? '' : 'loading="lazy"'} decoding="async" />
                <span class="kis-photo-credit">${esc(s.photoCredit || '')} ⤢</span>
              </button>
              <span class="kis-tier">${esc(s.tier)}</span>
              <span class="kis-day-pill">${esc(s.dayLabel)}</span>
            </div>
          ` : `
            <div class="kis-top">
              <span class="kis-tier">${esc(s.tier)}</span>
              <span class="kis-day-pill">${esc(s.dayLabel)}</span>
            </div>
          `}
          <div class="kis-body">
            <h3 class="kis-name">${esc(s.name)} <small>${esc(s.ja)}</small></h3>
            <p class="kis-area">📍 ${esc(s.area)} · <span>${esc(s.vibe)}</span></p>
            <div class="kis-badges">
              <span class="kis-smoke">🚬 ${esc(s.smoke)}</span>
              <span class="kis-sketch" title="스케치 쾌적도">✏️ 스케치 ${stars(s.sketch)}</span>
            </div>
            <div class="gamdo-inline" aria-label="로컬 ${s.hip}/5, 유명도 ${s.pop}/5">
              <span class="gamdo-pill is-hip">로컬 <b>${s.hip}/5</b> <i aria-hidden="true">${bars(s.hip)}</i></span>
              <span class="gamdo-pill is-pop">유명도 <b>${s.pop}/5</b> <i aria-hidden="true">${bars(s.pop)}</i></span>
              <span class="gamdo-verdict ${isHiddenGem ? 'is-gem' : ''}">${isHiddenGem ? '🔥 숨은 보석' : s.pop >= 4 ? '⚡ 레전드 인기' : '✨ 로컬 픽'}</span>
            </div>
            <p class="kis-why">${esc(s.why)}</p>
            <div class="kis-meta">
              <div><b>🚶 동선</b> ${esc(s.walk)}</div>
              <div><b>☕ 추천</b> ${esc(s.menu.join(' · '))}</div>
              <div><b>🕒 영업</b> ${esc(s.hours)}</div>
            </div>
            <div class="kis-actions">
              <button type="button" class="kis-btn is-radar" data-kis-radar="${esc(s.id)}">🎯 도쿄 지도 위치</button>
              <a class="kis-btn is-primary" href="${mapUrl}" target="_blank" rel="noopener">구글 지도 ↗</a>
              <button type="button" class="kis-btn" data-kis-day="${s.day}">이 날 일정 →</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-kis-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = Number(btn.dataset.kisDay);
        if (typeof setMapDay === 'function') setMapDay(d);
        document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    grid.querySelectorAll('[data-kis-radar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = KISSATEN_SPOTS.find((x) => x.id === btn.dataset.kisRadar);
        if (!s) return;
        if (typeof window.showOnTokyoRadar === 'function') {
          window.showOnTokyoRadar({
            lat: s.lat,
            lng: s.lng,
            title: s.name,
            note: `${s.area} · ${s.smoke.split(' (')[0]}`,
            query: `${s.ja} ${s.addr}`,
            di: s.day,
            openMobile: true
          });
        }
      });
    });
  }

  function showPhraseCard(p) {
    const overlay = document.createElement('div');
    overlay.className = 'qol-taxi';
    overlay.innerHTML = `<div class="qol-taxi-card" role="dialog" aria-label="킷사텐 일본어 카드">
      <p class="qol-taxi-ask">${esc(p.ko)}</p>
      <p class="qol-taxi-name" lang="ja">${esc(p.ja)}</p>
      <p class="qol-taxi-tel">${esc(p.rd)}</p>
      <button type="button">닫기</button>
    </div>`;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.tagName === 'BUTTON') overlay.remove();
    });
    document.body.appendChild(overlay);
  }

  function mount() {
    registerTripPhotos();
    const host = document.getElementById('kissatenGuide');
    if (!host) return;

    host.innerHTML = `
      <p class="kis-why">흡연 킷사텐과 그림 그리기는 1/1 오후 한 번만. 여권(만 20세 이상 확인)과 작은 스케치북을 챙겨요.</p>

      <div class="kis-phrases">
        <div class="kis-phrases-head">
          <strong>🗣️ 킷사텐 들어가자마자 쓰는 일본어</strong>
          <span>누르면 크게 보기</span>
        </div>
        <div class="kis-phrase-row">
          ${KISSATEN_PHRASES.map((p, i) => `
            <button type="button" class="kis-phrase-btn" data-kis-phrase="${i}">
              <b>${esc(p.ko)}</b>
              <span lang="ja">${esc(p.ja)}</span>
              <small>${esc(p.rd)}</small>
            </button>
          `).join('')}
        </div>
      </div>

      <div id="kissatenGrid" class="kis-grid"></div>
    `;


    host.querySelectorAll('[data-kis-phrase]').forEach((btn) => {
      btn.addEventListener('click', () => showPhraseCard(KISSATEN_PHRASES[Number(btn.dataset.kisPhrase)]));
    });

    renderCards();
  }

  window.KISSATEN_SPOTS = KISSATEN_SPOTS;
  window.KISSATEN_PHRASES = KISSATEN_PHRASES;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  if (typeof window.addEventListener === 'function') window.addEventListener('load', registerTripPhotos, { once: true });
})();
