// ELIZARA TV/combat stability patch 1.6.7
// Cached city portraits let every unit stay recognizable even when legacy frame files are absent.
const cityUnitImage104 = Object.create(null);
function cityUnitPortrait104(k) {
  if (cityUnitImage104[k]) return cityUnitImage104[k];
  const src = typeof figure96 !== 'undefined' && figure96[k] || typeof art96 !== 'undefined' && art96[k];
  if (!src) return null;
  const im = new Image();
  cityUnitImage104[k] = im;
  im.src = src;
  return im;
}
function drawCinematicBattle104(w, h) {
  const b = g && g.battle;
  if (!b) return;
  const now = performance.now();
  observeC(b,now);hdBObserve(b,now);
  window.battleFX2348?.observe(b,now,g.turn);
  const bg = hd97Images && hd97Images.battlefield;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = false;
  if (bg && bg.complete && bg.naturalWidth) c.drawImage(bg, 0, 0, w, h);else {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#090c1c');
    sky.addColorStop(.52, '#25102c');
    sky.addColorStop(1, '#070d18');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {
      let bw = w / 22 + 2,
        bx = i * w / 22,
        bh = h * (.16 + i * 17 % 11 / 32);
      c.fillStyle = i % 2 ? '#121a2a' : '#20122a';
      c.fillRect(bx, h * .48 - bh, bw, bh);
      c.fillStyle = i % 3 ? '#42c9d533' : '#f04da233';
      for (let yy = h * .5 - bh + 8; yy < h * .48; yy += 12) for (let xx = bx + 5; xx < bx + bw - 3; xx += 10) c.fillRect(xx, yy, 3, 4);
    }
    c.fillStyle = '#101522';
    c.fillRect(0, h * .52, w, h * .48);
  }
  c.fillStyle = 'rgba(5,8,18,.16)';
  c.fillRect(0, 0, w, h);
  const sx = w * .94 / 480,
    sy = (h * .74 - 38) / 300;
  if (sy <= 0) {
    c.restore();
    return;
  }
  c.save();
  c.translate(w * .03, h * .21);
  c.scale(sx, sy);
  window.battleFX2348?.shake(c,now);
  // Keep the arena floor open; tactical coordinates stay in the game logic, not painted over the art.
  let objects = [];
  for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) if (blocked(x, y)) {
    let [a, z] = centerC({
        x,
        y
      }),
      kind = ['barrier', 'barrel', 'crate'][(x + y) % 3];
    objects.push({
      y: z,
      draw: () => {
        let im = hd97Images && hd97Images[kind];
        c.fillStyle = 'rgba(0,0,0,.5)';
        c.beginPath();
        c.ellipse(a, z + 10, 16, 5, 0, 0, Math.PI * 2);
        c.fill();
        if (im && im.complete && im.naturalWidth) {
          let ww = kind === 'barrel' ? 34 : 46,
            hh = ww * im.naturalHeight / im.naturalWidth;
          c.drawImage(im, a - ww / 2, z + 9 - hh, ww, hh);
        } else {
          c.fillStyle = '#302b3c';
          c.fillRect(a - 12, z - 10, 24, 18);
          c.fillStyle = '#e5ad52';
          c.fillRect(a - 12, z - 10, 24, 3);
          c.fillStyle = '#63e7ee';
          c.fillRect(a - 8, z - 4, 4, 2);
          c.fillRect(a + 4, z - 4, 4, 2);
        }
      }
    });
  }
  for (const u of Object.values(b.units || {}).filter(q => q.hp > 0 || hdBDead?.[q.id])) {
    let [a, z] = centerC(u),
      move = fxC?.find(q => q.kind === 'move' && q.u.id === u.id);
    if (move) {
      let p = Math.min(1, (now - move.start) / 400),
        old = centerC(move.old);
      a = old[0] + (a - old[0]) * p;
      z = old[1] + (z - old[1]) * p;
    }
    const phase = now / 210 + u.x * .71 + u.y * .43,
      bob = u.hp <= 0 ? 0 : Math.sin(phase) * 1.4;
    objects.push({
      y: z,
      draw: () => {
        const col = u.side === 'a' ? '#56eaff' : '#ff5c9b';
        c.fillStyle = 'rgba(0,0,0,.55)';
        c.beginPath();
        c.ellipse(a, z + 10, 14, 5, 0, 0, Math.PI * 2);
        c.fill();
        if (u.id === b.active) {
          let glow = c.createRadialGradient(a, z + 5, 1, a, z + 5, 22);
          glow.addColorStop(0, u.side === 'a' ? 'rgba(48,220,255,.32)' : 'rgba(255,60,145,.28)');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = glow;
          c.beginPath();
          c.arc(a, z + 5, 22, 0, Math.PI * 2);
          c.fill();
        }
        const frame = typeof hdBFrame === 'function' ? hdBFrame(u, now, move) : null;
        const portrait = frame || cityUnitPortrait104(u.k);
        c.save();
        c.globalAlpha = u.hp <= 0 ? .42 : 1;
        c.translate(a + (['heavytank', 'elephant'].includes(u.k) ? u.side === 'a' ? -15 : 15 : 0), z + 7 + bob);
        if (hdBDir?.[u.id] === -1 || hdBDir?.[u.id] === undefined && u.side === 'e') c.scale(-1, 1);
        if (portrait && portrait.complete && portrait.naturalWidth) {
          let sizeFactor = u.k === 'glutton' ? 1.24 : u.k === 'mother' ? 1.15 : u.k === 'vomit' ? .68 : u.k === 'child' ? .64 : u.k === 'butcher' ? 1.12 : u.k === 'slime' ? .72 : 1,
            hh = (46 + u.y * .48) * sizeFactor,
            ww = hh * portrait.naturalWidth / portrait.naturalHeight;
          if (['heavytank', 'elephant', 'minitank'].includes(u.k)) {
            const tw = u.k === 'elephant' ? 88 : u.k === 'heavytank' ? 64 : 34,
              th = tw * portrait.naturalHeight / portrait.naturalWidth;
            c.drawImage(portrait, -tw / 2, -th, tw, th);
          } else c.drawImage(portrait, -ww / 2, -hh, ww, hh);
        } else if (typeof hdBGenericDraw === 'function') hdBGenericDraw(u, 0, -7, now, move);else pixelB(u.k, 0, -7, 32, u.side === 'e');
        c.restore();
        if (u.hp <= 0) return;
        c.fillStyle = 'rgba(5,8,16,.88)';
        c.fillRect(a - 12, z + 10, 24, 4);
        c.fillStyle = col;
        c.fillRect(a - 11, z + 11, 22 * Math.max(0, Math.min(1, u.hp / (types[u.k][2] + (u.extra || 0)))), 2);
        c.fillStyle = '#fff';
        c.font = 'bold 7px monospace';
        c.textAlign = 'center';
        c.fillText(u.hp + ' HP', a, z + 20);
        if (u.id === b.active) {
          c.strokeStyle = '#ffe36a';
          c.lineWidth = 1.4;
          c.beginPath();
          c.ellipse(a, z + 10, 14, 5, 0, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = '#ffe36a';
          c.font = 'bold 8px monospace';
          c.fillText(types[u.k][0], a, z + 29);
        }
      }
    });
  }
  objects.sort((a, b) => a.y - b.y).forEach(o => o.draw());
  if(window.battleFX2348) window.battleFX2348.paint(c,b,now,hdBCue);
  else if (typeof hdBEffects === 'function') hdBEffects(now);
  c.restore();
  c.fillStyle = 'rgba(8,5,18,.86)';
  c.fillRect(0, 0, w, 30);
  c.fillRect(0, h - 48, w, 48);
  c.fillStyle = '#ffdb48';
  c.font = '16px monospace';
  c.textAlign = 'left';
  c.fillText('РАУНД ' + b.round + ' | ЭНЕРГИЯ ' + b.energy + ' | ' + (b.log || ''), 12, 22);
  c.font = '12px monospace';
  (Array.isArray(b.events) ? b.events : []).slice(-3).forEach((e, i) => c.fillText(e, 12, h - 36 + i * 14));
  c.restore();
}
drawBattle = function (w, h) {
  try {
    if (hd97Ready && hd97Ready('battlefield')) return hd97Render(w, h);
  } catch (error) {
    console.warn('Battle scene switched to compact renderer', error);
  }
  drawCinematicBattle104(w, h);
};
if (typeof hd97Load === 'function') {
  hd97Load();
  const battleBg104 = hd97Images && hd97Images.battlefield;
  if (battleBg104) battleBg104.addEventListener('load', () => {
    if (g?.battle) draw();
  }, {
    once: true
  });
}
// Redraw only during active combat so idle TV play does not waste cycles.
let lastBattlePaint104 = 0;
(function battlePaintLoop104(now) {
  if (now - lastBattlePaint104 > 40) {
    lastBattlePaint104 = now;
    if (g?.battle && !document.hidden && $('screen').style.display === 'block') draw();
  }
  requestAnimationFrame(battlePaintLoop104);
})(0);
function taxiKnown104(p, x, y) {
  const a = p?.seen || {},
    b = p?.fog || {};
  return !!(a[x + '_' + y] || a[x + ',' + y] || a[y]?.[x] || b[x + '_' + y] || b[x + ',' + y] || b[y]?.[x]);
}
taxiMenu = function () {
  if (!g || g.turn !== mySlot || g.battle) return;
  const p = g[mySlot],
    root = openPanel('NEON TAXI');
  if (!p.taxi) {
    line(root, 'Уровень 5 · лицензия 1500 ¢', 'Открыть', () => {
      $('modal').close();
      cityAction((v, q) => {
        if (level(q) >= 5 && q.cash >= 1500 && !q.taxi) {
          q.cash -= 1500;
          q.taxi = true;
        }
      });
    });
    return;
  }
  if (g.map102 && ![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => taxiSpot100(p.x + dx, p.y + dy))) {
    line(root, 'Подъедьте к отмеченной стоянке NEON TAXI.');
    return;
  }
  if (!road(p.x, p.y)) {
    line(root, 'Выйдите на дорогу.');
    return;
  }
  const dest = document.createElement('select');
  dest.setAttribute('aria-label', 'Пункт назначения такси');
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    if (!road(x, y) || !taxiKnown104(p, x, y) || x === p.x && y === p.y) continue;
    const cost = taxiCost(p, x, y);
    if (!Number.isFinite(cost)) continue;
    const opt = document.createElement('option');
    opt.value = x + ',' + y;
    opt.textContent = 'Улица ' + (x + 1) + ' · ' + (y + 1) + ' — ' + cost + ' ¢';
    dest.append(opt);
  }
  if (!dest.options.length) {
    line(root, 'Пока нет открытых маршрутов. Исследуйте улицы, чтобы добавить пункты назначения.');
    return;
  }
  root.append(dest);
  line(root, 'Поездка без расхода шагов', 'Поехать', () => {
    if (!dest.value) return;
    const [x, y] = dest.value.split(',').map(Number);
    $('modal').close();
    cityAction((v, q) => {
      const cost = taxiCost(q, x, y);
      if (!q.taxi || !road(q.x, q.y) || !road(x, y) || !taxiKnown104(q, x, y) || !Number.isFinite(cost) || q.cash < cost || slots.some(k => k !== v.turn && v.members[k] && v[k].x === x && v[k].y === y)) return;
      q.cash -= cost;
      q.x = x;
      q.y = y;
      explore(q);
    });
  });
};
// Show the embedded top-down cab sprite at map taxi stands instead of the hand-drawn car.

// ELIZARA controller + automatic diagnostics 1.6.8

;
window.modules230.add("battle-view");
