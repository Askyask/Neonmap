const cityPaletteA = {
  hideout: ['#44eaff', 'BASE'],
  shop: ['#53ffc3', 'SHOP'],
  bar: ['#ff56c7', 'BAR'],
  casino: ['#ffcc56', 'CASINO'],
  hospital: ['#72eaff', 'MED'],
  blackmarket: ['#b48aff', 'BLACK']
};
tile = function (x, y, a, b) {
  let h = hash(x, y),
    v = x % 4 === 1,
    z = y % 4 === 1;
  rect(a, b, 64, 64, '#202239');
  if (v || z) {
    if (v) {
      rect(a + 5, b, 54, 64, '#101625');
      rect(a + 4, b, 2, 64, '#53405f');
      rect(a + 58, b, 2, 64, '#355367');
    }
    if (z) {
      rect(a, b + 5, 64, 54, '#101625');
      rect(a, b + 4, 64, 2, '#53405f');
      rect(a, b + 58, 64, 2, '#355367');
    }
    if (v && !z) for (let i = 4; i < 64; i += 24) rect(a + 31, b + i, 2, 12, '#8a7992');
    if (z && !v) for (let i = 4; i < 64; i += 24) rect(a + i, b + 31, 12, 2, '#8a7992');
    if (v && z) {
      for (let i = 0; i < 5; i++) {
        rect(a + 12 + i * 9, b + 8, 5, 4, '#62647b');
        rect(a + 12 + i * 9, b + 52, 5, 4, '#62647b');
        rect(a + 8, b + 12 + i * 9, 4, 5, '#62647b');
        rect(a + 52, b + 12 + i * 9, 4, 5, '#62647b');
      }
    }
    for (let i = 0; i < 8; i++) rect(a + (h + i * 17) % 60, b + (h + i * 29) % 62, 3, 1, '#26283b');
  } else {
    rect(a + 2, b + 2, 60, 60, '#303047');
    rect(a + 5, b + 5, 54, 54, '#24283a');
    for (let i = 8; i < 60; i += 12) {
      rect(a + i, b + 5, 1, 54, '#30364a');
      rect(a + 5, b + i, 54, 1, '#30364a');
    }
    if (!building(x, y)) {
      rect(a + 8, b + 39, 48, 17, '#16343c');
      rect(a + 10, b + 41, 44, 13, '#204b4a');
      rect(a + 28, b + 21, 5, 26, '#8d655e');
      for (let i = 0; i < 5; i++) {
        let dx = (i - 2) * 8;
        poly([[a + 31, b + 20], [a + 31 + dx, b + 8 + Math.abs(dx) / 3], [a + 31 + dx, b + 15 + Math.abs(dx) / 3], [a + 31, b + 26]], i % 2 ? '#258b80' : '#44bba0');
      }
      rect(a + 8, b + 9, 3, 12, '#50617a');
      rect(a + 5, b + 7, 9, 3, '#65eaff');
    }
  }
};
house = function (x, y, a, b) {
  let h = hash(x, y),
    n = places[x + ',' + y],
    spec = cityPaletteA[n],
    neon = spec ? spec[0] : ['#ee4ea8', '#45c6e8', '#a98aff', '#f5ad69'][h % 4],
    top = b + (spec ? 5 : 5 + h % 15),
    left = a + 8,
    right = a + 51,
    base = b + 55;
  rect(a + 8, b + 17, 52, 42, '#101322');
  poly([[left, top + 8], [left + 9, top], [right + 9, top], [right, top + 8]], '#4b4968');
  poly([[right, top + 8], [right + 9, top], [right + 9, base - 8], [right, base]], '#171c32');
  rect(left, top + 8, 43, base - top - 8, '#2c2943');
  rect(left, top + 8, 43, 3, neon);
  rect(right, top + 10, 2, base - top - 12, '#55405f');
  rect(a + 19, top + 2, 16, 4, '#1a2036');
  for (let yy = top + 15; yy < base - 14; yy += 9) for (let xx = left + 5; xx < right - 5; xx += 11) {
    rect(xx, yy, 8, 6, '#101827');
    rect(xx + 1, yy + 1, 6, 3, (h + xx + yy) % 5 === 0 ? '#49435c' : neon);
  }
  rect(a + 25, base - 12, 12, 12, '#101423');
  rect(a + 24, base - 13, 14, 2, neon);
  rect(a + 5, base + 2, 53, 2, '#5d4b69');
  if (spec) {
    rect(a + 5, b + 30, 54, 13, '#111323');
    rect(a + 5, b + 30, 54, 1, neon);
    rect(a + 5, b + 42, 54, 1, neon);
    c.fillStyle = neon;
    c.font = 'bold 10px monospace';
    c.textAlign = 'center';
    c.fillText(spec[1], a + 32, b + 40);
    c.textAlign = 'left';
    if (n === 'hospital') {
      rect(a + 30, top + 1, 4, 6, neon);
      rect(a + 28, top + 3, 8, 2, neon);
    }
    if (n === 'casino') {
      for (let i = 0; i < 6; i++) rect(a + 10 + i * 8, b + 45, 3, 3, neon);
    }
  }
};
const heroDrawA = hero;
hero = function (t, a, b, active) {
  heroDrawA(t, a, b, active);
  let color = {
    blue: '#43e6ff',
    red: '#ff5488',
    green: '#69ff9a',
    purple: '#c19aff'
  }[t] || '#fff';
  c.strokeStyle = color;
  c.lineWidth = active ? 2 : 1;
  c.beginPath();
  c.ellipse(a + 32, b + 54, 22, 8, 0, 0, Math.PI * 2);
  c.stroke();
  if (active) poly([[a + 27, b + 3], [a + 37, b + 3], [a + 32, b + 10]], color);
  c.lineWidth = 1;
};

