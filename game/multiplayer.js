const bosses80 = ['brute', 'avenger', 'mother', 'lizard', 'heavytank', 'scrapper', 'warcyber', 'gunner', 'elephant', 'lion'].filter(k => types[k]);
function army80(p, b, side) {
  let records = healthRecords(p),
    ids = records.map((r, i) => i).filter(i => !records[i].until),
    start = ids.filter(i => types[records[i].k][3] <= 3).slice(0, 4);
  if (!start.length) return false;
  start.forEach((n, i) => {
    let id = side + i,
      u = unit(records[n].k, side, side === 'a' ? 1 : 13, 2 + i * 2, id);
    u.hp = records[n].hp;
    u.rosterIndex = n;
    b.units[id] = u;
  });
  let rest = ids.filter(i => !start.includes(i));
  if (side === 'a') {
    b.reserve = rest.map(i => records[i].k).join(',');
    b.reserveIds = rest;
  } else {
    b.enemyReserve = rest.map(i => records[i].k).join(',');
    b.enemyIds = rest;
  }
  return true;
}
function duel80(v, target) {
  let b = {
    pvp: target,
    instance230: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
    round: 1,
    energy: startingEnergy2335(v[v.turn]),
    enemyEnergy: startingEnergy2335(v[target]),
    units: {},
    serial: 20,
    log: 'Поединок игроков'
  };
  if (!army80(v[v.turn], b, 'a') || !army80(v[target], b, 'e')) return false;
  v.battle = b;
  b.hero80 = v[v.turn].hero;
  b.enemyHeroG = v[target].hero;
  Object.values(b.units).forEach(u => enter(b, u));
  ratsG(b, 'a', b.hero80);
  ratsG(b, 'e', b.enemyHeroG);
  advance(v);
  return true;
}
function rival80() {
  if (!g || g.turn !== mySlot || g.battle) return;
  let root = openPanel('Другие игроки');
  slots.filter(k => k !== mySlot && g.members[k]).forEach(k => {
    let p = g[mySlot],
      q = g[k];
    line(root, labels[k] + ' · ' + (Math.abs(p.x - q.x) + Math.abs(p.y - q.y) <= 1 ? 'рядом' : 'далеко'), 'Вызвать', () => act60((v, p) => {
      let q = v[k];
      if (v.members[k] && (q.lives ?? 10) > 0 && Math.abs(p.x - q.x) + Math.abs(p.y - q.y) <= 1) duel80(v, k);
    }));
  });
}
const finish80 = finish;
finish = function (v, win) {
  let b = v.battle;
  if (!b.pvp) {
    let p = v[v.turn],
      key = b.key,
      test = b.test;
    finish80(v, win);
    if (win && !test) {
      let q = v.gangs?.[key];
      if (q) q.wins = (q.wins || 0) + 1;
      if (p.hero === 'merc') {
        let r = reward94(key, {
          ...q,
          wins: Math.max(0, (q?.wins || 0) - 1)
        });
        p.cash += Math.floor(r.cash * .1);
        gainXp2335(p,Math.floor(r.xp*.1));
      }
    }
    return;
  }
  let a = v[v.turn],
    e = v[b.pvp];
  saveHealth(a, b, v.day);
  let mirrored = {
    units: {}
  };
  Object.values(b.units).filter(u => u.side === 'e').forEach(u => mirrored.units[u.id] = {
    ...u,
    side: 'a'
  });
  saveHealth(e, mirrored, v.day);
  let loser = win ? e : a;
  loseLife2335(loser);
  v.notice = labels[win ? v.turn : b.pvp] + ' победил в поединке';
  delete v.battle;
};
const start80 = startBattle;
startBattle = function (v, key) {
  start80(v, key);
  let b = v.battle;
  if (!b) return;
  b.hero80 = v[v.turn].hero;
  ratsG(b, 'a', b.hero80);
  let n = v.gangs?.[key]?.wins || 0;
  alive(b, 'e').forEach(u => {
    let h = Math.floor(types[u.k][2] * (Math.pow(1.07, n) - 1));
    if (h) buff(u, 0, h);
  });
};
const hit80 = hit;
hit = function (b, u, t) {
  hit80(b, u, t);
  if ((u.side === 'a' ? b.hero80 : b.enemyHeroG) === 'robot' && t.hp > 0 && Math.random() < .2) damage(b, t, 1, u);
};
function combatItem80() {
  if (!g?.battle) return;
  let root = openPanel('Боевые расходники');
  line(root, 'Аптечка: +5 HP', 'Использовать', () => {
    $('modal').close();
    update(v => {
      let b = v.battle,
        p = v[v.turn];
      if (!b || b.pvp || b.itemRound === b.round || !(p.bag?.med > 0)) return v;
      let z = alive(b, 'a').sort((a, c) => types[c.k][2] - c.hp - (types[a.k][2] - a.hp))[0];
      if (z) {
        heal(z, 5);
        p.bag.med--;
        b.itemRound = b.round;
      }
      return v;
    });
  });
}
function duelAction80(action, x, y, index, form) {
  let actor = mySlot,
    active = g?.battle?.active;
  gameTransaction2349(ref,v => window.match2343.mutate(v,v => {
    if (mySlot !== actor || v?.battle?.active !== active) return;
    let b = v?.battle;
    if (!b?.pvp || v.members?.[mySlot] !== uid) return;
    let side = mySlot === v.turn ? 'a' : mySlot === b.pvp ? 'e' : null,
      u = b.units[b.active];
    if (!side) return;
    if (b.babyPendingId) {
      const baby=b.units[b.babyPendingId], target=b.units[index];
      if(action!=='babyBanish'||baby?.side!==side||!target||!babyBanish(b,baby.id,target.id))return;
      while(!b.babyPendingId&&b.babyQueue?.length){const next=b.babyQueue.shift();if(b.units[next]?.hp>0)b.babyPendingId=next;}
      advance(v);return v;
    }
    if (u?.side !== side) return;
    if (action === 'retreat') {
      finish(v, side === 'e');
      return v;
    }
    if (action === 'deploy') {
      return deploy217(v, side, x, y, index, form) ? v : undefined;
    }
    if (action === 'wait' && !u.wait) {
      u.wait = true;
    } else if (action === 'def') {
      u.def = true;
      finishAction(u);
    } else if (action === 'cell') {
      let t = atCell(b, x, y);
      if (t && t.side !== side && canHit(b, u, t)) {
        u.def = false;
        hit(b, u, t);
        finishAction(u);
      } else if (!t && reachable(b, u).has(x + ',' + y)) {
        u.def = false;
        moveRobot(b, u, x, y);
        finishAction(u);
      } else return;
    } else return;
    advance(v);
    return v;
  })).catch(e => alert(e.message));
}
const action80 = battleAction;
battleAction = function (...args) {
  if (g?.battle?.pvp) return duelAction80(...args);
  return action80(...args);
};
function nearby80A(v, slot) {
  let p = v[slot];
  return slots.filter(k => k !== slot && v.members[k] && v[k] && (v[k].lives ?? 10) > 0 && Math.abs(p.x - v[k].x) + Math.abs(p.y - v[k].y) <= 1);
}
const cityInteract80A = interact;
interact = function () {
  if (!g || !g.started || g.turn !== mySlot || g.battle) return;
  if (g[mySlot].police) return policeMenu60();
  let near = nearby80A(g, mySlot);
  if (!near.length) return cityInteract80A();
  panel = '';
  let root = openPanel('Встреча игроков');
  near.forEach(k => {
    line(root, labels[k], 'Напасть', () => {
      $('modal').close();
      update(v => {
        if (v.battle) return v;
        if (!nearby80A(v, mySlot).includes(k)) {
          v.notice = 'Соперник больше не рядом';
          return v;
        }
        delete v.notice;
        if (!duel80(v, k)) v.notice = 'Для боя обеим сторонам нужны здоровые бойцы с энергией 1–3';
        return v;
      });
    });
    line(root, 'Торговля пока недоступна');
  });
  line(root, 'Городские объекты', 'Открыть', () => cityInteract80A());
};
function sharedSlot(v) {
  return v.battle?.pvp && v.battle.units[v.battle.active]?.side === 'e' ? v.battle.pvp : v.turn;
}
function sharedLobby(el) {
  if (g.host !== uid) return;
  let controls = document.createElement('section');
  controls.className = 'lobby-settings';
  lobbyPlayerCount(controls, n => lobbyChange(v => {
    v.limit = n;
    window.bots2338?.uniqueHumans(v);
    return v;
  }));
  let activeSlots = slots.slice(0, g.limit);
  if (lobbySeatG >= activeSlots.length) lobbySeatG = 0;
  lobbySelect(controls, 'Настраиваем героя', lobbySeatG, activeSlots.map((k, i) => ({
    value: i,
    label: 'Игрок ' + (i + 1)
  })), v => {
    lobbySeatG = Number(v);
    renderLobby();
  });
  lobbyMode(controls, m => lobbyChange(v => {
    v.mode = m;
    return v;
  }));
  window.bots2338?.lobby(controls,true);
  el.append(controls);
  let slot = activeSlots[lobbySeatG] || 'blue';
  let label = document.createElement('div');
  label.className = 'lobby-section-title';
  label.textContent = 'ГЕРОЙ · ' + labels[slot];
  el.append(label);
  lobbyHeroCards(el, slot);
  let start = document.createElement('button');
  start.type = 'button';
  start.className = 'lobby-start';
  start.textContent = 'НАЧАТЬ ИГРУ';
  start.onclick = () => lobbyChange(v => {
    v.members = {};
    slots.slice(0, v.limit).forEach(k => v.members[k] = uid);
    window.bots2338?.prepare(v);
    window.assignGennadyHome2313?.(v);
    v.started = true;
    return v;
  });
  el.append(start);
}
const homesC = {
  blue: [0, 0],
  red: [46, 47],
  green: [44, 0],
  purple: [0, 44]
};
function ownerC(v, k) {
  return v.occupationC?.[k]?.holder || k;
}
function nearC(p, k) {
  let a = homesC[k];
  return Math.abs(p.x - a[0]) + Math.abs(p.y - a[1]) <= 2;
}
function setArmyC(p, r) {
  p.roster = r.map(z => z.k).join(',');
  p.healthRecords = r;
}
function heldC(v, k) {
  return slots.filter(h => ownerC(v, h) === k && h !== k);
}
function countC(v, k) {
  return getRoster(v[k]).length + heldC(v, k).reduce((n, h) => n + (v.occupationC[h].guard || []).length, 0);
}
function captureC(v, h, k) {
  v.occupationC = v.occupationC || {};
  if (h === k) {
    delete v.occupationC[h];
    return;
  }
  let n = Math.floor(v[h].cash * .2);
  v[h].cash -= n;
  v[k].cash += n;
  v.occupationC[h] = {
    holder: k,
    guard: []
  };
  v.notice = 'Убежище захвачено. Трофей ' + n + ' ¢';
}
function siegeC(v, h) {
  let k = v.turn;
  if (!nearC(v[k], h) || ownerC(v, h) === k || v.battle) return;
  let o = v.occupationC?.[h],
    target = ownerC(v, h);
  if (o) {
    let r = o.guard || [];
    if (!r.length) {
      captureC(v, h, k);
      return;
    }
    guardBattleJ(v, h, o);
    return;
  }
  if (!duel80(v, target)) {
    v.notice = 'Нет готового отряда защитников';
    return;
  }
  if (v.battle) {
    v.battle.siegeC = h;
    let b = v.battle;
    b.defenseH = {
      generator: !!base60(v[h]).generator,
      turret: !!base60(v[h]).turret
    };
    defenseRoundH(b);
  }
}
const finishC = finish;
finish = function (v, win) {
  let h = v.battle?.siegeC,
    k = v.turn;
  finishC(v, win);
  if (h && win) captureC(v, h, k);
};
const homeOldC = home60;
home60 = function (v, p) {
  return slots.some(h => v.members[h] && ownerC(v, h) === v.turn && nearC(p, h));
};
const hireOldC = hire60;
hire60 = function (v, p, k, base) {
  if (bosses80.includes(k) || countC(v, v.turn) >= cap60(p)) return false;
  return hireOldC(v, p, k, base);
};
Object.assign(buildings60, {
  turret: ['Турель', [0, 2000]],
  generator: ['Генератор', [0, 1500]]
});
const buildOldC = build60;
build60 = function (v, p, k) {
  return ownerC(v, v.turn) === v.turn && buildOldC(v, p, k);
};
function territoryC() {
  let root = openPanel('Территории');
  let k = mySlot,
    p = g[k];
  slots.filter(h => g.members[h]).forEach(h => {
    let holder = ownerC(g, h),
      o = g.occupationC?.[h];
    line(root, labels[h] + ' | контроль: ' + labels[holder]);
    if (!nearC(p, h)) return;
    if (holder !== k) {
      line(root, 'Чужое убежище', 'Атаковать', () => act60(v => siegeC(v, h)));
      return;
    }
    if (h === k) return;
    line(root, 'Гарнизон: ' + (o.guard || []).length);
    healthRecords(p).forEach((z, i) => {
      if (!z.until) line(root, types[z.k][0] + ' ' + z.hp + ' HP', 'Оставить', () => act60((v, p) => {
        let o = v.occupationC?.[h],
          r = healthRecords(p);
        if (!o || o.holder !== v.turn || !nearC(p, h) || !r[i] || r[i].until || r.length <= 1) return;
        (o.guard || (o.guard = [])).push(r.splice(i, 1)[0]);
        setArmyC(p, r);
      }));
    });
    (o.guard || []).forEach((z, i) => line(root, types[z.k][0], 'Забрать', () => act60((v, p) => {
      let o = v.occupationC?.[h];
      if (!o || o.holder !== v.turn || !nearC(p, h) || !o.guard?.[i]) return;
      let r = healthRecords(p);
      r.push(o.guard.splice(i, 1)[0]);
      setArmyC(p, r);
    })));
    line(root, 'Вернуть территорию владельцу', 'Освободить', () => act60((v, p) => {
      let o = v.occupationC?.[h];
      if (o?.holder === v.turn && nearC(p, h) && !o.guard?.length) delete v.occupationC[h];
    }));
  });
}
const baseOldC = baseMenu60;
baseMenu60 = function () {
  baseOldC();
  if (g && g.turn === mySlot && !g.battle) line($('mb'), 'Контроль убежищ', 'Территории', territoryC);
};
function tradeMenuC(target) {
  let root = openPanel('Обмен с ' + labels[target]);
  let a = document.createElement('input'),
    b = document.createElement('input');
  for (let e of [a, b]) {
    e.type = 'number';
    e.min = 0;
    e.value = 0;
    root.append(e);
  }
  a.placeholder = 'Отдаю кредиты';
  b.placeholder = 'Получаю кредиты';
  line(root, 'Первое поле: отдаю; второе: получаю');
  let selects = [];
  for (let [k, title] of [[mySlot, 'Отдаю'], [target, 'Получаю']]) {
    let sel = document.createElement('select');
    let opt = document.createElement('option');
    opt.value = '';
    opt.textContent = title + ': без предмета';
    sel.append(opt);
    Object.keys(goods).forEach(id => {
      if (g[k].bag?.[id] > 0) {
        let o = document.createElement('option');
        o.value = 'i:' + id;
        o.textContent = title + ': ' + goods[id].name;
        sel.append(o);
      }
    });
    healthRecords(g[k]).forEach((z, i) => {
      let o = document.createElement('option');
      o.value = 'f:' + i;
      o.textContent = title + ': ' + types[z.k][0] + ' ' + z.hp + ' HP';
      sel.append(o);
    });
    root.append(sel);
    selects.push(sel);
  }
  line(root, 'Отправить предложение', 'Предложить', () => {
    let offer = {
      from: mySlot,
      to: target,
      pay: Number(a.value),
      ask: Number(b.value),
      give: selects[0].value,
      take: selects[1].value
    };
    act60(v => {
      if (!v.offerC && nearby80A(v, v.turn).includes(target) && validTradeC(v, offer)) v.offerC = offer;
    });
    if (g.controllerMode === 'single') setTimeout(tradeReplyC, 600);
  });
}
function validTradeC(v, o) {
  if (!o || isBot2338(v,o.from) || isBot2338(v,o.to) || !nearby80A(v, o.from).includes(o.to)) return false;
  let a = v[o.from],
    b = v[o.to];
  if (![o.pay, o.ask].every(n => Number.isSafeInteger(n) && n >= 0) || a.cash < o.pay || b.cash < o.ask) return false;
  function ok(p, x) {
    return !x || (x.startsWith('i:') ? p.bag?.[x.slice(2)] > 0 : !!healthRecords(p)[Number(x.slice(2))]);
  }
  const key2333=x=>typeof x==='string'&&x.startsWith('i:')?x.slice(2):null;
  if(typeof o.give!=='string'||typeof o.take!=='string')return false;
  if(!canReceive2333(a,key2333(o.take),key2333(o.give))||!canReceive2333(b,key2333(o.give),key2333(o.take)))return false;
  return ok(a, o.give) && ok(b, o.take) && countC(v, o.from) + Number(o.take.startsWith('f:')) - Number(o.give.startsWith('f:')) <= cap60(a) && countC(v, o.to) + Number(o.give.startsWith('f:')) - Number(o.take.startsWith('f:')) <= cap60(b);
}
function executeTradeC(v, o) {
  if (!validTradeC(v, o)) return false;
  let a = v[o.from],
    b = v[o.to],
    ar = healthRecords(a),
    br = healthRecords(b);
  function take(p, r, x) {
    if (!x) return null;
    if (x.startsWith('f:')) return r.splice(Number(x.slice(2)), 1)[0];
    p.bag[x.slice(2)]--;
    return x.slice(2);
  }
  function give(p, r, x) {
    if (!x) return;
    if (typeof x === 'object') r.push(x);else {
      p.bag = p.bag || {};
      p.bag[x] = (p.bag[x] || 0) + 1;
    }
  }
  let x = take(a, ar, o.give),
    y = take(b, br, o.take);
  give(a, ar, y);
  give(b, br, x);
  setArmyC(a, ar);
  setArmyC(b, br);
  a.cash += o.ask - o.pay;
  b.cash += o.pay - o.ask;
  return true;
}
function tradeReplyC() {
  let o = g?.offerC;
  if (!o || g.battle || g.members[o.to] !== uid) return;
  let root = openPanel('Предложение для ' + labels[o.to]);
  function desc(k, x) {
    return !x ? '—' : x.startsWith('i:') ? goods[x.slice(2)].name : types[healthRecords(g[k])[Number(x.slice(2))]?.k]?.[0] || 'Недоступен';
  }
  line(root, 'Получаете: ' + o.pay + ' ¢ / ' + desc(o.from, o.give));
  line(root, 'Отдаёте: ' + o.ask + ' ¢ / ' + desc(o.to, o.take));
  function reply(yes) {
    $('modal').close();
    gameTransaction2349(ref,v => window.match2343.mutate(v,v => {
      let z = v?.offerC;
      if (!z || JSON.stringify(z) !== JSON.stringify(o) || v.members[z.to] !== uid || v.battle) return;
      if (yes&&!executeTradeC(v, z)) v.notice="Обмен отменён: нет места в рюкзаке или условия изменились.";
      delete v.offerC;
      return v;
    }));
  }
  line(root, 'Подтвердить обмен', 'Принять', () => reply(true));
  line(root, 'Отказаться', 'Отказ', () => reply(false));
}
const interactOldC = interact;
interact = function () {
  if (!g || g.turn !== mySlot || g.battle) return;
  if (g[mySlot].police) return policeMenu60();
  let near = nearby80A(g, mySlot),
    homes = slots.filter(h => g.members[h] && nearC(g[mySlot], h));
  if (!near.length && !homes.length) return interactOldC();
  let root = openPanel('Взаимодействие');
  near.forEach(k => {
    line(root, labels[k], 'Напасть', () => act60(v => {
      if (nearby80A(v, v.turn).includes(k)) duel80(v, k);
    }));
    line(root, labels[k], 'Торговля', () => tradeMenuC(k));
  });
  if (homes.length) line(root, 'Убежища', 'Территории', territoryC);
  if (g.offerC && g.members[g.offerC.to] === uid) line(root, 'Входящее предложение', 'Открыть', tradeReplyC);
  if (g.offerC?.from === mySlot) line(root, 'Предложение отправлено', 'Отозвать', () => act60(v => {
    delete v.offerC;
  }));
  line(root, 'Городские объекты', 'Открыть', cityInteract80A);
};
const moveOldC = move;
move = function (dx, dy) {
  moveOldC(dx, dy);
};
;
window.modules230.add("multiplayer");
