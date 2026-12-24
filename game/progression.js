// Unique boss lifecycle; all state lives inside the room.
function bossPlaceF(v, k) {
  let cells = [];
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    let key = x + '_' + y;
    if (!road(x, y) && !building(x, y) && !v.loot?.[key] && !v.eventsI?.[key] && !v.gangs[key] && !slots.some(h => v[h].x === x && v[h].y === y) && !Object.values(homesC).some(a => Math.abs(a[0] - x) + Math.abs(a[1] - y) <= 2)) cells.push(key);
  }
  if (!cells.length) return false;
  let n = v.day * 97 + bosses80.indexOf(k) * 37 + (v.bossF[k].cycle || 0) * 71 + (v.seedF || 0) >>> 0;
  let key = cells[n % cells.length];
  v.gangs[key] = {
    taken: 0,
    bossF: k
  };
  v.bossF[k] = {
    state: 'wild',
    key,
    cycle: v.bossF[k].cycle || 0
  };
  return true;
}
const newF = newGame;
newGame = function (id) {
  let v = newF(id);
  v.seedF = parseInt(id.slice(0, 8), 16) >>> 0;
  v.bossF = {};
  bosses80.forEach(k => {
    v.bossF[k] = {
      cycle: 0
    };
    bossPlaceF(v, k);
  });
  return v;
};
function bossOwnedF(v, k) {
  return gameSlots2338(v).some(h => getRoster(v[h]).includes(k)) || Object.values(v.shelters237||{}).some(z=>(z.guard||[]).some(r=>r.k===k)) || Object.values(v.occupationC || {}).some(o => (o.guard || []).some(r => r.k === k));
}
function bossClaimF(v, k, h) {
  let z = v.bossF?.[k];
  if (!z || z.state !== 'reward' || z.claimant !== h || bossOwnedF(v, k) || countC(v, h) >= cap60(v[h])) return false;
  let r = healthRecords(v[h]);
  r.push({
    k,
    hp: types[k][2],
    deaths: 0,
    until: 0
  });
  setArmyC(v[h], r);
  z.state = 'owned';
  delete z.claimant;
  return true;
}
function bossSweepF(v) {
  for (let k of bosses80) {
    let z = v.bossF?.[k];
    if (!z) continue;
    if (z.state === 'owned' && !bossOwnedF(v, k)) {
      z.state = 'cooldown';
      z.until = v.day + 5;
    }
    if (z.state === 'cooldown' && v.day >= z.until) {
      z.cycle = (z.cycle || 0) + 1;
      bossPlaceF(v, k);
    }
  }
}
const respawnF = respawn;
respawn = function (v) {
  respawnF(v);
  Object.values(v.gangs || {}).forEach(q => {
    if (!q.bossF && q.taken && v.day - q.taken >= 5) q.taken = 0;
  });
  bossSweepF(v);
};
const finishF = finish;
finish = function (v, win) {
  let b = v.battle,
    k = !b.pvp && !b.test ? v.gangs?.[b.key]?.bossF : null,
    h = v.turn;
  finishF(v, win);
  if (k && win && v.bossF?.[k]?.state === 'wild') {
    let z = v.bossF[k];
    delete v.gangs[b.key];
    z.state = 'reward';
    z.claimant = h;
    v[h].cash += 2700;
    gainXp2335(v[h],950);
    let hired = bossClaimF(v, k, h);
    v.notice = 'Мини-босс ' + types[k][0] + ' побеждён! ' + (hired ? 'Присоединился к отряду.' : 'Освободите место и заберите награду в меню бойцов.');
  }
  bossSweepF(v);
};
const mercsF = mercs;
mercs = function () {
  mercsF();
  if (!g || g.battle || g.turn !== mySlot) return;
  Object.keys(g.bossF || {}).filter(k => g.bossF[k].state === 'reward' && g.bossF[k].claimant === mySlot).forEach(k => line($('mb'), 'Мини-босс ' + types[k][0] + ' · бесплатно', 'Забрать', () => act60(v => bossClaimF(v, k, v.turn))));
};
const diagF = globalDiagnostics;
globalDiagnostics = function () {
  let r = diagF();
  function t(name, expected, fn) {
    try {
      let actual = fn();
      r.push({
        group: 'Мини-боссы и возрождение',
        name,
        expected,
        actual,
        ok: JSON.stringify(actual) === JSON.stringify(expected)
      });
    } catch (e) {
      r.push({
        group: 'Мини-боссы и возрождение',
        name,
        expected,
        actual: String(e),
        ok: false
      });
    }
  }
  function fresh() {
    let v = newGame('1234567890abcdef1234567890abcdef');
    v.members = {
      blue: 'test',
      red: 'test'
    };
    return v;
  }
  t('10 уникальных мини-боссов', 10, () => Object.values(fresh().gangs).filter(q => q.bossF).length);
  t('Бесплатный найм и запрет дубля', [true, false, 2000], () => {
    let v = fresh(),
      k = bosses80[0];
    v.bossF[k] = {
      state: 'reward',
      claimant: 'blue'
    };
    return [bossClaimF(v, k, 'blue'), bossClaimF(v, k, 'blue'), v.blue.cash];
  });
  t('Чужая награда недоступна', false, () => {
    let v = fresh(),
      k = bosses80[0];
    v.bossF[k] = {
      state: 'reward',
      claimant: 'red'
    };
    return bossClaimF(v, k, 'blue');
  });
  t('Возрождение через пять дней', ['cooldown', 'cooldown', 'wild'], () => {
    let v = fresh(),
      k = bosses80[0];
    delete v.gangs[v.bossF[k].key];
    v.bossF[k] = {
      state: 'owned'
    };
    bossSweepF(v);
    let a = v.bossF[k].state;
    v.day = 5;
    bossSweepF(v);
    let b = v.bossF[k].state;
    v.day = 6;
    bossSweepF(v);
    return [a, b, v.bossF[k].state];
  });
  t('Обычная банда возвращается через пять дней', [1, 0, 2], () => {
    let v = fresh();
    v.gangs = {
      a: {
        taken: 1,
        wins: 2
      }
    };
    v.day = 5;
    respawn(v);
    let a = v.gangs.a.taken;
    v.day = 6;
    respawn(v);
    return [a, v.gangs.a.taken, v.gangs.a.wins];
  });
  return r;
};
function ratsG(b, side, hero) {
  if (hero !== 'mutant') return;
  let u = alive(b, side)[0];
  if (u) summon(b, u, 'rat', 2);
}
function activeG(v) {
  return gameSlots2338(v).filter(k => v.members?.[k] && (v[k].lives ?? 10) > 0);
}
function resultTextG(v) {
  return v.resultG.winner ? 'ПОБЕДА: ' + labels[v.resultG.winner] : 'ПАРТИЯ ЗАВЕРШЕНА';
}
function checkResultG(v) {
  let a = activeG(v);
  if (!a.length || v.mode === 'versus' && Object.keys(v.members || {}).length > 1 && a.length === 1) {
    v.resultG = {
      winner: a[0] || null
    };
    v.notice = resultTextG(v);
    return true;
  }
  return false;
}
function nextTurnG(v) {
  if (checkResultG(v)) return;
  let order = activeG(v),
    i = allSlots2338.indexOf(v.turn),
    next = order.find(k => allSlots2338.indexOf(k) > i);
  if (!next) {
    v.day++;
    citySchedule2346(v);
    order.forEach(k => {
      recoverHospital(v[k], v.day);
      v[k].cash += v.cityMap257 === "city56" && window.shelterIncome237 ? window.shelterIncome237(v,k) : ownerC(v, k) === k ? Math.floor(income60(v[k]) * cityIncomeI(v)) : 0;
    });
    respawn(v);
    next = order[0];
  }
  v.turn = next;
  v.moves = Math.max(0,turnSteps2335(v[next])+cityStepBonus2346(v));
  v[next].stridePhase2335=0;
  if((v[next].sneakerTurns2334||0)>0){v.moves+=3;v[next].sneakerTurns2334--;v[next].sneakerBonusDay2334=v.day;}
  explore(v[next]);
}
const finishG = finish;
finish = function (v, win) {
  let h = v.turn;
  finishG(v, win);
  if (!v.battle && !checkResultG(v) && (v[h].lives ?? 10) <= 0) nextTurnG(v);
};
const diagG = globalDiagnostics;
globalDiagnostics = function () {
  let r = diagG();
  function t(name, expected, fn) {
    try {
      let actual = fn();
      r.push({
        group: 'Герои и финал',
        name,
        expected,
        actual,
        ok: JSON.stringify(actual) === JSON.stringify(expected)
      });
    } catch (e) {
      r.push({
        group: 'Герои и финал',
        name,
        expected,
        actual: String(e),
        ok: false
      });
    }
  }
  function fresh() {
    let v = newGame('1234567890abcdef1234567890abcdef');
    v.members = {
      blue: 'a',
      red: 'b',
      green: 'c'
    };
    v.mode = 'versus';
    return v;
  }
  t('Пропуск выбывшего', 'green', () => {
    let v = fresh();
    v.red.lives = 0;
    nextTurnG(v);
    return v.turn;
  });
  t('Последний герой побеждает', 'blue', () => {
    let v = fresh();
    v.red.lives = v.green.lives = 0;
    checkResultG(v);
    return v.resultG.winner;
  });
  t('Свободный режим продолжается', false, () => {
    let v = fresh();
    v.mode = 'free';
    v.red.lives = v.green.lives = 0;
    return checkResultG(v);
  });
  t('Мутант: две крысы на каждой стороне', [2, 2], () => {
    let b = {
      units: {
        a: unit('bandit', 'a', 1, 2, 'a'),
        e: unit('bandit', 'e', 13, 2, 'e')
      },
      serial: 20
    };
    ratsG(b, 'a', 'mutant');
    ratsG(b, 'e', 'mutant');
    return ['a', 'e'].map(side => alive(b, side).filter(u => u.k === 'rat').length);
  });
  return r;
};
const babyDiagBase = globalDiagnostics;
globalDiagnostics = function () {
  let r = babyDiagBase();
  function add(name, expected, actual) {
    r.push({
      group: 'Арена | Малыш',
      name,
      expected,
      actual,
      ok: JSON.stringify(expected) === JSON.stringify(actual)
    });
  }
  let b = {
    units: {
      a: unit('tank', 'a', 1, 2, 'a'),
      ally: unit('bandit', 'a', 2, 2, 'ally'),
      enemy: unit('bandit', 'e', 12, 2, 'enemy')
    },
    serial: 1,
    events: []
  };
  enter(b, b.units.a);
  add('Малыш: выбор союзника и врага', [true, true, true], [b.babyPendingId === 'a', babyBanish(b, 'a', 'ally'), !!b.units.enemy && !b.units.ally]);
  b = {
    units: {
      a: unit('tank', 'a', 1, 2, 'a'),
      enemy: unit('bandit', 'e', 12, 2, 'enemy')
    },
    serial: 1,
    events: []
  };
  enter(b, b.units.a);
  let hp = b.units.a.hp;
  let ok = babyBanish(b, 'a', 'enemy');
  add('Малыш: удаление без смерти и хрипов', [true, true, true], [ok, !b.units.enemy, b.units.a.hp === hp]);
  return r;
};