// 0.90B: self-contained pixel sprites, purely presentation.
const looksB = {
  bandit: 'human red gun',
  tank: 'heavy brown shield',
  sniper: 'human purple rifle',
  boss: 'human gold gun',
  clown: 'human pink blade',
  scientist: 'human white vial',
  brute: 'heavy gold fist',
  avenger: 'human dark blade',
  mutant: 'human green claw',
  butcher: 'heavy green blade',
  slime: 'blob green',
  surgeon: 'human white blade',
  doublehead: 'double green',
  glutton: 'heavy olive',
  mother: 'heavy pink',
  lizard: 'beast green tail',
  half: 'blob green',
  vomit: 'blob olive',
  child: 'human green',
  drone: 'fly cyan',
  wolf: 'beast cyan',
  wolfguard: 'beast blue shield',
  wolfcopy: 'beast cyan',
  laser: 'turret cyan rifle',
  mechanic: 'robot orange tool',
  wheel: 'wheel cyan',
  hacker: 'fly purple',
  heavytank: 'turret blue rifle',
  scrapper: 'robot orange claw',
  minitank: 'turret cyan',
  robotdog: 'beast cyan',
  scrapdrone: 'fly orange',
  helper: 'robot white',
  cyberdog: 'beast purple',
  shieldbearer: 'robot purple shield',
  cybershot: 'robot purple rifle',
  head: 'fly pink',
  cyberfighter: 'robot red blade',
  medic: 'robot white vial',
  warcyber: 'robot gold',
  gunner: 'heavy purple rifle',
  gunhalf: 'robot purple gun',
  rat: 'beast brown tail',
  chimp: 'human brown',
  porcupine: 'beast brown spikes',
  cobra: 'snake green',
  tiger: 'beast orange stripes',
  gorilla: 'heavy brown fist',
  elephant: 'beast gray trunk',
  lion: 'beast gold mane',
  hero_mutant: 'human green claw',
  hero_corp: 'human white gun',
  hero_merc: 'human pink rifle',
  hero_robot: 'robot cyan',
  hero_gennady: 'heavy gray'
};
const colorsB = {
  red: '#e74c70',
  brown: '#aa785f',
  purple: '#a278e8',
  gold: '#e7bd58',
  pink: '#ef69bb',
  white: '#cbdce7',
  dark: '#504867',
  green: '#73ca76',
  olive: '#9aa653',
  cyan: '#52dce8',
  blue: '#6b92e9',
  orange: '#ed9955',
  gray: '#a4a6ba'
};
function pixelB(k, x, y, size, flip) {
  let [shape, tone, gear] = (looksB[k] || 'human gray').split(' '),
    col = colorsB[tone],
    dark = '#15172a',
    light = '#e5f5ff';
  c.save();
  c.translate(x, y);
  c.scale((flip ? -1 : 1) * size / 24, size / 24);
  let r = (a, b, w, h, f) => {
    c.fillStyle = f;
    c.fillRect(a, b, w, h);
  };
  r(-9, 9, 18, 2, '#111222');
  if (['human', 'heavy', 'robot', 'double'].includes(shape)) {
    let wide = shape === 'heavy' ? 8 : 5;
    r(-wide - 2, -5, wide * 2 + 4, 12, dark);
    r(-wide, -4, wide * 2, 10, col);
    r(-wide - 3, -3, 3, 8, col);
    r(wide, -3, 3, 8, col);
    r(-5, 5, 4, 5, dark);
    r(1, 5, 4, 5, dark);
    r(-5, -12, 10, 8, dark);
    r(-4, -11, 8, 6, shape === 'robot' ? col : '#d9a58b');
    r(-4, -10, 8, 2, shape === 'robot' ? '#223047' : col);
    r(-3, -8, 2, 1, light);
    r(2, -8, 2, 1, light);
    r(-wide, -3, wide * 2, 2, light);
    r(-2, 0, 4, 4, dark);
    if (shape === 'double') {
      r(4, -12, 6, 7, col);
      r(6, -9, 3, 1, light);
    }
  } else if (shape === 'beast') {
    r(-9, -4, 15, 10, dark);
    r(-8, -3, 13, 7, col);
    r(4, -7, 7, 9, col);
    r(7, -5, 2, 1, light);
    r(-7, 4, 3, 5, col);
    r(3, 4, 3, 5, col);
    r(-11, -6, 3, 4, col);
  } else if (shape === 'fly') {
    r(-8, -6, 16, 10, dark);
    r(-6, -5, 12, 8, col);
    r(-11, -7, 5, 2, col);
    r(6, -7, 5, 2, col);
    r(-4, -2, 8, 2, light);
    r(-2, 4, 4, 2, col);
  } else if (shape === 'turret') {
    r(-10, 3, 20, 6, dark);
    r(-8, 4, 16, 3, col);
    r(-7, -5, 14, 9, col);
    r(0, -7, 11, 4, light);
    r(-4, -3, 4, 3, dark);
  } else if (shape === 'wheel') {
    r(-8, -8, 16, 16, dark);
    r(-6, -6, 12, 12, col);
    r(-3, -3, 6, 6, dark);
    r(-1, -1, 2, 2, light);
  } else if (shape === 'snake') {
    r(-9, 5, 16, 4, col);
    r(3, -5, 4, 12, col);
    r(1, -9, 9, 6, col);
    r(7, -7, 2, 1, light);
  } else {
    r(-8, -3, 16, 11, col);
    r(-5, -7, 10, 5, col);
    r(-4, -3, 2, 2, light);
    r(3, -3, 2, 2, light);
  }
  if (gear === 'rifle' || gear === 'gun') {
    r(2, 0, 10, 3, dark);
    r(4, -1, 9, 2, light);
  }
  if (gear === 'shield') {
    r(5, -4, 6, 12, dark);
    r(6, -3, 4, 10, col);
    r(7, 0, 2, 3, light);
  }
  if (gear === 'blade' || gear === 'claw') {
    r(8, -8, 2, 12, light);
    r(6, 2, 6, 2, col);
  }
  if (gear === 'vial' || gear === 'tool') {
    r(7, -2, 4, 7, '#63ffd1');
  }
  if (gear === 'stripes' || gear === 'spikes' || gear === 'mane') {
    for (let i = 0; i < 3; i++) r(-7 + i * 4, -5, 2, 7, gear === 'mane' ? '#b76b39' : dark);
  }
  if (gear === 'trunk') r(9, -1, 3, 9, col);
  if (gear === 'tail') r(-12, -5, 4, 2, col);
  c.restore();
}
hero = function (t, a, b, active) {
  let col = {
    blue: '#43e6ff',
    red: '#ff5488',
    green: '#69ff9a',
    purple: '#c19aff'
  }[t] || '#fff';
  c.save();
  c.strokeStyle = col;
  c.lineWidth = active ? 3 : 1;
  c.beginPath();
  c.ellipse(a + 32, b + 52, 22, 8, 0, 0, Math.PI * 2);
  c.stroke();
  pixelB('hero_' + (g[t].hero || 'merc'), a + 32, b + 31, 46, false);
  if (active) poly([[a + 27, b + 2], [a + 37, b + 2], [a + 32, b + 9]], col);
  c.restore();
};
drawBattle = function (w, h) {
  let b = g.battle,
    s = Math.min(w / 480, (h - 115) / 300),
    ox = (w - 480 * s) / 2;
  c.save();
  c.translate(ox, 35);
  c.scale(s, s);
  for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) {
    let a = 20 + x * 30 + y % 2 * 15,
      cy = 18 + y * 26,
      z = atCell(b, x, y);
    poly([[a, cy - 17], [a + 15, cy - 8], [a + 15, cy + 8], [a, cy + 17], [a - 15, cy + 8], [a - 15, cy - 8]], cellColor(b, b.units[b.active], x, y, z, false));
    c.strokeStyle = guardCell(b, x, y) ? '#ffdb48' : '#795379';
    c.stroke();
    if (z) {
      let col = z.side === 'a' ? '#48eaff' : '#ff5488';
      c.strokeStyle = col;
      c.strokeRect(a - 11, cy - 11, 22, 22);
      pixelB(z.k, a, cy, 22, z.side === 'e');
      c.fillStyle = '#111222';
      c.fillRect(a - 11, cy + 10, 22, 3);
      c.fillStyle = col;
      c.fillRect(a - 11, cy + 10, 22 * Math.max(0, Math.min(1, z.hp / (types[z.k][2] + (z.extra || 0)))), 3);
      c.fillStyle = '#fff';
      c.font = 'bold 7px monospace';
      c.textAlign = 'center';
      c.fillText(z.hp + ' HP', a, cy + 17);
      if (z.id === b.active) {
        c.strokeStyle = 'yellow';
        c.strokeRect(a - 13, cy - 13, 26, 26);
        c.fillStyle = '#fff';
        c.fillText(types[z.k][0], a, cy - 14);
      }
    }
  }
  c.restore();
  c.fillStyle = '#ffdb48';
  c.font = '16px monospace';
  c.textAlign = 'left';
  c.fillText('РАУНД ' + b.round + ' | ЭНЕРГИЯ ' + b.energy + ' | ' + b.log, 12, 22);
  c.font = '12px monospace';
  (Array.isArray(b.events) ? b.events : []).slice(-3).forEach((e, i) => c.fillText(e, 12, h - 42 + i * 14));
};

