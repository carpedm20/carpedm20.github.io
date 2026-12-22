/*
 * tokyo-map-engine.js — 도쿄 전체 오버뷰 인터랙티브 맵 엔진 (데스크톱 & 모바일 공용)
 *
 * 핵심 개선:
 * 1) 장소에 마우스를 올리거나 탭할 때 그 장소만 줌인해 위치를 잃어버리는 대신,
 *    도쿄 전체(또는 오늘 동선 구역) 지도를 고정한 채 해당 위치의 점(비콘)이 즉시 반짝이며
 *    숙소(APA 구라마에 / 료칸 카모가와) 기준 방향·거리까지 바로 알려줍니다.
 * 2) 스미다강, 도쿄만·오다이바, 황거, 우에노·요요기 공원, 야마노테선/긴자선/오에도선/이노카시라선
 *    축을 실제 위경도 좌표로 투영해 API 키 없이도 60fps로 선명하게 동작합니다.
 * 3) 나리타 공항(동쪽 60km)은 도쿄 시내 지도를 찌그러뜨리지 않도록 우측 엣지 뱃지로 분리 표시합니다.
 */
(function () {
  'use strict';

  // Tight Central Tokyo geographic viewport so the map fills the entire frame cleanly
  const TOKYO_BOUNDS = {
    minLat: 35.618,
    maxLat: 35.729,
    minLng: 139.648,
    maxLng: 139.824
  };

  // True Tokyo geography polygons/polylines in [lat, lng]
  const TOKYO_BAY = [
    [35.610, 139.838], [35.652, 139.838], [35.656, 139.824], [35.650, 139.812],
    [35.646, 139.798], [35.652, 139.786], [35.658, 139.776], [35.655, 139.766],
    [35.644, 139.757], [35.631, 139.752], [35.618, 139.748], [35.610, 139.748]
  ];
  const ODAIBA_ISLAND = [
    [35.635, 139.773], [35.641, 139.786], [35.636, 139.799],
    [35.626, 139.802], [35.622, 139.790], [35.627, 139.774]
  ];
  const SUMIDA_RIVER = [
    [35.744, 139.814], [35.730, 139.807], [35.718, 139.805],
    [35.710, 139.800], [35.702, 139.795], [35.693, 139.791],
    [35.684, 139.788], [35.673, 139.786], [35.662, 139.780], [35.652, 139.772]
  ];
  const IMPERIAL_PALACE = [
    [35.691, 139.748], [35.691, 139.758], [35.682, 139.760],
    [35.678, 139.753], [35.681, 139.745]
  ];
  const YOYOGI_PARK = [
    [35.679, 139.690], [35.679, 139.701], [35.669, 139.702], [35.669, 139.691]
  ];
  const UENO_PARK = [
    [35.722, 139.769], [35.722, 139.778], [35.712, 139.777], [35.712, 139.769]
  ];

  // Subtle transit backbones so spatial orientation is effortless
  const TRANSIT_BACKBONES = [
    {
      name: '야마노테선', color: '#8db382', dash: '3 4',
      pts: [
        [35.729, 139.711], [35.734, 139.747], [35.728, 139.771], [35.714, 139.777],
        [35.698, 139.773], [35.681, 139.767], [35.666, 139.758], [35.655, 139.757],
        [35.628, 139.739], [35.634, 139.716], [35.647, 139.710], [35.658, 139.702],
        [35.670, 139.703], [35.690, 139.700], [35.713, 139.704], [35.729, 139.711]
      ]
    },
    {
      name: '긴자선', color: '#f39700', dash: '',
      pts: [
        [35.712, 139.798], [35.711, 139.777], [35.684, 139.774],
        [35.671, 139.765], [35.666, 139.758], [35.672, 139.737],
        [35.665, 139.712], [35.658, 139.702]
      ]
    },
    {
      name: '이노카시라선', color: '#1c539e', dash: '',
      pts: [[35.658, 139.702], [35.664, 139.693], [35.662, 139.667], [35.668, 139.646]]
    },
    {
      name: '아사쿠사선', color: '#e85298', dash: '',
      pts: [[35.711, 139.811], [35.710, 139.797], [35.703, 139.791], [35.692, 139.784], [35.670, 139.767], [35.666, 139.758], [35.656, 139.755]]
    }
  ];

  // Clean neighborhood orientation labels
  const DISTRICTS = [
    { name: '아사쿠사', lat: 35.718, lng: 139.798 },
    { name: '구라마에', lat: 35.701, lng: 139.793 },
    { name: '우에노', lat: 35.716, lng: 139.774 },
    { name: '진보초', lat: 35.696, lng: 139.757 },
    { name: '황거', lat: 35.685, lng: 139.753, sub: true },
    { name: '기요스미', lat: 35.682, lng: 139.801 },
    { name: '긴자·신바시', lat: 35.668, lng: 139.763 },
    { name: '오다이바·빅사이트', lat: 35.630, lng: 139.793 },
    { name: '시부야', lat: 35.657, lng: 139.704 },
    { name: '오쿠시부야', lat: 35.670, lng: 139.689 },
    { name: '하라주쿠', lat: 35.672, lng: 139.708 },
    { name: '시모키타자와', lat: 35.662, lng: 139.666 },
    { name: '신주쿠', lat: 35.691, lng: 139.700, sub: true }
  ];

  const BASES = [
    { id: 'apa', short: 'APA', name: 'APA 호텔 구라마에키타', lat: 35.7058, lng: 139.7957, icon: '🏨' },
    { id: 'ryokan', short: '료칸', name: '료칸 카모가와 아사쿠사', lat: 35.7117, lng: 139.7956, icon: '♨️' }
  ];

  // Comprehensive coordinate registry for every curated spot, kissaten, restaurant, shop & area
  const PLACE_COORDS = [
    // Hotels & Airport
    { keys: ['apa', '구라마에키타', '駒形2-4-10', 'kuramaekita'], lat: 35.7058, lng: 139.7957, area: '구라마에·아사쿠사' },
    { keys: ['kamogawa', '카모가와', '加茂川', '浅草1-30-10'], lat: 35.7117, lng: 139.7956, area: '아사쿠사' },
    { keys: ['narita', '나리타', '공항 제2빌딩', '空港第2ビル'], lat: 35.7720, lng: 140.3929, area: '나리타공항 T2', outside: true },

    // 10 Smoking Kissaten
    { keys: ['트로와 샹브르', 'trois chambres', 'トロワ・シャンブル', '代沢5-36-14'], lat: 35.6604, lng: 139.6673, area: '시모키타자와' },
    { keys: ['coffee shop らい', '라이', 'コーヒーショップ らい', '三筋2-24-10', '蔵前2-16-6'], lat: 35.7044, lng: 139.7866, area: '구라마에·미스지' },
    { keys: ['smoco', 'スモコ', '雷門2-19-11'], lat: 35.7104, lng: 139.7936, area: '아사쿠사' },
    { keys: ['간다 브라질', '神田伯剌西爾', '神保町1-7'], lat: 35.6952, lng: 139.7588, area: '진보초' },
    { keys: ['뉴라이트', 'ニューライト', '浅草1-33-4'], lat: 35.7124, lng: 139.7959, area: '아사쿠사' },
    { keys: ['갤런', 'ギャラン', '上野6-14-4'], lat: 35.7107, lng: 139.7753, area: '우에노' },
    { keys: ['긴자 란즈', '和蘭豆', '銀座7-3-13'], lat: 35.6708, lng: 139.7615, area: '긴자 7초메' },
    { keys: ['코조', '古城', '東上野3-39-10'], lat: 35.7127, lng: 139.7798, area: '히가시우에노' },
    { keys: ['샤르망', 'シャルマン', '松濤1-29-3'], lat: 35.6619, lng: 139.6937, area: '쇼토·오쿠시부야' },
    { keys: ['카요', 'カヨ', '富岡1-7-2'], lat: 35.6718, lng: 139.7962, area: '몬젠나카초' },

    // Key Restaurants & Bars
    { keys: ['교에이도', '共栄堂', '神保町1-6'], lat: 35.6956, lng: 139.7582, area: '진보초' },
    { keys: ['간다 마츠야', '神田まつや', '須田町1-13'], lat: 35.6961, lng: 139.7689, area: '간다' },
    { keys: ['cloudy', '蔵前1-4-8'], lat: 35.7014, lng: 139.7897, area: '구라마에' },
    { keys: ['dochaku', 'ドチャク', '西浅草2-17-11'], lat: 35.7133, lng: 139.7907, area: '니시아사쿠사' },
    { keys: ['nui.', 'nui ', '蔵前2-14-13'], lat: 35.7037, lng: 139.7929, area: '구라마에' },
    { keys: ['에티오피아 본점', 'エチオピア 本店'], lat:35.69635, lng:139.76141, area:'진보초' },
    { keys: ['스시잔마이 가미나리몬', 'すしざんまい 浅草雷門店'], lat:35.7112, lng:139.7954, area:'아사쿠사' },
    { keys: ['산사다', '三定', 'sansada'], lat:35.7109, lng:139.7967, area:'가미나리몬' },
    { keys: ['세컨드 스트리트', '下北沢東口店', '北沢2-34-3'], lat:35.663044, lng:139.668218, area:'시모키타자와' },
    { keys: ['바루세븐', '下北沢バルセブン'], lat:35.6638, lng:139.6687, area:'시모키타자와' },
    { keys: ['드래곤 구라마에', '焼小籠包ドラゴン'], lat:35.702076, lng:139.787857, area:'구라마에' },
    { keys: ['단델리온', 'ダンデライオン'], lat:35.70372, lng:139.789581, area:'구라마에' },
    { keys: ['KOMEHYO SHIBUYA'], lat:35.66091, lng:139.69886, area:'시부야' },
    { keys: ['가미야 바', '神谷バー', '浅草1-1-1'], lat: 35.7107, lng: 139.7975, area: '아사쿠사' },
    { keys: ['나미키 야부소바', '並木藪蕎麦', '雷門2-11-9'], lat: 35.7099, lng: 139.7959, area: '아사쿠사' },
    { keys: ['madei', '마데이', '浅草7-3-12', '浅草7-1-9'], lat: 35.7186, lng: 139.8035, area: '오쿠아사쿠사' },
    { keys: ['몬블랑', 'モンブラン', '浅草1-8-6'], lat: 35.7115, lng: 139.7932, area: '아사쿠사' },
    { keys: ['harmony', '하모니', 'royal park', '시오도메'], lat: 35.6634, lng: 139.7606, area: '시오도메' },
    { keys: ['dialogue', '디아로그', '北沢3-23-21'], lat: 35.6645, lng: 139.6691, area: '시모키타자와' },
    { keys: ['path', '패스', '富ヶ谷1-44-2'], lat: 35.6687, lng: 139.6889, area: '도미가야·오쿠시부야' },
    { keys: ['라 소피타', 'soffitta', 'ソフィッタ'], lat: 35.6579, lng: 139.6989, area: '시부야' },
    { keys: ['cheese stand', '치즈 스탠드'], lat: 35.6656, lng: 139.6929, area: '오쿠시부야' },
    { keys: ['유와에루', '結わえる', '蔵前2-14-14'], lat: 35.7037, lng: 139.7924, area: '구라마에' },
    { keys: ['스기타', 'すぎ田', '寿3-8-3'], lat: 35.7066, lng: 139.7916, area: '구라마에' },
    { keys: ['lug', 'hatagaya', '幡ヶ谷'], lat: 35.6769, lng: 139.6754, area: '하타가야' },
    { keys: ['paddlers', '패들러스', '西原2-26'], lat: 35.6753, lng: 139.6791, area: '니시하라' },
    { keys: ['harakado', '하라카도', 'katsu'], lat: 35.6688, lng: 139.7058, area: '하라주쿠' },

    // Culture, Shops, Vinyl, Books & Landmarks
    { keys: ['빅사이트', 'big sight', '코미케', '有明3-11'], lat: 35.6297, lng: 139.7942, area: '오다이바·빅사이트' },
    { keys: ['법륭사보물관', '法隆寺宝物館', '도쿄국립박물관'], lat: 35.7188, lng: 139.7765, area: '우에노 공원' },
    { keys: ['문화관광센터', '文化観光センター', '雷門2-18-9'], lat: 35.7107, lng: 139.7966, area: '아사쿠사' },
    { keys: ['bonus track', '本屋b&b', '日記屋', 'pianola', '代田2-36'], lat: 35.6612, lng: 139.6652, area: '시모키타자와' },
    { keys: ['new york joe', '뉴욕조', '北沢3-26'], lat: 35.6641, lng: 139.6681, area: '시모키타자와' },
    { keys: ['jet set', 'ccx', 'noill', '시모키타', 'shimokitazawa', '下北沢'], lat: 35.6626, lng: 139.6673, area: '시모키타자와' },
    { keys: ['fuglen', '후글렌', '富ヶ谷1-16'], lat: 35.6674, lng: 139.6897, area: '오쿠시부야' },
    { keys: ['spbs', 'camelback', 'monocle', '오쿠시부야', 'kamiyamacho', '神山町'], lat: 35.6652, lng: 139.6917, area: '오쿠시부야' },
    { keys: ['kitazawa bookstore', 'passage', 'echo records', 'donato', '진보초', 'jimbocho', '神保町'], lat: 35.6957, lng: 139.7580, area: '진보초' },
    { keys: ['koncent', '駒形2-6-10'], lat: 35.7087, lng: 139.7951, area: '구라마에·고마가타' },
    { keys: ['nobori', '道具屋', '寿3-7-1'], lat: 35.7072, lng: 139.7925, area: '구라마에·고토부키' },
    { keys: ['mottainai', '플리마켓', 'toc', '西五反田7-22-17', 'nishigotanda'], lat: 35.6230, lng: 139.7185, area: '고탄다' },
    { keys: ['半月', '한게츠', 'シノノメ', '시노노메'], lat: 35.7049, lng: 139.7897, area: '구라마에' },
    { keys: ['leaves coffee', '리브즈'], lat: 35.7073, lng: 139.7977, area: '구라마에' },
    { keys: ['lucent coffee', '루센트', '寿1-17-12'], lat: 35.7069, lng: 139.7908, area: '구라마에' },
    { keys: ['iki espresso', '기요스미', 'kiyosumi', '스미다강', '清澄'], lat: 35.6812, lng: 139.7924, area: '기요스미시라카와' },
    { keys: ['kindal', 'ragtag', 'berberjin', 'cat street', '캣스트리트', '하라주쿠', 'harajuku'], lat: 35.6662, lng: 139.7052, area: '하라주쿠' },
    { keys: ['jinnan', '신난', 'sullen', 'archive store', '시부야', 'shibuya'], lat: 35.6621, lng: 139.7001, area: '시부야' },
    { keys: ['yoke', 'aoyama', '아오야마', '오모테산도', 'omotesando'], lat: 35.6675, lng: 139.7132, area: '아오야마·오모테산도' },
    { keys: ['bullpen', 'ella records', '하타가야', '니시하라'], lat: 35.6755, lng: 139.6776, area: '하타가야' },
    { keys: ['salt and pepper', 'niceness', '에비스', 'ebisu'], lat: 35.6490, lng: 139.7082, area: '에비스' },
    { keys: ['cow books', '나카메구로', 'nakameguro'], lat: 35.6458, lng: 139.6980, area: '나카메구로' },
    { keys: ['skac', '가메아리'], lat: 35.7360, lng: 139.8260, area: '가메아리(북동쪽)' },
    { keys: ['신바시', 'shimbashi', '新橋'], lat: 35.6664, lng: 139.7583, area: '신바시' },
    { keys: ['긴자', 'ginza', '銀座'], lat: 35.6717, lng: 139.7649, area: '긴자' },
    { keys: ['우에노', 'ueno', '上野'], lat: 35.7138, lng: 139.7773, area: '우에노' },
    { keys: ['라디오회관', 'ラジオ会館', '外神田1-15-16'], lat:35.697903, lng:139.771906, area:'아키하바라' },
    { keys: ['만다라케 컴플렉스', 'まんだらけ コンプレックス', '外神田3-11-12'], lat:35.700379, lng:139.77052, area:'아키하바라' },
    { keys: ['스루가야', '駿河屋 秋葉原ゲーム館', '外神田3-15-4'], lat:35.70175, lng:139.77127, area:'아키하바라' },
    { keys: ['가챠폰회관', 'ガチャポン会館', '外神田3-15-5'], lat:35.70183, lng:139.771228, area:'아키하바라' },
    { keys: ['아키하바라', 'akihabara', '秋葉原'], lat: 35.6984, lng: 139.7731, area: '아키하바라' },
    { keys: ['구라마에', 'kuramae', '蔵前'], lat: 35.7034, lng: 139.7912, area: '구라마에' },
    { keys: ['아사쿠사', 'asakusa', '浅草'], lat: 35.7120, lng: 139.7966, area: '아사쿠사' }
  ];

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function isOutsideTokyo(lat, lng) {
    return lng > 139.95 || lat > 35.78 || lat < 35.56 || lng < 139.58;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function compassKo(fromLat, fromLng, toLat, toLng) {
    const dy = toLat - fromLat;
    const dx = (toLng - fromLng) * Math.cos((fromLat * Math.PI) / 180);
    const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
    const dirs = ['동쪽', '북동쪽', '북쪽', '북서쪽', '서쪽', '남서쪽', '남쪽', '남동쪽'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function relativeToBase(lat, lng, di) {
    const base = di >= 3 ? BASES[1] : BASES[0];
    const km = haversineKm(base.lat, base.lng, lat, lng);
    if (km < 0.25) return `${base.short} 숙소 바로 앞`;
    if (km < 1.0) return `${base.short}에서 ${compassKo(base.lat, base.lng, lat, lng)} 도보권 (${Math.round(km * 1000)}m)`;
    return `${base.short}에서 ${compassKo(base.lat, base.lng, lat, lng)} ${km.toFixed(1)}km`;
  }

  function resolveCoord(query, title, lat, lng) {
    if (typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng, outside: isOutsideTokyo(lat, lng), area: '' };
    }
    const hay = `${title || ''} ${query || ''}`.toLowerCase();
    // 1. Check live routeDays points first for exact matches
    if (typeof routeDays !== 'undefined' && Array.isArray(routeDays)) {
      for (const rd of routeDays) {
        for (const p of rd.points || []) {
          const pName = String(p[0] || '').toLowerCase();
          const pQuery = String(p[4] || '').toLowerCase();
          if ((pQuery && hay.includes(pQuery.slice(0, 14))) || (pName.length >= 4 && hay.includes(pName.replace(/🚬\s*/, '')))) {
            return { lat: p[2], lng: p[3], outside: isOutsideTokyo(p[2], p[3]), area: p[5] || '' };
          }
        }
      }
    }
    // 2. Check curated PLACE_COORDS registry
    for (const entry of PLACE_COORDS) {
      if (entry.keys.some((k) => hay.includes(k.toLowerCase()))) {
        return { lat: entry.lat, lng: entry.lng, outside: Boolean(entry.outside), area: entry.area };
      }
    }
    return null;
  }

  function makeProjector(bounds, W, H, pad = 22) {
    const innerW = W - pad * 2;
    const innerH = H - pad * 2;
    const cosLat = Math.cos((((bounds.minLat + bounds.maxLat) / 2) * Math.PI) / 180);
    const spanX = (bounds.maxLng - bounds.minLng) * cosLat;
    const spanY = bounds.maxLat - bounds.minLat;
    const scale = Math.min(innerW / spanX, innerH / spanY);
    const usedW = spanX * scale;
    const usedH = spanY * scale;
    const offX = pad + (innerW - usedW) / 2;
    const offY = pad + (innerH - usedH) / 2;
    return (lat, lng) => [
      offX + (lng - bounds.minLng) * cosLat * scale,
      offY + (bounds.maxLat - lat) * scale
    ];
  }

  function computeDayBounds(routes) {
    const pts = [];
    routes.forEach((r) => {
      (r.points || []).forEach((p) => {
        if (!isOutsideTokyo(p[2], p[3])) pts.push([p[2], p[3]]);
      });
    });
    if (pts.length < 2) return TOKYO_BOUNDS;
    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    pts.forEach(([la, ln]) => {
      if (la < minLat) minLat = la;
      if (la > maxLat) maxLat = la;
      if (ln < minLng) minLng = ln;
      if (ln > maxLng) maxLng = ln;
    });
    // Ensure generous spatial context (at least ~4km span) so user NEVER gets lost
    const minSpanLat = 0.036;
    const minSpanLng = 0.052;
    const padLat = Math.max(0.012, (maxLat - minLat) * 0.25);
    const padLng = Math.max(0.016, (maxLng - minLng) * 0.25);
    let bMinLat = minLat - padLat, bMaxLat = maxLat + padLat;
    let bMinLng = minLng - padLng, bMaxLng = maxLng + padLng;
    if (bMaxLat - bMinLat < minSpanLat) {
      const mid = (bMinLat + bMaxLat) / 2;
      bMinLat = mid - minSpanLat / 2; bMaxLat = mid + minSpanLat / 2;
    }
    if (bMaxLng - bMinLng < minSpanLng) {
      const mid = (bMinLng + bMaxLng) / 2;
      bMinLng = mid - minSpanLng / 2; bMaxLng = mid + minSpanLng / 2;
    }
    return {
      minLat: Math.max(TOKYO_BOUNDS.minLat, bMinLat),
      maxLat: Math.min(TOKYO_BOUNDS.maxLat, bMaxLat),
      minLng: Math.max(TOKYO_BOUNDS.minLng, bMinLng),
      maxLng: Math.min(TOKYO_BOUNDS.maxLng, bMaxLng)
    };
  }

  function polyPath(proj, coords, close = false) {
    return coords.map(([la, ln], i) => {
      const [x, y] = proj(la, ln);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ') + (close ? ' Z' : '');
  }

  /**
   * Renders a crisp interactive Tokyo Overview SVG Map.
   * options:
   *  - width, height: viewBox dimensions
   *  - routes: array of { di, route } to draw
   *  - highlight: { lat, lng, title, sub, outside, di, pi, color } | null
   *  - zoomMode: 'full' (default, entire Tokyo!) | 'day' (active day corridor)
   *  - compact: boolean (for floating minimap / radar)
   *  - showWalk, showTransit, showHotel: booleans
   */
  function renderTokyoSvg(options = {}) {
    const W = options.width || 680;
    const H = options.height || 430;
    const routes = options.routes || [];
    const highlight = options.highlight || null;
    const zoomMode = options.zoomMode === 'day' ? 'day' : 'full';
    const compact = Boolean(options.compact);
    const showWalk = options.showWalk !== false;
    const showTransit = options.showTransit !== false;
    const showHotel = options.showHotel !== false;

    const bounds = zoomMode === 'day' && routes.length === 1 ? computeDayBounds([routes[0].route]) : TOKYO_BOUNDS;
    const proj = makeProjector(bounds, W, H, compact ? 10 : 14);

    const hasAirport = routes.some(({ route }) => (route.points || []).some((p) => isOutsideTokyo(p[2], p[3])))
      || Boolean(highlight?.outside);

    // 1. Base geography
    let geo = `
      <rect x="0" y="0" width="${W}" height="${H}" fill="#f5f1e6"/>
      <path d="${polyPath(proj, TOKYO_BAY, true)}" fill="#cfe0ec" stroke="#99b6cc" stroke-width="1.2"/>
      <path d="${polyPath(proj, ODAIBA_ISLAND, true)}" fill="#ece6d8" stroke="#99b6cc" stroke-width="1.2"/>
      <path d="${polyPath(proj, SUMIDA_RIVER, false)}" fill="none" stroke="#a6c6dd" stroke-width="${compact ? 5 : 7}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(proj, IMPERIAL_PALACE, true)}" fill="#d3e3cb" stroke="#99b58d" stroke-width="1"/>
      <path d="${polyPath(proj, YOYOGI_PARK, true)}" fill="#d3e3cb" stroke="#99b58d" stroke-width="1"/>
      <path d="${polyPath(proj, UENO_PARK, true)}" fill="#d3e3cb" stroke="#99b58d" stroke-width="1"/>
    `;

    // 2. Subtle real Tokyo transit reference lines
    const linesHtml = TRANSIT_BACKBONES.map((l) => `
      <path d="${polyPath(proj, l.pts, false)}" fill="none" stroke="${l.color}" stroke-opacity="${compact ? 0.28 : 0.34}" stroke-width="${compact ? 1.4 : 2}" ${l.dash ? `stroke-dasharray="${l.dash}"` : ''} stroke-linecap="round" stroke-linejoin="round"/>
    `).join('');

    // 3. District orientation labels
    const labelsHtml = DISTRICTS.map((d) => {
      if (compact && d.sub) return '';
      const [x, y] = proj(d.lat, d.lng);
      if (x < 10 || x > W - 10 || y < 10 || y > H - 10) return '';
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="tm-district ${d.sub ? 'is-sub' : ''}" text-anchor="middle">${esc(d.name)}</text>`;
    }).join('');

    // 4. Route polylines
    let routeLines = '';
    let routeMarkers = '';
    routes.forEach(({ di, route }) => {
      const pts = route.points || [];
      const legs = route.legs || [];
      const color = route.color || '#e64227';
      legs.forEach((leg, i) => {
        const a = pts[i], b = pts[i + 1];
        if (!a || !b) return;
        if (leg[0] === 'walking' && !showWalk) return;
        if (leg[0] === 'transit' && !showTransit) return;
        if (isOutsideTokyo(a[2], a[3]) || isOutsideTokyo(b[2], b[3])) return;
        const [x1, y1] = proj(a[2], a[3]);
        const [x2, y2] = proj(b[2], b[3]);
        const isWalk = leg[0] === 'walking';
        routeLines += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${compact ? (isWalk ? 2.4 : 1.8) : (isWalk ? 3.5 : 2.6)}" stroke-opacity="${routes.length > 1 ? 0.72 : 0.92}" ${isWalk ? '' : 'stroke-dasharray="6 4"'} stroke-linecap="round"/>`;
      });

      pts.forEach((p, i) => {
        if (isOutsideTokyo(p[2], p[3])) return;
        if (!showHotel && p[5] === '호텔') return;
        const [x, y] = proj(p[2], p[3]);
        const isHot = p[5] === '호텔';
        const isKis = p[5] === '킷사텐' || String(p[0]).includes('🚬');
        const isSel = highlight && highlight.di === di && highlight.pi === i;
        const r = compact ? (isSel ? 9 : 6.5) : (isSel ? 13 : 10.5);
        routeMarkers += `
          <g class="tm-pin ${isSel ? 'is-active' : ''} ${isKis ? 'is-kis' : ''}" data-tm-day="${di}" data-tm-point="${i}" tabindex="0" role="button" aria-label="${i + 1}번 ${esc(p[0])}">
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${isHot ? '#161614' : color}" stroke="${isKis ? '#ffd07a' : '#fffdf9'}" stroke-width="${isSel ? 3 : 2}"/>
            <text x="${x.toFixed(1)}" y="${(y + (compact ? 3 : 3.8)).toFixed(1)}" class="tm-pin-num" text-anchor="middle">${i + 1}</text>
          </g>
        `;
      });
    });

    // 5. Always-visible confirmed hotel anchors (APA + Ryokan) for instant orientation
    let basesHtml = '';
    if (showHotel) {
      BASES.forEach((b, idx) => {
        const [x, y] = proj(b.lat, b.lng);
        if (x < 8 || x > W - 8 || y < 8 || y > H - 8) return;
        const labelY = idx === 0 ? y + 16 : y - 10;
        basesHtml += `
          <g class="tm-base">
            <rect x="${(x - 4.5).toFixed(1)}" y="${(y - 4.5).toFixed(1)}" width="9" height="9" fill="#161614" stroke="#ffd07a" stroke-width="1.6"/>
            ${!compact ? `<text x="${(x + 9).toFixed(1)}" y="${labelY.toFixed(1)}" class="tm-base-label">${b.icon} ${b.short}</text>` : ''}
          </g>
        `;
      });
    }

    // 6. Pulsing Highlight Beacon (the core fix: highlights on the FULL map without zooming!)
    let beaconHtml = '';
    if (highlight && typeof highlight.lat === 'number' && typeof highlight.lng === 'number') {
      if (highlight.outside) {
        beaconHtml = `
          <g class="tm-airport-chip is-active">
            <rect x="${W - 148}" y="10" width="138" height="30" fill="#e64227" stroke="#141412" stroke-width="1.8"/>
            <text x="${W - 79}" y="29" class="tm-airport-txt" text-anchor="middle" fill="#fffdf9">✈️ 나리타 T2 (동쪽 60km) ↗</text>
          </g>
        `;
      } else {
        const [bx, by] = proj(highlight.lat, highlight.lng);
        const clampedX = Math.max(12, Math.min(W - 12, bx));
        const clampedY = Math.max(12, Math.min(H - 12, by));
        const rawLabel = String(highlight.title || '').replace(/🚬\s*/, '').slice(0, compact ? 15 : 22);
        const pillW = Math.max(66, rawLabel.length * (compact ? 7.8 : 8.6) + 18);
        const flipLeft = clampedX + pillW + 14 > W;
        const flipDown = clampedY < 34;
        const lx = flipLeft ? clampedX - pillW - 10 : clampedX + 10;
        const ly = flipDown ? clampedY + 6 : clampedY - 26;
        // Draw dashed tether from base hotel to beacon for immediate sense of scale/direction!
        const refBase = BASES[(highlight.di ?? 0) >= 3 ? 1 : 0];
        const [hx, hy] = proj(refBase.lat, refBase.lng);
        const dist = haversineKm(refBase.lat, refBase.lng, highlight.lat, highlight.lng);
        const tether = dist > 0.35
          ? `<line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${clampedX.toFixed(1)}" y2="${clampedY.toFixed(1)}" stroke="#e64227" stroke-width="1.5" stroke-dasharray="3 3" stroke-opacity="0.7"/>`
          : '';
        beaconHtml = `
          <g class="tm-beacon">
            ${tether}
            <circle cx="${clampedX.toFixed(1)}" cy="${clampedY.toFixed(1)}" r="${compact ? 17 : 22}" class="tm-pulse"/>
            <circle cx="${clampedX.toFixed(1)}" cy="${clampedY.toFixed(1)}" r="${compact ? 8.5 : 10.5}" fill="#e64227" stroke="#fffdf9" stroke-width="2.5"/>
            <circle cx="${clampedX.toFixed(1)}" cy="${clampedY.toFixed(1)}" r="3" fill="#ffd07a"/>
            ${rawLabel ? `
              <rect x="${Math.max(4, Math.min(W - pillW - 4, lx)).toFixed(1)}" y="${Math.max(4, Math.min(H - 26, ly)).toFixed(1)}" width="${pillW.toFixed(1)}" height="22" fill="#161614" stroke="#ffd07a" stroke-width="1.5"/>
              <text x="${(Math.max(4, Math.min(W - pillW - 4, lx)) + pillW / 2).toFixed(1)}" y="${(Math.max(4, Math.min(H - 26, ly)) + 14.5).toFixed(1)}" class="tm-beacon-label" text-anchor="middle">${esc(rawLabel)}</text>
            ` : ''}
          </g>
        `;
      }
    } else if (hasAirport) {
      beaconHtml = `
        <g class="tm-airport-chip">
          <rect x="${W - 144}" y="10" width="134" height="24" fill="#161614" stroke="#ffd07a" stroke-width="1.3"/>
          <text x="${W - 77}" y="25.5" class="tm-airport-txt" text-anchor="middle" fill="#ffd07a">✈️ 나리타 T2 · 동쪽 70분 →</text>
        </g>
      `;
    }

    // 7. Compass & scale bar
    const scaleBar = !compact ? `
      <g class="tm-scale" transform="translate(14, ${H - 18})">
        <line x1="0" y1="0" x2="54" y2="0" stroke="#141412" stroke-width="2"/>
        <line x1="0" y1="-4" x2="0" y2="2" stroke="#141412" stroke-width="1.5"/>
        <line x1="54" y1="-4" x2="54" y2="2" stroke="#141412" stroke-width="1.5"/>
        <text x="60" y="3" class="tm-scale-txt">${zoomMode === 'day' ? '구역 확대' : '약 2km · 도쿄 전체'}</text>
      </g>
    ` : '';

    return `<svg class="tm-svg ${compact ? 'is-compact' : ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="도쿄 전체 위치 및 동선 지도">
      ${geo}${linesHtml}${labelsHtml}${routeLines}${basesHtml}${routeMarkers}${beaconHtml}${scaleBar}
    </svg>`;
  }

  // ---------- Center Map Section Controller (#mapSection) ----------
  let centerMode = 'overview'; // 'overview' (default crisp Tokyo SVG) | 'google'
  let centerZoom = 'full';     // 'full' (entire Tokyo) | 'day' (focus current day corridor)
  let centerHighlight = null;

  function renderCenterOverview(activeHighlight) {
    const host = document.getElementById('tokyoOverviewMap');
    if (!host || typeof visibleDayIndexes !== 'function' || typeof getMapRoute !== 'function') return;
    if (activeHighlight !== undefined) centerHighlight = activeHighlight;
    if (!centerHighlight) clearListHighlight();

    const indexes = visibleDayIndexes();
    const routes = indexes.map((di) => ({ di, route: getMapRoute(di) })).filter((x) => x.route);
    syncZoomButtons(routes.length === 1);
    syncProviderStatus();

    host.innerHTML = renderTokyoSvg({
      width: 580,
      height: 410,
      routes,
      highlight: centerHighlight,
      zoomMode: centerZoom,
      compact: false,
      showWalk: typeof routeShowWalk !== 'undefined' ? routeShowWalk : true,
      showTransit: typeof routeShowTransit !== 'undefined' ? routeShowTransit : true,
      showHotel: typeof routeShowHotel !== 'undefined' ? routeShowHotel : true
    });

    // Click & hover on SVG pins
    host.querySelectorAll('[data-tm-day]').forEach((pin) => {
      const selectPin = () => {
        const di = Number(pin.dataset.tmDay);
        const pi = Number(pin.dataset.tmPoint);
        highlightCenterPoint(di, pi, { scrollList: true });
      };
      pin.addEventListener('click', selectPin);
      pin.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectPin(); }
      });
    });

    updateCenterCallout();
  }

  function updateCenterCallout() {
    const bar = document.getElementById('tokyoMapCallout');
    if (!bar) return;
    if (!centerHighlight) {
      const label = typeof mapDay === 'number' && mapDay >= 0 && typeof getMapRoute === 'function'
        ? `DAY 0${mapDay + 1} · ${getMapRoute(mapDay)?.name || ''}`
        : '전체 5일 도쿄 동선';
      bar.innerHTML = `
        <div class="tm-callout-copy">
          <strong>${esc(label)}</strong>
          <span>목록의 장소를 가리키거나 탭하면 도쿄 전체 지도 위에서 위치가 반짝여요.</span>
        </div>
      `;
      return;
    }
    const h = centerHighlight;
    const rel = h.outside ? '도쿄 동쪽 약 60km · 액세스 특급 70분' : relativeToBase(h.lat, h.lng, h.di ?? 0);
    const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.query || h.title)}`;
    const dirHref = h.dirUrl || '';
    bar.innerHTML = `
      <div class="tm-callout-copy">
        <strong>${h.pi !== undefined ? `${h.pi + 1}. ` : ''}${esc(h.title)}</strong>
        <span>${esc(h.sub ? `${h.sub} · ` : '')}${esc(rel)}</span>
      </div>
      <div class="tm-callout-btns">
        ${dirHref ? `<a href="${esc(dirHref)}" target="_blank" rel="noopener" class="tm-cbtn is-red">길찾기 ↗</a>` : ''}
        <a href="${esc(mapHref)}" target="_blank" rel="noopener" class="tm-cbtn">Google 지도 ↗</a>
      </div>
    `;
  }

  function highlightCenterPoint(di, pi, { scrollList = false } = {}) {
    if (typeof getMapRoute !== 'function') return;
    const r = getMapRoute(di);
    const p = r?.points?.[pi];
    if (!p) return;
    const dirUrl = pi > 0 && typeof routeGoogleLink === 'function' ? routeGoogleLink(r, pi - 1) : '';
    centerHighlight = {
      lat: p[2],
      lng: p[3],
      outside: isOutsideTokyo(p[2], p[3]),
      title: p[0],
      sub: `${p[1]} · ${p[5]}`,
      query: p[4],
      dirUrl,
      di,
      pi,
      color: r.color
    };
    renderCenterOverview(centerHighlight);
    document.querySelectorAll('#mapRouteList .route-point').forEach((btn) => {
      const match = (Number(btn.dataset.zoomday) === di && Number(btn.dataset.zoompoint) === pi)
        || (btn.hasAttribute('data-option-point') && Number(btn.dataset.optionPoint) === pi);
      btn.classList.toggle('is-highlighted', match);
      if (match && scrollList) scrollListTo(btn);
    });
  }

  function scrollListTo(btn) {
    const list = btn.closest('.route-list');
    if (!list || list.scrollHeight <= list.clientHeight + 2) return;
    const top = btn.offsetTop - list.offsetTop;
    const target = top - (list.clientHeight - btn.offsetHeight) / 2;
    list.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
  }

  function clearListHighlight() {
    document.querySelectorAll('#mapRouteList .route-point.is-highlighted').forEach((btn) => btn.classList.remove('is-highlighted'));
  }

  function syncZoomButtons(singleDay) {
    document.querySelectorAll('[data-map-zoom]').forEach((b) => {
      const isDay = b.dataset.mapZoom === 'day';
      const act = singleDay ? b.dataset.mapZoom === centerZoom : !isDay;
      b.classList.toggle('active', act);
      b.setAttribute('aria-pressed', String(act));
      if (isDay) {
        b.disabled = !singleDay;
        b.title = singleDay ? '' : '날짜 하나를 고르면 그 날 구역만 확대해요';
      }
    });
  }

  function syncProviderStatus() {
    const status = document.getElementById('mapProviderStatus');
    if (!status) return;
    if (centerMode === 'overview') status.textContent = '도쿄 전체 동선 맵 · 즉시 표시';
    else status.textContent = typeof googleMap !== 'undefined' && googleMap ? 'Google Maps · API 연결됨' : 'Google Maps · 임베드';
  }

  function setCenterMapEngine(mode) {
    centerMode = mode === 'google' ? 'google' : 'overview';
    const canvas = document.querySelector('#mapSection .map-canvas');
    if (canvas) canvas.dataset.engine = centerMode;
    document.querySelectorAll('[data-map-engine]').forEach((b) => {
      const act = b.dataset.mapEngine === centerMode;
      b.classList.toggle('active', act);
      b.setAttribute('aria-pressed', String(act));
    });
    syncProviderStatus();
    if (centerMode === 'overview') {
      renderCenterOverview();
    } else if (typeof googleMap !== 'undefined' && googleMap && typeof paintGoogle === 'function') {
      // The JS map is skipped while hidden (fitBounds on a 0×0 box), so paint it once it is visible.
      requestAnimationFrame(paintGoogle);
    }
  }

  function setCenterZoomMode(z) {
    centerZoom = z === 'day' ? 'day' : 'full';
    renderCenterOverview();
  }

  function wireCenterControls() {
    document.querySelectorAll('[data-map-engine]').forEach((btn) => {
      btn.addEventListener('click', () => setCenterMapEngine(btn.dataset.mapEngine));
    });
    document.querySelectorAll('[data-map-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => setCenterZoomMode(btn.dataset.mapZoom));
    });
    // Hovering a stop in #mapRouteList immediately highlights its dot on the full overview map!
    const list = document.getElementById('mapRouteList');
    if (list && !list.dataset.tmWired) {
      list.dataset.tmWired = '1';
      list.addEventListener('pointerover', (e) => {
        if (e.pointerType === 'touch') return;
        const btn = e.target.closest('.route-point');
        if (!btn) return;
        const di = btn.hasAttribute('data-option-point') ? (typeof mapDay === 'number' ? mapDay : 0) : Number(btn.dataset.zoomday);
        const pi = btn.hasAttribute('data-option-point') ? Number(btn.dataset.optionPoint) : Number(btn.dataset.zoompoint);
        if (!Number.isInteger(di) || !Number.isInteger(pi)) return;
        if (centerHighlight && centerHighlight.di === di && centerHighlight.pi === pi) return;
        highlightCenterPoint(di, pi);
      });
    }
    setCenterMapEngine('overview');
  }

  window.TokyoMapEngine = {
    TOKYO_BOUNDS,
    BASES,
    PLACE_COORDS,
    isOutsideTokyo,
    haversineKm,
    relativeToBase,
    resolveCoord,
    renderTokyoSvg,
    renderCenterOverview,
    highlightCenterPoint,
    setCenterMapEngine,
    setCenterZoomMode,
    getCenterMapEngine: () => centerMode
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireCenterControls);
  } else {
    wireCenterControls();
  }
})();
