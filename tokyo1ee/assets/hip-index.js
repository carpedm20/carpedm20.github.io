/*
 * hip-index.js — "유명도 vs 홍대 감도 지수" 비교 섹션
 *
 * PLACES 의 pop(유명도)·hip(감도/힙 지수)은 1–5 주관 점수예요.
 *   pop 5 = 관광객 누구나 아는 곳 · 1 = 로컬·디자이너·크리에이터 위주
 *   hip 5 = 홍대·연남/망원/상수 인디 감성으로 '감도 최상' · 1 = 대중적
 * day: 일정상 가까운 날 (0=12/30 … 4=1/3, 'opt'=선택 코스)
 * inPlan: 새 도보 루프 일정에 직접 반영된 곳
 */
(function () {
  'use strict';

  const DAY_LABEL = ['12/30 진보초·구라마에', '12/31 코미케·아사쿠사', '1/1 우에노·스미다', '1/2 시모키타·오쿠시부야', '1/3 아사쿠사·구라마에', '확장 코스'];
  const dayIndex = (d) => (d === 'opt' ? 5 : d);

  const PLACES = [
    // --- Day 1: 12/30 진보초 & 구라마에 나이트
    { name: '🚬 간다 브라질', ja: '神田伯剌西爾', area: '진보초 고서점 거리 · 지하 1F', day: 0, pop: 3, hip: 5, inPlan: true, why: '1972년 지하 목조 킷사텐. 분연 흡연석 지류흡연 OK, 고서점 산책 뒤 첫 스케치 스폿.', addr: '千代田区神田神保町1-7 小宮山ビルB1F' },
    { name: 'cloudy · 타코 & 내추럴 와인', ja: 'cloudy 蔵前', area: '구라마에 · APA 호텔 도보 8분', day: 0, pop: 2, hip: 5, inPlan: true, why: '2025년 10월 오픈. 공원 앞 카운터에서 즐기는 비스트로 타코와 내추럴 와인.', addr: '台東区蔵前1-4-8' },
    { name: '🚬 Coffee Shop らい', ja: 'コーヒーショップ らい', area: '구라마에 · APA 호텔 도보 6분', day: 0, pop: 1, hip: 5, inPlan: true, why: '스테인드글라스 반지하/2층 비밀기지. 전석 지류흡연 OK, 밤엔 바 타임(17–24시).', addr: '台東区三筋2-24-10' },
    { name: 'KITAZAWA · PASSAGE · ECHO RECORDS', ja: '神保町 古書店・レコード', area: '진보초 스즈란도리 도보 5분 루프', day: 0, pop: 3, hip: 5, inPlan: true, why: '양서·공유독립서점·재즈 바이닐 숍이 촘촘히 붙은 도쿄 지성+인디 골목.', addr: '千代田区神田神保町2-5' },
    { name: 'Dochaku · 고민가 와인 비스트로', ja: 'Dochaku 浅草', area: '니시아사쿠사 · APA 도보 12분', day: 0, pop: 2, hip: 5, inPlan: true, why: '오래된 목조 주택 개조 3층 내추럴 와인 바. 1층 스탠딩·2층 유기농 채소 오븐요리.', addr: '台東区西浅草2-17-11' },

    // --- Day 2: 12/31 코미케 뒤 & 아사쿠사 송년
    { name: '🚬 긴자 란즈 본점', ja: '銀座 和蘭豆 本店', area: '긴자 7초메 · 신바시 도보 6분', day: 1, pop: 3, hip: 5, inPlan: true, why: '1972년 어른의 순킷사, 전석 지류흡연 OK. 코미케 소음 뒤 넬드립 커피와 스케치.', addr: '中央区銀座7-3-13' },
    { name: '가미야 바 · 덴키브란', ja: '神谷バー', area: '아사쿠사 · APA 호텔 도보 10분', day: 1, pop: 4, hip: 5, inPlan: true, why: '1880년 일본 최초의 바. 식권 끊어 덴키브란+생맥주로 맞는 아사쿠사 송년의 밤.', addr: '台東区浅草1-1-1' },
    { name: '나미키 야부소바', ja: '並木藪蕎麦', area: '아사쿠사 가미나리몬 · APA 8분', day: 1, pop: 4, hip: 4, inPlan: true, why: '에도 3대 야부소바 본산. 12/31 오미소카에 따뜻한 사케와 토시코시 소바.', addr: '台東区雷門2-11-9' },

    // --- Day 3: 1/1 스미다강 · 우에노 건축 · 쇼와 킷사텐
    { name: '도쿄국립박물관 법륭사보물관', ja: '法隆寺宝物館', area: '우에노 공원 · 1/1 12:00 개관', day: 2, pop: 3, hip: 5, inPlan: true, why: '다니구치 요시오 설계. 수공간과 트래버틴 빛이 압도적인 정월 건축 성지.', addr: '台東区上野公園13-9' },
    { name: '🚬 Coffee Shop 갤런', ja: 'コーヒーショップ ギャラン', area: '우에노 · 박물관 도보 10분', day: 2, pop: 4, hip: 5, inPlan: true, why: '1977년 네온·벨벳·가요곡 전석 지류흡연 순킷사. 정월 영업 확률 높음!', addr: '台東区上野6-14-4' },
    { name: 'Nui. HOSTEL & BAR LOUNGE', ja: 'ヌイ ホステル', area: '구라마에 · APA 호텔 도보 5분', day: 2, pop: 3, hip: 5, inPlan: true, why: '여행자와 도쿄 로컬이 섞이는 오픈 라운지 바. 1/1 밤에도 가장 힙한 아지트.', addr: '台東区蔵前2-14-13' },
    { name: 'LUCENT COFFEE', ja: 'ルーセントコーヒー', area: '구라마에 · APA 도보 5분', day: 2, pop: 2, hip: 4, inPlan: true, why: '07:30 오픈 라이트 로스트 로스터리. 호텔 바로 앞 아침 커피 루틴.', addr: '台東区寿1-17-12' },

    // --- Day 4: 1/2 시모키타자와 & 오쿠시부야 (홍대 감도 MAX)
    { name: '🚬 카페 트로와 샹브르', ja: 'CAFE TROIS CHAMBRES', area: '시모키타자와 · 역 도보 4분', day: 3, pop: 3, hip: 5, inPlan: true, why: '★ BEST 스케치 스폿. 1980년 앤틱 우드, 전석 지류흡연 OK, 넬드립과 치즈케이크.', addr: '世田谷区代沢5-36-14' },
    { name: '시모키타자와 BONUS TRACK', ja: 'ボーナストラック', area: '시모키타자와 · 시부야에서 4분', day: 3, pop: 3, hip: 5, inPlan: true, why: '선로 위 독립 상점가. 本屋B&B · 일기서점 · pianola records · 가장 홍대·연남 같은 곳.', addr: '世田谷区代田2-36-15' },
    { name: 'CCX kitazawa · NOILL', ja: '下北沢 古着・アーカイブ', area: '시모키타자와 골목', day: 3, pop: 1, hip: 5, inPlan: true, why: '아파트 룸에 숨은 바이어 빈티지(CCX)와 리메이크·모드 빈티지(NOILL). 진짜 아는 사람만.', addr: '世田谷区北沢2-33-11' },
    { name: 'PATH · 도미가야 비스트로', ja: 'PATH 富ヶ谷', area: '오쿠시부야 · FUGLEN 3분', day: 3, pop: 4, hip: 5, inPlan: true, why: '도쿄 크리에이티브 씬의 대표 비스트로 & 내추럴 와인. 료칸 체크인 전 이른 저녁.', addr: '渋谷区富ヶ谷1-44-2' },
    { name: 'SPBS 본점 · FUGLEN · CAMELBACK', ja: '奥渋谷 カルチャー', area: '오쿠시부야 가미야마초·도미가야', day: 3, pop: 3, hip: 5, inPlan: true, why: '편집부 서점, 오슬로 커피&칵테일, 스시 장인 달걀 샌드가 도보 5분 안에!', addr: '渋谷区神山町17-3' },
    { name: '🚬 커피전문점 샤르망 본점', ja: '珈琲専門店 シャルマン 本店', area: '오쿠시부야 · 쇼토', day: 3, pop: 2, hip: 4, inPlan: false, why: '시부야 번화가 바로 옆 고요한 전석 지류흡연 쇼와 순킷사. 오쿠시부야 스케치 쉼터.', addr: '渋谷区松濤1-29-3' },

    // --- Day 5: 1/3 아사쿠사 · 구라마에 크래프트 루프
    { name: '🚬 SMOCO & 喫茶ニューライト', ja: 'スモコ・ニューライト', area: '아사쿠사 · 료칸 도보 2–6분', day: 4, pop: 2, hip: 5, inPlan: true, why: '료칸 코앞 전석 지류흡연 킷사텐 2곳! 새벽 2:30까지 여는 SMOCO + 로큰롤 순킷사 뉴라이트.', addr: '台東区雷門2-19-11' },
    { name: '菓子屋シノノメ · 喫茶半月', ja: '菓子屋シノノメ・喫茶半月', area: '구라마에 · 도보 루프', day: 4, pop: 2, hip: 5, inPlan: true, why: '구라마에 4초메 골목의 시크한 찻집(2023년 우구이스 빌딩 1층으로 이전)과 도보 거리 구움과자점. 제철 슈와 레어 치즈케이크 감도 최상.', addr: '台東区蔵前4-14-11' },
    { name: 'KONCENT · Leaves Coffee Roasters', ja: 'KONCENT・リーブスコーヒー', area: '구라마에 · 스미다강변', day: 4, pop: 3, hip: 4, inPlan: true, why: 'h concept 직영 디자인 잡화 + 다리 건너 통유리 스페셜티 로스터리 산책 루프.', addr: '台東区駒形2-6-10' },

    // --- 확장 코스 (1/2 동네 변경 또는 여유 시)
    { name: 'Kindal 하라주쿠 · SULLEN TOKYO', ja: '原宿・渋谷 アーカイブ', area: '하라주쿠·신난 (1/2 하라주쿠 코스)', day: 'opt', pop: 3, hip: 4, inPlan: false, why: '꼼데·요지·마르지엘라 아카이브 빈티지 집중 코스. 시모키타 대신 선택 가능.', addr: '渋谷区神宮前4-29-3' },
    { name: '고엔지 빈티지 골목 (MOUSE·DECADANCE)', ja: '高円寺 古着', area: '고엔지 · JR 주오선', day: 'opt', pop: 2, hip: 5, inPlan: false, why: '펑크·80s 언더그라운드 빈티지 성지. 시모키타보다 더 거친 홍대 초창기 감성.', addr: '杉並区高円寺南' },
    { name: 'SKAC (twelvebooks · VDS)', ja: 'SKAC 亀有', area: '가메아리 · 동쪽 아트 코스', day: 'opt', pop: 1, hip: 5, inPlan: false, why: '고가 아래 아트북 서점 + 바이닐 리스닝 숍. 진짜 아는 사람만 가는 동쪽 도쿄.', addr: '葛飾区西亀有3-26-4' }
  ];

  const SORTS = {
    hip:    { label: '감도 높은 순',   fn: (a, b) => b.hip - a.hip || a.pop - b.pop },
    hidden: { label: '숨은 로컬 순',   fn: (a, b) => (b.hip - b.pop) - (a.hip - a.pop) || b.hip - a.hip },
    day:    { label: '날짜·동선 순',   fn: (a, b) => dayIndex(a.day) - dayIndex(b.day) || b.hip - a.hip },
    pop:    { label: '유명한 순',      fn: (a, b) => b.pop - a.pop || b.hip - a.hip }
  };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mapLink = (p) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.addr || `${p.ja} ${p.area} Tokyo`);
  const bar = (label, value, cls) => `<div class="hip-bar ${cls}"><span class="hip-bar-label">${label}</span><span class="hip-track"><span class="hip-fill" style="width:${value * 20}%"></span></span><b>${value}</b></div>`;

  let sortKey = 'hip';
  let onlyNew = false;

  function render() {
    const root = document.getElementById('hipList');
    if (!root) return;
    const items = PLACES.filter((p) => !onlyNew || !p.inPlan).slice().sort(SORTS[sortKey].fn);
    root.innerHTML = items.map((p) => `<li class="hip-item${p.inPlan ? ' in-plan' : ''}" data-mini-query="${esc(p.addr || p.ja)}" data-mini-name="${esc(p.name)}" data-mini-note="${esc(p.area)}">
      <div class="hip-head"><strong>${esc(p.name)}</strong><span class="hip-ja">${esc(p.ja)}</span>
        <span class="hip-tag">${p.inPlan ? '일정 반영됨' : '확장 옵션'}</span><span class="hip-day">${esc(DAY_LABEL[dayIndex(p.day)])}</span></div>
      <div class="hip-area">${esc(p.area)}</div>
      <div class="hip-bars">${bar('유명도', p.pop, 'pop')}${bar('감도·힙', p.hip, 'hip')}</div>
      <p class="hip-why">${esc(p.why)} <a href="${mapLink(p)}" target="_blank" rel="noopener">지도 ↗</a></p>
    </li>`).join('');
    document.querySelectorAll('[data-hip-sort]').forEach((b) => b.classList.toggle('active', b.dataset.hipSort === sortKey));
    const t = document.querySelector('[data-hip-new]');
    if (t) t.classList.toggle('active', onlyNew);
  }

  // Inline Gamdo vs Popularity lookup for any place card across the site!
  const INLINE_SCORES = [
    { match: /트로와|trois|トロワ/i, hip: 5, pop: 3 },
    { match: /간다 브라질|神田伯剌西爾/i, hip: 5, pop: 3 },
    { match: /coffee shop らい|らい|라이/i, hip: 5, pop: 1 },
    { match: /smoco|スモコ/i, hip: 4, pop: 2 },
    { match: /뉴라이트|ニューライト/i, hip: 5, pop: 2 },
    { match: /갤런|ギャラン/i, hip: 5, pop: 4 },
    { match: /긴자 란즈|和蘭豆/i, hip: 5, pop: 3 },
    { match: /코조|古城/i, hip: 5, pop: 3 },
    { match: /샤르망|シャルマン/i, hip: 4, pop: 2 },
    { match: /카요|カヨ/i, hip: 5, pop: 2 },
    { match: /교에이도|共栄堂/i, hip: 5, pop: 4 },
    { match: /마츠야|まつや/i, hip: 4, pop: 4 },
    { match: /cloudy/i, hip: 5, pop: 2 },
    { match: /dochaku|ドチャク/i, hip: 5, pop: 2 },
    { match: /nui\./i, hip: 5, pop: 3 },
    { match: /가미야|神谷バー/i, hip: 5, pop: 4 },
    { match: /나미키|並木藪/i, hip: 4, pop: 4 },
    { match: /madei|마데이/i, hip: 4, pop: 2 },
    { match: /몬블랑|モンブラン/i, hip: 4, pop: 4 },
    { match: /harmony|하모니/i, hip: 3, pop: 3 },
    { match: /dialogue|디아로그/i, hip: 5, pop: 3 },
    { match: /\bpath\b|패스.*도미가야|도미가야.*path/i, hip: 5, pop: 4 },
    { match: /라 소피타|soffitta/i, hip: 4, pop: 3 },
    { match: /cheese stand|치즈 스탠드/i, hip: 4, pop: 3 },
    { match: /유와에루|結わえる/i, hip: 4, pop: 3 },
    { match: /스기타|すぎ田/i, hip: 5, pop: 4 },
    { match: /법륭사보물관|法隆寺/i, hip: 5, pop: 3 },
    { match: /문화관광센터|구마 겐고/i, hip: 4, pop: 4 },
    { match: /bonus track|本屋b&b|日記屋|pianola/i, hip: 5, pop: 3 },
    { match: /ccx|noill|new york joe|jet set/i, hip: 5, pop: 2 },
    { match: /fuglen|spbs|camelback|monocle/i, hip: 5, pop: 3 },
    { match: /kitazawa|passage|echo records|donato/i, hip: 5, pop: 2 },
    { match: /koncent|半月|シノノメ|leaves coffee|lucent/i, hip: 5, pop: 2 },
    { match: /kindal|ragtag|berberjin|sullen|archive/i, hip: 4, pop: 3 },
    { match: /yoke|niceness|bullpen|ella records|skac|cow books|salt and pepper/i, hip: 5, pop: 2 }
  ];

  const bars = (n) => '■'.repeat(n) + '□'.repeat(Math.max(0, 5 - n));

  function lookupGamdo(text) {
    if (!text) return null;
    for (const row of INLINE_SCORES) {
      if (row.match.test(text)) return row;
    }
    return null;
  }

  function gamdoHtml(score) {
    const isGem = score.hip >= 5 && score.pop <= 3;
    const verdict = isGem ? '🔥 숨은 감도' : score.hip >= 5 && score.pop >= 4 ? '⚡ 레전드 인기' : score.hip >= 4 && score.pop <= 2 ? '✨ 로컬 픽' : '⭐ 추천';
    return `<div class="gamdo-inline" data-gamdo-badge="1" aria-label="감도 ${score.hip}/5, 유명도 ${score.pop}/5">
      <span class="gamdo-pill is-hip">감도 <b>${score.hip}/5</b> <i aria-hidden="true">${bars(score.hip)}</i></span>
      <span class="gamdo-pill is-pop">유명도 <b>${score.pop}/5</b> <i aria-hidden="true">${bars(score.pop)}</i></span>
      <span class="gamdo-verdict ${isGem ? 'is-gem' : ''}">${verdict}</span>
    </div>`;
  }

  function injectInlineGamdo() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    // 1. Restaurant cards
    document.querySelectorAll('.restaurant-card').forEach((card) => {
      if (card.querySelector('[data-gamdo-badge]')) return;
      const title = card.querySelector('h3')?.textContent || '';
      const score = lookupGamdo(title);
      if (!score) return;
      const anchor = card.querySelector('h3');
      if (anchor) anchor.insertAdjacentHTML('afterend', gamdoHtml(score));
    });
    // 2. Shop option cards
    document.querySelectorAll('.store-option-card').forEach((card) => {
      if (card.querySelector('[data-gamdo-badge]')) return;
      const title = card.querySelector('h4, strong')?.textContent || '';
      const score = lookupGamdo(title);
      if (!score) return;
      const anchor = card.querySelector('h4, strong');
      if (anchor) anchor.insertAdjacentHTML('afterend', gamdoHtml(score));
    });
    // 3. Timeline stops (non-transit featured places)
    document.querySelectorAll('#timeline .stop').forEach((stop) => {
      if (stop.querySelector('[data-gamdo-badge]')) return;
      const title = stop.querySelector('.stop-title strong')?.textContent || '';
      if (/이동|체크아웃|체크인|입국|인천|나리타|짐 찾기|복귀/.test(title)) return;
      const score = lookupGamdo(title);
      if (!score) return;
      const anchor = stop.querySelector('.stop-title');
      if (anchor) anchor.insertAdjacentHTML('afterend', gamdoHtml(score));
    });
  }

  function mount() {
    const box = document.getElementById('hipControls');
    if (box) {
      box.innerHTML = Object.entries(SORTS).map(([k, s]) => `<button type="button" class="smallbtn" data-hip-sort="${k}">${s.label}</button>`).join('') +
        '<button type="button" class="smallbtn" data-hip-new>확장 옵션만</button>';
      box.querySelectorAll('[data-hip-sort]').forEach((b) => b.addEventListener('click', () => { sortKey = b.dataset.hipSort; render(); }));
      box.querySelector('[data-hip-new]').addEventListener('click', () => { onlyNew = !onlyNew; render(); });
      render();
    }
    injectInlineGamdo();
    if (typeof MutationObserver !== 'undefined' && document.body) {
      let queued = false;
      new MutationObserver(() => {
        if (queued) return;
        queued = true;
        Promise.resolve().then(() => { queued = false; injectInlineGamdo(); });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  window.HIP_PLACES = PLACES;
  window.lookupGamdo = lookupGamdo;
  window.injectInlineGamdo = injectInlineGamdo;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
