/*
 * kissaten-guide.js — 흡연되는 킷사텐에서 담배 피우며 그림 그리기 가이드
 *
 * 전석 지류흡연(紙タバコOK) 또는 완전 분연 흡연석에서 자리 흡연이 확인된
 * 도쿄 고감도 쇼와 순킷사 10곳을 숙소(APA 구라마에 / 료칸 카모가와)와
 * 일자별 도보 동선에 맞춰 큐레이션했습니다.
 */
(function () {
  'use strict';

  const DAY_TAGS = [
    { key: 'all', label: '전체 10곳' },
    { key: 'hotel', label: '🏨 숙소 도보권' },
    { key: '0', label: '12/30 진보초·구라마에' },
    { key: '1', label: '12/31 코미케 뒤' },
    { key: '2', label: '1/1 우에노·동쪽' },
    { key: '3', label: '1/2 시모키타·시부야' },
    { key: '4', label: '1/3 아사쿠사' }
  ];

  const SPOTS = [
    {
      id: 'trois-chambres',
      name: '카페 트로와 샹브르',
      ja: 'CAFE TROIS CHAMBRES',
      area: '시모키타자와 · 역 도보 4분',
      day: 3,
      nearHotel: false,
      best: true,
      smoke: '전석 지류흡연 OK (紙タバコ可 · 20세 미만 불가)',
      sketch: 5,
      vibe: '1980년 창업 · 앤틱 우드 · 간접조명 · 최고의 스케치 스폿',
      hours: '09:30–20:00 (기본 무휴 · 연말연시 변동 확인)',
      walk: '1/2 시모키타자와 BONUS TRACK·빈티지 골목에서 도보 4분',
      menu: ['넬드립 블렌드 커피 (ブレンド)', '레어 / 베이크드 치즈케이크 (チーズケーキ)', '니블렌드·오레 그라세'],
      why: '홍대·연남 감성 도쿄 끝판왕. 따뜻한 간접조명과 넓은 나무 테이블, 진한 넬드립 커피 향 속에서 담배 피우며 그림 그리기에 이만한 곳이 없어요.',
      addr: '東京都世田谷区代沢5-36-14 2F',
      holiday: '1/2 신년 단축영업·휴무 여부는 당일 구글 지도 확인.'
    },
    {
      id: 'coffee-rai',
      name: 'Coffee Shop らい (라이)',
      ja: 'コーヒーショップ らい',
      area: '구라마에 · APA 호텔 도보 6분',
      day: 0,
      nearHotel: true,
      best: true,
      smoke: '전석 지류흡연 OK (紙タバコ可)',
      sketch: 5,
      vibe: '스테인드글라스 · 반지하/2층 비밀기지 쇼와 순킷사',
      hours: '평일 09:00–14:00 / 17:00–24:00 · 토 17:00–24:00 (일·공휴일 휴무)',
      walk: 'APA 호텔 구라마에키타에서 도보 6분 · 12/30 밤 or 12/31 아침!',
      menu: ['블렌드 커피', '쇼와 나폴리탄 (ナポリタン)', '밤 바 타임 위스키·맥주'],
      why: '숙소에서 6분 거리의 비밀기지 같은 스테인드글라스 킷사텐! 낮엔 모닝 커피, 밤엔 바 분위기로 바뀌어 첫날 밤 한 개비 피우며 스케치하기 완벽해요.',
      addr: '東京都台東区三筋2-24-10',
      holiday: '개인 노포라 12/31–1/3 휴무 가능성 높음 → 12/30(수) 방문 추천!'
    },
    {
      id: 'smoco-asakusa',
      name: 'SMOCO SMOKING & COFFEE BAR',
      ja: 'スモコ 浅草',
      area: '아사쿠사 가미나리몬 · 료칸 6분 · APA 9분',
      day: 4,
      nearHotel: true,
      best: true,
      smoke: '전석 지류·전자흡연 OK (紙タバコ可)',
      sketch: 5,
      vibe: '모던 무드 · 콘센트 완비 · 새벽 2:30까지 심야 오픈',
      hours: '월–토 10:00–26:30 / 일·공휴일 10:00–23:30',
      walk: '료칸 카모가와 도보 6분 · APA 호텔 도보 9분 · 매일 밤 보험 카드!',
      menu: ['핸드드립 / 라테', '하이볼 · 크래프트 맥주 (밤)', '가벼운 바 스낵'],
      why: '연말연시 개인 노포가 닫았을 때 가장 든든한 숙소 앞 흡연 아지트. 테이블이 넉넉하고 조명도 밝아 료칸 전세탕 뒤 밤 스케치나 마지막 날 아침 마무리에 최고!',
      addr: '東京都台東区雷門2-19-11',
      holiday: '연중 거의 오픈하나 1/1 단축영업 여부는 방문 전 확인.'
    },
    {
      id: 'kanda-brasil',
      name: '간다 브라질',
      ja: '神田伯剌西爾',
      area: '진보초 고서점 거리 · 12/30 도보 루트',
      day: 0,
      nearHotel: false,
      best: true,
      smoke: '완전 분연 흡연석 지류흡연 OK (喫煙席 紙タバコ可)',
      sketch: 5,
      vibe: '1972년 지하 목조 공간 · 직화 로스팅 · 문학 감성',
      hours: '월–토 11:00–21:00 / 일·공휴일 11:00–19:00',
      walk: '12/30 교에이도·고서점 거리에서 도보 3분',
      menu: ['간다 블렌드 (神田ぶれんど)', '수제 치즈케이크 / 초코케이크', '윈나 커피'],
      why: '고서점 거리 지하로 내려가면 펼쳐지는 어둡고 중후한 목조 공간. 입구에서 "喫煙席(흡연석)"을 고르면 책·스케치북 펼치기 가장 좋은 문인 분위기가 나와요.',
      addr: '東京都千代田区神田神保町1-7 小宮山ビルB1F',
      holiday: '12/30 연말 단축영업 여부 구글 지도 확인.'
    },
    {
      id: 'kissa-newlight',
      name: '킷사 뉴라이트',
      ja: '喫茶 ニューライト',
      area: '아사쿠사 · 료칸 카모가와 도보 2분',
      day: 4,
      nearHotel: true,
      best: false,
      smoke: '전석 지류흡연 OK (紙タバコ可)',
      sketch: 4,
      vibe: '시타마치 로컬 순킷사 · 로큰롤 포스터 · 찐 쇼와 무드',
      hours: '대략 09:00–17:30 (변동 가능 · 기본 무휴)',
      walk: '1/3 료칸 카모가와 체크아웃하고 걸어서 딱 2분!',
      menu: ['모닝 토스트 세트', '아이스 커피 / 밀크티', '쇼와 크림소다'],
      why: '료칸 코앞 골목에 숨은 진짜 동네 킷사텐. 야자와 에이키치 포스터와 낡은 가죽 의자 감성이 홍대 인디 록 취향과 의외로 찰떡이에요.',
      addr: '東京都台東区浅草1-33-4',
      holiday: '개인 노포라 1/3 휴무 시 도보 4분 더 걸어 SMOCO로 바로 이동!'
    },
    {
      id: 'galant-ueno',
      name: 'Coffee Shop 갤런',
      ja: 'コーヒーショップ ギャラン',
      area: '우에노 · 박물관 도보 10분 · 1/1 추천',
      day: 2,
      nearHotel: false,
      best: true,
      smoke: '전석 지류흡연 OK (紙タバコ可)',
      sketch: 4,
      vibe: '1977년 쇼와 네온 · 벨벳 소파 · 가요곡 BGM · 1/1 개점 확률 높음',
      hours: '08:00–22:30 (연중무휴 베이스 · 정월 단축 확인)',
      walk: '1/1 우에노 법륭사보물관 관람 후 도보 10분 → 오에도선 4분 귀가',
      menu: ['초록 크림소다 (クリームソーダ)', '과일 파르페 · 나폴리탄', '아메리칸 커피'],
      why: '일본 드라마·화보에 매번 나오는 쇼와 킷사텐의 아이콘! 연중무휴라 1월 1일에도 열 확률이 높고, 화려한 네온과 파르페를 스케치 소재로 삼기 최고예요.',
      addr: '東京都台東区上野6-14-4',
      holiday: '1/1 정월은 줄이 있을 수 있어요 — 피크엔 60–90분 내로 매너 있게.'
    },
    {
      id: 'ginza-ranzu',
      name: '긴자 란즈 본점',
      ja: '銀座 和蘭豆 本店',
      area: '긴자 7초메 · 신바시역 도보 6분 · 12/31 추천',
      day: 1,
      nearHotel: false,
      best: false,
      smoke: '전석 지류흡연 OK (紙タバコ可)',
      sketch: 4,
      vibe: '1972년 어른의 긴자 순킷사 · 넬드립 · 묵직한 우드 인테리어',
      hours: '11:00–22:30 (주말·연말 변동 확인)',
      walk: '12/31 코미케 뒤 유리카모메 신바시 하차 → 도보 6분 (아키하바라점도 전석 흡연!)',
      menu: ['명물 넬드립 아이스커피 (アイスコーヒー)', '수제 시폰케이크', '로스트 비프 샌드'],
      why: '코미케 전시장의 소음에서 벗어나 단숨에 차분한 1970년대 긴자로 타임슬립! 두툼한 가죽 의자에서 다리 풀며 담배 피우고 오늘 산 동인지·인상을 스케치해요.',
      addr: '東京都中央区銀座7-3-13 1F',
      holiday: '12/31 단축·휴무 시 신바시역 앞 뉴신바시빌딩 3F 카트레아(전석 흡연) 확인.'
    },
    {
      id: 'kissa-kojo',
      name: '킷사 코조 (古城)',
      ja: '喫茶 古城',
      area: '히가시우에노 · APA 호텔 도보 15분',
      day: 0,
      nearHotel: true,
      best: false,
      smoke: '전석 지류흡연 OK (紙タバコ可)',
      sketch: 4,
      vibe: '지하 유럽 궁전 · 초대형 스테인드글라스 · 샹들리에',
      hours: '월–토 09:00–18:00 (일·공휴일 휴무)',
      walk: '12/30(수) APA 호텔에서 도보 15분 또는 오에도선 1정거장',
      menu: ['블렌드 커피', '두툼한 피자 토스트 / 믹스 샌드', '크림소다'],
      why: '계단을 내려가면 거대한 스테인드글라스 벽화가 반기는 도쿄 최고 비주얼의 고성(古城) 킷사텐. 정월엔 쉬므로 12/30(수) 낮에 틈이 나면 노려볼 숨은 카드!',
      addr: '東京都台東区東上野3-39-10 光和ビルB1F',
      holiday: '일·공휴일 및 12/31–1/3 휴무 가능성 높음 → 12/30 추천.'
    },
    {
      id: 'charmant-shibuya',
      name: '커피전문점 샤르망 본점',
      ja: '珈琲専門店 シャルマン 本店',
      area: '오쿠시부야 · 쇼토 · FUGLEN 도보 6분',
      day: 3,
      nearHotel: false,
      best: false,
      smoke: '전석 지류흡연 OK (紙タバコ可)',
      sketch: 4,
      vibe: '시부야 번화가 옆 고요한 쇼와 순킷사 · 단골 아지트',
      hours: '평소 08:30–20:00 (일 휴무 · 연초 영업 확인)',
      walk: '1/2 오쿠시부야·하라주쿠 코스 선택 시 완벽한 스케치 쉼터',
      menu: ['사이폰 / 핸드드립 커피', '치즈 토스트', '카페오레'],
      why: '1/2에 하라주쿠·오쿠시부야 위주로 걷는 날, 시모키타 트로와 샹브르 대신 바로 들를 수 있는 오쿠시부야 전석 흡연 순킷사예요.',
      addr: '東京都渋谷区松濤1-29-3',
      holiday: '1/2 신년 휴무 여부 당일 구글 지도 확인.'
    },
    {
      id: 'coffee-kayo',
      name: 'COFFEE 카요 (カヨ)',
      ja: 'コーヒー カヨ',
      area: '몬젠나카초 · 기요스미에서 1정거장',
      day: 2,
      nearHotel: false,
      best: false,
      smoke: '전석 지류흡연 OK (紙タバコ可)',
      sketch: 4,
      vibe: '만화책·낮은 카운터·단단한 쇼와 푸딩',
      hours: '평소 낮–저녁 (연초 휴무 확인 필요)',
      walk: '1/1 기요스미시라카와에서 오에도선 1정거장(2분) 또는 도보 12분',
      menu: ['단단한 수제 푸딩 (プリン)', '커피 / 크림소다', '쇼와 필라프'],
      why: '트렌디한 기요스미 카페들이 전부 금연일 때, 바로 한 정거장 아래 몬젠나카초에 숨어 있는 찐 로컬 흡연 순킷사. 단단한 푸딩과 만화책 감성이 최고!',
      addr: '東京都江東区富岡1-7-5',
      holiday: '개인 노포라 1/1 휴무일 수 있어요 — 열려 있을 때만 가볍게.'
    }
  ];

  const PHRASES = [
    { ko: '자리에서 종이담배 피울 수 있나요?', ja: '紙巻きタバコは席で吸えますか？', rd: '카미마키 타바코와 세키데 스에마스카?' },
    { ko: '흡연석으로 부탁해요.', ja: '喫煙席をお願いします。', rd: '키츠엔세키오 오네가이시마스.' },
    { ko: '재떨이 하나 주실 수 있나요?', ja: '灰皿をいただけますか？', rd: '하이자라오 이타다케마스카?' },
    { ko: '잠깐 스케치해도 될까요?', ja: '少しスケッチしてもいいですか？', rd: '스코시 스케치 시테모 이이데스카?' }
  ];

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mapUrl = (s) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${s.ja} ${s.addr}`);
  const dayNames = ['12/30 (수)', '12/31 (목)', '1/1 (금)', '1/2 (토)', '1/3 (일)'];

  let activeFilter = 'all';

  function matches(spot) {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'hotel') return spot.nearHotel;
    return String(spot.day) === activeFilter;
  }

  function render() {
    const grid = document.getElementById('kissatenGrid');
    const filters = document.getElementById('kissatenFilters');
    if (!grid || !filters) return;

    filters.innerHTML = DAY_TAGS.map((t) =>
      `<button type="button" class="kis-chip ${activeFilter === t.key ? 'active' : ''}" data-kis-filter="${t.key}" aria-pressed="${activeFilter === t.key}">${esc(t.label)}</button>`
    ).join('');

    const visible = SPOTS.filter(matches);
    grid.innerHTML = visible.map((s) => `
      <article class="kis-card${s.best ? ' is-best' : ''}" id="kis-${esc(s.id)}" data-mini-query="${esc(s.ja + ' ' + s.addr)}" data-mini-name="${esc(s.name)}" data-mini-note="${esc(s.area)}">
        <div class="kis-card-top">
          <span class="kis-badge-smoke">🚬 ${esc(s.smoke.split(' (')[0])}</span>
          <span class="kis-badge-day">${esc(dayNames[s.day])}${s.nearHotel ? ' · 숙소권' : ''}</span>
        </div>
        <div class="kis-title-row">
          <h3>${esc(s.name)}</h3>
          <span class="kis-ja" lang="ja">${esc(s.ja)}</span>
        </div>
        <div class="kis-meta">
          <span>📍 ${esc(s.area)}</span>
          <span class="kis-sketch-score" title="스케치 쾌적도">✏️ 스케치 ${'★'.repeat(s.sketch)}${'☆'.repeat(5 - s.sketch)}</span>
        </div>
        <p class="kis-vibe">${esc(s.vibe)}</p>
        <p class="kis-why">${esc(s.why)}</p>
        <div class="kis-walk">🚶 <b>동선</b> · ${esc(s.walk)}</div>
        <div class="kis-menu">
          <strong>추천 주문</strong>
          <ul>${s.menu.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        </div>
        <div class="kis-hours"><b>영업</b> ${esc(s.hours)} · <span class="kis-hol">${esc(s.holiday)}</span></div>
        <div class="kis-actions">
          <a class="kis-map-btn" href="${mapUrl(s)}" target="_blank" rel="noopener">구글 지도 열기 ↗</a>
          <button type="button" class="kis-jump-day" data-kis-day="${s.day}">이 날 일정 보기 →</button>
        </div>
      </article>
    `).join('');

    filters.querySelectorAll('[data-kis-filter]').forEach((btn) => {
      btn.onclick = () => {
        activeFilter = btn.dataset.kisFilter;
        render();
      };
    });

    grid.querySelectorAll('[data-kis-day]').forEach((btn) => {
      btn.onclick = () => {
        const d = Number(btn.dataset.kisDay);
        if (typeof setMapDay === 'function') setMapDay(d);
        document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
  }

  function mount() {
    const root = document.getElementById('kissatenGuide');
    if (!root) return;
    root.innerHTML = `
      <div class="kis-banner">
        <div class="kis-banner-copy">
          <span class="kis-kicker">WISHLIST #01 // 喫煙可能 喫茶店 &amp; SKETCH</span>
          <h3>“일본 가서 꼭 하고 싶은 거: 흡연되는 킷사텐 가서 담배 피우면서 그림 그리기”</h3>
          <p>도쿄는 2020년 이후 대부분 금연이거나 전자담배 전용이에요. <strong>실제 자리에서 종이담배(紙タバコ)를 피우며</strong> 미니 스케치북을 펼칠 수 있는 감도 높은 순킷사만 골라 5일 도보 루프에 딱 맞게 배치했어요.</p>
        </div>
        <div class="kis-kit">
          <h4>✏️ 담배 + 스케치 킷사텐 꿀팁</h4>
          <ul>
            <li><b>여권 지참</b> — 전석 흡연 킷사텐은 일본 법령상 만 20세 미만 출입 금지.</li>
            <li><b>미니 스케치북(A5/B6) + 펜·색연필</b> — 물감·강한 마커 대신 컴팩트하게!</li>
            <li><b>1인 1음료 매너</b> — 오래 머물면 디저트나 한 잔 추가, 점심 피크엔 60–90분.</li>
            <li><b>연말연시 보험</b> — 노포가 닫았을 땐 숙소 6분 <b>SMOCO</b>(새벽 2:30) · 우에노 <b>갤런</b>!</li>
          </ul>
        </div>
      </div>
      <div class="kis-phrases" aria-label="킷사텐 흡연·스케치 일본어">
        <div class="kis-phrases-head">🗣️ 킷사텐 들어가자마자 쓰는 일본어 <span>누르면 크게 보기</span></div>
        <div class="kis-phrase-row">${PHRASES.map((p, i) => `
          <button type="button" class="kis-phrase-pill" data-kis-phrase="${i}">
            <strong>${esc(p.ko)}</strong>
            <span lang="ja">${esc(p.ja)}</span>
            <small>${esc(p.rd)}</small>
          </button>`).join('')}
        </div>
      </div>
      <div class="kis-filters" id="kissatenFilters" role="group" aria-label="킷사텐 동선 필터"></div>
      <div class="kis-grid" id="kissatenGrid"></div>
    `;

    root.querySelectorAll('[data-kis-phrase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = PHRASES[Number(btn.dataset.kisPhrase)];
        const overlay = document.createElement('div');
        overlay.className = 'qol-taxi';
        overlay.innerHTML = `<div class="qol-taxi-card" role="dialog" aria-label="직원에게 보여줄 일본어">
          <p class="qol-taxi-ask">${esc(p.ko)}</p>
          <p class="qol-taxi-name" lang="ja">${esc(p.ja)}</p>
          <p class="qol-taxi-tel">${esc(p.rd)}</p>
          <button type="button">닫기</button></div>`;
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay || e.target.tagName === 'BUTTON') overlay.remove();
        });
        document.body.appendChild(overlay);
      });
    });

    render();
  }

  window.KISSATEN_SPOTS = SPOTS;
  window.KISSATEN_PHRASES = PHRASES;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
