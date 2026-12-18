const scientistEnterVisual195 = enter;
enter = function (b, u) {
  scientistEnterVisual195(b, u);
  if (u?.k === 'scientist' && u.hp > 0) {
    u.visualSupportAt = Date.now();
  }
};
const scientistAdvanceVisual195 = advance;
advance = function (v) {
  const before = v?.battle?.round;
  scientistAdvanceVisual195(v);
  const b = v?.battle;
  if (b && b.round !== before && b.round % 2 === 0) alive(b).filter(u => u.k === 'scientist' && u.hp > 0).forEach(u => u.visualSupportAt = Date.now());
};
const hdBFrameVisual195 = hdBFrame;
hdBFrame = function (u, now, move) {
  if (u?.k === 'scientist' && u.hp > 0 && u.visualSupportAt && Date.now() - u.visualSupportAt < 1050) {
    const a = hdBAnim.scientist,
      i = Math.min(a.attack.length - 1, Math.floor((Date.now() - u.visualSupportAt) / 220)),
      n = a.attack[i];
    if (!hdBFrames[n]) {
      const im = new Image();
      hdBFrames[n] = im;
      im.src = hdBExtra[n];
    }
    const im = hdBFrames[n];
    if (im.complete && im.naturalWidth) return im;
  }
  return hdBFrameVisual195(u, now, move);
};
let characterShowcaseRAF195 = 0,
  characterShowcaseActive195 = false;
