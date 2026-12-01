// 탑승 카드(ride) 데이터가 빠짐없이 들어있는지 확인: node tests/transit-rides.test.cjs
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const start = html.indexOf('const days=') + 'const days='.length;
const days = JSON.parse(html.slice(start, html.indexOf('\n];', start) + 2));

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/transit-rides.js'), 'utf8'), sandbox);
const { renderRide, renderDayRides } = sandbox.window;

const LINES = ['access', 'asakusa', 'oedo', 'shinjuku', 'ginza', 'chiyoda', 'inokashira', 'jrsobu', 'yurikamome'];
let rides = 0;
days.forEach((day, di) => {
  day.stops.forEach((stop) => {
    if (!stop.ride) return;
    stop.ride.forEach((step) => {
      if (step.walk) return;
      rides++;
      const where = `day ${di + 1} ${stop.t} ${stop.title}`;
      assert(LINES.includes(step.line), `${where}: unknown line ${step.line}`);
      for (const key of ['from', 'dir', 'next', 'to', 'stops']) assert(step[key], `${where}: missing ${key}`);
    });
    assert(renderRide(stop).includes('ride-card'), `${stop.title}: card not rendered`);
  });
  // 숙소 밖으로 열차를 타는 날은 요약이 있어야 해요
  assert(renderDayRides(day).includes('오늘 탈 열차'), `day ${di + 1}: no ride summary`);
});

// 공항 왕복은 반드시 안내돼야 해요
assert(days[0].stops.some((s) => (s.ride || []).some((r) => r.line === 'access')), '12/30 airport ride missing');
assert(days[4].stops.some((s) => (s.ride || []).some((r) => r.line === 'access')), '1/3 airport ride missing');
// 예전 숙소(다이몬)가 일정에 남아있지 않아야 해요
assert(!JSON.stringify(days).includes('Fresa Inn Daimon'), 'old hotel still in itinerary');

// routeDays 정합성 검사: 모든 날짜의 구간 수 = 정류장 수 - 1, 도보 루프 존재
const rStart = html.indexOf('const routeDays=') + 'const routeDays='.length;
const routeDays = JSON.parse(html.slice(rStart, html.indexOf('\n];', rStart) + 2));
assert.strictEqual(routeDays.length, 5, 'expected 5 routeDays');
routeDays.forEach((r, di) => {
  assert(Array.isArray(r.points) && r.points.length >= 5, `routeDays[${di}] too few points`);
  assert.strictEqual(r.legs.length, r.points.length - 1, `routeDays[${di}] legs mismatch points`);
  assert(Array.isArray(r.walkLoop) && r.walkLoop.length >= 2, `routeDays[${di}] missing walkLoop`);
  r.points.forEach((p, pi) => {
    assert(typeof p[2] === 'number' && p[2] > 35.5 && p[2] < 36.0, `routeDays[${di}].points[${pi}] bad lat`);
    assert(typeof p[3] === 'number' && p[3] > 139.5 && p[3] < 140.5, `routeDays[${di}].points[${pi}] bad lng`);
  });
});

console.log(`ok - ${rides} train rides & ${routeDays.length} routeDays checked across ${days.length} days`);
