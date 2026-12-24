// 2.3.47 — original recruitables. Uses the existing battle, recruitment and art registries.
(() => {
  'use strict';
  const recruits=[
    ['granny2347',['Бабка с авоськой',2,3,1,3,5,1],170,humanNotes,'Первая контратака за бой: +1 урон.'],
    ['cook2347',['Повар',1,5,2,3,4,1],330,humanNotes,'При появлении лечит соседних союзников на 1 HP.'],
    ['accountant2347',['Бухгалтерша',2,4,3,3,5,1],550,humanNotes,'Если выжила в победном бою: +100 ¢, не суммируется.'],
    ['snail2347',['Улитка-переросток',1,7,2,1,3,1],350,mutantNotes,'Получает на 1 меньше урона от прямых дальних атак (минимум 1).'],
    ['leech2347',['Пиявка',3,3,3,4,6,1],550,mutantNotes,'При успешной атаке восстанавливает себе 1 HP, если осталась жива.'],
    ['fungus2347',['Грибной человек',4,4,4,3,5,1],850,mutantNotes,'При гибели замедляет соседних противников на 1 клетку до конца их следующего действия.'],
    ['vacuum2347',['Боевой пылесос',1,3,1,4,6,1],180,robotNotes,'При появлении снимает один негативный эффект с соседнего союзника.'],
    ['atm2347',['Ебанутый банкомат',0,5,3,1,3,1],650,robotNotes,'С начала второго раунда: +1 энергия владельцу за раунд, максимум 10, не суммируется. Не атакует.'],
    ['dj2347',['Кибердиджей',1,4,3,3,5,1],620,cyberNotes,'Соседние союзники получают +1 к атаке. Бонус не суммируется.'],
    ['welder2347',['Киберсварщик',4,4,4,3,5,1],850,cyberNotes,'При прямой атаке игнорирует 1 единицу брони цели.'],
    ['goose2347',['Агрессивный гусь',2,2,1,5,7,1],180,beastNotes,'Первая атака за бой отталкивает выжившего противника на 1 свободную клетку.'],
    ['capybara2347',['Капибара',0,7,4,2,3,1],900,beastNotes,'В начале своего хода лечит соседних союзников на 1 HP. Не атакует.']
  ];
  const dir='game/media/recruits2347/';
  const frames=['idle1','idle2','walk1','walk2','attack1','attack2','hit1','death1','death2'];
  for(let i=0;i<recruits.length;i++){
    const [k,t,price,notes,ability]=recruits[i];types[k]=t;prices[k]=price;notes[k]=ability;
    art96[k]=dir+k+'-portrait.webp';figure96[k]=dir+k+'-idle1.webp';
    let n=234700+i*10;
    frames.forEach((f,j)=>{hdBExtra[n+j]=dir+k+'-'+f+'.webp';});
    hdBAnim[k]={idle:[n,n+1],walk:[n+2,n+3],attack:[n+4,n+5,n+5,n],hit:[n+6,n+1],death:[n+7,n+8]};
    // Same lazy image mechanism as the original unit art.
    lazy266(images96,k,figure96[k]);
  }
  robotKeys.push('vacuum2347','atm2347');
  const noAttack=u=>u?.k==='atm2347'||u?.k==='capybara2347';
  const nearAllies=(b,u)=>alive(b,u.side).filter(z=>z!==u&&dist(u,z)===1);
  function healNear(b,u){
    for(const z of nearAllies(b,u)){
      const hp=z.hp;heal(z,1);if(z.hp>hp)eventLog(b,types[u.k][0]+' · '+types[z.k][0]+' +'+(z.hp-hp)+' HP');
    }
  }
  // Cleanse exactly one status. Paired values are parts of the same status.
  const debuffs=[
    ['venom','venomWeak'],['stunned'],['acid'],['bleed','bleedPower'],
    ['shotWeak','shotTime'],['dogWeak'],['slow']
  ];
  function cleanse(b,u){
    const list=nearAllies(b,u).sort((a,z)=>a.id.localeCompare(z.id));
    for(const keys of debuffs){
      const z=list.find(q=>keys.some(k=>q[k]>0||q[k]===true));if(!z)continue;
      for(const k of keys)delete z[k];
      eventLog(b,types[u.k][0]+' снимает эффект: '+types[z.k][0]);
      return true;
    }
    return false;
  }
  // Aura is derived from current positions, no stacking and no permanent ATK increase.
  const syncBase=syncMechanics;
  syncMechanics=function(b){
    syncBase(b);
    const units=alive(b),djs=units.filter(z=>z.k==='dj2347');
    for(const u of units){
      if(!noAttack(u)&&djs.some(z=>z!==u&&z.side===u.side&&dist(z,u)===1))u.dj2347=1;
      else if(u.dj2347!==undefined)delete u.dj2347;
    }
  };
  const atkBase=atk;
  atk=function(u){return noAttack(u)?0:atkBase(u)+(u.dj2347||0);};
  const canBase=canHit;
  canHit=function(b,u,t){return !noAttack(u)&&canBase(b,u,t);};
  const enterBase=enter;
  enter=function(b,u){
    const result=enterBase(b,u);
    if(u.hp>0&&b.units[u.id]===u&&!u.entry2347){
      if(u.k==='cook2347'||u.k==='vacuum2347'){
        u.entry2347=true;
        if(u.k==='cook2347')healNear(b,u);else cleanse(b,u);
      }
    }
    return result;
  };
  const banishBase=babyBanish;
  babyBanish=function(...args){const result=banishBase(...args);if(result)syncMechanics(args[0]);return result;};
  const reviveBase=revive2334;
  revive2334=function(b,...args){const result=reviveBase(b,...args);if(result)syncMechanics(b);return result;};
  // The original damage path handles existing abilities, status effects and animation cues.
  // Only the direct primary attack receives armor piercing / ranged mitigation.
  let attack=null;
  const armorBase=armor;
  armor=function(u){
    const value=armorBase(u);
    return attack?.u?.k==='welder2347'&&attack.t===u?Math.max(0,value-1):value;
  };
  const damageBase=damage;
  damage=function(b,t,n,u){
    if(t.hp<=0)return damageBase(b,t,n,u);
    if(noAttack(u))return; // support units never counterattack for minimum 1 damage
    const was=t.hp>0;
    if(n>0&&attack?.b===b&&attack.u===u&&attack.t===t&&t.k==='snail2347'&&attack.range>1)n=Math.max(1,n-1);
    if(n>0&&attack?.b===b&&attack.t===u&&attack.u===t&&u?.k==='granny2347'&&u.ret&&!u.counter2347){
      u.counter2347=true;n++;eventLog(b,'Бабка: усиленная контратака +1');
    }
    const result=damageBase(b,t,n,u);
    if(was&&t.hp<=0&&t.k==='fungus2347'){
      for(const z of alive(b).filter(z=>z.side!==t.side&&dist(t,z)===1))z.slow=Math.max(z.slow||0,1);
      eventLog(b,'Грибной человек замедляет соседних врагов');
    }
    return result;
  };
  function pushAway(b,u,t){
    const before=dist(u,t),options=[];
    for(let y=t.y-1;y<=t.y+1;y++)for(let x=t.x-1;x<=t.x+1;x++){
      if(hexDist(t,{x,y})!==1||!fits(b,t,x,y))continue;
      if(dist(u,{...t,x,y})>before)options.push({x,y});
    }
    if(options.length){Object.assign(t,options[0]);syncMechanics(b);eventLog(b,'Гусь отталкивает '+types[t.k][0]);}
  }
  const hitBase=hit;
  hit=function(b,u,t){
    if(noAttack(u))return;
    const previous=attack,firstGoose=u.k==='goose2347'&&!u.goose2347;
    if(firstGoose)u.goose2347=true;
    attack={b,u,t,range:dist(u,t)};
    const hp=t.hp;
    try{
      const result=hitBase(b,u,t);
      if(u.hp>0&&u.k==='leech2347'&&t.hp<hp){
        const old=u.hp;heal(u,1);if(u.hp>old)eventLog(b,'Пиявка восстанавливает 1 HP');
      }
      if(firstGoose&&u.hp>0&&t.hp>0&&t.hp<hp)pushAway(b,u,t);
      return result;
    }finally{attack=previous;}
  };
  const tickBase=tickEffects;
  tickEffects=function(b,u){
    const result=tickBase(b,u);
    if(u.hp>0&&u.k==='capybara2347')healNear(b,u);
    syncMechanics(b);return result;
  };
  const roundBase=mutantRound;
  mutantRound=function(b){
    const result=roundBase(b);
    if(b.round>=2&&b.atmRound2347!==b.round){
      b.atmRound2347=b.round;
      for(const side of b.pvp?['a','e']:['a']){
        if(!alive(b,side).some(z=>z.k==='atm2347'))continue;
        const field=side==='a'?'energy':'enemyEnergy',old=Math.min(10,Math.max(0,Number(b[field])||0));
        b[field]=Math.min(10,old+1);
        if(b[field]>old)eventLog(b,'Банкомат: '+(side==='a'?'атакующие':'защитники')+' +1 энергия');
      }
    }
    syncMechanics(b);return result;
  };
  const finishBase=finish;
  finish=function(v,win){
    const b=v?.battle,slot=win?v?.turn:b?.pvp,side=win?'a':'e';
    const eligible=!!(v?.started&&b&&!b.test&&!b.sandbox&&!localBattleSandbox&&!localCitySandbox&&slot&&v[slot]&&alive(b,side).some(u=>u.k==='accountant2347'&&!u.temp&&!u.adrenaline2334));
    const result=finishBase(v,win);
    if(eligible&&!v.battle&&!String(v.notice||'').startsWith('Бой отменён')){
      v[slot].cash=(Number(v[slot].cash)||0)+100;
      // At most one reward per completed battle; the battle was removed by the actual finish path.
      if(slot===v.turn||!b.pvp)v.notice=(v.notice?v.notice+' · ':'')+'Бухгалтерша: +100 ¢';
    }
    return result;
  };
  window.recruits2347={keys:recruits.map(r=>r[0])};
})();
window.modules230.add('mercenaries2347');