function characterShowcaseMenu195() {
  hd97Load();
  hdBPreload();
  const root = openPanel('Проверка персонажей');
  characterShowcaseActive195 = true;
  const intro = document.createElement('p');
  intro.textContent = 'Анимированные бойцы: ожидание, ходьба, атака / способность, получение урона и гибель. Просмотр изолирован от текущей партии.';
  root.append(intro);
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:10px;max-height:62vh;overflow:auto;padding:3px';
  root.append(grid);
  const roster = [['bandit', 'Бандит', 'Призыв ещё одного Бандита при появлении.'], ['sniper', 'Снайпер', 'Дальний выстрел с большой дистанции.'], ['boss', 'Босс', 'Призывает 3 Бандитов и усиливает их атаку.'], ['tank', 'Малыш', 'Провокатор; может убрать выбранного бойца из текущего боя.'], ['clown', 'Маньяк', 'Бьёт по области до 4 клеток; союзникам наносит половину урона. При получении урона получает +1 к атаке.'], ['scientist', 'Учёный', 'Не атакует. Лечит при выходе на поле и раз в 2 раунда; при гибели лечит союзников и призывает помощника 1/1.'], ['brute', 'Громила', 'Провокация. При выходе усиливает отмеченных людей; при гибели даёт людям +2 к атаке и +2 HP.'], ['avenger', 'Мститель', 'Скрыт до первого хода и при выходе наносит случайному врагу 3 урона; за убийство получает +1 к атаке, при гибели добивает случайного врага.'], ['glutton', 'Обжора', 'При появлении призывает 2 Рвоты. При гибели другого бойца создаёт ещё одну; его гибель усиливает союзную Рвоту.'], ['vomit', 'Рвота', 'Маленький слизистый боец 2/1. Не создаёт новых Рвот при гибели; получает усиление при гибели Обжоры.'], ['mother', 'Мама', 'При появлении призывает 3 Детёнышей. При гибели усиливает союзных Детёнышей.'], ['child', 'Детёныш', 'Крошечный боец 1/1; при гибели Мамы получает +3/+3.'], ['helper', 'Помощник', 'Слабый медробот 1/1. Призывается Учёным при его гибели.'], ['mutant', 'Мутант', 'При гибели создаёт двух самостоятельных Половинок 1/1.'], ['halfA', 'Половинка — альфа', 'Самостоятельный боец 1/1. Ходит, атакует и погибает отдельно; появляется при гибели Мутанта.'], ['halfB', 'Половинка — бета', 'Вторая отдельная форма бойца 1/1. Ходит, атакует и погибает отдельно; появляется при гибели Мутанта.'], ['butcher', 'Мясник', 'Тяжёлый мутант с тесаком; прикрывает зону вокруг себя.'], ['slime', 'Слизняк', 'Оставляет кислоту: после попадания цель получает дополнительный урон 2 раунда.'], ['surgeon', 'Хирург', 'Лечение союзников и кровотечение.'], ['doublehead', 'Двуглавый', 'Две цели без контратаки.'], ['lizard', 'Ящер', 'Массовый урон и кровотечение.'], ['drone', 'Дрон', 'Урон 2 при гибели.'], ['laser', 'Лазерная установка', 'Неподвижная дальняя установка.'], ['wolfguard', 'Робоволк — страж', 'Провокация и кровотечение.'], ['wolf', 'Робоволк — стая', 'Призывает второго малого волка.'], ['wolfcopy', 'Робоволк — второй малый', 'Самостоятельный боец 3/3.'], ['mechanic', 'Механик', 'Броня роботов +3, ремонт при гибели.'], ['wheel', 'Боевое колесо', 'Урон при проезде.'], ['hacker', 'Дрон-взломщик', 'При гибели призывает двух обычных дронов.'], ['heavytank', 'Танк', 'Занимает две клетки; при гибели создаёт двух мини-танков.'], ['minitank', 'Мини-танк', 'Самостоятельный боец 2/1, занимает одну клетку.'], ['scrapper', 'Мусорщик', 'Создаёт мини-роботов и дронов без взрыва.'], ['robotdog', 'Мини-робот', 'Самостоятельный боец 1/2.'], ['scrapdrone', 'Дрон без взрыва', 'Самостоятельный боец 2/1.'], ['cyberdog', 'Киберпёс', 'Ослабление и кровотечение.'], ['shieldbearer', 'Щитоносец', 'Провокация и электрический ответ.'], ['cybershot', 'Киборг-стрелок', 'Снижение атаки на два раунда.'], ['head', 'Летающая голова', 'Усиление отрицательных эффектов.'], ['cyberfighter', 'Киборг-боец', 'Ближний бой; шанс двойного удара.'], ['medic', 'Лекарь', 'Лечит союзников и увеличивает максимальное HP.'], ['warcyber', 'Боевой киборг', 'Удваивает эффекты призыва.'], ['gunner', 'Киборг-пулемётчик', 'При гибели призывает две половинки.'], ['gunhalf', 'Половинка пулемётчика — 1', 'Самостоятельный боец 6/2.'], ['gunhalfB', 'Половинка пулемётчика — 2', 'Самостоятельный боец 6/2.'], ['rat', 'Крыса', 'Рост атаки за союзных крыс.'], ['chimp', 'Шимпанзе', 'Провокация и замедление противника.'], ['cobra', 'Кобра', 'Смертельный яд и уклонение.'], ['porcupine', 'Дикобраз', 'Две контратаки и лечебные иглы.'], ['tiger', 'Тигр', 'Кровотечение, прыжок и повторный удар.'], ['gorilla', 'Горилла', 'Отбрасывание в ближнем бою и оглушение на расстоянии.'], ['elephant', 'Слон', 'Занимает две клетки. Рост атаки при уроне.'], ['lion', 'Король Лев', 'Усиление и воскрешение зверей.']];
  const cards = [];
  roster.forEach(([key, name, ability], ix) => {
    const statKey = key === 'halfA' || key === 'halfB' ? 'half' : key === 'gunhalfB' ? 'gunhalf' : key;
    const card = document.createElement('section');
    card.style.cssText = 'border:1px solid #6b4b75;border-radius:9px;padding:9px;background:linear-gradient(145deg,#21142d,#111321);min-width:0';
    const title = document.createElement('strong');
    title.textContent = name;
    title.style.cssText = 'display:block;color:#80eaff;font-size:16px';
    const canvas = document.createElement('canvas');
    canvas.width = 260;
    canvas.height = 220;
    canvas.style.cssText = 'display:block;width:100%;height:220px;image-rendering:pixelated;background:radial-gradient(ellipse,#2b1641,#10101d);border-radius:6px;margin:6px 0';
    const stats = types[statKey];
    const values = document.createElement('div');
    values.style.cssText = 'color:#ffe39a;font-size:12px;margin-bottom:4px';
    values.textContent = `Атака ${stats[1]} · HP ${stats[2]} · Энергия ${stats[3]}`;
    const text = document.createElement('div');
    text.style.cssText = 'font-size:12px;line-height:1.35;color:#eee1f6;min-height:48px';
    text.textContent = ability;
    const state = document.createElement('div');
    state.style.cssText = 'font:11px monospace;color:#a6f3ff;margin-top:5px';
    state.textContent = 'ОЖИДАНИЕ';
    card.append(title, canvas, values, text, state);
    grid.append(card);
    cards.push({
      key,
      canvas,
      state,
      offset: ix * .31
    });
  });
  const back = document.createElement('button');
  back.textContent = 'Вернуться в диагностику';
  back.style.marginTop = '8px';
  back.onclick = () => {
    characterShowcaseActive195 = false;
    cancelAnimationFrame(characterShowcaseRAF195);
    showGlobalDiagnostics();
  };
  root.append(back);
  const phases = [['wait', 'ОЖИДАНИЕ', 1500], ['walk', 'ХОДЬБА', 1050], ['attack', 'АТАКА / СПОСОБНОСТЬ', 1100], ['hit', 'ПОЛУЧЕНИЕ УРОНА', 800], ['death', 'ГИБЕЛЬ', 950]];
  const paint = now => {
    if (!characterShowcaseActive195 || !$('modal').open) return;
    for (const item of cards) {
      const ctx = item.canvas.getContext('2d'),
        cycle = (now / 1000 + item.offset) % 5.4;
      let elapsed = cycle,
        phase = phases[0];
      for (const p of phases) {
        phase = p;
        if (elapsed < p[2] / 1000) break;
        elapsed -= p[2] / 1000;
      }
      const anim = hdBAnim[item.key],
        seq = anim[phase[0]] || (phase[0] === 'wait' ? anim.idle : null),
        frameNo = seq[Math.min(seq.length - 1, Math.floor(elapsed * 7) % seq.length)],
        im = hdBFrames[frameNo];
      ctx.clearRect(0, 0, item.canvas.width, item.canvas.height);
      ctx.fillStyle = '#11101d';
      ctx.fillRect(0, 0, item.canvas.width, item.canvas.height);
      const glow = ctx.createRadialGradient(130, 175, 2, 130, 175, 100);
      glow.addColorStop(0, item.key === 'scientist' ? '#13baff44' : '#ff39c144');
      glow.addColorStop(1, '#0b0a1600');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 260, 220);
      ctx.fillStyle = '#02030a';
      ctx.beginPath();
      ctx.ellipse(130, 193, 48, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      if (im?.complete && im.naturalWidth) {
        const sizeFactor = item.key === 'wolfguard' ? 1.08 : ['wolf', 'wolfcopy'].includes(item.key) ? .76 : item.key === 'vomit' ? .58 : item.key === 'child' ? .60 : item.key === 'glutton' ? 1.08 : item.key === 'mother' ? 1.02 : item.key === 'butcher' ? 1.04 : item.key === 'slime' ? .70 : item.key === 'helper' ? .82 : 1,
          scale = Math.min(210 / im.naturalWidth, 185 / im.naturalHeight) * sizeFactor,
          w = im.naturalWidth * scale,
          h = im.naturalHeight * scale;
        ctx.drawImage(im, 130 - w / 2, 190 - h, w, h);
      } else {
        ctx.fillStyle = '#8ceeff';
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Загрузка спрайта…', 130, 110);
      }
      item.state.textContent = phase[1];
    }
    characterShowcaseRAF195 = requestAnimationFrame(paint);
  };
  cancelAnimationFrame(characterShowcaseRAF195);
  characterShowcaseRAF195 = requestAnimationFrame(paint);
}
;
window.modules230.add("showcase");
