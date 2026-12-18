const places = {
  '0,0': 'hideout',
  '2,0': 'shop',
  '3,0': 'bar',
  '6,0': 'casino',
  '7,3': 'hospital',
  '22,23': 'hideout',
  '22,21': 'shop',
  '18,21': 'shop',
  '10,9': 'shop'
};
// Shops must occupy non-road cells; use accessible sites.
delete places['22,21'];
delete places['18,21'];
delete places['10,9'];
places['22,20'] = 'shop';
places['10,8'] = 'shop';
places['18,12'] = 'shop';
const goods = {
  scrap: {
    name: 'Металлолом',
    sell: 40,
    xp: 5
  },
  chip: {
    name: 'Старый чип',
    sell: 90,
    xp: 10
  },
  rare: {
    name: 'Редкий модуль',
    sell: 350,
    xp: 20
  },
  med: {
    name: 'Аптечка',
    buy: 150,
    sell: 75
  },
  drink: {
    name: 'Энергетик',
    buy: 200,
    sell: 100
  }
};
function level(p) {
  return Math.min(50, 1 + Math.floor((p.xp || 0) / 100));
}
function newGame(id) {
  let seed = parseInt(id.slice(0, 8), 16) >>> 0;
  function rand() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  let loot = {};
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    if (!building(x, y) && !(x === 1 && y === 1) && !(x === 21 && y === 22) && !road(x, y) && rand() < .10) {
      let r = rand();
      loot[x + '_' + y] = {
        type: r < .08 ? 'rare' : r < .4 ? 'chip' : 'scrap',
        taken: 0
      };
    }
  }
  let gangs = {};
  for (let y = 3; y < 48; y += 4) for (let x = 3; x < 48; x += 4) if (!(x === 1 && y === 1) && !building(x, y) && !road(x, y) && rand() < .45) gangs[x + "_" + y] = {
    taken: 0
  };
  return {
    gangs,
    owner: uid,
    day: 1,
    turn: 'blue',
    moves: 36,
    blue: {
      x: 1,
      y: 1,
      cash: 2000,
      xp: 0,
      bag: {
        med: 1
      }
    },
    red: {
      x: 45,
      y: 46,
      cash: 2000,
      xp: 0,
      bag: {
        med: 1
      }
    },
    green: {
      x: 45,
      y: 1,
      cash: 2000,
      xp: 0,
      bag: {
        med: 1
      }
    },
    purple: {
      x: 1,
      y: 45,
      cash: 2000,
      xp: 0,
      bag: {
        med: 1
      }
    },
    loot,
    fm: {
      on: true,
      track: Math.floor(Math.random() * fmCC0Playlist.length),
      volume: 35,
      shuffle: true
    }
  };
}
function collect(v, p) {
  let item = v.loot && v.loot[p.x + '_' + p.y];
  if (item && !item.taken) {
    p.bag = p.bag || {};
    p.bag[item.type] = (p.bag[item.type] || 0) + 1;
    p.xp = (p.xp || 0) + goods[item.type].xp * (p.hero === 'merc' ? 1.1 : 1);
    item.taken = v.day;
  }
}
function respawn(v) {
  Object.values(v.loot || {}).forEach(i => {
    if (i.taken && v.day - i.taken >= 2) i.taken = 0;
  });
}
function nearShop(p) {
  return Object.keys(places).some(k => {
    let [x, y] = k.split(',').map(Number);
    return places[k] === 'shop' && Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 2;
  });
}
let lastNotice = "";
let panel = '';
function openPanel(title) {
  $('mt').textContent = title;
  $('mb').replaceChildren();
  if (!$('modal').open) $('modal').showModal();
  return $('mb');
}
function line(root, text, action, fn) {
  let row = document.createElement('div');
  row.className = 'itemrow';
  let span = document.createElement('span');
  span.textContent = text;
  row.append(span);
  if (action) {
    let b = document.createElement('button');
    b.textContent = action;
    b.onclick = fn;
    row.append(b);
  }
  root.append(row);
}
function inventory() {
  if (!g || !mySlot || !g.started) return;
  panel = 'inventory';
  let p = g[mySlot],
    root = openPanel('Инвентарь');
  line(root, 'Опыт: ' + (p.xp || 0) + ' | Уровень: ' + level(p));
  for (let k of Object.keys(goods)) {
    let n = (p.bag || {})[k] || 0;
    if (n) line(root, goods[k].name + ' ×' + n + ' | ' + goods[k].sell + ' ¢', k === 'drink' ? 'Использовать' : null, () => useDrink());
  }
  if (!Object.values(p.bag || {}).some(n => n > 0)) line(root, 'Пусто');
}
function shop() {
  if (g?.cityMap257 === "city56" && window.shops235) return window.shops235.open();
  if (!g || g.turn !== mySlot || !g.started) return;
  let p = g[g.turn];
  if (!nearShop(p)) {
    panel = '';
    $('modal').close();
    return;
  }
  panel = 'shop';
  let root = openPanel((Number.isInteger(p.cityX) && nearPlace(p,'premium') ? 'Магазин «Премиум» — ' : 'Магазин — ') + (p.cash ?? 2000) + ' ¢');
  for (let k of Object.keys(goods)) {
    let i = goods[k],
      n = (p.bag || {})[k] || 0;
    if (i.buy && services234.offers(p,k)) line(root, i.name + ' — ' + Math.floor(i.buy * (p.upgrades?.discount ? .95 : 1) * (p.hero === 'corp' ? .9 : 1) * cityPriceI(g)) + ' ¢', 'Купить', () => trade(k, true));
    if (n) line(root, i.name + ' ×' + n + ' — ' + i.sell + ' ¢', 'Продать', () => trade(k, false));
  }
}
function trade(k, buy) {
  update(v => {
    let p = v[v.turn],
      i = goods[k];
    if (!nearShop(p) || !i || (buy && !services234.offers(p,k))) return;
    p.cash = p.cash ?? 2000;
    p.bag = p.bag || {};
    let cost = Math.floor((i.buy || 0) * (p.upgrades?.discount ? .95 : 1) * (p.hero === 'corp' ? .9 : 1) * cityPriceI(v));
    if (buy && i.buy && p.cash >= cost) {
      p.cash -= cost;
      p.bag[k] = (p.bag[k] || 0) + 1;
    } else if (!buy && p.bag[k] > 0) {
      p.bag[k]--;
      p.cash += i.sell;
    }
    return v;
  });
}
function useDrink() {
  update(v => {
    let p = v[v.turn];
    if (p.bag && p.bag.drink > 0) {
      p.bag.drink--;
      v.moves += 5;
    }
    return v;
  });
}
function interact() {
  if (!g || !g.started || g.turn !== mySlot) return;
  if (nearPlace(g[g.turn], 'casino')) casinoMenu();else if (nearPlace(g[g.turn], 'hideout')) baseMenu60();else if (nearPlace(g[g.turn], 'blackmarket')) marketMenu();else if (nearPlace(g[g.turn], 'hospital')) hospitalMenu();else if (nearBar(g[g.turn])) bar();else if (nearShop(g[g.turn])) shop();else {
    panel = '';
    show('Взаимодействие', 'Подойди к заведению на расстояние до двух клеток и нажми E или кнопку E на пульте. Лут собирается автоматически при перемещении.');
  }
}
$('modal').addEventListener('close', () => panel = '');
function hireUnit(k) {
  hire(k);
}
function mercs() {
  if (!g || !mySlot || !g.started) return;
  panel = 'mercs';
  let p = g[mySlot],
    records = healthRecords(p),
    roster = getRoster(p),
    root = openPanel('Отряд ' + roster.length + '/' + cap60(p));
  line(root, 'Жизни героя: ' + (p.lives ?? 10));
  let list = document.createElement('div');
  list.className = 'recruit-list';
  roster.forEach((k, i) => {
    let rec = records[i] || {
      hp: types[k][2],
      deaths: 0
    };
    let cap = 'АТК ' + types[k][1] + ' · HP ' + rec.hp + '/' + types[k][2] + ' · ⚡' + types[k][3] + (rec.until ? ' · ГОСПИТАЛЬ' : '');
    unitButton(list, k, cap, () => unitDetails(k, rec));
  });
  if (!roster.length) {
    let empty = document.createElement('p');
    empty.textContent = 'Отряд пока пуст.';
    list.append(empty);
  }
  root.append(list);
}
function bar() {
  if (g?.cityMap257 === "city56" && window.bars231) return window.bars231.open();
  if (!g || g.turn !== mySlot || !g.started) return;
  let p = g[g.turn];
  if (!nearBar(p)) {
    if (panel === 'bar') {
      panel = '';
      if ($('modal').open) $('modal').close();
    }
    return;
  }
  panel = 'bar';
  let root = openPanel('Найм · ' + p.cash + ' ¢');
  line(root, 'Отряд ' + getRoster(p).length + '/' + cap60(p));
  let list = document.createElement('div');
  list.className = 'recruit-list';
  Object.keys(prices).forEach(k => {
    let cost = prices[k];
    unitButton(list, k, 'АТК ' + types[k][1] + ' · HP ' + types[k][2] + ' · ⚡' + types[k][3] + ' · ' + cost + ' ¢', () => unitDetails(k, null, cost));
  });
  root.append(list);
}
function hire(k) {
  update(v => {
    let p = v[v.turn],
      r = getRoster(p);
    if (!v.battle && nearBar(p) && prices[k] && p.cash >= prices[k] && r.length < 10) {
      p.cash -= prices[k];
      r.push(k);
      p.roster = r.join(',');
    }
    return v;
  });
}
;
window.modules230.add("economy");
