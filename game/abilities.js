function atk(u) {
  return types[u.k][1] + (u.bonus || 0);
}
function heal(u, n) {
  if (u.hp > 0) u.hp = Math.min(types[u.k][2] + (u.extra || 0), u.hp + n);
}
function buff(u, a, h) {
  u.bonus = (u.bonus || 0) + a;
  u.extra = (u.extra || 0) + h;
  u.hp += h;
  u.buffed = true;
}
function human(u) {
  return !!humanNotes[u.k];
}
function summon(b, u, k, n) {
  for (let i = 0; i < n; i++) {
    if (alive(b, u.side).length >= (b.police100 && u.side === 'e' && k === 'policeofficer' ? 15 : 10)) break;
    let cells = [];
    for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) if (free(b, x, y)) cells.push({
      x,
      y
    });
    cells.sort((a, z) => dist(u, a) - dist(u, z));
    if (!cells.length) break;
    let id = u.side + b.serial++,
      q = unit(k, u.side, cells[0].x, cells[0].y, id);
    q.temp = true;
    q.done = true;
    b.units[id] = q;
  }
}
function weakest(b, u) {
  return alive(b, u.side).filter(z => z.id !== u.id && z.hp < types[z.k][2] + (z.extra || 0)).sort((a, z) => types[z.k][2] + (z.extra || 0) - z.hp - (types[a.k][2] + (a.extra || 0) - a.hp))[0];
}
function babyBanish(b, babyId, targetId) {
  let baby = b.units[babyId],
    target = b.units[targetId];
  if (!baby || baby.k !== 'tank' || !target || target.id === babyId || target.hp <= 0) return false;
  delete b.units[targetId];
  if (b.babyPendingId === babyId) b.babyPendingId = null;
  eventLog(b, 'Малыш убирает ' + types[target.k][0] + ' до конца боя');
  return true;
}
function enter(b, u) {
  if (u.k === 'tank') {
    b.babyUsed = b.babyUsed || {};
    if (!b.babyUsed[u.id]) {
      b.babyUsed[u.id] = true;
      let targets = alive(b).filter(z => z.id !== u.id);
      if (targets.length) {
        if (u.side === 'a') {
          if (!b.babyPendingId) {
            b.babyPendingId = u.id;
            b.active = u.id;
          } else {
            (b.babyQueue || (b.babyQueue = [])).push(u.id);
          }
        } else {
          targets.sort((a, z) => types[z.k][1] + (z.bonus || 0) - (types[a.k][1] + (a.bonus || 0)));
          babyBanish(b, u.id, targets[0].id);
        }
      }
    }
  }
  if (u.k === 'bandit' && !u.temp) summon(b, u, 'bandit', 1);
  if (u.k === 'boss') {
    alive(b, u.side).filter(z => z.k === 'bandit').forEach(z => buff(z, 1, 0));
    summon(b, u, 'bandit', 3);
  }
  if (u.k === 'scientist') {
    let z = weakest(b, u);
    if (z) heal(z, 3);
  }
  if (u.k === 'brute') alive(b, u.side).filter(z => z !== u && human(z) && z.buffed).forEach(z => buff(z, 1, 2));
  if (u.k === 'avenger') {
    u.hidden = true;
    let z = alive(b).find(z => z.side !== u.side);
    if (z) damage(b, z, 3, u);
  }
}
function damage(b, t, n, u) {
  if (t.hp <= 0) return;
  t.hp = Math.max(0, t.hp - n);
  if (t.k === 'clown') t.bonus = (t.bonus || 0) + 1;
  if (t.hp > 0) return;
  if (u && u.k === 'avenger') u.bonus = (u.bonus || 0) + 1;
  if (t.k === 'scientist') {
    alive(b, t.side).forEach(z => heal(z, 3));
    summon(b, t, 'helper', 1);
  }
  if (t.k === 'brute') alive(b, t.side).filter(human).forEach(z => buff(z, 2, 2));
  if (t.k === 'avenger') {
    let z = alive(b).find(z => z.side !== t.side);
    if (z) damage(b, z, z.hp, t);
  }
}
types.helper = ['Помощник', 1, 1, 1, 3, 4, 1];
function guardZone(z, t) {
  if (dist(z, t) !== 1) return false;
  let dx = t.x + t.y % 2 * .5 - (z.x + z.y % 2 * .5);
  return t.y !== z.y && (z.side === 'a' ? dx < 0 : dx > 0) || t.y === z.y && (z.side === 'a' ? dx < 0 : dx > 0) || t.y === z.y && (z.side === 'a' ? dx > 0 : dx < 0);
}
function protectedBy(b, t) {
  if (['tank', 'brute', 'butcher', 'child', 'wolfguard', 'heavytank', 'minitank', 'shieldbearer', 'chimp'].includes(t.k)) return false;
  return alive(b, t.side).some(z => ['tank', 'brute', 'butcher', 'child', 'wolfguard', 'heavytank', 'minitank', 'shieldbearer', 'chimp'].includes(z.k) && guardZone(z, t));
}
function clearShot(a, b) {
  let n = hexDist(a, b);
  if (n <= 1) return true;
  let cube = u => {
    let q = u.x - Math.floor(u.y / 2);
    return [q, u.y, -q - u.y];
  };
  let A = cube(a),
    B = cube(b);
  for (let i = 1; i < n; i++) {
    let f = i / n,
      v = A.map((x, j) => x + (B[j] - x) * f),
      r = v.map(Math.round),
      d = v.map((x, j) => Math.abs(x - r[j]));
    let k = d.indexOf(Math.max(...d));
    r[k] = -r[(k + 1) % 3] - r[(k + 2) % 3];
    if (blocked(r[0] + Math.floor(r[1] / 2), r[1])) return false;
  }
  return true;
}
function canHit(b, u, t) {
  if (['scientist', 'butcher'].includes(u.k) || t.hidden || protectedBy(b, t)) return false;
  let r = types[u.k][6];
  return dist(u, t) <= r && clearShot(u, t) && (r === 1 || !alive(b).some(z => z.side !== u.side && dist(u, z) === 1) || dist(u, t) === 1);
}
function hit(b, u, t) {
  let d = Math.max(1, Math.floor(atk(u) * (u.k === 'brute' && dist(u, t) > 1 ? .5 : 1) * (t.def ? .75 : 1)) - (t.k === 'brute' ? 1 : 0));
  let others = u.k === 'clown' ? alive(b).filter(z => z !== u && z !== t && dist(u, z) === 1).sort((a, z) => dist(a, t) - dist(z, t)).slice(0, 3) : [];
  damage(b, t, d, u);
  others.forEach(z => damage(b, z, Math.floor(d * (z.side === u.side ? .5 : 1)), u));
  b.log = types[u.k][0] + ' → ' + types[t.k][0] + ': ' + d;
  if (t.hp > 0 && u.hp > 0 && dist(u, t) === 1 && !t.ret) {
    t.ret = true;
    damage(b, u, Math.max(1, Math.floor(atk(t) * (u.def ? .75 : 1))), t);
  }
}
function eventLog(b, msg) {
  b.events = (b.events || []).concat(msg).slice(-40);
}
function guardCell(b, x, y) {
  return alive(b).some(z => ['tank', 'brute', 'butcher', 'child', 'wolfguard', 'heavytank', 'minitank', 'shieldbearer', 'chimp'].includes(z.k) && guardZone(z, {
    x,
    y
  }));
}
function cellColor(b, u, x, y, z, deploy) {
  if (blocked(x, y)) return '#555';
  if (deploy) return x < 2 && free(b, x, y) ? '#287c50' : z ? z.side === 'a' ? '#00aabb' : '#c63a70' : '#231b35';
  if (z) return z.side === 'a' ? '#00aabb' : u && canHit(b, u, z) ? '#ff3154' : '#79304e';
  if (u && reachable(b, u).has(x + ',' + y)) return '#245d85';
  if (u && dist(u, {
    x,
    y
  }) <= types[u.k][6] && u.k !== 'scientist' && !['atm2347','capybara2347'].includes(u.k) && clearShot(u, {
    x,
    y
  })) return '#51243d';
  return '#231b35';
}
const originalEnter = enter,
  originalDamage = damage,
  originalHit = hit,
  originalSummon = summon,
  originalFinish = finish;
