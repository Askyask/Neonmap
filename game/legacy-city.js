// 1.0: shared strategic map, district art and actual multiplayer actions.
const art100 = [];
for (let j = 0; j < 4; j++) lazy266(art100, j, sharedImageData[j]);
const frames100 = [[sharedImageData[4], sharedImageData[5], sharedImageData[6], sharedImageData[7]], [sharedImageData[8], sharedImageData[9], sharedImageData[10], sharedImageData[11]], [sharedImageData[12], sharedImageData[13], sharedImageData[14], sharedImageData[15]], [sharedImageData[16], sharedImageData[17], sharedImageData[18], sharedImageData[19]]].map(row => row.map(src => {
  let i = new Image();
  i.src = src;
  return i;
}));
const casino100 = sharedImageData[20];
const oldDraw100 = draw,
  oldNew100 = newGame;
const names100 = ['Центр', 'Промзона', 'Трущобы', 'Жилой район'];
const kinds100 = ['mutant', 'corp', 'merc', 'robot', 'gennady', 'octopus', 'veteran','industrial'];
frames100.push([0,1,2,3].map(n=>{const im=new Image(); im.src='game/media/gennady/'+n+'.png'; return im;}));
frames100.push([0,1,2,3].map(n=>{const im=new Image(); im.src='game/media/octopus/'+n+'.png'; return im;}));
frames100.push([0,1,2,3].map(n=>{const im=new Image(); im.src='game/media/veteran/'+n+'.png'; return im;}));
frames100.push([0,1,2,3].reduce((row,n)=>Object.defineProperty(row,n,{get(){return mechanic2317(false,n)}}),[]));
const oldPlaces100 = {
  ...places
};
Object.keys(places).forEach(k => delete places[k]);
Object.assign(places, {
  '2,3': 'hideout',
  '45,44': 'hideout',
  '45,3': 'hideout',
  '2,44': 'hideout',
  '4,3': 'bar',
  '8,3': 'casino',
  '4,8': 'shop',
  '8,8': 'blackmarket',
  '16,3': 'shop',
  '20,8': 'hospital',
  '28,3': 'bar',
  '32,8': 'shop',
  '40,3': 'bar',
  '40,8': 'hospital',
  '4,39': 'bar',
  '8,44': 'shop',
  '16,39': 'blackmarket',
  '20,44': 'casino',
  '28,39': 'shop',
  '32,44': 'hospital',
  '40,39': 'bar'
});
Object.assign(homesC, {
  blue: [2, 3],
  red: [45, 44],
  green: [45, 3],
  purple: [2, 44]
});
road = function (x, y) {
  return x >= 0 && y >= 0 && x < 48 && y < 48 && !places[x + ',' + y] && ([0, 5, 6, 11].includes(y % 12) || [0, 5, 6, 11].includes(x % 12));
};
building = function (x, y) {
  return x >= 0 && y >= 0 && x < 48 && y < 48 && (!!places[x + ',' + y] || !road(x, y) && ![1, 4, 7, 10].includes(y % 12) && ![1, 4, 7, 10].includes(x % 12));
};
newGame = function (id) {
  let v = oldNew100(id);
  v.map100 = true;
  for (let h of slots) {
    let p = v[h],
      a = homesC[h];
    p.x = a[0];
    p.y = a[1] === 3 ? 4 : 43;
    p.seen = {};
    explore(p);
    for (let k of ['loot', 'gangs', 'eventsI']) if (v[k]) delete v[k][p.x + '_' + p.y];
  }
  return v;
};
// The previous generator only selected every fourth row, so add encounters to walkable sidewalks.
const new100 = newGame;
newGame = function (id) {
  let v = new100(id);
  let seed = parseInt(id.slice(0, 8), 16) >>> 0;
  for (let y = 4; y < 48; y++) for (let x = 1; x < 47; x++) {
    let k = x + '_' + y;
    if (building(x, y) || road(x, y) || v.gangs[k] || v.loot[k] || v.eventsI?.[k] || slots.some(h => v[h].x === x && v[h].y === y)) continue;
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    if (seed % 13 === 0) v.gangs[k] = {
      taken: 0
    };
  }
  return v;
};
const sz100 = 96,
  block100 = 1152,
  motion100 = {};