// 0.80H: consumables, independent per-side round limits and recurring siege defenses.
const itemsH = {
  med: ['Аптечка +5 HP', 150],
  bigmed: ['Большая аптечка +15 HP', 400],
  repair: ['Ремкомплект +10 HP роботу', 250],
  grenade: ['Граната: 1 урон в игровой области', 300],
  emp: ['ЭМИ: оглушение роботов', 450],
  stim: ['Стимулятор: +2 атаки на 2 действия', 350],
  battery: ['Батарея: +2 энергии', 500],
  shield: ['Щит: поглощает следующий удар', 400],
  antidote: ['Антидот: снимает яд и кислоту', 150],
  pills: ['Таблетки: +1 атака отряду до конца боя', 450],
  helmet: ['Каска: +1 HP отряду до конца боя', 450],
  pistol: ['Пистолет: 2 урона выбранному противнику', 350],
  adrenaline: ['Адреналин: временный возврат бойца с 1 HP', 900],
  defib: ['Дефибриллятор: возвращает бойца с 1 HP', 1500],
  smoke: ['Дымовая шашка: защита от прямых атак до следующего раунда', 300],
  energyshield: ['Энергетический щит: поглощает до 3 урона', 450],
  cocktail: ['Боевой коктейль: +2 атаки, −1 HP до конца боя', 350]
};
Object.keys(itemsH).forEach(k => {
  let [name, buy] = itemsH[k];
  goods[k] = {
    name,
    buy,
    sell: Math.floor(buy / 2)
  };
});
// City items are actual inventory entries, not combat menu placeholders.
goods.joker={name:'Карта джокера',buy:1800,sell:900};
goods.sneakers={name:'Кроссовки',buy:550,sell:275};
goods.casinochip={name:'Счастливый чип',buy:250,sell:125};
goods.condom={name:'Презерватив',buy:150,sell:75};
for(const [k,d] of Object.entries(implantDefs2335))goods[k]={name:d.name,buy:d.buy,sell:Math.floor(d.buy/2)};
const COMBAT_ITEM_LIMIT2334=2;
function battleTargets2334(b,side,k){
  if(!b)return [];
  const units=Object.values(b.units||{});
  if(['battery','emp','pills','helmet'].includes(k))return [];
  if(['adrenaline','defib'].includes(k))return units.filter(u=>u.side===side&&u.hp<=0&&!u.temp&&Number.isInteger(u.rosterIndex)&&!u.revived2334);
  if(['grenade','pistol'].includes(k))return units.filter(u=>u.side!==side&&u.hp>0);
  return units.filter(u=>u.side===side&&u.hp>0);
}
function teamItem2334(b,u){
  if(!u||u.temp||!Number.isInteger(u.rosterIndex)||u.hp<=0)return;
  const perks=b.teamItems2334?.[u.side];
  if(perks?.pills&&!u.pills2334)u.pills2334=true;
  if(perks?.helmet&&!u.helmet2334){u.helmet2334=true;u.extra=(u.extra||0)+1;u.hp++;}
}
function revive2334(b,z,side,temporary){
  if(!z||z.side!==side||z.hp>0||z.temp||!Number.isInteger(z.rosterIndex)||z.revived2334||alive(b,side).length>=10)return false;
  // Treat a large unit's entire footprint as occupied; never overlap units.
  let cells=[];
  for(let y=0;y<11;y++)for(let x=0;x<15;x++)if(fits(b,z,x,y))cells.push({x,y});
  cells.sort((a,c)=>hexDist(z,a)-hexDist(z,c)||a.y-c.y||a.x-c.x);
  if(!cells.length)return false;
  z.x=cells[0].x;z.y=cells[0].y;z.hp=1;
  z.revived2334=true;z.adrenaline2334=temporary;
  z.done=true;z.wait=false;z.ret=false;z.def=false;z.hidden=false;z.stunned=false;z.turnStarted=false;
  for(const f of ['bleed','bleedPower','venom','venomWeak','acid','shotTime','shotWeak','smokeUntil2334','shieldH','shieldPoints2334'])delete z[f];
  // No second entry ability, summon or replacement roster record.
  teamItem2334(b,z);
  // A helmet does not turn a 1-HP revive into a larger revive.
  z.hp=1;
  return true;
}
function maxHpH(u) {
  return types[u.k][2] + (u.extra || 0);
}
function itemH(v, slot, k, id) {
  let b = v.battle,
    p = v[slot];
  if (!b || !p || !itemsH[k] || !(p.bag?.[k] > 0)) return false;
  let side = slot === v.turn ? 'a' : slot === b.pvp ? 'e' : null;
  if (!side || b.aiPending || b.babyPendingId || b.units[b.active]?.side !== side || b.units[b.active]?.hp<=0 || b.itemH?.[side] === b.round || (b.itemCount2334?.[side]||0)>=COMBAT_ITEM_LIMIT2334) return false;
  let z = b.units[id],
    own = z?.hp > 0 && z.side === side,
    enemy = z?.hp > 0 && z.side !== side,
    ek = side === 'a' ? 'energy' : 'enemyEnergy';
  if(k==='pills'||k==='helmet'){
    const allies=alive(b,side).filter(u=>!u.temp&&Number.isInteger(u.rosterIndex));
    if(!allies.length||b.teamItems2334?.[side]?.[k])return false;
    const flags=b.teamItems2334||(b.teamItems2334={});
    (flags[side]||(flags[side]={}))[k]=true;
    allies.forEach(u=>teamItem2334(b,u));
  }else if(k==='adrenaline'||k==='defib'){
    if(!revive2334(b,z,side,k==='adrenaline'))return false;
  }else if(k==='pistol'){
    if(!enemy||z.smokeUntil2334>b.round)return false;
    damage(b,z,2);
  }else if (k === 'battery') {
    if (b[ek] >= 10) return false;
    b[ek] = Math.min(10, b[ek] + 2);
  } else if (k === 'emp') {
    let targets = alive(b).filter(u => u.side !== side && robot(u));
    if (!targets.length) return false;
    targets.forEach(u => u.stunned = true);
  } else if (k === 'grenade') {
    if (!enemy) return false;
    alive(b).filter(u => u.side !== side && dist(z, u) <= 1).forEach(u => damage(b, u, 1));
  } else {
    if (!own) return false;
    if (['med', 'bigmed', 'repair'].includes(k)) {
      if (z.hp >= maxHpH(z) || k === 'repair' && !robot(z)) return false;
      heal(z, k === 'med' ? 5 : k === 'bigmed' ? 15 : 10);
    } else if (k === 'stim') {
      if (z.stimH) return false;
      z.stimH = 2;
    } else if (k === 'shield') {
      if (z.shieldH||z.shieldPoints2334>0) return false;
      z.shieldH = true;
    } else if(k==='energyshield'){
      if(z.shieldH||z.shieldPoints2334>0)return false;
      z.shieldPoints2334=3;
    } else if(k==='smoke'){
      if(z.smokeUntil2334>b.round)return false;
      z.smokeUntil2334=b.round+1;
    } else if(k==='cocktail'){
      if(z.cocktail2334||z.hp<=1||maxHpH(z)<=1)return false;
      z.cocktail2334=true;z.extra=(z.extra||0)-1;z.hp--;
    } else if (k === 'antidote') {
      if (!z.venom && !z.venomWeak && !z.acid) return false;
      z.venom = z.venomWeak = z.acid = 0;
    } else return false;
  }
  p.bag[k]--;
  (b.itemH || (b.itemH = {}))[side] = b.round;
  const counts=b.itemCount2334||(b.itemCount2334={});counts[side]=(counts[side]||0)+1;
  eventLog(b, itemsH[k][0]);
  return true;
}
const atkH = atk;
atk = function (u) {
  return atkH(u) + (u.stimH ? 2 : 0)+(u.pills2334?1:0)+(u.cocktail2334?2:0);
};
const finishActionH = finishAction;
finishAction = function (u) {
  finishActionH(u);
  if (u.stimH) u.stimH--;
};
const damageH = damage;
damage = function (b, t, n, u) {
  if (t.hp > 0 && n > 0 && t.shieldH) {
    delete t.shieldH;
    eventLog(b, 'Щит поглотил урон');
    return;
  }
  if(t.hp>0&&n>0&&t.shieldPoints2334>0){
    const absorbed=Math.min(n,t.shieldPoints2334);t.shieldPoints2334-=absorbed;n-=absorbed;
    eventLog(b,'Энергетический щит поглотил '+absorbed+' урона');
    if(n<=0)return;
  }
  damageH(b, t, n, u);
};
const canHit2334=canHit;
canHit=function(b,u,t){return !(t?.smokeUntil2334>b.round)&&canHit2334(b,u,t)};
combatItem80 = function () {
  let b = g?.battle;
  if (!b || !mySlot) return;
  let slot = mySlot,
    side = slot === g.turn ? 'a' : slot === b.pvp ? 'e' : null;
  if (!side || b.units[b.active]?.side !== side) return;
  if(b.aiPending||b.babyPendingId)return;
  panel = 'itemsH';
  let root = openPanel('Расходники · '+(b.itemCount2334?.[side]||0)+' / '+COMBAT_ITEM_LIMIT2334);
  let p = g[slot];
  const room=ref,panelUid=uid,round=b.round,active=b.active,instance=b.instance230,battleKey=b.key,opponent=b.pvp;
  const matchesBattle=v=>v?.battle?.instance230===instance&&v.battle?.key===battleKey&&v.battle?.pvp===opponent&&v.battle?.round===round&&v.battle?.active===active;
  if((b.itemCount2334?.[side]||0)>=COMBAT_ITEM_LIMIT2334){line(root,'Лимит на бой исчерпан');return;}
  if (b.itemH?.[side] === b.round) {
    line(root, 'В этом раунде расходник уже использован');
    return;
  }
  let sel = document.createElement('select');
  const itemList=Object.keys(itemsH).filter(k=>p.bag?.[k]>0);
  const targetIds=new Set(itemList.flatMap(k=>battleTargets2334(b,side,k).map(u=>u.id)));
  Object.values(b.units).filter(u=>targetIds.has(u.id)).forEach(u => {
    let o = document.createElement('option');
    o.value = u.id;
    o.textContent = (u.hp<=0?'Погибший: ':u.side === side ? 'Свой: ' : 'Враг: ') + types[u.k][0] + ' ' + Math.max(0,u.hp) + ' HP';
    sel.append(o);
  });
  root.append(sel);
  line(root,'Выберите цель. Таблетки, каска, батарея и ЭМИ не требуют цели.');
  Object.keys(itemsH).filter(k => p.bag?.[k] > 0).forEach(k => line(root, itemsH[k][0] + ' ×' + p.bag[k], 'Использовать', () => {
    const id=sel.value;
    if(ref!==room||mySlot!==slot||uid!==panelUid)return;
    panel = '';
    $('modal').close();
    if(!room&&localBattleSandbox){update(v=>{if(matchesBattle(v)&&itemH(v,slot,k,id)){if(!alive(v.battle,'a').length||!alive(v.battle,'e').length||v.battle.units[active]?.hp<=0)advance(v);}return v;});return;}
    if(!room)return;
    gameTransaction2349(room,v => window.match2343.mutate(v,v => {
      if (ref!==room||!v||v.members?.[slot]!==panelUid||!matchesBattle(v)||!itemH(v,slot,k,id))return;
      if (!alive(v.battle, 'a').length || !alive(v.battle, 'e').length || v.battle.units[active]?.hp <= 0) advance(v);
      return v;
    })).then(r=>{if(!r.committed&&ref===room)gameToast('Расходник не применён: цель или условия изменились');}).catch(e => alert(e.message));
  }));
  if (!Object.keys(itemsH).some(k => p.bag?.[k] > 0)) line(root, 'Нет боевых расходников');
};
function defenseRoundH(b) {
  let d = b.defenseH;
  if (!d || d.last === b.round) return;
  d.last = b.round;
  if (d.generator) b.enemyEnergy = Math.min(10, (b.enemyEnergy || 0) + 1);
  if (d.turret) {
    let z = alive(b, 'a')[0];
    if (z) {
      damage(b, z, 2);
      eventLog(b, 'Турель: 2 урона');
    }
  }
}
const diagH = globalDiagnostics;
globalDiagnostics = function () {
  let r = diagH();
  function t(name, expected, fn) {
    try {
      let actual = fn();
      r.push({
        group: 'Расходники и оборона',
        name,
        expected,
        actual,
        ok: JSON.stringify(actual) === JSON.stringify(expected)
      });
    } catch (e) {
      r.push({
        group: 'Расходники и оборона',
        name,
        expected,
        actual: String(e),
        ok: false
      });
    }
  }
  function f() {
    return {
      turn: 'blue',
      blue: {
        bag: {
          med: 2,
          battery: 2,
          shield: 1,
          stim: 1,
          antidote: 1
        }
      },
      red: {
        bag: {
          battery: 1
        }
      },
      battle: {
        pvp: 'red',
        round: 1,
        energy: 9,
        enemyEnergy: 1,
        active: 'a',
        units: {
          a: unit('brute', 'a', 1, 2, 'a'),
          e: unit('rat', 'e', 13, 2, 'e')
        },
        serial: 20
      }
    };
  }
  t('Батарея: предел 10 и один предмет за раунд', [true, 10, false, 1], () => {
    let v = f();
    return [itemH(v, 'blue', 'battery'), v.battle.energy, itemH(v, 'blue', 'battery'), v.blue.bag.battery];
  });
  t('У каждой стороны свой лимит', [true, true, 3], () => {
    let v = f();
    let a = itemH(v, 'blue', 'battery');
    v.battle.active = 'e';
    return [a, itemH(v, 'red', 'battery'), v.battle.enemyEnergy];
  });
  t('Чужой ход запрещён', false, () => itemH(f(), 'red', 'battery'));
  t('Щит поглощает один удар', [true, true, false], () => {
    let v = f(),
      b = v.battle,
      z = b.units.a,
      h = z.hp;
    let a = itemH(v, 'blue', 'shield', 'a');
    damage(b, z, 1);
    let c = z.hp === h;
    damage(b, z, 1);
    return [a, c, z.hp === h];
  });
  t('Стимулятор: два действия', [2, 2, 0], () => {
    let v = f(),
      z = v.battle.units.a,
      a = atk(z);
    itemH(v, 'blue', 'stim', 'a');
    let x = atk(z) - a;
    finishAction(z);
    let y = atk(z) - a;
    finishAction(z);
    return [x, y, atk(z) - a];
  });
  t('Антидот снимает эффекты', [true, 0, 0, 0], () => {
    let v = f(),
      z = v.battle.units.a;
    z.venom = 2;
    z.venomWeak = 1;
    z.acid = 2;
    return [itemH(v, 'blue', 'antidote', 'a'), z.venom, z.venomWeak, z.acid];
  });
  t('Генератор и турель один раз за раунд', [2, 2, 2], () => {
    let v = f(),
      b = v.battle,
      z = b.units.a,
      h = z.hp;
    b.defenseH = {
      generator: true,
      turret: true
    };
    defenseRoundH(b);
    defenseRoundH(b);
    return [b.enemyEnergy, h - z.hp, b.defenseH.last + 1];
  });
  return r;
};
;
window.modules230.add("progression");
