const districts91 = [{
  name: 'Корпоративный центр',
  color: '#54dfff',
  rare: .16,
  chip: .55,
  armies: [['cyberdog', 'shieldbearer', 'cybershot'], ['cyberdog', 'cyberdog', 'cybershot']]
}, {
  name: 'Трущобы',
  color: '#f6a05b',
  rare: .04,
  chip: .25,
  armies: [['bandit', 'tank', 'rat'], ['bandit', 'bandit', 'sniper']]
}, {
  name: 'Промышленная зона',
  color: '#b6a0ff',
  rare: .09,
  chip: .70,
  armies: [['drone', 'wolf', 'laser'], ['drone', 'wolf', 'drone']]
}, {
  name: 'Радиоактивные пустоши',
  color: '#a6e85d',
  rare: .12,
  chip: .40,
  armies: [['mutant', 'butcher', 'slime'], ['mutant', 'mutant', 'slime']]
}, {
  name: 'Заброшенный сектор',
  color: '#e77caa',
  rare: .18,
  chip: .35,
  armies: [['rat', 'chimp', 'porcupine'], ['rat', 'rat', 'chimp']]
}];
function district91(x, y) {
  return districts91[x >= 16 && x < 32 && y >= 16 && y < 32 ? 0 : y < 24 ? x < 24 ? 1 : 2 : x < 24 ? 3 : 4];
}
function districtArmy91(key, q) {
  let [x, y] = String(key).split('_').map(Number),
    d = district91(x, y);
  return d.armies[(x * 17 + y * 31 + (q?.wins || 0) >>> 0) % d.armies.length].slice();
}
function districtLoot91(x, y, r) {
  let d = district91(x, y);
  return r < d.rare ? 'rare' : r < d.chip ? 'chip' : 'scrap';
}
const new91 = newGame;
newGame = function (id) {
  let v = new91(id);
  for (let key in v.loot) {
    let [x, y] = key.split('_').map(Number),
      r = ((Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663) ^ v.seedF) >>> 0) / 4294967296; // mix seed before sampling
    let n = Math.imul(r * 4294967296 >>> 0, 1664525) + 1013904223 >>> 0;
    v.loot[key].type = districtLoot91(x, y, n / 4294967296);
  }
  return v;
};
const tile91 = tile;
tile = function (x, y, a, b) {
  tile91(x, y, a, b);
  c.save();
  c.globalAlpha = .22;
  rect(a, b, 64, 64, district91(x, y).color);
  c.restore();
  rect(a + 2, b + 60, 60, 2, district91(x, y).color);
};
const house91 = house;
house = function (x, y, a, b) {
  house91(x, y, a, b);
  if (!places[x + ',' + y]) {
    let d = district91(x, y);
    rect(a + 9, b + 48, 40, 3, d.color);
    if (d === districts91[2]) rect(a + 43, b + 3, 7, 17, '#65617c');
    if (d === districts91[3]) rect(a + 12, b + 41, 6, 6, '#b5ff55');
  }
};
const draw91 = draw;
draw = function () {
  draw91();
  if (!g?.started || g.battle || g.resultG || !g[g.turn]) return;
  let p = g[g.turn],
    d = district91(p.x, p.y);
  rect(8, 42, 310, 24, '#151225');
  c.fillStyle = d.color;
  c.font = 'bold 13px monospace';
  c.textAlign = 'left';
  c.fillText(d.name, 16, 59);
};
const diag91 = globalDiagnostics;
globalDiagnostics = function () {
  let r = diag91();
  function t(name, expected, actual) {
    r.push({
      group: 'Районы',
      name,
      expected,
      actual,
      ok: JSON.stringify(expected) === JSON.stringify(actual)
    });
  }
  t('Пять районов', 5, new Set(Array.from({
    length: 2304
  }, (_, i) => district91(i % 48, Math.floor(i / 48)).name)).size);
  t('Центр', districts91[0].name, district91(24, 24).name);
  t('Все составы существуют', true, districts91.every(d => d.armies.every(a => a.every(k => !!types[k]))));
  t('Промзона: технический лут', 'chip', districtLoot91(40, 4, .5));
  t('Трущобы: обычный лут', 'scrap', districtLoot91(4, 4, .5));
  t('Состав меняется после победы', true, JSON.stringify(districtArmy91('4_4', {
    wins: 0
  })) !== JSON.stringify(districtArmy91('4_4', {
    wins: 1
  })));
  return r;
};

