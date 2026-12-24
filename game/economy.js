const places = {
  '0,0': 'hideout',
  '2,0': 'shop',
  '3,0': 'bar',
  '6,0': 'casino',
  '7,3': 'hospital',
  '22,23': 'hideout',
  '22,21': 'shop',
  '18,21': 'shop',
  '10,9': 'shop'
};
// Shops must occupy non-road cells; use accessible sites.
delete places['22,21'];
delete places['18,21'];
delete places['10,9'];
places['22,20'] = 'shop';
places['10,8'] = 'shop';
places['18,12'] = 'shop';
const goods = {
  scrap: {
    name: 'Металлолом',
    sell: 40,
    xp: 5
  },
  chip: {
    name: 'Старый чип',
    sell: 90,
    xp: 10
  },
  rare: {
    name: 'Редкий модуль',
    sell: 350,
    xp: 20
  },
  med: {
    name: 'Аптечка',
    buy: 150,
    sell: 75
  },
  drink: {
    name: 'Энергетик',
    buy: 200,
    sell: 100
  }
};
// 2.3.33 — one stack slot per item type. Existing overflow is retained.
const BAG_LIMIT2333=12, IMPLANT_LIMIT2333=3;
const bagCount2333=(p,k)=>Math.max(0,Number(p?.bag?.[k])||0);
const bagKeys2333=p=>Object.keys(p?.bag||{}).filter(k=>bagCount2333(p,k)>0);
const bagSize2333=p=>bagKeys2333(p).length;
function canReceive2333(p,keys,remove=null){
  if(!p)return false;
  const before=bagKeys2333(p), next=new Set(before);
  if(remove&&bagCount2333(p,remove)===1)next.delete(remove);
  for(const k of (Array.isArray(keys)?keys:[keys])) {
    if(k==null)continue;
    if(!Object.prototype.hasOwnProperty.call(goods,k))return false;
    next.add(k);
  }
  // Grandfather older rooms without losing items: existing stacks can grow,
  // and capacity-neutral exchanges remain legal.
  return next.size<=Math.max(BAG_LIMIT2333,before.length);
}
function addBag2333(p,k,n=1){
  if(!Number.isSafeInteger(n)||n<1||!canReceive2333(p,k))return false;
  p.bag=p.bag||{};
  p.bag[k]=bagCount2333(p,k)+n;
  return true;
}
const BAG_FULL2333='Рюкзак заполнен (12 ячеек). Освободите место.';
// Permanent implant slots are stored separately from backpack stacks.
const implantDefs2335={
  leg:{name:'Имплант ноги',buy:2200},
  stride:{name:'Бионические сухожилия',buy:8000},
  neurochip:{name:'Нейрочип',buy:2600},
  heart:{name:'Искусственное сердце',buy:5000},
  eye:{name:'Бионический глаз',buy:2400},
  luck:{name:'Имплант удачи',buy:2800},
  processor:{name:'Тактический процессор',buy:3200},
  stabilizer:{name:'Нейростабилизатор',buy:3800},
  detector:{name:'Металлоискатель',buy:1700}
};
const implantKey2335=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(implantDefs2335,k);
const implantSlots2335=p=>Array.from({length:IMPLANT_LIMIT2333},(_,i)=>implantKey2335(p?.implants2333?.[i])?p.implants2333[i]:null);
const hasImplant2335=(p,k)=>implantKey2335(k)&&implantSlots2335(p).includes(k);
const maxLives2335=p=>10+(hasImplant2335(p,'heart')?1:0);
function loseLife2335(p){
  if(hasImplant2335(p,'heart')&&p.heartCharge2335>0)p.heartCharge2335=0;
  p.lives=Math.max(0,(p.lives??10)-1);
}
function buyLife2335(p){
  if((p.lives??10)>=maxLives2335(p))return false;
  p.lives=(p.lives??10)+1;
  if(hasImplant2335(p,'heart')&&p.lives===11)p.heartCharge2335=1;
  return true;
}
const sight2335=p=>5+(hasImplant2335(p,'eye')?1:0);
const startingEnergy2335=p=>1+(p?.hero==='veteran'?1:0)+(hasImplant2335(p,'processor')?1:0);
const turnSteps2335=p=>36+(p?.upgrades?.nav?3:0)+(hasImplant2335(p,'leg')?6:0);
function spendMove2335(v,p){
  if(hasImplant2335(p,'stride')){
    if(p.stridePhase2335===1){v.moves--;p.stridePhase2335=0;}
    else p.stridePhase2335=1;
  }else v.moves--;
}
const routeCost2335=(p,n)=>hasImplant2335(p,'stride')?Math.floor((n+(p.stridePhase2335===1?1:0))/2):n;
const routeCells2335=(p,moves)=>hasImplant2335(p,'stride')?Math.max(0,moves*2-(p.stridePhase2335===1?1:0)):moves;
function gainXp2335(p,n){
  if(!Number.isFinite(n)||n<=0)return;
  p.xp=(p.xp||0)+(hasImplant2335(p,'neurochip')?Math.round(n*1.1*100)/100:n);
}
const isSalvage2335=k=>['scrap','chip','rare'].includes(k);
// Deterministic for a room, hero, resource point and day. No retries or
// failed backpack checks can reroll a successful/failed implant bonus.
function lootRoll2335(v,p,key){
  let h=2166136261;
  const slot=gameSlots2338(v).find(k=>v[k]===p)||p.hero||'';
  for(const ch of [v.seedF||0,v.day,slot,key,'luck2335'].join('|')){h=Math.imul(h^ch.charCodeAt(0),16777619);}
  h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
  return (h>>>0)/4294967296;
}
function lootType2335(v,p,key,k,roll=lootRoll2335(v,p,key)){
  return hasImplant2335(p,'luck')&&['scrap','chip'].includes(k)&&roll<.05?'rare':k;
}
function salvageBonus2335(p,k){
  if(!hasImplant2335(p,'detector')||!isSalvage2335(k))return 0;
  const n=Math.floor((goods[k]?.sell||0)*.15);p.cash=(p.cash||0)+n;return n;
}
function implantChange2335(v,slot,index,key,expected){
  const p=v?.[slot];
  if(!p||v.turn!==slot||!v.started||v.battle||v.resultG||p.police||(p.lives??10)<=0||!Number.isInteger(index)||index<0||index>=IMPLANT_LIMIT2333)return false;
  const current=implantSlots2335(p), old=current[index];
  if(expected!==undefined&&old!==expected)return false;
  if(key===null&&!old)return false;
  if(key!==null&&(!implantKey2335(key)||current.includes(key)||!(p.bag?.[key]>0)))return false;
  if(old==='heart'&&(p.heartCharge2335||0)>0&&(p.lives??10)<=1)return false;
  if(old&&!canReceive2333(p,old,key))return false;
  // Slot exchange is atomic. Remove the incoming item before returning the
  // old item so an exact-full backpack can exchange a one-item stack.
  if(key!==null)p.bag[key]--;
  if(old){p.bag=p.bag||{};p.bag[old]=bagCount2333(p,old)+1;}
  if(old==='heart'){
    p.lives=Math.max(1,(p.lives??10)-(p.heartCharge2335||0));
  }
  current[index]=key;
  p.implants2333=Object.fromEntries(current.map((k,i)=>[i,k]).filter(([,k])=>k!==null));
  if(key==='heart'){
    if(p.heartCharge2335==null)p.heartCharge2335=1;
    p.lives=Math.min(maxLives2335(p),(p.lives??10)+p.heartCharge2335);
  }
  if(key==='eye'){
    if(v.cityMap257==='city56')window.revealCity2335?.(p);
    else explore(p);
  }
  return true;
}