enter = function (b, u) {
  eventLog(b, types[u.k][0] + ' выходит на поле' + (humanNotes[u.k] ? ' — ' + humanNotes[u.k] : ''));
  let before = alive(b, u.side).map(z => ({
    id: z.id,
    hp: z.hp,
    a: atk(z)
  }));
  originalEnter(b, u);
  before.forEach(o => {
    let z = b.units[o.id];
    if (z.hp > o.hp) eventLog(b, types[z.k][0] + ' лечение +' + (z.hp - o.hp));
    if (atk(z) > o.a) eventLog(b, types[z.k][0] + ' атака +' + (atk(z) - o.a));
  });
};
summon = function (b, u, k, n) {
  let count = alive(b, u.side).length;
  originalSummon(b, u, k, n);
  let diff = alive(b, u.side).length - count;
  if (diff) eventLog(b, types[u.k][0] + ' призывает ' + types[k][0] + ' ×' + diff);
};
damage = function (b, t, n, u) {
  let hp = t.hp,
    a = atk(t);
  originalDamage(b, t, n, u);
  if (hp > t.hp) eventLog(b, (u ? types[u.k][0] : 'Эффект') + ' → ' + types[t.k][0] + ' −' + (hp - t.hp) + ' HP');
  if (atk(t) > a) eventLog(b, types[t.k][0] + ' атака +' + (atk(t) - a));
  if (hp > 0 && t.hp <= 0) eventLog(b, types[t.k][0] + ' погиб');
};
hit = function (b, u, t) {
  originalHit(b, u, t);
};
finish = function (v, win) {
  if (v.battle.test) {
    delete v.battle;
    v.notice = win ? 'Тест: победа. Экономика не изменена.' : 'Тест завершён. Жизни и кредиты не изменены.';
    return;
  }
  originalFinish(v, win);
};
const mutantNotes = {
  mutant: 'Разделение при смерти',
  butcher: 'Провокация; урон в зоне защиты',
  slime: 'Кислота на 2 раунда',
  surgeon: 'Лечение и кровотечение',
  doublehead: 'Две цели без контратаки',
  glutton: 'Призыв Рвоты при гибели',
  mother: 'Призыв детёнышей',
  lizard: 'Массовый урон и кровотечение'
};
Object.assign(types, {
  mutant: ['Мутант', 3, 1, 1, 4, 6, 1],
  butcher: ['Мясник', 3, 4, 2, 2, 3, 1],
  slime: ['Слизьняк', 2, 2, 3, 2, 4, 6],
  surgeon: ['Хирург', 3, 4, 4, 3, 5, 1],
  doublehead: ['Двуглавый', 7, 3, 5, 3, 6, 1],
  glutton: ['Обжора', 4, 5, 6, 2, 3, 1],
  mother: ['Мама', 6, 5, 8, 2, 4, 1],
  lizard: ['Ящер', 8, 8, 10, 4, 5, 1],
  half: ['Половинка', 1, 1, 1, 3, 4, 1],
  vomit: ['Рвота', 2, 1, 1, 3, 4, 1],
  child: ['Детёныш', 1, 1, 1, 3, 4, 1]
});
Object.assign(prices, {
  mutant: 150,
  butcher: 300,
  slime: 500,
  surgeon: 800,
  doublehead: 1200,
  glutton: 1800
});
const prevEnter = enter,
  prevDamage = damage,
  prevHit = hit;
