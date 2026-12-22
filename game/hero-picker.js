const heroConceptArt174 = {
  industrial: 'game/media/industrial/portrait.webp',
  gennady: 'game/media/gennady/portrait.webp',
  veteran: 'game/media/veteran/portrait.webp',
  octopus: 'game/media/octopus/portrait.webp',
  mutant: 'assets/8f2b01e438ee5e6b017b9143.webp',
  corp: 'assets/b6b5b40e01587ffee022342a.webp',
  merc: 'assets/30d0367c6b56feef5a4b701a.webp',
  robot: 'assets/c109657363fa55d07bc44fb0.webp'
};
function lobbyHeroCards(parent, slot) {
  const grid = document.createElement('div');
  grid.className = 'hero-picker-grid';
  Object.keys(heroes).forEach(key => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'hero-pick-card' + (g[slot]?.hero === key ? ' selected' : '');
    card.setAttribute('aria-pressed', String(g[slot]?.hero === key));
    const window = document.createElement('span');
    window.className = 'hero-pick-art174';
    window.setAttribute('aria-hidden', 'true');
    const img = document.createElement('img');
    img.src = heroConceptArt174[key] || '';
    img.alt = '';
    window.append(img);
    card.append(window);
    const copy = document.createElement('span');
    copy.className = 'hero-pick-copy';
    const name = document.createElement('strong');
    name.textContent = heroes[key];
    const passive = document.createElement('small');
    passive.textContent = heroPassivesLobby[key];
    copy.append(name, passive);
    const marker = document.createElement('i');
    marker.textContent = g[slot]?.hero === key ? 'ВЫБРАН' : 'ВЫБРАТЬ';
    card.append(copy, marker);
    if(globalThis.bots2338?.heroTaken(g,slot,key)){card.disabled=true;marker.textContent='ЗАНЯТ';}
    card.onclick = () => lobbyChange(v => {
      if(globalThis.bots2338?.heroTaken(v,slot,key))return;
      v[slot].hero = key;
      return v;
    });
    grid.append(card);
  });
  parent.append(grid);
}
let arenaLoaderRaf174 = 0,
  arenaLoaderCanvas174 = null;
