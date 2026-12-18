function syncPcCityControls104() {
  const box = $('pc-city-controls104');
  if (!box) return;
  box.hidden = !(deviceMode104 === 'pc' && !!g?.started && !g?.battle && !g?.resultG);
}
let deviceMode104 = 'phone';
try {
  deviceMode104 = localStorage.getItem('elizDeviceControl') || (matchMedia('(pointer:fine)').matches ? 'pc' : 'phone');
} catch (e) {}
function setDeviceMode104(mode) {
  deviceMode104 = mode === 'pc' ? 'pc' : 'phone';
  try {
    localStorage.setItem('elizDeviceControl', deviceMode104);
  } catch (e) {}
  document.body.classList.toggle('device-pc', deviceMode104 === 'pc');
  document.querySelectorAll('[data-device-mode]').forEach(s => {
    if (s.value !== deviceMode104) s.value = deviceMode104;
  });
  const hint = $('pc-control-hint104');
  if (hint) hint.hidden = deviceMode104 !== 'pc';
  syncPhonePreview104();
  syncPcCityControls104();
}
function makeDeviceSelect104(id) {
  const label = document.createElement('label');
  label.className = 'device-mode-switch104';
  label.textContent = 'Управление ';
  const select = document.createElement('select');
  select.id = id;
  select.dataset.deviceMode = '';
  for (const [v, t] of [['phone', 'Телефон'], ['pc', 'ПК']]) {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    select.append(o);
  }
  select.value = deviceMode104;
  select.onchange = () => setDeviceMode104(select.value);
  label.append(select);
  return label;
}
// Both the home screen and the live controller can switch input without creating another room.
const homeControl104 = $('home').querySelector('.eliz-options');
if (homeControl104 && !$('device-mode-home104')) {
  const x = makeDeviceSelect104('device-mode-home104');
  homeControl104.after(x);
}
const padHeader104 = $('pad').querySelector(':scope > div:first-of-type');
if (padHeader104 && !$('device-mode-pad104')) {
  padHeader104.insertBefore(makeDeviceSelect104('device-mode-pad104'), padHeader104.firstChild);
  const hint = document.createElement('p');
  hint.id = 'pc-control-hint104';
  hint.hidden = true;
  hint.textContent = 'ПК: WASD / стрелки — движение · E / пробел — взаимодействие · Q — конец хода';
  padHeader104.insertBefore(hint, padHeader104.children[1] || null);
}
setDeviceMode104(deviceMode104);
function diagnosticAutoBattle104(teamA, teamE, seed) {
  const v = newGame(seed);
  v.started = true;
  v.turn = 'blue';
  v.members = {
    blue: 'diagnostic',
    red: 'diagnostic'
  };
  v.blue.roster = teamA.join(',');
  v.red.roster = teamE.join(',');
  const units = {},
    ca = [[1, 0], [2, 3], [1, 7], [2, 10], [3, 1], [3, 9]],
    ce = [[13, 0], [12, 3], [13, 7], [12, 10], [11, 1], [11, 9]];
  let serial = 0;
  teamA.forEach((k, i) => {
    const u = unit(k, 'a', ca[i][0], ca[i][1], 'da' + serial++);
    units[u.id] = u;
  });
  teamE.forEach((k, i) => {
    const u = unit(k, 'e', ce[i][0], ce[i][1], 'de' + serial++);
    units[u.id] = u;
  });
  v.battle = {
    key: 'auto-diagnostic',
    test: true,
    sandbox: true,
    round: 1,
    energy: 3,
    units,
    reserve: '',
    reserveIds: [],
    serial,
    log: 'Автоматическая диагностика'
  };
  Object.values(units).forEach(u => enter(v.battle, u));
  let steps = 0,
    lastRound = 1;
  advance(v);
  while (v.battle && steps < 650) {
    const b = v.battle;
    lastRound = Math.max(lastRound, b.round || 1);
    if (b.babyPendingId) throw Error('Требуется выбор способности Малыша');
    if (!alive(b, 'a').length || !alive(b, 'e').length) {
      advance(v);
      break;
    }
    const u = b.units[b.active];
    if (!u) {
      advance(v);
      steps++;
      continue;
    }
    if (u.side === 'a') {
      const foes = alive(b, 'e').sort((x, y) => dist(u, x) - dist(u, y));
      let target = foes.find(x => canHit(b, u, x));
      if (target) hit(b, u, target);else if (foes.length) {
        const reach = [...reachable(b, u)].map(k => {
          const [x, y] = k.split(',').map(Number);
          return {
            x,
            y
          };
        }).filter(p => p.x !== u.x || p.y !== u.y).sort((x, y) => dist(x, foes[0]) - dist(y, foes[0]));
        if (reach.length) {
          moveRobot(b, u, reach[0].x, reach[0].y);
          target = alive(b, 'e').find(x => canHit(b, u, x));
          if (target) hit(b, u, target);
        }
      }
      finishAction(u);
    }
    advance(v);
    steps++;
  }
  const done = !v.battle,
    won = done && v.sandboxResult === 'Победа';
  return {
    ok: done,
    winner: done ? won ? 'синие' : 'красные' : 'бой не завершился',
    rounds: lastRound,
    actions: steps,
    survivors: done ? alive({
      units: Object.fromEntries(Object.entries(units).filter(([, u]) => u.hp > 0))
    }).length : alive(v.battle || {
      units: {}
    }).length
  };
}
function runAutoBattleDiagnostics104() {
  const cases = [['Люди и киборг против мутантов', [['bandit', 'sniper', 'scientist', 'brute'], ['rat', 'drone', 'clown', 'tiger'], '1234567890abcdef1234567890abcdef']], ['Киборги и мутанты против зверей', [['avenger', 'cyberdog', 'medic', 'warcyber'], ['glutton', 'cobra', 'chimp', 'gunner'], 'abcdef1234567890abcdef1234567890']]];
  return cases.map(([name, [a, e, seed]]) => {
    try {
      return {
        group: 'Автобои',
        name,
        expected: 'бой завершён',
        actual: diagnosticAutoBattle104(a, e, seed),
        ok: false
      };
    } catch (error) {
      return {
        group: 'Автобои',
        name,
        expected: 'бой завершён',
        actual: String(error),
        ok: false
      };
    }
  }).map(t => ({
    ...t,
    ok: typeof t.actual === 'object' && t.actual.ok === true
  }));
}
let controllerPreview104 = false,
  previewX104 = 3,
  previewY104 = 2,
  previewActionCount104 = 0;