function pick(b, a) {
  return a.length ? a[(b.serial + b.round) % a.length] : null;
}
enter = function (b, u) {
  prevEnter(b, u);
  if (u.hp <= 0) return;
  if (u.k === 'surgeon') alive(b, u.side).forEach(z => heal(z, 1));
  if (u.k === 'glutton') summon(b, u, 'vomit', 2);
  if (u.k === 'mother') summon(b, u, 'child', 3);
  if (u.k === 'lizard') alive(b).forEach(z => damage(b, z, 1, u));
  if (mutantNotes[u.k]) eventLog(b, mutantNotes[u.k]);
};
damage = function (b, t, n, u) {
  let was = t.hp > 0;
  prevDamage(b, t, n, u);
  if (!was || t.hp > 0) return;
  if (t.k === 'mutant') summon(b, t, 'half', 2);
  if (t.k === 'glutton') alive(b, t.side).filter(z => z.k === 'vomit').forEach(z => buff(z, 1, 1));
  if (t.k === 'mother') alive(b, t.side).filter(z => z.k === 'child').forEach(z => buff(z, 3, 3));
  if (t.k === 'lizard') for (let i = 0; i < 5; i++) {
    let z = pick(b, alive(b));
    if (z) damage(b, z, 1, t);
  }
  if (t.k !== 'vomit') alive(b).filter(z => z.k === 'glutton').forEach(z => summon(b, z, 'vomit', 1));
};
hit = function (b, u, t) {
  if (['doublehead', 'lizard'].includes(u.k)) {
    let targets = [t, ...alive(b).filter(z => z !== u && z !== t && z.side !== u.side && dist(u, z) === 1).slice(0, u.k === 'lizard' ? 2 : 1)];
    targets.forEach(z => {
      damage(b, z, Math.max(1, Math.floor(atk(u) * (z.def ? .75 : 1))), u);
      if (u.k === 'lizard' && z.hp > 0) z.bleed = 1;
    });
    if (u.k === 'lizard' && t.hp > 0 && u.hp > 0 && !t.ret) {
      t.ret = true;
      damage(b, u, atk(t), t);
    }
    return;
  }
  prevHit(b, u, t);
  if (t.hp > 0 && u.k === 'slime') t.acid = 2;
  if (t.hp > 0 && u.k === 'surgeon') t.bleed = 1;
  if (u.hp > 0 && u.k === 'mother') summon(b, u, 'child', 1);
};
function mutantRound(b) {
  alive(b).forEach(u => {
    if (u.hp <= 0) return;
    if (u.hp <= 0) return;
    if (u.k === 'butcher') alive(b).filter(z => z.side !== u.side && guardZone(u, z)).forEach(z => damage(b, z, 1, u));
    if (u.k === 'surgeon' && b.round % 2 === 0) {
      let z = pick(b, alive(b, u.side).filter(z => z.hp < types[z.k][2] + (z.extra || 0)));
      if (z) heal(z, 2);
    }
  });
}
Object.assign(types, {
  wolf: ['Робоволк: стая', 3, 3, 2, 5, 6, 1],
  wolfguard: ['Робоволк: страж', 2, 6, 2, 3, 4, 1],
  wolfcopy: ['Робоволк', 3, 3, 2, 5, 6, 1],
  laser: ['Лазерная установка', 8, 1, 3, 0, 3, 8],
  mechanic: ['Механик', 2, 4, 4, 3, 4, 1],
  wheel: ['Боевое колесо', 5, 5, 5, 6, 6, 1],
  hacker: ['Дрон-взломщик', 3, 7, 6, 4, 7, 3],
  heavytank: ['Танк', 3, 10, 8, 2, 2, 3],
  scrapper: ['Мусорщик', 4, 6, 10, 3, 4, 1],
  minitank: ['Мини-танк', 2, 1, 1, 2, 3, 1],
  robotdog: ['Мини-робот', 1, 2, 1, 4, 5, 1],
  scrapdrone: ['Дрон без взрыва', 2, 1, 1, 5, 7, 6]
});
Object.assign(prices, {
  drone: 150,
  wolf: 400,
  wolfguard: 400,
  laser: 600,
  mechanic: 900,
  wheel: 1300,
  hacker: 1800
});
const robotNotes = {
  drone: 'Урон 2 при гибели',
  wolf: 'Призыв второго волка',
  wolfguard: 'Провокация и кровотечение',
  laser: 'Неподвижная дальняя установка',
  mechanic: 'Броня роботов +3, ремонт при гибели',
  wheel: 'Урон при проезде',
  hacker: 'Дополнительный ход, ослабление роботов',
  heavytank: 'Тяжёлый защитник, два мини-танка при гибели',
  scrapper: 'Создание роботов'
};
const robotKeys = [...Object.keys(robotNotes), 'wolfcopy', 'minitank', 'robotdog', 'scrapdrone', 'helper'];
function robot(u) {
  return robotKeys.includes(u.k);
}
function armor(u) {
  return ({
    wolfguard: 1,
    mechanic: 1,
    wheel: 1,
    heavytank: 3,
    scrapper: 2
  }[u.k] || 0) + (u.armorBonus || 0);
}
const rEnter = enter,
  rDamage = damage,
  rHit = hit,
  rRound = mutantRound,
  rCan = canHit,
  rAtk = atk,
  rReach = reachable;
