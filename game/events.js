// 0.80I: deterministic city events, synchronized in room state.
function randomI(v) {
  v.rngI = Math.imul(v.rngI || 1, 1664525) + 1013904223 >>> 0;
  return v.rngI / 4294967296;
}
const cityKindsI = ['Неоновый фестиваль: магазин −20%', 'Экономический кризис: доход −30%', 'Технологическая выставка: магазин −10%'];
// Synchronized news journal. Order shares the chat sequence but records are
// separate, so older chat clients cannot erase city notices with a chat send.
const cityNewsInfo2329 = [
  {title:'Неоновый фестиваль', effect:'Покупки в магазинах дешевле на 20%.'},
  {title:'Экономический кризис', effect:'Доход убежищ сокращён на 30%.'},
  {title:'Технологическая выставка', effect:'Покупки в магазинах дешевле на 10%.'}
];
function cityNewsAppend2329(v, event, phase) {
  if(!cityNewsInfo2329[event?.kind] || !Number.isInteger(event.kind)) return;
  const records = Object.values(v.cityNews2329 || {}).filter(m =>
    m && Number.isSafeInteger(m.id) && m.id > 0).sort((a,b)=>a.id-b.id).slice(-19);
  const chat = v.chat2328 || {};
  const lastMessage = Object.values(chat.messages || {}).reduce((n,m)=>Math.max(n,Number.isSafeInteger(m?.id)?m.id:0),0);
  const id = Math.max(Number.isSafeInteger(chat.seq)?chat.seq:0,lastMessage,records[records.length-1]?.id || 0)+1;
  if(!Number.isSafeInteger(id))return;
  v.cityNews2329 = records.concat({id,kind:event.kind,phase,day:v.day,until:event.until});
  v.chat2328 = {...chat,seq:id};
}
function cityPriceI(v) {
  return v.cityI?.kind === 0 ? .8 : v.cityI?.kind === 2 ? .9 : 1;
}
function cityIncomeI(v) {
  return v.cityI?.kind === 1 ? .7 : 1;
}
function populateI(v) {
  v.eventsI = v.eventsI || {};
  let cells = [];
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    let k = x + '_' + y;
    if (!road(x, y) && !building(x, y) && !v.gangs?.[k] && !v.loot?.[k] && !slots.some(h => v[h].x === x && v[h].y === y) && !v.eventsI[k]) cells.push(k);
  }
  while (Object.keys(v.eventsI).length < 12 && cells.length) {
    let k = cells.splice(Math.floor(randomI(v) * cells.length), 1)[0];
    v.eventsI[k] = {
      kind: Math.floor(randomI(v) * 10),
      taken: 0
    };
  }
}
const newI = newGame;
newGame = function (id) {
  let v = newI(id);
  v.rngI = parseInt(id.slice(8, 16), 16) >>> 0;
  v.nextCityI = 6 + Math.floor(randomI(v) * 6);
  populateI(v);
  return v;
};
function encounterI(v, p) {
  let z = v.eventsI?.[p.x + '_' + p.y];
  if (!z || z.taken) return false;
  if(z.kind===1&&!canReceive2333(p,"bigmed")){v.notice=BAG_FULL2333;return false;}
  z.taken = v.day;
  p.bag = p.bag || {};
  if (z.kind === 0) {
    p.cash += 500;
    v.notice = 'Тайник: +500 кредитов';
  } else if (z.kind === 1) {
    addBag2333(p,"bigmed");
    v.notice = 'Найдена большая аптечка';
  } else if (z.kind === 2) {
    let loss = Math.min(p.cash, 200);
    p.cash -= loss;
    v.notice = 'Карманник: −' + loss + ' кредитов';
  } else if (z.kind === 3) {
    let r = healthRecords(p);
    r.forEach(a => {
      if (!a.until) a.hp = Math.min(types[a.k][2], a.hp + 5);
    });
    setArmyC(p, r);
    v.notice = 'Уличный медик: +5 HP отряду';
  } else {
    gainXp2335(p,100);
    v.notice = 'Терминал данных: +'+(hasImplant2335(p,'neurochip')?110:100)+' XP';
  }
  return true;
}
const collectI = collect;
collect = function (v, p) {
  collectI(v, p);
  encounterI(v, p);
};
function cityDayI(v) {
  if (v.cityI && v.day >= v.cityI.until) {
    cityNewsAppend2329(v,v.cityI,'end');
    delete v.cityI;
    v.nextCityI = v.day + 5 + Math.floor(randomI(v) * 6);
  }
  if (!v.cityI && v.nextCityI && v.day >= v.nextCityI) {
    v.cityI = {
      kind: Math.floor(randomI(v) * 3),
      until: v.day + 1 + Math.floor(randomI(v) * 3)
    };
    cityNewsAppend2329(v,v.cityI,'start');
  }
  Object.keys(v.eventsI || {}).forEach(k => {
    let z = v.eventsI[k];
    if (z.taken && v.day - z.taken >= 5) delete v.eventsI[k];
  });
  if (v.eventsI) populateI(v);
}
const respawnI = respawn;
respawn = function (v) {
  respawnI(v);
  cityDayI(v);
};
const drawI = draw;
draw = function () {
  drawI();
  if (!g?.started || g.battle || g.resultG || !g.cityI) return;
  rect(8, 8, 944, 30, '#16102c');
  c.fillStyle = '#ffdc88';
  c.font = '16px monospace';
  c.fillText('NEON FM // ' + cityKindsI[g.cityI.kind] + ' · до дня ' + g.cityI.until, 16, 29);
};
const diagI = globalDiagnostics;
globalDiagnostics = function () {
  let r = diagI();
  function t(name, expected, fn) {
    try {
      let actual = fn();
      r.push({
        group: 'События города',
        name,
        expected,
        actual,
        ok: JSON.stringify(actual) === JSON.stringify(expected)
      });
    } catch (e) {
      r.push({
        group: 'События города',
        name,
        expected,
        actual: String(e),
        ok: false
      });
    }
  }
  function f() {
    return newGame('1234567890abcdef1234567890abcdef');
  }
  t('12 событий на карте', 12, () => Object.keys(f().eventsI).length);
  t('Воспроизводимость событий', true, () => JSON.stringify(f().eventsI) === JSON.stringify(f().eventsI));
  t('Тайник нельзя собрать дважды', [true, false, 2500], () => {
    let v = f();
    v.eventsI = {
      [v.blue.x + '_' + v.blue.y]: {
        kind: 0,
        taken: 0
      }
    };
    return [encounterI(v, v.blue), encounterI(v, v.blue), v.blue.cash];
  });
  t('Потери не создают долг', 0, () => {
    let v = f();
    v.blue.cash = 10;
    v.eventsI = {
      [v.blue.x + '_' + v.blue.y]: {
        kind: 2,
        taken: 0
      }
    };
    encounterI(v, v.blue);
    return v.blue.cash;
  });
  t('Скидки и кризис', [.8, .7, .9], () => [cityPriceI({
    cityI: {
      kind: 0
    }
  }), cityIncomeI({
    cityI: {
      kind: 1
    }
  }), cityPriceI({
    cityI: {
      kind: 2
    }
  })]);
  t('Начало и окончание события', [true, false], () => {
    let v = f();
    v.day = v.nextCityI;
    cityDayI(v);
    let a = !!v.cityI;
    v.day = v.cityI.until;
    cityDayI(v);
    return [a, !!v.cityI];
  });
  return r;
};

