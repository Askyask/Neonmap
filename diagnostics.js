function diagnostics() {
  let results = [];
  function test(name, expected, fn) {
    try {
      let actual = fn();
      results.push({
        name,
        expected,
        actual,
        ok: JSON.stringify(actual) === JSON.stringify(expected)
      });
    } catch (e) {
      results.push({
        name,
        expected,
        actual: String(e),
        ok: false
      });
    }
  }
  function scene() {
    return {
      units: {},
      serial: 100,
      round: 1,
      energy: 1,
      events: []
    };
  }
  function add(b, k, s, x, y) {
    let id = s + b.serial++;
    return b.units[id] = unit(k, s, x, y, id);
  }
  test('Бандит: призыв без рекурсии', 2, () => {
    let b = scene(),
      u = add(b, 'bandit', 'a', 2, 2);
    enter(b, u);
    return alive(b, 'a').length;
  });
  test('Малыш: ровно 4 защищённые клетки', 4, () => {
    let b = scene();
    add(b, 'tank', 'a', 3, 4);
    let n = 0;
    for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) if (guardCell(b, x, y)) n++;
    return n;
  });
  test('Малыш: защита союзника', [false, true], () => {
    let b = scene();
    let u = add(b, 'tank', 'a', 3, 4),
      t = add(b, 'bandit', 'a', 2, 4),
      e = add(b, 'sniper', 'e', 6, 4);
    return [canHit(b, e, t), canHit(b, e, u)];
  });
  test('Снайпер: дальность 10, не 11', [true, false], () => {
    let b = scene(),
      u = add(b, 'sniper', 'a', 1, 0),
      t = add(b, 'tank', 'e', 11, 0);
    let a = canHit(b, u, t);
    t.x = 12;
    return [a, canHit(b, u, t)];
  });
  test('Снайпер: препятствие блокирует выстрел', false, () => {
    let b = scene(),
      u = add(b, 'sniper', 'a', 3, 3),
      t = add(b, 'tank', 'e', 10, 3);
    return canHit(b, u, t);
  });
  test('Босс: усиление старого и 3 новых', [3, 4, 2], () => {
    let b = scene(),
      u = add(b, 'boss', 'a', 3, 2),
      t = add(b, 'bandit', 'a', 1, 2);
    enter(b, u);
    return [atk(t), alive(b, 'a').filter(z => z.k === 'bandit').length, atk(alive(b, 'a').find(z => z.temp))];
  });
  test('Маньяк: +1 атака за урон', 9, () => {
    let b = scene(),
      u = add(b, 'clown', 'a', 3, 2);
    damage(b, u, 1);
    return atk(u);
  });
  test('Маньяк: полный и половинный урон', [2, 6], () => {
    let b = scene(),
      u = add(b, 'clown', 'a', 3, 2),
      t = add(b, 'clown', 'e', 4, 2),
      a = add(b, 'clown', 'a', 2, 2);
    t.ret = true;
    hit(b, u, t);
    return [t.hp, a.hp];
  });
  test('Учёный: лечение при выходе', 8, () => {
    let b = scene(),
      u = add(b, 'scientist', 'a', 3, 2),
      t = add(b, 'clown', 'a', 2, 2);
    t.hp = 5;
    enter(b, u);
    return t.hp;
  });
  test('Учёный: лечение и помощник при смерти', [8, 1], () => {
    let b = scene(),
      u = add(b, 'scientist', 'a', 3, 2),
      t = add(b, 'clown', 'a', 2, 2);
    t.hp = 5;
    damage(b, u, 5);
    return [t.hp, alive(b, 'a').filter(z => z.k === 'helper').length];
  });
  test('Громила: усиление ранее усиленного', [4, 4], () => {
    let b = scene(),
      u = add(b, 'brute', 'a', 3, 2),
      t = add(b, 'bandit', 'a', 2, 2);
    buff(t, 1, 0);
    enter(b, u);
    return [atk(t), t.hp];
  });
  test('Мститель: скрытность и урон при выходе', [true, 7], () => {
    let b = scene(),
      u = add(b, 'avenger', 'a', 3, 2),
      t = add(b, 'clown', 'e', 9, 2);
    enter(b, u);
    return [u.hidden, t.hp];
  });
  test('Мститель: уничтожение врага при смерти', 0, () => {
    let b = scene(),
      u = add(b, 'avenger', 'a', 3, 2),
      t = add(b, 'clown', 'e', 9, 2);
    damage(b, u, 5);
    return t.hp;
  });
  test('Лимит призыва: 10 бойцов', 10, () => {
    let b = scene(),
      u = add(b, 'boss', 'a', 0, 0);
    for (let i = 1; i < 9; i++) add(b, 'bandit', 'a', i, 0);
    enter(b, u);
    return alive(b, 'a').length;
  });
  test('Провокация: обе стороны и оба ряда', [4, 4, 4, 4], () => {
    return ['a', 'e'].flatMap(side => [4, 5].map(y => {
      let b = scene();
      add(b, 'tank', side, 3, y);
      let n = 0;
      for (let yy = 0; yy < 11; yy++) for (let x = 0; x < 15; x++) if (guardCell(b, x, yy)) n++;
      return n;
    }));
  });
  test('Провокация исчезает после смерти', [true, false], () => {
    let b = scene(),
      u = add(b, 'tank', 'a', 3, 4),
      t = add(b, 'bandit', 'a', 2, 4);
    let before = protectedBy(b, t);
    damage(b, u, 5);
    return [before, protectedBy(b, t)];
  });
  test('Босс: препятствие блокирует дальнюю атаку', false, () => {
    let b = scene(),
      u = add(b, 'boss', 'a', 6, 3),
      t = add(b, 'bandit', 'e', 8, 3);
    return canHit(b, u, t);
  });
  test('Снайпер: свободная линия в обе стороны', [true, true], () => {
    let b = scene(),
      u = add(b, 'sniper', 'a', 3, 0),
      t = add(b, 'sniper', 'e', 10, 0);
    return [canHit(b, u, t), canHit(b, t, u)];
  });
  test('Провокация: союзник доступен после гибели защитника', [false, true], () => {
    let b = scene(),
      u = add(b, 'tank', 'a', 3, 4),
      t = add(b, 'bandit', 'a', 2, 4),
      e = add(b, 'sniper', 'e', 6, 4);
    let before = canHit(b, e, t);
    damage(b, u, 5);
    return [before, canHit(b, e, t)];
  });
  test('Провокация: препятствие закрывает самого защитника', false, () => {
    let b = scene(),
      u = add(b, 'tank', 'a', 3, 4),
      e = add(b, 'sniper', 'e', 9, 4);
    return canHit(b, e, u);
  });
  test('Мутант: две половинки', 2, () => {
    let b = scene(),
      u = add(b, 'mutant', 'a', 3, 2);
    damage(b, u, 1);
    return alive(b).filter(z => z.k === 'half').length;
  });
  test('Мясник: защита и урон', [true, 4], () => {
    let b = scene(),
      u = add(b, 'butcher', 'a', 3, 4),
      t = add(b, 'tank', 'e', 2, 4);
    mutantRound(b);
    return [guardCell(b, 2, 4), t.hp];
  });
  test('Слизьняк: кислота два хода', 6, () => {
    let b = scene(),
      u = add(b, 'slime', 'a', 1, 0),
      t = add(b, 'clown', 'e', 4, 0);
    hit(b, u, t);
    tickEffects(b, t);
    tickEffects(b, t);
    tickEffects(b, t);
    return t.hp;
  });
  test('Хирург: лечение при выходе', 6, () => {
    let b = scene(),
      u = add(b, 'surgeon', 'a', 3, 2),
      t = add(b, 'clown', 'a', 2, 2);
    t.hp = 5;
    enter(b, u);
    return t.hp;
  });
  test('Двуглавый: две цели без ответа', [3, 3, 3], () => {
    let b = scene(),
      u = add(b, 'doublehead', 'a', 3, 2),
      t = add(b, 'clown', 'e', 4, 2),
      z = add(b, 'clown', 'e', 2, 2);
    hit(b, u, t);
    return [u.hp, t.hp, z.hp];
  });
  test('Обжора: призыв без цикла', 2, () => {
    let b = scene(),
      u = add(b, 'glutton', 'a', 3, 2);
    enter(b, u);
    let t = add(b, 'rat', 'e', 9, 0);
    damage(b, t, 1);
    damage(b, alive(b).find(z => z.k === 'vomit'), 1);
    return alive(b).filter(z => z.k === 'vomit').length;
  });
  test('Мама: усиление детёнышей', [3, 4, 4], () => {
    let b = scene(),
      u = add(b, 'mother', 'a', 3, 2);
    enter(b, u);
    damage(b, u, 5);
    let a = alive(b);
    return [a.length, atk(a[0]), a[0].hp];
  });
  test('Ящер: урон всем при выходе', [7, 9], () => {
    let b = scene(),
      u = add(b, 'lizard', 'a', 3, 2),
      t = add(b, 'clown', 'e', 9, 0);
    enter(b, u);
    return [u.hp, t.hp];
  });
  test('Дрон: урон при гибели', 8, () => {
    let b = scene(),
      u = add(b, 'drone', 'a', 1, 1),
      t = add(b, 'clown', 'e', 9, 0);
    damage(b, u, 1);
    return t.hp;
  });
  test('Робоволк: стая', 2, () => {
    let b = scene(),
      u = add(b, 'wolf', 'a', 1, 1);
    enter(b, u);
    return alive(b, 'a').length;
  });
  test('Лазер: неподвижность', 1, () => {
    let b = scene(),
      u = add(b, 'laser', 'a', 1, 1);
    return reachable(b, u).size;
  });
  test('Механик: броня складывается', 6, () => {
    let b = scene(),
      u = add(b, 'mechanic', 'a', 1, 1),
      z = add(b, 'mechanic', 'a', 2, 1),
      t = add(b, 'drone', 'a', 3, 1);
    enter(b, u);
    enter(b, z);
    return armor(t);
  });
  test('Колесо: проезд', 8, () => {
    let b = scene(),
      u = add(b, 'wheel', 'a', 1, 2),
      t = add(b, 'clown', 'e', 2, 2);
    moveRobot(b, u, 3, 2);
    return t.hp;
  });
  test('Взломщик: дополнительный ход', false, () => {
    let b = scene(),
      u = add(b, 'hacker', 'a', 1, 1),
      t = add(b, 'drone', 'a', 2, 1);
    mutantRound(b);
    completeTurn(t);
    return t.done;
  });
  test('Танк: два мини-танка', 2, () => {
    let b = scene(),
      u = add(b, 'heavytank', 'a', 1, 1);
    damage(b, u, 10);
    return alive(b, 'a').length;
  });
  test('Мусорщик: два робопса', 2, () => {
    let b = scene(),
      u = add(b, 'scrapper', 'a', 1, 1);
    enter(b, u);
    return alive(b, 'a').filter(z => z.k === 'robotdog').length;
  });
  test('Киберпёс: ослабление', 7, () => {
    let b = scene(),
      u = add(b, 'cyberdog', 'a', 1, 1),
      t = add(b, 'clown', 'e', 2, 1);
    hit(b, u, t);
    return t.dogWeak + 6;
  });
  test('Щитоносец: ответ', 4, () => {
    let b = scene(),
      u = add(b, 'shieldbearer', 'a', 1, 1),
      t = add(b, 'tank', 'e', 2, 1);
    damage(b, u, 1, t);
    return t.hp;
  });
  test('Стрелок: ослабление', 2, () => {
    let b = scene(),
      u = add(b, 'cybershot', 'a', 1, 1),
      t = add(b, 'clown', 'e', 4, 1);
    hit(b, u, t);
    return t.shotWeak;
  });
  test('Голова: усиление ослабления', 4, () => {
    let b = scene(),
      u = add(b, 'cybershot', 'a', 1, 1),
      h = add(b, 'head', 'a', 1, 2),
      t = add(b, 'clown', 'e', 4, 1);
    hit(b, u, t);
    return t.shotWeak;
  });
  test('Боец: двойной удар при успешном броске', 0, () => {
    let b = scene(),
      u = add(b, 'cyberfighter', 'a', 1, 1),
      t = add(b, 'clown', 'e', 2, 1),
      old = Math.random;
    t.ret = true;
    try {
      Math.random = () => 0;
      hit(b, u, t);
      return t.hp;
    } finally {
      Math.random = old;
    }
  });
  test('Боец: один удар при неудачном броске', 4, () => {
    let b = scene(),
      u = add(b, 'cyberfighter', 'a', 1, 1),
      t = add(b, 'clown', 'e', 2, 1),
      old = Math.random;
    t.ret = true;
    try {
      Math.random = () => .2;
      hit(b, u, t);
      return t.hp;
    } finally {
      Math.random = old;
    }
  });
  test('Боец: гибель от контратаки отменяет второй удар', [0, 4], () => {
    let b = scene(),
      u = add(b, 'cyberfighter', 'a', 1, 1),
      t = add(b, 'clown', 'e', 2, 1),
      old = Math.random;
    try {
      Math.random = () => 0;
      hit(b, u, t);
      return [u.hp, t.hp];
    } finally {
      Math.random = old;
    }
  });
  test('Лекарь: рост HP', 7, () => {
    let b = scene(),
      u = add(b, 'medic', 'a', 1, 1),
      t = add(b, 'tank', 'a', 2, 1);
    b.round = 2;
    mutantRound(b);
    return t.hp;
  });
  test('Боевой киборг: двойной призыв', 2, () => {
    let b = scene(),
      u = add(b, 'bandit', 'a', 1, 1),
      h = add(b, 'warcyber', 'a', 2, 1);
    enter(b, u);
    return alive(b, 'a').filter(z => z.temp).length;
  });
  test('Пулемётчик: разделение', 2, () => {
    let b = scene(),
      u = add(b, 'gunner', 'a', 1, 1);
    damage(b, u, 8);
    return alive(b, 'a').length;
  });
  test('Крыса: рост атаки', [2, 2, 1], () => {
    let b = scene(),
      u = add(b, 'rat', 'a', 1, 1),
      t = add(b, 'rat', 'a', 2, 1);
    ratSync(b);
    let a = atk(u),
      c = atk(t);
    damage(b, t, 1);
    return [a, c, atk(u)];
  });
  test('Шимпанзе: замедление', 2, () => {
    let b = scene(),
      u = add(b, 'chimp', 'a', 1, 1),
      t = add(b, 'tank', 'e', 4, 1);
    mutantRound(b);
    return t.slow;
  });
  test('Дикобраз: иглы', [4, 4], () => {
    let b = scene(),
      u = add(b, 'porcupine', 'a', 2, 2),
      t = add(b, 'tank', 'a', 1, 2),
      e = add(b, 'tank', 'e', 3, 2);
    t.hp = 3;
    b.round = 2;
    mutantRound(b);
    return [t.hp, e.hp];
  });
  test('Кобра: яд через два хода', 0, () => {
    let b = scene(),
      u = add(b, 'cobra', 'a', 1, 1),
      t = add(b, 'clown', 'e', 2, 1);
    t.ret = true;
    hit(b, u, t);
    tickEffects(b, t);
    tickEffects(b, t);
    return t.hp;
  });
  test('Тигр: двойной урон', 0, () => {
    let b = scene(),
      u = add(b, 'tiger', 'a', 1, 1),
      t = add(b, 'clown', 'e', 2, 1);
    hit(b, u, t);
    return t.hp;
  });
  test('Горилла: оглушение', true, () => {
    let b = scene(),
      u = add(b, 'gorilla', 'a', 1, 1),
      t = add(b, 'clown', 'e', 4, 1),
      old = Math.random;
    try {
      Math.random = () => 0;
      hit(b, u, t);
      return t.stunned;
    } finally {
      Math.random = old;
    }
  });
  test('Слон: рост атаки', 3, () => {
    let b = scene(),
      u = add(b, 'elephant', 'a', 1, 1);
    damage(b, u, 1);
    return atk(u);
  });
  test('Лев: воскрешение трёх', 3, () => {
    let b = scene(),
      u = add(b, 'lion', 'a', 1, 1);
    for (let i = 0; i < 4; i++) {
      let z = add(b, 'rat', 'a', i + 2, 1);
      z.hp = 0;
    }
    damage(b, u, 6);
    return alive(b, 'a').length;
  });
  test('Механик: соседний робот +1 атака', 3, () => {
    let b = scene(),
      u = add(b, 'mechanic', 'a', 1, 1),
      t = add(b, 'drone', 'a', 2, 1);
    syncMechanics(b);
    return atk(t);
  });
  test('Механик: бонус исчезает после перемещения', 2, () => {
    let b = scene(),
      u = add(b, 'mechanic', 'a', 1, 1),
      t = add(b, 'drone', 'a', 2, 1);
    syncMechanics(b);
    moveRobot(b, t, 4, 1);
    return atk(t);
  });
  test('Механик: бонус исчезает после гибели', 2, () => {
    let b = scene(),
      u = add(b, 'mechanic', 'a', 1, 1),
      t = add(b, 'drone', 'a', 2, 1);
    syncMechanics(b);
    damage(b, u, u.hp);
    return atk(t);
  });
  test('Дополнительный ход игрока', [false, true], () => {
    let u = unit('bandit', 'a', 1, 1, 'a1');
    u.extraTurn = true;
    finishAction(u);
    let a = u.done;
    finishAction(u);
    return [a, u.done];
  });
  test('Замедление снимается после действия', 0, () => {
    let u = unit('bandit', 'a', 1, 1, 'a1');
    u.slow = 2;
    finishAction(u);
    return u.slow;
  });
  test('Танк: две клетки и один боец', [2, 1, false], () => {
    let b = scene(),
      u = add(b, 'heavytank', 'a', 4, 4);
    return [foot(u).length, alive(b, 'a').length, free(b, 3, 4)];
  });
  test('Танк: восемь защищённых клеток', 8, () => {
    let b = scene();
    add(b, 'heavytank', 'a', 4, 4);
    let n = 0;
    for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) if (guardCell(b, x, y)) n++;
    return n;
  });
  test('Слон: нельзя выйти за границу', false, () => {
    let b = scene(),
      u = add(b, 'elephant', 'a', 4, 4);
    return fits(b, u, 0, 4);
  });
  test('Слон: препятствие под второй клеткой', false, () => {
    let b = scene(),
      u = add(b, 'elephant', 'a', 4, 4);
    return fits(b, u, 8, 4);
  });
  test('Танк: атака по второй клетке', 1, () => {
    let b = scene(),
      u = add(b, 'heavytank', 'a', 4, 4),
      t = add(b, 'bandit', 'e', 2, 4);
    return dist(u, t);
  });
  test('Танк: освобождение обеих клеток', [true, true], () => {
    let b = scene(),
      u = add(b, 'heavytank', 'a', 4, 4);
    u.hp = 0;
    return [free(b, 4, 4), free(b, 3, 4)];
  });
  test('Робоволк: выбор стража', 'wolfguard', () => wolfForm('wolf', 'guard'));
  test('Робоволк: выбор стаи', 'wolf', () => wolfForm('wolfguard', 'pack'));
  test('Робоволк: цена энергии одинакова', true, () => types[wolfForm('wolf', 'guard')][3] === types[wolfForm('wolf', 'pack')][3]);
  test('Боевой киборг: межрасовый призыв', 4, () => {
    let b = scene(),
      u = add(b, 'bandit', 'a', 4, 4);
    add(b, 'warcyber', 'a', 1, 1);
    enter(b, u);
    return alive(b, 'a').length;
  });
  test('Лев: аура для союзника', [3, 4], () => {
    let b = scene(),
      u = add(b, 'bandit', 'a', 3, 3);
    add(b, 'lion', 'a', 1, 1);
    syncMechanics(b);
    return [atk(u), u.hp];
  });
  test('Лев: аура не накапливается', [3, 4], () => {
    let b = scene(),
      u = add(b, 'bandit', 'a', 3, 3);
    add(b, 'lion', 'a', 1, 1);
    syncMechanics(b);
    syncMechanics(b);
    return [atk(u), u.hp];
  });
  test('Лев: исчезновение ауры', [2, 2], () => {
    let b = scene(),
      u = add(b, 'bandit', 'a', 3, 3),
      l = add(b, 'lion', 'a', 1, 1);
    syncMechanics(b);
    damage(b, l, 6);
    return [atk(u), u.hp];
  });
  test('Кровотечение: усиленный эффект один раз', 7, () => {
    let b = scene(),
      u = add(b, 'clown', 'a', 1, 1);
    u.bleed = 1;
    u.bleedPower = 3;
    tickEffects(b, u);
    tickEffects(b, u);
    return u.hp;
  });
  test('Кислота: смена раунда не наносит урон', 10, () => {
    let b = scene(),
      u = add(b, 'clown', 'a', 1, 1);
    u.acid = 2;
    mutantRound(b);
    return u.hp;
  });
  test('Дополнительный ход: новый тик эффекта', false, () => {
    let b = scene(),
      u = add(b, 'clown', 'a', 1, 1);
    u.turnStarted = true;
    u.extraTurn = true;
    finishAction(u);
    return u.turnStarted;
  });
  test('Госпиталь: первая гибель, выжил', [1, 4], () => {
    let p = {
        roster: 'bandit'
      },
      b = scene(),
      u = add(b, 'bandit', 'a', 1, 1);
    u.rosterIndex = 0;
    u.hp = 0;
    saveHealth(p, b, 3, () => .9);
    let z = healthRecords(p)[0];
    return [z.deaths, z.until];
  });
  test('Госпиталь: окончательная смерть', 0, () => {
    let p = {
        roster: 'bandit'
      },
      b = scene(),
      u = add(b, 'bandit', 'a', 1, 1);
    u.rosterIndex = 0;
    u.hp = 0;
    saveHealth(p, b, 3, () => 0);
    return getRoster(p).length;
  });
  test('Госпиталь: восстановление на следующий день', [2, 0, 1], () => {
    let p = {
      roster: 'bandit',
      healthRecords: [{
        k: 'bandit',
        hp: 1,
        deaths: 1,
        until: 4
      }]
    };
    recoverHospital(p, 4);
    let z = healthRecords(p)[0];
    return [z.hp, z.until, z.deaths];
  });
  test('Госпиталь: шанс двадцатой гибели', 1, () => deathChance(20));
  return results;
}
function showDiagnostics() {
  let root = openPanel('Диагностика ' + VERSION),
    r = diagnostics();
  let h = document.createElement('h3');
  h.textContent = 'Пройдено ' + r.filter(t => t.ok).length + '/' + r.length;
  root.append(h);
  r.forEach(t => {
    let d = document.createElement('div');
    d.style.cssText = 'padding:8px;border-bottom:1px solid #663052;color:' + (t.ok ? '#78dfa1' : '#ff7795');
    d.textContent = (t.ok ? 'OK — ' : 'ОШИБКА — ') + t.name + (t.ok ? '' : ' | ожидалось: ' + JSON.stringify(t.expected) + ' | получено: ' + JSON.stringify(t.actual));
    root.append(d);
  });
  let btn = document.createElement('button');
  btn.textContent = 'Назад на арену';
  btn.onclick = arenaMenu;
  root.append(btn);
}
$('map').addEventListener('click', e => {
  if (!localBattleSandbox || !g?.battle) return;
  let cv = $('map'),
    r = cv.getBoundingClientRect(),
    px = (e.clientX - r.left) * cv.width / r.width,
    py = (e.clientY - r.top) * cv.height / r.height,
    w = cv.width,
    h = cv.height,
    sx = w * .94 / 480,
    sy = (h * .74 - 38) / 300;
  if (sy <= 0) return;
  let bx = (px - w * .03) / sx,
    by = (py - h * .21) / sy,
    best = null,
    dist2 = 1e9;
  for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) {
    let [cx, cy] = centerC({
        x,
        y
      }),
      d = (cx - bx) ** 2 + (cy - by) ** 2;
    if (d < dist2) {
      dist2 = d;
      best = {
        x,
        y,
        cx,
        cy
      };
    }
  }
  if (!best || Math.abs(best.cx - bx) > 16 || Math.abs(best.cy - by) > 18) return;
  let i = selectedReserve;
  selectedReserve = -1;
  if (i >= 0) {
    let k = g.battle.reserve?.split(',')[i];
    if (k === 'wolf' || k === 'wolfguard') {
      wolfChoice210(best.x, best.y, i);
      return;
    }
    battleAction('deploy', best.x, best.y, i, null);
  } else battleAction('cell', best.x, best.y);
});
;
window.modules230.add("diagnostics");
