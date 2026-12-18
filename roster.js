const inventoryBase171 = inventory;
inventory = function () {
  if (!g || !mySlot || !g.started) return;
  panel = 'inventory';
  const p = g[mySlot],
    root = openPanel('ИНВЕНТАРЬ');
  root.classList.add('concept-inventory171');
  const summary = document.createElement('div');
  summary.className = 'inventory-summary171';
  summary.innerHTML = '<span>ДЕНЬ ' + (g.day || 1) + '</span><span>⚡ ' + (g.moves ?? 0) + ' ШАГОВ</span><span>♥ ' + (p.lives ?? 10) + ' ЖИЗНЕЙ</span><span>¢ ' + (p.cash ?? 0) + '</span>';
  root.append(summary);
  const groups = {
    all: ['med', 'drink', 'scrap', 'chip', 'rare'],
    gear: [],
    consumables: ['med', 'drink'],
    loot: ['scrap', 'chip', 'rare']
  };
  const names = {
    all: 'ВСЁ',
    gear: 'СНАРЯЖЕНИЕ',
    consumables: 'РАСХОДНИКИ',
    loot: 'ЛУТ'
  };
  const icon = {
    med: '✚',
    drink: 'ϟ',
    scrap: '▦',
    chip: '▧',
    rare: '◆'
  };
  const description = {
    med: 'Восстанавливает до 5 HP в бою или в палате больницы.',
    drink: 'Добавляет 5 шагов до конца дня.',
    scrap: 'Обычный городской хлам. Можно продать.',
    chip: 'Старый электронный модуль. Можно продать.',
    rare: 'Редкий технический модуль. Можно продать.'
  };
  let category = 'all',
    selected = Object.keys(goods).find(k => (p.bag || {})[k] > 0) || 'med';
  const tabs = document.createElement('div');
  tabs.className = 'inventory-tabs171';
  root.append(tabs);
  const grid = document.createElement('div');
  grid.className = 'inventory-grid171';
  root.append(grid);
  const detail = document.createElement('div');
  detail.className = 'inventory-detail171';
  root.append(detail);
  function render() {
    tabs.replaceChildren();
    Object.entries(names).forEach(([key, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.classList.toggle('active', category === key);
      b.onclick = () => {
        category = key;
        render();
      };
      tabs.append(b);
    });
    grid.replaceChildren();
    const keys = groups[category];
    if (category === 'gear') {
      const empty = document.createElement('p');
      empty.className = 'inventory-empty171';
      empty.textContent = 'Снаряжение пока не найдено';
      grid.append(empty);
    } else {
      keys.forEach(k => {
        const count = (p.bag || {})[k] || 0,
          b = document.createElement('button');
        b.type = 'button';
        b.className = 'inventory-slot171' + (count ? ' owned' : ' empty') + (selected === k ? ' selected' : '');
        b.disabled = !count;
        b.setAttribute('aria-label', goods[k].name + ' ×' + count);
        const glyph = document.createElement('span');
        glyph.className = 'inventory-glyph171';
        glyph.textContent = icon[k];
        b.append(glyph);
        if (count) {
          const n = document.createElement('small');
          n.textContent = '×' + count;
          b.append(n);
          b.onclick = () => {
            selected = k;
            render();
          };
        }
        grid.append(b);
      });
      if (category === 'all') for (let i = 0; i < Math.max(0, 16 - keys.length); i++) {
        const slot = document.createElement('span');
        slot.className = 'inventory-slot171 empty';
        slot.setAttribute('aria-hidden', 'true');
        grid.append(slot);
      }
    }
    detail.replaceChildren();
    if (category === 'gear') return;
    const count = (p.bag || {})[selected] || 0,
      info = document.createElement('div');
    info.className = 'inventory-item-info171';
    const glyph = document.createElement('span');
    glyph.className = 'inventory-detail-glyph171';
    glyph.textContent = icon[selected] || '▣';
    const copy = document.createElement('div'),
      title = document.createElement('strong'),
      tag = document.createElement('small'),
      desc = document.createElement('p');
    title.textContent = (goods[selected]?.name || 'Предмет').toUpperCase() + '  ×' + count;
    tag.textContent = ['med', 'drink'].includes(selected) ? 'РАСХОДНИК' : 'ГОРОДСКОЙ ЛУТ';
    desc.textContent = description[selected] || '';
    copy.append(title, tag, desc);
    info.append(glyph, copy);
    detail.append(info);
    if (selected === 'drink' && count) {
      const use = document.createElement('button');
      use.type = 'button';
      use.className = 'inventory-use171';
      use.textContent = 'ИСПОЛЬЗОВАТЬ';
      use.onclick = () => useDrink();
      detail.append(use);
    } else {
      const value = document.createElement('span');
      value.className = 'inventory-value171';
      value.textContent = 'СТОИМОСТЬ · ' + (goods[selected]?.sell || 0) + ' ¢';
      detail.append(value);
    }
  }
  render();
};
const mercsBase171 = mercs;
mercs = function () {
  if (!g || !mySlot || !g.started) return;
  panel = 'mercs';
  const p = g[mySlot],
    records = healthRecords(p),
    roster = getRoster(p),
    root = openPanel('НАЁМНИКИ  (' + roster.length + '/' + cap60(p) + ')');
  root.classList.add('concept-mercs171');
  const summary = document.createElement('div');
  summary.className = 'mercs-summary171';
  summary.innerHTML = '<span>ОТРЯД ' + roster.length + ' / ' + cap60(p) + '</span><span>♥ ЖИЗНИ ГЕРОЯ ' + (p.lives ?? 10) + '</span>';
  root.append(summary);
  const layout = document.createElement('div');
  layout.className = 'mercs-layout171';
  const list = document.createElement('div');
  list.className = 'mercs-list171';
  const feature = document.createElement('article');
  feature.className = 'merc-feature171';
  layout.append(list, feature);
  root.append(layout);
  let chosen = -1;
  function showUnit(k, i, rec) {
    chosen = i;
    list.querySelectorAll('.recruit-card').forEach((b, n) => b.classList.toggle('selected', n === i));
    feature.replaceChildren();
    const src = figure96 && figure96[k] || art96 && art96[k];
    if (src) {
      const img = document.createElement('img');
      img.className = 'merc-feature-image171';
      img.src = src;
      img.alt = types[k][0];
      feature.append(img);
    }
    const title = document.createElement('h3');
    title.textContent = types[k][0].toUpperCase();
    feature.append(title);
    const role = document.createElement('p');
    role.className = 'merc-role171';
    role.textContent = humanNotes[k] || unitPassive(k);
    feature.append(role);
    const stats = [['ЗДОРОВЬЕ', rec.hp, types[k][2]], ['УРОН', types[k][1], 10], ['ЗАЩИТА', k === 'brute' ? 2 : 1, 5], ['МОБИЛЬНОСТЬ', types[k][5], 10]];
    stats.forEach(([label, value, max]) => {
      const row = document.createElement('div');
      row.className = 'merc-stat171';
      const name = document.createElement('span');
      name.textContent = label;
      const bar = document.createElement('i'),
        fill = document.createElement('b');
      fill.style.width = Math.max(8, Math.min(100, Number(value) / Math.max(1, Number(max)) * 100)) + '%';
      bar.append(fill);
      row.append(name, bar);
      feature.append(row);
    });
    const state = document.createElement('small');
    state.className = 'merc-state171';
    state.textContent = '⚡ ' + types[k][3] + ' ЭНЕРГИЯ · ГИБЕЛЕЙ ' + (rec.deaths || 0) + (rec.until ? ' · ГОСПИТАЛЬ ДО ДНЯ ' + rec.until : '');
    feature.append(state);
  }
  roster.forEach((k, i) => {
    const rec = records[i] || {
      hp: types[k][2],
      deaths: 0
    };
    unitButton(list, k, '♥ ' + Math.round(rec.hp / types[k][2] * 100) + '% · АТК ' + types[k][1], () => showUnit(k, i, rec));
    if (i === 0) showUnit(k, i, rec);
  });
  if (!roster.length) {
    const empty = document.createElement('p');
    empty.className = 'inventory-empty171';
    empty.textContent = 'Отряд пока пуст.';
    list.append(empty);
    feature.textContent = 'Найми бойцов в баре или в своём убежище.';
  }
  const footer = document.createElement('div');
  footer.className = 'mercs-footer171';
  const composition = document.createElement('span');
  composition.textContent = '👥 СОСТАВ ОТРЯДА · ' + roster.length + '/' + cap60(p);
  const hire = document.createElement('button');
  hire.type = 'button';
  hire.textContent = '＋ НАНЯТЬ';
  hire.onclick = () => {
    if (home60(g, p)) baseMenu60();else if (nearBar(p)) bar();else gameToast('Найм доступен в баре или своём убежище');
  };
  footer.append(composition, hire);
  root.append(footer);
};
const previewDiagBase171 = runControllerPreviewDiagnostics104;
runControllerPreviewDiagnostics104 = function () {
  const r = previewDiagBase171();
  const assetCount = Object.values(art96 || {}).filter(v => typeof v === 'string' && (v.startsWith('data:image/') || v.startsWith('assets/'))).length;
  r.push({
    group: 'Интерфейс концепта',
    name: 'Инвентарь: каталог и 4 фильтра',
    expected: true,
    actual: Object.keys(goods).length === 5,
    ok: Object.keys(goods).length === 5
  });
  r.push({
    group: 'Интерфейс концепта',
    name: 'Наёмники: портреты для списка бойцов',
    expected: 'не менее 40',
    actual: assetCount,
    ok: assetCount >= 40
  });
  return r;
};
// Portrait thumbnails in the live battle reserve rail.
const battleRenderConcept171 = battleRender;
battleRender = function () {
  battleRenderConcept171();
  if (!$('pad').classList.contains('fighting')) return;
  $('reserves').querySelectorAll('button').forEach(button => {
    if (button.dataset.portrait171) return;
    const k = Object.keys(types).find(key => button.textContent.startsWith(types[key][0]));
    if (!k) return;
    const label = button.textContent;
    button.replaceChildren();
    const image = document.createElement('img');
    image.src = art96[k] || '';
    image.alt = '';
    const text = document.createElement('span');
    text.textContent = label;
    button.append(image, text);
    button.dataset.portrait171 = '1';
    button.setAttribute('aria-label', label);
  });
};
;
window.modules230.add("roster");
