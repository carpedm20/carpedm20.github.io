/*
 * hip-index.js — "유명도 vs 힙 지수" 비교 섹션
 *
 * PLACES 의 pop(유명도)·hip(힙 지수)은 1–5 주관 점수예요.
 *   pop 5 = 관광객 누구나 아는 곳 · 1 = 동네 사람·패션 피플 위주
 *   hip 5 = 홍대·연남/망원 감성으로 '아는 사람만 아는' 느낌 · 1 = 대중적
 * day: 일정상 가까운 날 (0=12/30 … 4=1/3, 'opt'=일정 밖 선택지)
 * inPlan: 이미 일정에 들어있는 곳
 */
(function () {
  'use strict';

  const DAY_LABEL = ['12/30 아키하바라', '12/31 코미케', '1/1 기요스미', '1/2 하라주쿠·시부야', '1/3 구라마에', '선택 코스'];
  const dayIndex = (d) => (d === 'opt' ? 5 : d);

  const PLACES = [
    // --- 이미 일정에 있는 곳 (비교 기준)
    { name: '아키하바라 라디오회관', ja: 'ラジオ会館', area: '아키하바라', day: 0, pop: 5, hip: 2, inPlan: true, why: '피규어·카드의 성지. 재밌지만 완전 관광 코스.' },
    { name: '만다라케 컴플렉스', ja: 'まんだらけ', area: '아키하바라', day: 0, pop: 4, hip: 3, inPlan: true, why: '8층짜리 중고 만화·레트로 토이. 깊이 파면 꽤 덕후 감성.' },
    { name: '캣스트리트', ja: 'キャットストリート', area: '하라주쿠', day: 3, pop: 5, hip: 3, inPlan: true, why: '골목 자체는 유명하지만 사이사이 편집숍이 좋아요.' },
    { name: 'RAGTAG 하라주쿠', ja: 'ラグタグ', area: '하라주쿠', day: 3, pop: 3, hip: 3, inPlan: true, why: '디자이너 중고의 정석. 연말연시 휴업 확인 필요.' },
    { name: 'Kindal 하라주쿠', ja: 'カインドオル', area: '하라주쿠', day: 3, pop: 3, hip: 4, inPlan: true, why: '꼼데·요지 같은 일본 디자이너 중고가 강한 곳.' },
    { name: '댄디라이언 초콜릿 구라마에', ja: 'ダンデライオン・チョコレート', area: '구라마에', day: 4, pop: 4, hip: 3, inPlan: true, why: '창고 개조 빈투바 공장. 구라마에 대표 스폿이라 사람 많음.' },
    { name: 'KONCENT 고마가타 본점', ja: 'KONCENT 駒形本店', area: '구라마에', day: 4, pop: 3, hip: 4, inPlan: true, why: 'h concept 직영 디자인 잡화. 문구·소품 감도 좋음.' },

    // --- 새로 추가한 힙한 곳 (숙소 근처 구라마에·아사쿠사)
    { name: 'Nui. HOSTEL & BAR LOUNGE', ja: 'ヌイ ホステル', area: '구라마에 · 호텔에서 도보 5분', day: 0, pop: 3, hip: 5, why: '여행자와 동네 사람이 섞이는 1층 라운지 바. 첫날 밤이나 12/31 저녁 한잔에 딱.', addr: '台東区蔵前2-14-13' },
    { name: 'LUCENT COFFEE', ja: 'ルーセントコーヒー', area: '구라마에', day: 2, pop: 2, hip: 4, why: '아침 7:30부터 여는 라이트 로스트 로스터리. 호텔 근처 아침 커피로.', addr: '蔵前 Lucent Coffee' },
    { name: '菓子屋シノノメ · 喫茶半月', ja: '菓子屋シノノメ・喫茶半月', area: '구라마에역 도보 5분', day: 4, pop: 2, hip: 4, why: '시크한 2층 찻집 + 1층 과자점. 계절 슈와 스콘.', addr: '蔵前 菓子屋シノノメ' },
    { name: 'KAWA KITCHEN', ja: 'カワキッチン', area: '구라마에 · 스미다강변', day: 4, pop: 2, hip: 4, why: '구마 겐고 디자인의 강변 카페 레스토랑. 1층은 라이프스타일 숍.', addr: '蔵前 KAWA KITCHEN' },
    { name: 'Leaves Coffee Roasters', ja: 'リーブスコーヒー', area: '혼조 · 구라마에에서 다리 건너', day: 4, pop: 3, hip: 4, why: '로스터리 겸 커피 스탠드. 통유리 매장, 스미다강 산책 코스.', addr: '墨田区本所1-8-8' },

    // --- 1/2 오쿠시부야 (시부야 북쪽, 캣스트리트에서 걸어서)
    { name: 'FUGLEN TOKYO', ja: 'フグレン トウキョウ', area: '오쿠시부야 · 도미가야', day: 3, pop: 4, hip: 4, why: '오슬로 카페의 해외 1호점. 북유럽 빈티지 가구 + 라이트 로스트.', addr: '渋谷区富ヶ谷1-16-11' },
    { name: 'SPBS 본점', ja: 'SHIBUYA PUBLISHING & BOOKSELLERS', area: '오쿠시부야 · 가미야마초', day: 3, pop: 3, hip: 4, why: '편집부가 붙은 셀렉트 서점. 잡지·굿즈·전시.', addr: '渋谷区神山町17-3' },
    { name: 'CAMELBACK sandwich & espresso', ja: 'キャメルバック', area: '오쿠시부야 · 가미야마초', day: 3, pop: 3, hip: 4, why: '스시 장인 출신이 만드는 계란 샌드. 작은 스탠드.', addr: '渋谷区神山町42-2' },
    { name: 'The Monocle Shop Tokyo', ja: 'モノクル ショップ', area: '오쿠시부야', day: 3, pop: 2, hip: 4, why: '잡지 Monocle 의 편집숍. 노트·향수 콜라보.', addr: '渋谷 Monocle Shop Tokyo' },

    // --- 홍대 감성 '선택 코스' (1/2 쇼핑 대신 반나절)
    { name: '시모키타자와 BONUS TRACK', ja: 'ボーナストラック', area: '시모키타자와 · 시부야에서 이노카시라선 4분', day: 'opt', pop: 3, hip: 5, why: '선로 부지 위 작은 상점가. 독립 서점·카페·식당. 가장 홍대(연남) 같은 곳.', addr: '世田谷区代田2-36 BONUS TRACK' },
    { name: 'CCX kitazawa', ja: 'シーシーエックス キタザワ', area: '시모키타자와', day: 'opt', pop: 1, hip: 5, why: '아파트 한 칸에 숨은 바이어 출신 오너의 빈티지숍. 진짜 아는 사람만.', addr: '下北沢 CCX kitazawa' },
    { name: '고엔지 빈티지 골목 (MOUSE·DECADANCE)', ja: '高円寺 古着', area: '고엔지 · JR 주오선', day: 'opt', pop: 2, hip: 5, why: '펑크·80s 감성 빈티지가 몰린 동네. 가격도 착한 편.', addr: '高円寺 古着' }
  ];

  const SORTS = {
    hip:    { label: '힙한 순',       fn: (a, b) => b.hip - a.hip || a.pop - b.pop },
    hidden: { label: '숨은 곳 순',    fn: (a, b) => (b.hip - b.pop) - (a.hip - a.pop) || b.hip - a.hip },
    pop:    { label: '유명한 순',     fn: (a, b) => b.pop - a.pop || b.hip - a.hip },
    day:    { label: '날짜·동선 순',  fn: (a, b) => dayIndex(a.day) - dayIndex(b.day) || b.hip - a.hip }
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
    root.innerHTML = items.map((p) => `<li class="hip-item${p.inPlan ? ' in-plan' : ''}">
      <div class="hip-head"><strong>${esc(p.name)}</strong><span class="hip-ja">${esc(p.ja)}</span>
        <span class="hip-tag">${p.inPlan ? '일정에 있음' : 'NEW'}</span><span class="hip-day">${esc(DAY_LABEL[dayIndex(p.day)])}</span></div>
      <div class="hip-area">${esc(p.area)}</div>
      <div class="hip-bars">${bar('유명도', p.pop, 'pop')}${bar('힙 지수', p.hip, 'hip')}</div>
      <p class="hip-why">${esc(p.why)} <a href="${mapLink(p)}" target="_blank" rel="noopener">지도 ↗</a></p>
    </li>`).join('');
    document.querySelectorAll('[data-hip-sort]').forEach((b) => b.classList.toggle('active', b.dataset.hipSort === sortKey));
    const t = document.querySelector('[data-hip-new]');
    if (t) t.classList.toggle('active', onlyNew);
  }

  function mount() {
    const box = document.getElementById('hipControls');
    if (!box) return;
    box.innerHTML = Object.entries(SORTS).map(([k, s]) => `<button type="button" class="smallbtn" data-hip-sort="${k}">${s.label}</button>`).join('') +
      '<button type="button" class="smallbtn" data-hip-new>새로 추가한 곳만</button>';
    box.querySelectorAll('[data-hip-sort]').forEach((b) => b.addEventListener('click', () => { sortKey = b.dataset.hipSort; render(); }));
    box.querySelector('[data-hip-new]').addEventListener('click', () => { onlyNew = !onlyNew; render(); });
    render();
  }

  window.HIP_PLACES = PLACES;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
