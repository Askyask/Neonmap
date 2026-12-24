// Autonomous opponents for the actual Firebase room. No additional backend,
// external API, extra controller seat or hidden increases to game statistics.
(() => {
  'use strict';
  const modes={off:'Без ботов',easy:'Легко',normal:'Нормально',hard:'Сложно'};
  const profiles={
    easy:{ops:17,army:4,search:18,move:4,attack:1.65,items:false,deploy:false,aggression:false},
    normal:{ops:25,army:6,search:25,move:5,attack:1.15,items:true,deploy:true,aggression:true},
    hard:{ops:32,army:8,search:32,move:6,attack:.93,items:true,deploy:true,aggression:true}
  };
  const cfg=(v,k)=>profiles[v.bots2338?.[k]]||profiles.normal;
  const humanSeats=v=>v.controllerMode==='single'&&!v.started?slots.slice(0,Math.max(1,Math.min(4,Number(v.limit)||1))):slots.filter(k=>v.members?.[k]&&!isBot2338(v,k));
  function uniqueHumans(v) {
    if(botMode2338(v)==='off'||v.started)return;
    const seats=humanSeats(v), used=new Set();
    // First preserve every distinct valid human pick; only replace duplicates.
    const unresolved=[];
    for(const k of seats){
      if(!v[k])continue;
      const h=v[k].hero;
      if(heroes[h]&&!used.has(h))used.add(h);else unresolved.push(k);
    }
    for(const k of unresolved){const h=Object.keys(heroes).find(x=>!used.has(x));if(h){v[k].hero=h;used.add(h);}}
  }
  function heroTaken(v,slot,hero){return botMode2338(v)!=='off'&&humanSeats(v).some(k=>k!==slot&&v[k]?.hero===hero);}
  function prepare(v) {
    if(!v||v.started||v.cityMap257!=='city56')return;
    const mode=botMode2338(v);
    if(mode==='off')return;
    uniqueHumans(v);
    // The four existing seats remain joinable before start. Additional seats are
    // generated only at start, and the host never impersonates their identities.
    v.bots2338={};
    const template=JSON.parse(JSON.stringify(v.blue));
    const used=new Set(slots.filter(k=>v.members?.[k]).map(k=>v[k].hero));
    for(const k of allSlots2338){
      if(v.members[k])continue;
      const hero=Object.keys(heroes).find(h=>!used.has(h));
      if(!hero)break;
      if(!v[k])v[k]=JSON.parse(JSON.stringify(template));
      v[k].hero=hero;v.members[k]='bot:'+k;v.bots2338[k]=mode;used.add(hero);
    }
    v.botTick2338=0;
  }
  function lobby(root,host) {
    if(host)lobbySelect(root,'Сложность ботов',botMode2338(g),Object.entries(modes).map(([value,label])=>({value,label})),mode=>lobbyChange(v=>{
      if((v.host||v.owner)!==uid||!Object.prototype.hasOwnProperty.call(modes,mode))return;
      v.botMode2338=mode;uniqueHumans(v);return v;
    }));
    const note=document.createElement('div');note.className='lobby-setting-readonly';
    note.textContent=botMode2338(g)==='off'?'Боты выключены':modes[botMode2338(g)]+' · свободные районы займут боты, всего 8 героев';
    root.append(note);
  }

  function battleOwner(v) {
    const b=v?.battle;if(!b||b.sandbox||b.test||b.aiPending)return null;
    const u=b.units?.[b.babyPendingId||b.active];
    if(!u)return null;
    return u.side==='a'?v.turn:b.pvp||null;
  }
  function combat(v,slot) {
    const b=v.battle,skill=cfg(v,slot),side=slot===v.turn?'a':'e';
    if(b.aiPending)return false;
    if(b.babyPendingId){
      const baby=b.units[b.babyPendingId];
      if(!baby||baby.side!==side)return false;
      const foe=alive(b).filter(u=>u.side!==side).sort((a,z)=>atk(z)+z.hp-atk(a)-a.hp||a.id.localeCompare(z.id))[0];
      if(foe)babyBanish(b,baby.id,foe.id);else b.babyPendingId=null;
      while(!b.babyPendingId&&b.babyQueue?.length){const next=b.babyQueue.shift();if(b.units[next]?.hp>0)b.babyPendingId=next;}
      advance(v);return true;
    }
    let u=b.units[b.active];if(!u||u.side!==side||u.hp<=0){advance(v);return true;}
    // A stuck encounter has the ordinary retreat outcome; no invented victory.
    if(b.round>50){finish(v,side==='e');return true;}
    let allies=alive(b,side),foes=alive(b).filter(t=>t.side!==side);
    if(!foes.length){finish(v,side==='a');return true;}
    if(skill.items){
      const wounded=allies.filter(z=>maxHpH(z)-z.hp>=4).sort((a,z)=>a.hp/maxHpH(a)-z.hp/maxHpH(z))[0];
      if(wounded&&(itemH(v,slot,'med',wounded.id)||itemH(v,slot,'bigmed',wounded.id))){}
      else if(b.round<=2&&allies.length>=3){if(!itemH(v,slot,'pills'))itemH(v,slot,'helmet');}
      else{
        const weak=foes.filter(z=>z.hp<=2).sort((a,z)=>a.hp-z.hp)[0];
        if(weak)itemH(v,slot,'pistol',weak.id);
      }
      foes=alive(b).filter(t=>t.side!==side);
      if(!foes.length){finish(v,side==='a');return true;}
    }
    if(skill.deploy&&allies.length<7){
      const reserve=(b[side==='a'?'reserve':'enemyReserve']||'').split(',').filter(Boolean);
      // Existing legal deployment and resource deduction, one attempt each action.
      deploy: for(let i=0;i<reserve.length;i++){
        for(const x of side==='a'?[0,1]:[14,13])for(let y=0;y<11;y++)if(deploy217(v,side,x,y,i)){break deploy;}
      }
      if(b.babyPendingId)return true;
    }
    const weakTarget=(a,z)=>skill.items?(a.hp-z.hp||dist(u,a)-dist(u,z)||a.id.localeCompare(z.id)):(dist(u,a)-dist(u,z)||a.id.localeCompare(z.id));
    foes.sort(weakTarget);let target=foes.find(t=>canHit(b,u,t));
    if(target){u.def=false;hit(b,u,target);}
    else{
      const cells=[...reachable(b,u)].map(k=>{const [x,y]=k.split(',').map(Number);return {x,y};}).filter(q=>q.x!==u.x||q.y!==u.y);
      // Game grid pathing only; choose progress toward an opposing game unit.
      const distance=q=>Math.min(...foes.map(t=>dist(q,t)));
      cells.sort((a,z)=>distance(a)-distance(z)||a.x-z.x||a.y-z.y);
      if(cells.length&&distance(cells[0])<distance(u)){u.def=false;moveRobot(b,u,cells[0].x,cells[0].y);}
      else u.def=true;
    }
    finishAction(u);advance(v);return true;
  }

  const kxy=(x,y)=>x+'_'+y, man=(x,y,p)=>Math.abs(x-p.x)+Math.abs(y-p.y);
  const armyPower=p=>healthRecords(p).filter(z=>!z.until).reduce((n,z)=>n+z.hp+types[z.k][1]*2,0);
  const starters=p=>healthRecords(p).filter(z=>!z.until&&types[z.k][3]<=3).length;
  const foePower=(v,key)=>{const q=v.gangs?.[key];if(!q)return Infinity;
    const army=q.bossF?[q.bossF,'bandit','rat']:encounter92(key,q).army;
    return army.reduce((n,k)=>n+types[k][2]+types[k][1]*2,0)*(1+(q.wins||0)*.07);
  };
  const ownedSites=(v,k)=>window.shelterSites237.filter(s=>v.shelters237?.[s.id]?.holder===k);
  function mayFight(v,p,key,skill){
    const q=v.gangs?.[key];
    return !!(q&&!q.taken&&!q.police100&&starters(p)>=2&&armyPower(p)>=foePower(v,key)*skill.attack);
  }
  function progressHome(v,p,site,skill) {
    const api=window.botCityAPI2338,z=v.shelters237[site.id],r=healthRecords(p);
    if(r.some(a=>!a.until&&a.hp<types[a.k][2]))return api.manage(v,p,site.id,'heal');
    const target=Math.min(skill.army,cap60(p));
    if(r.length<target){
      const candidates=Object.keys(prices).filter(k=>types[k]&&types[k][3]<=Math.min(3,z.buildings[species60(k)]||0)&&!bosses80.includes(k)&&p.cash>=Math.floor(prices[k]*(p.upgrades?.diplomat ? .95 : 1)));
      candidates.sort((a,b)=>skill.items?(types[b][2]+2*types[b][1])/(prices[b]||1)-(types[a][2]+2*types[a][1])/(prices[a]||1):prices[a]-prices[b]);
      for(const k of candidates)if(api.manage(v,p,site.id,'hire',k))return true;
    }
    if(z.builtDay!==v.day){
      for(const k of ['treasury','hq','humans','mutants','robots','cyborgs','beasts']){
        if((z.buildings[k]||0)>=(k==='treasury'?4:k==='hq'?3:2))continue;
        if(api.manage(v,p,site.id,'build',k))return true;
      }
    }
    return false;
  }
  function needHome(v,p,skill,site){
    if(!site)return false;
    const z=v.shelters237[site.id],r=healthRecords(p);
    const hurt=r.some(a=>!a.until&&a.hp<types[a.k][2]*.65);
    const short=r.length<Math.min(skill.army,cap60(p))&&p.cash>=250;
    const upgrade=z.builtDay!==v.day&&p.cash>=1000&&((z.buildings.treasury||0)<4||(z.buildings.hq||0)<3);
    return hurt||short||upgrade;
  }
  function plan(v,p,skill,home){
    const api=window.botCityAPI2338,seen=p.citySeen258||{},location=kxy(p.cityX,p.cityY);
    const remaining=Math.max(0,routeCells2335(p,v.moves)),radius=Math.min(skill.search,remaining);
    if(radius<1)return [];
    const occupied=new Set(gameSlots2338(v).filter(k=>k!==v.turn&&v.members?.[k]&&(v[k].lives??10)>0).map(k=>kxy(v[k].cityX,v[k].cityY)));
    const targets=new Map();
    const add=(x,y,score)=>{const k=kxy(x,y);if(k!==location&&!occupied.has(k)&&score>(targets.get(k)||0))targets.set(k,score);};
    const toHome=needHome(v,p,skill,home);
    if(toHome)add(home.x,home.y,100);
    for(const q of api.streets){
      // No enemy/loot selection in the unexplored fog.
      if(!seen[q.key]||!api.live(v,q))continue;
      if(q.k===4&&canReceive2333(p,v.loot[q.key]?.type))add(q.x,q.y,64);
      if(q.k===1&&q.n!==2&&(q.n!==1||canReceive2333(p,'med')))add(q.x,q.y,45);
      if(q.k===2&&mayFight(v,p,q.key,skill))add(q.x,q.y,58+(v.gangs[q.key].bossF?8:0));
    }
    if(bagKeys2333(p).some(isSalvage2335))for(const s of window.serviceDoors234)if(['shop','premium'].includes(s.service)&&seen[kxy(s.x,s.y)])add(s.x,s.y,54);
    if(skill.aggression&&v.mode==='versus'&&starters(p)>=3){
      for(const s of window.shelterSites237){const z=v.shelters237[s.id];if(z.holder===v.turn||!seen[kxy(s.x,s.y)])continue;
        const defender=v[z.holder],power=z.guard.length?z.guard.reduce((n,a)=>n+a.hp+2*types[a.k][1],0):defender?armyPower(defender):0;
        if(armyPower(p)>power*skill.attack)add(s.x,s.y,80);
      }
    }
    const nodes=[{x:p.cityX,y:p.cityY,prev:-1,d:0}],visited=new Set([location]);let best=-1,bestScore=-Infinity;
    const dirs=[[1,0],[0,1],[-1,0],[0,-1]],offset=(v.day+allSlots2338.indexOf(v.turn))%4;
    for(let i=0;i<nodes.length;i++){
      const n=nodes[i],key=kxy(n.x,n.y);
      if(i){
        const target=targets.get(key);
        // Static walkability is known, but unknown resources and rivals are not.
        const explore=!seen[key]?22:0;
        const seek=toHome&&home?Math.max(-20,Math.min(20,man(p.cityX,p.cityY,home)-man(n.x,n.y,home))):0;
        const score=target!=null?target-n.d*.8:explore+seek+n.d*.24;
        if(score>bestScore){bestScore=score;best=i;}
      }
      if(n.d>=radius)continue;
      for(let j=0;j<4;j++){const [dx,dy]=dirs[(offset+j)%4],x=n.x+dx,y=n.y+dy,k=kxy(x,y);
        if(visited.has(k)||occupied.has(k)||!api.valid(x,y))continue;visited.add(k);nodes.push({x,y,prev:i,d:n.d+1});
      }
    }
    if(best<0)return [];
    const path=[];while(best>0){const n=nodes[best];path.push(n);best=n.prev;}return path.reverse();
  }
  function city(v,slot) {
    const api=window.botCityAPI2338,p=v[slot],skill=cfg(v,slot);
    if(!api||v.turn!==slot||!isBot2338(v,slot)||v.battle)return false;
    if(p.botDay2338!==v.day){p.botDay2338=v.day;p.botOps2338=0;}
    if(p.botOps2338>=skill.ops){nextTurnG(v);return true;}
    p.botOps2338=(p.botOps2338||0)+1;
    if(p.police){api.police(v,p.cash>=(p.hero==='corp'?250:500)?'fine':'xp');return true;}
    for(const [boss,z] of Object.entries(v.bossF||{}))if(z.state==='reward'&&z.claimant===slot&&bossClaimF(v,boss,slot))return true;
    const free=implantSlots2335(p).indexOf(null);
    if(free>=0){const k=['leg','stride','heart','processor','eye','neurochip','luck','stabilizer','detector'].find(k=>bagCount2333(p,k)>0&&!hasImplant2335(p,k));if(k&&implantChange2335(v,slot,free,k,null))return true;}
    if(skill.items){
      if(bagCount2333(p,'sneakers')&&cityItem2334(v,slot,'sneakers'))return true;
      const rs=healthRecords(p),idx=rs.findIndex(z=>!z.until&&types[z.k][2]-z.hp>=5);
      if(idx>=0&&(cityItem2334(v,slot,'med',idx,rs[idx])||cityItem2334(v,slot,'bigmed',idx,rs[idx])))return true;
    }
    const here=api.shelterAt(p),owned=ownedSites(v,slot),home=owned.sort((a,b)=>man(p.cityX,p.cityY,a)-man(p.cityX,p.cityY,b))[0];
    if(here&&v.shelters237[here.id].holder===slot&&progressHome(v,p,here,skill))return true;
    if(here&&skill.aggression&&v.mode==='versus'&&v.shelters237[here.id].holder!==slot&&starters(p)>=3){
      const z=v.shelters237[here.id],defender=v[z.holder],power=z.guard.length?z.guard.reduce((n,a)=>n+a.hp+2*types[a.k][1],0):defender?armyPower(defender):0;
      if(armyPower(p)>power*skill.attack&&api.siege(v,here.id))return true;
    }
    // Adjacent player duels in competitive mode only, using the existing PvP path.
    if(skill.aggression&&v.mode==='versus'&&starters(p)>=3&&p.botDuelDay2338!==v.day){
      const rival=nearby80A(v,slot).find(k=>starters(v[k])&&armyPower(p)>armyPower(v[k])*Math.max(1.28,skill.attack));
      if(rival&&duel80(v,rival)){p.botDuelDay2338=v.day;return true;}
    }
    const key=trophyKey2336(p);
    for(const k of trophyItems2336(p,key))if(claimTrophy2336(v,slot,key,k,p.trophies2336[key][k]))return true;
    const point=api.streetAt.get(key);
    if(point&&api.live(v,point)&&((point.k===4&&canReceive2333(p,v.loot[key]?.type))||(point.k===1&&point.n!==2&&(point.n!==1||canReceive2333(p,'med')))||(point.k===2&&mayFight(v,p,key,skill)))){
      if(api.act(v,point))return true;
    }
    if(window.serviceDoors234.some(s=>s.x===p.cityX&&s.y===p.cityY&&['shop','premium'].includes(s.service))){
      const items=bagKeys2333(p).filter(isSalvage2335);
      if(items.length){for(const k of items){p.cash+=goods[k].sell*p.bag[k];p.bag[k]=0;}return true;}
      if(!bagCount2333(p,'med')&&canReceive2333(p,'med')){
        const price=Math.floor(goods.med.buy*(p.upgrades?.discount ? .95 : 1)*(p.hero==='corp' ? .9 : 1)*cityPriceI(v,p,'med'));
        if(p.cash>=price&&addBag2333(p,'med')){p.cash-=price;return true;}
      }
    }
    if(v.moves<=0){if(skill.items&&cityItem2334(v,slot,'drink'))return true;nextTurnG(v);return true;}
    const path=plan(v,p,skill,home);
    if(!path.length){nextTurnG(v);return true;}
    const dx=path[0].x-p.cityX,dy=path[0].y-p.cityY;let moved=0;
    // Several adjacent straight cells in one transaction; each uses the real
    // movement validator and costs a step. No jumping through obstacles.
    for(const n of path.slice(0,skill.move)){
      if(v.moves<=0||n.x-p.cityX!==dx||n.y-p.cityY!==dy)break;
      const x=p.cityX,y=p.cityY;api.move(v,dx,dy);if(p.cityX===x&&p.cityY===y)break;
      moved++;
      const q=api.streetAt.get(kxy(p.cityX,p.cityY));
      if(q&&api.live(v,q)&&[1,2,4].includes(q.k))break;
    }
    if(!moved)nextTurnG(v);
    return true;
  }

  function task(v){
    if(!v?.started||v.resultG||v.save2349?.paused===true||v.cityMap257!=='city56'||!v.bots2338||localCitySandbox||localBattleSandbox)return null;
    const b=v.battle,slot=b?battleOwner(v):v.turn;
    if(!isBot2338(v,slot)||(v[slot].lives??10)<=0&&!b)return null;
    return {slot,key:JSON.stringify([v.day,v.turn,v.moves,v.botTick2338||0,b?.instance230,b?.round,b?.active,b?.babyPendingId,b?.aiToken,slot])};
  }
  function step(v,expected){
    const t=task(v);if(!t||t.key!==expected)return false;
    // RTDB omits empty collections (e.g. an unguarded shelter). Normalize
    // the authoritative transaction snapshot before accessing these arrays.
    window.ensureShelters237(v);
    const changed=v.battle?combat(v,t.slot):city(v,t.slot);
    if(changed)v.botTick2338=(v.botTick2338||0)+1;
    return changed;
  }
  let job=null;
  function cancel(){if(job)clearTimeout(job.timer);job=null;}
  function canDrive(v){return !!uid&&!window.invites2330?.isRemoteDisplay()&&(uid===v.host||uid===v.owner||slots.some(k=>v.members?.[k]===uid));}
  function schedule(v){
    const t=task(v),target=ref,session=activeSession230;
    if(!t||!target||!canDrive(v)){cancel();return;}
    if(job?.target===target&&job.key===t.key)return;
    cancel();const j=job={target,key:t.key,tries:0};
    const current=()=>job===j&&ref===target&&activeSession230===session;
    async function run(){
      if(!current())return;
      try{
        const result=await gameTransaction2349(target,state=>{
          if(!current()||!state||!canDrive(state))return;
          return window.match2343.mutate(state,v=>step(v,j.key)?v:undefined);
        },undefined,false);
        if(current()){
          job=null;
          // A new snapshot ordinarily schedules the following step. If a retry
          // was aborted without a snapshot, allow a delayed reschedule.
          if(result?.committed===false&&task(g)?.key===j.key)setTimeout(()=>{if(ref===target&&session===activeSession230)schedule(g);},700);
        }
      }catch(error){
        if(!current())return;
        if(++j.tries<=3)j.timer=setTimeout(run,500*j.tries);else{job=null;console.warn('Bot turn',error);}
      }
    }
    const leader=uid===v.host||uid===v.owner;
    j.timer=setTimeout(run,(v.battle?185:135)+(leader?0:650));
  }
  window.bots2338={cancel,schedule,prepare,lobby,uniqueHumans,heroTaken,task,step};
  window.modules230.add('bots');
})();
