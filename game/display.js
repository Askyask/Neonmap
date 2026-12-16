(() => {
  const b = document.createElement('button');
  b.id = 'exit232';
  b.type = 'button';
  b.textContent = '×';
  b.title = 'В диагностику (Esc)';
  b.setAttribute('aria-label', b.title);
  b.onclick = exitCitySandbox;
  document.body.append(b);
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && localCitySandbox && !g?.battle && !$('modal').open) {
      e.preventDefault();
      e.stopImmediatePropagation();
      exitCitySandbox();
    }
  }, true);
  const ro = new ResizeObserver(() => {
    if (localCitySandbox && !g?.battle && $('map').clientWidth) draw();
  });
  ro.observe($('screen'));
})();
;
(() => {
  const pad = $('pad'),
    body = document.body;
  const joy = pad.querySelector('.joy');
  function sizeJoy() {
    if (!body.classList.contains('mobile264')) return;
    const cs = getComputedStyle(pad),
      row = cs.gridTemplateRows.split(' '),
      portrait = matchMedia('(orientation:portrait)').matches;
    let side = Math.min(parseFloat(cs.gridTemplateColumns), parseFloat(row[portrait ? 2 : 1]), portrait ? innerWidth * .74 : innerWidth * .29);
    if (Number.isFinite(side) && side > 0) {
      let v = Math.floor(side) + 'px';
      if (joy.style.width !== v) {
        joy.style.setProperty('width', v, 'important');
        joy.style.setProperty('height', v, 'important');
      }
    }
  }
  new ResizeObserver(sizeJoy).observe(pad);
  function fit() {
    const active = !!mySlot && g?.started && !g.battle && !pad.hidden && !pad.classList.contains('fighting') && !body.matches('.tv-display,.pc-direct,.city-sandbox,.battle-sandbox') && pad.style.display !== 'none';
    for (const e of [document.documentElement, body]) if (e.classList.contains('mobile264') !== !!active) e.classList.toggle('mobile264', !!active);
    if (active) sizeJoy();else if (joy.style.width) {
      joy.style.removeProperty('width');
      joy.style.removeProperty('height');
    }
    const h = Math.round(window.visualViewport?.height || innerHeight) + 'px';
    if (active && pad.style.getPropertyValue('--view264') !== h) pad.style.setProperty('--view264', h);
  }
  const m = new MutationObserver(fit);
  m.observe(pad, {
    attributes: true,
    attributeFilter: ['class', 'style', 'hidden']
  });
  m.observe(body, {
    attributes: true,
    attributeFilter: ['class']
  });
  m.observe($('stats'), {
    childList: true
  });
  addEventListener('resize', fit);
  window.visualViewport?.addEventListener('resize', fit);
  fit();
})();
;
window.modules230.add("display");
