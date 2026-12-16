function police60(v, p, roll) {
  p.incidents = (p.incidents || 0) + 1;
  if (roll < Math.min(1, .10 + Math.floor(p.incidents / 2) * .01)) p.police = true;
}
function policeMenu60() {
  if (!g || g.turn !== mySlot || !g[mySlot].police || g.battle) return;
  panel = '';
  let root = openPanel('Полиция');
  let fine = g[mySlot].hero === 'corp' ? 250 : 500;
  line(root, 'Штраф ' + fine + ' ¢', 'Оплатить', () => act60((v, p) => {
    if (p.police && p.cash >= fine) {
      p.cash -= fine;
      delete p.police;
      p.incidents = 0;
    }
  }));
  line(root, 'Потерять 100 XP', 'Согласиться', () => act60((v, p) => {
    if (p.police) {
      p.xp = Math.max(0, p.xp - 100);
      delete p.police;
      p.incidents = 0;
    }
  }));
}
const oldUpdate60 = update;
update = function (fn) {
  oldUpdate60(v => {
    let p = v[v.turn];
    if (p.police && !v.battle && !allowPolice60) return v;
    return fn(v);
  });
};
let allowPolice60 = false;
// Police resolution uses the original turn-checked transaction directly.
policeMenu60 = function () {
  if (!g || g.turn !== mySlot || !g[mySlot].police || g.battle) return;
  panel = '';
  let root = openPanel('Полиция');
  let fine = g[mySlot].hero === 'corp' ? 250 : 500;
  function resolve(pay) {
    $('modal').close();
    oldUpdate60(v => {
      let p = v[v.turn];
      if (!p.police || v.battle) return v;
      if (pay) {
        if (p.cash < fine) return v;
        p.cash -= fine;
      } else p.xp = Math.max(0, p.xp - 100);
      delete p.police;
      p.incidents = 0;
      return v;
    });
  }
  line(root, 'Штраф ' + fine + ' ¢', 'Оплатить', () => resolve(true));
  line(root, 'Потерять 100 XP', 'Согласиться', () => resolve(false));
};
const finish60 = finish;
finish = function (v, win) {
  let test = v.battle.test;
  finish60(v, win);
  if (!test) police60(v, v[v.turn], Math.random());
};
const collect60 = collect;
collect = function (v, p) {
  let item = v.loot?.[p.x + '_' + p.y];
  if (item && !item.taken && p.upgrades?.detector && Math.random() < .02) item.type = 'rare';
  collect60(v, p);
};
hire = function (k) {
  cityAction((v, p) => hire60(v, p, k, false));
};
;
window.modules230.add("police");
