/* Lunch and dinner choices shared by the daily cards and timeline. */
const mealPlans = [
 {
  "lunch": {
   "time": "14:00",
   "end": "14:50",
   "ids": [
    "ethiopia-main"
   ],
   "note": "12/30 10:00–21:30, 주문 마감 21:00. 진보초역 A7에서 오가와마치 쪽으로 5–7분. 치킨 카레를 먹고 스즈란도리 서점가로 돌아와요."
  },
  "dinner": {
   "time": "19:40",
   "end": "20:45",
   "ids": [
    "cloudy-kuramae",
    "dragon-kuramae"
   ],
   "note": "cloudy는 평소 수요일 17:00–22:00, 음식 주문 마감 21:00. 12/30 특별영업 미확인. 영업이 불확실하거나 늦어지면 구라마에 드래곤(17:00–23:00)으로 가요."
  }
 },
 {
  "lunch": {
   "time": "13:15",
   "end": "13:50",
   "ids": [],
   "note": "현장 안내에 따라 식사 가능한 휴식 공간에서 먹어요."
  },
  "dinner": {
   "time": "18:30",
   "end": "20:15",
   "ids": [
    "zanmai-kaminarimon",
    "sushi-no-wa"
   ],
   "note": "12/31 10:00–22:30, 주문 마감 22:00. 관광센터에서 가미나리몬 쪽으로 건너가요. 줄이 길면 도보 약 8분 스시노와 다와라마치점(23:00 마감, 연말 10% 추가)으로."
  }
 },
 {
  "lunch": {
   "time": "12:30",
   "end": "13:40",
   "ids": [
    "madei-asakusa"
   ],
   "note": "1/1–3 정월 특별 메뉴로 영업해요. 평소 11:30–18:00, 정월 세부 시간은 미공개. 13:40에 우에노로 출발해요."
  },
  "dinner": {
   "time": "18:30",
   "end": "20:15",
   "ids": [
    "nui-kuramae",
    "montblanc-asakusa"
   ],
   "note": "Nui. 바는 평소 18:00–다음 날 00:30. 1/1 영업이 불확실하면 아사쿠사 몬블랑 본점의 정월 메뉴로 바꿔요. 아즈마바시점은 휴무예요."
  }
 },
 {
  "lunch": {
   "time": "12:30",
   "end": "13:45",
   "ids": [
    "bar-seven"
   ],
   "note": "1/2 12:00–22:00 영업. 이치방가이에서 피자나 파스타를 나눠 먹고 역 남서쪽으로 걸어요."
  },
  "dinner": {
   "time": "18:30",
   "end": "20:00",
   "ids": [
    "sansada-asakusa",
    "montblanc-asakusa"
   ],
   "note": "가미나리몬 옆 산사다에서 덴동이나 덴푸라를 먹어요. 토요일 11:00–21:30, 주문 마감 21:00. 조기 마감·긴 줄이면 몬블랑 아사쿠사 본점 또는 포장으로 바꿔요."
  }
 },
 {
  "lunch": {
   "time": "13:25",
   "end": "14:20",
   "ids": [
    "dragon-kuramae"
   ],
   "note": "1/3 11:30–23:00 브레이크 없이 영업해요. 구운 샤오룽바오를 먹고 단델리온으로 걸어가요. 유와에루와 스기타는 신년 영업 미확인."
  },
  "dinner": {
   "time": "18:50",
   "end": "19:15",
   "ids": [
    "otaki-narita"
   ],
   "note": "국제선 출국심사 후 T2 본관 2층에서 소바나 우동. 줄이 길거나 탑승구가 멀면 포장 간식으로 바꿔요. 늦어도 19:15에 출발해 19:35까지 탑승구 도착. 탑승권 안내가 우선이에요."
  }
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
      plan.lunch.ids = ['lug-hatagaya'];
      plan.lunch.note = '하타가야 로컬 카페·비스트로 LUG(1/2 영업 확인 후 방문)에서 점심.';
    } else if(['books','east'].includes(planChoices.shops)) {
      plan.lunch.ids = planChoices.shops==='east'?['dragon-kuramae']:['zanmai-shibuya'];
      plan.lunch.note = planChoices.shops==='east'?'구라마에 드래곤에서 점심을 먹어요.':'시부야를 지날 때 우다가와초에서 점심을 먹어요.';
    }
  }
  return plan;
}
function mealStop(di,key,previous={}) {
  const meal=mealsForDay(di)[key], food=foods.find(f=>f.id===meal.ids[0]);
  return {...previous,t:meal.time,end:meal.end,title:mealLabels[key]+' · '+food.name.split(' · ')[0],cat:'식사',desc:meal.note,place:food.query,book:previous.foodId===food.id&&previous.book?previous.book:food.menu,foodId:food.id,meal:key,mealCandidates:meal.ids,checkId:previous.checkId||'meal-'+key,hideScenePhoto:false};
}
function applyDailyMeals(di,d) {
  d.stops=d.stops.map(stop=>{
    if(stop.checkId==='meal-lunch' && di!==1) return mealStop(di,'lunch',stop);
    if(['meal-dinner','dinner-day4'].includes(stop.checkId)) return mealStop(di,'dinner',stop);
    return stop;
  });
  return d;
}
function renderMealCandidateLinks(stop) {
  return `<nav class="meal-candidate-links" aria-label="${mealLabels[stop.meal]} 식당 후보">${stop.mealCandidates.map(id=>{const f=foods.find(x=>x.id===id);return `<a href="#food-${f.id}" data-food-jump="${f.id}">${photoEscape(f.name)} · 메뉴 보기 ↗</a>`;}).join('')}</nav>`;
}