// 0.92: regional tactical encounters; deterministic for transaction retries.
const formations92 = [[[13, 3], [13, 5], [13, 7], [13, 9]], [[12, 4], [14, 2], [14, 6], [14, 8]], [[12, 2], [13, 5], [12, 8], [14, 9]]];
const profiles92 = [[['cyberdog', 'shieldbearer', 'cybershot'], ['cyberdog', 'cyberdog', 'cybershot'], ['shieldbearer', 'cybershot', 'cybershot'], ['cyberdog', 'shieldbearer', 'head']], [['bandit', 'tank', 'rat'], ['bandit', 'bandit', 'sniper'], ['tank', 'tank', 'sniper'], ['bandit', 'tank', 'boss']], [['drone', 'wolf', 'laser'], ['drone', 'wolf', 'drone'], ['wolfguard', 'drone', 'laser'], ['drone', 'wolf', 'mechanic']], [['mutant', 'butcher', 'slime'], ['mutant', 'mutant', 'slime'], ['butcher', 'slime', 'slime'], ['mutant', 'butcher', 'surgeon']], [['rat', 'chimp', 'porcupine'], ['rat', 'rat', 'chimp'], ['chimp', 'porcupine', 'rat'], ['rat', 'chimp', 'cobra']]];
function encounter92(key, q) {
  let [x, y] = String(key).split('_').map(Number);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    x = 0;
    y = 0;
  }
  let n = Math.max(0, Math.floor(q?.wins || 0)),
    d = districts91.indexOf(district91(x, y)),
    i = (x * 17 + y * 31 + n >>> 0) % 4;
  let army = profiles92[d][i].slice();
  if (n >= 3) army.push(profiles92[d][(i + 1) % 4][0]);
  let f = (x * 7 + y * 11 + n >>> 0) % 3;
  return {
    army,
    positions: formations92[f].slice(0, army.length).map(a => a.slice()),
    name: ['Линия обороны', 'Прикрытие флангов', 'Рассредоточение'][f]
  };
}
const diag92 = globalDiagnostics;
globalDiagnostics = function () {
  let r = diag92();
  function t(name, expected, actual) {
    r.push({
      group: 'Тактика 0.92',
      name,
      expected,
      actual,
      ok: JSON.stringify(expected) === JSON.stringify(actual)
    });
  }
  t('20 региональных составов', 20, profiles92.flat().length);
  t('Все типы существуют', true, profiles92.flat(2).every(k => !!types[k]));
  t('Три расстановки', 3, formations92.length);
  t('Позиции свободны и уникальны', true, formations92.every(f => new Set(f.map(p => p.join(','))).size === f.length && f.every(([x, y]) => x >= 12 && x < 15 && y >= 0 && y < 11 && !blocked(x, y))));
  t('После трёх побед подкрепление', 4, encounter92('4_4', {
    wins: 3
  }).army.length);
  t('Начальный отряд', 3, encounter92('4_4', {}).army.length);
  t('Повторяемость состава', encounter92('4_4', {
    wins: 2
  }), encounter92('4_4', {
    wins: 2
  }));
  return r;
};

// 0.93: additional exploration encounters; deterministic transaction state.
const encounter93old = encounterI;
encounterI = function (v, p) {
  let z = v.eventsI?.[p.x + '_' + p.y];
  if (!z || z.taken) return false;
  if (z.kind < 5) return encounter93old(v, p);
  const rewards2333=z.kind===5?['rare']:z.kind===6?['battery','repair']:z.kind===8?['antidote']:[];
  if(rewards2333.length&&!canReceive2333(p,rewards2333)){v.notice=BAG_FULL2333;return false;}
  z.taken = v.day;
  p.bag = p.bag || {};
  if (z.kind === 5) {
    addBag2333(p,"rare",2);
    v.notice = 'Заброшенный склад: два редких модуля';
  } else if (z.kind === 6) {
    addBag2333(p,"battery");
    addBag2333(p,"repair");
    v.notice = 'Технический тайник: батарея и ремкомплект';
  } else if (z.kind === 7) {
    v.moves += 5;
    v.notice = 'Уличный проводник: +5 шагов';
  } else if (z.kind === 8) {
    let loss = Math.min(p.cash, 350);
    p.cash -= loss;
    addBag2333(p,"antidote");
    v.notice = 'Аварийная лаборатория: −' + loss + ' ¢, найден антидот';
  } else {
    p.cash += 1200;
    gainXp2335(p,50);
    v.notice = 'Редкий тайник: +1200 ¢ и 50 XP';
  }
  return true;
};
const diag93 = globalDiagnostics;
globalDiagnostics = function () {
  let r = diag93();
  function t(name, expected, fn) {
    try {
      let actual = fn();
      r.push({
        group: 'Исследование 0.93',
        name,
        expected,
        actual,
        ok: JSON.stringify(expected) === JSON.stringify(actual)
      });
    } catch (e) {
      r.push({
        group: 'Исследование 0.93',
        name,
        expected,
        actual: String(e),
        ok: false
      });
    }
  }
  function f(kind) {
    let v = newGame('1234567890abcdef1234567890abcdef');
    v.eventsI = {
      [v.blue.x + '_' + v.blue.y]: {
        kind,
        taken: 0
      }
    };
    return v;
  }
  t('Склад: два модуля', 2, () => {
    let v = f(5);
    encounterI(v, v.blue);
    return v.blue.bag.rare;
  });
  t('Технический тайник', [1, 1], () => {
    let v = f(6);
    encounterI(v, v.blue);
    return [v.blue.bag.battery, v.blue.bag.repair];
  });
  t('Проводник: пять шагов', 41, () => {
    let v = f(7);
    encounterI(v, v.blue);
    return v.moves;
  });
  t('Лаборатория без долга', [0, 1], () => {
    let v = f(8);
    v.blue.cash = 10;
    encounterI(v, v.blue);
    return [v.blue.cash, v.blue.bag.antidote];
  });
  t('Редкий тайник однократный', [true, false, 3200, 50], () => {
    let v = f(9);
    return [encounterI(v, v.blue), encounterI(v, v.blue), v.blue.cash, v.blue.xp];
  });
  return r;
};

