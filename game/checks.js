// Offline regression suite: no Firebase writes, no current room mutation.
function globalDiagnostics() {
  let r = diagnostics().map(t => ({
    ...t,
    group: 'Арена'
  }));
  let group = '';
  function test(name, expected, fn) {
    try {
      let actual = fn();
      r.push({
        group,
        name,
        expected,
        actual,
        ok: JSON.stringify(actual) === JSON.stringify(expected)
      });
    } catch (e) {
      r.push({
        group,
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
    v.started = true;
    v.controllerMode = 'single';
    v.blue.roster = 'bandit,tank';
    v.red.roster = 'rat,drone';
    return v;
  }
  function pair() {
    let v = fresh();
    v.blue.x = 1;
    v.blue.y = 1;
    v.red.x = 2;
    v.red.y = 1;
    return v;
  }
  function offer() {
    return {
      from: 'blue',
      to: 'red',
      pay: 100,
      ask: 20,
      give: '',
      take: ''
    };
  }
  group = 'Карта и развитие';
  test('40 основных типов бойцов', 40, () => new Set([humanNotes, mutantNotes, robotNotes, cyberNotes, beastNotes].flatMap(o => Object.keys(o)).filter(k => k !== 'wolfguard' && k !== 'policeofficer' && types[k])).size);
  test('Вспомогательные формы и призывы', 10, () => Object.keys(types).filter(k=>k!=='policeofficer').length - 40);
  test('Четыре героя на карте', true, () => slots.every(k => !!fresh()[k]));
  test('Начальные деньги и шаги', [2000, 36, 1], () => {
    let v = fresh();
    return [v.blue.cash, v.moves, v.day];
  });
  test('Карта воспроизводится по seed', true, () => JSON.stringify(fresh().loot) === JSON.stringify(fresh().loot));
  test('Туман: старт виден', true, () => !!fresh().blue.seen[fresh().blue.x + '_' + fresh().blue.y]);
  test('Туман: дальняя клетка скрыта', false, () => !!fresh().blue.seen['23_23']);
  test('Уровень 5 за 400 XP', 5, () => level({
    xp: 400
  }));
  test('Предел уровня 50', 50, () => level({
    xp: 99999
  }));
  test('Такси: 4 клетки = 100', 100, () => taxiCost({
    x: 7,
    y: 12
  }, 11, 12));
  test('Лут нельзя собрать дважды', 1, () => {
    let v = fresh(),
      p = v.blue;
    v.loot[p.x + '_' + p.y] = {
      type: 'scrap',
      taken: 0
    };
    collect(v, p);
    collect(v, p);
    return p.bag.scrap;
  });
  test('Лут возвращается через два дня', [1, 0], () => {
    let v = fresh();
    v.loot = {
      a: {
        taken: 1
      }
    };
    v.day = 2;
    respawn(v);
    let a = v.loot.a.taken;
    v.day = 3;
    respawn(v);
    return [a, v.loot.a.taken];
  });
  group = 'Экономика и убежища';
  test('Начальная вместимость 10', 10, () => cap60(fresh().blue));
  test('Штаб 5: вместимость 30', 30, () => {
    let p = fresh().blue;
    base60(p).hq = 5;
    return cap60(p);
  });
  test('Начальный доход 100', 100, () => income60(fresh().blue));
  test('Строительство списывает деньги', [true, 0, 2], () => {
    let v = fresh(),
      p = v.blue;
    return [build60(v, p, 'hq'), p.cash, base60(p).hq];
  });
  test('Два строительства в день запрещены', [true, false], () => {
    let v = fresh(),
      p = v.blue;
    p.cash = 100000;
    return [build60(v, p, 'hq'), build60(v, p, 'treasury')];
  });
  test('Штаб: все четыре улучшения', [true, true, true, true, 5, 0, false], () => {
    let v = fresh(),
      p = v.blue;
    p.cash = 37000;
    let r = [];
    for (let i = 0; i < 4; i++) {
      v.day = i + 1;
      r.push(build60(v, p, 'hq'));
    }
    v.day++;
    return [...r, base60(p).hq, p.cash, build60(v, p, 'hq')];
  });
  test('Недостаток денег блокирует стройку', false, () => {
    let v = fresh();
    v.blue.cash = 0;
    return build60(v, v.blue, 'hq');
  });
  test('Полиция: срабатывание и отсутствие', [true, false], () => {
    let v = fresh();
    police60(v, v.blue, 0);
    police60(v, v.red, .99);
    return [!!v.blue.police, !!v.red.police];
  });
  test('Захват: 20% денег и смена владельца', [2400, 1600, 'blue'], () => {
    let v = fresh();
    captureC(v, 'red', 'blue');
    return [v.blue.cash, v.red.cash, ownerC(v, 'red')];
  });
  test('Освобождение возвращает владельца', 'red', () => {
    let v = fresh();
    captureC(v, 'red', 'blue');
    captureC(v, 'red', 'red');
    return ownerC(v, 'red');
  });
  test('Гарнизон входит в лимит армии', 3, () => {
    let v = fresh();
    captureC(v, 'red', 'blue');
    v.occupationC.red.guard = [{
      k: 'rat',
      hp: 1
    }];
    return countC(v, 'blue');
  });
  test('Захваченное логово нельзя улучшать', false, () => {
    let v = fresh();
    captureC(v, 'blue', 'red');
    return build60(v, v.blue, 'hq');
  });
  group = 'Торговля и мультиплеер';
  test('Соседний игрок доступен для встречи', ['red'], () => nearby80A(pair(), 'blue'));
  test('Далёкий игрок недоступен', [], () => nearby80A(fresh(), 'blue'));
  test('Обмен сохраняет общую сумму', [1920, 2080], () => {
    let v = pair();
    executeTradeC(v, offer());
    return [v.blue.cash, v.red.cash];
  });
  test('Обмен при нехватке денег запрещён', false, () => {
    let v = pair();
    v.blue.cash = 0;
    return executeTradeC(v, offer());
  });
  test('Отрицательная сумма запрещена', false, () => executeTradeC(pair(), {
    ...offer(),
    pay: -1
  }));
  test('Обмен предметами', [0, 2], () => {
    let v = pair();
    executeTradeC(v, {
      ...offer(),
      give: 'i:med'
    });
    return [v.blue.bag.med, v.red.bag.med];
  });
  test('Обмен бойцом сохраняет историю гибели', [1, 3, 2], () => {
    let v = pair();
    v.blue.healthRecords = [{
      k: 'bandit',
      hp: 1,
      deaths: 2,
      until: 0
    }];
    executeTradeC(v, {
      ...offer(),
      give: 'f:0'
    });
    return [getRoster(v.blue).length, getRoster(v.red).length, healthRecords(v.red)[2].deaths];
  });
  test('Один телефон: переключение в PvP', ['blue', 'red'], () => {
    let v = pair();
    v.battle = {
      pvp: 'red',
      active: 'a',
      units: {
        a: {
          side: 'a'
        },
        e: {
          side: 'e'
        }
      }
    };
    let a = sharedSlot(v);
    v.battle.active = 'e';
    return [a, sharedSlot(v)];
  });
  test('PvP создаёт обе армии', true, () => {
    let v = pair();
    return duel80(v, 'red') && alive(v.battle, 'a').length > 0 && alive(v.battle, 'e').length > 0;
  });
  test('PvP: проигравший теряет жизнь', [9, false], () => {
    let v = pair();
    duel80(v, 'red');
    finish(v, true);
    return [v.red.lives, !!v.battle];
  });
  return r;
}
function showGlobalDiagnostics() {
  let root = openPanel('Диагностика всей игры ' + VERSION),
    r = globalDiagnostics();
  let h = document.createElement('h3');
  h.textContent = 'Пройдено ' + r.filter(t => t.ok).length + ' / ' + r.length;
  root.append(h);
  let note = document.createElement('p');
  note.textContent = 'Локальные проверки логики. Firebase, интерфейс устройств, казино и сетевые транзакции требуют отдельной ручной проверки. Текущая партия не изменяется.';
  root.append(note);
  let sandboxBtn = document.createElement('button');
  sandboxBtn.textContent = 'Песочница боя — без комнаты';
  sandboxBtn.onclick = battleSandboxMenu;
  let cityBtn = document.createElement('button');
  cityBtn.textContent = 'Песочница города — без комнаты';
  cityBtn.style.marginLeft = '8px';
  cityBtn.onclick = citySandboxMenu;
  root.append(sandboxBtn, cityBtn);
  let report = 'ELIZARIS ' + VERSION + ' | ' + h.textContent + '\n' + r.map(t => (t.ok ? 'OK' : 'ОШИБКА') + ' | ' + t.group + ' | ' + t.name + (t.ok ? '' : ' | ожидалось ' + JSON.stringify(t.expected) + ' | получено ' + JSON.stringify(t.actual))).join('\n');
  let box = document.createElement('textarea');
  box.value = report;
  box.readOnly = true;
  box.style.cssText = 'width:100%;height:110px';
  let btn = document.createElement('button');
  btn.textContent = 'Скопировать отчёт';
  btn.onclick = async () => {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(box.value);else {
        box.select();
        if (!document.execCommand('copy')) throw Error();
      }
      btn.textContent = 'Отчёт скопирован';
    } catch (error) {
      box.select();
      btn.textContent = 'Выделено — скопируйте вручную';
    }
  };
  root.append(btn, box);
  let group = '';
  r.forEach(t => {
    if (group !== t.group) {
      group = t.group;
      let h = document.createElement('h3');
      h.textContent = group;
      root.append(h);
    }
    let d = document.createElement('div');
    d.style.cssText = 'padding:6px;border-bottom:1px solid #663052;color:' + (t.ok ? '#78dfa1' : '#ff7795');
    d.textContent = (t.ok ? 'OK — ' : 'ОШИБКА — ') + t.name + (t.ok ? '' : ' | ожидалось: ' + JSON.stringify(t.expected) + ' | получено: ' + JSON.stringify(t.actual));
    root.append(d);
  });
}
;
window.modules230.add("checks");
