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
  return slots.some(h => getRoster(v[h]).includes(k)) || Object.values(v.occupationC || {}).some(o => (o.guard || []).some(r => r.k === k));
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
    v[h].xp += 950;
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
  return slots.filter(k => v.members?.[k] && (v[k].lives ?? 10) > 0);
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
    i = slots.indexOf(v.turn),
    next = order.find(k => slots.indexOf(k) > i);
  if (!next) {
    v.day++;
    order.forEach(k => {
      recoverHospital(v[k], v.day);
      v[k].cash += v.cityMap257 === "city56" && window.shelterIncome237 ? Math.floor(window.shelterIncome237(v,k)*cityIncomeI(v)) : ownerC(v, k) === k ? Math.floor(income60(v[k]) * cityIncomeI(v)) : 0;
    });
    respawn(v);
    next = order[0];
  }
  v.turn = next;
  v.moves = 36 + (v[next].upgrades?.nav ? 3 : 0);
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
  grenade: ['Граната: 4 урона по области', 300],
  emp: ['ЭМИ: оглушение роботов', 450],
  stim: ['Стимулятор: +2 атаки на 2 действия', 350],
  battery: ['Батарея: +2 энергии', 500],
  shield: ['Щит: поглощает следующий удар', 400],
  antidote: ['Антидот: снимает яд и кислоту', 150]
};
Object.keys(itemsH).forEach(k => {
  let [name, buy] = itemsH[k];
  goods[k] = {
    name,
    buy,
    sell: Math.floor(buy / 2)
  };
});
function maxHpH(u) {
  return types[u.k][2] + (u.extra || 0);
}
function itemH(v, slot, k, id) {
  let b = v.battle,
    p = v[slot];
  if (!b || !p || !itemsH[k] || !(p.bag?.[k] > 0)) return false;
  let side = slot === v.turn ? 'a' : slot === b.pvp ? 'e' : null;
  if (!side || b.units[b.active]?.side !== side || b.itemH?.[side] === b.round) return false;
  let z = b.units[id],
    own = z?.hp > 0 && z.side === side,
    enemy = z?.hp > 0 && z.side !== side,
    ek = side === 'a' ? 'energy' : 'enemyEnergy';
  if (k === 'battery') {
    if (b[ek] >= 10) return false;
    b[ek] = Math.min(10, b[ek] + 2);
  } else if (k === 'emp') {
    let targets = alive(b).filter(u => u.side !== side && robot(u));
    if (!targets.length) return false;
    targets.forEach(u => u.stunned = true);
  } else if (k === 'grenade') {
    if (!enemy) return false;
    alive(b).filter(u => u.side !== side && dist(z, u) <= 1).forEach(u => damage(b, u, 4));
  } else {
    if (!own) return false;
    if (['med', 'bigmed', 'repair'].includes(k)) {
      if (z.hp >= maxHpH(z) || k === 'repair' && !robot(z)) return false;
      heal(z, k === 'med' ? 5 : k === 'bigmed' ? 15 : 10);
    } else if (k === 'stim') {
      if (z.stimH) return false;
      z.stimH = 2;
    } else if (k === 'shield') {
      if (z.shieldH) return false;
      z.shieldH = true;
    } else if (k === 'antidote') {
      if (!z.venom && !z.venomWeak && !z.acid) return false;
      z.venom = z.venomWeak = z.acid = 0;
    } else return false;
  }
  p.bag[k]--;
  (b.itemH || (b.itemH = {}))[side] = b.round;
  eventLog(b, itemsH[k][0]);
  return true;
}
const atkH = atk;
atk = function (u) {
  return atkH(u) + (u.stimH ? 2 : 0);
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
  damageH(b, t, n, u);
};
combatItem80 = function () {
  let b = g?.battle;
  if (!b || !mySlot) return;
  let slot = mySlot,
    side = slot === g.turn ? 'a' : slot === b.pvp ? 'e' : null;
  if (!side || b.units[b.active]?.side !== side) return;
  panel = 'itemsH';
  let root = openPanel('Расходники — 1 за раунд');
  let p = g[slot];
  if (b.itemH?.[side] === b.round) {
    line(root, 'Расходник уже использован');
    return;
  }
  let sel = document.createElement('select');
  alive(b).forEach(u => {
    let o = document.createElement('option');
    o.value = u.id;
    o.textContent = (u.side === side ? 'Свой: ' : 'Враг: ') + types[u.k][0] + ' ' + u.hp + ' HP';
    sel.append(o);
  });
  root.append(sel);
  line(root, 'Выберите цель (для батареи и ЭМИ не нужна)');
  Object.keys(itemsH).filter(k => p.bag?.[k] > 0).forEach(k => line(root, itemsH[k][0] + ' ×' + p.bag[k], 'Использовать', () => {
    let id = sel.value,
      round = b.round,
      active = b.active;
    panel = '';
    $('modal').close();
    ref.transaction(v => {
      if (!v || v.members?.[slot] !== uid || v.battle?.round !== round || v.battle?.active !== active || !itemH(v, slot, k, id)) return;
      if (!alive(v.battle, 'a').length || !alive(v.battle, 'e').length || v.battle.units[active]?.hp <= 0) advance(v);
      return v;
    }).catch(e => alert(e.message));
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
