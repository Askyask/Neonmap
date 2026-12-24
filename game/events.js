// 0.80I: deterministic city events, synchronized in room state.
function randomI(v) {
  v.rngI = Math.imul(v.rngI || 1, 1664525) + 1013904223 >>> 0;
  return v.rngI / 4294967296;
}
// Global news (0–8) and district-specific news (9–17). Existing kind IDs stay stable.
const cityNewsInfo2329 = [
  {title:'Неоновый фестиваль', effect:'Покупки в магазинах дешевле на 20%.', shop:.8},
  {title:'Экономический кризис', effect:'Доход убежищ сокращён на 30%.', income:.7},
  {title:'Технологическая выставка', effect:'Покупки в магазинах дешевле на 10%.', shop:.9},
  {title:'Гиперинфляция', effect:'Покупки в магазинах дороже на 25%.', shop:1.25},
  {title:'Гуманитарная помощь', effect:'Покупка и продажа аптечек дешевле на 50%.', med:.5},
  {title:'Фестиваль пива', effect:'Энергетики в барах дешевле на 30%.', bar:.7},
  {title:'Сезон дождей', effect:'В начале хода каждый герой получает на 3 шага меньше.', steps:-3},
  {title:'День открытых дверей казино', effect:'Шанс выигрыша на красном и чёрном выше на 3 п.п. Зеро без изменений.', casino:.03},
  {title:'Забастовка таксистов', effect:'Такси временно не принимает заказы.', taxiClosed:true},
  {title:'Промышленный бум', effect:'Доход убежища в промзоне увеличен на 50%.', district:'east', districtName:'Промзона', income:1.5},
  {title:'Портовый ажиотаж', effect:'Доход убежища в порту увеличен на 30%.', district:'south', districtName:'Порт', income:1.3},
  {title:'Помощь трущобам', effect:'Покупки в местном магазине дешевле на 25%.', district:'west', districtName:'Трущобы', shop:.75},
  {title:'Ярмарка разработок', effect:'Покупки в магазине научного района дешевле на 20%.', district:'north', districtName:'Научный', shop:.8},
  {title:'Районный субботник', effect:'Доход убежища жилого района увеличен на 25%.', district:'south-west', districtName:'Жилой', income:1.25},
  {title:'Распродажа на руинах', effect:'Покупки в магазине заброшенного района дешевле на 15%.', district:'north-west', districtName:'Заброшенный', shop:.85},
  {title:'Перебои снабжения', effect:'Покупки в магазине пустыни дороже на 20%.', district:'north-east', districtName:'Пустыня', shop:1.2},
  {title:'Неделя туристов', effect:'Покупки в магазинах центра дороже на 15%.', district:'center', districtName:'Центр', shop:1.15},
  {title:'Лесные сборщики', effect:'Доход убежища Мёртвого леса увеличен на 30%.', district:'south-east', districtName:'Мёртвый лес', income:1.3}
];
const cityKindsI = cityNewsInfo2329.map(n=>n.title);
const cityDistrictIds2346=['north-west','north','north-east','west','center','east','south-west','south','south-east'];
function cityDistrict2346(p){
  const x=p?.cityX,y=p?.cityY;
  if(!Number.isInteger(x)||!Number.isInteger(y))return null;
  for(let i=0;i<9;i++){const a=i%3*148,b=[0,97,168][Math.floor(i/3)];
    if(x>=a&&x<a+99&&y>=b&&y<b+65)return cityDistrictIds2346[i];}
  return null; // connectors between districts have no local effect
}
function cityActive2346(v,entry){
  return Number.isInteger(entry?.kind)&&!!cityNewsInfo2329[entry.kind]&&
    Number.isInteger(entry.until)&&entry.until>v?.day;
}
function cityActiveList2346(v){
  return [v?.cityI,v?.districtI2346].filter(m=>cityActive2346(v,m)).map(m=>({...cityNewsInfo2329[m.kind],kind:m.kind,until:m.until}));
}
function cityGlobal2346(v){return cityActiveList2346(v).find(n=>!n.district)||{};}
function cityLocal2346(v,d){return cityActiveList2346(v).find(n=>n.district===d&&!!d)||{};}
function cityNewsRoll2346(v){
  v.newsRng2346=(Math.imul((v.newsRng2346??v.rngI??1)>>>0,1664525)+1013904223)>>>0;
  return v.newsRng2346/4294967296;
}
function citySchedule2346(v){
  if(v.cityMap257!=='city56'||!v.started||v.resultG||v.newsDay2346===v.day)return;
  v.newsDay2346=v.day;
  const r=()=>cityNewsRoll2346(v);
  const advance=(field,next,first,count,offset)=>{
    if(v[field]&&v.day>=v[field].until){cityNewsAppend2329(v,v[field],'end');delete v[field];v[next]=v.day+1+Math.floor(r()*3);}
    if(!Number.isInteger(v[next]))v[next]=v.day+first+Math.floor(r()*3);
    if(!v[field]&&v.day>=v[next]){
      const event={kind:offset+Math.floor(r()*count),until:v.day+2+Math.floor(r()*4)};
      v[field]=event;cityNewsAppend2329(v,event,'start');
    }
  };
  advance('cityI','nextCityI',1,9,0);
  advance('districtI2346','nextDistrictI2346',2,cityNewsInfo2329.length-9,9);
}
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
function cityPriceI(v,p,k,venue='shop') {
  const global=cityGlobal2346(v),local=cityLocal2346(v,cityDistrict2346(p));
  if(venue==='bar')return v?.cityMap257==='city56'?(global.bar||1):(global.shop||1);
  const medical=k==='med'||k==='bigmed';
  return (global.shop||1)*(local.shop||1)*(medical?(global.med||1):1);
}
// Medical discount also applies to resale, preventing endless buy/sell loops.
function cityResale2346(v,k){
  const n=goods[k]?.sell;
  return Number.isFinite(n)?Math.floor(n*((k==='med'||k==='bigmed')?(cityGlobal2346(v).med||1):1)):null;
}
function cityIncomeI(v,district) {
  return (cityGlobal2346(v).income||1)*(cityLocal2346(v,district).income||1);
}
function cityShelterIncome2346(v,z){return Math.floor(income60({base:z.buildings})*cityIncomeI(v,z.id)+1e-9);}
function cityStepBonus2346(v){return cityGlobal2346(v).steps||0;}
function cityTaxiOpen2346(v){return !cityGlobal2346(v).taxiClosed;}
function cityCasinoBonus2346(v){return cityGlobal2346(v).casino||0;}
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
  v.nextCityI = 3 + Math.floor(randomI(v) * 3);
  v.nextDistrictI2346 = 4 + Math.floor(v.rngI % 3);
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
  if(v.cityMap257==='city56')citySchedule2346(v);
  else {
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
    day:1,cityI: {
      kind: 0,until:3
    }
  }), cityIncomeI({
    day:1,cityI: {
      kind: 1,until:3
    }
  }), cityPriceI({
    day:1,cityI: {
      kind: 2,until:3
    }
  })]);
  t('Начало и окончание события', [true, false], () => {
    let v = f();
    v.started=true;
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
