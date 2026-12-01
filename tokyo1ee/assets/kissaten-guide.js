/*
 * kissaten-guide.js — 동경의 1순위 위시리스트: "흡연되는 킷사텐에서 담배 피우며 그림 그리기"
 *
 * 전석 지류흡연(紙タバコ) 또는 완전 분연 흡연석에서 종이담배가 가능한 순킷사 10곳.
 * 실제 매장 사진(로컬 assets/photos/) + 라이트박스 확대 + 인라인 감도/유명도 + 도쿄 전체 레이더 연동.
 */
(function () {
  'use strict';

  const KISSATEN_SPOTS = [
    {
      id: 'trois-chambres',
      day: 3,
      dayLabel: '1/2 (토) · 시모키타자와',
      tier: 'BEST #1 · 홍대 감도 원픽',
      name: '카페 트로와 샹브르',
      ja: 'CAFE TROIS CHAMBRES',
      area: '시모키타자와 · 역 도보 4분',
      smoke: '전석 지류흡연 OK (紙タバコ可 · 20세 미만 출입불가)',
      sketch: 5,
      hip: 5,
      pop: 3,
      vibe: '1980년 창업 · 앤틱 조명 · 나무 테이블 · 넬드립',
      why: '홍대·연남 감성 도쿄 끝판왕. 따뜻한 간접조명과 넓은 나무 테이블, 진한 넬드립 커피 향 속에서 담배 피우며 그림 그리기에 이만한 곳이 없어요.',
      walk: '1/2 BONUS TRACK에서 도보 5분 — 시모키타 산책 하이라이트.',
      hours: '10:00–22:00 (부정기·연초 단축영업 확인)',
      menu: ['ニレ・ブレンド (니레 블렌드)', 'レアチーズケーキ (레어 치즈케이크)'],
      addr: '東京都世田谷区代沢5-36-14 2F',
      lat: 35.6604,
      lng: 139.6673,
      photo: 'assets/photos/kissaten-trois-chambres.jpg',
      photoCredit: 'さんたつ by 散歩の達人',
      photoSource: 'https://san-tatsu.jp/articles/237960/'
    },
    {
      id: 'kuramae-rai',
      day: 0,
      dayLabel: '12/30 (수) · 구라마에 밤',
      tier: 'HOTEL 8분 · 비밀기지',
      name: 'Coffee Shop らい (라이)',
      ja: 'コーヒーショップ らい',
      area: '구라마에·미스지 · APA 도보 8분',
      smoke: '전석 지류흡연 OK (紙タバコ可 · 만 20세+)',
      sketch: 5,
      hip: 5,
      pop: 1,
      vibe: '1962년 창업 · 스테인드글라스 · 재즈 바이닐 · 밤엔 바',
      why: '숙소 근처 비밀기지 같은 스테인드글라스 순킷사! 낮엔 펠리칸 식빵 토스트와 커피, 밤엔 재즈 바이닐과 술이 흐르는 바로 바뀌어 첫날 밤 스케치하기 완벽해요.',
      walk: 'APA 호텔에서 서쪽 도보 8분 · 구라마에 와인 뒤 도보 귀가 코스.',
      hours: '낮 09:00–17:00 / 밤 바 17:00–24:00 (연말 영업 확인)',
      menu: ['ブレンドコーヒー (블렌드)', 'ペリカントースト (펠리칸 토스트)'],
      addr: '東京都台東区三筋2-24-10',
      lat: 35.7044,
      lng: 139.7866,
      photo: 'assets/photos/kissaten-kuramae-rai.jpg',
      photoCredit: 'かもめと街',
      photoSource: 'https://www.kamometomachi.com/kissa-rai'
    },
    {
      id: 'smoco-asakusa',
      day: 4,
      dayLabel: '1/2 밤 · 1/3 아침 · 아사쿠사',
      tier: '연말연시 보험 · 새벽 2:30',
      name: 'SMOCO SMOKING & COFFEE BAR',
      ja: 'スモコ 浅草',
      area: '아사쿠사 가미나리몬 · 료칸 6분 · APA 8분',
      smoke: '전석 지류·전자흡연 OK (紙タバコ可 · 2F 18석)',
      sketch: 5,
      hip: 4,
      pop: 2,
      vibe: '2층 소파 테이블 · 콘센트·Wi-Fi · 심야 흡연 아지트',
      why: '연말연시 개인 노포가 닫았을 때 가장 든든한 숙소 앞 흡연 아지트. 2층 테이블이 넉넉하고 조명이 밝아 료칸 전세탕 뒤 밤 스케치나 마지막 날 아침 마무리에 최고!',
      walk: '료칸 카모가와 도보 6분 · APA 호텔 도보 8분.',
      hours: '10:00–26:30 (새벽 2:30까지 · 연말연시 확인)',
      menu: ['ドリップコーヒー (드립 커피)', '浅草レモン茶ワー (아사쿠사 레몬차와)'],
      addr: '東京都台東区雷門2-19-11',
      lat: 35.7104,
      lng: 139.7936,
      photo: 'assets/photos/kissaten-smoco-asakusa.jpg',
      photoCredit: 'SMOCO 공식 사이트',
      photoSource: 'https://smoco.jp/'
    },
    {
      id: 'kanda-brazil',
      day: 0,
      dayLabel: '12/30 (수) · 진보초',
      tier: '12/30 메인 · 문인 아지트',
      name: '간다 브라질',
      ja: '神田伯剌西爾',
      area: '진보초 고서점 거리 · A7 도보 2분',
      smoke: '완전 분연 흡연석 지류흡연 OK (紙タバコ可)',
      sketch: 5,
      hip: 5,
      pop: 3,
      vibe: '1972년 지하 목조 · 민예 인테리어 · 직화 로스팅',
      why: '고서점 거리 지하로 내려가면 펼쳐지는 어둡고 중후한 목조 공간. 입구에서 "喫煙席(흡연석)"을 고르면 책·스케치북 펼치기 가장 좋은 문인 분위기가 나와요.',
      walk: '12/30 교에이도 카레·고서점 골목에서 도보 2~4분.',
      hours: '11:00–21:00 (일·공휴 ~19:00 · 12/31–1/3 휴무 주의)',
      menu: ['神田ぶれんど (간다 블렌드)', 'レアチーズケーキ (치즈케이크)'],
      addr: '東京都千代田区神田神保町1-7 小宮山ビルB1F',
      lat: 35.6952,
      lng: 139.7588,
      photo: 'assets/photos/kissaten-kanda-brazil.jpg',
      photoCredit: 'CafeSnap',
      photoSource: 'https://cafesnap.me/store/3161/photo/food'
    },
    {
      id: 'newlight-asakusa',
      day: 4,
      dayLabel: '1/3 (일) · 료칸 2분 컷',
      tier: '1/3 아침 · 로큰롤 순킷사',
      name: '킷사 뉴라이트',
      ja: '喫茶 ニューライト',
      area: '아사쿠사 · 료칸 카모가와 도보 2분',
      smoke: '전석 지류흡연 OK (紙タバコ可 · 만 20세+)',
      sketch: 4,
      hip: 5,
      pop: 2,
      vibe: '시타마치 로컬 · 야자와 에이키치 · 클래식 푸딩',
      why: '료칸 체크아웃하고 짐 맡긴 뒤 걸어서 2분! 관광객 거의 없는 아사쿠사 진짜 골목 순킷사에서 푸딩 아 라 모드와 모닝 커피를 두고 여행 마지막 스케치!',
      walk: '료칸 카모가와에서 도보 2분 (휴무면 4분 더 걸어 SMOCO).',
      hours: '09:00–17:00 (비정기 휴무 · 연초 확인)',
      menu: ['モーニングセット (모닝 세트)', 'プリン・ア・ラ・モード (푸딩 아 라 모드)'],
      addr: '東京都台東区浅草1-33-4',
      lat: 35.7124,
      lng: 139.7959,
      photo: 'assets/photos/kissaten-newlight-asakusa.jpg',
      photoCredit: 'note · ヨコモリハナコ',
      photoSource: 'https://note.com/hanako_yokomori/n/ne26e96e92d64'
    },
    {
      id: 'galant-ueno',
      day: 2,
      dayLabel: '1/1 (금) · 우에노',
      tier: '1/1 메인 · 연중무휴 쇼와 아이콘',
      name: 'Coffee Shop ギャラン (갤런)',
      ja: 'コーヒーショップ ギャラン',
      area: '우에노 · 박물관 도보 10분',
      smoke: '전석 지류흡연 OK (紙タバコ可 · 만 20세+)',
      sketch: 5,
      hip: 5,
      pop: 4,
      vibe: '1977년 쇼와 네온 · 가죽 소파 · 샹들리에 · 가요곡',
      why: '연중무휴 베이스라 1월 1일 정월에도 열릴 확률이 가장 높은 쇼와 레전드! 2층 넓은 테이블과 레트로 샹들리에 아래서 2027년 새해 첫 그림을 그려요.',
      walk: '1/1 법륭사보물관 도보 10분 → 우에노오카치마치역 4분 → 호텔 2정거장.',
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
      id: 'ginza-ranzu',
      day: 1,
      dayLabel: '12/31 (목) · 코미케 귀환길',
      tier: '12/31 추천 · 긴자 쇼와 1972',
      name: '긴자 란즈 본점',
      ja: '銀座 和蘭豆 本店',
      area: '긴자 7초메 · 신바시역 도보 6분',
      smoke: '전석 지류흡연 OK (紙タバコ可)',
      sketch: 5,
      hip: 5,
      pop: 3,
      vibe: '1972년 창업 · 구리 사모바르 · 사이폰 바 · 피카소 판화',
      why: '코미케 끝나고 유리카모메 신바시역에 내렸을 때 가장 우아한 쉼터. 은은한 조명과 반짝이는 유리 사이폰 바 앞에서 지친 다리를 풀며 코미케 인상을 스케치해요.',
      walk: '신바시역 도보 6분 → 아사쿠사선 직통 16분이면 APA 호텔(A2b).',
      hours: '평일 09:00–21:00 / 주말 10:00–19:00 (12/31 확인)',
      menu: ['アイスド・コーヒー (시그니처)', '自家製シフォンケーキ'],
      addr: '東京都中央区銀座7-3-13 1F',
      lat: 35.6708,
      lng: 139.7615,
      photo: 'assets/photos/kissaten-ginza-ranzu.webp',
      photoCredit: '銀座 和蘭豆 공식',
      photoSource: 'https://www.ginzaranzu.com/'
    },
    {
      id: 'kojo-ueno',
      day: 2,
      dayLabel: '1/1·1/3 대안 · 히가시우에노',
      tier: '건축급 인테리어 · 지하 석조 홀',
      name: '킷사 코조 (고성)',
      ja: '喫茶 古城',
      area: '히가시우에노 · 우에노역 도보 4분',
      smoke: '전석 지류흡연 OK (紙タバコ可 · 만 20세+)',
      sketch: 5,
      hip: 5,
      pop: 3,
      vibe: '1963년 지하 석조 동굴 · 대리석 · 스테인드글라스',
      why: '지하 계단을 내려가면 펼쳐지는 암석 벽면, 검은 다이얼 공중전화, 대형 스테인드글라스와 샹들리에! 스케치 소재 그 자체인 우에노 숨은 보석.',
      walk: '갤런이 붐비면 도보 6분 거리(단 일·공휴·연초 휴무 확인 필수).',
      hours: '09:00–20:00 (일·공휴 휴무 · 연말연시 확인)',
      menu: ['ミックスサンド (믹스 샌드위치)', 'ブレンドコーヒー'],
      addr: '東京都台東区東上野3-39-10 光和ビルB1F',
      lat: 35.7127,
      lng: 139.7798,
      photo: 'assets/photos/kissaten-kojo-ueno.jpg',
      photoCredit: 'るるぶ&more.',
      photoSource: 'https://rurubu.jp/andmore/article/21358'
    },
    {
      id: 'charmant-shoto',
      day: 3,
      dayLabel: '1/2 (토) · 오쿠시부야',
      tier: '1/2 오후 보너스 · 오쿠시부야',
      name: '커피전문점 샤르망 본점',
      ja: '珈琲専門店 シャルマン 本店',
      area: '쇼토·오쿠시부야 · 신센역 도보 5분',
      smoke: '전석 지류흡연 OK (紙タバコ可 · 만 20세+)',
      sketch: 4,
      hip: 4,
      pop: 2,
      vibe: '초록 어닝 · 1970년대 목조 · 사이폰 카운터',
      why: '시부야 번화가에서 딱 5분만 들어오면 나오는 고요한 쇼토 골목 노포. 시모키타에서 넘어와 PATH 저녁 전 한 개비 더 피우며 쉬어가기 완벽해요.',
      walk: '1/2 신센역(IN02)에서 도보 5분 · FUGLEN/PATH 가는 길목.',
      hours: '10:00–20:00 (일·공휴·연초 단축 확인)',
      menu: ['サイフォンブレンド (사이폰 블렌드)', 'チーズケーキ'],
      addr: '東京都渋谷区松濤1-29-3',
      lat: 35.6619,
      lng: 139.6937,
      photo: 'assets/photos/kissaten-charmant-shoto.jpg',
      photoCredit: 'レトロ喫茶東京',
      photoSource: 'http://retro-kissa.tokyo/post-1219/'
    },
    {
      id: 'kayo-monnaka',
      day: 2,
      dayLabel: '1/1 (금) · 기요스미 대안',
      tier: '로컬 감도 · 오에도선 1정거장',
      name: 'COFFEE カヨ (카요)',
      ja: 'COFFEE カヨ',
      area: '몬젠나카초 · 기요스미 다음 역',
      smoke: '전석 지류흡연 OK (紙タバコ可 · 만 20세+)',
      sketch: 4,
      hip: 5,
      pop: 2,
      vibe: '창업 60년 · 주황빛 조명 · 만화책 · 단단한 푸딩',
      why: '기요스미시라카와에서 오에도선 딱 1정거장! 주황빛 조명 아래 묵직한 쇼와 단단한 푸딩과 커피를 두고 조용히 그림 그리기 좋은 진짜 로컬 순킷사.',
      walk: '1/1 기요스미 산책 뒤 오에도선 1정거장(2분) — 연초 영업 확인 후 방문.',
      hours: '08:00–17:00 (부정기·연초 휴무 확인)',
      menu: ['固めプリン (단단한 푸딩)', 'ブレンドコーヒー'],
      addr: '東京都江東区富岡1-7-2 猿田ビル1F',
      lat: 35.6718,
      lng: 139.7962,
      photo: 'assets/photos/kissaten-kayo-monnaka.jpg',
      photoCredit: 'るるぶ&more.',
      photoSource: 'https://rurubu.jp/andmore/article/8105'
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

  let activeFilter = 'all';

  function renderCards(filter) {
    const grid = document.getElementById('kissatenGrid');
    if (!grid) return;
    const list = KISSATEN_SPOTS.filter((s) => {
      if (filter === 'all') return true;
      if (filter === 'hotel') return ['kuramae-rai', 'smoco-asakusa', 'newlight-asakusa'].includes(s.id);
      return s.day === Number(filter);
    });

    grid.innerHTML = list.map((s, idx) => {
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
            <div class="gamdo-inline" aria-label="감도 ${s.hip}/5, 유명도 ${s.pop}/5">
              <span class="gamdo-pill is-hip">감도 <b>${s.hip}/5</b> <i aria-hidden="true">${bars(s.hip)}</i></span>
              <span class="gamdo-pill is-pop">유명도 <b>${s.pop}/5</b> <i aria-hidden="true">${bars(s.pop)}</i></span>
              <span class="gamdo-verdict ${isHiddenGem ? 'is-gem' : ''}">${isHiddenGem ? '🔥 숨은 감도' : s.pop >= 4 ? '⚡ 레전드 인기' : '✨ 로컬 픽'}</span>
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
      <div class="kis-banner">
        <div class="kis-banner-copy">
          <div class="kis-banner-tag">WISHLIST #01 // 喫煙可能 喫茶店 &amp; SKETCH</div>
          <h3>“일본 가서 꼭 하고 싶은 거: 흡연되는 킷사텐 가서 담배 피우면서 그림 그리기”</h3>
          <p>도쿄는 2020년 이후 대부분 금연이거나 전자담배 전용이에요. <strong>실제 자리에서 종이담배(紙タバコ)를 피우며</strong> 미니 스케치북을 펼칠 수 있는 감도 높은 순킷사 10곳의 실제 분위기 사진과 동선을 한곳에 모았어요.</p>
        </div>
        <div class="kis-kit">
          <strong>✏️ 담배 + 스케치 킷사텐 꿀팁</strong>
          <ul>
            <li><b>여권 지참</b> — 전석 흡연 킷사텐은 일본 법령상 만 20세 미만 출입 금지.</li>
            <li><b>미니 스케치북(A5/B6) + 펜·색연필</b> — 물감·강한 마커 대신 컴팩트하게!</li>
            <li><b>1인 1음료 매너</b> — 오래 머물면 디저트나 한 잔 추가, 점심 피크엔 60–90분.</li>
            <li><b>연말연시 보험</b> — 노포가 닫았을 땐 숙소 6분 <b>SMOCO</b>(새벽 2:30) · 우에노 <b>갤런</b>!</li>
          </ul>
        </div>
      </div>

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

      <div class="kis-filters" role="group" aria-label="흡연 킷사텐 날짜 필터">
        <button type="button" class="kis-filter active" data-kis-filter="all">전체 10곳</button>
        <button type="button" class="kis-filter" data-kis-filter="hotel">🏨 숙소 도보 2–8분 (3)</button>
        <button type="button" class="kis-filter" data-kis-filter="0">12/30 진보초·구라마에</button>
        <button type="button" class="kis-filter" data-kis-filter="1">12/31 긴자</button>
        <button type="button" class="kis-filter" data-kis-filter="2">1/1 우에노</button>
        <button type="button" class="kis-filter" data-kis-filter="3">1/2 시모키타·오쿠시부야</button>
        <button type="button" class="kis-filter" data-kis-filter="4">1/3 아사쿠사</button>
      </div>

      <div id="kissatenGrid" class="kis-grid"></div>
    `;

    host.querySelectorAll('[data-kis-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.kisFilter;
        host.querySelectorAll('[data-kis-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        renderCards(activeFilter);
      });
    });

    host.querySelectorAll('[data-kis-phrase]').forEach((btn) => {
      btn.addEventListener('click', () => showPhraseCard(KISSATEN_PHRASES[Number(btn.dataset.kisPhrase)]));
    });

    renderCards('all');
  }

  window.KISSATEN_SPOTS = KISSATEN_SPOTS;
  window.KISSATEN_PHRASES = KISSATEN_PHRASES;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  if (typeof window.addEventListener === 'function') window.addEventListener('load', registerTripPhotos, { once: true });
})();
