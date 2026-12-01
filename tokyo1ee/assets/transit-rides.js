/*
 * transit-rides.js — "어디서, 어느 방향으로 타나요?" 탑승 카드
 *
 * 일정(index.html 의 `days`)의 각 stop 에 `ride` 배열을 넣으면
 * 타임라인 안에 탑승 카드가 그려집니다.
 *
 *   ride: [
 *     { line: 'asakusa',            // 아래 LINES 의 key
 *       from: '구라마에 蔵前 (A17)',  // 타는 역
 *       dir:  '니시마고메·하네다공항 방면', // 승강장/열차 방향 표지
 *       next: '아사쿠사바시 浅草橋',   // 다음 역 → 방향이 맞는지 확인용
 *       to:   '신바시 新橋 (A10)',    // 내리는 역
 *       stops: 7,                    // 몇 정거장 (숫자 또는 '약 75분' 같은 문자열)
 *       tip:  '…' },                 // 주의할 점 (선택)
 *     { walk: '역 → 호텔 도보 5분' }  // 걷는 구간
 *   ]
 *
 * 전역으로 내보내는 함수
 *   renderRide(stop)      : stop 하나의 탑승 카드 HTML
 *   renderDayRides(day)   : 그날 탈 노선을 한눈에 보는 요약 HTML
 */
(function () {
  'use strict';

  /** 노선 이름·색 (공식 노선색 기준) */
  const LINES = {
    access:     { name: '게이세이 액세스 특급', ja: '京成アクセス特急', badge: 'KS', color: '#F06A00' },
    asakusa:    { name: '도에이 아사쿠사선',   ja: '都営浅草線',       badge: 'A',  color: '#E85298' },
    oedo:       { name: '도에이 오에도선',     ja: '都営大江戸線',     badge: 'E',  color: '#B6007A' },
    shinjuku:   { name: '도에이 신주쿠선',     ja: '都営新宿線',       badge: 'S',  color: '#6CBB5A' },
    ginza:      { name: '도쿄메트로 긴자선',   ja: '東京メトロ銀座線', badge: 'G',  color: '#F39700' },
    chiyoda:    { name: '도쿄메트로 지요다선', ja: '東京メトロ千代田線', badge: 'C', color: '#00BB85' },
    inokashira: { name: '게이오 이노카시라선', ja: '京王井の頭線',     badge: 'IN', color: '#1C539E' },
    jrsobu:     { name: 'JR 소부선 각역정차',  ja: 'JR総武線各駅停車', badge: 'JB', color: '#FFD400', dark: true },
    yurikamome: { name: '유리카모메',          ja: 'ゆりかもめ',       badge: 'U',  color: '#1C9BD6' }
  };

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const stopsText = (stops) => typeof stops === 'number' ? `${stops}정거장` : esc(stops || '');

  function lineBadge(line) {
    return `<span class="ride-badge" style="--line:${line.color};--line-ink:${line.dark ? '#3a3200' : '#fff'}">${esc(line.badge)}</span>`;
  }

  function rideStep(step) {
    if (step.walk) {
      return `<li class="ride-step ride-walk"><span class="ride-walk-icon" aria-hidden="true">🚶</span><span>${esc(step.walk)}</span></li>`;
    }
    const line = LINES[step.line];
    if (!line) return '';
    return `<li class="ride-step" style="--line:${line.color}">
      <div class="ride-line">${lineBadge(line)}<b>${esc(line.name)}</b><span class="ride-ja">${esc(line.ja)}</span>${step.stops ? `<span class="ride-count">${stopsText(step.stops)}</span>` : ''}</div>
      <dl class="ride-grid">
        <dt>타는 역</dt><dd><b>${esc(step.from)}</b></dd>
        <dt>방향</dt><dd>${esc(step.dir)}</dd>
        <dt>다음 역</dt><dd class="ride-next">${esc(step.next)} <small>← 이 역이 다음이면 맞게 탄 거예요</small></dd>
        <dt>내리는 역</dt><dd><b>${esc(step.to)}</b></dd>
      </dl>
      ${step.tip ? `<p class="ride-tip">${esc(step.tip)}</p>` : ''}
    </li>`;
  }

  window.renderRide = function renderRide(stop) {
    if (!stop || !Array.isArray(stop.ride) || !stop.ride.length) return '';
    return `<details class="ride-card" open><summary>🚇 어디서 어느 방향으로 타나요?</summary><ol class="ride-steps">${stop.ride.map(rideStep).join('')}</ol></details>`;
  };

  window.renderDayRides = function renderDayRides(day) {
    if (!day || !Array.isArray(day.stops)) return '';
    const rows = [];
    day.stops.forEach((stop) => {
      (stop.ride || []).forEach((step) => {
        const line = LINES[step.line];
        if (!line) return;
        rows.push(`<li>${lineBadge(line)}<span class="ride-sum-time">${esc(stop.t)}</span><span><b>${esc(step.from)}</b> → <b>${esc(step.to)}</b><small>다음 역 ${esc(step.next)}</small></span></li>`);
      });
    });
    if (!rows.length) return '';
    return `<div class="ride-summary"><div class="ride-summary-head">오늘 탈 열차 한눈에</div><ul>${rows.join('')}</ul></div>`;
  };
})();
