function battleSandboxMenu() {
  let root = openPanel('Песочница боя — выбери бойцов');
  let note = document.createElement('p');
  note.textContent = 'Бой запускается прямо на компьютере. Клик по полю перемещает или атакует; выбери бойца в резерве, затем кликни по своей стороне, чтобы выставить его.';
  root.append(note);
  let wrap = document.createElement('div');
  wrap.id = 'arenaConfig';
  root.append(wrap);
  let selects = [];
  for (let i = 0; i < 8; i++) {
    let row = document.createElement('label');
    row.textContent = (i < 4 ? 'Стартовый боец ' : 'Резерв ') + (i % 4 + 1) + ' ';
    let sel = document.createElement('select');
    Object.keys(types).filter(k => !['helper', 'half', 'vomit', 'child', 'wolfcopy', 'minitank', 'robotdog', 'scrapdrone', 'gunhalf'].includes(k) && (i >= 4 || types[k][3] <= 3)).forEach(k => {
      let opt = document.createElement('option');
      opt.value = k;
      opt.textContent = types[k][0] + ' ⚡' + types[k][3];
      sel.append(opt);
    });
    sel.value = ['bandit', 'tank', 'sniper', 'rat', 'boss', 'clown', 'scientist', 'brute'][i];
    row.append(sel);
    wrap.append(row);
    selects.push(sel);
  }
  let go = document.createElement('button');
  go.textContent = 'Начать бой на компьютере';
  go.onclick = () => startBattleSandbox(selects.map(x => x.value));
  wrap.append(go);
  let back = document.createElement('button');
  back.textContent = 'Назад к диагностике';
  back.onclick = showGlobalDiagnostics;
  wrap.append(back);
}
function startBattleSandbox(ks) {
  sandboxTeams = ks.slice();
  if (!localBattleSandbox) {
    sandboxReturn = {
      g,
      ref,
      mySlot,
      uid,
      home: $('home').style.display,
      screen: $('screen').style.display,
      pad: $('pad').style.display
    };
    detachRoom230();
  }
  localBattleSandbox = true;
  ref = null;
  uid = 'local-sandbox';
  mySlot = 'blue';
  selectedReserve = -1;
  const records = ks.map(k => ({
    k,
    hp: types[k][2],
    deaths: 0,
    until: 0
  }));
  const blue = {
    cash: 2000,
    xp: 0,
    lives: 10,
    roster: ks.join(','),
    healthRecords: records,
    bag: {}
  };
  const enemyKinds = ['tank', 'bandit', 'sniper', 'clown'];
  const red = {
    cash: 2000,
    xp: 0,
    lives: 10,
    roster: enemyKinds.join(','),
    healthRecords: enemyKinds.map(k => ({
      k,
      hp: types[k][2],
      deaths: 0,
      until: 0
    })),
    bag: {}
  };
  const units = {},
    friendlyCells = [[1, 0], [2, 3], [1, 7], [2, 10]],
    enemyCells = [[13, 0], [12, 3], [13, 7], [12, 10]];
  ks.slice(0, 4).forEach((k, i) => {
    let [x, y] = friendlyCells[i],
      z = unit(k, 'a', x, y, 'a' + i);
    z.rosterIndex = i;
    units[z.id] = z;
  });
  enemyKinds.forEach((k, i) => {
    let [x, y] = enemyCells[i],
      z = unit(k, 'e', x, y, 'e' + i);
    units[z.id] = z;
  });
  g = {
    started: true,
    turn: 'blue',
    day: 1,
    moves: 0,
    members: {
      blue: 'local-sandbox',
      red: 'local-sandbox'
    },
    blue,
    red,
    gangs: {},
    battle: {
      key: 'sandbox-' + Date.now(),
      test: true,
      sandbox: true,
      round: 1,
      energy: 1,
      units,
      reserve: ks.slice(4).join(','),
      reserveIds: ks.slice(4).map((_, i) => i + 4),
      serial: 10,
      log: 'Песочница боя'
    }
  };
  Object.values(units).forEach(u => enter(g.battle, u));
  $('home').style.display = 'none';
  $('screen').style.display = 'block';
  $('pad').style.display = 'flex';
  $('pair').style.display = 'none';
  document.body.classList.add('battle-sandbox');
  if ($('modal').open) $('modal').close();
  let tools = $('sandbox-extra-controls');
  if (!tools) {
    tools = document.createElement('div');
    tools.id = 'sandbox-extra-controls';
    tools.innerHTML = '<button type="button" id="sandbox-again">Новый состав</button> <button type="button" id="sandbox-exit">В диагностику</button>';
    $('battlepad').prepend(tools);
    $('sandbox-again').onclick = battleSandboxMenu;
    $('sandbox-exit').onclick = exitBattleSandbox;
  }
  showBattleLoader('ГОТОВИМ АРЕНУ');
  let token = ++battleLoadingToken;
  waitForBattleStart(g.battle, token);
  advance(g);
  draw();
  battleRender();
}
function showSandboxResult() {
  let root = openPanel('Песочница: ' + (g?.sandboxResult || 'бой завершён'));
  let p = document.createElement('p');
  p.textContent = 'Бой завершён. Результат не влияет на сохранение и не меняет состав армии.';
  root.append(p);
  let again = document.createElement('button');
  again.textContent = 'Повторить этот состав';
  again.onclick = () => startBattleSandbox(sandboxTeams);
  let change = document.createElement('button');
  change.textContent = 'Изменить бойцов';
  change.onclick = battleSandboxMenu;
  let exit = document.createElement('button');
  exit.textContent = 'Выйти в диагностику';
  exit.onclick = exitBattleSandbox;
  root.append(again, change, exit);
}
function citySandboxMenu() {
  let root = openPanel('Песочница города — выбери героя');
  let p = document.createElement('p');
  p.textContent = 'Локальная карта для проверки внешнего вида и перемещения. Комната и интернет не нужны; управление: стрелки или WASD, либо кликай по соседним клеткам.';
  root.append(p);
  let label = document.createElement('label');
  label.textContent = 'Герой ';
  let sel = document.createElement('select');
  Object.entries(heroes).forEach(([k, n]) => {
    let o = document.createElement('option');
    o.value = k;
    o.textContent = n;
    sel.append(o);
  });
  sel.value = 'merc';
  label.append(sel);
  root.append(label);
  let go = document.createElement('button');
  go.textContent = 'Открыть город на компьютере';
  go.onclick = () => startCitySandbox(sel.value);
  root.append(go);
  let back = document.createElement('button');
  back.textContent = 'Назад к диагностике';
  back.onclick = showGlobalDiagnostics;
  root.append(back);
}
function startCitySandbox(heroType) {
  window.openCity233(heroType);
}
function oldSandbox232(heroType) {
  if (!localCitySandbox) {
    citySandboxReturn = {
      g,
      ref,
      mySlot,
      uid,
      home: $('home').style.display,
      screen: $('screen').style.display,
      pad: $('pad').style.display
    };
    detachRoom230();
  }
  localBattleSandbox = false;
  localCitySandbox = true;
  ref = null;
  uid = 'local-city-sandbox';
  mySlot = 'blue';
  let v = newGame('c17c17c17c17c17c17c17c17c17c17c');
  v.started = true;
  v.turn = 'blue';
  v.moves = 999;
  v.mode = 'free';
  v.members = {
    blue: uid
  };
  v.owner = uid;
  v.blue.x = 20;
  v.blue.y = 22;
  v.blue.hero = heroType;
  v.blue.cash = 2000;
  v.blue.roster = 'bandit,tank,sniper,drone';
  slots.forEach(k => {
    if (k !== 'blue') delete v[k].lives;
  });
  explore(v.blue);
  v.notice = 'Песочница города: локальный режим';
  g = v;
  $('home').style.display = 'none';
  $('screen').style.display = 'block';
  $('pad').style.display = 'block';
  $('pair').style.display = 'none';
  document.body.classList.remove('battle-sandbox');
  document.body.classList.add('city-sandbox');
  if ($('modal').open) $('modal').close();
  let controls = $('city-sandbox-controls');
  if (!controls) {
    controls = document.createElement('div');
    controls.id = 'city-sandbox-controls';
    controls.innerHTML = '<h2>Городская песочница</h2><p>Стрелки / WASD или кликни по соседней клетке на карте.</p><div class="city-dpad"><button class="up" type="button">▲</button><button class="left" type="button">◀</button><button class="center" type="button">•</button><button class="right" type="button">▶</button><button class="down" type="button">▼</button></div><div id="city-sandbox-status"></div><p>Лут подбирается автоматически при перемещении. Это тестовая копия города: прогресс не сохраняется.</p><button type="button" id="city-sandbox-exit">В диагностику</button>';
    $('pad').append(controls);
    controls.querySelector('.up').onclick = () => move(0, -1);
    controls.querySelector('.left').onclick = () => move(-1, 0);
    controls.querySelector('.right').onclick = () => move(1, 0);
    controls.querySelector('.down').onclick = () => move(0, 1);
    controls.querySelector('.center').onclick = () => draw();
    $('city-sandbox-exit').onclick = exitCitySandbox;
  }
  citySandboxRefresh();
  draw();
}
function citySandboxRefresh() {
  if (!localCitySandbox || !g) return;
  let p = g.blue;
  let box = $('city-sandbox-status');
  if (box) box.textContent = 'Герой: ' + (heroes[p.hero] || 'Наёмник') + '\nКоординаты: ' + p.x + ', ' + p.y + '\nДень: ' + g.day + ' | Кредиты: ' + p.cash + ' ¢\nШаги: без ограничений';
  $('info').textContent = 'ГОРОДСКАЯ ПЕСОЧНИЦА • ' + (heroes[p.hero] || 'Наёмник') + ' • ' + p.x + ',' + p.y;
}
function exitCitySandbox() {
  if (!localCitySandbox) return;
  localCitySandbox = false;
  document.body.classList.remove('city-sandbox');
  if ($('modal').open) $('modal').close();
  if (citySandboxReturn) {
    g = citySandboxReturn.g;
    ref = citySandboxReturn.ref;
    mySlot = citySandboxReturn.mySlot;
    uid = citySandboxReturn.uid;
    $('home').style.display = citySandboxReturn.home;
    $('screen').style.display = citySandboxReturn.screen;
    $('pad').style.display = citySandboxReturn.pad;
    if (ref) listen();
  } else {
    $('home').style.display = '';
    $('screen').style.display = 'none';
    $('pad').style.display = 'none';
    g = null;
    ref = null;
    mySlot = null;
    uid = null;
  }
  citySandboxReturn = null;
  showGlobalDiagnostics();
}
$('map').addEventListener('click', e => {
  if (!localCitySandbox || !g || g.battle) return;
  if (canal231.zone(g.blue)) {
    canal231.click(e, g.blue);
    return;
  }
  let cv = $('map'),
    r = cv.getBoundingClientRect(),
    px = (e.clientX - r.left) * cv.width / r.width,
    py = (e.clientY - r.top) * cv.height / r.height,
    w = 960,
    h = Math.round(w * cv.clientHeight / cv.clientWidth),
    p = g.blue,
    sz = 64,
    ox = Math.max(w - 48 * sz, Math.min(0, w / 2 - p.x * sz - 32)),
    oy = Math.max(h - 48 * sz, Math.min(0, h / 2 - p.y * sz - 32)),
    x = Math.floor((px - ox) / sz),
    y = Math.floor((py - oy) / sz),
    dx = x - p.x,
    dy = y - p.y;
  if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && (dx || dy)) move(dx, dy);
});
window.addEventListener('keydown', e => {
  if (!localCitySandbox) return;
  let k = e.key.toLowerCase(),
    d = {
      arrowup: [0, -1],
      w: [0, -1],
      arrowdown: [0, 1],
      s: [0, 1],
      arrowleft: [-1, 0],
      a: [-1, 0],
      arrowright: [1, 0],
      d: [1, 0]
    }[k];
  if (d) {
    e.preventDefault();
    move(d[0], d[1]);
  }
});
function exitBattleSandbox() {
  if (!localBattleSandbox) return;
  localBattleSandbox = false;
  document.body.classList.remove('battle-sandbox');
  if ($('modal').open) $('modal').close();
  if (sandboxReturn) {
    g = sandboxReturn.g;
    ref = sandboxReturn.ref;
    mySlot = sandboxReturn.mySlot;
    uid = sandboxReturn.uid;
    $('home').style.display = sandboxReturn.home;
    $('screen').style.display = sandboxReturn.screen;
    $('pad').style.display = sandboxReturn.pad;
    if (ref) listen();
  } else {
    $('home').style.display = '';
    $('screen').style.display = 'none';
    $('pad').style.display = 'none';
    g = null;
    ref = null;
    mySlot = null;
    uid = null;
  }
  sandboxReturn = null;
  showGlobalDiagnostics();
}
function arenaMenu() {
  if (!g || g.battle) return;
  panel = '';
  let root = openPanel('Тестовая арена — бесплатно');
  let wrap = document.createElement('div');
  wrap.id = 'arenaConfig';
  root.append(wrap);
  let selects = [];
  for (let i = 0; i < 8; i++) {
    let row = document.createElement('label');
    row.textContent = (i < 4 ? 'Стартовый боец ' : 'Резерв ') + (i % 4 + 1) + ' ';
    let sel = document.createElement('select');
    Object.keys(types).filter(k => !['helper', 'half', 'vomit', 'child', 'wolfcopy', 'minitank', 'robotdog', 'scrapdrone', 'gunhalf'].includes(k) && (i >= 4 || types[k][3] <= 3)).forEach(k => {
      let opt = document.createElement('option');
      opt.value = k;
      opt.textContent = types[k][0] + ' ⚡' + types[k][3];
      sel.append(opt);
    });
    sel.value = ['bandit', 'tank', 'sniper', 'rat', 'boss', 'clown', 'scientist', 'brute'][i];
    row.append(sel);
    wrap.append(row);
    selects.push(sel);
  }
  let btn = document.createElement('button');
  btn.textContent = 'Начать тест';
  btn.onclick = () => {
    let ks = selects.map(s => s.value);
    $('modal').close();
    update(v => {
      if (v.battle) return v;
      delete v.notice;
      let units = {};
      ks.slice(0, 4).forEach((k, i) => units['a' + i] = unit(k, 'a', 1, 2 + i * 2, 'a' + i));
      ['tank', 'bandit', 'sniper', 'clown'].forEach((k, i) => units['e' + i] = unit(k, 'e', 8, 2 + i * 2, 'e' + i));
      v.battle = {
        test: true,
        instance230: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
        round: 1,
        energy: 1,
        units,
        reserve: ks.slice(4).join(','),
        serial: 10,
        log: 'Тестовая арена'
      };
      Object.values(units).forEach(u => enter(v.battle, u));
      advance(v);
      return v;
    });
  };
  wrap.append(btn);
  let diag = document.createElement("button");
  diag.textContent = "Проверить все способности";
  diag.onclick = showDiagnostics;
  wrap.prepend(diag);
}
;
window.modules230.add("sandboxes");
