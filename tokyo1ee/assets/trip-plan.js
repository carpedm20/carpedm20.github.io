/* One shared trip plan drives the sidebar, timeline, map, meals and hotel views. */
const validShopPlans=['base','harajuku','fashion','local','books','east'];
const planChoices=(()=>{try{const old=JSON.parse(localStorage.getItem('tokyo-plan-v1')||'{}'),p=JSON.parse(localStorage.getItem('tokyo-plan-v3')||localStorage.getItem('tokyo-plan-v2')||'{}');const saved=p.shops||old.shops;return {night:'base',shops:validShopPlans.includes(saved)?saved:'base'}}catch{return {night:'base',shops:'base'}}})();
const planLabels={base:'시모키타자와·아사쿠사',harajuku:'하라주쿠·캣스트리트 빈티지',fashion:'아오야마·하라주쿠 디자인',local:'하타가야·우에하라 작은 숍',books:'에비스·나카메구로 책과 옷',east:'동쪽 도쿄 아트·책'};
const planChanges={
 harajuku:{skip:'시모키타자와 BONUS TRACK·빈티지',add:'하라주쿠·캣스트리트·신난 디자이너 빈티지 2–3곳',join:'16시쯤 료칸 복귀(유동적) → 아사쿠사 저녁 → 21:30 전세탕'},
 fashion:{skip:'시모키타자와 낮 탐방',add:'아오야마·오모테산도 디자이너 플래그십 6곳 중 2–3곳 선택',join:'16시쯤 료칸 복귀(유동적) → 아사쿠사 저녁 → 21:30 전세탕'},
 local:{skip:'시모키타자와 낮 탐방',add:'하타가야·니시하라 로컬 숍 6곳 중 2–3곳 + LUG 브런치',join:'16시쯤 료칸 복귀(유동적) → 아사쿠사 저녁 → 21:30 전세탕'},
 books:{skip:'시모키타자와 낮 탐방',add:'에비스·나카메구로 독립서점·아트북 6곳 중 가까운 구역 선택',join:'16시쯤 료칸 복귀(유동적) → 아사쿠사 저녁 → 21:30 전세탕'},
 east:{skip:'시모키타자와 서쪽 이동',add:'가메아리 SKAC · 요시와라 · 구라마에 동쪽 아트·책 집중',join:'16시쯤 료칸 복귀(유동적) → 아사쿠사 저녁 → 21:30 전세탕'}
};
function selectedPlanId(di){return di===3&&planChoices.shops!=='base'?planChoices.shops:null}
function planFlow(di){const id=selectedPlanId(di);if(!id)return '';const c=planChanges[id];return `<div class="plan-flow" aria-label="1월 2일 일정 교체 흐름"><b>1/2 · ${photoEscape(planLabels[id])}</b><div class="flow-removed"><small>기본 대신 생략</small><span>${c.skip}</span></div><span class="flow-arrow" aria-hidden="true">↓ 대신</span><div class="flow-selected"><small>선택한 동선</small><span>${c.add}</span></div><span class="flow-arrow" aria-hidden="true">↓ 료칸 합류</span><div class="flow-join">${c.join}</div><p>아래 일정·지도·식사에 반영했어요. 10시부터 짐 보관, 15–21시 체크인, 21:30 전세탕 예약 확정.</p></div>`}
function renderPlanPanel(){const host=document.querySelector('#tripPlanPanel');if(!host)return;host.innerHTML=`<section class="trip-plan-details" aria-labelledby="planPanelTitle"><header class="plan-panel-heading"><h3 id="planPanelTitle">1/2 동네 선택</h3><p>시모키타 기본 · 취향별 교체</p></header><p class="plan-help">고르면 1/2 일정·지도·식당이 함께 바뀌어요. 료칸(21시 마감) 동선은 자동 유지.</p><fieldset><legend>1/2 (토) 어느 골목을 걸을까?</legend>${validShopPlans.map(id=>`<label><input type="radio" name="plan-shops" value="${id}" ${planChoices.shops===id?'checked':''}><span>${id==='base'?'시모키타자와·아사쿠사 (추천)':planLabels[id]}<small>${id==='base'?'빈티지·선로 산책·료칸 휴식':planChanges[id].add.split(' + ')[0]}</small></span></label>`).join('')}</fieldset><fieldset><legend>확정 숙소</legend><p class="plan-help">APA 구라마에키타 (12/30–1/2) → 료칸 카모가와 아사쿠사 (1/2–1/3)</p></fieldset></section>`;host.querySelectorAll('input').forEach(input=>input.onchange=()=>{const name=input.name,value=input.value;planChoices.shops=value;try{localStorage.setItem('tokyo-plan-v3',JSON.stringify(planChoices))}catch{}day=3;mapDay=3;foodFilter=3;refreshPlanViews();host.querySelector(`input[name="${name}"][value="${value}"]`)?.focus({preventScroll:true})})}
function refreshPlanViews(){save('tokyo-mapday',mapDay);mapOptionId=selectedPlanId(mapDay);mapOptionGroup='base';renderPlanPanel();renderDays();renderMapFilters();renderMapList();renderMapCanvas();renderFoods();renderHotels();renderVisualJourney();renderDiscoveryGuide();renderOvernightGuide();const status=document.querySelector('#planStatus');if(status)status.textContent=`1/2 ${planLabels[planChoices.shops]} · APA 구라마에 3박 + 료칸 카모가와 1박`}
function attachPlanPanel(){const panel=document.querySelector('#tripPlanPanel');if(!panel)return;const mobile=matchMedia('(max-width:760px)').matches;const slot=document.querySelector(mobile?'#mobilePlanSlot':'#sidebarPlanSlot');if(slot)slot.append(panel)}
const shopAreaPhotos={'jinbocho-books':'discover-cow','shimokita-indie':'discover-flotsam','okushibuya-select':'shibuya','harajuku-vintage':'catstreet','shibuya-vintage':'shibuya','aoyama-design':'discover-yoke','hatagaya-local':'discover-bullpen','ebisu-books':'discover-cow','east-art':'discover-skac','akiba-culture':'akihabara','akiba-adult':'akihabara'};
function shopActivityStop(id,t){const c=shopClusters[id];return {t,title:c.title,cat:'골목 탐방',desc:c.note||'마음에 드는 2–3곳만 천천히 걸어봐요.',shopCluster:id,photo:shopAreaPhotos[id],hideScenePhoto:true,checkId:'browse-'+id}}
function shoppingMapRoute(di){const base=routeDays[di],hotel=mapBaseHotel(),shoppingNote='동네 간 매끄러운 도보 흐름 기준입니다. 모든 후보를 돌지 않고 끌리는 2–3곳만 여유롭게 즐겨요.';
 if(di===0)return {...base,name:base.name,note:'16:00 진보초에서 출발해 전자상가를 남쪽부터 북쪽으로 걸어요. 18:30 스에히로초역으로 출발해요.',flexibleShopping:true,shopActivityId:'jinbocho-books'};
 const id=planChoices.shops;
 if(id==='base')return {...base,name:'01/02 · 시모키타자와 → 아사쿠사 료칸과 저녁',note:shoppingNote,flexibleShopping:true,shopActivityId:'shimokita-indie'};
 const areas={
  harajuku:[['하라주쿠·캣스트리트','낮 · 디자이너 빈티지 2–3곳',35.6657,139.7047,'Cat Street Harajuku Tokyo','빈티지','catstreet'],['시부야 신난','오후 · 아카이브 빈티지',35.664,139.7001,'Jinnan Shibuya Tokyo','쇼핑','shibuya']],
  fashion:[['아오야마·오모테산도','낮 · 디자이너 플래그십 2–3곳',35.6703823,139.714396,'Omotesando Aoyama Tokyo','디자인','discover-yoke']],
  local:[['하타가야·니시하라','낮 · 로컬 리빙·바이닐 & LUG',35.6755182,139.6776108,'Nishihara Hatagaya Tokyo','로컬','discover-bullpen']],
  books:[['에비스 · 아트북과 진','낮 · SALT AND PEPPER · POST',35.651919,139.7065445,'Ebisu Tokyo','서점','discover-salt'],['나카메구로 · 강변 서점','오후 · COW BOOKS · dessin',35.6477149,139.6959823,'Nakameguro Tokyo','서점','discover-cow']],
  east:[['가메아리 · SKAC','아트북·바이닐 공간 (요시와라·구라마에 확장)',35.763609,139.84018,'SKAC Kameari Tokyo','아트','discover-skac']]
 }[id];
 const points=[...base.points.slice(0,2),...areas,...base.points.slice(-4)];
 const legs=[base.legs[0],['transit','아사쿠사역 → 선택한 동네'],...areas.slice(1).map(()=>['walking','동네 산책']),['transit','아사쿠사 료칸 복귀'],...base.legs.slice(-3)];
 return {...base,name:'01/02 · '+planLabels[id],note:shoppingNote,walkLoop:areas.map(p=>p[4]),points:points.map(p=>[...p]),legs,flexibleShopping:true,shopActivityId:shopClustersForPlan(id)[0]};
}
function openShopActivity(id,di=3){day=di;foodFilter=di;setMapDay(di);renderDays();const el=document.getElementById('shop-activity-'+id);el?.scrollIntoView({behavior:'smooth',block:'start'});el?.querySelector('a')?.focus({preventScroll:true})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-shop-activity-jump]');if(a){e.preventDefault();openShopActivity(a.dataset.shopActivityJump,+(a.dataset.shopDay||3))}});
function plannedDay(di){const base=days[di];let d={...base,stops:base.stops.map((s,i)=>({...s,checkId:s.checkId||String(i)}))};
 const id=selectedPlanId(di);
 if(di===0){
  // Insert Jinbocho curated shop cluster right into the Jinbocho walk stop
  const walkIdx=d.stops.findIndex(s=>s.checkId==='jinbocho-walk');
  if(walkIdx>=0)d.stops[walkIdx]={...d.stops[walkIdx],shopCluster:'jinbocho-books'};
 }
 if(di===3){
  const shopIds=shopClustersForPlan(planChoices.shops);
  if(planChoices.shops==='base'){
   const s1=d.stops.findIndex(s=>s.checkId==='shimokita-walk');
   if(s1>=0)d.stops[s1]={...d.stops[s1],shopCluster:'shimokita-indie'};
  } else {
   d.head='1/2 · '+planLabels[planChoices.shops]+' & 료칸의 밤';
   d.desc=planChanges[planChoices.shops].add;
   d.tip=planChanges[planChoices.shops].join;
   d.warning='1/2 신년 특별영업·휴무를 먼저 확인해요. 10시부터 짐 보관, 15–21시 체크인, 21:30 전세탕 예약 확정.';
   const byCheck=k=>base.stops.find(s=>s.checkId===k);
   const moveStop={...byCheck('move-ryokan')};
   const dest=shoppingMapRoute(3).points.slice(2,-4);
   const depart={t:'10:15',end:'11:30',title:planLabels[id]+' 이동',cat:'교통',desc:'짐을 맡긴 뒤 선택한 동네로 이동해요.',place:dest[0][4],checkId:'shopping-start',leg:{from:moveStop.place,to:dest[0][4],mode:'transit',min:'최대 75분',how:'당일 열차 시간 확인'}};
   const lunch={checkId:'meal-lunch'};
   const back={...byCheck('return-ryokan'),title:planLabels[id]+' → 아사쿠사',ride:undefined,desc:'16시 전후 자율 복귀. 출발지에서 당일 경로를 확인해요.',leg:{from:dest[dest.length-1][4],to:moveStop.place,mode:'transit',min:'약 75분 확보',how:'아사쿠사로 복귀'}};
   const browse=(i,t,end)=>({...shopActivityStop(shopIds[i],t),t,end});
   const pm=shopIds.length>1?[browse(1,'13:45','14:45')]:[];
   d.stops=[moveStop,depart,browse(0,'11:30','12:30'),lunch,...pm,back,...d.stops.slice(d.stops.findIndex(x=>x.checkId==='checkin-ryokan'))];
  }
 }
 return applyDailyMeals(di,d);
}
function plannedMapRoute(di){if(di===0||di===3)return shoppingMapRoute(di);return routeDays[di];}
function planChecklistKey(di,stop,i){return di+'-'+(stop.checkId??i)}