// 2.3.36: source-specific loot, fixed per encounter/respawn cycle.
// Never draw randomness inside a room transaction: retries produce the same item.
const lootBasic2336=['med','drink','repair','antidote','grenade','smoke','pistol','condom'];
const lootAdvanced2336=['bigmed','emp','stim','battery','shield','pills','helmet','energyshield','cocktail','sneakers','casinochip'];
const lootElite2336=['adrenaline','defib','joker'];
const lootImplants2336=['leg','neurochip','eye','luck','processor','stabilizer','detector'];
function roll2336(v,source,key,cycle,salt){
  let h=2166136261;
  for(const ch of [v.seedF??0,source,key,cycle,salt,'eliz2336'].join('|'))h=Math.imul(h^ch.charCodeAt(0),16777619);
  h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
  return (h>>>0)/4294967296;
}
function pick2336(pool,roll){return pool[Math.floor(roll*pool.length)];}
function cityCache2336(v,key,base,cycle=0){
  const r=roll2336(v,'city',key,cycle,'quality'),pick=roll2336(v,'city',key,cycle,'item');
  const type=r<.74?base:r<.94?pick2336(lootBasic2336,pick):r<.99?pick2336(lootAdvanced2336,pick):pick2336(lootImplants2336,pick);
  return {type,base2336:base,cycle2336:cycle,taken:0};
}
function gangDrops2336(v,key,q,bossCycle=0){
  const boss=!!q.bossF,source=boss?'boss':'gang',cycle=boss?bossCycle:(q.wins||0);
  const r=salt=>roll2336(v,source,key,cycle,salt);
  if(!boss&&r('drop')>=.5)return [];
  const quality=r('quality'),pick=r('item');
  if(!boss)return [pick2336(quality<.80?lootBasic2336:quality<.98?lootAdvanced2336:lootImplants2336,pick)];
  const result=[pick2336(quality<.7?lootAdvanced2336:lootElite2336,pick)];
  if(r('extra')<.25){
    // Legendary permanent upgrades are available, but uncommon among boss drops.
    const group=r('implant-quality')<.12?['heart','stride']:lootImplants2336;
    result.push(pick2336(group,r('implant-item')));
  }
  return result;
}
const trophyKey2336=p=>Number.isInteger(p?.cityX)&&Number.isInteger(p?.cityY)?p.cityX+'_'+p.cityY:null;
function trophyItems2336(p,key){
  const z=key&&p?.trophies2336?.[key];
  return Object.keys(z||{}).filter(k=>Object.prototype.hasOwnProperty.call(goods,k)&&Number.isSafeInteger(z[k])&&z[k]>0);
}
function awardTrophies2336(v,slot,key,items){
  const p=v[slot], picked=[], left=[];
  if(!p||!key)return;
  for(const k of items){
    if(!Object.prototype.hasOwnProperty.call(goods,k))continue;
    if(addBag2333(p,k))picked.push(goods[k].name);
    else{
      p.trophies2336=p.trophies2336||{};
      const z=p.trophies2336[key]||(p.trophies2336[key]={});
      z[k]=(z[k]||0)+1;left.push(goods[k].name);
    }
  }
  if(picked.length)v.notice=(v.notice?v.notice+' · ':'')+'Трофеи: '+picked.join(', ');
  if(left.length)v.notice=(v.notice?v.notice+' · ':'')+'Рюкзак полон. На месте боя остались: '+left.join(', ');
}
function claimTrophy2336(v,slot,key,k,expected){
  const p=v?.[slot],z=p?.trophies2336?.[key];
  if(!p||!v.started||v.cityMap257!=='city56'||v.turn!==slot||v.battle||v.resultG||p.police||(p.lives??10)<=0||trophyKey2336(p)!==key)return false;
  if(!trophyItems2336(p,key).includes(k)||(expected!=null&&z[k]!==expected))return false;
  if(!addBag2333(p,k,z[k])){v.notice=BAG_FULL2333;return false;}
  const count=z[k];delete z[k];if(!Object.keys(z).length)delete p.trophies2336[key];
  if(!Object.keys(p.trophies2336).length)delete p.trophies2336;
  v.notice='Трофей: '+goods[k].name+' ×'+count;
  return true;
}
function trophyCount2336(p){
  return Object.keys(p?.trophies2336||{}).reduce((sum,key)=>sum+trophyItems2336(p,key).reduce((n,k)=>n+p.trophies2336[key][k],0),0);
}

