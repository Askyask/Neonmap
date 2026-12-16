function battleRender() {
  let b = g && (g.turn === mySlot || g.battle?.pvp === mySlot) && g.battle;
  let el = $('battlepad');
  if ($('pad').style.display !== 'flex') return;
  el.style.display = b ? 'block' : 'none';
  $('pad').style.display = b ? 'flex' : 'flex';
  $('pad').classList.toggle('fighting', !!b);
  if (!b) {
    selectedReserve = -1;
    closeWolf210();
    return;
  }
  if ($('modal').open && panel !== 'itemsH') $('modal').close();
  let u = b.units[b.active],
    defender = b.pvp === mySlot,
    energy = defender ? b.enemyEnergy : b.energy;
  let babyPanel = $('baby-choice');
  if (b.babyPendingId) {
    let baby = b.units[b.babyPendingId];
    babyPanel.hidden = false;
    babyPanel211(document, alive(b).filter(z => z.id !== b.babyPendingId).map(z => ({
      k: z.k,
      hp: z.hp,
      ally: z.side === baby.side,
      action: () => battleAction('babyBanish', 0, 0, z.id)
    })));
  } else {
    babyPanel.hidden = true;
    babyPanel.replaceChildren();
  }
  $('battleinfo').textContent = (b.pvp ? u.side === (defender ? 'e' : 'a') ? 'ВАШ ХОД | ' : 'ХОД СОПЕРНИКА | ' : '') + 'Раунд ' + b.round + ' | Энергия ' + energy + ' | Ход: ' + types[u.k][0] + ' ' + u.hp + ' HP | Атака ' + atk(u) + ' | Дальность ' + types[u.k][6] + ' | Броня ' + (u.k === 'brute' ? 1 : 0) + ' | ' + (humanNotes[u.k] || '');
  battleHud210(document, u, b.round, energy, !b.pvp || u.side === (defender ? 'e' : 'a'));
  $('battlejournal').textContent = (b.events || []).slice(-8).join(' • ');
  let reserve = defender ? b.enemyReserve : b.reserve;
  let r = reserve ? reserve.split(',') : [];
  let root = $('reserves');
  root.replaceChildren();
  r.forEach((k, i) => {
    let btn = document.createElement('button');
    btn.textContent = types[k][0] + ' ⚡' + types[k][3];
    btn.disabled = !!b.babyPendingId || energy < types[k][3] || !!b.pvp && u.side !== (defender ? 'e' : 'a');
    btn.onclick = () => {
      selectedReserve = i;
      battleRender();
    };
    if (i === selectedReserve) btn.style.borderColor = 'yellow';
    root.append(btn);
  });
  let svg = $('hexphone');
  svg.innerHTML = '';
  for (let y = 0; y < 11; y++) for (let x = 0; x < 15; x++) {
    let a = 20 + x * 30 + y % 2 * 15,
      cy = 18 + y * 26;
    let z = atCell(b, x, y);
    let color = selectedReserve >= 0 ? canDeploy217(b, defender ? 'e' : 'a', x, y, selectedReserve) ? '#287c50' : cellColor(b, u, x, y, z, false) === '#555' ? '#555' : z ? cellColor(b, u, x, y, z, false) : '#231b35' : cellColor(b, u, x, y, z, false);
    let node = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    node.innerHTML = `<polygon points="${a},${cy - 17} ${a + 15},${cy - 8} ${a + 15},${cy + 8} ${a},${cy + 17} ${a - 15},${cy + 8} ${a - 15},${cy - 8}" fill="${color}" stroke="${z && z.id === b.active ? '#ffe34d' : guardCell(b, x, y) ? '#ffdb48' : '#80557c'}"/>${z ? phoneUnit96(z, a, cy, b, defender) : ''}`;
    node.onclick = () => {
      if (b.babyPendingId) return;
      if (b.pvp && u.side !== (defender ? 'e' : 'a')) return;
      let i = selectedReserve;
      if (i >= 0 && !canDeploy217(b, defender ? 'e' : 'a', x, y, i)) return;
      selectedReserve = -1;
      if (i >= 0 && ['wolf', 'wolfguard'].includes(r[i])) {
        wolfChoice210(x, y, i);
        return;
      }
      battleAction(i >= 0 ? 'deploy' : 'cell', x, y, i, null);
    };
    svg.append(node);
  }
}
;
window.modules230.add("controller");
