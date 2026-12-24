const interact200 = interact;
function nearTaxi200(p) {
  return !!p && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([x, y]) => taxiSpot100(p.x + x, p.y + y));
}
interact = function () {
  if (g && g.started && g.turn === mySlot && !g.battle && !g[mySlot].police && nearTaxi200(g[mySlot])) return taxiMenu();
  return interact200();
};
const rosterCache2339 = new WeakMap();
function roster200(root, records) {
  if (!root) return;
  const rows = records.filter(rec => types[rec.k]);
  const signature = JSON.stringify(rows.map(rec => [rec.k, rec.hp]));
  // The phone receives room changes continuously, especially during bot turns.
  // Reuse the strip when the actual roster did not change, preserving swipe position.
  if (rosterCache2339.get(root) === signature && root.children.length === rows.length) return;
  const left = root.scrollLeft;
  const d = root.ownerDocument;
  const cards = [];
  for (const rec of rows) {
    const t = types[rec.k];
    const b = d.createElement('button'),
      im = d.createElement('img'),
      bar = d.createElement('i'),
      fill = d.createElement('b'),
      n = d.createElement('small');
    const ratio = Math.max(0, Math.min(1, rec.hp / t[2]));
    b.type = 'button';
    b.className = 'rosterCard2339';
    b.dataset.health = ratio >= 1 ? 'full' : ratio <= 1 / 3 ? 'critical' : 'wounded';
    b.title = t[0] + ' · ' + rec.hp + '/' + t[2] + ' HP';
    b.setAttribute('aria-label', b.title);
    im.alt = '';
    im.draggable = false;
    im.onerror = () => {
      im.onerror = null;
      im.hidden = true;
      const alt = d.createElement('strong');
      alt.textContent = t[0];
      im.after(alt);
    };
    const artKey = art96[rec.k] ? rec.k : aliases96[rec.k] || rec.k;
    const src = art96[artKey] || figure96[artKey];
    fill.style.width = 100 * ratio + '%';
    bar.setAttribute('aria-hidden', 'true');
    bar.append(fill);
    n.textContent = rec.hp + '/' + t[2];
    b.append(im, bar, n);
    if (src) im.src = src; else im.onerror();
    b.onclick = mercs;
    cards.push(b);
  }
  root.replaceChildren(...cards);
  rosterCache2339.set(root, signature);
  root.scrollLeft = left;
}
uiRoster96 = function () {
  if (g && mySlot && g[mySlot]) {
    roster200($('uiRoster'), healthRecords(g[mySlot]));
    const b = $('pad').querySelector('.joy button[onclick="interact()"]');
    if (b) {
      const taxi = nearTaxi200(g[mySlot]);
      b.textContent = taxi ? 'TAXI' : 'E';
      b.title = taxi ? 'Вызвать такси' : 'Взаимодействовать';
    }
  }
};
const preview200 = syncPhonePreview104;
syncPhonePreview104 = function () {
  preview200();
  try {
    const d = $('phone-controller-frame104')?.contentDocument;
    if (d && phonePreviewState104 === 'walk') {
      const p = d.getElementById('pad');
      p.style.setProperty('display', 'grid', 'important');
      roster200(d.getElementById('uiRoster'), ['bandit', 'tank', 'sniper', 'boss', 'scientist', 'rat'].map(k => ({
        k,
        hp: types[k][2]
      })));
      d.body.classList.remove('device-pc');
    } else if (d) {
      d.getElementById('pad').style.removeProperty('display');
    }
  } catch (e) {}
};
const mode200 = $('device-mode-pad104');
if (mode200?.parentElement) $('citySettings200').append(mode200.parentElement);
;
function reserve214(doc, root, keys, selected) {
  Array.from(root.children).forEach((btn, i) => {
    let k = keys[i];
    if (!types[k]) return;
    btn.classList.add('b214reserve');
    btn.classList.toggle('selected', i === selected);
    let img = doc.createElement('img');
    img.src = art96[aliases96[k] || k] || art96[k] || art96.wolf;
    img.alt = '';
    let span = doc.createElement('span'),
      name = doc.createElement('b'),
      cost = doc.createElement('small');
    name.textContent = types[k][0];
    cost.textContent = '⚡ ' + types[k][3];
    span.append(name, cost);
    btn.replaceChildren(img, span);
  });
}
battleHud210 = function (doc, u, round, energy, own) {
  let root = doc.getElementById('battleinfo');
  if (!root || !u || !types[u.k]) return;
  root.replaceChildren();
  let data = [[own ? '»' : '⌛', '', own ? 'ВАШ ХОД' : 'ХОД СОПЕРНИКА'], ['▦', 'РАУНД', round], ['ϟ', 'ЭНЕРГИЯ', energy + '/10'], ['', types[u.k][0], '⚔ ' + (u.id === 'preview' ? types[u.k][1] : atk(u)) + '  ♥ ' + u.hp]];
  data.forEach(([symbol, label, value], i) => {
    let chip = doc.createElement('div');
    chip.className = 'b210chip';
    let icon = doc.createElement(i === 3 ? 'img' : 'span');
    if (i === 3) {
      icon.className = 'b214portrait';
      icon.src = art96[aliases96[u.k] || u.k] || art96.wolf;
      icon.alt = '';
    } else {
      icon.className = 'b214icon';
      icon.textContent = symbol;
      if (i === 2) icon.style.color = '#ffcf32';
      if (i === 0) icon.style.color = '#59edff';
    }
    let stack = doc.createElement('div');
    stack.className = 'b214label' + (i === 2 ? ' b214energylabel' : '');
    let small = doc.createElement('small'),
      big = doc.createElement('b');
    small.textContent = label;
    big.textContent = value;
    if (label) stack.append(small);
    stack.append(big);
    if (i === 2) {
      let bar = doc.createElement('div');
      bar.className = 'b214energy';
      for (let j = 0; j < 10; j++) {
        let seg = doc.createElement('i');
        if (j < energy) seg.className = 'on';
        bar.append(seg);
      }
      stack.append(bar);
    }
    chip.append(icon, stack);
    root.append(chip);
  });
};
function floor214(doc, preview) {
  let svg = doc.getElementById('hexphone');
  if (!svg) return;
  let groups = Array.from(svg.children).filter(n => n.tagName.toLowerCase() === 'g' && n.querySelector(':scope > polygon'));
  if (preview) {
    Array.from(svg.children).filter(n => n.tagName.toLowerCase() === 'g' && !n.querySelector(':scope > polygon')).forEach(n => n.remove());
  }
  groups.forEach((group, i) => {
    let p = group.querySelector(':scope > polygon'),
      x = i % 15;
    let color = p.getAttribute('fill');
    let idle = preview || color === '#231b35';
    if (idle) {
      p.setAttribute('fill', x < 7 ? '#12627a' : x > 7 ? '#7b2456' : '#59402d');
      p.setAttribute('fill-opacity', '.22');
    } else {
      p.setAttribute('fill-opacity', color === '#555' ? '.95' : '.68');
    }
    if (preview && !group.classList.contains('occupied') || !preview && p.getAttribute('stroke') === '#80557c') {
      p.setAttribute('stroke', x === 7 ? '#d9ad52' : x < 7 ? '#389bb5' : '#ac427e');
      p.setAttribute('stroke-opacity', '.78');
    }
    p.setAttribute('stroke-width', '1');
  });
}
const render214 = battleRender;
battleRender = function () {
  render214();
  if (document.body.classList.contains('battle-sandbox') || !$('pad').classList.contains('fighting') || !g?.battle) return;
  let b = g.battle,
    defender = b.pvp === mySlot;
  reserve214(document, $('reserves'), ((defender ? b.enemyReserve : b.reserve) || '').split(','), selectedReserve);
  floor214(document, false);
};
const preview214 = fillPhonePreviewBattle104;
fillPhonePreviewBattle104 = function (doc) {
  preview214(doc);
  let root = doc.getElementById('reserves');
  reserve214(doc, root, ['bandit', 'sniper', 'brute', 'drone'], 0);
  floor214(doc, true);
};
;
function hud204(doc) {
  const st = doc.getElementById('stats');
  if (!st) return;
  let hud = doc.getElementById('hud204');
  if (!hud) {
    hud = doc.createElement('div');
    hud.id = 'hud204';
    st.after(hud);
  }
  const raw = st.textContent.trim();
  if (hud.dataset.raw === raw) return;
  hud.dataset.raw = raw;
  const bits = raw.split(/\s*[|·]\s*/);
  const names = ['ДЕНЬ', 'КРЕДИТЫ', 'УРОВЕНЬ', 'ШАГИ'];
  const vals = [bits[1]?.replace(/день/i, '').trim(), bits[3]?.replace('¢', '').trim(), bits[4]?.replace(/ур\./i, '').trim(), bits[5]?.replace(/шагов/i, '').trim()];
  const icons = ["<svg viewBox=\"0 0 32 32\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"#ffe5f6\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"5\" y=\"7\" width=\"22\" height=\"21\" rx=\"2\" fill=\"#b52a79\"/><path d=\"M5 13h22M10 4v7M22 4v7M10 18h3m5 0h3m-11 5h3m5 0h3\"/></svg>", "<svg viewBox=\"0 0 32 32\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"#ffe5f6\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse cx=\"16\" cy=\"8\" rx=\"10\" ry=\"4\" fill=\"#ffd34e\"/><path d=\"M6 8v15c0 6 20 6 20 0V8M6 15c0 6 20 6 20 0M6 21c0 6 20 6 20 0\" fill=\"#a96a12\"/></svg>", "<svg viewBox=\"0 0 32 32\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"#ffe5f6\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M16 3l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z\" fill=\"#19a8d2\"/></svg>", "<svg viewBox=\"0 0 32 32\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" stroke=\"#ffe5f6\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M18 2L5 19h10l-1 11 13-18H17z\" fill=\"#ffcf35\"/></svg>"];
  hud.textContent = '';
  if (bits.length !== 6) {
    hud.textContent = raw;
    doc.getElementById('turnPanel211')?.remove();
    return;
  }
  for (let i = 0; i < 4; i++) {
    const el = doc.createElement('div');
    el.className = 'hudChip204';
    el.innerHTML = icons[i] + '<span><small></small><b></b></span>';
    el.querySelector('small').textContent = names[i];
    el.querySelector('b').textContent = vals[i];
    if (vals[i]?.length > 5) {
      el.classList.add('wide264');
      el.querySelector('b').classList.add('long264');
    }
    hud.append(el);
  }
  let turn = doc.getElementById('turnPanel211');
  if (!turn) {
    turn = doc.createElement('div');
    turn.id = 'turnPanel211';
    doc.getElementById('pad').append(turn);
  }
  turn.textContent = bits[0] + ' · ' + bits[2];
  turn.style.setProperty('--turn-color', /красн/i.test(bits[0]) ? '#ff667d' : /зел[её]н/i.test(bits[0]) ? '#72ff9b' : /ж[её]лт/i.test(bits[0]) ? '#ffe06b' : '#62e9ff');
}
const st204 = document.getElementById('stats');
if (st204) {
  new MutationObserver(() => hud204(document)).observe(st204, {
    childList: true,
    characterData: true,
    subtree: true
  });
  hud204(document);
}
const sync204 = syncPhonePreview104;
syncPhonePreview104 = function () {
  sync204();
  const d = document.getElementById('phone-controller-frame104')?.contentDocument;
  if (d) hud204(d);
};
;
const roster2010 = uiRoster96;
uiRoster96 = function () {
  roster2010();
  const b = $('pad')?.querySelector('.joy button[onclick="interact()"]');
  if (!b) return;
  const p = g && mySlot && g[mySlot];
  const ready = !!(p && g.started && g.turn === mySlot && !g.battle && !p.police && (nearTaxi200(p) || nearPlace(p, 'casino') || nearPlace(p, 'hideout') || nearPlace(p, 'blackmarket') || nearPlace(p, 'hospital') || nearBar(p) || nearShop(p)));
  b.classList.toggle('ready2010', ready);
};
;
function closeWolf210() {
  const p = $('wolf-choice210');
  if (p) p.hidden = true;
}
function choiceShell211(doc, p, title, desc) {
  p.hidden = false;
  p.replaceChildren();
  let box = doc.createElement('section');
  box.className = 'choice211';
  p.classList.add('abilityOverlay212');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', title);
  let h = doc.createElement('h2');
  h.textContent = title;
  let d = doc.createElement('p');
  d.textContent = desc;
  let list = doc.createElement('div');
  list.className = 'choice211list';
  box.append(h, d, list);
  p.append(box);
  return {
    box,
    list
  };
}
function choiceCard211(doc, list, k, label, detail, action, cls = '', src = '') {
  let btn = doc.createElement('button');
  btn.className = 'choice211card ' + cls;
  let img = doc.createElement('img');
  img.src = src || art96[k] || art96.wolf;
  img.alt = '';
  let name = doc.createElement('b');
  name.textContent = label;
  let sub = doc.createElement('small');
  sub.textContent = detail;
  btn.append(img, name, sub);
  btn.onclick = action;
  list.append(btn);
}
function babyPanel211(doc, targets) {
  let p = doc.getElementById('baby-choice');
  let {
    list
  } = choiceShell211(doc, p, 'МАЛЫШ', 'Выберите бойца для возврата в резерв до конца боя');
  let head = p.querySelector('h2');
  let portrait = doc.createElement('img');
  portrait.className = 'baby213portrait';
  portrait.src = art96.tank;
  portrait.alt = '';
  head.prepend(portrait);
  for (let z of targets) choiceCard211(doc, list, z.k, types[z.k][0], (z.ally ? 'СОЮЗНИК' : 'ВРАГ') + ' · ' + z.hp + ' HP', z.action, z.ally ? 'ally' : 'enemy');
}
function wolfPanel210(doc, choose) {
  let p = doc.getElementById('wolf-choice210');
  if (!p) {
    p = doc.createElement('section');
    p.id = 'wolf-choice210';
    doc.getElementById('battlepad').append(p);
  }
  let {
    box,
    list
  } = choiceShell211(doc, p, 'РОБОВОЛК', 'Выберите форму перед призывом');
  list.classList.add('wolf211');
  box.classList.add('wolfDialog212');
  choiceCard211(doc, list, 'wolfguard', 'СТРАЖ', '2 атака / 6 HP · Провокация', () => choose('guard'), 'ally', 'assets/wolf1918-581.webp');
  choiceCard211(doc, list, 'wolf', 'СТАЯ', '2 бойца · 3 атака / 3 HP каждый', () => choose('pack'), '', 'assets/wolf1918-601.webp');
  let pack = list.lastElementChild;
  let img = pack.querySelector('img');
  let pair = doc.createElement('div');
  pair.className = 'wolf213pair';
  img.replaceWith(pair);
  pair.append(img, img.cloneNode(true));
  let cancel = doc.createElement('button');
  cancel.className = 'choice211close';
  cancel.textContent = '×';
  cancel.setAttribute('aria-label', 'Отмена');
  cancel.onclick = () => choose(null);
  box.append(cancel);
  return p;
}
function wolfChoice210(x, y, i) {
  const b = g?.battle;
  if (!b) return;
  const active = b.active,
    side = g.turn === mySlot ? 'a' : 'e',
    reserve = side === 'a' ? b.reserve : b.enemyReserve;
  wolfPanel210(document, form => {
    closeWolf210();
    if (form && g?.battle?.active === active && (side === 'a' ? g.battle.reserve : g.battle.enemyReserve) === reserve) battleAction('deploy', x, y, i, form);else battleRender();
  });
}
const fill210 = fillPhonePreviewBattle104;
fillPhonePreviewBattle104 = function (doc) {
  fill210(doc);
  battleHud210(doc, {
    k: 'bandit',
    hp: 2,
    id: 'preview'
  }, 1, 3, true);
  const baby = doc.getElementById('baby-choice');
  baby.hidden = true;
  baby.replaceChildren();
  const wolf = doc.getElementById('wolf-choice210');
  if (wolf) wolf.hidden = true;
  if (phonePreviewState104 === 'baby') {
    babyPanel211(doc, ['bandit', 'sniper', 'rat', 'tiger'].map((k, i) => ({
      k,
      hp: types[k][2],
      ally: i < 2,
      action: () => baby.hidden = true
    })));
  }
  if (phonePreviewState104 === 'wolf') wolfPanel210(doc, () => {
    doc.getElementById('wolf-choice210').hidden = true;
  });
};
;
function reinforcement216(doc, preview) {
  const root = doc.getElementById('reserves'),
    pad = doc.getElementById('battlepad'),
    actions = pad?.querySelector('.battleActions212');
  if (!root || !actions || doc.body.classList.contains('battle-sandbox')) return;
  root.classList.remove('open216');
  let button = actions.querySelector('.reinforce216');
  if (!button) {
    button = doc.createElement('button');
    button.className = 'reinforce216';
    button.type = 'button';
    actions.append(button);
  }
  const cards = Array.from(root.querySelectorAll(':scope > button'));
  const available = cards.filter(b => !b.disabled).length;
  button.textContent = '＋ ПОДКРЕПЛЕНИЕ · ' + available;
  button.disabled = !available;
  button.classList.toggle('selected', !preview && selectedReserve >= 0);
  button.onclick = () => {
    if (root.classList.contains('open216')) {
      root.classList.remove('open216');
      return;
    }
    root.classList.add('open216');
  };
  let head = doc.createElement('div');
  head.className = 'reserveTitle216';
  head.textContent = 'ВЫБЕРИТЕ ПОДКРЕПЛЕНИЕ';
  let close = doc.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.onclick = () => root.classList.remove('open216');
  head.append(close);
  root.querySelector('.reserveTitle216')?.remove();
  root.prepend(head);
  cards.forEach(b => {
    const original = b.onclick;
    b.onclick = e => {
      root.classList.remove('open216');
      if (original) original.call(b, e);else if (preview) {
        cards.forEach(c => c.classList.remove('selected'));
        b.classList.add('selected');
        button.classList.add('selected');
      }
    };
  });
}
const render216 = battleRender;
battleRender = function () {
  render216();
  if ($('pad').classList.contains('fighting') && g?.battle) reinforcement216(document, false);
};
const preview216 = fillPhonePreviewBattle104;
fillPhonePreviewBattle104 = function (doc) {
  preview216(doc);
  reinforcement216(doc, true);
  if (phonePreviewState104 === 'wolf') {
    const p = doc.getElementById('wolf-choice210');
    if (p) p.hidden = false;
  }
};
function canDeploy217(b, side, x, y, index, form) {
  const r = (b[side === 'a' ? 'reserve' : 'enemyReserve'] || '').split(','),
    k = wolfForm(r[index], form);
  return !!(types[k] && !b.babyPendingId && Number.isInteger(x) && Number.isInteger(y) && (side === 'a' ? x < 2 : x > 12) && b[side === 'a' ? 'energy' : 'enemyEnergy'] >= types[k][3] && alive(b, side).length < 10 && fits(b, {
    k,
    side
  }, x, y));
}
function deploy217(v, side, x, y, index, form) {
  const b = v.battle;
  if (!canDeploy217(b, side, x, y, index, form)) return false;
  const rk = side === 'a' ? 'reserve' : 'enemyReserve',
    ik = side === 'a' ? 'reserveIds' : 'enemyIds',
    ek = side === 'a' ? 'energy' : 'enemyEnergy',
    r = b[rk].split(','),
    k = wolfForm(r[index], form),
    id = side + b.serial++,
    z = unit(k, side, x, y, id),
    n = b[ik]?.[index],
    p = v[side === 'a' ? v.turn : b.pvp];
  const record = p && Number.isInteger(n) ? healthRecords(p)[n] : null;
  if (record) {
    z.rosterIndex = n;
    z.hp = Math.min(z.hp, record.hp);
  } else z.temp = true;
  z.done = true;
  b.units[id] = z;
  b[ek] -= types[k][3];
  r.splice(index, 1);
  b[rk] = r.join(',');
  if (Array.isArray(b[ik])) b[ik].splice(index, 1);
  teamItem2334(b,z);
  enter(b, z);
  return true;
}
let fmFailedAttempt217 = -1;
function fmPlayError217(e, id) {
  if (id !== fmCC0AttemptId) return;
  if (e?.name === 'AbortError') return;
  if (e?.name === 'NotAllowedError') {
    fmBoardSet('НАЖМИТЕ ВКЛЮЧИТЬ ЗВУК', null, null, 'ОЖИДАНИЕ');
    return;
  }
  fmCC0TrackFailed(id);
}
function fmNext217(forceSequential = false) {
  const r = fmState(g);
  if (!r.on || r.playlistUrl) return;
  const next = forceSequential ? (fmCC0Index + 1) % fmCC0Playlist.length : fmChange({
    fm: {
      ...r,
      track: fmCC0Index
    }
  }, 'next').track;
  if (ref) {
    ref.transaction(v => {
      if (!v || v.save2349?.paused===true) return;
      const state = fmState(v);
      if (!state.on || state.playlistUrl || state.track !== r.track) return;
      v.fm = {
        ...state,
        track: next
      };
      return v;
    }).then(res => {
      if (res.committed && fmCC0Index !== next && fmState(g).on) fmCC0Load(next);
    }).catch(() => fmBoardSet('НЕТ СВЯЗИ', null, null, 'ПОВТОРИТЕ'));
  } else {
    if (g) g.fm = {
      ...r,
      track: next
    };
    fmCC0Load(next);
  }
}
const diag217 = globalDiagnostics;
globalDiagnostics = function () {
  const r = diag217();
  function test(name, fn) {
    try {
      const actual = fn();
      r.push({
        group: '2.1.7 — подкрепление',
        name,
        expected: true,
        actual,
        ok: actual === true
      });
    } catch (e) {
      r.push({
        group: '2.1.7 — подкрепление',
        name,
        expected: true,
        actual: String(e),
        ok: false
      });
    }
  }
  function scene(k, side = 'a', ids = true) {
    let b = {
      units: {},
      serial: 100,
      round: 1,
      energy: 10,
      enemyEnergy: 10,
      reserve: k,
      enemyReserve: k,
      events: [],
      pvp: 'red'
    };
    if (ids) {
      b.reserveIds = [0];
      b.enemyIds = [0];
    }
    return {
      turn: 'blue',
      blue: {
        roster: k
      },
      red: {
        roster: k
      },
      battle: b
    };
  }
  for (const k of Object.keys(types)) {
    test('Призыв: ' + types[k][0], () => {
      let v = scene(k),
        b = v.battle;
      return deploy217(v, 'a', 1, 5, 0, null) && !!b.units.a100 && b.reserve === '' && b.energy === 10 - types[k][3];
    });
  }
  test('Крыса без записи здоровья', () => {
    let v = scene('rat', 'a', false);
    return deploy217(v, 'a', 0, 5, 0, null) && v.battle.units.a100.hp === 1;
  });
  test('Крыса справа (PvP)', () => {
    let v = scene('rat');
    return deploy217(v, 'e', 14, 5, 0, null) && v.battle.enemyReserve === '';
  });
  test('Недостаточно энергии', () => {
    let v = scene('rat');
    v.battle.energy = 0;
    return !deploy217(v, 'a', 0, 5, 0, null) && v.battle.reserve === 'rat';
  });
  test('Занятая клетка', () => {
    let v = scene('rat');
    v.battle.units.a0 = unit('rat', 'a', 0, 5, 'a0');
    return !deploy217(v, 'a', 0, 5, 0, null);
  });
  return r;
};
const show217 = showGlobalDiagnostics;
showGlobalDiagnostics = function () {
  show217();
  const root = $('modal').querySelector('textarea')?.parentElement;
  if (!root) return;
  const b = document.createElement('button');
  b.textContent = 'Тест призыва крысы — реальный бой без комнаты';
  b.onclick = () => startBattleSandbox(['sniper', 'rat', 'rat', 'rat', 'rat', 'wolf', 'brute', 'drone']);
  root.prepend(b);
  const radio = document.createElement('button');
  radio.textContent = 'Тест радио (без комнаты)';
  radio.onclick = () => {
    const r = openPanel('Диагностика радио');
    const a = document.createElement('audio');
    a.controls = true;
    a.src = fmCC0Playlist[0].src;
    let i = 0;
    const status = document.createElement('p');
    function next() {
      i = (i + 1) % fmCC0Playlist.length;
      a.src = fmCC0Playlist[i].src;
      a.play().catch(e => status.textContent = e.message);
      status.textContent = fmCC0Playlist[i].name;
    }
    a.onended = next;
    a.onerror = () => status.textContent = 'Файл недоступен: ' + fmCC0Playlist[i].src;
    const n = document.createElement('button');
    n.textContent = 'Следующий трек';
    n.onclick = next;
    const end = document.createElement('button');
    end.textContent = 'Проверить окончание трека';
    end.onclick = () => {
      if (Number.isFinite(a.duration)) a.currentTime = Math.max(0, a.duration - 2);
    };
    r.append(a, status, n, end);
    $('modal').addEventListener('close', () => a.pause(), {
      once: true
    });
  };
  root.prepend(radio);
};
;
window.modules230.add("hud");