enter = function (b, u) {
  rEnter(b, u);
  if (u.hp <= 0) return;
  if (u.k === 'wolf') summon(b, u, 'wolfcopy', 1);
  if (u.k === 'mechanic') alive(b, u.side).filter(robot).forEach(z => z.armorBonus = (z.armorBonus || 0) + 3);
  if (u.k === 'hacker') alive(b).filter(z => z.side !== u.side && robot(z)).forEach(z => {
    z.bonus = (z.bonus || 0) - 1;
    z.extra = (z.extra || 0) - 1;
    damage(b, z, 1, u);
  });
  if (u.k === 'scrapper') summon(b, u, 'robotdog', 2);
};
damage = function (b, t, n, u) {
  let was = t.hp > 0;
  rDamage(b, t, n, u);
  if (!was || t.hp > 0) return;
  if (t.k === 'drone') {
    let z = pick(b, alive(b).filter(z => z.side !== t.side));
    if (z) damage(b, z, 2, t);
  }
  if (t.k === 'mechanic') alive(b, t.side).filter(robot).forEach(z => heal(z, 4));
  if (t.k === 'hacker') summon(b, t, 'drone', 2);
  if (t.k === 'heavytank') summon(b, t, 'minitank', 2);
  if (t.k === 'scrapper') alive(b, t.side).filter(z => ['robotdog', 'scrapdrone'].includes(z.k)).forEach(z => buff(z, 3, 3));
  if (robot(t) && !['robotdog', 'scrapdrone'].includes(t.k)) alive(b).filter(z => z.k === 'scrapper').forEach(z => summon(b, z, b.serial % 2 ? 'robotdog' : 'scrapdrone', 1));
};
canHit = function (b, u, t) {
  return u.k !== 'wheel' && rCan(b, u, t);
};
hit = function (b, u, t) {
  if (u.k === 'wheel') return;
  let old = t.def,
    bonus = u.bonus || 0;
  u.bonus = bonus - armor(t);
  rHit(b, u, t);
  u.bonus = (u.bonus || 0) + armor(t);
  if (u.k === 'wolfguard' && t.hp > 0) t.bleed = 1;
};
mutantRound = function (b) {
  rRound(b);
  alive(b).forEach(z => z.extraTurn = false);
  alive(b).filter(z => z.k === 'hacker').forEach(u => {
    let z = pick(b, alive(b, u.side).filter(z => z !== u && !z.extraTurn));
    if (z) z.extraTurn = true;
  });
};
function completeTurn(u) {
  if (u.extraTurn) {
    u.extraTurn = false;
    u.done = false;
  } else u.done = true;
}
reachable = function (b, u) {
  if (u.k !== 'wheel') return rReach(b, u);
  let seen = new Set([u.x + ',' + u.y]),
    front = [u],
    out = new Set(seen);
  for (let i = 0; i < types[u.k][4]; i++) {
    let next = [];
    for (let a of front) for (let y = a.y - 1; y <= a.y + 1; y++) for (let x = a.x - 1; x <= a.x + 1; x++) {
      let k = x + ',' + y;
      if (x < 0 || x >= 15 || y < 0 || y >= 11 || blocked(x, y) || seen.has(k) || dist(a, {
        x,
        y
      }) !== 1 || atCell(b, x, y)?.side === u.side) continue;
      seen.add(k);
      next.push({
        x,
        y
      });
      if (free(b, x, y)) out.add(k);
    }
    front = next;
  }
  return out;
};
function moveRobot(b, u, x, y) {
  if (u.k === 'wheel') {
    let queue = [[{
        x: u.x,
        y: u.y
      }]],
      seen = new Set([u.x + ',' + u.y]);
    while (queue.length) {
      let path = queue.shift(),
        a = path[path.length - 1];
      if (a.x === x && a.y === y) {
        path.slice(1).forEach(p => {
          let z = alive(b).find(z => z.side !== u.side && foot(z).some(q => q.x === p.x && q.y === p.y));
          if (z) damage(b, z, 2, u);
        });
        break;
      }
      if (path.length > types[u.k][4]) continue;
      for (let yy = a.y - 1; yy <= a.y + 1; yy++) for (let xx = a.x - 1; xx <= a.x + 1; xx++) {
        let k = xx + ',' + yy;
        if (xx < 0 || xx >= 15 || yy < 0 || yy >= 11 || blocked(xx, yy) || seen.has(k) || dist(a, {
          x: xx,
          y: yy
        }) !== 1 || atCell(b, xx, yy)?.side === u.side) continue;
        seen.add(k);
        queue.push([...path, {
          x: xx,
          y: yy
        }]);
      }
    }
  }
  u.x = x;
  u.y = y;
}
Object.assign(types, {
  cyberdog: ['Киберпёс', 2, 2, 1, 4, 6, 1],
  shieldbearer: ['Щитоносец', 2, 7, 2, 2, 3, 1],
  cybershot: ['Киборг-стрелок', 4, 2, 3, 3, 5, 6],
  head: ['Летающая голова', 2, 5, 4, 4, 5, 3],
  cyberfighter: ['Киборг-боец', 6, 5, 5, 4, 7, 1],
  medic: ['Лекарь', 0, 5, 6, 3, 4, 1],
  warcyber: ['Боевой киборг', 3, 2, 8, 3, 5, 1],
  gunner: ['Киборг-пулемётчик', 8, 8, 10, 4, 5, 6],
  gunhalf: ['Пулемётчик: половина', 6, 2, 1, 4, 5, 6]
});
Object.assign(prices, {
  cyberdog: 150,
  shieldbearer: 400,
  cybershot: 600,
  head: 900,
  cyberfighter: 1200,
  medic: 1800
});
const cyberNotes = {
  cyberdog: 'Ослабление и кровотечение',
  shieldbearer: 'Провокация и электрический ответ',
  cybershot: 'Снижение атаки на два раунда',
  head: 'Усиление отрицательных эффектов',
  cyberfighter: '20% двойной удар',
  medic: 'Лечение и рост HP',
  warcyber: 'Удвоение эффектов призыва',
  gunner: 'Распределённый урон и разделение'
};
const cEnter = enter,
  cDamage = damage,
  cHit = hit,
  cRound = mutantRound,
  cAtk = atk,
  cArmor = armor,
  cCan = canHit,
  cSummon = summon;
