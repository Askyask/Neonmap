function healthRecords(p) {
  let old = p.healthRecords || [];
  return getRoster(p).map((k, i) => {
    let z = old[i] && old[i].k === k ? old[i] : {};
    return {
      k,
      hp: Math.max(1, Math.min(types[k][2], Number.isFinite(z.hp) ? z.hp : types[k][2])),
      deaths: z.deaths || 0,
      until: z.until || 0
    };
  });
}
function deathChance(n) {
  return Math.min(1, n * .05);
}
function saveHealth(p, b, day, roll = Math.random) {
  let r = healthRecords(p),
    removed = new Set();
  Object.values(b.units).forEach(u => {
    if (u.side !== 'a' || u.temp || !Number.isInteger(u.rosterIndex) || !r[u.rosterIndex]) return;
    let z = r[u.rosterIndex];
    if(u.hp<=0||u.adrenaline2334){
      z.deaths++;
      const lost=roll()<Math.max(0,deathChance(z.deaths)-(hasImplant2335(p,'stabilizer') ? .05 : 0));
      if(lost&&!(p.bag?.joker>0))removed.add(u.rosterIndex);else{
        if(lost)p.bag.joker--;
        z.hp = 1;
        z.until = day + 1;
      }
    } else z.hp = Math.max(1, Math.min(types[z.k][2], u.hp-(u.helmet2334?1:0)+(u.cocktail2334?1:0)));
  });
  r = r.filter((z, i) => !removed.has(i));
  p.roster = r.map(z => z.k).join(',');
  p.healthRecords = r;
}
function recoverHospital(p, day) {
  let r = healthRecords(p);
  r.forEach(z => {
    if (z.until && z.until <= day) {
      z.until = 0;
      z.hp = types[z.k][2];
    }
  });
  p.healthRecords = r;
}
Object.assign(places, {
  '20,0': 'hideout',
  '0,20': 'hideout',
  '18,0': 'shop',
  '0,18': 'shop',
  '18,2': 'bar',
  '2,18': 'bar',
  '10,10': 'blackmarket',
  '14,14': 'blackmarket',
  '18,18': 'hospital',
  '6,20': 'casino'
});
function nearPlace(p, k) {
  return Object.keys(places).some(a => {
    let [x, y] = a.split(',').map(Number);
    return places[a] === k && Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 2;
  });
}
function explore(p) {
  p.seen = p.seen || {};
  for (let y = Math.max(0, p.y - sight2335(p)); y <= Math.min(47, p.y + sight2335(p)); y++) for (let x = Math.max(0, p.x - sight2335(p)); x <= Math.min(47, p.x + sight2335(p)); x++) p.seen[x + '_' + y] = true;
}
const cityNew = newGame;
newGame = function (id) {
  let v = cityNew(id);
  slots.forEach(k => {
    let p = v[k];
    explore(p);
    delete v.gangs[p.x + '_' + p.y];
    delete v.loot[p.x + '_' + p.y];
  });
  return v;
};
function cityAction(fn) {
  update(v => {
    if (v.battle) return v;
    delete v.notice;
    fn(v, v[v.turn]);
    releaseJ(v);
    return v;
  });
}
function casinoMenu() {
  if (g?.cityMap257 === "city56" && window.club232) return window.club232.open();
  if (!g || g.turn !== mySlot) return;
  panel = '';
  let root = openPanel('Казино — игровые кредиты');
  let stake = document.createElement('input');
  stake.type = 'number';
  stake.min = 100;
  stake.value = 100;
  root.append(stake);
  const chip=document.createElement('input');chip.type='checkbox';chip.disabled=!bagCount2333(g[mySlot],'casinochip');
  const label=document.createElement('label');label.append(chip,document.createTextNode(' Чип ×'+bagCount2333(g[mySlot],'casinochip')+' (+5 п.п. на красное/чёрное до 2000 ¢; зеро без чипа)'));root.append(label);
  ['Красное','Чёрное','Зеро'].forEach((name,i)=>line(root,name,'Ставка',()=>{
    const n=Number(stake.value),boosted=chip.checked&&i!==2&&n<=CASINO_CHIP_CAP2337;
    const spin=makeCasinoSpin2337(i,n,boosted,'legacy');
    $('modal').close();
    cityAction((v,p)=>{
      if(!nearPlace(p,'casino')||!applyCasinoSpin2337(p,spin))return;
      v.notice='Рулетка: '+spin.n+' | '+(spin.delta>0?'Выигрыш':'Проигрыш')+(spin.boosted?' · Чип использован':'');
    });
  }));
  Object.keys(goods).forEach(k => {
    let n = g[mySlot].bag?.[k] || 0;
    if (n) line(root, goods[k].name + ' ×' + n, 'Продать', () => {
      $('modal').close();
      cityAction((v, p) => {
        if (nearPlace(p, 'casino') && p.bag?.[k] > 0) {
          p.bag[k]--;
          p.cash += goods[k].sell;
        }
      });
    });
  });
}
function marketMenu() {
  if (g?.cityMap257 === "city56" && window.shops235) return window.shops235.open();
  if (!g || g.turn !== mySlot) return;
  panel = '';
  let root = openPanel('Чёрный рынок');
  line(root, 'Восстановление жизни героя — 15000 ¢', 'Купить', () => {
    $('modal').close();
    cityAction((v, p) => {
      if (nearPlace(p, 'blackmarket') && p.cash >= 15000 && buyLife2335(p)) {
        p.cash -= 15000;
      }
    });
  });
  line(root, 'Энергетик — 200 ¢', 'Купить', () => {
    $('modal').close();
    cityAction((v, p) => {
      if (nearPlace(p, 'blackmarket') && p.cash >= 200) {
        if(!addBag2333(p,"drink")){v.notice=BAG_FULL2333;return;}
        p.cash -= 200;
      }
    });
  });
}
function hospitalMenu() {
  if (g?.cityMap257 === "city56" && window.clinic233) return window.clinic233.open();
  if (!g || g.turn !== mySlot) return;
  panel = '';
  let root = openPanel('Госпиталь');
  healthRecords(g[mySlot]).forEach(z => line(root, types[z.k][0] + ': ' + (z.until ? 'до дня ' + z.until : z.hp + ' HP')));
  line(root, 'Погибшие бойцы восстанавливаются на следующий день.');
}
function taxiMenu() {
  if (!g || g.turn !== mySlot || g.battle) return;
  panel = '';
  let p = g[mySlot],
    root = openPanel('NEON TAXI');
  if (!p.taxi) {
    line(root, 'Уровень 5 · лицензия 1500 ¢', 'Открыть', () => {
      $('modal').close();
      cityAction((v, p) => {
        if (level(p) >= 5 && p.cash >= 1500 && !p.taxi) {
          p.cash -= 1500;
          p.taxi = true;
        }
      });
    });
    return;
  }
  if (!road(p.x, p.y)) {
    line(root, 'Выйдите на дорогу');
    return;
  }
  let dest = document.createElement('select');
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (road(x, y) && p.seen?.[x + '_' + y] && (x !== p.x || y !== p.y)) {
    let o = document.createElement('option');
    o.value = x + ',' + y;
    o.textContent = x + ',' + y + ' — ' + taxiCost(p, x, y) + ' ¢';
    dest.append(o);
  }
  root.append(dest);
  line(root, 'Поездка без расхода шагов', 'Поехать', () => {
    if (!dest.value) return;
    let [x, y] = dest.value.split(',').map(Number);
    $('modal').close();
    cityAction((v, p) => {
      let cost = taxiCost(p, x, y);
      if (!p.taxi || !road(p.x, p.y) || !road(x, y) || !p.seen?.[x + '_' + y] || p.cash < cost || slots.some(k => k !== v.turn && v.members[k] && v[k].x === x && v[k].y === y)) return;
      p.cash -= cost;
      p.x = x;
      p.y = y;
      explore(p);
    });
  });
}
function taxiCost(p, x, y) {
  let queue = [[p.x, p.y, 0]],
    seen = new Set();
  while (queue.length) {
    let [a, b, d] = queue.shift(),
      k = a + ',' + b;
    if (seen.has(k)) continue;
    seen.add(k);
    if (a === x && b === y) return d * 25;
    for (let [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (a + i >= 0 && a + i < 48 && b + j >= 0 && b + j < 48 && road(a + i, b + j)) queue.push([a + i, b + j, d + 1]);
  }
  return Infinity;
}
const buildings60 = {
  hq: ['Штаб', [0, 0, 2000, 5000, 10000, 20000]],
  treasury: ['Казна', [0, 1000, 2500, 5000, 9000]],
  humans: ['Казарма', [0, 600, 1200, 2400]],
  mutants: ['Лаборатория', [0, 600, 1200, 2400]],
  robots: ['Мастерская роботов', [0, 600, 1200, 2400]],
  cyborgs: ['Киберцех', [0, 600, 1200, 2400]],
  beasts: ['Питомник', [0, 600, 1200, 2400]],
  clinic: ['Медпункт', [0, 1000]],
  store: ['Магазин', [0, 500, 1000, 2000]]
};
const upgrades60 = {
  nav: ['Навигатор: +1 шаг в день', 1000, 3],
  discount: ['Дисконт: −5% в магазине', 1500, 8],
  diplomat: ['Дипломат: −5% найм', 1500, 10],
  detector: ['Металлодетектор: шанс редкого лута +2%', 1000, 3]
};
function base60(p) {
  return p.base || (p.base = {
    hq: 1,
    treasury: 1,
    humans: 1,
    mutants: 1,
    robots: 1,
    cyborgs: 1,
    beasts: 1,
    clinic: 0,
    store: 0
  });
}
function cap60(p) {
  return 5 + 5 * base60(p).hq + (p.hero === 'octopus' ? 2 : 0);
}
function home60(v, p) {
  let a = {
    blue: [0, 0],
    red: [46, 47],
    green: [44, 0],
    purple: [0, 44]
  }[v.turn];
  return Math.abs(p.x - a[0]) + Math.abs(p.y - a[1]) <= 2;
}
function species60(k) {
  return humanNotes[k] ? 'humans' : mutantNotes[k] ? 'mutants' : robotNotes[k] ? 'robots' : cyberNotes[k] ? 'cyborgs' : 'beasts';
}
function construction2317(p,cost) {
  return p.hero==='industrial' ? Math.round(cost*0.8) : cost;
}
function build60(v, p, k) {
  let b = base60(p),
    n = b[k] || 0,
    def = buildings60[k];
  if (!def || n >= def[1].length - 1 || p.builtDay === v.day) return false;
  let cost = construction2317(p,def[1][n + 1]);
  if (p.cash < cost) return false;
  p.cash -= cost;
  b[k] = n + 1;
  p.builtDay = v.day;
  return true;
}
function hire60(v, p, k, base) {
  let r = getRoster(p),
    cost = Math.floor((prices[k] || 0) * (p.upgrades?.diplomat ? .95 : 1));
  if (!cost || r.length >= cap60(p) || p.cash < cost) return false;
  if (base ? !home60(v, p) || types[k][3] > (base60(p)[species60(k)] || 0) : !nearBar(p)) return false;
  p.cash -= cost;
  r.push(k);
  p.roster = r.join(',');
  return true;
}
function act60(fn) {
  $('modal').close();
  cityAction(fn);
}
function baseMenu60() {
  if (!g || !mySlot || g.turn !== mySlot || g.battle) return;
  panel = '';
  let p = g[mySlot],
    b = base60(p),
    root = openPanel('Убежище · ' + (p.hero === 'corp' ? 'Корпоративный' : '') + ' уровень ' + (b.hq || 1));
  let stages = ['Уличный тайник', 'Защищённое убежище', 'Подпольная база', 'Штаб района', 'Крепость фракции'];
  let stage = Math.min(stages.length - 1, Math.max(0, (b.hq || 1) - 1));
  line(root, '◆ ' + stages[stage] + ' · штаб ' + (b.hq || 1) + ' / 5');
  line(root, 'Кредиты ' + p.cash + ' | Вместимость ' + cap60(p) + ' | Доход ' + income60(p) + ' / день');
  line(root, 'До следующего уровня штаба: ' + ((b.hq || 1) < 5 ? construction2317(p,buildings60.hq[1][(b.hq || 1) + 1]) + ' ¢' : 'максимальный уровень'));
  line(root, p.builtDay === g.day ? 'Строительство сегодня завершено' : 'Одно улучшение в день');
  Object.keys(buildings60).forEach(k => {
    let [name, costs] = buildings60[k],
      n = b[k] || 0;
    line(root, name + ' · ' + n, n < costs.length - 1 ? 'Улучшить ' + construction2317(p,costs[n + 1]) + ' ¢' : null, () => act60((v, p) => build60(v, p, k)));
  });
  if (home60(g, p)) {
    line(root, 'Лечение отряда', 'Бесплатно', () => act60((v, p) => {
      if (home60(v, p)) healRoster60(p);
    }));
    Object.keys(prices).filter(k => types[k][3] <= (b[species60(k)] || 0)).forEach(k => line(root, types[k][0] + ' · ' + prices[k] + ' ¢', 'Нанять', () => act60((v, p) => hire60(v, p, k, true))));
  } else line(root, 'Для найма и лечения вернитесь к своему убежищу');
}
function income60(p) {
  return [0, 100, 200, 350, 600, 1000][base60(p).treasury] || 0;
}
function healRoster60(p) {
  p.healthRecords = healthRecords(p).map(z => ({
    ...z,
    hp: z.until ? z.hp : types[z.k][2]
  }));
}
function upgradeMenu60() {
  if (!g || g.turn !== mySlot || g.battle) return;
  panel = '';
  let p = g[mySlot],
    root = openPanel('Улучшения героя');
  line(root, 'Уровень ' + level(p) + ' / 50 · XP ' + p.xp);
  Object.keys(upgrades60).forEach(k => {
    let [name, cost, l] = upgrades60[k];
    line(root, name + ' · ур. ' + l, p.upgrades?.[k] ? 'Куплено' : 'Купить ' + cost + ' ¢', () => act60((v, p) => {
      if (!(nearShop(p) || nearPlace(p, 'blackmarket')) || level(p) < l || p.cash < cost || p.upgrades?.[k]) return;
      p.cash -= cost;
      (p.upgrades || (p.upgrades = {}))[k] = true;
    }));
  });
  line(root, 'Покупка рядом с магазином или чёрным рынком');
}
function dev60() {
  if (!g || g.turn !== mySlot || g.battle) return;
  panel = '';
  let root = openPanel('ТЕСТОВОЕ МЕНЮ');
  line(root, 'Кредиты', '+100 000', () => act60((v, p) => p.cash += 100000));
  let n = document.createElement('input');
  n.type = 'number';
  n.min = 1;
  n.max = 50;
  n.value = 5;
  root.append(n);
  line(root, 'Уровень', 'Установить', () => {
    let l = Math.max(1, Math.min(50, Math.floor(Number(n.value) || 1)));
    act60((v, p) => p.xp = (l - 1) * 100);
  });
  line(root, 'Жизни', 'Восстановить', () => act60((v, p) => p.lives = 10));
  line(root, 'Шаги', '+20', () => act60(v => v.moves += 20));
  line(root, 'Полиция', 'Вызвать', () => act60((v, p) => p.police = true));
  let sel = document.createElement('select');
  Object.keys({
    ...humanNotes,
    ...mutantNotes,
    ...robotNotes,
    ...cyberNotes,
    ...beastNotes
  }).forEach(k => {
    let o = document.createElement('option');
    o.value = k;
    o.textContent = types[k][0];
    sel.append(o);
  });
  root.append(sel);
  line(root, 'Боец (до лимита)', 'Выдать', () => act60((v, p) => {
    let r = getRoster(p);
    if (r.length < cap60(p)) {
      r.push(sel.value);
      p.roster = r.join(',');
    }
  }));
}
;
window.modules230.add("heroes");
