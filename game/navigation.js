function installNavigation230({
  W,
  H,
  streets,
  names,
  cityValid257,
  doors257,
  streetAt257,
  streetLive257
}) {
  const button = $('atlas264'),
    panel = document.createElement('section'),
    art = new Image();
  panel.hidden = true;
  panel.id = 'plan264';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Карта города');
  panel.innerHTML = '<header><div class="copy264"><strong id="where264"></strong><small id="info264"></small></div><button id="all264">Обзор</button><button id="close264" aria-label="Закрыть">×</button></header><main><canvas aria-label="Исследованные улицы"></canvas><nav><button id="plus264" aria-label="Приблизить">+</button><button id="center264" aria-label="К герою">◎</button><button id="minus264" aria-label="Отдалить">−</button></nav></main><footer><div class="copy264" aria-live="polite"><strong id="dest264"></strong><small id="cost264"></small></div><button id="clear264">Сбросить</button><button id="pin264">Подсказки</button></footer>';
  document.body.append(panel);
  const cv = panel.querySelector('canvas'),
    t = cv.getContext('2d'),
    points = new Map(),
    dirs = [[0, -1, '↑'], [-1, 0, '←'], [1, 0, '→'], [0, 1, '↓']],
    key = (x, y) => x + '_' + y;
  let width,
    height,
    mx,
    my,
    zoom,
    slot = '',
    room = null,
    goal = null,
    chosen = null,
    route = [],
    hero,
    seen,
    blocked,
    notice = '',
    frame = 0,
    opened = false;
  const coord = q => q[0] + ' · ' + q[1],
    here = () => [hero.cityX, hero.cityY],
    known = (x, y) => !!seen[key(x, y)],
    can = (x, y) => known(x, y) && cityValid257(x, y) && !blocked.has(key(x, y));
  const road = target => {
    if (!target) return [];
    let [sx, sy] = here(),
      dest = key(...target),
      q = [[sx, sy]],
      prev = new Map([[key(sx, sy), null]]);
    for (let i = 0; i < q.length; i++) {
      let [x, y] = q[i];
      if (key(x, y) === dest) {
        let a = [];
        for (let n = q[i]; n; n = prev.get(key(...n))) a.push(n);
        return a.reverse();
      }
      for (const [dx, dy] of dirs) {
        let u = x + dx,
          v = y + dy,
          id = key(u, v);
        if (!prev.has(id) && can(u, v)) {
          prev.set(id, q[i]);
          q.push([u, v]);
        }
      }
    }
    return [];
  };
  function arrows(path) {
    if (path.length < 2) return null;
    return dirs.find(d => path[0][0] + d[0] === path[1][0] && path[0][1] + d[1] === path[1][1]);
  }
  function guide() {
    const p = road(chosen),
      d = arrows(p);
    if (p.length === 1) chosen = null;
    for (const [dx, dy] of dirs) {
      let b = $('pad').querySelector('.joy button[onclick="move(' + dx + ',' + dy + ')"]');
      if (b) b.classList.toggle('guide264', !!d && d[0] === dx && d[1] === dy);
    }
    button.querySelector('span').textContent = d ? d[2] + ' ' + (p.length - 1) : 'Карта';
    button.setAttribute('aria-label', d ? 'Карта. Осталось шагов ' + (p.length - 1) : 'Карта и маршрут');
  }
  function close() {
    opened = false;
    panel.hidden = true;
    points.clear();
    cancelAnimationFrame(frame);
    frame = 0;
    cv.width = cv.height = 1;
    if (hero) guide();
  }
  function sync() {
    if (!g?.started || !mySlot || g.cityMap257 !== 'city56' || !g[mySlot] || g.resultG || localBattleSandbox || localCitySandbox) {
      if (opened) close();
      return;
    }
    if (room !== ref?.key || slot !== mySlot) {
      if (opened) close();
      chosen = null;
      goal = null;
      slot = mySlot;
      room = ref?.key;
    }
    hero = g[slot];
    seen = hero.citySeen258 || {};
    blocked = new Set();
    for (const k of gameSlots2338(g)) if (g.members?.[k] && k !== slot && (g[k].lives ?? 10) > 0) {
      let p = g[k];
      if (Math.hypot(p.cityX - hero.cityX, p.cityY - hero.cityY) <= 5) blocked.add(key(p.cityX, p.cityY));
    }
    if (g.battle && opened) close();
    guide();
    if (opened) {
      route = road(goal);
      refresh();
    }
  }
  function resize() {
    if (!opened) return;
    panel.style.setProperty('--view264', Math.round(window.visualViewport?.height || innerHeight) + 'px');
    width = cv.clientWidth;
    height = cv.clientHeight;
    const scale = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(width * scale);
    cv.height = Math.round(height * scale);
    t.setTransform(scale, 0, 0, scale, 0, 0);
    refresh();
  }
  function home() {
    mx = hero.cityX;
    my = hero.cityY;
    zoom = Math.max(16, Math.min(42, Math.min(width - 65, height - 12) / 11));
    refresh();
  }
  function expand() {
    let l = hero.cityX,
      r = l,
      u = hero.cityY,
      d = u;
    for (let id in seen) if (seen[id]) {
      let [a, b] = id.split('_').map(Number);
      l = Math.min(l, a);
      r = Math.max(r, a);
      u = Math.min(u, b);
      d = Math.max(d, b);
    }
    zoom = Math.min(42, (width - 74) / (r - l + 2), (height - 16) / (d - u + 2));
    mx = (l + r) / 2 + 22 / zoom;
    my = (u + d) / 2;
    refresh();
  }
  function refresh() {
    if (opened && !frame) frame = requestAnimationFrame(() => {
      frame = 0;
      if (opened) drawPlan();
    });
  }
  const tx = x => width / 2 + (x - mx) * zoom,
    ty = y => height / 2 + (y - my) * zoom;
  function caption(x, y) {
    const id = key(x, y),
      item = streetAt257.get(id),
      door = doors257.find(d => d.x === x && d.y === y);
    if (blocked.has(id)) return ['Игрок', '#ff7586', '×'];
    if (door?.shelterId2344) {
      const site=window.shelterSites237?.find(s=>s.id===door.shelterId2344);
      if(site) {
        const state=g.shelters237?.[site.id];
        return [window.shelterFacades2344.title(site),window.shelterFacades2344.color(state),'⌂'];
      }
    }
    if (door && services234.symbol[door.service]) return [door.title,...services234.symbol[door.service]];
    if (item && streetLive257(g, item)) return [['Такси', 'Событие', 'Банда', 'Встреча', 'Ресурс'][item.k], ['#ffc752', '#89ddff', '#ff5367', '#ff80c8', '#8dfcb1'][item.k], ['Т', '?', '!', '♥', '◆'][item.k]];
    if (door) return [door.title, '#c1aaff', '⌂'];
    return null;
  }
  function drawPlan() {
    const [x, y] = here(),
      radius = Math.min(13, zoom * .44);
    const district = streets.findIndex(d => x >= d.a && x < d.a + 99 && y >= d.b && y < d.b + 65);
    $('where264').textContent = (names[district] || 'Переход') + '  /  ' + coord([x, y]);
    $('info264').textContent = g.turn === slot ? 'Запас шагов · ' + g.moves : 'Ходит ' + labels[g.turn];
    const cols = Math.ceil(width / zoom / 2) + 1,
      rows = Math.ceil(height / zoom / 2) + 1;
    const minX = Math.max(0, Math.floor(mx) - cols),
      maxX = Math.min(W - 1, Math.ceil(mx) + cols),
      minY = Math.max(0, Math.floor(my) - rows),
      maxY = Math.min(H - 1, Math.ceil(my) + rows);
    t.fillStyle = '#0a0b19';
    t.fillRect(0, 0, width, height);
    const grid = zoom * Math.max(1, Math.ceil(18 / zoom));
    t.fillStyle = '#232039';
    for (let i = tx(-.5) % grid; i < width; i += grid) t.fillRect(Math.floor(i), 0, 1, height);
    for (let j = ty(-.5) % grid; j < height; j += grid) t.fillRect(0, Math.floor(j), width, 1);
    let cells = [];
    t.save();
    t.beginPath();
    for (let j = minY; j <= maxY; j++) for (let i = minX; i <= maxX; i++) if (known(i, j)) {
      let a = tx(i - .5),
        b = ty(j - .5);
      t.rect(a, b, zoom + .18, zoom + .18);
      if (cityValid257(i, j)) cells.push([i, j]);
    }
    t.clip();
    t.fillStyle = '#211833';
    t.fillRect(0, 0, width, height);
    if (art.naturalWidth) {
      t.imageSmoothingEnabled = zoom < 12;
      t.globalAlpha = .87;
      t.drawImage(art, tx(-.5), ty(-.5), W * zoom, H * zoom);
      t.globalAlpha = 1;
    }
    for(const site of window.shelterSites237||[]){
      const b=site.facade2344;
      if(!b)continue;
      const sx=tx(b.x/30-.5),sy=ty(b.y/30-.5),sw=b.w/30*zoom,sh=b.h/30*zoom;
      if(sx>=width||sy>=height||sx+sw<=0||sy+sh<=0)continue;
      // Avoid loading undiscovered buildings; canvas remains clipped to known cells.
      let found=false;
      for(let j=Math.max(minY,Math.floor(b.y/30));j<=Math.min(maxY,Math.floor((b.y+b.h)/30))&&!found;j++)
        for(let i=Math.max(minX,Math.floor(b.x/30));i<=Math.min(maxX,Math.floor((b.x+b.w)/30));i++)
          if(known(i,j)){found=true;break;}
      if(found)window.shelterFacades2344.draw(t,site,sx,sy,sw,sh,refresh);
    }
    t.fillStyle = '#100c2435';
    t.fillRect(0, 0, width, height);
    for (let [i, j] of cells) {
      let a = tx(i),
        b = ty(j),
        r = zoom * .44;
      t.fillStyle = '#171c35d8';
      t.fillRect(a - zoom / 2, b - zoom / 2, zoom + .5, zoom + .5);
      if (zoom >= 9) {
        t.strokeStyle = '#8b9cce66';
        t.lineWidth = 1;
        t.strokeRect(a - r, b - r, 2 * r, 2 * r);
        t.fillStyle = '#a3a9be';
        t.fillRect(a - 1, b - 1, 2, 2);
      }
    }
    t.restore();
    if (route.length > 1) {
      t.lineCap = 'round';
      t.lineJoin = 'round';
      t.beginPath();
      route.forEach(([a, b], i) => i ? t.lineTo(tx(a), ty(b)) : t.moveTo(tx(a), ty(b)));
      t.strokeStyle = '#05232d';
      t.lineWidth = 8;
      t.stroke();
      t.strokeStyle = '#54ffec';
      t.lineWidth = 4;
      t.stroke();
    }
    const disc = (a, b, r, color) => {
      t.beginPath();
      t.arc(a, b, r, 0, 7);
      t.fillStyle = color;
      t.fill();
    };
    if (zoom >= 8) for (const [i, j] of cells) {
      if (i === x && j === y) continue;
      const item = caption(i, j);
      if (!item) continue;
      disc(tx(i), ty(j), radius + 1, '#090d20');
      disc(tx(i), ty(j), radius - 1, item[1]);
      t.textAlign = 'center';
      t.textBaseline = 'middle';
      t.font = 'bold ' + Math.max(8, radius * 1.3) + 'px Arial,sans-serif';
      t.fillStyle = '#0d1021';
      t.fillText(item[2], tx(i), ty(j) + .5);
    }
    if(zoom<8)for(const site of window.shelterSites237||[]){
      if(!known(site.x,site.y))continue;
      const a=tx(site.x),b=ty(site.y);
      if(a<0||a>width||b<0||b>height)continue;
      const col=window.shelterFacades2344.color(g.shelters237?.[site.id]);
      disc(a,b,6,'#0d1021');disc(a,b,4.5,col);
      t.fillStyle='#0d1021';t.font='bold 8px system-ui';t.textAlign='center';t.textBaseline='middle';t.fillText('⌂',a,b);
    }
    if (goal) {
      let a = tx(goal[0]),
        b = ty(goal[1]);
      t.strokeStyle = route.length ? '#ffdb75' : '#ff6677';
      t.lineWidth = 3;
      t.beginPath();
      t.arc(a, b, radius + 2, 0, 7);
      t.stroke();
    }
    const a = tx(x),
      b = ty(y);
    disc(a, b, 15, '#38e7ff55');
    disc(a, b, 10, '#eeffff');
    disc(a, b, 7, '#00d5ff');
    disc(a, b, 3, '#10213f');
    let n = route.length - 1,
      budget = g.turn === slot ? g.moves : 0,
      cost=routeCost2335(hero,Math.max(0,n)),cellsBudget=routeCells2335(hero,budget);
    $('dest264').textContent = goal ? (caption(...goal)?.[0] || 'Точка') + '  /  ' + coord(goal) : 'Коснись открытой улицы';
    $('cost264').textContent = notice || (goal ? n < 0 ? 'Нет пути по открытым улицам' : !n ? 'Ты здесь' : (hasImplant2335(hero,'stride')?'Клеток · '+n+' / шагов · '+cost:'Шагов · '+n)+'   /   '+(g.turn!==slot?'Следующий ход':n>cellsBudget?'Не хватает '+(hasImplant2335(hero,'stride')?n-cellsBudget+' клеток':n-budget+' шагов'):'Останется '+(budget-cost)) : 'Голубая точка — ты. Двигай карту пальцем.');
    $('pin264').disabled = n < 1;
    $('clear264').disabled = !goal && !chosen;
  }
  function select(x, y) {
    let a = mx + (x - width / 2) / zoom,
      b = my + (y - height / 2) / zoom;
    if (zoom < 8) {
      mx = a;
      my = b;
      zoom = Math.min(34, Math.max(14, zoom * 4));
      refresh();
      return;
    }
    let u = Math.round(a),
      v = Math.round(b);
    notice = '';
    if (!known(u, v) || !cityValid257(u, v)) {
      notice = known(u, v) ? 'Выбери клетку на дороге' : 'Участок ещё не исследован';
      goal = null;
      route = [];
    } else {
      goal = [u, v];
      route = road(goal);
    }
    refresh();
  }
  function scale(k, px = width / 2, py = height / 2) {
    const z = Math.max(Math.min((width - 60) / W, height / H), Math.min(68, zoom * k));
    mx += (px - width / 2) * (1 / zoom - 1 / z);
    my += (py - height / 2) * (1 / zoom - 1 / z);
    zoom = z;
    refresh();
  }
  let moved = false,
    startX,
    startY;
  function dist() {
    let [a, b] = Array.from(points.values());
    return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]));
  }
  cv.onpointerdown = e => {
    cv.setPointerCapture(e.pointerId);
    points.set(e.pointerId, [e.clientX, e.clientY]);
    moved = points.size > 1;
    startX = e.clientX;
    startY = e.clientY;
  };
  cv.onpointermove = e => {
    let p = points.get(e.pointerId);
    if (!p) return;
    if (points.size === 2) {
      let old = dist();
      points.set(e.pointerId, [e.clientX, e.clientY]);
      scale(dist() / old);
      return;
    }
    if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 6) return;
    moved = true;
    mx = Math.max(0, Math.min(W - 1, mx + (p[0] - e.clientX) / zoom));
    my = Math.max(0, Math.min(H - 1, my + (p[1] - e.clientY) / zoom));
    points.set(e.pointerId, [e.clientX, e.clientY]);
    refresh();
  };
  cv.onpointerup = e => {
    if (!points.delete(e.pointerId) || moved) return;
    const r = cv.getBoundingClientRect();
    select((e.clientX - r.left) * width / r.width, (e.clientY - r.top) * height / r.height);
  };
  cv.onpointercancel = cv.onlostpointercapture = e => points.delete(e.pointerId);
  cv.onwheel = e => {
    e.preventDefault();
    scale(e.deltaY < 0 ? 1.3 : 1 / 1.3, e.offsetX, e.offsetY);
  };
  $('plus264').onclick = () => scale(1.5);
  $('minus264').onclick = () => scale(1 / 1.5);
  $('center264').onclick = home;
  $('all264').onclick = expand;
  $('pin264').onclick = () => {
    if (route.length > 1) {
      chosen = goal;
      close();
    }
  };
  $('clear264').onclick = () => {
    goal = chosen = null;
    route = [];
    notice = '';
    guide();
    refresh();
  };
  $('close264').onclick = close;
  art.onload = refresh;
  button.onclick = () => {
    if (!mySlot || g?.cityMap257 !== 'city56' || !g.started || g.battle || g.resultG) return;
    sync();
    if (!hero) return;
    if (!art.getAttribute('src')) source265(art, 'city266/phone.webp');
    goal = chosen;
    route = road(goal);
    notice = '';
    opened = true;
    panel.hidden = false;
    resize();
    home();
  };
  document.addEventListener('keydown', e => {
    if (!window.chat2328?.isOpen() && opened && e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  });
  new ResizeObserver(() => {
    if (opened && (width !== cv.clientWidth || height !== cv.clientHeight)) resize();
  }).observe(cv);
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);
  new MutationObserver(sync).observe($('stats'), {
    childList: true,
    subtree: true,
    characterData: true
  });
  const full = document.createElement('button');
  full.textContent = 'На весь экран';
  if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
    $('citySettings200').prepend(full);
    $('citySettings200').querySelector('summary').after(full);
    full.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();else await document.documentElement.requestFullscreen();
        $('citySettings200').open = false;
      } catch {
        full.textContent = 'Недоступно в браузере';
      }
    };
    document.addEventListener('fullscreenchange', () => full.textContent = document.fullscreenElement ? 'Выйти из полного экрана' : 'На весь экран');
  }
}
;
window.modules230.add("navigation");