function makeArenaLoader174() {
  const inner = document.querySelector('#battle-loader .battle-load-inner');
  if (!inner) return null;
  inner.querySelector('svg')?.remove();
  inner.querySelector('.aura-robot-stage173')?.remove();
  let stage = inner.querySelector('.arena-loader174');
  if (!stage) {
    stage = document.createElement('div');
    stage.className = 'arena-loader174';
    const canvas = document.createElement('canvas');
    canvas.width = 430;
    canvas.height = 230;
    canvas.setAttribute('aria-hidden', 'true');
    stage.append(canvas);
    inner.prepend(stage);
  }
  arenaLoaderCanvas174 = stage.querySelector('canvas');
  return arenaLoaderCanvas174;
}
function drawArenaLoader174(now) {
  const cv = arenaLoaderCanvas174;
  if (!cv || $('battle-loader').hidden) return;
  const x = cv.getContext('2d');
  if (!x) return;
  const w = cv.width,
    h = cv.height,
    t = now % 2600 / 2600;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.imageSmoothingEnabled = false;
  x.clearRect(0, 0, w, h);
  const sky = x.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#090714');
  sky.addColorStop(.66, '#17102b');
  sky.addColorStop(1, '#090a15');
  x.fillStyle = sky;
  x.fillRect(0, 0, w, h);
  const sun = x.createRadialGradient(218, 91, 4, 218, 91, 80);
  sun.addColorStop(0, '#f140b655');
  sun.addColorStop(1, '#e73bad00');
  x.fillStyle = sun;
  x.fillRect(120, 0, 200, 180);
  x.fillStyle = '#151124';
  for (let i = 0; i < 17; i++) {
    let bw = 14 + i * 17 % 19,
      bh = 22 + i * 29 % 55,
      bx = i * 27 - 5;
    x.fillRect(bx, 140 - bh, bw, bh);
    x.fillStyle = i % 3 ? '#3e1b46' : '#11414f';
    for (let yy = 148 - bh; yy < 136; yy += 12) x.fillRect(bx + 4, yy, 3, 4);
    x.fillStyle = '#151124';
  }
  // Perspective boxing ring: floor, corner posts, ropes and neon trim.
  x.fillStyle = '#21162d';
  x.beginPath();
  x.moveTo(56, 133);
  x.lineTo(374, 133);
  x.lineTo(416, 212);
  x.lineTo(15, 212);
  x.closePath();
  x.fill();
  x.strokeStyle = '#46ddf1';
  x.lineWidth = 2;
  x.stroke();
  x.strokeStyle = '#f04db8';
  x.beginPath();
  x.moveTo(38, 195);
  x.lineTo(393, 195);
  x.moveTo(47, 179);
  x.lineTo(383, 179);
  x.moveTo(53, 162);
  x.lineTo(376, 162);
  x.stroke();
  for (const bx of [42, 388]) {
    x.fillStyle = '#ffe16b';
    x.fillRect(bx - 3, 117, 7, 84);
    x.fillStyle = '#13101e';
    x.fillRect(bx - 1, 123, 3, 72);
  }
  x.fillStyle = '#050610';
  x.beginPath();
  x.ellipse(147, 187, 49, 12, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.ellipse(286, 187, 49, 12, 0, 0, Math.PI * 2);
  x.fill();
  const lp = t > .23 && t < .43 ? Math.sin((t - .23) / .20 * Math.PI) : 0,
    rp = t > .70 && t < .90 ? Math.sin((t - .70) / .20 * Math.PI) : 0;
  const lhit = t > .43 && t < .51 ? Math.sin((t - .43) / .08 * Math.PI) : 0,
    rhit = t > .90 || t < .02 ? Math.max(0, Math.sin((t > .90 ? (t - .90) / .12 : t / .12) * Math.PI)) : 0;
  function fighter(k, label, baseX, dir, punch, hit, color, phase) {
    let bob = Math.sin(now / 160 + phase) * 2,
      advance = punch * 22,
      shake = hit * Math.sin(now / 15) * 4,
      px = baseX + dir * advance + shake,
      py = 173 + bob + hit * 2;
    x.save();
    x.globalAlpha = .25;
    x.fillStyle = color;
    x.beginPath();
    x.ellipse(px, 190, 28, 6, 0, 0, Math.PI * 2);
    x.fill();
    x.restore();
    const old = c;
    try {
      x.save();
      x.translate(px, py);
      x.rotate(dir * punch * .11 - dir * hit * .08);
      c = x;
      pixelB(k, 0, -19, 82, dir < 0);
      x.restore();
    } finally {
      c = old;
    }
    // In-game pixel sprite arms get a short glove extension on punch frames.
    if (punch > .28) {
      let fx = px + dir * (22 + punch * 25),
        fy = 143 - punch * 4;
      x.fillStyle = '#111222';
      x.fillRect(fx - dir * 4, fy - 3, dir * 15, 7);
      x.fillStyle = color;
      x.fillRect(dir > 0 ? fx : fx - 11, fy - 7, 11, 13);
      x.fillStyle = '#eaffff';
      x.fillRect(dir > 0 ? fx + 7 : fx - 10, fy - 4, 3, 4);
    }
    x.fillStyle = '#090710';
    x.fillRect(px - 35, 206, 70, 13);
    x.strokeStyle = color;
    x.strokeRect(px - 35.5, 205.5, 71, 14);
    x.fillStyle = '#fff1fd';
    x.font = 'bold 8px monospace';
    x.textAlign = 'center';
    x.fillText(label, px, 215);
  }
  fighter('hero_robot', 'РОБОТ', 145, 1, lp, rhit, '#4deaff', 0);
  fighter('warcyber', 'БОЕВОЙ КИБОРГ', 285, -1, rp, lhit, '#ff55b9', 1.1);
  const hit = lp && t > .36 || rp && t > .83;
  if (hit) {
    let cx = 215,
      cy = 138;
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = '#fff0a0';
    x.shadowColor = '#ffdb53';
    x.shadowBlur = 14;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(cx - 12, cy);
    x.lineTo(cx - 3, cy - 9);
    x.lineTo(cx + 1, cy - 2);
    x.lineTo(cx + 11, cy - 12);
    x.stroke();
    x.fillStyle = '#fff5b1';
    x.fillRect(cx - 2, cy - 2, 5, 5);
    x.restore();
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden) arenaLoaderRaf174 = requestAnimationFrame(drawArenaLoader174);
}
const showBattleLoaderBase174 = showBattleLoaderOriginal173 || showBattleLoader;
showBattleLoader = function (label) {
  showBattleLoaderBase174(label);
  makeArenaLoader174();
  if (arenaLoaderRaf174) cancelAnimationFrame(arenaLoaderRaf174);
  arenaLoaderRaf174 = requestAnimationFrame(drawArenaLoader174);
};
const hideBattleLoaderBase174 = hideBattleLoader;
hideBattleLoader = function () {
  if (arenaLoaderRaf174) cancelAnimationFrame(arenaLoaderRaf174);
  arenaLoaderRaf174 = 0;
  hideBattleLoaderBase174();
};
;
window.modules230.add("hero-picker");
