function traffic230({
  streets,
  walk,
  cv,
  ready,
  imgs,
  taxi56,
  entrances56,
  stops56,
  person,
  connections,
  life,
  glow,
  block,
  ride56,
  rideFrames56
}) {
  let z, ox, oy, x, y, done, total, closed;
  // 2.2.60 stage 1: local-only route topology. No room state or map mutation.
  const ambientProfiles260 = Object.freeze([{
    cars: 0,
    people: 1
  }, {
    cars: 3,
    people: 4
  }, {
    cars: 1,
    people: 1
  }, {
    cars: 2,
    people: 3
  }, {
    cars: 5,
    people: 9
  }, {
    cars: 3,
    people: 4
  }, {
    cars: 3,
    people: 4
  }, {
    cars: 2,
    people: 4
  }, {
    cars: 0,
    people: 0
  }].map(Object.freeze));
  const ambientGraphs260 = new Map();
  function ambientGraph260(i, mode) {
    const key = i + ':' + mode;
    if (ambientGraphs260.has(key)) return ambientGraphs260.get(key);
    const graph = new Map(),
      profile = ambientProfiles260[i],
      s = streets[i];
    if (!s || !profile || mode !== 'car' && mode !== 'foot' || !profile[mode === 'car' ? 'cars' : 'people']) return graph;
    // Restrict to the actual painted district grid; connectors require separate validation.
    const {
        a,
        b,
        xs,
        ys
      } = s,
      horizontal = i === 0 ? [11, 20, 32, 45, 54] : ys;
    const vertical = i === 0 ? [11, 24, 36, 49, 62, 75, 87] : xs;
    const portLimit = i === 7 ? ys[3] : 64;
    function valid(u, v) {
      if (u < 1 || u > 97 || v < 1 || v > portLimit || !walk.has(a + u + ',' + (b + v))) return false;
      if (i === 0 && u < 49 && !vertical.includes(u) && ![11, 20, 32, 42, 50, 57].includes(v)) return false;
      return vertical.includes(u) || horizontal.includes(v) || i === 0 && u < 49 && [42, 50, 57].includes(v);
    }
    for (let v = 1; v <= portLimit; v++) for (let u = 1; u <= 97; u++) if (valid(u, v)) graph.set(a + u + ',' + (b + v), []);
    for (const [k, links] of graph) {
      const [x, y] = k.split(',').map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = x + dx + ',' + (y + dy);
        if (graph.has(n)) links.push(n);
      }
    }
    ambientGraphs260.set(key, graph);
    return graph;
  }
  function ambientRoute260(i, mode, start, goal) {
    const graph = ambientGraph260(i, mode),
      from = start.join(','),
      to = goal.join(',');
    if (!graph.has(from) || !graph.has(to)) return null;
    const queue = [from],
      prev = new Map([[from, null]]);
    for (let j = 0; j < queue.length; j++) {
      const k = queue[j];
      if (k === to) {
        const path = [];
        for (let p = k; p !== null; p = prev.get(p)) path.push(p.split(',').map(Number));
        return path.reverse();
      }
      for (const n of graph.get(k)) if (!prev.has(n)) {
        prev.set(n, k);
        queue.push(n);
      }
    }
    return null;
  }
  // Lane offset is visual only; desert paths have no raised sidewalk.
  function ambientPoint260(path, index, fraction, mode, i) {
    if (!path || index < 0 || index >= path.length - 1) return null;
    const [x, y] = path[index],
      [u, v] = path[index + 1],
      dx = u - x,
      dy = v - y;
    const f = Math.max(0, Math.min(1, fraction)),
      offset = mode === 'car' ? 10 : i === 2 ? 17 : 32;
    return {
      x: (x + dx * f) * 30 + 15 - dy * offset,
      y: (y + dy * f) * 30 + 15 + dx * offset,
      dx,
      dy
    };
  }

  // Stage 2: decorative room traffic; no game state writes.
  let ambientSight260 = null;
  function ambientVisible260(x, y) {
    return !ambientSight260 || (x - ambientSight260.x) ** 2 + (y - ambientSight260.y) ** 2 < (ambientSight260.radius||150)**2;
  }
  function ambientBounds260() {
    const l = -ox / z,
      t = -oy / z,
      r = l + cv.width / z,
      b = t + cv.height / z;
    const v = ambientSight260;
    const radius=v?.radius||150;return v ? [Math.max(l,v.x-radius),Math.max(t,v.y-radius),Math.min(r,v.x+radius),Math.min(b,v.y+radius)] : [l,t,r,b];
  }
  const trafficRoutes260 = new Map();
  function trafficRoute260(i, lane) {
    const key = i + ':' + lane;
    if (trafficRoutes260.has(key)) return trafficRoutes260.get(key);
    const graph = ambientGraph260(i, 'car'),
      {
        a,
        b
      } = streets[i],
      row = streets[i].ys[lane];
    const nodes = [...graph.keys()].map(k => k.split(',').map(Number));
    const near = (u, v) => nodes.reduce((best, q) => !best || Math.abs(q[0] - u) + Math.abs(q[1] - v) < Math.abs(best[0] - u) + Math.abs(best[1] - v) ? q : best, null);
    const corners = [[a + 12, b + row], [a + 85, b + row], [a + 85, b + Math.min(54, row + 9)], [a + 12, b + Math.min(54, row + 9)]];
    let path = [];
    for (let j = 0; j < 4; j++) {
      const from = near(...corners[j]),
        to = near(...corners[(j + 1) % 4]);
      if (!from || !to) break;
      const part = ambientRoute260(i, 'car', from, to);
      if (!part) {
        path = [];
        break;
      }
      path.push(...part.slice(0, -1));
    }
    if (path.length > 1) path.push(path[0]);else path = [];
    trafficRoutes260.set(key, path);
    return path;
  }
  function trafficDraw260(t, now) {
    if (!ready(imgs.street56)) return;
    const [left, top, right, bottom] = ambientBounds260();
    t.save();
    t.setTransform(z, 0, 0, z, ox, oy);
    for (let i = 0; i < 9; i++) {
      const {
          a,
          b,
          ys
        } = streets[i],
        count = ambientProfiles260[i].cars;
      if (!count || a * 30 > right + 100 || (a + 99) * 30 < left - 100 || b * 30 > bottom + 100 || (b + 65) * 30 < top - 100) continue;
      for (let lane = 0; lane < ys.length; lane++) {
        if (i === 7 && lane > 2) continue;
        if ((b + ys[lane]) * 30 > bottom + 450 || (b + ys[lane]) * 30 < top - 450) continue;
        const path = trafficRoute260(i, lane);
        if (path.length < 2) continue;
        for (let n = 0; n < count; n++) {
          const seed = i * 31 + lane * 13 + n,
            speed = 1.7 + seed % 4 * .24,
            cycle = now / 1000 + seed * 7;
          const travel = (cycle - Math.floor(cycle / 13) * .65 - Math.min(.65, cycle % 13)) * speed;
          const d = ((travel + n * (path.length - 1) / count) % (path.length - 1) + (path.length - 1)) % (path.length - 1),
            j = Math.floor(d),
            f = d - j;
          const q = ambientPoint260(path, j, f, 'car', i);
          if (!q || !ambientVisible260(q.x, q.y) || q.x < left - 90 || q.x > right + 90 || q.y < top - 90 || q.y > bottom + 90) continue;
          if (taxi56.some(p => Math.abs(p.px - q.x) < 45 && Math.abs(p.py - q.y) < 30)) continue;
          const truck = (i === 5 || i === 7) && seed % 3 === 0,
            id = truck ? 20 + seed % 2 : 16 + seed % 4;
          t.save();
          t.translate(q.x, q.y);
          if (q.dy) t.rotate(q.dy * Math.PI / 2);
          ride56(t, imgs.street56, id, 0, 0, truck ? 90 : 78, now, q.dy ? 1 : q.dx);
          t.restore();
        }
      }
    }
    t.restore();
  }
  // Stage 3: local pedestrians, using the existing sprite atlas and foot graph.
  const footRoutes260 = new Map();
  function footRoute260(i, lane) {
    const key = i + ':' + lane;
    if (footRoutes260.has(key)) return footRoutes260.get(key);
    const graph = ambientGraph260(i, 'foot'),
      {
        a,
        b,
        ys
      } = streets[i],
      row = ys[lane];
    const nodes = [...graph.keys()].map(k => k.split(',').map(Number));
    const near = (u, v) => nodes.reduce((best, q) => !best || Math.abs(q[0] - u) + Math.abs(q[1] - v) < Math.abs(best[0] - u) + Math.abs(best[1] - v) ? q : best, null);
    const start = near(a + 8, b + row),
      end = near(a + 90, b + row);
    const path = start && end ? ambientRoute260(i, 'foot', start, end) : null;
    footRoutes260.set(key, path || []);
    return path || [];
  }
  const visitors263 = entrances56.filter(d => ['N3', 'N6', 'N9', 'S12', 'S22', 'P2', 'H9'].includes(d.code) || /^[FP]/.test(d.code) && (d.id - 1000) % 5 === 0 || /^S/.test(d.code) && (d.id - 1000) % 7 === 0);
  function districtPeople260(t, now) {
    if (!ready(imgs.street56)) return;
    const [left, top, right, bottom] = ambientBounds260();
    t.save();
    t.setTransform(z, 0, 0, z, ox, oy);
    for (const d of visitors263) {
      const code = d.code || '',
        kind = code[0],
        id = d.id - 1000;
      const visitor = ['N3', 'N6', 'N9', 'S12', 'S22', 'P2', 'H9'].includes(code);
      const worker = (kind === 'F' || kind === 'P') && id % 5 === 0;
      const homeless = kind === 'S' && id % 7 === 0;
      if (!visitor && !worker && !homeless) continue;
      const x = d.px,
        y = d.py;
      if (!ambientVisible260(x, y) || x < left - 45 || x > right + 45 || y < top - 45 || y > bottom + 45) continue;
      if (stops56.some(p => Math.abs(p.px - x) < 35 && Math.abs(p.py - y) < 30)) continue;
      if (homeless) {
        const f = rideFrames56[23 + id % 2],
          h = 40,
          w = h * f[2] / f[3];
        t.drawImage(imgs.street56, ...f, x - w / 2, y - h, w, h);
      } else person(t, x, y, worker ? 2 : id % 4, now / 1000, id % 2 ? 1 : -1, false, 1.25);
    }
    t.restore();
  }
  function footDraw260(t, now) {
    if (!ready(imgs.street56)) return;
    const [left, top, right, bottom] = ambientBounds260();
    t.save();
    t.setTransform(z, 0, 0, z, ox, oy);
    for (let i = 0; i < 9; i++) {
      const {
          a,
          b,
          ys
        } = streets[i],
        count = ambientProfiles260[i].people;
      if (!count || a * 30 > right + 80 || (a + 99) * 30 < left - 80 || b * 30 > bottom + 80 || (b + 65) * 30 < top - 80) continue;
      for (let lane = 0; lane < ys.length; lane++) {
        if (i === 7 && lane > 3) continue;
        if ((b + ys[lane]) * 30 > bottom + 180 || (b + ys[lane]) * 30 < top - 180) continue;
        const path = footRoute260(i, lane);
        if (path.length < 2) continue;
        const len = path.length - 1;
        for (let n = 0; n < count; n++) {
          const seed = i * 101 + lane * 17 + n,
            speed = .65 + seed % 5 * .09,
            cycle = now / 1000 + seed * 11;
          const moving = cycle % 19 >= 2.5,
            travel = (cycle - Math.floor(cycle / 19) * 2.5 - Math.min(2.5, cycle % 19)) * speed;
          const d = ((travel + n * 2 * len / count) % (2 * len) + 2 * len) % (2 * len),
            forward = d < len;
          const pos = forward ? d : 2 * len - d,
            j = Math.min(len - 1, Math.floor(pos)),
            f = pos - j;
          const q = ambientPoint260(path, j, f, 'foot', i);
          if (!q) continue;
          // Keep both sidewalk sides stable when reversing direction.
          const side = seed % 2 ? 1 : -1,
            offset = i === 2 ? 17 : 32;
          q.x += q.dy * offset * (1 - side);
          q.y -= q.dx * offset * (1 - side);
          if (!ambientVisible260(q.x, q.y) || q.x < left - 45 || q.x > right + 45 || q.y < top - 45 || q.y > bottom + 45) continue;
          if (taxi56.some(p => Math.abs(p.px - q.x) < 30 && Math.abs(p.py - q.y) < 24)) continue;
          person(t, q.x, q.y, seed, now / 100 + seed, (q.dx || 1) * (forward ? 1 : -1), moving, 1.25);
        }
      }
    }
    t.restore();
  }
  function roomAtmosphere260(t, now, w, h) {
    t.save();
    if (z < .30 || done < total || closed) {
      t.restore();
      return;
    }
    const [left, top, right, bottom] = ambientBounds260();
    t.setTransform(z, 0, 0, z, ox, oy);
    const time = now / 1000,
      heroX = x * 30 + 15,
      heroY = y * 30 + 15;
    const near = (a, b) => a > left - 130 && a < right + 130 && b > top - 140 && b < bottom + 165;
    const away = (a, b) => Math.abs(a - heroX) > 36 || Math.abs(b - heroY) > 32;
    const mod = (a, b) => (a % b + b) % b;
    for (let i = 0; i < 10 + connections.length; i++) {
      if (i === 9) continue;
      const {
        a,
        b,
        xs,
        ys
      } = streets[i] || {
        a: 0,
        b: 0
      };
      const X = a * 30,
        Y = b * 30;
      if (i < 9 && (X > right + 125 || X + 2970 < left - 125 || Y > bottom + 160 || Y + 1950 < top - 50)) continue;
      for (let [type, ux, uy, col, r] of life.get(i) || []) {
        const dx = X + ux,
          dy = Y + uy;
        if (!near(dx, dy) || !ambientVisible260(dx, dy)) continue;
        const tag = Math.floor(ux + uy * 29),
          tau = time + tag % 311 * .113;
        switch (type) {
          case 'light':
          case 'pool':
          case 'fuse':
            {
              let level = type === 'fuse' ? Math.sin(tau * 2.7) > .83 && Math.sin(tau * 27) > .1 ? .54 : .04 : .23 + .14 * Math.sin(tau * 2.1) + .05 * Math.cos(tau * 4);
              t.save();
              t.globalCompositeOperation = 'lighter';
              if (type === 'pool') {
                glow(t, col, dx, dy + 2, r, .29 * r, level * .8);
                for (let j = 0; j < 7; j++) {
                  const f = Math.sin(4 * tau + j * 15);
                  block(t, col + (f > .38 ? '33' : '0f'), dx - 20 + 12 * f, dy + 12 + j * 4, 5 + f * 4, 2);
                }
              } else glow(t, col, dx, dy, r, r * .75, level);
              t.restore();
              break;
            }
          case 'steam':
            {
              for (let k = 0; k < 8; k++) {
                const u = mod(tau * .24 + k / 8, 1),
                  rad = 7 + u * 19;
                glow(t, col, dx + u * 21 + u * 7 * Math.sin(tau + k * 1.2), dy - u * 85, rad, rad, .32 * (1 - u));
              }
              break;
            }
          case 'spark':
          case 'ash':
          case 'forest':
            {
              const wild = type !== 'spark';
              for (let k = 0; k < 7; k++) {
                let u = mod(tau * (wild ? .14 : .82) + k * .32, 1);
                let xx = dx + Math.sin(k * 27 + tau) * (wild ? r * .29 : 20 * u),
                  yy = dy - (wild ? 64 : 39) * u;
                glow(t, col, xx, yy, 8, 8, .35);
                if (Math.sin(u * 3.14) > .44) block(t, col, xx - 1, yy - 1, 2, 2);
              }
              break;
            }
          case 'dust':
            {
              for (let k = 0; k < 5; k++) glow(t, col, dx + mod(time * 38 + k * 17 + tag, r) - r / 2, dy - 8 - 6 * Math.cos(k + tau), 65, 14, .12);
              break;
            }
          case 'sea':
            {
              for (let k = 0; k < 24; k++) {
                const xx = dx + Math.sin(45 * k) * r * .35,
                  yy = dy + (k % 2 ? 287 : 0) + 51 + Math.sin(64 * k) * 42;
                const f = Math.sin(tau * 2.4 + k);
                if (f > 0) {
                  t.globalAlpha = f * .53;
                  block(t, col, xx + f * 5, yy + f * 2, 4 + 12 * f, 2);
                }
              }
              t.globalAlpha = 1;
              break;
            }
        }
      }
    }
    t.restore();
  }
  return function paintLocal(t, now, w, h, sight, camera) {
    ({
      z,
      ox,
      oy,
      x,
      y,
      done,
      total,
      closed
    } = camera);
    ambientSight260 = sight;
    roomAtmosphere260(t, now, w, h);
    trafficDraw260(t, now);
    footDraw260(t, now);
    districtPeople260(t, now);
    ambientSight260 = null;
  };
}
;
window.modules230.add("traffic");
