let lab97 = null,
  labRAF = 0;
function lab97Open() {
  if (lab97) return;
  if (g && g.started) {
    alert('Открой песочницу из главного меню до начала партии');
    return;
  }
  let home = $('home'),
    screen = $('screen'),
    cv = $('map');
  let saved = {
    g,
    home: home.style.display,
    screen: screen.style.display,
    canvas: cv.style.cssText
  };
  let root = document.createElement('div');
  root.style.cssText = 'padding:8px;background:#161125;color:white;display:flex;gap:6px;flex-wrap:wrap;align-items:center';
  root.id = 'lab97';
  screen.insertBefore(root, cv);
  home.style.display = 'none';
  screen.style.display = 'block';
  cv.style.cssText = 'display:block;width:100%;height:62vh';
  let pair = $('pair');
  let pairDisplay = pair.style.display;
  pair.style.display = 'none';
  lab97 = {
    saved,
    root,
    pairDisplay,
    auto: false,
    inf: true,
    last: 0,
    count: 0,
    stamp: performance.now(),
    fps: 0,
    errors: [],
    key: 0
  };
  let picks = Object.keys(types).filter(k => prices[k] !== undefined || hdBAnim[k]);
  if (picks.length < 40) picks = Object.keys(types);
  function select(def) {
    let el = document.createElement('select');
    picks.forEach(k => {
      let o = document.createElement('option');
      o.value = k;
      o.textContent = types[k][0];
      el.append(o);
    });
    el.value = def;
    root.append(el);
    return el;
  }
  let a = select('bandit'),
    e = select('sniper');
  lab97.a = a;
  lab97.e = e;
  function btn(t, f) {
    let el = document.createElement('button');
    el.textContent = t;
    el.onclick = f;
    root.append(el);
    return el;
  }
  btn('Сброс', lab97Reset);
  btn('Покой', () => {
    lab97.auto = false;
    lab97Reset();
  });
  btn('Ходьба', () => lab97Action('walk'));
  btn('Удар / выстрел', () => lab97Action('attack'));
  btn('Урон', () => lab97Action('hit'));
  btn('Гибель', () => lab97Action('death'));
  btn('Автобой', () => {
    lab97.auto = !lab97.auto;
  });
  btn('Бессмертие', () => {
    lab97.inf = !lab97.inf;
  });
  btn('Препятствия', () => {
    lab97.noCover = !lab97.noCover;
  });
  btn('Звук', () => fmUnlock());
  btn('Ресурсы', lab97Assets);
  btn('Выход', lab97Close);
  let status = document.createElement('div');
  status.style.cssText = 'width:100%;font:12px monospace;white-space:pre-wrap';
  root.append(status);
  lab97.status = status;
  a.onchange = e.onchange = lab97Reset;
  lab97Reset();
  labRAF = requestAnimationFrame(lab97Tick);
}
const labBlockedBase = blocked;
blocked = function (x, y) {
  return lab97 && lab97.noCover ? false : labBlockedBase(x, y);
};
function lab97Reset() {
  if (!lab97) return;
  let a = unit(lab97.a.value, 'a', 3, 5, 'a'),
    e = unit(lab97.e.value, 'e', 4, 5, 'e');
  a.hp = types[a.k][2];
  e.hp = types[e.k][2];
  g = {
    started: true,
    turn: 'blue',
    battle: {
      key: 'local-' + ++lab97.key,
      test: true,
      units: {
        a,
        e
      },
      active: 'a',
      serial: 100,
      round: 1,
      energy: 10,
      events: [],
      log: 'Локальная песочница'
    }
  };
  hd97Failed = false;
  lab97.last = 0;
}
function lab97Action(kind) {
  if (!lab97) return;
  let b = g.battle,
    a = b.units.a,
    e = b.units.e;
  if (kind === 'walk') {
    if (a.hp <= 0) lab97Reset();
    a = g.battle.units.a;
    let x = a.x === 3 ? 2 : 3;
    if (!blocked(x, a.y)) a.x = x;
    return;
  }
  if (kind === 'hit' || kind === 'death') {
    if (e.hp <= 0) {
      lab97Reset();
      b = g.battle;
      e = b.units.e;
    }
    e.hp = kind === 'death' ? 0 : Math.max(1, e.hp - 1);
    if (kind === 'hit') {
      hdBHit[e.id] = performance.now();
    }
    return;
  }
  if (hdBCue || hdBQueue.length) return;
  if (a.hp <= 0 || e.hp <= 0) {
    lab97Reset();
    b = g.battle;
    a = b.units.a;
    e = b.units.e;
  }
  if (lab97.inf) {
    a.hp = Math.max(a.hp, 100);
    e.hp = Math.max(e.hp, 100);
  }
  let attacker = b.active === 'a' ? a : e,
    target = attacker === a ? e : a;
  if (!canHit(b, attacker, target)) {
    attacker.x = attacker === a ? 3 : 4;
    target.x = attacker === a ? 4 : 3;
    attacker.y = target.y = 5;
  }
  if (!canHit(b, attacker, target)) {
    b.log = 'Этот боец не может атаковать';
    return;
  }
  hit(b, attacker, target);
  b.active = target.id;
}
function lab97Assets() {
  hd97Load();
  let imgs = Object.values(hd97Images).concat(Object.values(hdBFrames));
  let good = imgs.filter(i => i.complete && i.naturalWidth).length,
    bad = imgs.filter(i => i.complete && !i.naturalWidth).length;
  lab97.assetReport = 'Ресурсы: ' + good + '/' + imgs.length + ' | ошибок ' + bad + ' | загрузка ' + (imgs.length - good - bad);
}
function lab97Tick(now) {
  if (!lab97) return;
  let l = lab97;
  try {
    if (l.auto && now - l.last > 1700) {
      l.last = now;
      lab97Action('attack');
    }
    draw();
    l.count++;
    if (now - l.stamp > 1000) {
      l.fps = Math.round(l.count * 1000 / (now - l.stamp));
      l.count = 0;
      l.stamp = now;
      lab97Assets();
    }
    l.status.textContent = 'FPS ' + l.fps + ' | Автобой ' + (l.auto ? 'ВКЛ' : 'ВЫКЛ') + ' | Бессмертие ' + (l.inf ? 'ВКЛ' : 'ВЫКЛ') + ' | ' + (l.assetReport || '') + ' | Очередь ' + hdBQueue.length + ' | ' + (hd97Failed ? 'HD fallback' : 'HD renderer') + '\n' + l.errors.slice(-3).join('\n');
  } catch (err) {
    l.errors.push(String(err));
    l.status.textContent = l.errors.slice(-3).join('\n');
  }
  labRAF = requestAnimationFrame(lab97Tick);
}
function lab97Close() {
  if (!lab97) return;
  let l = lab97;
  cancelAnimationFrame(labRAF);
  lab97 = null;
  g = l.saved.g;
  $('home').style.display = l.saved.home;
  $('screen').style.display = l.saved.screen;
  $('map').style.cssText = l.saved.canvas;
  $('pair').style.display = l.pairDisplay;
  l.root.remove();
  hdBKey = null;
  hdBQueue = [];
  hdBCue = null;
  visualC = null;
  fxC = [];
  hd97Failed = false;
}
const city97Sources = {
  "asphalt": "assets/f9bd7e7804c22750c8b29ca7.png",
  "pave": "assets/6aff8dad0fb60a06c6c8c348.png",
  "wetpink": "assets/3ecd15888d978c70ce86d82b.png",
  "wetblue": "assets/931c6afe93bd80b6512b5576.png",
  "tree": "assets/2e88332fbbfdabdc7de97358.png",
  "palm": "assets/9aeee78a0174f31457936673.png",
  "bush": "assets/4ad56e8045f844f375a8ca47.png",
  "lamp": "assets/55bad1317423a76be32b4c03.png",
  "bench": "assets/2822da777a3a01b653231c80.png",
  "vendor": "assets/e5e2ade69944b56e73146a51.png",
  "bin": "assets/94723140c0131e855eda4b01.png",
  "crate": "assets/ea6f42ebbdb2e858618a61fd.png",
  "car": "assets/8f07f38e1cd53d5f14d7d00c.png",
  "taxicar": "assets/9140df06fb4936f83da510b2.png",
  "person": "assets/6cc05bf778c94d17e12faae8.png",
  "person2": "assets/9dcd21079f92a8fdbee9e7e7.png",
  "person3": "assets/9ed6faf55ef5a0f89da9aaa0.png",
  "person4": "assets/f74e7f55057a7707ae6eac44.png",
  "base": "assets/94674ee7fd45bb0cdb99cfa4.png",
  "casino": "assets/424f0417d75e971e7eac9b8c.png",
  "bar": "assets/95055f13599b250338ce9927.png",
  "cafe": "assets/3a32d9aefbd2026d2684c1cc.png",
  "hospital": "assets/423b5cede7b7da6f9bc3170f.png",
  "shop": "assets/aba80cf41600edda03311420.png",
  "tech": "assets/a357faf50463e022f3da7c39.png",
  "blackmarket": "assets/4f3c545cca58f62538f1a0db.png",
  "lab": "assets/23602383f16f927e16e2c7b5.png",
  "house": "assets/5235e4431b07a77d69a36ad8.png",
  "hotel": "assets/95c6573d830ab41cc2a0b41d.png",
  "factory": "assets/b2d0c54112d4ff63d5c11d5d.png",
  "warehouse": "assets/e26d6e8e8b53a788eed9c139.png",
  "power": "assets/e09021b2fb6f3d1e496d24bb.png"
};
const city97Images = {};
for (const k of Object.keys(city97Sources)) lazy266(city97Images, k, city97Sources[k]);
function city97Pic(k, x, y, w, h) {
  let im = city97Images[k];
  if (!im || !im.complete || !im.naturalWidth) return false;
  c.drawImage(im, x, y, w, h);
  return true;
}
let city97Lab = null;
const city97OldDraw = draw;
function city98Ped(x, y, n, now, idle) {
  let k = ['person', 'person2', 'person3', 'person4'][n % 4];
  c.save();
  c.globalAlpha = .95;
  c.fillStyle = '#08091488';
  c.beginPath();
  c.ellipse(x, y, 8, 3, 0, 0, Math.PI * 2);
  c.fill();
  let step = idle ? 0 : Math.sin(now / 110 + n) * 1.5;
  city97Pic(k, x - 9, y - 29 + step, 18, 29);
  c.restore();
}
function city98Clutter(x, y, n, now) {
  c.save();
  c.translate(x, y);
  if (n % 8 === 0) {
    rect(-8, -15, 16, 16, '#583d37');
    rect(-8, -12, 16, 3, '#95736a');
    rect(-6, -18, 12, 5, '#251a20');
    c.globalAlpha = .35;
    rect(-15, -24, 30, 25, '#e96824');
    c.globalAlpha = 1;
    rect(-3, -24 - Math.floor(now / 130) % 3, 6, 9, '#ffad39');
    rect(-1, -20, 3, 5, '#fff0a0');
  } else {
    rect(-11, -5, 20, 9, '#665341');
    rect(-8, -3, 15, 5, '#9b8060');
    rect(5, -10, 7, 7, '#29232c');
    rect(-13, 5, 4, 3, '#918b89');
  }
  c.restore();
}
const street98Sources = {
  "house9": "assets/street_house9.png",
  "house10": "assets/street_house10.png",
  "bill3": "assets/street_bill3.png",
  "gang2": "assets/street_gang2.png",
  "homeless0": "assets/street_homeless0.png",
  "trash0": "assets/street_trash0.png",
  "escort3": "assets/street_escort3.png",
  "homeless1": "assets/street_homeless1.png",
  "house8": "assets/street_house8.png",
  "wreck0": "assets/street_wreck0.png",
  "bill0": "assets/street_bill0.png",
  "escort2": "assets/street_escort2.png",
  "escort0": "assets/street_escort0.png",
  "homeless3": "assets/street_homeless3.png",
  "addict1": "assets/street_addict1.png",
  "addict0": "assets/street_addict0.png",
  "bill2": "assets/street_bill2.png",
  "gang0": "assets/street_gang0.png",
  "tent0": "assets/street_tent0.png",
  "house7": "assets/street_house7.png",
  "house6": "assets/street_house6.png",
  "house5": "assets/street_house5.png",
  "house3": "assets/street_house3.png",
  "wreck1": "assets/street_wreck1.png",
  "bill1": "assets/street_bill1.png",
  "house4": "assets/street_house4.png",
  "house0": "assets/street_house0.png",
  "trash2": "assets/street_trash2.png",
  "house1": "assets/street_house1.png",
  "escort1": "assets/street_escort1.png",
  "house11": "assets/street_house11.png",
  "trash1": "assets/street_trash1.png",
  "house2": "assets/street_house2.png",
  "addict2": "assets/street_addict2.png",
  "gang1": "assets/street_gang1.png",
  "homeless2": "assets/street_homeless2.png",
  "addict3": "assets/street_addict3.png"
};
for (const k of Object.keys(street98Sources)) lazy266(city97Images, 'street_' + k, street98Sources[k]);
function street98(k, x, y, w, h) {
  let im = city97Images["street_" + k];
  if (!im || !im.complete || !im.naturalWidth) return;
  let sc = Math.min(w / im.naturalWidth, h / im.naturalHeight),
    ww = im.naturalWidth * sc,
    hh = im.naturalHeight * sc;
  c.drawImage(im, x + (w - ww) / 2, y + h - hh, ww, hh);
}
const city98Tiles = new Map();
let city98Ready = -1;
function city98Ground(x, y, a, b, zone, n, r, near, edge) {
  let key = x + ',' + y,
    im = city98Tiles.get(key);
  if (!im) {
    im = document.createElement('canvas');
    im.width = im.height = 96;
    let main = c;
    c = im.getContext('2d');
    c.imageSmoothingEnabled = false;
    let a = 0,
      b = 0;
    try {
      if (r) {
        rect(a, b, 96, 96, '#151925');
        c.globalAlpha = .48;
        city97Pic('asphalt', a, b, 96, 96);
        c.globalAlpha = .12;
        city97Pic(n % 2 ? 'wetpink' : 'wetblue', a, b, 96, 96);
        c.globalAlpha = 1;
        let hor = near(-1, 0) && near(1, 0),
          ver = near(0, -1) && near(0, 1);
        c.strokeStyle = '#a49c85';
        c.lineWidth = 1.5;
        c.setLineDash([12, 18]);
        c.beginPath();
        if (hor && !ver && !near(0, 1)) {
          c.moveTo(a, b + 48);
          c.lineTo(a + 96, b + 48);
        }
        if (ver && !hor && !near(1, 0)) {
          c.moveTo(a + 48, b);
          c.lineTo(a + 48, b + 96);
        }
        c.stroke();
        c.setLineDash([]);
        if (edge(0, -1)) rect(a, b, 96, 4, '#65616b');
        if (edge(0, 1)) rect(a, b + 92, 96, 4, '#65616b');
        if (edge(-1, 0)) rect(a, b, 4, 96, '#65616b');
        if (edge(1, 0)) rect(a + 92, b, 4, 96, '#65616b');
      } else {
        rect(a, b, 96, 96, ['#303640', '#352c38', '#37322d', '#30392c'][zone]);
        c.globalAlpha = .14;
        city97Pic('asphalt', a, b, 96, 96);
        c.globalAlpha = 1;
        for (let i = 0; i < 5; i++) rect(a + (n + i * 37) % 94, b + (n * 3 + i * 19) % 94, 3, 2, '#ffffff12');
        if (near(0, -1)) city97Pic('pave', a, b, 96, 15);
        if (near(0, 1)) city97Pic('pave', a, b + 81, 96, 15);
        if (near(-1, 0)) city97Pic('pave', a, b, 15, 96);
        if (near(1, 0)) city97Pic('pave', a + 81, b, 15, 96);
      }
    } finally {
      c = main;
    }
    if (city98Tiles.size >= 240) city98Tiles.delete(city98Tiles.keys().next().value);
    city98Tiles.set(key, im);
  }
  c.drawImage(im, a, b);
}
draw = function () {
  if (!g || !g.started || g.battle || g.resultG || !g[g.turn]) return c.setTransform(1, 0, 0, 1, 0, 0), city97OldDraw();
  let cv = $('map');
  if (!cv.clientWidth || !cv.clientHeight) return;
  let w = 1280,
    h = Math.round(w * cv.clientHeight / cv.clientWidth);
  let ready = Object.values(city97Images).filter(i => i.complete && i.naturalWidth).length;
  if (ready !== city98Ready) {
    city98Ready = ready;
    city98Tiles.clear();
  }
  let bw = 960,
    bh = Math.round(h * .75);
  if (cv.width !== bw || cv.height !== bh) {
    cv.width = bw;
    cv.height = bh;
  }
  c.setTransform(.75, 0, 0, .75, 0, 0);
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = false;
  rect(0, 0, w, h, '#090819');
  let p = g[g.turn],
    sz = 96,
    ox = Math.max(w - 48 * sz, Math.min(0, w / 2 - p.x * sz - 48)),
    oy = Math.max(h - 48 * sz, Math.min(0, h / 2 - p.y * sz - 48)),
    cells = [],
    objs = [],
    now = performance.now();
  for (let y = Math.max(0, Math.floor(-oy / sz)); y < Math.min(48, Math.ceil((h - oy) / sz) + 1); y++) for (let x = Math.max(0, Math.floor(-ox / sz)); x < Math.min(48, Math.ceil((w - ox) / sz) + 1); x++) {
    let a = ox + x * sz,
      b = oy + y * sz,
      d = Math.max(Math.abs(x - p.x), Math.abs(y - p.y)),
      key = x + '_' + y,
      r = road(x, y),
      n = hash(x, y) >>> 0,
      known = d <= 5 || p.seen && p.seen[key];
    cells.push({
      a,
      b,
      d,
      known
    });
    if (!known) continue;
    let zone = district97(x, y),
      near = (dx, dy) => road(x + dx, y + dy),
      edge = (dx, dy) => !near(dx, dy);
    city98Ground(x, y, a, b, zone, n, r, near, edge);
    // Decorative layers never change collision or the game state.
    if (r) {
      const hor = near(-1, 0) && near(1, 0),
        ver = near(0, -1) && near(0, 1);
      if (hor && ver) {
        c.globalAlpha = .48;
        for (let j = 0; j < 6; j++) {
          rect(a + 19 + j * 10, b + 10, 5, 12, '#aab2bc');
          rect(a + 10, b + 19 + j * 10, 12, 5, '#aab2bc');
        }
        c.globalAlpha = 1;
      }
      if (d <= 5 && n % 19 === 0 && hor !== ver) {
        objs.push({
          y: b + 78,
          f: () => street98(n % 3 === 0 ? 'wreck1' : 'wreck0', a + 18, b + 40, 60, 38)
        });
      }
    } else if (!building(x, y)) {
      let adjacent = near(0, -1) || near(0, 1) || near(-1, 0) || near(1, 0);
      if (adjacent) {
        rect(a, b, 96, 96, '#39323e');
        c.globalAlpha = .28;
        city97Pic('pave', a, b, 96, 96);
        c.globalAlpha = 1;
      }
      if (d <= 5) {
        let busy = g.loot && g.loot[key] && !g.loot[key].taken || g.gangs && g.gangs[key] && !g.gangs[key].taken || g.eventsI && g.eventsI[key] && !g.eventsI[key].taken;
        if (!busy) {
          let nearBar = Object.keys(places).some(k => {
            let [xx, yy] = k.split(',').map(Number);
            return ['bar', 'casino'].includes(places[k]) && Math.abs(xx - x) + Math.abs(yy - y) <= 2;
          });
          let kind = nearBar ? 'escort' + n % 4 : n % 3 === 0 ? 'homeless' + n % 4 : 'addict' + n % 4;
          if (n % 3 === 0) objs.push({
            y: b + 76,
            f: () => street98(kind, a + 8, b + 38, 30, 38)
          });
          if (n % 19 === 0) objs.push({
            y: b + 78,
            f: () => {
              for (let j = 0; j < 3; j++) street98('gang' + j, a + 12 + j * 22, b + 37, 24, 40);
            }
          });
          if (n % 3 === 0) objs.push({
            y: b + 35,
            f: () => street98('trash' + n % 3, a + 52, b + 4, 36, 31)
          });
          if (n % 61 === 0) objs.push({
            y: b + 32,
            f: () => street98('bill' + n % 4, a + 12, b - 18, 70, 50)
          });
          if (n % 17 === 0) objs.push({
            y: b + 80,
            f: () => street98('tent0', a + 39, b + 35, 52, 45)
          });
        }
      }
    }
    let place = places[x + ',' + y];
    if (building(x, y)) {
      let k = place === 'hideout' ? 'base' : place;
      objs.push({
        y: b + 89,
        f: () => {
          if (place) city97Pic(k, a + 2, b - 45, 92, 134);else {
            let palette = [[0, 1, 6, 11], [3, 7, 8, 10], [5, 5, 11, 6], [0, 9, 9, 1]][zone];
            let k = palette[n % palette.length];
            let shift = (n % 3 - 1) * 5;
            street98('house' + k, a - 5 + shift, b - 60, 106, 149);
          }
        }
      });
    } else if (!r && n % 7 === 0) {
      let k = ['tree', 'palm', 'bush', 'bench', 'vendor', 'lamp', 'bin'][Math.floor(n / 7) % 7];
      objs.push({
        y: b + 70,
        f: () => city97Pic(k, a + 20, b + 20, 36, 48)
      });
    } else if (r && n % 101 === 0 && (near(-1, 0) && near(1, 0)) !== (near(0, -1) && near(0, 1))) {
      let horizontal = near(-1, 0) && near(1, 0);
      objs.push({
        y: b + 78,
        f: () => {
          c.save();
          c.translate(a + 48, b + 72);
          if (horizontal) c.rotate(Math.PI / 2);
          city97Pic(n % 2 ? 'car' : 'taxicar', -12, -22, 24, 44);
          c.restore();
        }
      });
    }
    if (d <= 5) {
      let loot = g.loot && g.loot[key],
        gang = g.gangs && g.gangs[key],
        event = g.eventsI && g.eventsI[key];
      if (loot && !loot.taken) objs.push({
        y: b + 80,
        f: () => {
          city97Pic('crate', a + 31, b + 43, 35, 35);
          city97Mark(a + 48, b + 39, '◆', '#ffdc64');
        }
      });
      if (gang && !gang.taken) objs.push({
        y: b + 85,
        f: () => {
          for (let j = 0; j < 3; j++) city97Pic(['person3', 'person2', 'person4'][j], a + 17 + j * 20, b + 42 + j % 2 * 7, 20, 38);
          city97Mark(a + 48, b + 38, gang.bossF ? '★' : '!', '#ff527b');
        }
      });
      if (event && !event.taken) objs.push({
        y: b + 82,
        f: () => {
          city97Pic('person4', a + 36, b + 42, 24, 42);
          city97Mark(a + 48, b + 38, '?', '#d3a0ff');
        }
      });
      for (let t of slots) {
        let q = g[t];
        if (t !== g.turn && g.members && g.members[t] && q && q.x === x && q.y === y) objs.push({
          y: b + 90,
          f: () => {
            c.strokeStyle = '#ff589d';
            c.lineWidth = 3;
            c.beginPath();
            c.ellipse(a + 48, b + 83, 12, 4, 0, 0, Math.PI * 2);
            c.stroke();
            hero97D(t, q, a, b, now);
          }
        });
      }
    }
  }
  objs.sort((a, b) => a.y - b.y).forEach(o => o.f());
  if (p.x >= 0 && p.y >= 0 && p.x < 48 && p.y < 48) {
    let hx = ox + p.x * sz,
      hy = oy + p.y * sz;
    hero97D(g.turn, p, hx, hy, now);
  }
  for (let z of cells) if (z.d > 5) rect(z.a, z.b, 96, 96, z.known ? '#09081999' : '#090819');
  c.globalAlpha = 1;
};
function city97Mark(x, y, t, col) {
  c.fillStyle = '#120d21';
  c.beginPath();
  c.arc(x, y, 11, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = col;
  c.font = 'bold 15px sans-serif';
  c.textAlign = 'center';
  c.fillText(t, x, y + 5);
  c.textAlign = 'left';
}
function city97Open() {
  if (city97Lab || lab97 || g && g.started) return;
  let home = $('home'),
    screen = $('screen'),
    cv = $('map'),
    pair = $('pair');
  let root = document.createElement('div');
  root.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;padding:8px';
  screen.insertBefore(root, cv);
  city97Lab = {
    g,
    home: home.style.display,
    screen: screen.style.display,
    cv: cv.style.cssText,
    pair: pair.style.display,
    root
  };
  home.style.display = 'none';
  screen.style.display = 'block';
  pair.style.display = 'none';
  cv.style.cssText = 'display:block;width:100%;height:70vh';
  g = newGame('1234567890abcdef1234567890abcdef');
  g.started = true;
  g.turn = 'blue';
  g.members = {
    blue: 'local'
  };
  g.blue.seen = {};
  function go(dx, dy) {
    let p = g.blue,
      x = p.x + dx,
      y = p.y + dy;
    if (x >= 0 && y >= 0 && x < 48 && y < 48 && !building(x, y)) {
      p.x = x;
      p.y = y;
      explore(p);
    }
    draw();
  }
  function btn(t, f) {
    let b = document.createElement('button');
    b.textContent = t;
    b.onclick = f;
    root.appendChild(b);
  }
  btn('↑', () => go(0, -1));
  btn('↓', () => go(0, 1));
  btn('←', () => go(-1, 0));
  btn('→', () => go(1, 0));
  btn('Герой: сменить', () => {
    let ks = Object.keys(heroes);
    g.blue.hero = ks[(ks.indexOf(g.blue.hero) + 1) % ks.length];
    draw();
  });
  btn('Другой район', () => {
    let p = g.blue;
    let pts = [[7, 12], [35, 12], [7, 35], [38, 35]],
      next = (district97(p.x, p.y) + 1) % 4;
    let [x, y] = safe104(...pts[next], next);
    p.x = x;
    p.y = y;
    explore(p);
    draw();
  });
  btn('Ресурсы', () => alert('0.98 DISTRICTS | Районы: ' + district97Images.filter(i => i.complete && i.naturalWidth).length + '/24; новые спрайты: ' + Object.keys(street98Sources).filter(k => city97Images['street_' + k].naturalWidth).length + '/' + Object.keys(street98Sources).length));
  btn('Выход', () => {
    let l = city97Lab;
    city97Lab = null;
    g = l.g;
    home.style.display = l.home;
    screen.style.display = l.screen;
    cv.style.cssText = l.cv;
    pair.style.display = l.pair;
    root.remove();
  });
  explore(g.blue);
  draw();
}
// Decode one atlas on demand. Keep only the small render frames after extraction.
const mechanic2317 = (() => {
  let frames;
  return (walking, n, left=false) => {
    if (!frames) {
      frames=Array.from({length:16},()=>new Image());
      const sheet=new Image();
      sheet.onload=()=>{
        const c=document.createElement('canvas');
        c.width=96;c.height=128;
        const ctx=c.getContext('2d');
        frames.forEach((im,i)=>{
          const col=i%4, walk=i%8>=4;
          ctx.setTransform(i>=8?-1:1,0,0,1,i>=8?96:0,0);
          ctx.clearRect(0,0,96,128);
          const x=walk?[0,192,393,585][col]:192*col;
          ctx.drawImage(sheet,x,walk?256:0,Math.min(192,768-x),256,0,0,Math.min(192,768-x)/2,128);
          im.src=c.toDataURL();
        });
        sheet.onload=null;
      };
      sheet.src='game/media/industrial/sheet.webp';
    }
    return frames[(left?8:0)+(walking?4:0)+(n%4)];
  };
})();
function industrialFrame2317(walking,elapsed) {
  return mechanic2317(walking,walking?Math.floor(elapsed/45):Math.floor(performance.now()/230));
}
const hero97Images = {},
  hero97Motion = {};
Object.keys(heroes).forEach(k => ['left', 'right'].forEach(d => {
  for (let i = 1; i <= 4; i++) {
    let n = 'hero_' + k + '_' + d + '_' + i;
    if(k==='industrial')continue;
    lazy266(hero97Images, n, ['gennady','octopus','veteran'].includes(k) ? 'game/media/' + k + '/' + d + '_' + (i-1) + '.png' : 'assets/' + n + '.png');
  }
}));
function city97Scale() {
  let cv = $('map'),
    tr = c.getTransform ? c.getTransform() : null;
  return Math.max(.12, cv.getBoundingClientRect().width / (cv.width || 960) * (tr?.a || .75));
}
const hero97RimCache = new WeakMap();
function hero97Rim(im, col) {
  let map = hero97RimCache.get(im);
  if (!map) {
    map = new Map();
    hero97RimCache.set(im, map);
  }
  if (!map.has(col)) {
    let cv = document.createElement('canvas');
    cv.width = im.naturalWidth;
    cv.height = im.naturalHeight;
    let x = cv.getContext('2d');
    x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = col;
    x.fillRect(0, 0, cv.width, cv.height);
    map.set(col, cv);
  }
  return map.get(col);
}
function hero97D(t, q, a, b, now) {
  let m = hero97Motion[t];
  if (!m || m.kind !== q.hero) m = hero97Motion[t] = {
    kind: q.hero,
    x: q.x,
    y: q.y,
    dx: 0,
    dy: 0,
    dir: 'right',
    start: -10000
  };
  if (m.x !== q.x || m.y !== q.y) {
    m.dx = m.x - q.x;
    m.dy = m.y - q.y;
    if (m.dx) m.dir = m.dx > 0 ? 'left' : 'right';
    if (Math.abs(m.dx) + Math.abs(m.dy) > 1) m.dx = m.dy = 0;
    m.x = q.x;
    m.y = q.y;
    m.start = now;
  }
  let elapsed = now - m.start,
    remain = elapsed < 480 ? 1 - elapsed / 480 : 0,
    frame = elapsed < 480 ? 1 + Math.floor(elapsed / 120) : 1,
    im = q.hero==='industrial'?mechanic2317(elapsed<480,elapsed<480?frame-1:Math.floor(now/230),m.dir==='left'):hero97Images['hero_' + q.hero + '_' + m.dir + '_' + frame],
    active = t === g.turn,
    scale = city97Scale(),
    foot = b + 86,
    heroH = active ? Math.min(250, 62 / scale) : 43,
    col = {
      blue: '#43e6ff',
      red: '#ff5488',
      green: '#72ff9c',
      purple: '#c19aff'
    }[t] || '#fff',
    cx = a + 48 + m.dx * 96 * remain,
    cy = foot + m.dy * 96 * remain,
    rx = 18 / scale;
  c.save();
  c.fillStyle = '#050711';
  c.globalAlpha = active ? .95 : .55;
  c.beginPath();
  c.ellipse(cx, foot, active ? rx : 13, active ? 4 / scale : 4, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;
  if (active) {
    let auraY = cy - heroH * .5,
      auraX = 34 / scale,
      auraH = 78 / scale;
    c.globalCompositeOperation = 'screen';
    let halo = c.createRadialGradient(cx, auraY, 3 / scale, cx, auraY, auraH);
    halo.addColorStop(0, 'rgba(36,139,255,.32)');
    halo.addColorStop(.48, 'rgba(36,139,255,.23)');
    halo.addColorStop(.82, 'rgba(36,139,255,.10)');
    halo.addColorStop(1, 'rgba(36,139,255,0)');
    c.fillStyle = halo;
    c.shadowColor = 'rgba(36,139,255,.72)';
    c.shadowBlur = 18 / scale;
    c.beginPath();
    c.ellipse(cx, auraY, auraX, auraH, 0, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = '#07101a';
    c.lineWidth = 7 / scale;
    c.beginPath();
    c.ellipse(cx, foot - 1 / scale, rx, 4 / scale, 0, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = col;
    c.lineWidth = 3 / scale;
    c.beginPath();
    c.ellipse(cx, foot - 1 / scale, rx, 4 / scale, 0, 0, Math.PI * 2);
    c.stroke();
  }
  if (im && im.complete && im.naturalWidth) {
    let h = heroH,
      w = h * im.naturalWidth / im.naturalHeight,
      dx = cx - w / 2,
      dy = cy - h;
    if (active) {
      let pad = 4 / scale,
        rim = hero97Rim(im, col);
      c.globalAlpha = .94;
      c.shadowColor = col;
      c.shadowBlur = 13 / scale;
      c.drawImage(rim, dx - pad, dy - pad, w + pad * 2, h + pad * 2);
      c.shadowBlur = 0;
      c.globalAlpha = 1;
      c.filter = 'brightness(1.18) contrast(1.08) saturate(1.28)';
      c.drawImage(im, dx, dy, w, h);
      c.filter = 'none';
    } else {
      c.filter = 'drop-shadow(0 0 2px #090819)';
      c.drawImage(im, dx, dy, w, h);
      c.filter = 'none';
    }
  } else if (active) {
    let size = heroH * 24 / 23;
    c.shadowColor = col;
    c.shadowBlur = 15 / scale;
    pixelB('hero_' + (q.hero || 'merc'), cx, cy - heroH * 11 / 23, size, m.dir === 'left');
    c.shadowBlur = 0;
  } else city97Pic(['person', 'person2', 'person3', 'person4'][slots.indexOf(t)], a + 35, b + 42, 26, 44);
  if (active) {
    let bw = 48 / scale,
      bh = 22 / scale,
      top = cy - heroH - bh - 5 / scale;
    c.fillStyle = '#080914';
    c.fillRect(cx - bw / 2, top, bw, bh);
    c.strokeStyle = col;
    c.lineWidth = 2 / scale;
    c.strokeRect(cx - bw / 2 + 1 / scale, top + 1 / scale, bw - 2 / scale, bh - 2 / scale);
    c.fillStyle = '#eaffff';
    c.font = 'bold ' + 15 / scale + 'px monospace';
    c.textAlign = 'center';
    c.fillText('ТЫ', cx, top + bh * .72);
    c.textAlign = 'left';
  }
  c.restore();
}
function district97(x, y) {
  return (x >= 24 ? 1 : 0) + (y >= 24 ? 2 : 0);
}
const district97Images = [];
for (let d = 0; d < 4; d++) for (let i = 0; i < 6; i++) lazy266(district97Images, d * 6 + i, 'assets/district_' + d + '_' + i + '.png');
function district97Pic(x, y, n, a, b) {
  let im = district97Images[district97(x, y) * 6 + n % 6];
  if (!im || !im.complete || !im.naturalWidth) return false;
  let scale = Math.min(96 / im.naturalWidth, 132 / im.naturalHeight),
    w = im.naturalWidth * scale,
    h = im.naturalHeight * scale;
  c.drawImage(im, a + 48 - w / 2, b + 90 - h, w, h);
  return true;
}
(function () {
  var v = document.createElement('div');
  v.id = 'neonBuildVersion';
  v.style.cssText = 'position:fixed;right:8px;top:5px;z-index:2147483647;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background:#10091d;color:#ff9cdb;border:1px solid #a74b85;border-radius:4px;padding:4px 7px;font:bold 12px monospace';
  v.textContent = 'ELIZARIS v' + VERSION;
  document.body.appendChild(v);
})();
(function () {
  const button = document.createElement('button');
  button.textContent = 'Тест квартала 0.98.10';
  $('eliz-labs').appendChild(button);
  button.onclick = function () {
    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#10091d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px';
    document.body.appendChild(panel);
    const controls = document.createElement('div');
    panel.appendChild(controls);
    const cv = document.createElement('canvas');
    cv.width = 1672;
    cv.height = 941;
    cv.style.cssText = 'max-width:100%;max-height:80vh;object-fit:contain';
    panel.appendChild(cv);
    const ctx = cv.getContext('2d');
    const bg = document.createElement('canvas');
    bg.width = 1672;
    bg.height = 941;
    const bc = bg.getContext('2d');
    const im = new Image();
    let x = 854,
      y = 302,
      dir = 'right',
      ready = false,
      grid = false;
    const hero = new Image();
    hero.src = 'assets/hero_' + Object.keys(heroes)[0] + '_right_1.png';
    const fx = document.createElement('canvas');
    fx.width = 1672;
    fx.height = 941;
    fx.style.cssText = 'position:fixed;pointer-events:none;z-index:1000000';
    panel.appendChild(fx);
    const fc = fx.getContext('2d');
    const signs = [[18, 49, 145, 44], [225, 30, 105, 70], [568, 10, 178, 57], [755, 427, 132, 52], [1250, 8, 255, 112], [1435, 495, 155, 115], [1430, 634, 160, 50], [165, 546, 158, 105]];
    function effects() {
      if (!ready) return;
      let r = cv.getBoundingClientRect();
      fx.style.left = r.left + 'px';
      fx.style.top = r.top + 'px';
      fx.style.width = r.width + 'px';
      fx.style.height = r.height + 'px';
      fc.clearRect(0, 0, 1672, 941);
      let t = performance.now() / 1000;
      signs.forEach((s, i) => {
        let [a, b, w, h] = s;
        let pulse = (Math.sin(t * 2 + i * 2) + 1) / 2;
        fc.fillStyle = 'rgba(15,5,25,' + (0.05 + pulse * .10) + ')';
        if ((Math.floor(t * 4) + i * 13) % 37 === 0) fc.fillStyle = 'rgba(12,5,20,.65)';
        fc.fillRect(a, b, w, h);
      });
      for (let i = 0; i < 2; i++) {
        let a = [440, 1330][i],
          b = [319, 790][i];
        let glow = fc.createRadialGradient(a, b, 2, a, b, 36);
        glow.addColorStop(0, 'rgba(255,150,35,' + (.14 + .10 * Math.sin(t * 5 + i)) + ')');
        glow.addColorStop(1, 'rgba(255,80,0,0)');
        fc.fillStyle = glow;
        fc.fillRect(a - 36, b - 36, 72, 72);
      }
    }
    const fxTimer = setInterval(effects, 160);
    function allowed(a, b) {
      return a > 20 && a < 1650 && b > 25 && b < 915 && (b >= 205 && b <= 375 || a >= 790 && a <= 880 || a >= 35 && a <= 105);
    }
    function paint() {
      if (!ready) return;
      ctx.drawImage(bg, 0, 0);
      if (grid) {
        ctx.fillStyle = '#00ffff35';
        for (let j = 30; j < 941; j += 24) for (let i = 30; i < 1672; i += 24) if (allowed(i, j)) ctx.fillRect(i - 10, j - 10, 20, 20);
      }
      ctx.strokeStyle = '#54eaff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y, 19, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (hero.naturalWidth) {
        let h = 88,
          w = h * hero.naturalWidth / hero.naturalHeight;
        ctx.drawImage(hero, x - w / 2, y - h, w, h);
      } else {
        ctx.fillStyle = '#54eaff';
        ctx.fillRect(x - 6, y - 35, 12, 30);
      }
    }
    function move(dx, dy) {
      let a = x + dx * 24,
        b = y + dy * 24;
      if (allowed(a, b)) {
        x = a;
        y = b;
        if (dx) {
          dir = dx < 0 ? 'left' : 'right';
          hero.src = 'assets/hero_' + Object.keys(heroes)[0] + '_' + dir + '_1.png';
        }
        paint();
      }
    }
    function btn(t, f) {
      const b = document.createElement('button');
      b.textContent = t;
      b.onclick = f;
      controls.appendChild(b);
    }
    function key(e) {
      let m = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0]
      }[e.key];
      if (m) {
        e.preventDefault();
        move(...m);
      }
    }
    btn('↑', () => move(0, -1));
    btn('↓', () => move(0, 1));
    btn('←', () => move(-1, 0));
    btn('→', () => move(1, 0));
    btn('Проходимость', () => {
      grid = !grid;
      paint();
    });
    btn('Выход', () => {
      clearInterval(fxTimer);
      window.removeEventListener('keydown', key);
      panel.remove();
    });
    window.addEventListener('keydown', key);
    hero.onload = paint;
    im.onload = () => {
      bc.drawImage(im, 0, 0); /* road texture patch replaces baked player */
      bc.drawImage(im, 950, 222, 90, 105, 808, 222, 90, 105);
      ready = true;
      paint();
    };
    im.onerror = () => {
      controls.append('Ошибка загрузки квартала');
    };
    im.src = 'assets/a981877541873593d0091334.webp';
  };
})();
(function () {
  const button = document.createElement('button');
  button.textContent = 'Тест города 0.99.4';
  $('eliz-labs').appendChild(button);
  button.onclick = function () {
    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#10091d;display:flex;flex-direction:column;align-items:center;color:white';
    document.body.appendChild(panel);
    const bar = document.createElement('div'),
      info = document.createElement('div'),
      stage = document.createElement('div');
    panel.append(bar, info, stage);
    stage.style.cssText = 'position:relative;width:min(100vw,144vh);aspect-ratio:1300/740;overflow:hidden;background:#10091d';
    const world = document.createElement('div');
    world.style.cssText = 'position:absolute;inset:0;will-change:transform';
    stage.append(world);
    world.style.display = 'none';
    const canvas = document.createElement('canvas');
    canvas.width = 1300;
    canvas.height = 740;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    stage.append(canvas);
    const cx = canvas.getContext('2d', {
      alpha: false
    });
    const backgrounds = [];
    const sources = [sharedImageData[0], sharedImageData[1], sharedImageData[2], sharedImageData[3]];
    const widths = [1672, 1671, 1670, 1670],
      offsets = [0];
    widths.forEach(w => offsets.push(offsets[offsets.length - 1] + w));
    const names = ['Центр', 'Промзона', 'Трущобы', 'Жилой район'];
    let ready = 0;
    sources.forEach((src, k) => {
      let im = new Image();
      im.style.cssText = 'position:absolute;left:' + offsets[k] / 13 + '%;top:-13.5135%;width:' + widths[k] / 13 + '%;height:auto;max-width:none';
      im.onload = () => {
        ready++;
        lastPaint = "";
        status();
      };
      im.src = src;
      backgrounds.push(im);
    });
    const hero = document.createElement('img');
    hero.style.cssText = 'position:absolute;width:6.154%;height:10.81%;object-fit:contain;pointer-events:none;image-rendering:pixelated;z-index:3';
    stage.append(hero);
    const ring = document.createElement('div');
    ring.style.cssText = 'position:absolute;width:2.9%;height:1.6%;border:2px solid #54eaff;border-radius:50%;pointer-events:none;z-index:2;box-sizing:border-box';
    stage.append(ring);
    ring.style.display = 'none';
    const frames = [[sharedImageData[4], sharedImageData[5], sharedImageData[6], sharedImageData[7]], [sharedImageData[8], sharedImageData[9], sharedImageData[10], sharedImageData[11]], [sharedImageData[12], sharedImageData[13], sharedImageData[14], sharedImageData[15]], [sharedImageData[16], sharedImageData[17], sharedImageData[18], sharedImageData[19]]];
    const sprites = frames.map(row => row.map(src => {
      let i = new Image();
      i.onload = () => {
        lastPaint = "";
      };
      i.src = src;
      i.style.cssText = hero.style.cssText + ';display:none';
      return i;
    }));
    hero.style.display = 'none';
    let active = null;
    let x = 800,
      y = 455,
      px = x,
      py = y,
      cam = 150,
      kind = 0,
      dir = 1,
      credits = 2000,
      hp = 10,
      day = 1,
      steps = 0,
      heat = 10,
      closed = false,
      raf = 0,
      started = 0,
      fromX = x,
      fromY = y,
      modal = null,
      quality = true,
      draws = 0,
      stamp = performance.now(),
      fps = 0,
      frameKey = '',
      lastStatus = '';
    const points = [{
      k: 0,
      u: 1280,
      y: 415,
      type: 'Казино'
    }, {
      k: 0,
      u: 350,
      y: 510,
      type: 'Бар'
    }, {
      k: 0,
      u: 660,
      y: 510,
      type: 'Магазин'
    }, {
      k: 2,
      u: 220,
      y: 415,
      type: 'Ломбард'
    }, {
      k: 3,
      u: 990,
      y: 415,
      type: 'Клиника'
    }, {
      k: 1,
      u: 1100,
      y: 510,
      type: 'Убежище'
    }];
    for (let k = 0; k < 4; k++) {
      points.push({
        k,
        u: 220,
        y: 465,
        type: 'Такси'
      }, {
        k,
        u: 1450,
        y: 505,
        type: 'Мусор'
      }, {
        k,
        u: 1050,
        y: 415,
        type: k === 3 ? 'Звери' : 'Банда'
      });
    }
    points.forEach(p => {
      p.x = offsets[p.k] + p.u;
      p.used = false;
    });
    const markers = points.map(() => ({
      style: {}
    }));
    const near = () => points.filter(p => !p.used).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    function zone(a) {
      return widths.findIndex((w, k) => a < offsets[k + 1]) < 0 ? 3 : widths.findIndex((w, k) => a < offsets[k + 1]);
    }
    function status() {
      let t = names[zone(x)] + ' | ' + credits + ' кр. | жизни ' + hp + ' | день ' + day + ' | полиция ' + heat + '% | ресурсы ' + ready + '/4 | кадры движения ' + fps;
      if (t !== lastStatus) {
        info.textContent = t;
        lastStatus = t;
      }
    }
    const casinoArt = sharedImageData[20];
    let warmed = false,
      effect = true,
      policeCar = null,
      inventory = 0;
    let lastFrame = 0,
      slow = 0,
      maxGap = 0,
      low = false,
      held = {},
      testStart = 0,
      testCount = 0,
      testSlow = 0,
      testMax = 0,
      lastPaint = '',
      lastHud = 0,
      acc = 0;
    function render(now) {
      if (closed) return;
      let gap = lastFrame ? now - lastFrame : 16.7;
      lastFrame = now;
      if (testStart) {
        testCount++;
        if (gap > 50) testSlow++;
        testMax = Math.max(testMax, gap);
        if (now - testStart >= 10000) {
          testStart = 0;
          info.textContent = 'Тест: ' + (testCount / 10).toFixed(1) + ' FPS | >50 мс: ' + testSlow + ' | максимум ' + Math.round(testMax) + ' мс';
          lastHud = now + 5000;
        }
      }
      let dt = Math.min(gap, 50) / 1000;
      let dx = (held.ArrowRight ? 1 : 0) - (held.ArrowLeft ? 1 : 0),
        dy = (held.ArrowDown ? 1 : 0) - (held.ArrowUp ? 1 : 0);
      if (testStart && !modal) {
        dx = Math.floor((now - testStart) / 2000) % 2 ? -1 : 1;
        dy = 0;
      }
      if ((dx || dy) && !modal && !policeCar && warmed) {
        let norm = Math.hypot(dx, dy);
        x = Math.max(20, Math.min(offsets[4] - 20, x + dx / norm * 115 * dt));
        y = Math.max(415, Math.min(510, y + dy / norm * 115 * dt));
        if (dx) dir = dx > 0 ? 1 : -1;
      }
      let dist = Math.hypot(x - px, y - py);
      let moving = dist > .5;
      if (moving) {
        let f = Math.min(1, dt * 14);
        px += (x - px) * f;
        py += (y - py) * f;
      } else {
        px = x;
        py = y;
      }
      cam = Math.round(Math.max(0, Math.min(offsets[4] - 1300, px - 650)));
      let n = moving ? Math.floor(now / 120) % 4 : 0;
      let key = [cam, Math.round(px), Math.round(py), kind, n, dir, ready, effect ? Math.floor(now / 160) : 0, policeCar ? Math.floor(now / 40) : 0].join(':');
      if (key !== lastPaint) {
        lastPaint = key;
        cx.fillStyle = '#10091d';
        cx.fillRect(0, 0, 1300, 740);
        backgrounds.forEach((im, k) => {
          let l = Math.max(cam, offsets[k]),
            r = Math.min(cam + 1300, offsets[k + 1]);
          if (r > l && im.naturalWidth) {
            let scale = im.naturalWidth / widths[k];
            cx.drawImage(im, (l - offsets[k]) * scale, 100 * scale, (r - l) * scale, Math.min(740 * scale, im.naturalHeight - 100 * scale), l - cam, 0, r - l, Math.min(740, im.naturalHeight / scale - 100));
          }
        });
        if (effect) {
          let signs = [[1280, 150, 100], [650, 690, 70], [220, 160, 70], [990, 230, 65]];
          for (let k = 0; k < 4; k++) {
            let [a, b, r] = signs[k],
              u = offsets[k] + a - cam,
              v = b - 100;
            if (u < -r || u > 1300 + r) continue;
            let glow = cx.createRadialGradient(u, v, 0, u, v, r);
            glow.addColorStop(0, 'rgba(255,60,150,' + (.08 + .07 * Math.sin(now / 350 + k)) + ')');
            glow.addColorStop(1, 'rgba(255,60,150,0)');
            cx.fillStyle = glow;
            cx.fillRect(u - r, v - r, r * 2, r * 2);
          }
        }
        for (let p of points) {
          let u = p.x - cam,
            v = p.y - 100;
          if (p.used || u < -60 || u > 1360) continue;
          if (p.type === 'Мусор') {
            cx.fillStyle = '#263e36';
            cx.fillRect(u - 13, v - 18, 26, 18);
            cx.fillStyle = '#668277';
            cx.fillRect(u - 15, v - 21, 30, 5);
            cx.fillStyle = '#97865f';
            cx.fillRect(u + 10, v - 8, 8, 7);
          }
          if (p.type === 'Банда' || p.type === 'Звери') {
            let im = sprites[0][0];
            if (im.naturalWidth) {
              for (let j = 0; j < 2; j++) cx.drawImage(im, u - 30 + j * 28, v - 48, 25, 48);
            }
          }
          if (p.type === 'Такси') {
            cx.fillStyle = '#d9a51b';
            cx.fillRect(u - 36, v - 16, 72, 24);
            cx.fillStyle = '#25253b';
            cx.fillRect(u - 19, v - 14, 38, 19);
            cx.fillStyle = '#ffe675';
            cx.fillRect(u - 9, v - 20, 18, 6);
            cx.fillStyle = '#111';
            cx.fillRect(u - 25, v + 6, 12, 5);
            cx.fillRect(u + 15, v + 6, 12, 5);
          }
        }
        if (policeCar) {
          let t = Math.min(1, (now - policeCar.start) / 1600),
            u = policeCar.x - cam + (1 - t) * 260,
            v = policeCar.y - 100;
          cx.fillStyle = '#111';
          cx.fillRect(u - 30, v + 12, 15, 9);
          cx.fillRect(u + 18, v + 12, 15, 9);
          cx.fillStyle = '#dce2e8';
          cx.fillRect(u - 42, v - 15, 84, 30);
          cx.fillStyle = '#28374d';
          cx.fillRect(u - 23, v - 20, 46, 34);
          cx.fillStyle = '#3569b2';
          cx.fillRect(u - 42, v + 2, 84, 5);
          cx.fillStyle = '#fff2ba';
          cx.fillRect(u - 42, v - 10, 5, 8);
          cx.fillRect(u + 37, v - 10, 5, 8);
          cx.fillStyle = Math.floor(now / 180) % 2 ? '#ff3355' : '#3388ff';
          cx.fillRect(u - 10, v - 20, 20, 7);
          if (t === 1 && !modal) {
            policeCar = null;
            police(true);
          }
        }
        let u = Math.round(px - cam),
          v = Math.round(py - 100);
        cx.strokeStyle = '#54eaff';
        cx.lineWidth = 2;
        cx.beginPath();
        cx.ellipse(u, v, 19, 6, 0, 0, Math.PI * 2);
        cx.stroke();
        let im = sprites[kind][n];
        if (im.naturalWidth) {
          let h = 80,
            w = h * im.naturalWidth / im.naturalHeight;
          cx.save();
          cx.translate(u, v);
          cx.scale(dir, 1);
          cx.drawImage(im, -w / 2, -h, w, h);
          cx.restore();
        }
      }
      draws++;
      if (now - stamp >= 1000) {
        fps = Math.round(draws * 1000 / (now - stamp));
        draws = 0;
        stamp = now;
        if (now > lastHud && !testStart) status();
      }
      raf = requestAnimationFrame(render);
    }
    function repaint() {
      lastPaint = '';
      if (!raf) raf = requestAnimationFrame(render);
    }
    function move(dx, dy) {
      if (modal || hp <= 0 || !warmed || policeCar) return;
      x = Math.max(20, Math.min(offsets[4] - 20, x + dx * 20));
      y = Math.max(415, Math.min(510, y + dy * 20));
      if (dx) dir = dx;
      steps++;
      repaint();
    }
    function dialog(title, body, actions) {
      if (modal) modal.remove();
      modal = document.createElement('div');
      modal.style.cssText = 'position:absolute;inset:0;z-index:10;background:radial-gradient(ellipse at 50% 20%,#472044,#10091d 75%);border:2px solid #e75eb9;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;padding:20px;text-align:center';
      stage.append(modal);
      if (title === 'Казино' || title === 'Рулетка') {
        modal.style.backgroundImage = 'linear-gradient(#10091d55,#10091ddd),url(' + casinoArt + ')';
        modal.style.backgroundSize = 'cover';
        modal.style.backgroundPosition = 'center';
      }
      let h = document.createElement('h2');
      h.textContent = title;
      let p = document.createElement('p');
      p.textContent = body;
      modal.append(h, p);
      actions.concat([['Выйти', close]]).forEach(([label, fn]) => {
        let b = document.createElement('button');
        b.textContent = label;
        b.onclick = fn;
        modal.append(b);
      });
    }
    function close() {
      if (modal) modal.remove();
      modal = null;
      status();
    }
    function pay(n, fn) {
      if (credits < n) {
        dialog('Недостаточно кредитов', 'Нужно ' + n, []);
        return;
      }
      credits -= n;
      fn();
      status();
    }
    function police(arrived = false) {
      if (!arrived) {
        if (modal) return;
        if (!policeCar) policeCar = {
          x: x,
          y: y + 35,
          start: performance.now()
        };
        return;
      }
      dialog('Полиция', 'Патруль остановил героя. Тестовое событие.', [['Штраф 300', () => pay(300, () => {
        heat = 10;
        close();
      })], ['Сопротивляться (тест)', () => {
        let win = Math.random() < .5;
        if (win) credits += 300;else hp--;
        heat = 10;
        dialog(win ? 'Победа' : 'Поражение', 'Временный расчёт исхода, не тактический бой.', []);
      }]]);
    }
    function interact(p) {
      if (!p || Math.hypot(p.x - x, p.y - y) > 110) {
        dialog(p.type, 'Подойди ближе к заведению или объекту.', []);
        return;
      }
      switch (p.type) {
        case 'Мусор':
          if (p.used) return;
          p.used = true;
          repaint();
          markers[points.indexOf(p)].style.display = 'none';
          credits += 80;
          status();
          break;
        case 'Звери':
        case 'Банда':
          if (p.used) return;
          dialog('Банда', 'Тест столкновения с противником.', [['Атаковать (тест)', () => {
            p.used = true;
            repaint();
            markers[points.indexOf(p)].style.display = 'none';
            credits += 350;
            heat += 1;
            close();
            if (Math.random() * 100 < heat) police();
          }]]);
          break;
        case 'Магазин':
          dialog('Магазин', 'Тест покупки расходника.', [['Аптечка 150', () => pay(150, () => {
            inventory++;
            dialog('Куплено', 'Аптечек в инвентаре: ' + inventory, []);
          })]]);
          break;
        case 'Бар':
          dialog('Бар', 'Отдых и лечение в тестовом режиме.', [['Отдых 200', () => pay(200, () => dialog('Бар', 'Отдых оплачен.', []))]]);
          break;
        case 'Убежище':
          dialog('Убежище', 'Тестовый штаб. Бесплатный отдых.', [['Отдохнуть', () => dialog('Убежище', 'Отдых завершён.', [])]]);
          break;
        case 'Ломбард':
          dialog('Ломбард', 'Продажа аптечки за 75 кредитов.', [['Продать аптечку', () => {
            if (inventory > 0) {
              inventory--;
              credits += 75;
              close();
            } else dialog('Ломбард', 'Нет аптечек.', []);
          }]]);
          break;
        case 'Клиника':
          dialog('Клиника', 'В основной игре здесь лечатся бойцы.', []);
          break;
        case 'Казино':
          dialog('Казино', 'Тест европейской рулетки. Ставка 100 на красное.', [['Крутить', () => pay(100, () => {
            let n = Math.floor(Math.random() * 37),
              red = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(n);
            if (red) credits += 200;
            dialog('Рулетка', 'Выпало ' + n + ' — ' + (red ? 'выигрыш' : 'проигрыш'), []);
          })]]);
          break;
        case 'Такси':
          dialog('Такси', 'Тест поездки между районами.', names.map((n, k) => [n + ' · ' + (150 + 100 * Math.abs(k - zone(x))), () => pay(150 + 100 * Math.abs(k - zone(x)), () => {
            jump(k);
            close();
          })]));
          break;
      }
    }
    function jump(k) {
      x = offsets[k] + 800;
      y = 455;
      fromX = px = x;
      fromY = py = y;
      started = -10000;
      repaint();
    }
    function btn(t, f) {
      let b = document.createElement('button');
      b.textContent = t;
      b.onclick = f;
      bar.append(b);
    }
    function key(e) {
      let m = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0]
      }[e.key];
      if (m) {
        e.preventDefault();
        held[e.key] = true;
      }
      if (e.key === 'Enter' && !modal) {
        let p = near();
        interact(p);
      }
    }
    btn('↑', () => move(0, -1));
    btn('↓', () => move(0, 1));
    btn('←', () => move(-1, 0));
    btn('→', () => move(1, 0));
    btn('Герой', () => {
      kind = (kind + 1) % 4;
      repaint();
    });
    btn('Район', () => jump((zone(x) + 1) % 4));
    btn('Полиция: тест', () => police());
    btn('Следующий день', () => {
      day++;
      repaint();
      points.forEach((p, i) => {
        p.used = false;
        markers[i].style.display = '';
      });
      status();
    });
    btn('Взаимодействие', () => {
      if (!modal) {
        let p = near();
        if (p) interact(p);
      }
    });
    btn('Эффекты', () => {
      effect = !effect;
      repaint();
    });
    btn('Инвентарь', () => dialog('Инвентарь', 'Аптечки: ' + inventory, []));
    btn('Тест FPS 10 сек', () => {
      testStart = performance.now();
      testCount = testSlow = testMax = 0;
      lastFrame = 0;
    });
    btn('Выход', () => {
      closed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      panel.remove();
    });
    function up(e) {
      delete held[e.key];
    }
    function blur() {
      held = {};
    }
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    const loading = document.createElement('div');
    loading.style.cssText = 'position:absolute;inset:0;z-index:30;background:#10091d;display:grid;place-content:center;text-align:center;color:#ff8bd8;font-size:24px';
    stage.append(loading);
    let done = 0;
    const all = backgrounds.concat(...sprites);
    loading.textContent = 'NEONMAP · подготовка 0/' + all.length;
    const warm = document.createElement('canvas');
    warm.width = warm.height = 96;
    const wc = warm.getContext('2d');
    Promise.all(all.map(async im => {
      try {
        if (im.decode) await im.decode();else if (!im.complete) await new Promise((res, rej) => {
          im.addEventListener('load', res, {
            once: true
          });
          im.addEventListener('error', rej, {
            once: true
          });
        });
        if (im.naturalWidth) wc.drawImage(im, 0, 0, 96, 96);
      } catch (e) {}
      done++;
      loading.textContent = 'NEONMAP · подготовка ' + done + '/' + all.length;
    })).then(() => {
      if (closed) return;
      warmed = true;
      loading.remove();
      lastFrame = 0;
      repaint();
      status();
    });
  };
})();
;
window.modules230.add("labs");