// 0.90C: visual-only arena effects, derived from received snapshots.
const drawArenaC = drawBattle;
let visualC = null,
  fxC = [],
  battleKeyC = null;
function centerC(u) {
  return [20 + u.x * 30 + u.y % 2 * 15, 18 + u.y * 26];
}
function observeC(b, now) {
  let key = [g.turn, b.instance230 || b.key, b.pvp, b.guardJ, b.test].join('|');
  let next = {};
  Object.values(b.units).forEach(u => next[u.id] = {
    ...u
  });
  if (!visualC || battleKeyC !== key || b.round < visualC.round) {
    fxC = [];
  } else {
    for (let id in next) {
      let u = next[id],
        old = visualC.units[id];
      if (!old) {
        if (u.hp > 0) fxC.push({
          kind: 'spawn',
          u,
          start: now
        });
        continue;
      }
      if (old.hp > u.hp && old.hp > 0) fxC.push({
        kind: u.hp <= 0 ? 'death' : 'hit',
        u,
        n: old.hp - u.hp,
        start: now
      });
      if (old.hp < u.hp && old.hp > 0) fxC.push({
        kind: 'heal',
        u,
        n: u.hp - old.hp,
        start: now
      });
      if (old.hp > 0 && u.hp > 0 && (old.x !== u.x || old.y !== u.y)) fxC.push({
        kind: 'move',
        u,
        old,
        start: now
      });
    }
  }
  visualC = {
    round: b.round,
    units: next
  };
  battleKeyC = key;
  fxC = fxC.filter(f => now - f.start < 650).slice(-32);
}
drawBattle = function (w, h) {
  let b = g.battle,
    now = performance.now();
  observeC(b, now);
  let bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#15102e');
  bg.addColorStop(.55, '#0c2032');
  bg.addColorStop(1, '#23102d');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) {
    let x = i * w / 18;
    c.fillStyle = i % 2 ? '#39264c' : '#183a4b';
    c.fillRect(x, 32, w / 18 - 3, Math.max(0, h - 85));
  }
  drawArenaC(w, h);
  let scale = Math.min(w / 480, (h - 115) / 300);
  if (scale <= 0) return;
  c.save();
  c.translate((w - 480 * scale) / 2, 35);
  c.scale(scale, scale);
  for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) if (blocked(x, y)) {
    let [a, z] = centerC({
      x,
      y
    });
    c.fillStyle = '#161e2d';
    c.fillRect(a - 10, z - 9, 20, 17);
    c.fillStyle = '#a05b37';
    c.fillRect(a - 10, z - 9, 20, 3);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = '#ffcb57';
      c.fillRect(a - 8 + i * 7, z - 7, 3, 5);
    }
  }
  let active = b.units[b.active];
  if (active && active.hp > 0) {
    let [x, y] = centerC(active);
    c.strokeStyle = '#ffe36a';
    c.lineWidth = 1.5;
    c.globalAlpha = .65 + .3 * Math.sin(now / 180);
    c.beginPath();
    c.ellipse(x, y + 9, 12, 5, 0, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha = 1;
  }
  for (let f of fxC) {
    let t = (now - f.start) / 650,
      [x, y] = centerC(f.u);
    c.globalAlpha = 1 - t;
    let col = f.kind === 'heal' ? '#70ffac' : f.kind === 'spawn' ? '#59f7ff' : '#ff668c';
    c.strokeStyle = col;
    c.fillStyle = col;
    if (f.kind === 'move') {
      let [a, z] = centerC(f.old);
      c.strokeStyle = '#64eaff';
      c.setLineDash([3, 3]);
      c.beginPath();
      c.moveTo(a, z);
      c.lineTo(x, y);
      c.stroke();
      c.setLineDash([]);
    } else {
      c.beginPath();
      c.arc(x, y, 6 + 16 * t, 0, Math.PI * 2);
      c.stroke();
      if (f.kind === 'death') pixelB(f.u.k, x, y, 22 * (1 - t), f.u.side === 'e');
      if (f.n) {
        c.font = 'bold 12px monospace';
        c.textAlign = 'center';
        c.fillText((f.kind === 'heal' ? '+' : '−') + f.n, x, y - 14 - 18 * t);
      }
    }
  }
  c.restore();
};
function orientationC() {
  let pad = $('pad');
  let active = pad.style.display === 'flex';
  $('rotateC').hidden = !active || !matchMedia('(orientation:portrait)').matches;
}
window.addEventListener('resize', () => {
  orientationC();
  draw();
});
new MutationObserver(orientationC).observe($('pad'), {
  attributes: true,
  attributeFilter: ['style']
});
orientationC();
let lastFrameC = 0;
function frameC(now) {
  if (now - lastFrameC > 66) {
    lastFrameC = now;
    if (g && g.battle && $('screen').style.display === 'block' && !document.hidden) draw();else if (!g || !g.battle) {
      visualC = null;
      fxC = [];
      window.battleFX2348?.reset();
    }
  }
  requestAnimationFrame(frameC);
}
requestAnimationFrame(frameC);
// NEON FM: original procedural synthwave, local audio on the game screen.

;
window.modules230.add("arena");
