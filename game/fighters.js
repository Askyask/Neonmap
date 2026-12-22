function uiRoster96() {
  let root = $('uiRoster');
  if (!root || !g || !mySlot || !g[mySlot]) return;
  let p = g[mySlot],
    r = healthRecords(p);
  root.replaceChildren();
  r.forEach(rec => {
    let t = types[rec.k];
    if (!t) return;
    let b = document.createElement('button'),
      n = document.createElement('strong'),
      bar = document.createElement('i'),
      fill = document.createElement('b');
    n.textContent = t[0];
    b.title = t[0] + ' ' + rec.hp + '/' + t[2];
    fill.style.width = Math.max(0, Math.min(100, 100 * rec.hp / t[2])) + '%';
    bar.append(fill);
    b.append(n, bar, document.createTextNode(rec.hp + '/' + t[2]));
    b.onclick = mercs;
    root.append(b);
  });
}
const art96 = {
  "bandit": "game/media/portraits/bandit-2342.webp",
  "tank": "game/media/portraits/tank-2342.webp",
  "sniper": "game/media/portraits/sniper-2342.webp",
  "boss": "game/media/portraits/boss-2342.webp",
  "clown": "game/media/portraits/clown-2342.webp",
  "scientist": "game/media/portraits/scientist-2342.webp",
  "brute": "game/media/portraits/brute-2342.webp",
  "avenger": "game/media/portraits/avenger-2342.webp",
  "mutant": "game/media/portraits/mutant-2342.webp",
  "butcher": "game/media/portraits/butcher-2342.webp",
  "slime": "game/media/portraits/slime-2342.webp",
  "surgeon": "game/media/portraits/surgeon-2342.webp",
  "doublehead": "game/media/portraits/doublehead-2342.webp",
  "glutton": "game/media/portraits/glutton-2342.webp",
  "mother": "game/media/portraits/mother-2342.webp",
  "lizard": "game/media/portraits/lizard-2342.webp",
  "drone": "game/media/portraits/drone-2342.webp",
  "wolf": "game/media/portraits/wolf-2342.webp",
  "laser": "game/media/portraits/laser-2342.webp",
  "mechanic": "game/media/portraits/mechanic-2342.webp",
  "wheel": "game/media/portraits/wheel-2342.webp",
  "hacker": "game/media/portraits/hacker-2342.webp",
  "heavytank": "game/media/portraits/heavytank-2342.webp",
  "scrapper": "game/media/portraits/scrapper-2342.webp",
  "cyberdog": "game/media/portraits/cyberdog-2342.webp",
  "shieldbearer": "game/media/portraits/shieldbearer-2342.webp",
  "cybershot": "game/media/portraits/cybershot-2342.webp",
  "head": "game/media/portraits/head-2342.webp",
  "cyberfighter": "game/media/portraits/cyberfighter-2342.webp",
  "medic": "game/media/portraits/medic-2342.webp",
  "warcyber": "game/media/portraits/warcyber-2342.webp",
  "gunner": "game/media/portraits/gunner-2342.webp",
  "rat": "game/media/portraits/rat-2342.webp",
  "chimp": "game/media/portraits/chimp-2342.webp",
  "porcupine": "game/media/portraits/porcupine-2342.webp",
  "cobra": "game/media/portraits/cobra-2342.webp",
  "tiger": "game/media/portraits/tiger-2342.webp",
  "gorilla": "game/media/portraits/gorilla-2342.webp",
  "elephant": "game/media/portraits/elephant-2342.webp",
  "lion": "game/media/portraits/lion-2342.webp"
};
const figure96 = {
  "bandit": "assets/c658dc1b8454cd7e44286907.webp",
  "tank": "assets/d23c6c037fb3ca3fc5cf4a92.webp",
  "sniper": "assets/029b70a5d0e895bca933d727.webp",
  "boss": "assets/c3b5de36aa88f5fde77b95d2.webp",
  "clown": "assets/ecbd1dc670463a72061bee7a.webp",
  "scientist": "assets/c3af8089af78bfd2759e1453.webp",
  "brute": "assets/00ce63d80a44d3eb837228c7.webp",
  "avenger": "assets/a5064e291e4ad2be1b7ef5d1.webp",
  "mutant": "assets/dcd5fefa11db0a4179b45f69.webp",
  "butcher": "assets/f6e78bbe5c6a1d5dcc8e4fc8.webp",
  "slime": "assets/981bb451fd1c7291331b6abe.webp",
  "surgeon": "assets/660b2e1b6e7366602c944f6b.webp",
  "doublehead": "assets/a19da96173f7b39e8f6b8c9a.webp",
  "glutton": "assets/303380b9d06f6e0b873e916f.webp",
  "mother": "assets/3d5efb18a4ae1fc74e8a86f4.webp",
  "lizard": "assets/17bb64bedb491663dc9ed133.webp",
  "drone": "assets/b1d7c4ab551cddddd18d8278.webp",
  "wolf": "assets/03e102a1f4ac96ae25bf74cc.webp",
  "laser": "assets/944c7d07ea08b02f20fd132f.webp",
  "mechanic": "assets/9ce2d32c1a9c91f813d8af09.webp",
  "wheel": "assets/f8d49d57fdaa87c9c04a4287.webp",
  "hacker": "assets/243e39091dcab981d51ed102.webp",
  "heavytank": "assets/55688d9cd6dfc1227ea02bfc.webp",
  "scrapper": "assets/645a0b90c886372f25ebcd6f.webp",
  "cyberdog": "assets/7fbd035121bfbc2c2ba19b7e.webp",
  "shieldbearer": "assets/b24455ae0bde24e42c7edb11.webp",
  "cybershot": "assets/1df88891220ed9cd64598768.webp",
  "head": "assets/e7470c9e7fbed8f501c526d2.webp",
  "cyberfighter": "assets/2efa53ea445e067a03ed1feb.webp",
  "medic": "assets/4e1672db98b8354f65d42244.webp",
  "warcyber": "assets/74483553ab51003d7dad0708.webp",
  "gunner": "assets/190faa9b599c1a5e0791254e.webp",
  "rat": "assets/5dbcc21d73a4eddc5603f97d.webp",
  "chimp": "assets/15f53b7cabbb0ba8269065f5.webp",
  "porcupine": "assets/02ecb5c4e9b2b041b487bf96.webp",
  "cobra": "assets/92f8fded3b3d7510d234d30a.webp",
  "tiger": "assets/aa7f9f189d280dabbfcad570.webp",
  "gorilla": "assets/3fcc1e4c0c04fa6d0a2389f4.webp",
  "elephant": "assets/d8187a65604e4eb1c04f5bf0.webp",
  "lion": "assets/7a9ba34d4d13ef6f7a3063db.webp"
};
const images96 = {};
for (const k of Object.keys(figure96)) lazy266(images96, k, figure96[k]);
const aliases96 = {
  wolfguard: "wolf",
  wolfcopy: "wolf",
  half: "mutant",
  vomit: "glutton",
  child: "mother",
  minitank: "heavytank",
  robotdog: "wolf",
  scrapdrone: "drone",
  helper: "mechanic",
  gunhalf: "gunner"
};
const oldPixel96 = pixelB;
pixelB = function (k, x, y, size, flip) {
  let im = images96[aliases96[k] || k];
  if (!im || !im.complete || !im.naturalWidth) return oldPixel96(k, x, y, size, flip);
  c.save();
  c.beginPath();
  c.roundRect ? c.roundRect(x - size * .62, y - size * .72, size * 1.24, size * 1.24, 3) : c.rect(x - size * .62, y - size * .72, size * 1.24, size * 1.24);
  c.clip();
  c.drawImage(im, x - size * .62, y - size * .72, size * 1.24, size * 1.24);
  c.restore();
};
const rosterB96 = uiRoster96;
uiRoster96 = function () {
  rosterB96();
  let root = $("uiRoster");
  if (!root || !g || !mySlot || !g[mySlot]) return;
  let records = healthRecords(g[mySlot]).filter(r => types[r.k]);
  Array.from(root.children).forEach((b, i) => {
    let src = art96[records[i]?.k];
    if (!src) return;
    let im = document.createElement("img");
    im.src = src;
    im.alt = "";
    im.className = "portrait96";
    b.prepend(im);
  });
};
function phoneUnit96(z, x, y, b, defender) {
  const own = z.side === (defender ? 'e' : 'a'),
    edge = own ? '#41eaff' : '#ff427d',
    active = z.id === b.active;
  const src = art96[aliases96[z.k] || z.k],
    max = Math.max(1, z.maxHp || z.maxhp || types[z.k][2], z.hp),
    ratio = Math.max(0, Math.min(1, z.hp / max));
  const name = types[z.k][0],
    clip = 'unit96_' + x + '_' + y;
  return `<title>${name} — ${z.hp} HP</title><g pointer-events="none" transform="translate(${x} ${y}) scale(1.10) translate(${-x} ${-y})"><defs><clipPath id="${clip}"><rect x="${x - 11}" y="${y - 12}" width="22" height="22" rx="4"/></clipPath></defs><rect x="${x - 12}" y="${y - 13}" width="24" height="24" rx="5" fill="#100b20" stroke="${active ? '#ffe34d' : edge}" stroke-width="${active ? 2 : 1.3}"/>${src ? `<image href="${src}" xlink:href="${src}" x="${x - 11}" y="${y - 12}" width="22" height="22" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/>` : `<text x="${x}" y="${y + 3}" text-anchor="middle" fill="white" font-size="10">${name[0]}</text>`}<rect x="${x - 11}" y="${y + 10}" width="22" height="4" rx="1" fill="#20182b"/><rect x="${x - 11}" y="${y + 10}" width="${22 * ratio}" height="4" rx="1" fill="${ratio > .35 ? '#5aff91' : '#ff704b'}"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="8" font-weight="bold" fill="white" stroke="#090613" stroke-width="2" paint-order="stroke">${z.hp}</text></g>`;
}
// 0.96D: synchronized attack cues, interpolated movement and impact rendering.
const hit96D = hit;
hit = function (b, u, t) {
  b.fx96 = {
    seq: (b.fx96?.seq || 0) + 1,
    from: {
      x: u.x,
      y: u.y,
      k: u.k,
      id: u.id
    },
    to: {
      x: t.x,
      y: t.y,
      id: t.id
    },
    range: dist(u, t)
  };
  return hit96D(b, u, t);
};
let cue96 = null,
  seen96 = null,
  arena96 = null;
