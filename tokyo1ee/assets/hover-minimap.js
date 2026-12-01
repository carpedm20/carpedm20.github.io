/*
 * hover-minimap.js — 도쿄 전체 오버뷰 위치 레이더 (데스크톱 플로팅 + 모바일 바텀시트)
 *
 * 개선 포인트:
 * 1) 마우스를 올리거나 탭할 때 그 장소만 z=16으로 줌인해서 위치를 잃어버리던 문제 해결!
 *    → 도쿄 전체 지도를 고정한 채, 해당 장소의 좌표에 반짝이는 빨간 비콘(🎯)과
 *      숙소(APA/료칸) 기준 방향·거리("APA에서 서쪽 11.4km")를 즉시 표시합니다.
 * 2) 필요할 때만 [확대 지도] 버튼으로 Google 거리 지도를 볼 수 있습니다.
 * 3) 모바일(<=760px)에서도 좌측 하단 [🗺️ 위치 레이더] 버튼 또는 각 카드의 [🎯 도쿄 지도 위치]로
 *    도쿄 전체 오버뷰 레이더 시트를 깔끔하게 열어볼 수 있습니다.
 */
(() => {
  'use strict';

  const placeSelector = [
    '[data-mini-query]', '[data-minimap-query]', '.kis-card', '.rf-node',
    '.store-option-card', '.food-guide-card', '.day-food-pick',
    '.hotel-card', '.overnight-card', '.discovery-card', '.route-point', '.route-leg',
    '.stop[data-stop]', '[data-food-jump]', '[data-shop-activity-jump]', '#tripPlanPanel label'
  ].join(',');
  const decorationBase = new URL('decorations/', document.currentScript.src).href;
  const desktop = matchMedia('(min-width:761px)');
  const storageKey = 'tokyo-hover-minimap-geometry-v2';

  let panel, radarHost, frame, caption, detail, relLine, openLink, shield;
  let mobileBtn, mobileSheet, mobileSvgHost, mobileTitle, mobileRel, mobileMapLink, mobileJumpBtn;
  let pendingTimer, pendingKey = '', lastLoc = null, layoutFrame;
  let geometry, customGeometry = false, gesture = null, minimized = false;
  let viewMode = 'radar'; // 'radar' (full Tokyo overview) | 'google' (street zoom)
  let stickerFrames = [], stickerIndex = 0, stickerTimer, stickerReady = false, stickerPaused = false;

  function syncStickerAnimation() {
    const active = stickerReady && !stickerPaused && !minimized && !document.hidden && !panel.classList.contains('sticker-no-room');
    if (!active) { clearInterval(stickerTimer); stickerTimer = null; return; }
    if (stickerTimer) return;
    stickerTimer = setInterval(() => {
      stickerFrames[stickerIndex].hidden = true;
      stickerIndex = (stickerIndex + 1) % stickerFrames.length;
      stickerFrames[stickerIndex].hidden = false;
    }, 1000 / 3);
  }

  function place(query, title, note = '', extra = {}) {
    if (typeof query !== 'string' || !query.trim()) return null;
    return { query: query.trim(), title: title || query, note, ...extra };
  }

  function mapLinkQuery(link) {
    if (!link) return '';
    try {
      const url = new URL(link.href, location.href);
      if (!/(^|\.)google\.(com|co\.jp)$/.test(url.hostname) || !url.pathname.startsWith('/maps')) return '';
      return url.searchParams.get('query') || url.searchParams.get('q') || url.searchParams.get('destination') || '';
    } catch { return ''; }
  }

  function linkedPlace(node) {
    const link = [...node.querySelectorAll('a[href]')].find((a) => mapLinkQuery(a));
    const heading = node.querySelector('h3,h4') || node.querySelector('strong');
    return place(mapLinkQuery(link), heading?.textContent.trim());
  }

  function foodPlace(id) {
    const food = typeof foods !== 'undefined' && foods.find((f) => f.id === id);
    return food ? place(food.query, food.name, food.area, { di: food.days?.[0] }) : null;
  }

  function clusterPlace(id) {
    const cluster = typeof shopClusters !== 'undefined' && shopClusters[id];
    const first = cluster?.stores.find((store) => store.query);
    return first ? place(first.query, first.name, cluster.title + ' · 대표 스폿') : null;
  }

  function routePlace(di, pi, note) {
    if (typeof getMapRoute !== 'function' || !Number.isInteger(di) || di < 0) return null;
    const point = getMapRoute(di)?.points[pi];
    return point ? place(point[4], point[0], note || `${point[1]} · ${point[5]}`, { lat: point[2], lng: point[3], di, pi }) : null;
  }

  function resolvePlace(target) {
    if (!(target instanceof Element) || target.closest('#hoverMinimap') || target.closest('#mobileRadarSheet')) return null;
    const node = target.closest(placeSelector);
    if (!node) {
      const link = target.closest('a[href]');
      return place(mapLinkQuery(link), link?.textContent.trim(), '지도 링크의 장소');
    }
    if (node.dataset.miniQuery) {
      const lat = node.dataset.lat ? Number(node.dataset.lat) : undefined;
      const lng = node.dataset.lng ? Number(node.dataset.lng) : undefined;
      const di = node.dataset.day !== undefined ? Number(node.dataset.day) : undefined;
      return place(node.dataset.miniQuery, node.dataset.miniName || node.textContent.trim(), node.dataset.miniNote, { lat, lng, di });
    }
    if (node.dataset.minimapQuery) return place(node.dataset.minimapQuery, node.dataset.minimapTitle || node.textContent.trim());
    if (node.matches('.rf-node')) {
      const jump = node.querySelector('[data-rf-jump]');
      const pi = jump ? Number(jump.dataset.rfJump) : -1;
      const di = typeof day === 'number' ? day : 0;
      return routePlace(di, pi) || linkedPlace(node);
    }
    if (node.matches('.store-option-card')) {
      const store = typeof shopClusters !== 'undefined' && Object.values(shopClusters)
        .flatMap((cluster) => cluster.stores).find((item) => item.id === node.dataset.storeId);
      return store ? place(store.query, store.name, store.area) : linkedPlace(node);
    }
    if (node.matches('.food-guide-card')) return foodPlace(node.id.replace(/^food-/, '')) || linkedPlace(node);
    if (node.matches('.day-food-pick,[data-food-jump]')) {
      const jump = node.matches('[data-food-jump]') ? node : node.querySelector('[data-food-jump]');
      return foodPlace(jump?.dataset.foodJump);
    }
    if (node.matches('.hotel-card')) return linkedPlace(node);
    if (node.matches('.discovery-card,[data-shop-activity-jump]')) {
      const jump = node.matches('[data-shop-activity-jump]') ? node : node.querySelector('[data-shop-activity-jump]');
      return clusterPlace(jump?.dataset.shopActivityJump);
    }
    if (node.matches('.route-point')) {
      return node.hasAttribute('data-option-point')
        ? routePlace(typeof mapDay === 'number' ? mapDay : 0, Number(node.dataset.optionPoint))
        : routePlace(Number(node.dataset.zoomday), Number(node.dataset.zoompoint));
    }
    if (node.matches('.route-leg')) {
      const [di, pi] = (node.dataset.routeleg || '').split('-').map(Number);
      return routePlace(di, pi + 1, '이동 구간의 도착지') || linkedPlace(node);
    }
    if (node.matches('.stop[data-stop]')) {
      const stop = typeof plannedDay === 'function' && typeof day === 'number'
        ? plannedDay(day).stops[Number(node.dataset.stop)] : null;
      if (!stop) return null;
      if (stop.foodId) return foodPlace(stop.foodId) || place(stop.place, stop.title, '', { di: day });
      if (stop.shopCluster) return clusterPlace(stop.shopCluster);
      return place(stop.place || stop.leg?.to, stop.title, stop.cat || '선택한 날짜의 일정', { di: day });
    }
    if (node.matches('#tripPlanPanel label')) {
      const input = node.querySelector('input');
      if (input?.name === 'plan-shops' && typeof shopClustersForPlan === 'function') {
        return clusterPlace(shopClustersForPlan(input.value)[0]);
      }
    }
    return null;
  }

  function getActiveDayRoutes(di) {
    if (typeof getMapRoute !== 'function') return [];
    const targetDay = typeof di === 'number' && di >= 0 ? di : (typeof day === 'number' ? day : 0);
    const r = getMapRoute(targetDay);
    return r ? [{ di: targetDay, route: r }] : [];
  }

  function enrichLocation(loc) {
    const engine = window.TokyoMapEngine;
    if (!engine) return loc;
    const resolved = engine.resolveCoord(loc.query, loc.title, loc.lat, loc.lng);
    if (!resolved) return loc;
    return {
      ...loc,
      lat: resolved.lat,
      lng: resolved.lng,
      outside: resolved.outside,
      area: resolved.area || loc.area || ''
    };
  }

  function renderRadarInto(container, loc, w = 340, h = 235) {
    const engine = window.TokyoMapEngine;
    if (!container || !engine) return;
    const di = typeof loc?.di === 'number' ? loc.di : (typeof day === 'number' ? day : 0);
    const routes = getActiveDayRoutes(di);
    const highlight = loc && typeof loc.lat === 'number'
      ? { lat: loc.lat, lng: loc.lng, outside: loc.outside, title: loc.title, di, pi: loc.pi }
      : null;
    container.innerHTML = engine.renderTokyoSvg({
      width: w,
      height: h,
      routes,
      highlight,
      zoomMode: 'full',
      compact: true,
      showWalk: true,
      showTransit: true,
      showHotel: true
    });
  }

  function showPlace(rawLoc, { openMobile = false } = {}) {
    if (!rawLoc) return;
    const loc = enrichLocation(rawLoc);
    lastLoc = loc;

    const engine = window.TokyoMapEngine;
    const di = typeof loc.di === 'number' ? loc.di : (typeof day === 'number' ? day : 0);
    const rel = engine && typeof loc.lat === 'number'
      ? (loc.outside ? '도쿄 동쪽 약 60km · 액세스 특급 70분' : engine.relativeToBase(loc.lat, loc.lng, di))
      : '';
    const gUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(loc.query || loc.title);

    // Desktop floating radar panel
    if (panel) {
      caption.textContent = loc.title;
      caption.title = loc.title;
      detail.textContent = loc.note || loc.area || '도쿄 전체 지도 위 위치';
      if (relLine) relLine.textContent = rel;
      openLink.href = gUrl;
      openLink.hidden = false;
      panel.classList.add('has-location');
      renderRadarInto(radarHost, loc, 340, 225);
      if (viewMode === 'google' && frame) {
        const src = 'https://maps.google.com/maps?q=' + encodeURIComponent(loc.query) + '&z=15&hl=ko&output=embed';
        if (frame.dataset.src !== src) {
          frame.src = src;
          frame.dataset.src = src;
        }
      }
    }

    // Mobile radar bottom sheet
    if (mobileSheet) {
      mobileTitle.textContent = loc.title;
      mobileRel.textContent = [loc.note || loc.area, rel].filter(Boolean).join(' · ');
      mobileMapLink.href = gUrl;
      mobileJumpBtn.dataset.di = String(di);
      renderRadarInto(mobileSvgHost, loc, 380, 255);
      if (openMobile && !desktop.matches) {
        mobileSheet.hidden = false;
      }
    }
  }

  function showInitialPlace() {
    if (lastLoc) return;
    showPlace({
      query: 'APA Hotel Asakusa Kuramaekita, 2-4-10 Komagata, Taito, Tokyo',
      title: 'APA 호텔 구라마에키타',
      note: '장소를 가리키면 도쿄 전체 지도 위 점이 바로 반짝여요',
      lat: 35.7058,
      lng: 139.7957,
      di: 0
    });
  }

  function queuePlace(loc, delay = 140) {
    const key = loc ? `${loc.title}|${loc.query}` : '';
    if (loc && pendingKey === key) return;
    clearTimeout(pendingTimer);
    pendingKey = key;
    if (!loc) return;
    pendingTimer = setTimeout(() => {
      pendingKey = '';
      showPlace(loc);
    }, delay);
  }

  function setMinimapMode(mode) {
    viewMode = mode === 'google' ? 'google' : 'radar';
    if (!panel) return;
    panel.dataset.mmView = viewMode;
    panel.querySelectorAll('[data-mm-btn]').forEach((b) => {
      const act = b.dataset.mmBtn === viewMode;
      b.classList.toggle('active', act);
      b.setAttribute('aria-pressed', String(act));
    });
    if (viewMode === 'google' && lastLoc && frame) {
      const src = 'https://maps.google.com/maps?q=' + encodeURIComponent(lastLoc.query) + '&z=15&hl=ko&output=embed';
      if (frame.dataset.src !== src) {
        frame.src = src;
        frame.dataset.src = src;
      }
    }
  }

  function bounds() {
    const viewport = window.visualViewport;
    const left = (viewport?.offsetLeft || 0) + 8;
    const top = (viewport?.offsetTop || 0) + 8;
    const right = left + (viewport?.width || innerWidth) - 16;
    let bottom = top + (viewport?.height || innerHeight) - 16;
    for (const selector of ['.mobile-nav', '#tripJukebox']) {
      const bar = document.querySelector(selector);
      if (bar && getComputedStyle(bar).display !== 'none') {
        const rect = bar.getBoundingClientRect();
        if (rect.top > top && rect.top < bottom && rect.bottom > top) bottom = rect.top - 8;
      }
    }
    return { left, top, right, bottom, width: Math.max(1, right - left), height: Math.max(1, bottom - top) };
  }

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

  function clampGeometry(value) {
    const area = bounds();
    const maxWidth = Math.min(area.width, 520);
    const maxHeight = Math.min(area.height, 520);
    const width = clamp(value.width, 220, maxWidth);
    const height = clamp(value.height, 220, maxHeight);
    return { width, height, x: clamp(value.x, area.left, area.right - width), y: clamp(value.y, area.top, area.bottom - height) };
  }

  function defaultGeometry() {
    const area = bounds();
    const width = 304;
    const height = 318;
    return clampGeometry({ x: area.right - width - 16, y: area.bottom - height - 14, width, height });
  }

  function renderGeometry() {
    geometry = clampGeometry(geometry);
    const stickerWidth = Math.max(0, Math.min(geometry.width * 0.44, (geometry.y - bounds().top) * 901 / 687));
    panel.style.setProperty('--minimap-sticker-width', stickerWidth + 'px');
    panel.classList.toggle('sticker-no-room', stickerWidth < 45);
    Object.assign(panel.style, {
      left: (minimized ? geometry.x + geometry.width - 46 : geometry.x) + 'px',
      top: (minimized ? geometry.y + geometry.height - 46 : geometry.y) + 'px',
      width: (minimized ? 46 : geometry.width) + 'px',
      height: (minimized ? 46 : geometry.height) + 'px'
    });
    syncStickerAnimation();
  }

  function saveGeometry() {
    try { localStorage.setItem(storageKey, JSON.stringify(geometry)); } catch {}
  }

  function positionPanel() {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(() => {
      if (gesture) finishGesture();
      geometry = customGeometry ? clampGeometry(geometry) : defaultGeometry();
      renderGeometry();
    });
  }

  function finishGesture() {
    if (!gesture) return;
    const previous = gesture;
    gesture = null;
    if (previous.handle.hasPointerCapture(previous.id)) previous.handle.releasePointerCapture(previous.id);
    shield.hidden = true;
    panel.classList.remove('is-manipulating');
    saveGeometry();
  }

  function resizeGeometry(start, dx, dy, corner) {
    const area = bounds();
    if (corner === 'resize-nw') {
      const right = start.x + start.width, bottom = start.y + start.height;
      const size = clampGeometry({ ...start, width: Math.min(start.width - dx, right - area.left), height: Math.min(start.height - dy, bottom - area.top) });
      return { ...size, x: right - size.width, y: bottom - size.height };
    }
    return { ...start, width: Math.min(start.width + dx, area.right - start.x), height: Math.min(start.height + dy, area.bottom - start.y) };
  }

  function installHandle(handle, mode) {
    handle.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0 || gesture) return;
      event.preventDefault();
      handle.focus({ preventScroll: true });
      gesture = { id: event.pointerId, handle, mode, x: event.clientX, y: event.clientY, initial: { ...geometry } };
      handle.setPointerCapture(event.pointerId);
      shield.hidden = false;
      shield.style.cursor = mode === 'move' ? 'grabbing' : 'nwse-resize';
      panel.classList.add('is-manipulating');
    });
    handle.addEventListener('pointermove', (event) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
      geometry = mode === 'move'
        ? { ...gesture.initial, x: gesture.initial.x + dx, y: gesture.initial.y + dy }
        : resizeGeometry(gesture.initial, dx, dy, mode);
      customGeometry = true;
      renderGeometry();
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) handle.addEventListener(ev, finishGesture);
  }

  function mountMobileRadar() {
    mobileBtn = document.createElement('button');
    mobileBtn.type = 'button';
    mobileBtn.id = 'mobileRadarFab';
    mobileBtn.className = 'mobile-radar-fab';
    mobileBtn.setAttribute('aria-label', '도쿄 전체 위치 레이더 열기');
    mobileBtn.textContent = '🎯 위치 레이더';

    mobileSheet = document.createElement('div');
    mobileSheet.id = 'mobileRadarSheet';
    mobileSheet.className = 'mobile-radar-sheet';
    mobileSheet.hidden = true;
    mobileSheet.setAttribute('role', 'dialog');
    mobileSheet.setAttribute('aria-modal', 'true');
    mobileSheet.setAttribute('aria-label', '도쿄 전체 위치 레이더');
    mobileSheet.innerHTML = `
      <div class="mobile-radar-backdrop" data-mr-close></div>
      <div class="mobile-radar-panel">
        <div class="mobile-radar-head">
          <strong>🎯 도쿄 전체 위치 레이더</strong>
          <button type="button" class="mobile-radar-close" data-mr-close>닫기 ✕</button>
        </div>
        <div class="mobile-radar-svg" id="mobileRadarSvg"></div>
        <div class="mobile-radar-info">
          <strong id="mobileRadarTitle">도쿄 전체 동선</strong>
          <span id="mobileRadarRel">APA 구라마에 · 료칸 카모가와 기준 위치</span>
          <div class="mobile-radar-btns">
            <a id="mobileRadarMapLink" class="is-red" href="https://www.google.com/maps" target="_blank" rel="noopener">Google 지도 ↗</a>
            <button type="button" id="mobileRadarJumpBtn">🗺️ 이 날 동선 지도</button>
          </div>
        </div>
      </div>
    `;
    document.body.append(mobileBtn, mobileSheet);

    mobileSvgHost = mobileSheet.querySelector('#mobileRadarSvg');
    mobileTitle = mobileSheet.querySelector('#mobileRadarTitle');
    mobileRel = mobileSheet.querySelector('#mobileRadarRel');
    mobileMapLink = mobileSheet.querySelector('#mobileRadarMapLink');
    mobileJumpBtn = mobileSheet.querySelector('#mobileRadarJumpBtn');

    mobileBtn.addEventListener('click', () => {
      if (lastLoc) showPlace(lastLoc, { openMobile: true });
      else showInitialPlace();
      mobileSheet.hidden = false;
    });
    mobileSheet.querySelectorAll('[data-mr-close]').forEach((el) => {
      el.addEventListener('click', () => { mobileSheet.hidden = true; });
    });
    mobileJumpBtn.addEventListener('click', () => {
      const di = Number(mobileJumpBtn.dataset.di || 0);
      mobileSheet.hidden = true;
      if (typeof setMapDay === 'function') setMapDay(di);
      document.getElementById('mapSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function init() {
    if (document.getElementById('hoverMinimap')) return;
    panel = document.createElement('aside');
    panel.id = 'hoverMinimap';
    panel.className = 'hover-minimap';
    panel.dataset.mmView = 'radar';
    panel.setAttribute('aria-label', '도쿄 전체 위치 레이더 미니맵');
    panel.innerHTML = `<button type="button" class="hover-minimap-sticker" aria-label="사진 애니메이션 일시정지" title="사진을 눌러 일시정지 / 재생">
        ${[1, 2, 3].map((n) => `<img src="${decorationBase}minimap-${n}.png" width="901" height="687" alt="" draggable="false" ${n > 1 ? 'hidden' : ''}>`).join('')}
      </button>
      <div class="hover-minimap-heading">
        <button type="button" class="hover-minimap-resize-nw" aria-label="미니맵 크기 조절"><span aria-hidden="true">◤</span></button>
        <button type="button" class="hover-minimap-drag" aria-label="미니맵 이동">🎯 도쿄 위치 레이더</button>
        <button type="button" class="hover-minimap-reset" aria-label="위치 초기화" title="초기화">↺</button>
        <button type="button" class="hover-minimap-toggle" aria-label="미니맵 접기" aria-expanded="true" title="접기">−</button>
      </div>
      <div id="hoverMinimapContent" class="hover-minimap-content">
        <div class="hover-minimap-mode" role="group" aria-label="미니맵 보기 방식">
          <button type="button" data-mm-btn="radar" class="active" aria-pressed="true">🎯 전체 위치</button>
          <button type="button" data-mm-btn="google" aria-pressed="false">🌐 확대 지도</button>
        </div>
        <div class="hover-minimap-map">
          <div class="hover-minimap-radar" id="hoverMinimapRadar"></div>
          <iframe title="장소 확대 지도" loading="lazy" referrerpolicy="no-referrer-when-downgrade" tabindex="-1"></iframe>
        </div>
        <div class="hover-minimap-caption">
          <strong id="hoverMinimapTitle" aria-live="polite">도쿄 전체 레이더</strong>
          <small>카드를 가리키면 전체 지도 위 점이 반짝여요.</small>
          <span class="hover-minimap-rel" id="hoverMinimapRel"></span>
          <a target="_blank" rel="noopener noreferrer" hidden>Google 지도에서 열기 ↗</a>
        </div>
        <button type="button" class="hover-minimap-resize" aria-label="미니맵 크기 조절"><span aria-hidden="true">◢</span></button>
      </div>`;

    shield = document.createElement('div');
    shield.className = 'hover-minimap-shield';
    shield.hidden = true;
    shield.setAttribute('aria-hidden', 'true');
    document.body.append(panel, shield);

    const sticker = panel.querySelector('.hover-minimap-sticker');
    stickerFrames = [...sticker.querySelectorAll('img')];
    Promise.all(stickerFrames.map((img) => img.decode().catch(() => {}))).then(() => {
      stickerReady = true; syncStickerAnimation();
    });
    sticker.addEventListener('click', () => {
      stickerPaused = !stickerPaused;
      sticker.classList.toggle('is-paused', stickerPaused);
      syncStickerAnimation();
    });
    document.addEventListener('visibilitychange', syncStickerAnimation);
    window.addEventListener('pageshow', syncStickerAnimation);

    radarHost = panel.querySelector('#hoverMinimapRadar');
    frame = panel.querySelector('iframe');
    caption = panel.querySelector('#hoverMinimapTitle');
    detail = panel.querySelector('.hover-minimap-caption small');
    relLine = panel.querySelector('#hoverMinimapRel');
    openLink = panel.querySelector('.hover-minimap-caption a');

    panel.querySelectorAll('[data-mm-btn]').forEach((b) => {
      b.addEventListener('click', () => setMinimapMode(b.dataset.mmBtn));
    });

    geometry = defaultGeometry();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && ['x', 'y', 'width', 'height'].every((k) => typeof saved[k] === 'number' && Number.isFinite(saved[k]))) {
        geometry = clampGeometry(saved);
        customGeometry = true;
      }
    } catch {}
    renderGeometry();
    installHandle(panel.querySelector('.hover-minimap-drag'), 'move');
    installHandle(panel.querySelector('.hover-minimap-resize'), 'resize');
    installHandle(panel.querySelector('.hover-minimap-resize-nw'), 'resize-nw');

    const toggle = panel.querySelector('.hover-minimap-toggle');
    function setMinimized(value) {
      minimized = value;
      panel.classList.toggle('is-minimized', value);
      panel.querySelector('.hover-minimap-content').hidden = value;
      toggle.setAttribute('aria-expanded', String(!value));
      toggle.innerHTML = value ? '🗺️' : '−';
      renderGeometry();
    }
    toggle.addEventListener('click', () => setMinimized(!minimized));
    panel.querySelector('.hover-minimap-reset').addEventListener('click', () => {
      customGeometry = false;
      geometry = defaultGeometry();
      setMinimized(false);
      setMinimapMode('radar');
      try { localStorage.removeItem(storageKey); } catch {}
    });

    // Hovering any place card updates the pulsing beacon on the FULL Tokyo map (no flickering z=16 reload!)
    document.addEventListener('pointerover', (event) => {
      if (event.pointerType !== 'touch' && !gesture) queuePlace(resolvePlace(event.target), 110);
    });
    document.addEventListener('focusin', (event) => queuePlace(resolvePlace(event.target), 0));

    // Auto-dim desktop floating minimap when big #mapSection is clearly in view so two maps don't collide
    const mapSec = document.getElementById('mapSection');
    if (mapSec && typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver((entries) => {
        const visible = entries[0]?.isIntersecting;
        panel.style.opacity = visible && !minimized ? '0.28' : '1';
      }, { threshold: 0.35 }).observe(mapSec);
    }

    window.addEventListener('resize', positionPanel, { passive: true });
    window.addEventListener('jukeboxlayout', positionPanel);
    window.addEventListener('orientationchange', positionPanel, { passive: true });
    window.addEventListener('blur', finishGesture);
    desktop.addEventListener('change', positionPanel);

    mountMobileRadar();
    showInitialPlace();

    // Public API for cards ("🎯 도쿄 지도 위치" button on desktop & mobile!)
    window.showOnTokyoRadar = (loc) => {
      if (minimized && desktop.matches) setMinimized(false);
      setMinimapMode('radar');
      showPlace(loc, { openMobile: true });
      if (desktop.matches && window.TokyoMapEngine?.renderCenterOverview && typeof loc?.lat === 'number') {
        window.TokyoMapEngine.renderCenterOverview({
          lat: loc.lat,
          lng: loc.lng,
          outside: window.TokyoMapEngine.isOutsideTokyo(loc.lat, loc.lng),
          title: loc.title,
          sub: loc.note || '',
          query: loc.query || loc.title,
          di: loc.di
        });
      }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