let last100 = 0;
const cache101 = [];
function block101(i) {
  if (cache101[i]) return cache101[i];
  let im = art100[i];
  if (!im.naturalWidth) return null;
  let cv = document.createElement('canvas');
  cv.width = cv.height = 1152;
  let t = cv.getContext('2d'),
    W = im.naturalWidth,
    H = im.naturalHeight,
    S = 96;
  // Preserve source facades, split them into four separate city blocks.
  t.fillStyle = '#141322';
  t.fillRect(0, 0, 1152, 1152);
  for (let yy = 0; yy < 12; yy++) for (let xx = 0; xx < 12; xx++) {
    let X = xx * S,
      Y = yy * S;
    if ([0, 5, 6, 11].includes(xx) || [0, 5, 6, 11].includes(yy)) {
      t.drawImage(im, W * .45, H * .45, W * .10, H * .07, X, Y, S, S);
      t.fillStyle = '#12132166';
      t.fillRect(X, Y, S, S);
    } else {
      t.fillStyle = '#34283c';
      t.fillRect(X, Y, S, S);
      t.strokeStyle = '#4e3853';
      for (let j = 0; j < 4; j++) {
        t.strokeRect(X + j * 24, Y, 24, 48);
        t.strokeRect(X + j * 24, Y + 48, 24, 48);
      }
    }
  }
  for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) {
    let x = (k ? 7 : 1) * S,
      y = (r ? 7 : 1) * S;
    let sx = W * (k ? .51 : .055),
      sw = W * .435,
      sy = H * (r ? .56 : 0),
      sh = H * (r ? .32 : .38);
    t.drawImage(im, sx, sy, sw, sh, x + S, y + S, 2 * S, 2 * S);
  }
  // Road markings are drawn only along uninterrupted road segments.
  t.fillStyle = '#9d8994';
  for (let y of [0, 6]) for (let x = 0; x < 1152; x += 48) {
    if (![0, 5, 6, 11].includes(Math.floor(x / S))) t.fillRect(x, y * S + 3, 25, 3);
  }
  for (let x of [0, 6]) for (let y = 0; y < 1152; y += 48) {
    if (![0, 5, 6, 11].includes(Math.floor(y / S))) t.fillRect(x * S + 3, y, 3, 25);
  }
  cache101[i] = cv;
  return cv;
}
function draw100() {
  if (!g?.started || g.battle || g.resultG || !g.map100) return oldDraw100();
  let cv = $('map');
  if (!cv.clientWidth || !cv.clientHeight) return;
  let w = 960,
    h = Math.round(w * cv.clientHeight / cv.clientWidth);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = true;
  let p = g[g.turn],
    now = performance.now(),
    m = motion100[g.turn];
  if (!m) m = motion100[g.turn] = {
    x: p.x,
    y: p.y,
    fromX: p.x,
    fromY: p.y,
    t: now - 300,
    dir: 1
  };
  if (m.x !== p.x || m.y !== p.y) {
    m.fromX = m.x;
    m.fromY = m.y;
    m.dir = p.x === m.x ? m.dir : p.x > m.x ? 1 : -1;
    m.x = p.x;
    m.y = p.y;
    m.t = now;
    if (Math.abs(m.fromX - m.x) + Math.abs(m.fromY - m.y) > 1) {
      m.fromX = m.x;
      m.fromY = m.y;
    }
  }
  let f = Math.min(1, (now - m.t) / 220),
    px = (m.fromX + (m.x - m.fromX) * f + .5) * sz100,
    py = (m.fromY + (m.y - m.fromY) * f + .5) * sz100,
    ox = Math.round(Math.max(0, Math.min(48 * sz100 - w, px - w / 2))),
    oy = Math.round(Math.max(0, Math.min(48 * sz100 - h, py - h / 2)));
  rect(0, 0, w, h, '#10091d');
  for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
    let a = bx * block100 - ox,
      b = by * block100 - oy;
    if (a > w || b > h || a + block100 < 0 || b + block100 < 0) continue;
    let tile = block101((bx >= 2 ? 1 : 0) + (by >= 2 ? 2 : 0));
    if (tile) c.drawImage(tile, a, b, block100, block100);
  }
  let minX = Math.max(0, Math.floor(ox / sz100)),
    maxX = Math.min(47, Math.ceil((ox + w) / sz100)),
    minY = Math.max(0, Math.floor(oy / sz100)),
    maxY = Math.min(47, Math.ceil((oy + h) / sz100));
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    let a = x * sz100 - ox,
      b = y * sz100 - oy,
      k = x + '_' + y,
      d = Math.max(Math.abs(x - p.x), Math.abs(y - p.y));
    if (d > 5) continue;
    let place = places[x + ',' + y];
    if (place) {
      let n = place === 'blackmarket' ? 'shop' : place;
      sprite(n, a + 3, b + 3, 90, 90, true);
    }
    if (g.loot?.[k] && !g.loot[k].taken) city97Pic('crate', a + 30, b + 45, 36, 36);
    if (g.gangs?.[k] && !g.gangs[k].taken) {
      for (let j = 0; j < 3; j++) city97Pic('person' + (j + 2), a + 15 + j * 22, b + 35, 24, 46);
      if (g.gangs[k].bossF) city97Mark(a + 48, b + 30, '★', '#ffdc64');
    }
    if (g.eventsI?.[k] && !g.eventsI[k].taken) city97Mark(a + 48, b + 45, '?', '#d3a0ff');
    if (taxiSpot100(x, y)) {
      if (transport56.naturalWidth) ride56(c, transport56, 0, a + 48, b + 57, 78, performance.now());else city97Pic('taxicar', a + 20, b + 25, 55, 65);
    }
  }
  for (let t of slots) {
    let q = g[t];
    if (!g.members?.[t] || !q || q.x >= 48 || Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) > 5) continue;
    let a = (q.x + .5) * sz100 - ox,
      b = (q.y + .5) * sz100 - oy;
    if (t === g.turn) {
      a = px - ox;
      b = py - oy;
    }
    let row = frames100[kinds100.indexOf(q.hero)] || frames100[0],
      im = q.hero==="industrial"?industrialFrame2317(t===g.turn && f<1,Math.max(0,now-m.t)):row[t === g.turn && f < 1 ? Math.floor((now - m.t) / 70) % 4 : 0];
    c.strokeStyle = t === g.turn ? '#55efff' : '#ff6caa';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(a, b + 4, 16, 5, 0, 0, 7);
    c.stroke();
    if (im.naturalWidth) {
      let hh = 58,
        ww = hh * im.naturalWidth / im.naturalHeight;
      c.save();
      c.translate(a, b);
      if (t === g.turn && m.dir < 0) c.scale(-1, 1);
      c.drawImage(im, -ww / 2, -hh, ww, hh);
      c.restore();
    }
  }
  if (p.police) {
    city97Pic('car', px - ox + 28, py - oy - 30, 60, 36);
    rect(px - ox + 50, py - oy - 24, 8, 4, Math.floor(now / 200) % 2 ? '#ff3355' : '#4488ff');
  }
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    let d = Math.max(Math.abs(x - p.x), Math.abs(y - p.y));
    if (d > 5) rect(x * sz100 - ox, y * sz100 - oy, sz100, sz100, p.seen?.[x + '_' + y] ? '#090819aa' : '#090819');
  }
  c.textAlign = 'left';
  c.fillStyle = '#ffb6e7';
  c.font = '14px monospace';
  c.fillText(names100[(p.x >= 24 ? 1 : 0) + (p.y >= 24 ? 2 : 0)], 12, 22);
}
draw = draw100;
function tick100(now) {
  if (now - last100 > 33 && g?.map100 && !g.map102 && g.started && !g.battle && !g.resultG && $('screen').style.display === 'block' && !document.hidden) {
    let m = motion100[g.turn];
    if (m && now - m.t < 250 || g[g.turn]?.police) {
      last100 = now;
      draw100();
    }
  }
  requestAnimationFrame(tick100);
}
function taxiSpot100(x, y) {
  return x % 12 === 1 && y % 12 === 5;
}
const taxiOld100 = taxiMenu;
taxiMenu = function () {
  if (g?.map100 && g[mySlot]?.taxi && ![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => taxiSpot100(g[mySlot].x + a, g[mySlot].y + b))) {
    let root = openPanel('NEON TAXI');
    line(root, 'Подойдите к жёлтой машине на улице.');
    return;
  }
  return taxiOld100();
};
const enc100 = encounter92;
encounter92 = function (key, q) {
  return q?.police100 ? {
    army: Array(6).fill('policeofficer'),
    positions: [[13, 1], [13, 3], [13, 5], [13, 7], [13, 9], [14, 5]],
    name: 'Патруль'
  } : enc100(key, q);
};
const finish100 = finish;
finish = function (v, win) {
  let b = v.battle;
  if (!b?.police100) return finish100(v, win);
  let p = v[v.turn];
  saveHealth(p, b, v.day);
  delete v.gangs[b.key];
  delete v.battle;
  delete p.police;
  p.incidents = 0;
  if (!win) p.lives = Math.max(0, (p.lives ?? 10) - 1);
  v.notice = win ? 'Патруль отступил' : 'Поражение от полиции';
  if (!checkResultG(v) && p.lives === 0) nextTurnG(v);
};
const policeOld100 = policeMenu60;
policeMenu60 = function () {
  if (!g?.map100) return policeOld100();
  if (g.turn !== mySlot || !g[mySlot].police || g.battle) return;
  let root = openPanel('Полиция'),
    fine = g[mySlot].hero === 'corp' ? 250 : 500;
  for (let [label, cost] of [['Штраф', fine], ['Взятка', Math.ceil(fine * .7)]]) line(root, label + ' ' + cost, 'Оплатить', () => act60((v, p) => {
    if (p.police && p.cash >= cost) {
      p.cash -= cost;
      delete p.police;
      p.incidents = 0;
    }
  }));
  line(root, 'Сопротивление', 'Вступить в бой', () => {
    $('modal').close();
    update(v => {
      let p = v[v.turn];
      if (!p.police || v.battle) return v;
      let key = 'police100';
      v.gangs[key] = {
        police100: true,
        taken: 0
      };
      startBattle(v, key);
      if (v.battle) {
        v.battle.police100 = true;
        delete p.police;
      } else delete v.gangs[key];
      return v;
    });
  });
};
// Optional local music: no unlicensed tracks embedded; only TV playback.
let localMusic100 = null;
const musicBtn100 = document.createElement('button');
musicBtn100.textContent = 'Своя музыка';
musicBtn100.onclick = () => {
  let input = document.createElement('input');
  input.type = 'file';
  input.accept = 'audio/*';
  input.multiple = true;
  input.onchange = () => {
    let files = Array.from(input.files);
    if (!files.length) return;
    let n = 0;
    if (localMusic100) localMusic100.pause();
    fmStop();
    let a = localMusic100 = new Audio();
    let url;
    function next() {
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(files[n++ % files.length]);
      a.src = url;
      a.volume = .35;
      a.play().catch(() => {});
    }
    a.onended = next;
    next();
  };
  input.click();
};
$('screen').appendChild(musicBtn100);
const fmSync100 = fmSync;
fmSync = function () {
  if (localMusic100) {
    let r = fmState(g);
    localMusic100.volume = r.volume / 100;
    if (!r.on) localMusic100.pause();else if (localMusic100.paused) localMusic100.play().catch(() => {});
    return;
  }
  fmSync100();
};
// New map requires a fresh room. Keep old diagnostics available.