function kind96(k, r) {
  if (r <= 1) return 'melee';
  if (k === 'slime') return 'acid';
  if (k === 'laser' || k === 'drone' || k === 'hacker') return 'laser';
  return 'bullet';
}
const draw96D = drawBattle;
drawBattle = function (w, h) {
  let b = g.battle,
    now = performance.now(),
    key = [g.turn, b.key, b.pvp, b.test].join('|');
  if (key !== arena96) {
    arena96 = key;
    seen96 = null;
    cue96 = null;
  }
  let f = b.fx96;
  if (f && f.seq !== seen96) {
    seen96 = f.seq;
    cue96 = {
      ...f,
      start: now
    };
  }
  let old = pixelB;
  pixelB = function (k, x, y, size, flip) {
    let move = fxC.find(z => z.kind === 'move' && z.u.k === k && centerC(z.u)[0] === x && centerC(z.u)[1] === y);
    if (move) {
      let p = Math.min(1, (now - move.start) / 400),
        a = centerC(move.old);
      x = a[0] + (x - a[0]) * p;
      y = a[1] + (y - a[1]) * p;
    }
    let q = cue96;
    if (q) {
      let p = (now - q.start) / 650,
        a = centerC(q.from),
        z = centerC(q.to);
      if (p >= 0 && p < 1 && k === q.from.k && Math.abs(x - a[0]) < 1 && Math.abs(y - a[1]) < 1) {
        let l = Math.sin(Math.PI * p) * (kind96(k, q.range) === 'melee' ? .55 : -.10);
        x += (z[0] - a[0]) * l;
        y += (z[1] - a[1]) * l;
      }
    }
    old(k, x, y, size, flip);
  };
  try {
    draw96D(w, h);
  } finally {
    pixelB = old;
  }
  if (!cue96) return;
  let q = cue96,
    p = (now - q.start) / 650;
  if (p >= 1) return;
  let s = Math.min(w / 480, (h - 115) / 300);
  if (s <= 0) return;
  let [x, y] = centerC(q.from),
    [a, z] = centerC(q.to),
    kind = kind96(q.from.k, q.range),
    t = Math.min(1, p * 2.4),
    px = x + (a - x) * t,
    py = y + (z - y) * t;
  c.save();
  c.translate((w - 480 * s) / 2, 35);
  c.scale(s, s);
  c.globalCompositeOperation = 'lighter';
  let col = kind === 'acid' ? '#7cff38' : kind === 'laser' ? '#ff387f' : '#ffdb78';
  c.shadowColor = col;
  c.shadowBlur = 8;
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineWidth = 2;
  if (kind === 'laser' && p < .55) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, z);
    c.stroke();
    c.strokeStyle = 'white';
    c.lineWidth = .7;
    c.stroke();
  } else if (kind !== 'melee' && t < 1) {
    c.beginPath();
    c.moveTo(px - (a - x) * .08, py - (z - y) * .08);
    c.lineTo(px, py);
    c.stroke();
    c.beginPath();
    c.arc(px, py, kind === 'acid' ? 4 : 2, 0, 7);
    c.fill();
  }
  if (p < .18 && kind !== 'melee') {
    c.beginPath();
    c.arc(x, y, 5 * (1 - p / .18), 0, 7);
    c.fill();
  }
  if (p > .28) {
    let v = (p - .28) / .72;
    c.globalAlpha = 1 - v;
    for (let i = 0; i < 8; i++) {
      let ang = i * Math.PI / 4,
        rr = 4 + v * 17;
      c.beginPath();
      c.moveTo(a + Math.cos(ang) * rr, z + Math.sin(ang) * rr);
      c.lineTo(a + Math.cos(ang) * (rr + 5), z + Math.sin(ang) * (rr + 5));
      c.stroke();
    }
    c.beginPath();
    c.arc(a, z, 3 + v * 10, 0, 7);
    c.stroke();
  }
  c.restore();
};
// Local ambient animation; no game state writes.
const livePixel96 = pixelB;
pixelB = function (k, x, y, size, flip) {
  let t = performance.now() / 1000,
    phase = t * 2 + x * .13 + y * .17,
    hover = /drone|head/i.test(k);
  let dy = hover ? Math.sin(phase) * 1.5 : 0;
  c.save();
  c.translate(x, y + dy);
  c.scale(1 + .018 * Math.sin(phase), 1 + .035 * Math.sin(phase));
  livePixel96(k, 0, 0, size, flip);
  c.restore();
};
const liveHouse96 = house;
house = function (x, y, a, b) {
  liveHouse96(x, y, a, b);
  let h = hash(x, y),
    t = performance.now() / 1000,
    col = district91(x, y).color;
  c.save();
  if (h % 3 === 0) {
    let words = ['HOTEL', 'OPEN', 'RAMEN', 'CYBER', '24/7', 'CLUB'];
    c.globalAlpha = .65 + .35 * Math.sin(t * 2 + h);
    c.fillStyle = '#100e20';
    c.fillRect(a + 11, b + 19, 37, 11);
    c.fillStyle = col;
    c.font = 'bold 8px monospace';
    c.textAlign = 'center';
    c.fillText(words[h % 6], a + 29, b + 27);
  }
  if (h % 5 === 0) {
    for (let i = 0; i < 3; i++) {
      let p = (t * .35 + i / 3 + h % 7) % 1;
      c.globalAlpha = (1 - p) * .23;
      c.fillStyle = '#c3b4d8';
      c.beginPath();
      c.arc(a + 49 + Math.sin(p * 4) * 5, b + 9 - p * 20, 2 + p * 5, 0, 7);
      c.fill();
    }
  }
  c.restore();
};
const liveDraw96 = draw;
draw = function () {
  liveDraw96();
  if (!g?.started || g.battle || g.resultG || !g[g.turn]) return;
  let p = g[g.turn],
    w = $('map').width,
    h = $('map').height,
    ox = Math.max(w - 48 * 64, Math.min(0, w / 2 - p.x * 64 - 32)),
    oy = Math.max(h - 48 * 64, Math.min(0, h / 2 - p.y * 64 - 32)),
    t = performance.now() / 1000;
  c.save();
  for (let y = Math.max(0, p.y - 5); y <= Math.min(47, p.y + 5); y++) for (let x = Math.max(0, p.x - 5); x <= Math.min(47, p.x + 5); x++) {
    let a = ox + x * 64,
      b = oy + y * 64,
      k = x + '_' + y,
      n = hash(x, y);
    if (a < -64 || b < -64 || a > w || b > h || building(x, y) || places[x + ',' + y] || g.loot?.[k] && !g.loot[k].taken || g.gangs?.[k] && !g.gangs[k].taken || g.eventsI?.[k] && !g.eventsI[k].taken || slots.some(s => g.members[s] && g[s].x === x && g[s].y === y)) continue;
    if (road(x, y) && n % 13 === 0) {
      let q = (t * 9 + n % 64) % 48;
      c.fillStyle = '#313a50';
      c.fillRect(a + q, b + 46, 14, 7);
      c.fillStyle = '#ffd98c';
      c.fillRect(a + q + 12, b + 47, 3, 2);
      c.fillStyle = '#ff426b';
      c.fillRect(a + q, b + 50, 2, 2);
    } else if (!road(x, y) && n % 4 === 0) {
      let xx = a + 12,
        yy = b + 48,
        sw = Math.sin(t * 1.8 + n) * 2;
      c.strokeStyle = '#735e58';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(xx, yy);
      c.lineTo(xx + sw, yy - 15);
      c.stroke();
      c.fillStyle = ['#357e66', '#486e48', '#814d83'][n % 3];
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.ellipse(xx + sw + (i - 1.5) * 4, yy - 16 - Math.abs(i - 1.5) * 2, 6, 4, i * .4, 0, 7);
        c.fill();
      }
    } else if (!road(x, y) && n % 7 === 0) {
      let xx = a + 48,
        yy = b + 50 + Math.sin(t * 2 + n) * .5;
      c.fillStyle = '#171421';
      c.fillRect(xx - 3, yy - 8, 6, 9);
      c.fillStyle = ['#bc547e', '#557caa', '#827154'][n % 3];
      c.fillRect(xx - 3, yy - 9, 6, 5);
      c.fillStyle = '#b98a75';
      c.beginPath();
      c.arc(xx, yy - 12, 3, 0, 7);
      c.fill();
    }
  }
  c.restore();
};
let lastAmbient96 = 0;
let city98LastView = '';
function ambient96(now) {
  if (now - lastAmbient96 > 80) {
    lastAmbient96 = now;
    if (g?.started && !g.battle && !g.resultG && $('screen').style.display === 'block' && !document.hidden) {
      let p = g[g.turn],
        cv = $('map'),
        ready = Object.values(city97Images).concat(district97Images, Object.values(hero97Images)).filter(i => i.complete && i.naturalWidth).length;
      let key = [g.turn, p?.x, p?.y, p?.hero, cv.clientWidth, cv.clientHeight, ready].join(':');
      if (key !== city98LastView || Object.values(hero97Motion).some(m => now - m.start < 500)) {
        city98LastView = key;
        draw();
      }
    }
  }
  requestAnimationFrame(ambient96);
}
requestAnimationFrame(ambient96);