// 0.93A: explicit interaction, wider avenues and courtyards.
for (const k of ['22,23', '20,0', '0,20']) delete places[k];
Object.assign(places, {
  '46,47': 'hideout',
  '44,0': 'hideout',
  '0,44': 'hideout',
  '46,44': 'shop',
  '44,2': 'shop',
  '2,44': 'shop',
  '44,46': 'bar',
  '42,2': 'bar',
  '2,42': 'bar',
  '36,36': 'hospital',
  '36,12': 'blackmarket',
  '12,36': 'casino'
});
const tileA93 = tile;
tile = function (x, y, a, b) {
  let d = district91(x, y);
  rect(a, b, 64, 64, road(x, y) ? '#171c2c' : '#29263b');
  if (road(x, y)) {
    let v = avenueA(x) || x % 12 === 7,
      z = avenueA(y) || y % 12 === 7;
    if (v && !z) rect(a + 31, b + 10, 2, 18, '#68667d');
    if (z && !v) rect(a + 10, b + 31, 18, 2, '#68667d');
  } else {
    rect(a + 2, b + 2, 60, 1, '#51445c');
    rect(a + 2, b + 60, 60, 2, d.color);
  }
  c.save();
  c.globalAlpha = .16;
  rect(a, b, 64, 64, d.color);
  c.restore();
};
function nearbyObjectsA(v, p) {
  let out = [];
  for (let [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let key = p.x + dx + '_' + (p.y + dy);
    for (let kind of ['gangs', 'loot', 'eventsI']) {
      let z = v[kind]?.[key];
      if (z && !z.taken) out.push({
        key,
        kind
      });
    }
  }
  return out;
}
function useObjectA(v, p, kind, key) {
  if (!nearbyObjectsA(v, p).some(o => o.kind === kind && o.key === key)) return false;
  if (kind === 'gangs') {
    startBattle(v, key);
    return !!v.battle;
  }
  let [x, y] = key.split('_').map(Number),
    ox = p.x,
    oy = p.y;
  p.x = x;
  p.y = y;
  try {
    if (kind === 'loot') {
      collectI(v, p);
      v.notice = 'Добыча собрана';
    } else encounterI(v, p);
  } finally {
    p.x = ox;
    p.y = oy;
  }
  return true;
}
const interactA93 = interact;
interact = function () {
  if (!g || !g.started || g.turn !== mySlot || g.battle) return;
  if (g[mySlot].police) return interactA93();
  let objects = nearbyObjectsA(g, g[mySlot]);
  if (!objects.length) return interactA93();
  let root = openPanel('Что сделать?');
  objects.forEach(o => {
    let z = g[o.kind][o.key];
    if (o.kind === 'gangs') {
      let army = z.bossF ? [z.bossF, 'bandit', 'rat'] : encounter92(o.key, z).army;
      line(root, 'Противники: ' + army.map(k => types[k][0]).join(', '), 'Напасть', () => act60((v, p) => useObjectA(v, p, o.kind, o.key)));
    } else line(root, o.kind === 'loot' ? 'Добыча: ' + goods[z.type].name : 'Неизвестное событие', o.kind === 'loot' ? 'Забрать' : 'Исследовать', () => act60((v, p) => useObjectA(v, p, o.kind, o.key)));
  });
  line(root, 'Другие действия', 'Открыть', interactA93);
  line(root, 'Пройти мимо', 'Закрыть', () => $('modal').close());
};
const newA93 = newGame;
newGame = function (id) {
  let v = newA93(id);
  for (let k in v.gangs) if (v.loot[k]) delete v.loot[k];
  return v;
};
const diagA93 = globalDiagnostics;
globalDiagnostics = function () {
  let r = diagA93();
  function t(name, expected, actual) {
    r.push({
      group: 'Свободный город',
      name,
      expected,
      actual,
      ok: JSON.stringify(expected) === JSON.stringify(actual)
    });
  }
  let v = newGame('1234567890abcdef1234567890abcdef');
  t('Все объекты вне дорог', true, ['gangs', 'loot', 'eventsI'].every(k => Object.keys(v[k]).every(a => {
    let [x, y] = a.split('_').map(Number);
    return !road(x, y) && !building(x, y);
  })));
  t('Все базы доступны', true, slots.every(k => !building(v[k].x, v[k].y) && nearC(v[k], k)));
  let p = v.blue;
  let key = p.x + 1 + '_' + p.y;
  v.loot[key] = {
    type: 'scrap',
    taken: 0
  };
  t('Лут рядом доступен', true, nearbyObjectsA(v, p).some(o => o.key === key && o.kind === 'loot'));
  t('Удалённое взаимодействие запрещено', false, useObjectA(v, p, 'loot', '47_47'));
  return r;
};

// 0.94A: economy scaled to the larger city.
function reward94(key, q) {
  if (q?.bossF) return {
    cash: 300,
    xp: 50
  };
  let n = Math.max(0, Math.floor(q?.wins || 0));
  let army = encounter92(key, q).army;
  let power = army.reduce((a, k) => a + types[k][3], 0);
  let factor = 1 + n * .08;
  return {
    cash: Math.round((150 + power * 45) * factor),
    xp: Math.round((25 + power * 6) * factor)
  };
}
const diag94 = globalDiagnostics;
globalDiagnostics = function () {
  let r = diag94();
  function t(name, expected, actual) {
    r.push({
      group: 'Экономика 0.94A',
      name,
      expected,
      actual,
      ok: JSON.stringify(expected) === JSON.stringify(actual)
    });
  }
  t('Стартовые шаги', 36, newGame('1234567890abcdef1234567890abcdef').moves);
  t('Награда босса без двойного бонуса', 300, reward94('3_3', {
    bossF: 'lion'
  }).cash);
  t('Награда растёт после побед', true, reward94('3_3', {
    wins: 12
  }).cash > reward94('3_3', {
    wins: 0
  }).cash);
  t('Такси за соседнюю клетку', 25, taxiCost({
    x: 7,
    y: 12
  }, 8, 12));
  return r;
};
// 0.95: deterministic, lightweight city lighting and street detail.
const tile95 = tile;
tile = function (x, y, a, b) {
  tile95(x, y, a, b);
  let h = hash(x, y),
    d = district91(x, y);
  c.save();
  if (road(x, y)) {
    for (let i = 0; i < 4; i++) {
      let xx = (h + i * 19) % 58,
        yy = (h + i * 31) % 59;
      rect(a + xx, b + yy, 5, 1, '#343449');
    }
    if (!road(x - 1, y)) {
      rect(a + 1, b, 2, 64, '#62516b');
      rect(a + 4, b + 8, 2, 7, d.color);
    }
    if (!road(x, y - 1)) {
      rect(a, b + 1, 64, 2, '#62516b');
      rect(a + 8, b + 4, 7, 2, d.color);
    }
    if (h % 5 === 0) {
      c.globalAlpha = .12;
      rect(a + 9, b + 40, 24, 3, d.color);
      rect(a + 13, b + 45, 17, 2, d.color);
    }
  } else {
    for (let i = 0; i < 3; i++) rect(a + 5 + (h + i * 17) % 49, b + 5 + (h + i * 23) % 49, 3, 1, '#48415a');
    if (!building(x, y) && h % 3 === 0) {
      rect(a + 5, b + 48, 10, 8, '#151c2b');
      rect(a + 6, b + 48, 8, 2, d.color);
    }
  }
  c.restore();
};
const house95 = house;
house = function (x, y, a, b) {
  house95(x, y, a, b);
  let d = district91(x, y),
    h = hash(x, y),
    n = places[x + ',' + y];
  c.save();
  c.globalAlpha = .16;
  rect(a + 9, b + 58, 46, 4, d.color);
  c.globalAlpha = 1;
  if (!n) {
    if (h % 3 === 0) {
      rect(a + 11, b + 7, 9, 5, '#151a2b');
      rect(a + 12, b + 8, 7, 1, d.color);
    }
    if (h % 4 === 0) {
      rect(a + 52, b + 18, 2, 22, d.color);
      rect(a + 55, b + 20, 2, 17, '#65516e');
    }
  } else {
    rect(a + 3, b + 29, 2, 15, d.color);
    rect(a + 59, b + 29, 2, 15, d.color);
  }
  c.restore();
};
;
window.modules230.add("encounters");