function doubled(b, u) {
  return alive(b, u.side).some(z => z.k === 'warcyber') ? 2 : 1;
}
function potency(b, u) {
  return alive(b, u.side).some(z => z.k === 'head') ? 2 : 0;
}
function enemies(b, u) {
  return alive(b).filter(z => z.side !== u.side);
}
atk = function (u) {
  return Math.max(0, cAtk(u) - (u.dogWeak || 0) - (u.shotWeak || 0));
};
armor = function (u) {
  return cArmor(u) + (['cyberfighter', 'medic', 'gunner', 'gunhalf'].includes(u.k) ? 1 : 0);
};
summon = function (b, u, k, n) {
  cSummon(b, u, k, n * doubled(b, u));
};
enter = function (b, u) {
  cEnter(b, u);
  if (u.k === 'head') {
    let z = pick(b, alive(b, u.side).filter(z => z !== u));
    if (z) buff(z, 2 * doubled(b, u), 0);
  }
  if (cyberNotes[u.k]) eventLog(b, cyberNotes[u.k]);
};
damage = function (b, t, n, u) {
  let was = t.hp > 0,
    m = doubled(b, t);
  cDamage(b, t, n, u);
  if (!was) return;
  if (t.k === 'shieldbearer' && u && u.side !== t.side && n > 0) enemies(b, t).filter(z => dist(t, z) === 1).forEach(z => damage(b, z, m));
  if (t.hp > 0) return;
  if (t.k === 'cyberdog') {
    let z = pick(b, enemies(b, t));
    if (z) damage(b, z, m);
  }
  if (t.k === 'head') enemies(b, t).forEach(z => {
    if (z.shotWeak) z.shotTime = 9999;
    if (z.bleed) z.bleed = 9999;
    if (z.acid) z.acid = 9999;
  });
  if (t.k === 'gunner') summon(b, t, 'gunhalf', 2);
};
canHit = function (b, u, t) {
  return u.k !== 'medic' && cCan(b, u, t);
};
hit = function (b, u, t) {
  if (u.k === 'medic') return;
  let m = doubled(b, u),
    p = potency(b, u);
  if (['gunner', 'gunhalf'].includes(u.k)) {
    let main = u.k === 'gunner' ? 5 : 4,
      rest = u.k === 'gunner' ? 3 : 2;
    damage(b, t, Math.max(1, main - armor(t)), u);
    for (let i = 0; i < rest * m; i++) {
      let z = pick(b, enemies(b, u).filter(z => z !== t));
      if (z) damage(b, z, 1, u);
    }
    return;
  }
  cHit(b, u, t);
  if (t.hp > 0 && u.k === 'cyberdog') {
    t.dogWeak = Math.max(t.dogWeak || 0, (1 + p) * m);
    t.bleed = 1;
    t.bleedPower = (1 + p) * m;
  }
  if (t.hp > 0 && u.k === 'cybershot') {
    t.shotWeak = (2 + p) * m;
    t.shotTime = 2;
  }
  if (u.k === 'cyberfighter' && u.hp > 0 && t.hp > 0 && Math.random() < .2) cHit(b, u, t);
};
mutantRound = function (b) {
  cRound(b);
  alive(b).filter(z => z.k === 'medic').forEach(u => {
    let m = doubled(b, u),
      z = weakest(b, u);
    if (z) heal(z, 3 * m);
    if (b.round % 2 === 0) {
      let q = pick(b, alive(b, u.side).filter(z => z !== u));
      if (q) buff(q, 0, 2 * m);
    }
  });
};
const beastNotes = {
  rat: 'Рост атаки за союзных крыс',
  chimp: 'Провокация и замедление',
  porcupine: 'Две контратаки и лечебные иглы',
  cobra: 'Смертельный яд и уклонение',
  tiger: 'Кровотечение, скрытность, одиночная цель',
  gorilla: 'Отталкивание и оглушение',
  elephant: 'Рост атаки при уроне',
  lion: 'Усиление и воскрешение зверей'
};
Object.assign(types, {
  chimp: ['Шимпанзе', 3, 6, 2, 5, 7, 1],
  porcupine: ['Дикобраз', 4, 5, 3, 3, 5, 1],
  cobra: ['Кобра', 3, 2, 4, 5, 8, 1],
  tiger: ['Тигр', 5, 3, 5, 6, 9, 1],
  gorilla: ['Горилла', 8, 8, 6, 4, 5, 6],
  elephant: ['Слон', 2, 15, 8, 2, 3, 1],
  lion: ['Король Лев', 6, 6, 10, 4, 6, 1]
});
Object.assign(prices, {
  rat: 100,
  chimp: 400,
  porcupine: 600,
  cobra: 900,
  tiger: 1300,
  gorilla: 1800
});
const bAtk = atk,
  bHit = hit,
  bDamage = damage,
  bEnter = enter,
  bRound = mutantRound,
  bReach = reachable;