function changePreview104(dx, dy) {
  previewX104 = Math.max(0, Math.min(6, previewX104 + dx));
  previewY104 = Math.max(0, Math.min(4, previewY104 + dy));
  const token = $('controller-preview-token104');
  if (token) {
    token.style.left = previewX104 / 6 * 100 + '%';
    token.style.top = previewY104 / 4 * 100 + '%';
  }
  const status = $('controller-preview-status104');
  if (status) status.textContent = 'Пробный ввод · ' + previewX104 + ',' + previewY104 + ' · действий ' + previewActionCount104;
}
function previewInteract104() {
  previewActionCount104++;
  const status = $('controller-preview-status104');
  if (status) status.textContent = 'Проверка взаимодействия · ' + previewX104 + ',' + previewY104 + ' · действий ' + previewActionCount104;
}
function previewEnd104() {
  previewActionCount104++;
  const status = $('controller-preview-status104');
  if (status) status.textContent = 'Пробный конец хода · действий ' + previewActionCount104;
}
let phonePreviewOrientation104 = 'landscape',
  phonePreviewState104 = 'walk';
function fillPhonePreviewBattle104(doc) {
  const info = doc.getElementById('battleinfo'),
    svg = doc.getElementById('hexphone'),
    reserve = doc.getElementById('reserves'),
    pad = doc.getElementById('pad'),
    battlepad = doc.getElementById('battlepad');
  if (!info || !svg || !reserve || !pad || !battlepad) return;
  battlepad.style.display = 'grid';
  info.textContent = 'ВАШ ХОД · Раунд 1 · Энергия 3 · Бандит · 2 HP · Атака 2';
  reserve.replaceChildren();
  for (const k of ['bandit', 'sniper', 'brute', 'drone']) {
    const b = doc.createElement('button');
    b.type = 'button';
    b.disabled = ['brute', 'drone'].includes(k);
    b.textContent = types[k][0] + ' · ⚡' + types[k][3];
    reserve.append(b);
  }
  const samples = [{
    id: 'preview-a1',
    k: 'bandit',
    side: 'a',
    x: 2,
    y: 5,
    hp: 2,
    maxHp: 2
  }, {
    id: 'preview-a2',
    k: 'sniper',
    side: 'a',
    x: 4,
    y: 3,
    hp: 1,
    maxHp: 1
  }, {
    id: 'preview-e1',
    k: 'rat',
    side: 'e',
    x: 12,
    y: 5,
    hp: 1,
    maxHp: 1
  }, {
    id: 'preview-e2',
    k: 'tiger',
    side: 'e',
    x: 10,
    y: 7,
    hp: 3,
    maxHp: 3
  }];
  const ns = 'http://www.w3.org/2000/svg',
    sampleAt = new Map(samples.map(u => [u.x + ',' + u.y, u]));
  svg.replaceChildren();
  const defs = doc.createElementNS(ns, 'defs');
  defs.innerHTML = '<linearGradient id="pv-floor172" x2="0" y2="1"><stop stop-color="#201b35"/><stop offset="1" stop-color="#0b1020"/></linearGradient><linearGradient id="pv-side172"><stop stop-color="#1e6f89" stop-opacity=".38"/><stop offset=".5" stop-color="#111323" stop-opacity=".04"/><stop offset="1" stop-color="#a72a76" stop-opacity=".4"/></linearGradient><radialGradient id="pv-core172"><stop stop-color="#ff39c5" stop-opacity=".32"/><stop offset="1" stop-color="#15101f" stop-opacity="0"/></radialGradient><pattern id="pv-grid172" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#b16cab" stroke-opacity=".11" stroke-width=".7"/><circle cx="2" cy="2" r="1" fill="#82efff" fill-opacity=".26"/></pattern>';
  svg.append(defs);
  const floor = doc.createElementNS(ns, 'g');
  floor.innerHTML = '<rect width="480" height="300" fill="url(#pv-floor172)"/><rect width="480" height="300" fill="url(#pv-side172)"/><ellipse cx="242" cy="149" rx="190" ry="142" fill="url(#pv-core172)"/><rect width="480" height="300" fill="url(#pv-grid172)"/><path d="M0 22h480M0 278h480" stroke="#fa52cb" stroke-opacity=".24"/><path d="M9 80h31v24H9zm429 105h31v29h-31zM55 238h27v24H55zm344-193h21v17h-21z" fill="#262039" stroke="#f76ed0" stroke-opacity=".44"/><path d="M15 251l28-49 13 9 23-43 17 10 20-37M465 39l-27 45-14-8-24 40-18-11-21 39" fill="none" stroke="#41dff2" stroke-opacity=".38" stroke-width="2"/>';
  svg.append(floor);
  for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) {
    const a = 20 + x * 30 + y % 2 * 15,
      cy = 18 + y * 26,
      z = sampleAt.get(x + ',' + y),
      g0 = doc.createElementNS(ns, 'g');
    g0.setAttribute('class', 'preview-hex172' + (z ? ' occupied' : '') + (x === 7 ? ' centerline' : ''));
    const poly = doc.createElementNS(ns, 'polygon');
    poly.setAttribute('points', `${a},${cy - 17} ${a + 15},${cy - 8} ${a + 15},${cy + 8} ${a},${cy + 17} ${a - 15},${cy + 8} ${a - 15},${cy - 8}`);
    poly.setAttribute('fill', x < 7 ? '#17657855' : x > 7 ? '#7e275255' : '#54345c66');
    poly.setAttribute('stroke', z ? z.side === 'a' ? '#71f5ff' : '#ff67ae' : x === 7 ? '#ffcf66' : '#c88ac655');
    poly.setAttribute('stroke-width', z ? '1.7' : '.75');
    if (z) poly.setAttribute('filter', 'drop-shadow(0 0 4px ' + (z.side === 'a' ? '#35efff' : '#ff3d9c') + ')');
    g0.append(poly);
    if (z) {
      const markup = phoneUnit96(z, a, cy, {
        active: 'preview-a1'
      }, false);
      const holder = doc.createElementNS(ns, 'g');
      holder.innerHTML = markup;
      while (holder.firstChild) g0.append(holder.firstChild);
    }
    svg.append(g0);
  }
}
function syncPhonePreview104() {
  const frame = $('phone-controller-frame104');
  if (!frame) return;
  try {
    const doc = frame.contentDocument;
    if (!doc || !doc.body) return;
    doc.body.classList.toggle('device-pc', deviceMode104 === 'pc');
    doc.querySelectorAll('[data-device-mode]').forEach(el => {
      el.value = deviceMode104;
      if (!el.dataset.previewHooked) {
        el.dataset.previewHooked = '1';
        el.addEventListener('change', () => setDeviceMode104(el.value));
      }
    });
    const hint = doc.getElementById('pc-control-hint104');
    if (hint) hint.hidden = deviceMode104 !== 'pc';
    const pad = doc.getElementById('pad'),
      battlepad = doc.getElementById('battlepad');
    if (pad) pad.classList.toggle('fighting', phonePreviewState104 !== 'walk');
    if (phonePreviewState104 !== 'walk') fillPhonePreviewBattle104(doc);else if (battlepad) battlepad.style.display = 'none';
  } catch (e) {}
}
function resizePhonePreview104() {
  const frame = $('phone-controller-frame104'),
    shell = $('phone-controller-shell104');
  if (!frame || !shell) return;
  const [w, h] = phonePreviewOrientation104 === 'portrait' ? [390, 844] : [844, 390];
  const maxW = Math.max(220, Math.min((shell.parentElement?.clientWidth || 900) - 18, 860));
  const maxH = Math.max(300, Math.min(window.innerHeight * .78, 680));
  const scale = Math.min(1, maxW / w, maxH / h);
  frame.style.width = w + 'px';
  frame.style.height = h + 'px';
  frame.style.transform = 'scale(' + scale + ')';
  shell.style.width = w * scale + 16 + 'px';
  shell.style.height = h * scale + 16 + 'px';
}
let phonePreviewResizeBound104 = false;
function runControllerPreviewDiagnostics104() {
  const pad = $('pad'),
    walk = !!(pad && pad.querySelector('.joy') && pad.querySelector('.menu button[onclick=\"end()\"]')),
    battle = !!(pad && pad.querySelector('#battlepad #hexphone') && pad.querySelector('#battlepad #reserves') && pad.querySelector('#battlepad>div.battleActions212 button'));
  return [{
    group: 'Контроллер',
    name: 'Город: джойстик, меню и конец хода',
    expected: true,
    actual: walk,
    ok: walk
  }, {
    group: 'Контроллер',
    name: 'Бой: поле, резерв и боевые действия',
    expected: true,
    actual: battle,
    ok: battle
  }];
}
function addControllerPreview104(root) {
  const box = document.createElement('section');
  box.className = 'controller-preview104';
  const title = document.createElement('h3');
  title.textContent = 'Контроллер · сборка ' + VERSION;
  box.append(title);
  const copy = document.createElement('p');
  copy.textContent = 'Переключай «Город · ходьба» и «Бой»: оба состояния повторяют телефонную панель в рамке из концепта. Для просмотра комната не нужна.';
  box.append(copy);
  const bar = document.createElement('div');
  bar.className = 'controller-preview-toolbar104';
  const stateLabel = document.createElement('label');
  stateLabel.textContent = 'Состояние ';
  const state = document.createElement('select');
  state.setAttribute('aria-label', 'Состояние контроллера');
  for (const [value, label] of [['walk', 'Город · ходьба'], ['battle', 'Бой'], ['baby', 'Бой · Малыш'], ['wolf', 'Бой · Робоволк']]) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    state.append(option);
  }
  state.value = phonePreviewState104;
  state.onchange = () => {
    phonePreviewState104 = state.value;
    syncPhonePreview104();
  };
  stateLabel.append(state);
  bar.append(stateLabel);
  const orientationLabel = document.createElement('label');
  orientationLabel.textContent = 'Ориентация ';
  const orientation = document.createElement('select');
  orientation.setAttribute('aria-label', 'Ориентация экрана телефона');
  for (const [value, label] of [['portrait', 'Вертикально'], ['landscape', 'Горизонтально']]) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    orientation.append(option);
  }
  orientation.value = phonePreviewOrientation104;
  orientation.onchange = () => {
    phonePreviewOrientation104 = orientation.value;
    resizePhonePreview104();
  };
  orientationLabel.append(orientation);
  bar.append(orientationLabel);
  box.append(bar);
  const shell = document.createElement('div');
  shell.id = 'phone-controller-shell104';
  shell.className = 'phone-controller-shell104';
  const frame = document.createElement('iframe');
  frame.id = 'phone-controller-frame104';
  frame.title = 'Точная копия панели управления на телефоне';
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.style.transformOrigin = 'top left';
  const pad = $('pad').cloneNode(true);
  pad.id = 'pad';
  pad.hidden = false;
  pad.removeAttribute('aria-hidden');
  pad.classList.remove('fighting');
  for (const prop of ['display', 'visibility', 'opacity', 'pointer-events']) pad.style.removeProperty(prop);
  const stats = pad.querySelector('#stats');
  if (stats && !stats.textContent.trim()) stats.textContent = 'СИНИЙ · ДЕНЬ 1 · ВАШ ХОД · 2000 ¢ · УР. 1 · 36 ШАГОВ';
  const styles = Array.from(document.querySelectorAll('style,link[rel=stylesheet]')).map(el => el.outerHTML).join('\n');
  const fitCss = 'html,body{margin:0!important;width:100%!important;height:100%!important;overflow:hidden!important;background:#080b15!important}body{min-height:100%!important}#pad{display:flex!important;position:relative!important;width:100vw!important;height:100vh!important;height:100dvh!important;min-height:0!important;max-height:none!important;margin:0!important;padding:8px!important;overflow:hidden!important}';
  frame.srcdoc = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' + styles + '<style>' + fitCss + '</style></head><body class="' + (deviceMode104 === 'pc' ? 'device-pc' : '') + '">' + pad.outerHTML + '</body></html>';
  frame.addEventListener('load', syncPhonePreview104, {
    once: true
  });
  shell.append(frame);
  box.append(shell);
  root.prepend(box);
  requestAnimationFrame(resizePhonePreview104);
  if (!phonePreviewResizeBound104) {
    window.addEventListener('resize', resizePhonePreview104);
    phonePreviewResizeBound104 = true;
  }
}
const oldShowDiagnostics104 = showGlobalDiagnostics;
showGlobalDiagnostics = function () {
  const root = openPanel('Диагностика всей игры ' + VERSION),
    r = globalDiagnostics().concat(runAutoBattleDiagnostics104());
  addControllerPreview104(root);
  const charactersBtn = document.createElement('button');
  charactersBtn.textContent = 'Проверка персонажей';
  charactersBtn.onclick = characterShowcaseMenu195;
  charactersBtn.style.cssText = 'display:block;margin:8px 0;padding:10px 16px;border-color:#60eaff;color:#d8fbff';
  root.append(charactersBtn);
  const h = document.createElement('h3');
  h.textContent = 'Проверки пройдены ' + r.filter(t => t.ok).length + ' / ' + r.length;
  root.append(h);
  const note = document.createElement('p');
  note.textContent = 'Логика и два автобоя проверяются локально. Комнаты, сетевые транзакции и текущая партия не затрагиваются.';
  root.append(note);
  const sandboxBtn = document.createElement('button');
  sandboxBtn.textContent = 'Ручная песочница боя — без комнаты';
  sandboxBtn.onclick = battleSandboxMenu;
  const cityBtn = document.createElement('button');
  cityBtn.textContent = 'Песочница города — без комнаты';
  cityBtn.style.marginLeft = '8px';
  cityBtn.onclick = citySandboxMenu;
  root.append(sandboxBtn, cityBtn);
  const report = 'ELIZARIS ' + VERSION + ' | ' + h.textContent + '\n' + r.map(t => (t.ok ? 'OK' : 'ОШИБКА') + ' | ' + t.group + ' | ' + t.name + (t.ok ? '' : ' | ' + JSON.stringify(t.actual))).join('\n');
  const box = document.createElement('textarea');
  box.value = report;
  box.readOnly = true;
  box.style.cssText = 'width:100%;height:110px';
  const btn = document.createElement('button');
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
      const h = document.createElement('h3');
      h.textContent = group;
      root.append(h);
    }
    const d = document.createElement('div');
    d.style.cssText = 'padding:6px;border-bottom:1px solid #663052;color:' + (t.ok ? '#78dfa1' : '#ff7795');
    const detail = typeof t.actual === 'object' ? JSON.stringify(t.actual) : String(t.actual);
    d.textContent = (t.ok ? 'OK — ' : 'ОШИБКА — ') + t.name + (t.ok ? '' : ' | ' + detail);
    root.append(d);
  });
};
$('modal').addEventListener('close', () => {
  controllerPreview104 = false;
});
$('modal').addEventListener('close', () => {
  characterShowcaseActive195 = false;
  cancelAnimationFrame(characterShowcaseRAF195);
});

// 1.9.5 — animated Maniac and Scientist, with an isolated character showcase.

;
window.modules230.add("devices");