// 0.80J: abandoned territory and independent AI garrisons.
function releaseJ(v) {
  Object.keys(v.occupationC || {}).forEach(h => {
    let o = v.occupationC[h];
    if (!(o.guard || []).length && !nearC(v[o.holder], h)) delete v.occupationC[h];
  });
}
function guardBattleJ(v, h, o) {
  let b = {
    key: 'guard_' + h,
    instance230: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
    guardJ: h,
    round: 1,
    energy: startingEnergy2335(v[v.turn]),
    units: {},
    serial: 20,
    log: 'Бой с гарнизоном'
  };
  if (!army80(v[v.turn], b, 'a')) {
    v.notice = 'Нет здоровых стартовых бойцов';
    return false;
  }
  let ready = (o.guard || []).map((z, i) => ({
    z,
    i
  })).filter(a => !a.z.until);
  if (!ready.length) {
    captureC(v, h, v.turn);
    return true;
  }
  ready.slice(0, 10).forEach(({
    z,
    i
  }, n) => {
    let id = 'e' + n,
      u = unit(z.k, 'e', 13 - Math.floor(n / 5) * 2, 1 + n % 5 * 2, id);
    u.hp = z.hp;
    u.rosterIndex = i;
    b.units[id] = u;
  });
  v.battle = b;
  b.hero80 = v[v.turn].hero;
  Object.values(b.units).forEach(u => enter(b, u));
  ratsG(b, 'a', b.hero80);
  advance(v);
  return true;
}
const finishJ = finish;
finish = function (v, win) {
  let b = v.battle,
    h = b?.guardJ;
  if (!h) return finishJ(v, win);
  let k = v.turn,
    o = v.occupationC[h],
    p = v[k];
  saveHealth(p, b, v.day);
  let guard = {
    roster: (o.guard || []).map(z => z.k).join(','),
    healthRecords: o.guard
  };
  let mirror = {
    units: {}
  };
  Object.values(b.units).filter(u => u.side === 'e').forEach(u => mirror.units[u.id] = {
    ...u,
    side: 'a'
  });
  saveHealth(guard, mirror, v.day);
  o.guard = healthRecords(guard);
  delete v.battle;
  if (win) {
    let holder = v[o.holder];
    setArmyC(holder, healthRecords(holder).concat(o.guard));
    captureC(v, h, k);
  } else {
    loseLife2335(p);
    v.notice = 'Гарнизон отбил атаку';
    if (!checkResultG(v) && p.lives === 0) nextTurnG(v);
  }
  bossSweepF(v);
};
const respawnJ = respawn;
respawn = function (v) {
  respawnJ(v);
  Object.values(v.occupationC || {}).forEach(o => {
    let p = {
      roster: (o.guard || []).map(z => z.k).join(','),
      healthRecords: o.guard
    };
    recoverHospital(p, v.day);
    o.guard = healthRecords(p);
  });
  releaseJ(v);
};
const diagJ = globalDiagnostics;
globalDiagnostics = function () {
  let r = diagJ();
  function t(name, expected, fn) {
    try {
      let actual = fn();
      r.push({
        group: 'Гарнизоны',
        name,
        expected,
        actual,
        ok: JSON.stringify(actual) === JSON.stringify(expected)
      });
    } catch (e) {
      r.push({
        group: 'Гарнизоны',
        name,
        expected,
        actual: String(e),
        ok: false
      });
    }
  }
  function f() {
    let v = newGame('1234567890abcdef1234567890abcdef');
    v.members = {
      blue: 'a',
      red: 'b'
    };
    v.blue.roster = 'bandit';
    v.red.roster = 'rat';
    v.occupationC = {
      red: {
        holder: 'blue',
        guard: []
      }
    };
    return v;
  }
  t('Пустое убежище освобождается', false, () => {
    let v = f();
    v.blue.x = 1;
    v.blue.y = 1;
    releaseJ(v);
    return !!v.occupationC.red;
  });
  t('Гарнизон удерживает убежище', true, () => {
    let v = f();
    v.occupationC.red.guard = [{
      k: 'rat',
      hp: 1,
      deaths: 0,
      until: 0
    }];
    releaseJ(v);
    return !!v.occupationC.red;
  });
  t('Гарнизон создаёт отдельную армию', true, () => {
    let v = f();
    v.occupationC = {
      blue: {
        holder: 'red',
        guard: [{
          k: 'tank',
          hp: 10,
          deaths: 0,
          until: 0
        }]
      }
    };
    return guardBattleJ(v, 'blue', v.occupationC.blue) && v.battle?.guardJ === 'blue' && alive(v.battle, 'e').some(u => u.k === 'tank');
  });
  return r;
};

// 0.90B: deterministic pixel city rendering; no game state mutations.

;
window.modules230.add("events");