const map102 = new Image();
const h102 = [[246, 289], [516, 566], [735, 773], [995, 1024]],
  v102 = [[435, 495, 0, 289], [930, 990, 0, 289], [1290, 1340, 0, 289], [346, 395, 289, 516], [725, 775, 289, 773], [1135, 1185, 289, 773], [440, 490, 516, 773], [390, 438, 773, 1024], [730, 780, 773, 1024], [1190, 1240, 773, 1024]];
function xy102(x, y) {
  return [(x + .5) * 32, (y + .5) * 1024 / 48];
}
function street102(x, y, pad = 0) {
  if (x < 0 || y < 0 || x >= 48 || y >= 48) return false;
  let [a, b] = xy102(x, y);
  return h102.some(([l, r]) => b >= l - pad && b <= r + pad) || v102.some(([l, r, t, d]) => a >= l - pad && a <= r + pad && b >= t - pad && b <= d + pad);
}
Object.keys(places).forEach(k => delete places[k]);
Object.assign(places, {
  '7,10': 'hideout',
  '44,45': 'hideout',
  '35,10': 'hideout',
  '5,45': 'hideout',
  '22,10': 'casino',
  '35,11': 'bar',
  '18,23': 'hospital',
  '27,23': 'bar',
  '32,23': 'hideout',
  '42,23': 'shop',
  '6,22': 'blackmarket',
  '18,45': 'shop',
  '29,45': 'bar',
  '42,45': 'shop'
});
Object.assign(homesC, {
  blue: [7, 10],
  red: [44, 45],
  green: [35, 10],
  purple: [5, 45]
});
road = (x, y) => street102(x, y) && !places[x + ',' + y];
building = (x, y) => !street102(x, y, 15) || !!places[x + ',' + y];
const spawn102 = {
  blue: [7, 12],
  red: [44, 47],
  green: [35, 12],
  purple: [5, 47]
};
const gen102 = oldNew100;
newGame = function (id) {
  let v = gen102(id);
  v.map100 = true;
  v.map102 = true;
  for (let k of slots) {
    let p = v[k];
    [p.x, p.y] = spawn102[k];
    p.seen = {};
    explore(p);
    for (let n of ['loot', 'gangs', 'eventsI']) if (v[n]) delete v[n][p.x + '_' + p.y];
  }
  return v;
};
taxiSpot100 = (x, y) => [[10, 12], [30, 25], [15, 35], [38, 47]].some(([a, b]) => x === a && y === b) && road(x, y);
function safe104(a, b, d) {
  let best = null,
    dist = Infinity;
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    if (district97(x, y) !== d || building(x, y) || !road(x, y)) continue;
    let exits = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => road(x + i, y + j)).length;
    if (exits < 2) continue;
    let n = Math.abs(x - a) + Math.abs(y - b);
    if (n < dist) {
      best = [x, y];
      dist = n;
    }
  }
  return best || [7, 12];
}
const npc106 = {};
for (const [k, src] of Object.entries({
  "escort0": "assets/17aaad0e14db49d7a7522d99.png",
  "escort1": "assets/626dcd6bbc3875141bb75687.png",
  "escort2": "assets/219b661802c54940af1ee862.png",
  "addict0": "assets/f33429addf015783f2da2dd5.png",
  "addict1": "assets/3df85154dc89cd931aeabfe7.png",
  "addict2": "assets/4ef574aca466aa1c7ac45312.png",
  "homeless0": "assets/88f7beff5bdee59bcb813082.png",
  "homeless1": "assets/1a7029f2fdcb0989818339af.png",
  "homeless3": "assets/73e0a4e6f808ae42bde3dd12.png",
  "gang0": "assets/36f09856f4e5bae6ec218d3d.png",
  "gang1": "assets/19ee7e10ca102da6f7d20b29.png",
  "gang2": "assets/d1bab467f63d39221372d3b9.png",
  "gang3": "assets/5fb5fe798d9adb058cf48d31.png",
  "guard0": "assets/1f1bb661f0cc3dbf42a4b641.png",
  "guard1": "assets/3391510e136e1563892531e3.png",
  "person2": "assets/ac5930b8a668a8bd6621a4b4.png",
  "person3": "assets/b81211e7e1606d9c7042bdc8.png",
  "person4": "assets/07e45646001d507caf4f7ed0.png",
  "person": "assets/78bdb1c34708d9b4168c5242.png"
})) {
  lazy266(npc106, k, src, true);
}
Object.defineProperty(npc106, 'escort3', {
  get: () => npc106.escort2
});
const people104 = [[150, 239, 'escort0'], [300, 239, 'person2'], [570, 239, 'person3'], [840, 239, 'person4'], [1100, 239, 'escort2'], [1400, 239, 'person'], [170, 490, 'homeless0'], [470, 510, 'person3'], [650, 510, 'addict0'], [850, 520, 'escort1'], [1060, 520, 'person4'], [1370, 520, 'gang0'], [120, 730, 'person2'], [560, 730, 'homeless1'], [850, 730, 'addict1'], [1050, 730, 'gang2'], [1370, 730, 'person3'], [190, 990, 'person4'], [550, 990, 'person2'], [950, 990, 'escort3'], [1390, 990, 'homeless3']];
const transport56 = new Image();
const rideFrames56 = {
  "0": [4, 4, 248, 113],
  "1": [260, 4, 248, 111],
  "2": [516, 4, 122, 184],
  "3": [772, 4, 123, 184],
  "4": [4, 196, 103, 184],
  "5": [260, 196, 101, 184],
  "6": [516, 196, 98, 184],
  "7": [772, 196, 90, 184],
  "8": [4, 388, 192, 184],
  "9": [260, 388, 176, 184],
  "10": [516, 388, 187, 184],
  "11": [772, 388, 212, 184],
  "12": [4, 580, 126, 184],
  "13": [260, 580, 233, 184],
  "14": [516, 580, 104, 184],
  "15": [772, 580, 149, 184],
  "16": [4, 772, 248, 89],
  "17": [260, 772, 248, 75],
  "18": [516, 772, 248, 97],
  "19": [772, 772, 248, 93],
  "20": [4, 964, 248, 106],
  "21": [260, 964, 248, 123],
  "22": [516, 964, 72, 184],
  "23": [772, 964, 77, 184],
  "24": [4, 1156, 70, 184],
  "25": [260, 1156, 76, 128],
  "26": [516, 1156, 48, 128],
  "27": [772, 1156, 72, 128],
  "28": [4, 1348, 46, 128],
  "29": [260, 1348, 79, 128],
  "30": [516, 1348, 47, 128],
  "31": [772, 1348, 78, 128],
  "32": [4, 1540, 52, 128],
  "33": [260, 1540, 82, 128],
  "34": [516, 1540, 51, 128],
  "35": [772, 1540, 79, 128],
  "36": [4, 1732, 50, 128],
  "37": [260, 1732, 79, 128],
  "38": [516, 1732, 36, 128],
  "39": [772, 1732, 79, 128],
  "40": [4, 1924, 41, 128]
};
function ride56(t, pic, id, cx, cy, w, time, dir = 1) {
  const frame = rideFrames56[id],
    h = Math.round(w * frame[3] / frame[2]),
    police = id === 1 || id === 3;
  t.save();
  t.translate(Math.round(cx), Math.round(cy));
  t.scale(dir, 1);
  t.fillStyle = '#080315ba';
  t.beginPath();
  t.ellipse(0, h * .36, w * .54, h * .235, 0, 0, 7);
  t.fill();
  t.imageSmoothingEnabled = true;
  t.drawImage(pic, ...frame, -w * .5, -h * .5, w, h);
  t.globalCompositeOperation = 'lighter';
  function bloom(x, y, size, c) {
    const rad = t.createRadialGradient(x, y, 0, x, y, size);
    rad.addColorStop(0, c + 'bb');
    rad.addColorStop(.22, c + '65');
    rad.addColorStop(1, c + '00');
    t.fillStyle = rad;
    t.fillRect(x - size, y - size, size * 2, size * 2);
  }
  if (police) {
    let r = Math.floor(time / 275) % 2;
    for (let side of [-1, 1]) {
      const on = side === 1 === (r === 1);
      const x = side * w * (id === 1 ? .066 : .135),
        y = h * (id === 1 ? -.418 : -.268),
        tone = side > 0 ? '#229bff' : '#ff1638';
      bloom(x, y, (on ? 1.18 : .45) * h * .72, tone);
      if (on) {
        t.fillStyle = '#fff9ff';
        t.fillRect(x - w * .043, y - 1, w * .086, 2);
        t.globalAlpha *= .28;
        bloom(x * 2, h * .45, w * .56, tone);
        t.globalAlpha /= .28;
      }
    }
  } else if (id === 0 || id === 2) bloom(0, -h * (id === 0 ? .37 : .25), h * .46, '#ffb31c');
  if (id < 2 || id > 3) {
    bloom(w * .47, h * .13, h * .49, '#ccf6ff');
    bloom(-w * .47, h * .09, h * .35, '#ff2145');
  } else for (let j of [-1, 1]) bloom(w * j * .31, h * .29, w * .37, '#fff2b5');
  t.restore();
}
function drawVehicle3D(kind, x, y, now) {
  if (transport56.naturalWidth) return ride56(c, transport56, kind === "police" ? 1 : 0, x, y, 54, now);
  let police = kind === 'police';
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.52)';
  c.beginPath();
  c.ellipse(2, 5, 21, 12, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#080a15';
  for (let yy of [-9, 6]) {
    c.fillRect(-15, yy, 5, 5);
    c.fillRect(10, yy, 5, 5);
  }
  let body = c.createLinearGradient(-14, 0, 14, 0);
  body.addColorStop(0, police ? '#26364c' : '#5e254f');
  body.addColorStop(.45, police ? '#91a7b7' : '#f156ae');
  body.addColorStop(1, police ? '#26364c' : '#762f76');
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(-12, -14);
  c.lineTo(9, -14);
  c.lineTo(15, -8);
  c.lineTo(15, 12);
  c.lineTo(10, 16);
  c.lineTo(-11, 16);
  c.lineTo(-15, 10);
  c.lineTo(-15, -8);
  c.closePath();
  c.fill();
  c.strokeStyle = police ? '#d9eafa' : '#ffbce7';
  c.lineWidth = 1.4;
  c.stroke();
  c.fillStyle = police ? '#173147' : '#27203d';
  c.beginPath();
  c.moveTo(-9, -9);
  c.lineTo(7, -9);
  c.lineTo(11, -5);
  c.lineTo(10, 2);
  c.lineTo(-10, 2);
  c.closePath();
  c.fill();
  c.fillStyle = '#152031';
  c.fillRect(-10, 5, 20, 6);
  c.fillStyle = police ? '#e9f0fb' : '#ffdf7a';
  c.fillRect(-10, 12, 4, 2);
  c.fillRect(6, 12, 4, 2);
  if (police) {
    c.fillStyle = '#eef4ff';
    c.fillRect(-2, 5, 4, 4);
    let blink = Math.floor(now / 150) % 2;
    c.fillStyle = blink ? '#ff344d' : '#277dff';
    c.fillRect(-7, -3, 6, 3);
    c.fillStyle = blink ? '#277dff' : '#ff344d';
    c.fillRect(1, -3, 6, 3);
  } else {
    c.fillStyle = '#ffe9a6';
    c.fillRect(-4, -1, 8, 4);
    c.fillStyle = '#ffdc63';
    c.fillRect(-2, -2, 4, 2);
    c.fillStyle = '#efbf43';
    for (let yy of [6, 9, 12]) c.fillRect(-13, yy, 3, 2);
  }
  c.restore();
}
let policeArrival100 = {
  key: "",
  start: 0
};
function draw102() {
  if (!g?.started || g.battle || g.resultG || !g.map102) return oldDraw100();
  let cv = $('map');
  if (!cv.clientWidth || !cv.clientHeight) return;
  if (!map102.src) {
    map102.src = 'assets/cd3ff5a1a72e4ae215829461.webp';
    transport56.src = 'city266/street56.webp';
  }
  if (canal231.zone(g[g.turn])) return canal231.drawZone(cv, g[g.turn]);
  let ratio = cv.clientHeight / cv.clientWidth,
    w = Math.min(1280, Math.floor(1024 / ratio)),
    h = Math.round(w * ratio);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = true;
  let p = g[g.turn],
    now = performance.now(),
    m = motion100[g.turn];
  if (!m) m = motion100[g.turn] = {
    x: p.x,
    y: p.y,
    fromX: p.x,
    fromY: p.y,
    t: now - 300,
    dir: 1
  };
  if (m.x !== p.x || m.y !== p.y) {
    m.fromX = m.x;
    m.fromY = m.y;
    m.dir = p.x === m.x ? m.dir : p.x > m.x ? 1 : -1;
    m.x = p.x;
    m.y = p.y;
    m.t = now;
    if (Math.abs(m.fromX - m.x) + Math.abs(m.fromY - m.y) > 1) {
      m.fromX = m.x;
      m.fromY = m.y;
    }
  }
  let f = Math.min(1, (now - m.t) / 220),
    S = 32,
    T = 1024 / 48,
    px = (m.fromX + (m.x - m.fromX) * f + .5) * S,
    py = (m.fromY + (m.y - m.fromY) * f + .5) * T,
    ox = Math.max(0, Math.min(1536 - w, px - w / 2)),
    oy = Math.max(0, Math.min(1024 - h, py - h / 2));
  rect(0, 0, w, h, '#10091d');
  if (map102.naturalWidth) c.drawImage(map102, -ox, -oy, 1536, 1024);
  for (let [u, v, k] of people104) {
    if (u < ox - 50 || u > ox + w + 50 || v < oy - 50 || v > oy + h + 50) continue;
    let im = npc106[k];
    if (im && im.complete && im.naturalWidth) {
      let hh = k === 'homeless3' ? 23 : k === 'homeless1' || k === 'addict0' || k === 'addict2' ? 35 : 48,
        ww = hh * im.naturalWidth / im.naturalHeight;
      c.drawImage(im, u - ox - ww / 2, v - oy - hh, ww, hh);
    }
  }
  let x0 = Math.max(0, Math.floor(ox / S)),
    x1 = Math.min(47, Math.ceil((ox + w) / S)),
    y0 = Math.max(0, Math.floor(oy / T)),
    y1 = Math.min(47, Math.ceil((oy + h) / T));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let a = x * S - ox,
      b = y * T - oy,
      k = x + '_' + y,
      d = Math.max(Math.abs(x - p.x), Math.abs(y - p.y));
    if (d > 5) continue;
    if (g.loot?.[k] && !g.loot[k].taken) city97Pic('crate', a + 8, b + 3, 16, 16);
    if (g.gangs?.[k] && !g.gangs[k].taken) {
      for (let j = 0; j < 3; j++) {
        let im = npc106['gang' + j];
        if (im.naturalWidth) {
          let hh = 45,
            ww = hh * im.naturalWidth / im.naturalHeight;
          c.drawImage(im, a - 7 + j * 16 - ww / 2, b + 12 - hh, ww, hh);
        }
      }
      if (g.gangs[k].bossF) city97Mark(a + 16, b - 15, '★', '#ffdc64');
    }
    if (g.eventsI?.[k] && !g.eventsI[k].taken) city97Mark(a + 16, b + 8, '?', '#d3a0ff');
    if (taxiSpot100(x, y)) {
      c.save();
      c.translate(a + 16, b + T / 2);
      let horizontal = h102.some(([l, r]) => (y + .5) * T >= l && (y + .5) * T <= r);
      if (transport56.naturalWidth) ride56(c, transport56, horizontal ? 0 : 2, 0, 0, horizontal ? 52 : 25, now);else {
        if (horizontal) c.rotate(Math.PI / 2);
        city97Pic('taxicar', -14, -19, 28, 38);
      }
      c.restore();
    }
  }
  for (let t of slots) {
    let q = g[t];
    if (!g.members?.[t] || !q || q.x >= 48 || Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) > 5) continue;
    let a = (q.x + .5) * S - ox,
      b = (q.y + .5) * T - oy;
    if (t === g.turn) {
      a = px - ox;
      b = py - oy;
    }
    if (t === g.turn) {
      let beamTop = -8,
        beamBottom = Math.min(h, b + 7),
        beam = c.createLinearGradient(0, beamTop, 0, beamBottom);
      beam.addColorStop(0, 'rgba(78,220,255,0)');
      beam.addColorStop(.08, 'rgba(78,220,255,0)');
      beam.addColorStop(.22, 'rgba(78,220,255,.045)');
      beam.addColorStop(.52, 'rgba(78,220,255,.12)');
      beam.addColorStop(.84, 'rgba(78,220,255,.23)');
      beam.addColorStop(1, 'rgba(78,220,255,.3)');
      c.save();
      c.globalCompositeOperation = 'screen';
      c.fillStyle = beam;
      c.shadowColor = 'rgba(78,220,255,.32)';
      c.shadowBlur = 28;
      c.beginPath();
      c.moveTo(a - 20, beamBottom);
      c.lineTo(a - 66, beamTop);
      c.lineTo(a + 66, beamTop);
      c.lineTo(a + 20, beamBottom);
      c.closePath();
      c.fill();
      let core = c.createLinearGradient(0, beamTop, 0, beamBottom);
      core.addColorStop(0, 'rgba(215,250,255,0)');
      core.addColorStop(.2, 'rgba(215,250,255,.015)');
      core.addColorStop(.64, 'rgba(180,245,255,.075)');
      core.addColorStop(1, 'rgba(205,250,255,.18)');
      c.fillStyle = core;
      c.shadowColor = 'rgba(190,245,255,.22)';
      c.shadowBlur = 12;
      c.beginPath();
      c.moveTo(a - 6, beamBottom);
      c.lineTo(a - 19, beamTop);
      c.lineTo(a + 19, beamTop);
      c.lineTo(a + 6, beamBottom);
      c.closePath();
      c.fill();
      c.restore();
    }
    let row = frames100[kinds100.indexOf(q.hero)] || frames100[0],
      im = q.hero==="industrial"?industrialFrame2317(t===g.turn && f<1,Math.max(0,now-m.t)):row[t === g.turn && f < 1 ? Math.floor((now - m.t) / 70) % 4 : 0];
    c.strokeStyle = t === g.turn ? '#55efff' : '#ff6caa';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(a, b + 3, 15, 5, 0, 0, 7);
    c.stroke();
    if (im.naturalWidth) {
      let hh = 55,
        ww = hh * im.naturalWidth / im.naturalHeight;
      c.save();
      c.translate(a, b);
      if (t === g.turn && m.dir < 0) c.scale(-1, 1);
      c.drawImage(im, -ww / 2, -hh, ww, hh);
      c.restore();
    }
  }
  let fog = c.createRadialGradient(px - ox, py - oy, 95, px - ox, py - oy, 250);
  fog.addColorStop(0, 'rgba(9,8,19,0)');
  fog.addColorStop(1, 'rgba(9,8,19,0.88)');
  c.fillStyle = fog;
  c.fillRect(0, 0, w, h);
  canal231.signs(ox, oy);
  if (p.police) {
    let k = 'police|' + g.turn + '|' + (g.day || 0) + '|' + (p.incidents || 0);
    if (policeArrival100.key !== k) policeArrival100 = {
      key: k,
      start: now
    };
    let q = Math.min(1, (now - policeArrival100.start) / 900),
      e = q * q * (3 - 2 * q),
      tx = px - ox + 22,
      ty = py - oy - 19;
    c.save();
    c.globalAlpha = Math.min(1, .35 + q * .65);
    drawVehicle3D('police', tx - 70 + 70 * e, ty - 34 + 34 * e, now);
    c.restore();
  }
}
draw = draw102;
map102.onload = () => draw();
function tick102(now) {
  if (now - last102 > 33 && g?.map102 && !g.cityMap257 && g.started && !g.battle && !g.resultG && $('screen').style.display === 'block' && !document.hidden) {
    let m = motion100[g.turn];
    if (!m || m.x !== g[g.turn].x || m.y !== g[g.turn].y || now - m.t < 250 || g[g.turn].police) {
      last102 = now;
      draw102();
    }
  }
  requestAnimationFrame(tick102);
}
let last102 = 0;
requestAnimationFrame(tick102);
;
window.modules230.add("legacy-city");
