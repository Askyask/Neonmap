const canal231 = (() => {
  const columns = [3, 15, 27, 37, 65, 76, 88, 100],
    lanes = [11, 20],
    gates = [12, 25];
  const zone = p => p.x >= 48 && p.x <= 150;
  const valid = (x, y) => x >= 48 && x <= 150 && y >= 0 && y < 32 && (lanes.includes(y) || columns.includes(x - 48));
  function advance(v, p, dx, dy) {
    let x = p.x + dx,
      y = p.y + dy;
    if (p.x === 47 && dx === 1) {
      if (!gates.includes(y)) return false;
      y = lanes[gates.indexOf(y)];
    } else if (p.x === 48 && dx === -1) {
      if (!lanes.includes(y)) return false;
      y = gates[lanes.indexOf(y)];
    } else if (!valid(x, y)) return false;
    if (slots.some(k => k !== v.turn && v.members?.[k] && v[k]?.x === x && v[k]?.y === y)) return false;
    p.x = x;
    p.y = y;
    if (dx) p.canalDir = dx;
    if (!localCitySandbox) spendMove2335(v,p);
    if (zone(p)) {
      p.seen = p.seen || {};
      p.seen[x + '_' + y] = true;
    } else explore(p);
    releaseJ(v);
    return true;
  }
  const xy = p => [(p.x - 48) * 30 + 15, p.y === 11 ? 351 : p.y * 30 + 15];
  const img = new Image();
  img.onload = () => {
    if (g?.started && zone(g[g.turn])) draw();
  };
  function drawZone(cv, p) {
    if (!img.src) img.src = 'assets/maps/canal231.png';
    const w = localCitySandbox ? Math.min(1920, Math.max(480, cv.clientWidth)) : 1080,
      h = Math.round(w * cv.clientHeight / cv.clientWidth);
    cv.width = w;
    cv.height = h;
    const z = Math.max(1, w / 3090, h / 960),
      [px, py] = xy(p),
      ox = Math.min(3090 - w / z, Math.max(0, px - w / z / 2)),
      oy = Math.min(960 - h / z, Math.max(0, py - h / z / 2));
    c.save();
    c.setTransform(z, 0, 0, z, -ox * z, -oy * z);
    c.fillStyle = '#170e23';
    c.fillRect(0, 0, 3090, 960);
    if (img.naturalWidth) c.drawImage(img, 0, 0);
    for (let lane of [351, 615]) tag(61, lane - 32, '← Город');
    for (let k of slots) {
      let q = g[k];
      if (!q || !g.members?.[k] || !zone(q)) continue;
      let [a, b] = xy(q),
        hero = (frames100[kinds100.indexOf(q.hero)] || frames100[0])?.[0];
      c.fillStyle = k === g.turn ? '#69f6ff' : '#ff6aa9';
      c.beginPath();
      c.ellipse(a, b + 3, 15, 6, 0, 0, 7);
      c.fill();
      if (hero?.naturalWidth) {
        let sw = 52 * hero.naturalWidth / hero.naturalHeight;
        c.save();
        c.translate(a, b);
        c.scale(q.canalDir || 1, 1);
        c.drawImage(hero, -sw / 2, -52, sw, 52);
        c.restore();
      } else {
        c.fillStyle = '#ffe668';
        c.fillRect(a - 6, b - 24, 12, 24);
      }
    }
    c.restore();
    tag(w / 2, 27, (img.naturalWidth ? px < 810 ? 'Заброшенный' : px < 2280 ? 'Набережная' : 'Научный' : 'Загрузка карты…') + '   ·   ' + (localCitySandbox ? '∞' : g.moves) + ' шагов');
  }
  function tag(a, b, text) {
    c.save();
    c.font = 'bold 16px sans-serif';
    c.textAlign = 'center';
    let w = c.measureText(text).width + 20;
    c.fillStyle = '#100e20e6';
    c.fillRect(a - w / 2, b - 19, w, 28);
    c.fillStyle = '#7ef5ff';
    c.fillText(text, a, b);
    c.restore();
  }
  function signs(ox, oy) {
    for (let y of gates) tag(1448 - ox, (y + .5) * 1024 / 48 - oy - 24, 'Набережная →');
  }
  function click(e, p) {
    const cv = $('map'),
      r = cv.getBoundingClientRect(),
      w = cv.width,
      h = cv.height,
      z = Math.max(1, w / 3090, h / 960),
      [px, py] = xy(p);
    const ox = Math.min(3090 - w / z, Math.max(0, px - w / z / 2)),
      oy = Math.min(960 - h / z, Math.max(0, py - h / z / 2));
    const a = (e.clientX - r.left) * w / r.width / z + ox - px,
      b = (e.clientY - r.top) * h / r.height / z + oy - py;
    if (Math.max(Math.abs(a), Math.abs(b)) > 12) Math.abs(a) > Math.abs(b) ? move(Math.sign(a), 0) : move(0, Math.sign(b));
  }
  return {
    advance,
    zone,
    valid,
    drawZone,
    signs,
    click
  };
})();
;
window.modules230.add("canal");