function ratSync(b) {
  alive(b).filter(z => z.k === 'rat').forEach(z => z.ratBonus = alive(b, z.side).filter(q => q.k === 'rat').length - 1);
}
atk = function (u) {
  return bAtk(u) + (u.ratBonus || 0) - (u.venomWeak || 0);
};
enter = function (b, u) {
  bEnter(b, u);
  ratSync(b);
  if (beastNotes[u.k]) eventLog(b, beastNotes[u.k]);
};
damage = function (b, t, n, u) {
  let was = t.hp > 0;
  bDamage(b, t, n, u);
  if (was && n > 0 && t.k === 'elephant') t.bonus = (t.bonus || 0) + 1;
  if (was && t.hp <= 0 && t.k === 'lion') {
    let dead = Object.values(b.units).filter(z => z !== t && z.side === t.side && z.hp <= 0 && beastNotes[z.k]);
    for (let i = 0; i < 3 && dead.length && alive(b, t.side).length < 10; i++) {
      let z = dead.splice(Math.floor(Math.random() * dead.length), 1)[0];
      let cells = [];
      for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) if (fits(b, z, x, y)) cells.push({
        x,
        y
      });
      cells.sort((a, c) => dist(t, a) - dist(t, c));
      if (!cells.length) break;
      Object.assign(z, unit(z.k, z.side, cells[0].x, cells[0].y, z.id), {
        done: true,
        hidden: false,
        venom: 0,
        venomWeak: 0,
        bleed: 0,
        acid: 0,
        bonus: 0,
        extra: 0
      });
    }
  }
  ratSync(b);
};
hit = function (b, u, t) {
  ratSync(b);
  let old = u.bonus || 0,
    d = dist(u, t),
    hp = t.hp;
  if (u.k === 'tiger' && !alive(b, t.side).some(z => z !== t && dist(z, t) === 1)) u.bonus = old + atk(u);
  if (u.k === 'gorilla' && d > 1) u.bonus = old - 2;
  if (u.k === 'cobra' && Math.random() < .4) t.ret = true;
  bHit(b, u, t);
  if (u.k === 'tiger' || u.k === 'gorilla') u.bonus = old;
  if (u.k === 'cobra' && t.hp > 0 && !t.venom) t.venom = 2;
  if (u.k === 'tiger') {
    if (t.hp > 0) t.bleed = 1;else if (hp > 0 && u.hp > 0) u.hidden = true;
  }
  if (u.k === 'gorilla' && t.hp > 0) {
    if (d > 1) {
      if (Math.random() < .5) t.stunned = true;
    } else {
      let cells = [];
      for (let y = t.y - 1; y <= t.y + 1; y++) for (let x = t.x - 1; x <= t.x + 1; x++) if (dist(t, {
        x,
        y
      }) === 1 && dist(u, {
        x,
        y
      }) > 1 && fits(b, t, x, y)) cells.push({
        x,
        y
      });
      if (cells.length) Object.assign(t, cells[0]);
      damage(b, t, 1, u);
    }
  }
};
mutantRound = function (b) {
  bRound(b);
  alive(b).forEach(u => {
    if (u.k === 'chimp') {
      let z = pick(b, enemies(b, u));
      if (z) z.slow = 2;
    }
    if (u.k === 'porcupine' && b.round % 2 === 0) alive(b).filter(z => z !== u && dist(u, z) === 1).forEach(z => z.side === u.side ? heal(z, 1) : damage(b, z, 1, u));
  });
};
reachable = function (b, u) {
  let t = types[u.k],
    speed = t[4];
  try {
    if (u.slow) t[4] = Math.max(1, speed - u.slow);
    if (!['tiger', 'chimp'].includes(u.k)) return bReach(b, u);
    let out = new Set([u.x + ',' + u.y]);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) if (free(b, x, y) && dist(u, {
      x,
      y
    }) <= t[4]) out.add(x + ',' + y);
    return out;
  } finally {
    t[4] = speed;
  }
};
function syncMechanics(b) {
  alive(b).forEach(u => {
    u.adjBonus = robot(u) ? alive(b, u.side).filter(z => z !== u && z.k === 'mechanic' && dist(z, u) === 1).length : 0;
  });
}
const a14 = atk,
  h14 = hit,
  m14 = moveRobot,
  e14 = enter,
  d14 = damage;