// 0.97A: presentation only; existing combat rules and phone controls remain unchanged.
const battleBackdropData = 'assets/865853cbc08463da278c88f0.webp';
const hd97Images = {};
let hd97Requested = false;
function hd97Load() {
  if (hd97Requested) return;
  hd97Requested = true;
  let bg = new Image();
  hd97Images.battlefield = bg;
  bg.src = battleBackdropData;
  ['barrier', 'barrel', 'crate', 'bandit', 'sniper'].forEach(k => {
    let im = new Image();
    hd97Images[k] = im;
    im.src = 'assets/hd97-' + k + '.png';
  });
}
function hd97Ready(k) {
  let im = hd97Images[k];
  return im && im.complete && im.naturalWidth > 0;
}
const hd97Fallback = drawBattle;
function hdBGenericDraw(u, a, z, now, move) {
  let t = now / 1000,
    phase = u.id.length * 1.71 + (u.x + u.y) * .31,
    active = hdBCue && hdBCue.f.from.id === u.id && now - hdBCue.start < 850,
    hit = now - (hdBHit[u.id] || -10000) < 280,
    walking = move && now - move.start < 400,
    dead = u.hp <= 0,
    p = walking ? Math.min(1, (now - move.start) / 400) : 0,
    bob = dead ? 0 : walking ? Math.abs(Math.sin(p * Math.PI * 2)) * 1.7 : Math.sin(t * 4 + phase) * .7,
    lean = active ? Math.sin(Math.min(1, (now - hdBCue.start) / 850) * Math.PI) * .18 : 0;
  c.save();
  c.globalAlpha = dead ? Math.max(.15, 1 - (now - (hdBDead[u.id] || now)) / 700) : 1;
  c.translate(a, z + 8 + bob);
  c.rotate(dead ? Math.min(1, (now - (hdBDead[u.id] || now)) / 600) * .85 : lean);
  if (c.getTransform) {
    const m = c.getTransform(),
      sy = Math.hypot(m.c, m.d);
    if (sy > 0) c.scale(1, Math.hypot(m.a, m.b) / sy);
  }
  if (hit) {
    c.shadowColor = '#fff3a0';
    c.shadowBlur = 9;
  }
  pixelB(u.k, 0, dead ? -17 + bob * .6 : -17, 30, u.side === 'e');
  c.restore();
}
function hd97Render(w, h) {
  hd97Load();
  if (!hd97Ready('battlefield')) {
    if (typeof drawCinematicBattle104 === 'function') drawCinematicBattle104(w, h);else hd97Fallback(w, h);
    return;
  }
  let b = g.battle,
    now = performance.now(),
    sx = w * .94 / 480,
    sy = (h * .74 - 38) / 300;
  if (sy <= 0) return;
  observeC(b, now);
  hdBObserve(b, now);
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(hd97Images.battlefield, 0, 0, w, h);
  c.fillStyle = 'rgba(8,5,18,.08)';
  c.fillRect(0, 0, w, h);
  c.translate(w * .03, h * .21);
  c.scale(sx, sy);
  let objects = [];
  for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) if (blocked(x, y)) {
    let [a, z] = centerC({
        x,
        y
      }),
      k = ['barrier', 'barrel', 'crate'][(x + y) % 3];
    objects.push({
      y: z,
      draw: () => {
        let im = hd97Images[k];
        c.fillStyle = 'rgba(0,0,0,.5)';
        c.beginPath();
        c.ellipse(a, z + 9, 15, 5, 0, 0, 7);
        c.fill();
        if (hd97Ready(k)) {
          let ww = k === 'barrel' ? 34 : 46,
            hh = ww * im.naturalHeight / im.naturalWidth;
          c.drawImage(im, a - ww / 2, z + 8 - hh, ww, hh);
        } else if (k === 'barrel') {
          c.fillStyle = '#713b43';
          c.fillRect(a - 9, z - 10, 18, 18);
          c.fillStyle = '#bd7953';
          c.fillRect(a - 9, z - 10, 18, 4);
          c.fillRect(a - 9, z - 1, 18, 3);
          c.fillStyle = '#f2b66a';
          c.fillRect(a - 7, z - 8, 2, 14);
        } else if (k === 'crate') {
          c.fillStyle = '#604733';
          c.fillRect(a - 14, z - 14, 28, 22);
          c.strokeStyle = '#d1a264';
          c.lineWidth = 2;
          c.strokeRect(a - 14, z - 14, 28, 22);
          c.beginPath();
          c.moveTo(a - 12, z - 12);
          c.lineTo(a + 12, z + 6);
          c.moveTo(a + 12, z - 12);
          c.lineTo(a - 12, z + 6);
          c.stroke();
        } else {
          c.fillStyle = '#52515d';
          c.fillRect(a - 18, z - 7, 36, 11);
          c.fillStyle = '#edaa53';
          for (let j = -13; j <= 13; j += 13) c.fillRect(a + j, z - 8, 5, 3);
          c.strokeStyle = '#252536';
          c.lineWidth = 2;
          c.strokeRect(a - 18, z - 7, 36, 11);
        }
      }
    });
  }
  for (let u of Object.values(b.units).filter(u => u.hp > 0 || hdBDead[u.id])) {
    let [a, z] = centerC(u),
      f = fxC.find(q => q.kind === 'move' && q.u.id === u.id);
    if (f) {
      let p = Math.min(1, (now - f.start) / 400),
        old = centerC(f.old);
      a = old[0] + (a - old[0]) * p;
      z = old[1] + (z - old[1]) * p;
    }
    let q = hdBCue;
    if (q && q.f.from.id === u.id) {
      let t = (now - q.start) / 850;
      if (t >= 0 && t < 1) {
        let dest = centerC(q.f.to),
          l = Math.sin(Math.PI * t) * (q.f.range === 1 ? .32 : -.035);
        a += (dest[0] - a) * l;
        z += (dest[1] - z) * l;
      }
    }
    objects.push({
      y: z,
      draw: () => {
        let col = u.side === 'a' ? '#48eaff' : '#ff5488';
        c.fillStyle = 'rgba(0,0,0,.58)';
        c.beginPath();
        c.ellipse(a, z + 12, 15, 5, 0, 0, 7);
        c.fill();
        if (u.id === b.active) {
          let glow = c.createRadialGradient(a, z + 6, 1, a, z + 6, 22);
          glow.addColorStop(0, u.side === 'a' ? 'rgba(55,220,255,.26)' : 'rgba(255,55,135,.22)');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = glow;
          c.beginPath();
          c.arc(a, z + 6, 22, 0, 7);
          c.fill();
        }
        let frame = hdBFrame(u, now, f);
        if (frame || hd97Ready(u.k) && ['bandit', 'sniper'].includes(u.k)) {
          let im = frame || hd97Images[u.k],
            size = (u.k === 'wolfguard' ? 70 : ['wolf', 'wolfcopy'].includes(u.k) ? 49 : u.k === 'helper' ? 48 : ['mutant', 'half'].includes(u.k) ? 68 : 58) + u.y * 1.25,
            hh = size * sx / sy,
            ww = size * im.naturalWidth / im.naturalHeight;
          c.save();
          c.translate(a, z + 8);
          if (hdBDir[u.id] === -1 || hdBDir[u.id] === undefined && u.side === 'e') c.scale(-1, 1);
          c.drawImage(im, -ww / 2, -hh, ww, hh);
          c.restore();
        } else {
          let art = typeof cityUnitPortrait104 === 'function' ? cityUnitPortrait104(u.k) : null;
          if (art && art.complete && art.naturalWidth) {
            let size = (u.k === 'helper' ? 44 : 54) + u.y * .7,
              hh = size * sx / sy,
              ww = hh * art.naturalWidth / art.naturalHeight;
            c.save();
            c.translate(a, z + 8);
            if (hdBDir[u.id] === -1 || hdBDir[u.id] === undefined && u.side === 'e') c.scale(-1, 1);
            c.drawImage(art, -ww / 2, -hh, ww, hh);
            c.restore();
          } else hdBGenericDraw(u, a, z, now, f);
        }
        let flash = now - (hdBHit[u.id] || -10000);
        if (flash >= 0 && flash < 180) {
          c.save();
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = (1 - flash / 180) * .68;
          c.fillStyle = '#fff0bd';
          c.shadowColor = '#fff0bd';
          c.shadowBlur = 14;
          c.beginPath();
          c.ellipse(a, z - 3, 12, 17, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
        if (u.hp <= 0) return;
        c.fillStyle = 'rgba(7,8,16,.88)';
        c.fillRect(a - 12, z + 10, 24, 4);
        c.fillStyle = col;
        c.fillRect(a - 11, z + 11, 22 * Math.max(0, Math.min(1, u.hp / (types[u.k][2] + (u.extra || 0)))), 2);
        c.fillStyle = '#f4f4ff';
        c.font = 'bold 7px monospace';
        c.textAlign = 'center';
        c.fillText(u.hp + ' HP', a, z + 20);
        if (u.id === b.active) {
          c.strokeStyle = u.side === 'a' ? '#70eeff' : '#ff82b1';
          c.lineWidth = 1.3;
          c.beginPath();
          c.ellipse(a, z + 10, 13, 5, 0, 0, 7);
          c.stroke();
          c.fillStyle = '#ffe36a';
          c.font = 'bold 8px monospace';
          c.fillText(types[u.k][0], a, z + 29);
        }
      }
    });
  }
  objects.sort((a, b) => a.y - b.y).forEach(o => o.draw());
  hdBEffects(now);
  drawAbilityCues196(b);
  drawSummonCues198(b);
  for (let f of fxC) {
    if (!f.n || hdBQueuedTarget(f.u.id)) continue;
    let p = (now - f.start) / 650;
    c.globalAlpha = Math.max(0, 1 - p);
    c.fillStyle = f.kind === 'heal' ? '#70ffac' : '#ff668c';
    c.font = 'bold 12px monospace';
    c.textAlign = 'center';
    c.fillText((f.kind === 'heal' ? '+' : '−') + f.n, centerC(f.u)[0], centerC(f.u)[1] - 18 - p * 15);
  }
  c.globalAlpha = 1;
  c.restore();
  c.save();
  c.fillStyle = 'rgba(8,5,18,.88)';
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
let hd97Failed = false;
drawBattle = function (w, h) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  if (hd97Failed) {
    hd97Fallback(w, h);
    return;
  }
  try {
    hd97Render(w, h);
  } catch (e) {
    hd97Failed = true;
    console.error('HD arena fallback', e);
    let cv = $('map');
    cv.width = cv.width;
    c.setTransform(1, 0, 0, 1, 0, 0);
    hd97Fallback(w, h);
  }
};
;
window.modules230.add("fighters");
