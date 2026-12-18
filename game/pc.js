// Larger pixel-art fighters with aura outlines; no image or rendering library is loaded.
phoneUnit96 = function (z, x, y, b, defender) {
  const own = z.side === (defender ? 'e' : 'a'),
    edge = own ? '#62f2ff' : '#ff5e9c',
    active = z.id === b.active;
  const src = art96[aliases96[z.k] || z.k],
    max = Math.max(1, z.maxHp || z.maxhp || types[z.k][2], z.hp),
    ratio = Math.max(0, Math.min(1, z.hp / max));
  const name = types[z.k][0],
    clip = 'aura_unit_' + String(x).replace('.', '_') + '_' + String(y).replace('.', '_');
  return `<title>${name} — ${z.hp} HP</title><g class="aura-unit172" pointer-events="none"><ellipse cx="${x}" cy="${y + 13}" rx="12" ry="4" fill="${own ? '#35ddff' : '#ff3c98'}" opacity=".4"/><defs><clipPath id="${clip}"><rect x="${x - 13}" y="${y - 17}" width="26" height="29" rx="5"/></clipPath></defs><rect x="${x - 14}" y="${y - 18}" width="28" height="31" rx="6" fill="#100b20" stroke="${active ? '#ffe675' : edge}" stroke-width="${active ? 2.5 : 1.7}"/><rect x="${x - 11}" y="${y - 15}" width="22" height="25" rx="4" fill="#28152e"/>${src ? `<image href="${src}" xlink:href="${src}" x="${x - 13}" y="${y - 17}" width="26" height="29" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/>` : `<text x="${x}" y="${y + 1}" text-anchor="middle" fill="white" font-size="12">${name[0]}</text>`}<path d="M${x - 12} ${y + 14}h24" stroke="#090812" stroke-width="5"/><path d="M${x - 12} ${y + 14}h${24 * ratio}" stroke="${ratio > .35 ? '#61ff99' : '#ff755d'}" stroke-width="3"/><text x="${x}" y="${y + 10}" text-anchor="middle" font-size="8" font-weight="900" fill="white" stroke="#080711" stroke-width="2" paint-order="stroke">${z.hp}</text></g>`;
};
;

// Make the PC mode a real local seat: room setup remains on this computer and no phone is needed.
const tvRoomOriginal173 = tv;
tv = async function () {
  if (deviceMode104 !== 'pc') return tvRoomOriginal173();
  if (creatingRoom || joining) return;
  detachRoom230();
  mySlot = null;
  ref = null;
  const controllerMode = $('controllerMode'),
    oldMode = controllerMode.value;
  controllerMode.value = oldMode;
  try {
    await tvRoomOriginal173();
    if (!$('screen').style.display || $('screen').style.display === 'none' || !ref) return;
    controllerMode.value = oldMode;
    $('code').value = $('short').textContent.trim();
    const joined=await connect();
    if (!joined || !mySlot || !ref) return;
    if (oldMode === 'single') await ref.transaction(v => {
      if (!v || v.started) return v;
      v.controllerMode = 'single';
      v.limit = 1;
      v.mode = 'free';
      v.members = {
        blue: uid
      };
      v.host = uid;
      return v;
    });
    document.body.classList.add('pc-direct');
    $('pair').style.display = 'none';
    setDeviceMode104('pc');
    renderLobby();
    draw();
  } finally {
    controllerMode.value = oldMode;
  }
};
const renderLobbyOriginal173 = renderLobby;
renderLobby = function () {
  renderLobbyOriginal173();
  const pcLobby = !!(deviceMode104 === 'pc' && mySlot && g && !g.started);
  document.body.classList.toggle('pc-direct-lobby', pcLobby);
  if (document.body.classList.contains('pc-direct')) $('pair').style.display = 'none';
};
const connectOriginal173 = connect;
connect = async function () {
  const joined=await connectOriginal173();
  if (joined && deviceMode104 === 'pc' && mySlot && ref) {
    document.body.classList.add('pc-direct');
    $('pair').style.display = 'none';
    renderLobby();
    draw();
  }
  return joined;
};
const pcHint173 = document.getElementById('pc-control-hint104');
if (pcHint173) {
  pcHint173.innerHTML = '<strong>КЛАВИАТУРА</strong><span class="pc-key-grid173"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span class="pc-hint-caption173">WASD или стрелки — ход<br>E — действие · Q — конец хода</span>';
  document.getElementById('pad').append(pcHint173);
}
const pcSelect173 = document.getElementById('device-mode-pad104');
if (pcSelect173?.parentElement) document.getElementById('pad').append(pcSelect173.parentElement);
const pcMapHint173 = document.createElement('div');
pcMapHint173.id = 'pc-map-hint173';
pcMapHint173.textContent = 'W A S D / стрелки — движение  ·  E — действие  ·  Q — конец хода';
document.body.append(pcMapHint173);
const pcBattleHint173 = document.createElement('div');
pcBattleHint173.id = 'pc-battle-hint173';
pcBattleHint173.textContent = '1–9 — боец · стрелки — клетка · Enter — выбрать · Q — ждать · Esc — отмена';
document.body.append(pcBattleHint173);
let pcBattleCursor173 = {
    x: 7,
    y: 5
  },
  pcBattleKey173 = '';