atk = function (u) {
  return a14(u) + (u.adjBonus || 0);
};
hit = function (b, u, t) {
  syncMechanics(b);
  h14(b, u, t);
  syncMechanics(b);
};
moveRobot = function (b, u, x, y) {
  m14(b, u, x, y);
  syncMechanics(b);
};
enter = function (b, u) {
  e14(b, u);
  syncMechanics(b);
};
damage = function (b, t, n, u) {
  d14(b, t, n, u);
  syncMechanics(b);
};
function finishAction(u) {
  u.slow = 0;
  u.turnStarted = false;
  completeTurn(u);
}
function tickEffects(b, u) {
  if (u.hp <= 0) return;
  if (u.acid) {
    u.acid--;
    damage(b, u, 1);
  }
  if (u.hp > 0 && u.bleed) {
    u.bleed--;
    damage(b, u, u.bleedPower || 1);
    if (!u.bleed) u.bleedPower = 0;
  }
  if (u.hp > 0 && u.venom) {
    u.venomWeak = (u.venomWeak || 0) + 1;
    if (! --u.venom) damage(b, u, u.hp);
  }
  if (u.shotTime && ! --u.shotTime) u.shotWeak = 0;
}
function big(u) {
  return ['heavytank', 'elephant'].includes(u.k);
}
function foot(u, x = u.x, y = u.y) {
  return big(u) ? [{
    x,
    y
  }, {
    x: x + (u.side === 'a' ? -1 : 1),
    y
  }] : [{
    x,
    y
  }];
}
function atCell(b, x, y) {
  return alive(b).find(u => foot(u).some(p => p.x === x && p.y === y));
}
function fits(b, u, x, y) {
  return foot(u, x, y).every(p => p.x >= 0 && p.x < 15 && p.y >= 0 && p.y < 11 && !blocked(p.x, p.y) && !alive(b).some(z => z !== u && foot(z).some(q => q.x === p.x && q.y === p.y)));
}
function dist(a, b) {
  return Math.min(...foot(a).flatMap(p => foot(b).map(q => hexDist(p, q))));
}
const shot14 = clearShot;
clearShot = function (a, b) {
  return foot(a).some(p => foot(b).some(q => shot14(p, q)));
};
const reach14 = reachable;
reachable = function (b, u) {
  if (!big(u)) return reach14(b, u);
  let seen = new Set([u.x + ',' + u.y]),
    front = [{
      x: u.x,
      y: u.y
    }];
  for (let i = 0; i < Math.max(0, types[u.k][4] - (u.slow || 0)); i++) {
    let next = [];
    for (let a of front) for (let y = a.y - 1; y <= a.y + 1; y++) for (let x = a.x - 1; x <= a.x + 1; x++) {
      let k = x + ',' + y;
      if (!seen.has(k) && hexDist(a, {
        x,
        y
      }) === 1 && fits(b, u, x, y)) {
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
};
const zone14 = guardZone;
guardZone = function (z, t) {
  if (z.k !== 'heavytank') return zone14(z, t);
  return foot(t).some(p => !foot(z).some(q => q.x === p.x && q.y === p.y) && foot(z).some(q => hexDist(q, p) === 1));
};
function wolfForm(k, form) {
  return ['wolf', 'wolfguard'].includes(k) && form ? form === 'guard' ? 'wolfguard' : 'wolf' : k;
}
// Dynamic lion aura, tracked separately from permanent combat buffs.
const sync14D = syncMechanics;
syncMechanics = function (b) {
  sync14D(b);
  alive(b).forEach(u => {
    let n = alive(b, u.side).filter(z => z !== u && z.k === 'lion').length;
    let delta = n - (u.lionAura || 0);
    if (delta) {
      u.bonus = (u.bonus || 0) + delta;
      u.extra = (u.extra || 0) + 2 * delta;
      u.hp = Math.max(1, u.hp + 2 * delta);
      u.lionAura = n;
    }
  });
};
const summon14D = summon;
summon = function (b, u, k, n) {
  summon14D(b, u, k, n);
  syncMechanics(b);
};
;
window.modules230.add("abilities");
