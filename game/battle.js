function unit(k, side, x, y, id) {
  let t = types[k];
  return {
    k,
    side,
    x,
    y,
    id,
    hp: t[2],
    done: false,
    ret: false,
    def: false
  };
}
function startBattle(v, key) {
  let p = v[v.turn];
  let records = healthRecords(p);
  let available = records.map((r, i) => i).filter(i => !records[i].until);
  let roster = available.map(i => records[i].k);
  if (roster.length < 1) return;
  let units = {};
  let chosen = available.filter(i => types[records[i].k][3] <= 3).slice(0, 4);
  let starters = chosen.map(i => records[i].k);
  if (!starters.length) {
    v.notice = "Нет доступных стартовых бойцов (энергия 1–3)";
    return;
  }
  let remaining = available.filter(i => !chosen.includes(i)),
    reserve = remaining.map(i => records[i].k);
  let startCells = [[1, 0], [2, 3], [1, 7], [2, 10]];
  starters.forEach((k, i) => units['a' + i] = unit(k, 'a', ...startCells[i], 'a' + i));
  (v.gangs?.[key]?.bossF ? [v.gangs[key].bossF, 'bandit', 'rat'] : encounter92(key, v.gangs?.[key]).army).forEach((k, i) => {
    let pos = v.gangs?.[key]?.bossF ? [[13, 3], [13, 5], [13, 7]][i] : encounter92(key, v.gangs?.[key]).positions[i];
    units['e' + i] = unit(k, 'e', pos[0], pos[1], 'e' + i);
  });
  v.battle = {
    key,
    instance230: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
    round: 1,
    energy: p.hero === 'veteran' ? 2 : 1,
    units,
    reserve: reserve.join(','),
    serial: 10,
    log: 'Бой начался'
  };
  if (v.gangs?.[key]?.police100) v.battle.police100 = true;
  chosen.forEach((n, i) => {
    units['a' + i].rosterIndex = n;
    units['a' + i].hp = records[n].hp;
  });
  v.battle.reserveIds = remaining;
  Object.values(units).forEach(u => enter(v.battle, u));
  advance(v);
}
function alive(b, s) {
  return Object.values(b.units).filter(u => u.hp > 0 && (!s || u.side === s));
}
function hexDist(a, b) {
  let q = u => u.x - Math.floor(u.y / 2);
  let dx = q(a) - q(b),
    dy = a.y - b.y;
  return Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dx + dy));
}
function free(b, x, y) {
  return x >= 0 && x < 15 && y >= 0 && y < 11 && !atCell(b, x, y) && !blocked(x, y);
}
function blocked(x, y) {
  return x === 7 && [3, 4].includes(y) || x === 3 && [1, 7].includes(y) || x === 11 && [6, 9].includes(y);
}
function reachable(b, u) {
  let seen = new Set([u.x + ',' + u.y]),
    front = [u];
  for (let i = 0; i < types[u.k][4]; i++) {
    let next = [];
    for (let a of front) for (let y = a.y - 1; y <= a.y + 1; y++) for (let x = a.x - 1; x <= a.x + 1; x++) {
      let k = x + ',' + y;
      if (!seen.has(k) && dist(a, {
        x,
        y
      }) === 1 && free(b, x, y)) {
        seen.add(k);
        next.push({
          x,
          y
        });
      }
    }
    front = next;
  }
  return seen;
}
function hit(b, u, t) {
  let dmg = Math.max(1, Math.floor((types[u.k][1] + (u.bonus || 0)) * (t.def ? .75 : 1)));
  t.hp -= dmg;
  if (t.k === 'clown') t.bonus = (t.bonus || 0) + 1;
  b.log = types[u.k][0] + ' → ' + types[t.k][0] + ': ' + dmg;
  if (t.hp > 0 && dist(u, t) === 1 && !t.ret) {
    t.ret = true;
    u.hp -= Math.max(1, Math.floor(types[t.k][1] * (u.def ? .75 : 1)));
  }
}
function canHit(b, u, t) {
  if (u.k === 'scientist') return false;
  let r = types[u.k][6];
  return dist(u, t) <= r && clearShot(u, t) && (r === 1 || !alive(b).some(z => z.side !== u.side && dist(u, z) === 1) || dist(u, t) === 1);
}
function finish(v, win) {
  let b = v.battle,
    p = v[v.turn];
  if (b.sandbox) {
    v.sandboxResult = win ? 'Победа' : 'Поражение';
    v.notice = 'Тестовый бой завершён: ' + v.sandboxResult;
    delete v.battle;
    return;
  }
  saveHealth(p, b, v.day);
  if (win) {
    let reward = reward94(b.key, v.gangs[b.key]);
    p.cash += reward.cash;
    p.xp += reward.xp;
    v.gangs[b.key].taken = v.day;
  } else p.lives = Math.max(0, (p.lives ?? 10) - 1);
  v.notice = win ? 'Победа! +' + reward94(b.key, {
    ...v.gangs[b.key]
  }).cash + ' ¢, +' + reward94(b.key, v.gangs[b.key]).xp + ' XP' : 'Поражение. Потеряна жизнь героя';
  delete v.battle;
}
let selectedReserve = -1;
function battleAction(action, x, y, index, form) {
  update(v => {
    let b = v.battle;
    if (!b) return v;
    if (action === 'babyBanish') {
      let baby = b.units[b.babyPendingId],
        target = b.units[index];
      if (!baby || baby.side !== 'a' || !target || target.id === baby.id || target.hp <= 0) return v;
      if (!babyBanish(b, b.babyPendingId, target.id)) return v;
      if (b.babyQueue?.length) b.babyPendingId = b.babyQueue.shift();
      advance(v);
      return v;
    }
    if (b.babyPendingId) return v;
    let u = b.units[b.active];
    if (action === 'retreat') {
      finish(v, false);
      return v;
    }
    if (action === 'deploy') {
      deploy217(v, 'a', x, y, index, form);
      return v;
    }
    if (!u || u.side !== 'a') return v;
    if (action === 'wait' && !u.wait) {
      u.wait = true;
      advance(v);
      return v;
    }
    if (action === 'def') {
      u.def = true;
      finishAction(u);
    } else if (action === 'cell') {
      let t = atCell(b, x, y);
      if (t && t.side === 'e' && canHit(b, u, t)) {
        u.def = false;
        hit(b, u, t);
        finishAction(u);
      } else if (!t && reachable(b, u).has(x + ',' + y)) {
        u.def = false;
        moveRobot(b, u, x, y);
        finishAction(u);
      } else return v;
    } else return v;
    advance(v);
    return v;
  });
}
;
window.modules230.add("battle");
