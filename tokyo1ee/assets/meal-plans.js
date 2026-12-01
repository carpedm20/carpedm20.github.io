/* Lunch and dinner choices shared by the daily cards and timeline. */
const mealPlans = [
  {
    lunch: {time:'14:00', end:'14:55', ids:['kyoeido-jinbocho','kanda-matsuya'], note:'진보초 고서점 거리 도착 후 늦은 점심. 1924년 수마트라 카레(교에이도) 또는 도보 8분 노포 수타 소바(간다 마츠야) 중 한 곳을 골라요.'},
    dinner: {time:'18:30', end:'20:00', ids:['cloudy-kuramae','dochaku-asakusa'], note:'구라마에 숙소 도보권 저녁! 공원 앞 타코·내추럴 와인 바(cloudy, 호텔 8분) 또는 고민가 내추럴 와인 비스트로(Dochaku). 밤에 전철 안 타고 걸어 귀가해요.'}
  },
  {
    lunch: {time:'10:30', end:'11:10', ids:['nui-kuramae','butadaigaku-shimbashi'], note:'코미케(11:30 출발) 전 든든히 챙기기. APA 도보 5분 Nui.에서 아침 커피·브런치를 먹거나, 유리카모메 환승역 신바시 바로 앞 부타다이가쿠에서 빠르게 부타동 한 그릇.'},
    dinner: {time:'18:30', end:'20:15', ids:['kamiya-bar-asakusa','namiki-yabusoba'], note:'신바시로 다시 나가지 않고 숙소 옆 아사쿠사에서 송년! 1880년 일본 최초 바(가미야 바 · 덴키브란+양식) 또는 오미소카 토시코시 소바(나미키 야부소바, 조기 마감 주의).'}
  },
  {
    lunch: {time:'12:30', end:'14:00', ids:['madei-asakusa','harmony'], note:'1/1 정월 점심. 오쿠아사쿠사 조용한 가정식(madei, 정월 영업 실적) 또는 확실한 신년 호텔 런치를 원하면 오에도선 직통 시오도메 HARMONY(예약).'},
    dinner: {time:'18:30', end:'20:00', ids:['nui-kuramae','montblanc-asakusa'], note:'우에노 킷사텐 뒤 숙소 동네에서 느긋한 새해 저녁. 구라마에 Nui. 라운지 바(도보 5분) 또는 1/1 영업 실적 확실한 아사쿠사 철판 함박(몬블랑).'}
  },
  {
    lunch: {time:'점심', ids:['dialogue-shimokita','cheese-stand-shibuya'], note:'시모키타자와 빕구르망 비스트로(DIALOGUE) 또는 오쿠시부야 수제 부라타·화덕피자(SHIBUYA CHEESE STAND). 1/2 신년 영업 확인 후 한 곳을 골라요.'},
    dinner: {time:'17:45', end:'19:15', ids:['path-tomigaya','soffitta-shibuya'], note:'료칸 카모가와 체크인(21:00 마감) 전에 여유 있게 먹는 이른 저녁! 오쿠시부야 비스트로 PATH 또는 시부야역 5분 화덕피자 라 소피타 → 19:30 긴자선 직통으로 아사쿠사 복귀.'}
  },
  {
    lunch: {time:'13:25', end:'14:25', ids:['yuwaeru-kuramae','sugita-kuramae'], note:'고탄다 플리마켓에서 돌아와 구라마에역 도보 3분 점심. 부드러운 네카세 현미 정식(유와에루) 또는 미쉐린 빕구르망 돈카츠(스기타). 1/3 영업 확인해요.'},
    dinner: {time:'17:30', end:'18:40', ids:['sojibo-narita','ganso-sushi-narita'], note:'나리타 T2 도착 → 트리니티 체크인·수하물 먼저 → 4층(보안검색 전)에서 소바 또는 초밥으로 마무리.'}
  }
];
const mealLabels = {lunch:'점심', dinner:'저녁'};
function mealsForDay(di) {
  const plan = Object.fromEntries(Object.entries(mealPlans[di]).map(([key,meal])=>[key,{...meal,ids:[...meal.ids]}]));
  if(di===3) {
    if(['harajuku','fashion'].includes(planChoices.shops)) {
      plan.lunch.ids = ['harakado','ohno-harajuku'];
      plan.lunch.note = '하라주쿠·아오야마 동선 점심. 하라카도 5층 브랜드 돈카츠 또는 로스트비프 오노 중 줄이 짧은 곳으로.';
    } else if(planChoices.shops==='local') {
      plan.lunch.ids = ['lug-hatagaya','cheese-stand-shibuya'];
      plan.lunch.note = '하타가야 로컬 카페·비스트로 LUG 또는 오쿠시부야 SHIBUYA CHEESE STAND에서 점심.';
    } else if(['books','east'].includes(planChoices.shops)) {
      plan.lunch.ids = ['cheese-stand-shibuya','kabenoana-shibuya'];
      plan.lunch.note = '시부야·오쿠시부야에서 점심 후 선택한 탐방 동네로 이동해요.';
    }
  }
  return plan;
}
function mealStop(di,key,previous={}) {
  const meal=mealsForDay(di)[key], food=foods.find(f=>f.id===meal.ids[0]);
  return {...previous,t:meal.time,end:meal.end,title:mealLabels[key]+' · '+food.name.split(' · ')[0],cat:'식사',desc:meal.note,place:food.query,book:previous.foodId===food.id&&previous.book?previous.book:food.menu,foodId:food.id,meal:key,mealCandidates:meal.ids,checkId:previous.checkId||'meal-'+key,hideScenePhoto:false};
}
function applyDailyMeals(di,d) {
  const replace=(id,key)=>{const i=d.stops.findIndex(s=>s.foodId===id);if(i>=0)d.stops[i]=mealStop(di,key,d.stops[i]);};
  if(di===0) {
    if(d.stops.some(s=>s.foodId==='kyoeido-jinbocho')) replace('kyoeido-jinbocho','lunch');
    else d.stops.splice(4,0,mealStop(di,'lunch'));
    replace('cloudy-kuramae','dinner');
  }
  if(di===1) {
    if(d.stops[0] && d.stops[0].end>'10:30') d.stops[0].end='10:20';
    if(!d.stops.some(s=>s.meal==='lunch')) d.stops.splice(1,0,mealStop(di,'lunch'));
    replace('kamiya-bar-asakusa','dinner');
  }
  if(di===2) {
    replace('madei-asakusa','lunch');
    if(d.stops.some(s=>s.foodId==='nui-kuramae')) replace('nui-kuramae','dinner');
    else d.stops.push(mealStop(di,'dinner'));
  }
  if(di===3) {
    const i=d.stops.findIndex(s=>s.t==='점심'||s.meal==='lunch'||s.foodId==='dialogue-shimokita');
    if(i>=0) d.stops[i]=mealStop(di,'lunch',d.stops[i]);
    replace('path-tomigaya','dinner');
  }
  if(di===4) {
    const lunch=d.stops.findIndex(s=>s.title.startsWith('구라마에') && s.cat==='식사');
    if(lunch>=0) d.stops[lunch]=mealStop(di,'lunch',{...d.stops[lunch],checkId:'meal-lunch'});
    const check=d.stops.findIndex(s=>s.title.startsWith('체크인·수하물'));
    if(check>=0){
      d.stops[check]={...d.stops[check],title:'체크인·수하물',end:'17:30',desc:'트리니티 카운터에서 체크인·위탁수하물 먼저. 쇼핑 짐은 위탁으로.'};
      d.stops.splice(check+1,0,mealStop(di,'dinner'));
    }
  }
  return d;
}
function renderMealCandidateLinks(stop) {
  return `<nav class="meal-candidate-links" aria-label="${mealLabels[stop.meal]} 식당 후보">${stop.mealCandidates.map(id=>{const f=foods.find(x=>x.id===id);return `<a href="#food-${f.id}" data-food-jump="${f.id}">${photoEscape(f.name)} · 메뉴 보기 ↗</a>`;}).join('')}</nav>`;
}