// 2.3.37 — one-use city items; casino uses fictional room credits only.
const CASINO_CHIP_CAP2337=2000, CASINO_CHIP_BONUS2337=.05;
const casinoRed2337=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const casinoColor2337=n=>n===0?2:casinoRed2337.has(n)?0:1;
function casinoCanChip2337(p,pick,stake){
  return (pick===0||pick===1)&&Number.isSafeInteger(stake)&&stake>=100&&stake<=CASINO_CHIP_CAP2337&&stake<=p?.cash&&bagCount2333(p,'casinochip')>=1;
}
function makeCasinoSpin2337(pick,stake,boosted,id,roll=Math.random(),detail=Math.random(),eventBonus=0){
  let n=Math.floor(roll*37);
  if((boosted||eventBonus>0)&&(pick===0||pick===1)){
    // Sample actual wheel numbers, not just the payout. +5 percentage points
    // on the 18/37 baseline; any losing number remains possible.
    const win=roll<18/37+(boosted?CASINO_CHIP_BONUS2337:0)+eventBonus;
    const pool=Array.from({length:37},(_,i)=>i).filter(i=>(casinoColor2337(i)===pick)===win);
    n=pool[Math.floor(detail*pool.length)];
  }
  return {id,stake,pick,n,boosted:!!boosted,delta:casinoColor2337(n)===pick?stake*(pick===2?35:1):-stake};
}
function applyCasinoSpin2337(p,spin){
  if(!p||!spin||![0,1,2].includes(spin.pick)||!Number.isInteger(spin.n)||spin.n<0||spin.n>36||
     !Number.isSafeInteger(spin.stake)||spin.stake<100||!Number.isSafeInteger(p.cash)||p.cash<spin.stake)return false;
  if(spin.boosted&&!casinoCanChip2337(p,spin.pick,spin.stake))return false;
  const delta=casinoColor2337(spin.n)===spin.pick?spin.stake*(spin.pick===2?35:1):-spin.stake;
  if(spin.delta!==delta||!Number.isSafeInteger(p.cash+delta))return false;
  if(spin.boosted)p.bag.casinochip--;
  p.cash+=delta;
  return true;
}
function escortProtect2337(p){
  if(bagCount2333(p,'condom')<1)return false;
  p.bag.condom--;
  return true;
}
function level(p) {
  return Math.min(50, 1 + Math.floor((p.xp || 0) / 100));
}
function newGame(id) {
  let seed = parseInt(id.slice(0, 8), 16) >>> 0;
  function rand() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  let loot = {};
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    if (!building(x, y) && !(x === 1 && y === 1) && !(x === 21 && y === 22) && !road(x, y) && rand() < .10) {
      let r = rand();
      loot[x + '_' + y] = {
        type: r < .08 ? 'rare' : r < .4 ? 'chip' : 'scrap',
        taken: 0
      };
    }
  }
  let gangs = {};
  for (let y = 3; y < 48; y += 4) for (let x = 3; x < 48; x += 4) if (!(x === 1 && y === 1) && !building(x, y) && !road(x, y) && rand() < .45) gangs[x + "_" + y] = {
    taken: 0
  };
  return {
    gangs,
    owner: uid,
    day: 1,
    turn: 'blue',
    moves: 36,
    blue: {
      x: 1,
      y: 1,
      cash: 2000,
      xp: 0,
      bag: {
        med: 1
      }
    },
    red: {
      x: 45,
      y: 46,
      cash: 2000,
      xp: 0,
      bag: {
        med: 1
      }
    },
    green: {
      x: 45,
      y: 1,
      cash: 2000,
      xp: 0,
      bag: {
        med: 1
      }
    },
    purple: {
      x: 1,
      y: 45,
      cash: 2000,
      xp: 0,
      bag: {
        med: 1
      }
    },
    loot,
    fm: {
      on: true,
      track: Math.floor(Math.random() * fmCC0Playlist.length),
      volume: 35,
      shuffle: true
    }
  };
}
function collect(v, p) {
  let item = v.loot && v.loot[p.x + '_' + p.y];
  if (item && !item.taken) {
    p.bag = p.bag || {};
    const k=lootType2335(v,p,p.x+'_'+p.y,item.type);
    if(!addBag2333(p,k)){v.notice=BAG_FULL2333;return;}
    gainXp2335(p,(goods[k]?.xp||0)*(p.hero==='merc'?1.1:1));
    const extra=salvageBonus2335(p,k);if(extra)v.notice=goods[k].name+' · +'+extra+' ¢ от металлоискателя';
    item.taken = v.day;
  }
}
function respawn(v) {
  for(const [key,i] of Object.entries(v.loot||{})){
    if(!i.taken||v.day-i.taken<2)continue;
    if(v.cityMap257==='city56'){
      const base=['scrap','chip','rare','med'].includes(i.base2336)?i.base2336:['scrap','chip','rare','med'].includes(i.type)?i.type:'scrap';
      v.loot[key]=cityCache2336(v,key,base,(i.cycle2336||0)+1);
    }else i.taken=0;
  }
}
function nearShop(p) {
  return Object.keys(places).some(k => {
    let [x, y] = k.split(',').map(Number);
    return places[k] === 'shop' && Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 2;
  });
}
let lastNotice = "";
let panel = '';
function openPanel(title) {
  $('mt').textContent = title;
  $('mb').replaceChildren();
  if (!$('modal').open) $('modal').showModal();
  return $('mb');
}
function line(root, text, action, fn) {
  let row = document.createElement('div');
  row.className = 'itemrow';
  let span = document.createElement('span');
  span.textContent = text;
  row.append(span);
  if (action) {
    let b = document.createElement('button');
    b.textContent = action;
    b.onclick = fn;
    row.append(b);
  }
  root.append(row);
}
function inventory() {
  if (!g || !mySlot || !g.started) return;
  panel = 'inventory';
  let p = g[mySlot],
    root = openPanel('Инвентарь');
  line(root, 'Опыт: ' + (p.xp || 0) + ' | Уровень: ' + level(p));
  for (let k of Object.keys(goods)) {
    let n = (p.bag || {})[k] || 0;
    if (n) line(root, goods[k].name + ' ×' + n + ' | ' + goods[k].sell + ' ¢', k === 'drink' ? 'Использовать' : null, () => useDrink());
  }
  if (!Object.values(p.bag || {}).some(n => n > 0)) line(root, 'Пусто');
}
function shop() {
  if (g?.cityMap257 === "city56" && window.shops235) return window.shops235.open();
  if (!g || g.turn !== mySlot || !g.started) return;
  let p = g[g.turn];
  if (!nearShop(p)) {
    panel = '';
    $('modal').close();
    return;
  }
  panel = 'shop';
  let root = openPanel((Number.isInteger(p.cityX) && nearPlace(p,'premium') ? 'Магазин «Премиум» — ' : 'Магазин — ') + (p.cash ?? 2000) + ' ¢');
  for (let k of Object.keys(goods)) {
    let i = goods[k],
      n = (p.bag || {})[k] || 0;
    if (i.buy && services234.offers(p,k)) line(root, i.name + ' — ' + Math.floor(i.buy * (p.upgrades?.discount ? .95 : 1) * (p.hero === 'corp' ? .9 : 1) * cityPriceI(g,p,k)) + ' ¢', 'Купить', () => trade(k, true));
    if (n) line(root, i.name + ' ×' + n + ' — ' + cityResale2346(g,k) + ' ¢', 'Продать', () => trade(k, false));
  }
}
function trade(k, buy) {
  update(v => {
    let p = v[v.turn],
      i = goods[k];
    if (!nearShop(p) || !i || (buy && !services234.offers(p,k))) return;
    p.cash = p.cash ?? 2000;
    p.bag = p.bag || {};
    let cost = Math.floor((i.buy || 0) * (p.upgrades?.discount ? .95 : 1) * (p.hero === 'corp' ? .9 : 1) * cityPriceI(v,p,k));
    if (buy && i.buy && p.cash >= cost) {
      if(!addBag2333(p,k)){v.notice=BAG_FULL2333;return v;}
      p.cash -= cost;
    } else if (!buy && p.bag[k] > 0 && cityResale2346(v,k)!==null) {
      p.bag[k]--;
      p.cash += cityResale2346(v,k);
    }
    return v;
  });
}
function cityItem2334(v,slot,k,index,expected){
  const p=v?.[slot];
  if(!p||v.turn!==slot||!v.started||v.battle||v.resultG||p.police||(p.lives??10)<=0||!(p.bag?.[k]>0))return false;
  if(k==='drink')v.moves+=3;
  else if(k==='sneakers'){
    if(p.sneakerTurns2334>0||p.sneakerBonusDay2334===v.day)return false;
    p.sneakerTurns2334=4;p.sneakerBonusDay2334=v.day;v.moves+=3;
  }else if(k==='med'||k==='bigmed'){
    const records=healthRecords(p),z=records[index];
    if(!Number.isInteger(index)||!z||z.until||z.hp>=types[z.k][2])return false;
    if(expected&&(z.k!==expected.k||z.hp!==expected.hp||z.deaths!==expected.deaths))return false;
    z.hp=Math.min(types[z.k][2],z.hp+(k==='med'?5:15));setArmyC(p,records);
  }else return false;
  p.bag[k]--;return true;
}
function useDrink(){
  const slot=mySlot;
  update(v=>cityItem2334(v,slot,'drink')?v:undefined);
}
function interact() {
  if (!g || !g.started || g.turn !== mySlot) return;
  if (nearPlace(g[g.turn], 'casino')) casinoMenu();else if (nearPlace(g[g.turn], 'hideout')) baseMenu60();else if (nearPlace(g[g.turn], 'blackmarket')) marketMenu();else if (nearPlace(g[g.turn], 'hospital')) hospitalMenu();else if (nearBar(g[g.turn])) bar();else if (nearShop(g[g.turn])) shop();else {
    panel = '';
    show('Взаимодействие', 'Подойди к заведению на расстояние до двух клеток и нажми E или кнопку E на пульте. Лут собирается автоматически при перемещении.');
  }
}
$('modal').addEventListener('close', () => panel = '');
function hireUnit(k) {
  hire(k);
}
function mercs() {
  if (!g || !mySlot || !g.started) return;
  panel = 'mercs';
  let p = g[mySlot],
    records = healthRecords(p),
    roster = getRoster(p),
    root = openPanel('Отряд ' + roster.length + '/' + cap60(p));
  line(root, 'Жизни героя: ' + (p.lives ?? 10));
  let list = document.createElement('div');
  list.className = 'recruit-list';
  roster.forEach((k, i) => {
    let rec = records[i] || {
      hp: types[k][2],
      deaths: 0
    };
    let cap = 'АТК ' + types[k][1] + ' · HP ' + rec.hp + '/' + types[k][2] + ' · ⚡' + types[k][3] + (rec.until ? ' · ГОСПИТАЛЬ' : '');
    unitButton(list, k, cap, () => unitDetails(k, rec));
  });
  if (!roster.length) {
    let empty = document.createElement('p');
    empty.textContent = 'Отряд пока пуст.';
    list.append(empty);
  }
  root.append(list);
}
function bar() {
  if (g?.cityMap257 === "city56" && window.bars231) return window.bars231.open();
  if (!g || g.turn !== mySlot || !g.started) return;
  let p = g[g.turn];
  if (!nearBar(p)) {
    if (panel === 'bar') {
      panel = '';
      if ($('modal').open) $('modal').close();
    }
    return;
  }
  panel = 'bar';
  let root = openPanel('Найм · ' + p.cash + ' ¢');
  line(root, 'Отряд ' + getRoster(p).length + '/' + cap60(p));
  let list = document.createElement('div');
  list.className = 'recruit-list';
  Object.keys(prices).forEach(k => {
    let cost = prices[k];
    unitButton(list, k, 'АТК ' + types[k][1] + ' · HP ' + types[k][2] + ' · ⚡' + types[k][3] + ' · ' + cost + ' ¢', () => unitDetails(k, null, cost));
  });
  root.append(list);
}
function hire(k) {
  update(v => {
    let p = v[v.turn],
      r = getRoster(p);
    if (!v.battle && nearBar(p) && prices[k] && p.cash >= prices[k] && r.length < 10) {
      p.cash -= prices[k];
      r.push(k);
      p.roster = r.join(',');
    }
    return v;
  });
}
;
window.modules230.add("economy");
