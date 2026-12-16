/* v1.7.5: purpose-built neon street arena and one coherent set of animated in-game fighters. */
(function () {
  const teamA = '#4beaff',
    teamE = '#ff4eaa';
  function fitModeSwitch() {
    const pad = document.getElementById('pad'),
      sw = pad?.querySelector(':scope > .device-mode-switch104');
    if (!pad || !sw) return;
    const joy = pad.querySelector('.joy'),
      hint = document.getElementById('pc-control-hint104'),
      pr = pad.getBoundingClientRect();
    let anchor = joy && joy.getBoundingClientRect().width > 0 ? joy : hint && hint.getBoundingClientRect().width > 0 ? hint : null;
    if (!anchor) {
      sw.style.left = '12px';
      sw.style.top = '12px';
      return;
    }
    const r = anchor.getBoundingClientRect(),
      sr = sw.getBoundingClientRect();
    sw.style.setProperty('left', Math.max(8, Math.min(pr.width - sr.width - 8, r.left - pr.left)) + 'px', 'important');
    sw.style.setProperty('top', Math.max(8, r.top - pr.top - sr.height - 12) + 'px', 'important');
  }
  addEventListener('resize', fitModeSwitch, {
    passive: true
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(fitModeSwitch), {
    once: true
  });else requestAnimationFrame(fitModeSwitch);
  setTimeout(fitModeSwitch, 300);
  setTimeout(fitModeSwitch, 1000);
  const pad = document.getElementById('pad');
  if (pad && window.ResizeObserver) new ResizeObserver(fitModeSwitch).observe(pad);
  function polyHex(x, y, fill, stroke, w = 1) {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      let a = Math.PI / 3 * i - Math.PI / 6,
        px = x + Math.cos(a) * 16.5,
        py = y + Math.sin(a) * 17.5;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.lineWidth = w;
    c.strokeStyle = stroke;
    c.stroke();
  }
  function streetBackdrop(w, h, now) {
    let g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#130d24');
    g.addColorStop(.42, '#24122f');
    g.addColorStop(.7, '#102431');
    g.addColorStop(1, '#090b17');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // distant skyline with animated neon windows
    let horizon = h * .43;
    c.fillStyle = '#090a16';
    c.fillRect(0, horizon, w, h - horizon);
    for (let i = 0; i < 26; i++) {
      let bw = w / 19 * (.55 + i * 17 % 13 / 20),
        x = i * w / 20 - bw / 2,
        hh = h * (.16 + i * 29 % 17 / 100),
        y = horizon - hh;
      c.fillStyle = i % 3 === 0 ? '#20122e' : i % 3 === 1 ? '#122331' : '#191329';
      c.fillRect(x, y, bw, hh);
      c.fillStyle = i % 2 ? '#55eaff' : '#ff4bb8';
      c.globalAlpha = .18;
      c.fillRect(x + 2, y + hh * .12, 2, hh * .66);
      c.globalAlpha = 1;
      let cols = Math.max(1, Math.floor(bw / 13));
      for (let row = 0; row < Math.min(10, hh / 13); row++) for (let col = 0; col < cols; col++) if ((i * 7 + row * 5 + col * 3) % 4 === 0) {
        c.globalAlpha = .25 + (i + row + col) % 3 * .13;
        c.fillStyle = (i + col) % 2 ? '#5adfff' : '#f86bd4';
        c.fillRect(x + 5 + col * 12, y + 9 + row * 12, 3, 5);
      }
      c.globalAlpha = 1;
    }
    // wet street reflections and receding lane lights
    c.save();
    c.globalAlpha = .22;
    c.strokeStyle = '#42ddff';
    c.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      let x = w * (.14 + i * .09),
        phase = (now * .00006 + i * .13) % 1;
      c.beginPath();
      c.moveTo(w * .5 + (x - w * .5) * .18, horizon + 3);
      c.lineTo(x, horizon + phase * (h - horizon));
      c.stroke();
    }
    for (let i = 0; i < 11; i++) {
      let y = horizon + (i / 11 + now * .000025 % 1) % 1 * (h - horizon);
      c.globalAlpha = .04 + .08 * (i / 11);
      c.fillStyle = i % 2 ? '#fd49b6' : '#39dfff';
      c.fillRect(0, y, w, 2);
    }
    c.restore();
    // large soft signage glow at the edges leaves the board readable
    let glow = c.createRadialGradient(w * .5, h * .47, 4, w * .5, h * .47, w * .58);
    glow.addColorStop(0, '#16112600');
    glow.addColorStop(.72, '#12101a33');
    glow.addColorStop(1, '#02030ad9');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
  }
  function pixelFighter(u, x, y, scale, now, active, hit, move) {
    const spec = (looksB[u.k] || 'human gray').split(' '),
      shape = spec[0],
      tone = spec[1],
      gear = spec[2] || '',
      base = colorsB[tone] || '#b8c2d4',
      side = u.side === 'a' ? teamA : teamE;
    const bob = Math.sin(now / 175 + u.x * .7 + u.y) * 1.15,
      step = move ? Math.sin(now / 48) * 2.1 : 0,
      punch = active ? Math.max(0, Math.sin(now / 105)) : 0,
      flash = hit ? Math.max(0, 1 - (now - hit) / 210) : 0;
    c.save();
    c.translate(x, y + bob);
    c.scale(scale, scale);
    if (u.side === 'e') c.scale(-1, 1);
    if (flash) c.translate(Math.sin(now / 18) * 1.5, 0);
    const px = (a, b, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(Math.round(a), Math.round(b), w, h);
    };
    const dark = '#111322',
      mid = '#263047',
      light = '#eaf7ff',
      metal = '#8896ad';
    c.globalAlpha = u.hp <= 0 ? .52 : 1;
    c.fillStyle = side + '55';
    c.beginPath();
    c.ellipse(0, 10, 11, 3, 0, 0, Math.PI * 2);
    c.fill();
    if (shape === 'beast' || shape === 'snake') {
      px(-8, -5, 13, 8, dark);
      px(-7, -4, 12, 6, base);
      px(3, -8, 7, 8, dark);
      px(4, -7, 6, 6, base);
      px(8, -5, 3, 2, light);
      px(-9, 2, 3, 5, dark);
      px(-2, 2, 3, 5, dark);
      px(4, 1, 3, 5, dark);
      px(-10, -4, 3, 3, side);
      if (shape === 'snake') {
        px(-10, 1, 9, 3, base);
        px(5, -11, 3, 6, base);
      }
      if (gear === 'mane') {
        px(-8, -9, 8, 5, '#d38a35');
        px(-10, -5, 3, 9, '#d38a35');
      }
      if (gear === 'tail') {
        px(-13, -4, 5, 2, base);
        px(-15, -2, 3, 3, base);
      }
      if (gear === 'spikes') {
        for (let i = 0; i < 4; i++) px(-6 + i * 3, -8, 2, 3, light);
      }
      if (gear === 'stripes') {
        for (let i = 0; i < 3; i++) px(-5 + i * 4, -4, 2, 5, '#222238');
      }
      if (gear === 'shield') {
        px(8, -6, 4, 10, mid);
        px(9, -5, 2, 7, side);
      }
    } else if (shape === 'fly') {
      px(-8, -8, 16, 13, dark);
      px(-6, -7, 12, 10, base);
      px(-11, -9, 5, 2, side);
      px(6, -9, 5, 2, side);
      px(-4, -4, 3, 2, light);
      px(2, -4, 3, 2, light);
      px(-2, 1, 5, 2, side);
      px(-2, 5, 4, 5, metal);
    } else if (shape === 'turret') {
      px(-11, 4, 22, 5, dark);
      px(-9, 4, 18, 3, base);
      px(-7, -6, 14, 11, dark);
      px(-6, -5, 12, 8, base);
      px(-3, -9, 8, 4, metal);
      px(0, -6, 7, 3, light);
      px(8, -2, 9, 3, dark);
      px(11, -3, 7, 2, side);
      px(-5, 6, 3, 2, side);
    } else if (shape === 'wheel') {
      px(-9, -7, 18, 15, dark);
      px(-7, -5, 14, 11, base);
      px(-4, -3, 8, 7, mid);
      px(-2, -1, 4, 3, side);
      px(-11, -1, 3, 5, metal);
      px(8, -1, 4, 5, metal);
    } else {
      let heavy = shape === 'heavy',
        robot = shape === 'robot',
        wide = heavy ? 8 : 6;
      // feet, moving legs, layered torso and shoulders
      px(-6 + step, -1, 4, 10, dark);
      px(2 - step, -1, 4, 10, dark);
      px(-7 + step, 7, 6, 2, metal);
      px(1 - step, 7, 7, 2, metal);
      px(-wide - 2, -10, wide * 2 + 4, 15, dark);
      px(-wide, -9, wide * 2, 13, base);
      px(-wide, -6, wide * 2, 2, light);
      px(-2, -2, 4, 4, mid);
      px(-wide - 3, -9, 4, 9, robot ? metal : base);
      px(wide - 1, -9, 4, 9, robot ? metal : base);
      if (heavy) {
        px(-10, -11, 7, 5, metal);
        px(3, -11, 7, 5, metal);
      }
      px(-5, -18, 10, 9, dark);
      px(-4, -17, 8, 7, robot ? metal : tone === 'green' ? '#99bd68' : '#d6a18c');
      if (robot) {
        px(-4, -15, 8, 3, mid);
        px(-3, -14, 2, 2, side);
        px(2, -14, 2, 2, '#fff3a4');
        px(-6, -20, 3, 3, side);
        px(3, -20, 3, 3, metal);
        px(-1, -22, 2, 4, side);
      } else {
        px(-5, -18, 10, 3, tone === 'green' ? '#819456' : '#392336');
        px(-3, -13, 2, 2, light);
        px(2, -13, 2, 2, light);
      }
      // faction armor trim and equipment silhouettes
      px(-wide, -4, wide * 2, 2, side);
      if (gear === 'rifle' || gear === 'gun') {
        px(5, -5, 11, 3, dark);
        px(8, -6, 10, 2, metal);
        px(15, -7, 3, 3, side);
        px(5, -2, 3, 5, base);
      }
      if (gear === 'shield') {
        px(7, -9, 6, 13, dark);
        px(8, -8, 4, 10, base);
        px(9, -5, 2, 4, light);
      }
      if (gear === 'blade' || gear === 'claw') {
        px(8, -12, 2, 12, light);
        px(6, 0, 6, 2, side);
      }
      if (gear === 'vial' || gear === 'tool') {
        px(8, -2, 4, 8, dark);
        px(9, 0, 2, 5, gear === 'vial' ? '#74ffc8' : side);
      }
      if (gear === 'fist') {
        px(7, -2, 6, 6, metal);
        px(8, -1, 4, 3, side);
      }
      if (gear === 'mane') {
        px(-10, -11, 5, 8, '#bd7937');
      }
    }
    if (punch > .72) {
      px(7, -8, 9, 3, side);
      px(14, -9, 4, 5, light);
    }
    if (flash) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = flash * .5;
      px(-12, -22, 26, 34, '#fff');
      c.globalCompositeOperation = 'source-over';
    }
    c.restore();
  }
  function render(w, h) {
    const b = g?.battle;
    if (!b) return;
    const now = performance.now();
    if (typeof observeC === 'function') observeC(b, now);
    if (typeof hdBObserve === 'function') hdBObserve(b, now);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    if (typeof hd97Load === 'function') hd97Load();
    const arenaBg = hd97Images && hd97Images.battlefield;
    if (arenaBg && arenaBg.complete && arenaBg.naturalWidth) {
      c.imageSmoothingEnabled = true;
      c.drawImage(arenaBg, 0, 0, w, h);
      c.fillStyle = 'rgba(8,5,18,.24)';
      c.fillRect(0, 0, w, h);
    } else streetBackdrop(w, h, now);
    const scale = Math.min(w / 480, (h - 115) / 300);
    if (scale <= 0) return;
    const ox = (w - 480 * scale) / 2,
      oy = 35;
    c.save();
    c.translate(ox, oy);
    c.scale(scale, scale);
    // luminous city curb and asphalt beneath the hex field
    c.fillStyle = '#0a101c';
    c.fillRect(3, 1, 474, 298);
    c.fillStyle = '#151322';
    c.fillRect(8, 8, 464, 281);
    c.fillStyle = '#1a1729';
    c.fillRect(13, 12, 454, 272);
    c.strokeStyle = '#41d9ee66';
    c.lineWidth = 1;
    c.strokeRect(10, 10, 460, 278);
    c.strokeStyle = '#ff43b766';
    c.strokeRect(14, 14, 452, 270);
    // hex map is the battlefield floor; team sectors fade into a central contested lane.
    for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) {
      const [cx, cy] = centerC({
          x,
          y
        }),
        unit = atCell(b, x, y),
        isLeft = x < 5,
        isRight = x > 9;
      let fill = '#1b1a2b',
        edge = '#715278';
      if (isLeft) fill = '#153544';else if (isRight) fill = '#382039';else fill = (x + y) % 2 ? '#272037' : '#202035';
      if (x === 7 || x === 8) fill = '#302137';
      if (unit) fill = unit.side === 'a' ? '#164b5d' : '#522447';else if (!blocked(x, y) && typeof cellColor === 'function' && b.units[b.active]) {
        const c0 = cellColor(b, b.units[b.active], x, y, null, false);
        if (c0 === '#245d85') fill = '#164d65';else if (c0 === '#51243d') fill = '#51243d';
      }
      if (blocked(x, y)) {
        fill = '#24313a';
        edge = '#70d8d4';
      }
      c.globalAlpha = .78;
      polyHex(cx, cy, fill, edge, blocked(x, y) ? 1.5 : 1);
      c.globalAlpha = 1;
      if (!blocked(x, y) && !unit) {
        c.globalAlpha = .16;
        c.fillStyle = isLeft ? teamA : isRight ? teamE : '#e8b86d';
        c.fillRect(cx - 1, cy - 1, 2, 2);
        c.globalAlpha = 1;
      }
      if (guardCell(b, x, y)) {
        c.save();
        c.shadowColor = '#ffe36a';
        c.shadowBlur = 8;
        polyHex(cx, cy, '#e1b73b22', '#ffe36a', 2);
        c.restore();
      }
      if (blocked(x, y)) {
        c.fillStyle = '#111321';
        c.fillRect(cx - 8, cy - 5, 16, 12);
        c.fillStyle = '#ffcc58';
        for (let j = -5; j <= 4; j += 5) c.fillRect(cx + j, cy - 7, 3, 3);
        c.fillStyle = '#67e5f5';
        c.fillRect(cx - 6, cy + 4, 4, 2);
      }
    }
    // active hex halo
    const active = b.units[b.active];
    if (active && active.hp > 0) {
      const [x, y] = centerC(active),
        col = active.side === 'a' ? teamA : teamE;
      c.save();
      c.globalAlpha = .5 + .35 * Math.sin(now / 170);
      c.shadowColor = col;
      c.shadowBlur = 12;
      polyHex(x, y, '#ffffff08', col, 2.5);
      c.restore();
    }
    // Use the four approved animated in-game fighters wherever their frame sets exist.
    for (const u of Object.values(b.units)) {
      if (u.hp <= 0 && !(typeof hdBDead !== 'undefined' && hdBDead[u.id])) continue;
      let [x, y] = centerC(u),
        mv = fxC?.find(f => f.kind === 'move' && f.u.id === u.id);
      if (mv) {
        const p = Math.min(1, (now - mv.start) / 400),
          [ax, ay] = centerC(mv.old);
        x = ax + (x - ax) * p;
        y = ay + (y - ay) * p;
      }
      const cue = typeof hdBCue !== 'undefined' && hdBCue?.f?.from?.id === u.id,
        hitAt = typeof hdBHit !== 'undefined' ? hdBHit[u.id] : 0,
        hit = now - hitAt < 220 ? hitAt : 0;
      const side = u.side === 'a' ? teamA : teamE;
      c.save();
      c.fillStyle = '#07081299';
      c.beginPath();
      c.ellipse(x, y + 13, 12, 4, 0, 0, 7);
      c.fill();
      c.restore();
      const frame = typeof hdBFrame === 'function' ? hdBFrame(u, now, mv) : null;
      const portrait = frame || cityUnitPortrait104(u.k);
      if (portrait && portrait.complete && portrait.naturalWidth) {
        const size = ((u.k === 'tank' ? 44 : 40) + u.y * .72) * (u.k === 'glutton' ? 1.24 : u.k === 'mother' ? 1.15 : u.k === 'vomit' ? .68 : u.k === 'child' ? .64 : u.k === 'butcher' ? 1.12 : u.k === 'slime' ? .72 : 1),
          ww = size * portrait.naturalWidth / portrait.naturalHeight;
        c.save();
        c.imageSmoothingEnabled = false;
        c.translate(x + (['heavytank', 'elephant'].includes(u.k) ? u.side === 'a' ? -15 : 15 : 0), y + 8);
        if (typeof hdBDir !== 'undefined' && hdBDir[u.id] === -1 || typeof hdBDir !== 'undefined' && hdBDir[u.id] === undefined && u.side === 'e') c.scale(-1, 1);
        if (['heavytank', 'elephant', 'minitank'].includes(u.k)) {
          const tw = u.k === 'elephant' ? 88 : u.k === 'heavytank' ? 64 : 34,
            th = tw * portrait.naturalHeight / portrait.naturalWidth;
          c.drawImage(portrait, -tw / 2, -th, tw, th);
        } else c.drawImage(portrait, -ww / 2, -size, ww, size);
        c.restore();
      } else pixelFighter(u, x, y, 1.15, now, cue, hit, mv);
      const max = Math.max(1, u.maxHp || u.maxhp || types[u.k]?.[2] || 1),
        ratio = Math.max(0, Math.min(1, u.hp / max));
      c.fillStyle = '#080a14';
      c.fillRect(x - 13, y + 15, 26, 5);
      c.fillStyle = ratio > .35 ? '#56f59d' : '#ff695f';
      c.fillRect(x - 12, y + 16, 24 * ratio, 3);
      c.strokeStyle = side;
      c.lineWidth = 1;
      c.strokeRect(x - 13, y + 15, 26, 5);
      c.font = 'bold 8px ui-monospace,monospace';
      c.textAlign = 'center';
      c.lineWidth = 2;
      c.strokeStyle = '#090811';
      c.strokeText(String(u.hp) + ' HP', x, y + 29);
      c.fillStyle = '#fff';
      c.fillText(String(u.hp) + ' HP', x, y + 29);
      if (u.id === b.active) {
        c.font = 'bold 8px ui-monospace,monospace';
        c.fillStyle = side;
        c.fillText(types[u.k]?.[0] || u.k, x, y - 23);
      }
    }
    // short combat FX remain over the new floor.
    if (Array.isArray(fxC)) for (const f of fxC) {
      let t = (now - f.start) / 650;
      if (t < 0 || t > 1) continue;
      let [x, y] = centerC(f.u),
        col = f.kind === 'heal' ? '#65ffad' : f.kind === 'spawn' ? teamA : '#ff638d';
      c.save();
      c.globalAlpha = 1 - t;
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, 8 + 14 * t, 0, Math.PI * 2);
      c.stroke();
      if (f.n) {
        c.fillStyle = col;
        c.font = 'bold 11px monospace';
        c.textAlign = 'center';
        c.fillText((f.kind === 'heal' ? '+' : '−') + f.n, x, y - 16 - 12 * t);
      }
      c.restore();
    }
    c.restore();
    c.fillStyle = '#ffe36a';
    c.font = 'bold 16px ui-monospace,monospace';
    c.textAlign = 'left';
    c.fillText('РАУНД ' + b.round + '   |   ЭНЕРГИЯ ' + b.energy + '   |   ' + (b.log || 'Бой'), 12, 24);
    c.fillStyle = '#e9d2ea';
    c.font = '12px ui-monospace,monospace';
    (Array.isArray(b.events) ? b.events : []).slice(-3).forEach((e, i) => c.fillText(e, 12, h - 40 + i * 14));
  }
  drawBattle = function (w, h) {
    try {
      return hd97Render(w, h);
    } catch (e) {
      console.warn('HD arena fallback', e);
      drawCinematicBattle104(w, h);
    }
  };
})();
;
const approvedRobotDuelGif177 = 'assets/6d29b65f79343bd808c7636f.gif';
makeArenaLoader174 = function () {
  const inner = document.querySelector('#battle-loader .battle-load-inner');
  if (!inner) return null;
  const label = document.getElementById('battle-loader-label') || Object.assign(document.createElement('span'), {
    id: 'battle-loader-label',
    textContent: 'СОЗДАЁМ КОМНАТУ'
  });
  const img = document.createElement('img');
  img.className = 'approved-fight-gif177';
  img.src = approvedRobotDuelGif177;
  img.alt = 'Пиксельные роботы дерутся до нокаута';
  img.setAttribute('aria-hidden', 'true');
  inner.replaceChildren(img, label);
  inner.style.display = 'grid';
  inner.style.justifyItems = 'center';
  inner.style.gap = '8px';
  arenaLoaderCanvas174 = null;
  return null;
};
;
window.modules230.add("combat-art");