const battleRenderOriginal173 = battleRender;
battleRender = function () {
  battleRenderOriginal173();
  const active = !!(g?.battle && $('pad').classList.contains('fighting'));
  pcBattleHint173.style.display = active && deviceMode104 === 'pc' ? 'block' : 'none';
  if (!active) return;
  const key = g.battle.key || 'fight';
  if (key !== pcBattleKey173) {
    pcBattleKey173 = key;
    const unit = g.battle.units[g.battle.active];
    pcBattleCursor173 = {
      x: unit?.x ?? 7,
      y: unit?.y ?? 5
    };
  }
  ;
  [...$('hexphone').children].forEach((cell, i) => {
    const x = i % 15,
      y = Math.floor(i / 15);
    cell.setAttribute('tabindex', '0');
    cell.setAttribute('role', 'button');
    cell.setAttribute('aria-label', 'Клетка ' + (x + 1) + ', ' + (y + 1));
    cell.dataset.pcCell = x + ',' + y;
  });
};
window.addEventListener('keydown', e => {
  if (window.escort2328?.isActive() || window.chat2328?.isOpen() || deviceMode104 !== 'pc' || !g?.battle || $('modal').open || sharedSlot(g) !== mySlot) return;
  const k = e.key.toLowerCase(),
    dirs = {
      arrowup: [0, -1],
      w: [0, -1],
      arrowdown: [0, 1],
      s: [0, 1],
      arrowleft: [-1, 0],
      a: [-1, 0],
      arrowright: [1, 0],
      d: [1, 0]
    },
    svg = $('hexphone');
  if (dirs[k]) {
    e.preventDefault();
    pcBattleCursor173.x = Math.max(0, Math.min(14, pcBattleCursor173.x + dirs[k][0]));
    pcBattleCursor173.y = Math.max(0, Math.min(10, pcBattleCursor173.y + dirs[k][1]));
    svg.children[pcBattleCursor173.y * 15 + pcBattleCursor173.x]?.focus();
    return;
  }
  if (k === 'enter') {
    if (document.activeElement?.closest?.('#hexphone [data-pc-cell]')) {
      e.preventDefault();
      document.activeElement.click();
    }
    return;
  }
  if (/^[1-9]$/.test(k)) {
    const reserve = $('reserves').children[Number(k) - 1];
    if (reserve) {
      e.preventDefault();
      reserve.click();
    }
    return;
  }
  if (k === 'q') {
    const wait = [...$('battlepad').querySelectorAll('button')].find(b => b.textContent.trim() === 'Ждать');
    if (wait) {
      e.preventDefault();
      wait.click();
    }
    return;
  }
  if (k === 'e') {
    e.preventDefault();
    combatItem80();
    return;
  }
  if (k === 'escape') {
    const cancel = [...$('battlepad').querySelectorAll('button')].find(b => b.textContent.includes('Отмена выбора'));
    if (cancel) {
      e.preventDefault();
      cancel.click();
    }
  }
}, true);
const showBattleLoaderOriginal173 = showBattleLoader;
showBattleLoader = function (label) {
  showBattleLoaderOriginal173(label);
  const inner = document.querySelector('#battle-loader .battle-load-inner');
  if (!inner || !figure96) return;
  let stage = inner.querySelector('.aura-robot-stage173');
  if (!stage) {
    inner.querySelector('svg')?.remove();
    stage = document.createElement('div');
    stage.className = 'aura-robot-stage173';
    for (const [key, title] of [['warcyber', 'БОЕВОЙ КИБОРГ'], ['cyberdog', 'КИБЕРПЁС']]) {
      const card = document.createElement('div');
      card.className = 'aura-robot173';
      const img = document.createElement('img');
      img.src = figure96[key] || art96[key] || '';
      img.alt = title;
      const name = document.createElement('small');
      name.textContent = title;
      card.append(img, name);
      stage.append(card);
    }
    const impact = document.createElement('i');
    impact.className = 'aura-loader-impact173';
    stage.append(impact);
    inner.prepend(stage);
  }
};
;
window.modules230.add("pc");
