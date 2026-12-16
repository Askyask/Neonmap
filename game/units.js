const types = {
  bandit: ['Бандит', 2, 2, 1, 3, 5, 1],
  tank: ['Малыш', 1, 5, 2, 2, 3, 1],
  sniper: ['Снайпер', 5, 1, 3, 2, 4, 10],
  drone: ['Дрон', 2, 1, 1, 5, 7, 6],
  rat: ['Крыса', 1, 1, 1, 5, 8, 1],
  boss: ['Босс', 4, 5, 4, 3, 5, 2],
  clown: ['Маньяк', 8, 10, 5, 3, 6, 1],
  scientist: ['Учёный', 3, 5, 6, 3, 4, 1],
  brute: ['Громила', 5, 10, 8, 3, 4, 3],
  avenger: ['Мститель', 5, 5, 10, 5, 8, 1]
};
const prices = {
  bandit: 150,
  tank: 250,
  sniper: 550,
  boss: 900,
  clown: 1300,
  scientist: 1800
};
const humanNotes = {
  bandit: 'Призыв второго бандита',
  tank: 'Провокация',
  sniper: 'Дальность 10',
  boss: 'Усиление и призыв бандитов',
  clown: 'Рост атаки при получении урона; массовая атака',
  scientist: 'Лечение союзников',
  brute: 'Провокация и усиление людей',
  avenger: 'Скрытность и эффекты смерти'
};
function getRoster(p) {
  return typeof p.roster === 'string' ? p.roster.split(',').filter(k => types[k]) : Array.isArray(p.roster) ? p.roster : ['bandit', 'tank', 'sniper', 'drone', 'rat'];
}
function nearBar(p) {
  return Object.keys(places).some(k => {
    let [x, y] = k.split(',').map(Number);
    return places[k] === 'bar' && Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 2;
  });
}
function unitPassive(k) {
  return Object.assign({}, humanNotes, mutantNotes, robotNotes, cyberNotes, beastNotes)[k] || 'Особая пассивная способность не указана.';
}
function unitButton(parent, k, caption, onClick) {
  let t = types[k];
  if (!t) return;
  let b = document.createElement('button');
  b.type = 'button';
  b.className = 'recruit-card';
  let src = art96 && art96[k];
  if (src) {
    let img = document.createElement('img');
    img.src = src;
    img.alt = '';
    b.append(img);
  }
  let copy = document.createElement('span');
  let name = document.createElement('strong');
  name.textContent = t[0];
  let meta = document.createElement('small');
  meta.textContent = caption || 'АТК ' + t[1] + ' · HP ' + t[2] + ' · ⚡' + t[3];
  copy.append(name, meta);
  b.append(copy);
  b.onclick = onClick;
  parent.append(b);
}
function unitDetails(k, record, cost) {
  let t = types[k];
  if (!t) return;
  let root = openPanel(t[0]);
  root.classList.add('unit-detail-panel');
  let src = figure96 && figure96[k] || art96 && art96[k];
  if (src) {
    let img = document.createElement('img');
    img.className = 'unit-detail-image';
    img.src = src;
    img.alt = t[0];
    root.append(img);
  }
  let stats = document.createElement('div');
  stats.className = 'unit-detail-stats';
  stats.textContent = 'АТАКА ' + t[1] + '   ·   ЗДОРОВЬЕ ' + t[2] + '   ·   ЭНЕРГИЯ ' + t[3];
  root.append(stats);
  let ability = document.createElement('p');
  ability.className = 'unit-detail-ability';
  ability.innerHTML = '<strong>СПОСОБНОСТЬ</strong><br>' + unitPassive(k);
  root.append(ability);
  if (record) {
    let status = document.createElement('p');
    status.className = 'unit-detail-status';
    status.textContent = 'Состояние: ' + record.hp + '/' + t[2] + ' HP · гибелей ' + record.deaths + (record.until ? ' · госпиталь до дня ' + record.until : '');
    root.append(status);
  }
  if (Number.isFinite(cost)) {
    let hire = document.createElement('button');
    hire.type = 'button';
    hire.className = 'unit-hire-button';
    hire.textContent = 'НАНЯТЬ · ' + cost + ' ¢';
    hire.onclick = () => {
      $('modal').close();
      hireUnit(k);
    };
    root.append(hire);
  }
}
;
window.modules230.add("units");
