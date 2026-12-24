function drawBattle(w, h) {
  let b = g.battle;
  let s = Math.min(w / 480, (h - 115) / 300),
    ox = (w - 480 * s) / 2,
    oy = 35;
  c.save();
  c.translate(ox, oy);
  c.scale(s, s);
  for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) {
    let a = 20 + x * 30 + y % 2 * 15,
      cy = 18 + y * 26;
    let z = atCell(b, x, y);
    let pts = [[a, cy - 17], [a + 15, cy - 8], [a + 15, cy + 8], [a, cy + 17], [a - 15, cy + 8], [a - 15, cy - 8]];
    poly(pts, cellColor(b, b.units[b.active], x, y, z, false));
    c.strokeStyle = guardCell(b, x, y) ? '#ffdb48' : '#795379';
    c.stroke();
    if (z) {
      c.fillStyle = z.side === 'a' ? '#48eaff' : '#ff5488';
      c.beginPath();
      c.arc(a, cy, 10, 0, 7);
      c.fill();
      c.fillStyle = '#fff';
      c.font = 'bold 9px monospace';
      c.textAlign = 'center';
      c.fillText(types[z.k][0], a, cy - 11);
      c.fillText(z.hp + ' HP', a, cy + 4);
      if (z.id === b.active) {
        c.strokeStyle = 'yellow';
        c.strokeRect(a - 12, cy - 12, 24, 24);
      }
    }
  }
  c.restore();
  c.fillStyle = '#ffdb48';
  c.font = '16px monospace';
  c.fillText('РАУНД ' + b.round + ' | ЭНЕРГИЯ ' + b.energy + ' | ' + b.log, 12, 22);
  c.font = '12px monospace';
  c.textAlign = 'left';
  (Array.isArray(b.events) ? b.events : []).slice(-3).forEach((e, i) => c.fillText(e, 12, h - 42 + i * 14));
}
const incoming = new URLSearchParams(location.search).get('room');
const incomingInvite2330 = new URLSearchParams(location.search).get('invite');
function avenueA(n) {
  return n % 12 === 1 || n % 12 === 2;
}
function road(x, y) {
  if (x < 0 || y < 0 || x >= 48 || y >= 48 || places[x + ',' + y]) return false;
  return [1, 7, 14, 22, 30, 38, 45].includes(x) || [1, 8, 16, 22, 31, 39, 46].includes(y);
}
let city98Layout = null;
function building(x, y) {
  if (x < 0 || y < 0 || x >= 48 || y >= 48) return false;
  if (!city98Layout) {
    let a = Array.from({
      length: 48
    }, (_, Y) => Array.from({
      length: 48
    }, (_, X) => !!places[X + ',' + Y] || !road(X, Y)));
    let dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    function open(X, Y) {
      if (X >= 0 && Y >= 0 && X < 48 && Y < 48 && !places[X + ',' + Y]) a[Y][X] = false;
    }
    // Local courtyards and service alleys, not continuous parallel avenues.
    for (let Y = 0; Y < 48; Y++) for (let X = 0; X < 48; X++) {
      let z = (X >= 24 ? 1 : 0) + (Y >= 24 ? 2 : 0);
      if (z === 0 && X % 7 === 4 && Y % 8 < 5 || z === 1 && Y % 9 === 4 && X % 8 < 5 || z === 2 && X % 8 === 3 && Y % 8 < 6 || z === 3 && X % 8 >= 3 && X % 8 <= 4 && Y % 8 >= 2 && Y % 8 <= 4) open(X, Y);
    }
    let starts = [[1, 1], [21, 22], [45, 46], [45, 1], [1, 45]],
      entries = Object.keys(places).map(k => k.split(',').map(Number));
    for (let [X, Y] of starts.concat(entries)) {
      let q = [[X, Y, []]],
        seen = new Set([X + ',' + Y]);
      for (let i = 0; i < q.length; i++) {
        let [xx, yy, path] = q[i];
        if (road(xx, yy)) {
          for (let [px, py] of path) open(px, py);
          open(X, Y);
          break;
        }
        for (let [dx, dy] of dirs) {
          let nx = xx + dx,
            ny = yy + dy,
            k = nx + ',' + ny;
          if (nx >= 0 && ny >= 0 && nx < 48 && ny < 48 && !seen.has(k) && !places[k]) {
            seen.add(k);
            q.push([nx, ny, path.concat([[nx, ny]])]);
          }
        }
      }
    }
    let flood = [[1, 1]],
      seen = new Set(['1,1']);
    for (let i = 0; i < flood.length; i++) {
      let [X, Y] = flood[i];
      for (let [dx, dy] of dirs) {
        let nx = X + dx,
          ny = Y + dy,
          k = nx + ',' + ny;
        if (nx >= 0 && ny >= 0 && nx < 48 && ny < 48 && !a[ny][nx] && !seen.has(k)) {
          seen.add(k);
          flood.push([nx, ny]);
        }
      }
    }
    for (let Y = 0; Y < 48; Y++) for (let X = 0; X < 48; X++) if (!seen.has(X + ',' + Y)) a[Y][X] = true;
    city98Layout = a;
  }
  return city98Layout[y][x];
}
function update(fn) {
  if (localCitySandbox && g) {
    let out = fn(g);
    if (out) g = out;
    citySandboxRefresh();
    battleRender();
    draw();
    return;
  }
  if (localBattleSandbox && g) {
    let had = !!g.battle;
    let out = fn(g);
    if (out) g = out;
    if (had && !g.battle) {
      battleRender();
      draw();
      showSandboxResult();
      return;
    }
    battleRender();
    draw();
    return;
  }
  let actor = mySlot;
  if (ref) gameTransaction2349(ref,v => {
    if (mySlot !== actor || !v || !v.started || v.resultG || v.turn !== actor || v.members[mySlot] !== uid || (v[actor].lives ?? 10) <= 0) return;
    return window.match2343.mutate(v,fn);
  }).catch(e => alert(e.message));
}
function move(dx, dy) {
  update(v => {
    if (v.battle) return v;
    delete v.notice;
    let p = v[v.turn],
      x = p.x + dx,
      y = p.y + dy;
    if (p.x >= 48 || x >= 48) {
      if (Math.abs(dx) + Math.abs(dy) !== 1) return v;
      if (v.moves > 0 || localCitySandbox) canal231.advance(v, p, dx, dy);
      return v;
    }
    if ((v.moves > 0 || localCitySandbox) && x >= 0 && y >= 0 && x < 48 && y < 48 && !building(x, y) && !slots.some(k => k !== v.turn && v.members[k] && v[k].x === x && v[k].y === y)) {
      p.x = x;
      p.y = y;
      releaseJ(v);
      spendMove2335(v,p);
      explore(p);
    }
    return v;
  });
}
function end() {
  update(v => {
    if (!v.battle && !v.resultG) nextTurnG(v);
    return v;
  });
}
let c = $('map').getContext('2d');
function lazy266(group, key, url, refresh = false) {
  Object.defineProperty(group, key, {
    configurable: true,
    enumerable: true,
    get() {
      const im = new Image();
      Object.defineProperty(group, key, {
        configurable: true,
        enumerable: true,
        writable: true,
        value: im
      });
      if (refresh) im.onload = () => draw();
      im.src = url;
      return im;
    }
  });
}
const sprites = {};
const names = ['warehouse', 'house', 'palm', 'shop', 'bar', 'casino', 'hideout', 'hero_blue', 'hospital', 'hero_red', 'factory', 'road_horizontal', 'pavement', 'crossing', 'road_vertical'];
for (const n of names) lazy266(sprites, n, 'assets/' + n + '.png', true);
function sprite(n, x, y, w, h, fit) {
  let im = sprites[n];
  if (!im || !im.complete || !im.naturalWidth) return false;
  if (fit) {
    let k = Math.min(w / im.naturalWidth, h / im.naturalHeight);
    let ww = im.naturalWidth * k,
      hh = im.naturalHeight * k;
    x += (w - ww) / 2;
    y += h - hh;
    w = ww;
    h = hh;
  }
  c.drawImage(im, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  return true;
}
window.addEventListener('resize', draw);
function rect(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function poly(points, color) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
  c.closePath();
  c.fill();
}
function hash(x, y) {
  return ((x * 73856093 ^ y * 19349663) >>> 0) % 997;
}
function tileOld(x, y, a, b) {
  let h = hash(x, y),
    r = road(x, y);
  rect(a, b, 64, 64, r ? '#242339' : '#34304a');
  if (r) {
    let v = x % 4 === 1,
      z = y % 4 === 1;
    if (v) {
      rect(a + 5, b, 54, 64, '#151a2d');
      rect(a + 4, b, 2, 64, '#9b477c');
      rect(a + 58, b, 2, 64, '#3a8b9c');
      if (!z) rect(a + 31, b + 8, 2, 20, '#bca879');
    }
    if (z) {
      rect(a, b + 5, 64, 54, '#151a2d');
      rect(a, b + 4, 64, 2, '#9b477c');
      rect(a, b + 58, 64, 2, '#3a8b9c');
      if (!v) rect(a + 8, b + 31, 20, 2, '#bca879');
    }
    for (let i = 0; i < 5; i++) rect(a + (h + i * 13) % 58, b + (h + i * 23) % 60, 4, 1, '#39314d');
    if (v && z) for (let i = 0; i < 5; i++) rect(a + 10 + i * 9, b + 8, 5, 3, '#77738a');
  } else {
    rect(a + 3, b + 3, 58, 58, '#252b3c');
    for (let i = 0; i < 4; i++) rect(a + 7 + i * 14, b + 55, 8, 2, '#56516a');
    if (!building(x, y)) {
      rect(a + 12, b + 35, 40, 19, '#142f38');
      rect(a + 29, b + 18, 5, 31, '#80634d');
      for (let i = 0; i < 5; i++) {
        let dx = [-17, -10, 0, 10, 17][i];
        poly([[a + 31, b + 17], [a + 31 + dx, b + 8 + Math.abs(dx) / 2], [a + 31 + dx, b + 14 + Math.abs(dx) / 2], [a + 31, b + 23]], i % 2 ? '#247b76' : '#3da49a');
      }
      rect(a + 6, b + 47, 7, 8, '#6d477a');
    }
  }
}
function houseOld(x, y, a, b) {
  let h = hash(x, y),
    ht = 22 + h % 23,
    top = b + 15 - ht,
    neon = ['#ff43a7', '#39d9ed', '#f8b64b'][h % 3];
  rect(a + 9, b + 18, 49, 40, '#111321');
  rect(a + 8, top + 12, 43, ht + 30, '#282039');
  poly([[a + 51, top + 12], [a + 59, top + 5], [a + 59, b + 48], [a + 51, b + 55]], '#121b31');
  poly([[a + 8, top + 12], [a + 16, top + 5], [a + 59, top + 5], [a + 51, top + 12]], '#53506b');
  rect(a + 9, top + 13, 42, 3, neon);
  rect(a + 19, top + 6, 14, 4, '#171b31');
  for (let j = 0; j < 3; j++) for (let k = 0; k < Math.floor((ht + 15) / 10); k++) {
    let xx = a + 13 + j * 12,
      yy = top + 20 + k * 10;
    rect(xx, yy, 8, 6, '#111728');
    rect(xx + 1, yy + 1, 5, 3, (h + j + k) % 4 === 0 ? '#51465d' : neon);
  }
  rect(a + 25, b + 42, 12, 13, '#111323');
  rect(a + 24, b + 41, 14, 2, neon);
  rect(a + 5, b + 56, 52, 2, '#67506e');
}
function heroOld(t, a, b, active) {
  let color = t === 'blue' ? '#43e6ff' : '#ff438d';
  rect(a + 19, b + 49, 26, 5, '#0a0b18');
  if (active) {
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.strokeRect(a + 13, b + 12, 38, 44);
  }
  rect(a + 26, b + 16, 12, 12, '#c79a91');
  rect(a + 24, b + 14, 16, 5, '#262033');
  rect(a + 22, b + 28, 20, 16, color);
  rect(a + 18, b + 29, 5, 14, '#49445b');
  rect(a + 42, b + 29, 5, 14, '#49445b');
  rect(a + 25, b + 44, 6, 9, '#30334a');
  rect(a + 34, b + 44, 6, 9, '#30334a');
  rect(a + 25, b + 52, 7, 3, '#101221');
  rect(a + 34, b + 52, 7, 3, '#101221');
}
function tile(x, y, a, b) {
  let n = road(x, y) ? x % 4 === 1 ? y % 4 === 1 ? 'crossing' : 'road_vertical' : 'road_horizontal' : 'pavement';
  rect(a, b, 64, 64, '#242339');
  if (!sprite(n, a, b, 64, 64, false)) tileOld(x, y, a, b);
}
function house(x, y, a, b) {
  let n = places[x + ',' + y] || ['house', 'warehouse', 'factory', 'house'][hash(x, y) % 4];
  if (!sprite(n, a + 1, b - 10, 62, 73, true)) houseOld(x, y, a, b);
  if (places[x + ',' + y]) {
    c.fillStyle = '#ffdb48';
    c.font = 'bold 9px monospace';
    c.textAlign = 'center';
    c.fillText({
      shop: 'SHOP',
      bar: 'BAR',
      casino: 'CASINO',
      hospital: 'MED',
      blackmarket: 'BLACK',
      hideout: 'BASE'
    }[n] || n, a + 32, b + 8);
    c.textAlign = 'left';
  }
}
function hero(t, a, b, active) {
  let color = {
    blue: '#43e6ff',
    red: '#ff5488',
    green: '#72ff9c',
    purple: '#c19aff'
  }[t] || '#fff';
  c.save();
  c.globalAlpha = .24;
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(a + 32, b + 32, 27, 29, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = .92;
  c.strokeStyle = color;
  c.lineWidth = active ? 3 : 2;
  c.beginPath();
  c.ellipse(a + 32, b + 53, 25, 9, 0, 0, Math.PI * 2);
  c.stroke();
  c.globalAlpha = .78;
  c.fillStyle = '#090819';
  c.fillRect(a + 7, b + 1, 50, 55);
  c.globalAlpha = 1;
  c.strokeStyle = color;
  c.lineWidth = active ? 2 : 1;
  c.strokeRect(a + 7.5, b + 1.5, 49, 54);
  c.shadowColor = color;
  c.shadowBlur = active ? 16 : 9;
  c.filter = 'drop-shadow(0 0 3px ' + color + ')';
  if (!sprite('hero_' + t, a + 4, b - 3, 56, 64, true)) heroOld(t, a, b, active);
  c.filter = 'none';
  c.shadowBlur = 0;
  if (active) {
    c.globalAlpha = .96;
    poly([[a + 24, b - 1], [a + 40, b - 1], [a + 32, b + 8]], color);
    c.fillStyle = '#090819';
    c.fillRect(a + 20, b + 5, 24, 12);
    c.strokeStyle = color;
    c.lineWidth = 1;
    c.strokeRect(a + 20.5, b + 5.5, 23, 11);
    c.fillStyle = color;
    c.font = 'bold 8px monospace';
    c.textAlign = 'center';
    c.fillText('ИГРОК', a + 32, b + 14);
    c.textAlign = 'left';
  }
  c.restore();
}
function draw() {
  let cv = $('map');
  if (!cv.clientWidth || !cv.clientHeight) return;
  let w = 960,
    h = Math.round(w * cv.clientHeight / cv.clientWidth);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  c.imageSmoothingEnabled = false;
  rect(0, 0, w, h, '#090819');
  if (!g || !g.started) {
    c.fillStyle = '#ff69c9';
    c.font = '24px monospace';
    c.fillText('Ожидание телефона…', Math.max(10, w / 2 - 160), h / 2);
    return;
  }
  if (g.resultG) {
    c.fillStyle = '#ff69c9';
    c.font = 'bold 28px monospace';
    c.textAlign = 'center';
    c.fillText(resultTextG(g), w / 2, h / 2);
    c.textAlign = 'left';
    return;
  }
  if (g.battle) {
    drawBattle(w, h);
    return;
  }
  let p = g[g.turn],
    sz = 64,
    ox = Math.max(w - 48 * sz, Math.min(0, w / 2 - p.x * sz - 32)),
    oy = Math.max(h - 48 * sz, Math.min(0, h / 2 - p.y * sz - 32));
  let cells = [];
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    let a = ox + x * sz,
      b = oy + y * sz,
      d = Math.max(Math.abs(x - p.x), Math.abs(y - p.y));
    if (a < -64 || b < -64 || a > w || b > h + 64) continue;
    cells.push({
      x,
      y,
      a,
      b,
      d
    });
    tile(x, y, a, b);
  }
  for (let {
    x,
    y,
    a,
    b,
    d
  } of cells) {
    if (d > sight2335(p) && !p.seen?.[x + '_' + y]) continue;
    if (building(x, y)) house(x, y, a, b);else if (!road(x, y)) sprite('palm', a + 12, b + 4, 40, 55, true);
    if (d <= 5 && g.loot && g.loot[x + '_' + y] && !g.loot[x + '_' + y].taken) {
      rect(a + 20, b + 20, 24, 23, '#66502d');
      rect(a + 24, b + 25, 16, 13, '#ffcf55');
      rect(a + 27, b + 22, 10, 4, '#fff0a0');
      rect(a + 30, b + 29, 4, 5, '#573052');
    }
    if (d <= 5 && g.gangs && g.gangs[x + '_' + y] && !g.gangs[x + '_' + y].taken) {
      rect(a + 16, b + 16, 32, 32, '#ff527b');
      rect(a + 18, b + 18, 28, 28, '#862344');
      c.fillStyle = 'white';
      c.font = 'bold 20px monospace';
      c.fillText(g.gangs[x + '_' + y].bossF ? '★' : '!', a + 27, b + 39);
    }
    if (d <= 5 && g.eventsI?.[x + '_' + y] && !g.eventsI[x + '_' + y].taken) {
      rect(a + 18, b + 15, 28, 30, '#c48aff');
      rect(a + 20, b + 17, 24, 26, '#563080');
      c.fillStyle = '#fff';
      c.font = 'bold 22px monospace';
      c.fillText('?', a + 25, b + 38);
    }
    for (let t of slots.filter(k => g.members[k])) {
      let q = g[t];
      if (q.x === x && q.y === y && d <= 5) hero(t, a, b, t === g.turn);
    }
  }
  for (let {
    a,
    b,
    d
  } of cells) if (d > sight2335(p)) rect(a, b, 64, 64, p.seen?.[Math.round((a - ox) / sz) + '_' + Math.round((b - oy) / sz)] ? '#09081988' : '#090819');
}
;
window.modules230.add("world");
