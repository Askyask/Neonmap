// Abstract timing challenge. Only start and result are written to the room.
window.raid2345=(()=>{
  'use strict';
  const ROUND=2300, PERIOD=1420, WIDTH=.26, EXPIRES=30000, COOL=5;
  const eligible=new Set(['shop','premium','bar','casino']);
  const names={shop:'Продавец',premium:'Ирис',bar:'Бармен',casino:'Крупье'};
  const credits=[0,0,400,900];
  const results=['Полиция уже едет!','Ничего не досталось','Удачное ограбление','Идеальное ограбление'];
  const quotes=['Вот и приехали…','И ради этого весь этот цирк?!','Ну спасибо, день удался.','Охренеть. Я увольняюсь.'];
  const doorAt=(v,k)=>window.serviceDoors234?.find(d=>eligible.has(d.service)&&v?.[k]?.cityX===d.x&&v[k].cityY===d.y);
  const key=d=>'d'+d.i;
  const valid=(v,k,owner,d)=>!!(v?.started&&v.cityMap257==='city56'&&!v.resultG&&!v.battle&&v.turn===k&&v.members?.[k]===owner&&owner&&v[k]&&!v[k].police&&(v[k].lives??10)>0&&doorAt(v,k)?.i===d?.i);
  const remains=(v,d)=>Math.max(0,(Number(v?.raidCooldown2345?.[key(d)])||0)-Number(v?.day||0));
  const active=(v,m,now)=>!!(v?.started&&m?.phase==='playing'&&v?.turn===m.slot&&v.day===m.day&&!v.battle&&!v.resultG&&doorAt(v,m.slot)?.i===m.i&&now-m.at<EXPIRES);
  const center=(seed,r)=>.22+((Math.imul((seed^((r+1)*2654435761))>>>0,1597334677)>>>0)%1000)/1000*.56;
  const position=t=>1-Math.abs(1-2*((t%PERIOD)/PERIOD));
  const hit=(seed,r,t)=>Number.isFinite(t)&&t>=0&&t<ROUND&&Math.abs(position(t)-center(seed,r))<=WIDTH/2;
  const count=(seed,attempts)=>[0,1,2].reduce((n,r)=>n+Number(hit(seed,r,attempts[r])),0);
  function beginState(v,k,owner,d,id,seed,now){
    if(!valid(v,k,owner,d)||remains(v,d)||active(v,v.raid2345,now))return;
    v.raidCooldown2345=v.raidCooldown2345||{};
    v.raidCooldown2345[key(d)]=Number(v.day)+COOL;
    v.raid2345={id,slot:k,day:v.day,i:d.i,kind:d.service,seed,at:now,phase:'playing'};
    const s=v[k].matchStats2343;
    if(s)s.raids=(s.raids||0)+1;
    return v;
  }
  function finishState(v,k,owner,d,id,attempts,now){
    const m=v?.raid2345;
    if(!valid(v,k,owner,d)||!active(v,m,now)||m.id!==id||m.slot!==k||m.i!==d.i||!Array.isArray(attempts)||attempts.length!==3)return;
    const score=count(m.seed,attempts),p=v[k];
    if(score>=2){p.cash=(Number(p.cash)||0)+credits[score];if(p.matchStats2343)p.matchStats2343.raidWins=(p.matchStats2343.raidWins||0)+1;}
    if(score===0)police60(v,p,0);
    v.raid2345={...m,phase:'done',score,reward:credits[score],ended:now};
    return v;
  }
  let launchers=new Set(), pending=null, local=null, dlg=null, tv=null,tvToken='',tvTimer=0,raf=0,hideTimer=0;
  const node=(parent,tag,cls,txt)=>{const x=document.createElement(tag);x.className=cls;if(txt!==undefined)x.textContent=txt;parent.append(x);return x;};
  const hero=(v,k)=>heroes[v?.[k]?.hero]||labels[k]||'Игрок';
  const linked=(s)=>ref===s.target&&mySlot===s.slot&&uid===s.owner;
  function refresh(l,v=g){
    if(!l.root.isConnected){launchers.delete(l);return;}
    const left=remains(v,l.d);
    const reason=!ref||localCitySandbox?'Только в сетевой комнате':left?'Закрыто ещё '+left+' дн.':active(v,v?.raid2345,Date.now())?'Мини-игра уже идёт':pending?'Подключение…':!l.canStart()?'Подождите':!valid(v,mySlot,uid,l.d)?'Недоступно':'3 попытки · до 900 ¢';
    l.hint.textContent=reason;
    l.button.disabled=!!left||!ref||localCitySandbox||!!pending||!l.canStart()||!valid(v,mySlot,uid,l.d)||active(v,v?.raid2345,Date.now());
  }
  function attach(parent,d,canStart){
    if(!d||!eligible.has(d.service))return;
    const root=node(parent,'div','raid2345-launch');
    const button=node(root,'button','','ОГРАБИТЬ');button.type='button';
    const hint=node(root,'small','','');
    const l={root,button,hint,d,canStart};launchers.add(l);
    button.onclick=()=>start(l);refresh(l);
    return ()=>refresh(l);
  }
  function updateLaunchers(v){for(const l of launchers)refresh(l,v);}
  async function start(l){
    refresh(l);if(l.button.disabled)return;
    const rand=crypto.getRandomValues(new Uint32Array(4));
    const s=pending={slot:mySlot,owner:uid,target:ref,d:l.d,id:Array.from(rand).join('-'),seed:rand[0],begin:Date.now(),attempts:[],settling:false};
    updateLaunchers(g);
    try{
      const r=await gameTransaction2349(s.target,v=>linked(s)?window.match2343.mutate(v,x=>beginState(x,s.slot,s.owner,s.d,s.id,s.seed,s.begin)):undefined,undefined,false);
      if(pending!==s||!linked(s)){if(pending===s)pending=null;return;}
      if(!r.committed)throw Error('Заведение недоступно');
      pending=null;local=s;openGame(s);
    }catch(e){if(pending===s){pending=null;gameToast('Не удалось начать ограбление.');}}
    finally{updateLaunchers(g);}
  }
  function openGame(s){
    closeDialog();
    dlg=node(document.body,'dialog','raid2345-dialog');dlg.id='raid2345-dialog';dlg.setAttribute('aria-label','Ограбление');
    dlg.addEventListener('cancel',e=>e.preventDefault());
    const card=node(dlg,'div','raid2345-card');
    node(card,'small','raid2345-kicker',s.d.title.toUpperCase());
    node(card,'h2','','ОГРАБЛЕНИЕ');
    s.status=node(card,'div','raid2345-status','Попытка 1 / 3');
    s.dots=node(card,'div','raid2345-dots');
    for(let i=0;i<3;i++)node(s.dots,'span','','•');
    const bar=node(card,'div','raid2345-bar');bar.setAttribute('aria-label','Остановите белую полоску в зелёной зоне');
    s.zone=node(bar,'div','raid2345-zone');s.cursor=node(bar,'div','raid2345-cursor');
    const meter=node(card,'div','raid2345-meter');s.timer=node(meter,'i','');
    s.stop=node(card,'button','raid2345-stop','СТОП');s.stop.type='button';
    s.stop.onclick=()=>attempt(s,performance.now()-s.roundAt);
    s.tip=node(card,'p','raid2345-tip','Поймай белую полоску в зелёной зоне!');
    dlg.showModal();round(s);
  }
  function closeDialog(){cancelAnimationFrame(raf);clearTimeout(hideTimer);if(dlg){if(dlg.open)dlg.close();dlg.remove();dlg=null;}}
  function round(s){
    if(local!==s||s.settling)return;
    const r=s.attempts.length;
    s.roundAt=performance.now();
    s.status.textContent='Попытка '+(r+1)+' / 3';
    s.zone.style.left=(center(s.seed,r)-WIDTH/2)*100+'%';s.zone.style.width=WIDTH*100+'%';
    s.stop.disabled=false;s.stop.focus({preventScroll:true});
    function frame(t){
      if(local!==s||s.settling)return;
      const dt=Math.max(0,t-s.roundAt);
      s.cursor.style.left=position(dt)*100+'%';
      s.timer.style.transform='scaleX('+Math.max(0,1-dt/ROUND)+')';
      if(dt>=ROUND)attempt(s,-1);else raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);
  }
  function attempt(s,t){
    if(local!==s||s.settling||s.stop.disabled)return;
    cancelAnimationFrame(raf);s.stop.disabled=true;
    const r=s.attempts.length,val=t>=0&&t<ROUND?Math.round(t):-1,ok=hit(s.seed,r,val);
    s.attempts.push(val);s.dots.children[r].dataset.hit=String(ok);s.dots.children[r].textContent=ok?'✓':'×';
    s.tip.textContent=ok?'Попал!':'Мимо!';
    if(s.attempts.length===3){settle(s);return;}
    hideTimer=setTimeout(()=>round(s),220);
  }
  async function settle(s){
    if(local!==s||s.settling)return;
    s.settling=true;s.status.textContent='Результат…';s.stop.disabled=true;
    const end=Date.now();
    try{
      const r=await gameTransaction2349(s.target,v=>linked(s)?window.match2343.mutate(v,x=>finishState(x,s.slot,s.owner,s.d,s.id,s.attempts,end)):undefined,undefined,false);
      if(local!==s)return;
      if(!r.committed)throw Error('Результат не подтверждён');
      present(s,r.snapshot.val().raid2345);
    }catch(e){if(local===s){s.status.textContent='Результат не подтверждён';s.tip.textContent='Награда не начислена.';s.stop.textContent='ЗАКРЫТЬ';s.stop.disabled=false;s.stop.onclick=()=>leaveLocal(s);}}
  }
  function present(s,m){
    if(s.presented)return;s.presented=true;s.settling=true;cancelAnimationFrame(raf);clearTimeout(hideTimer);s.status.textContent=results[m.score];
    s.tip.textContent=m.reward?'+'+m.reward+' ¢ · '+m.score+' / 3 попаданий':m.score+' / 3 попаданий';
    s.stop.textContent='ПРОДОЛЖИТЬ';s.stop.disabled=false;s.stop.onclick=()=>leaveLocal(s);
    hideTimer=setTimeout(()=>leaveLocal(s),2500);
  }
  function leaveLocal(s){
    if(local!==s)return;
    local=null;closeDialog();
    const m=g?.raid2345;
    if(m?.id===s.id&&m.phase==='done'){
      // Close the underlying venue, which also ends its TV visit/heartbeat.
      if(['store235','bar','casino232'].includes(panel)&&$('modal').open)$('modal').close();
      if(g.turn===mySlot&&g[mySlot]?.police&&!g.battle&&!g.resultG&&!$('modal').open)policeMenu60();
    }
    updateLaunchers(g);
  }
  function hideTV(){clearTimeout(tvTimer);tv?.remove();tv=null;}
  function showTV(v,m){
    const token=m.id+'/'+m.phase;
    if(tvToken===token)return;
    tvToken=token;hideTV();
    tv=node(document.body,'div','raid2345-tv');
    const card=node(tv,'section','raid2345-tv-card');
    const d=window.serviceDoors234?.find(x=>x.i===m.i);
    node(card,'small','raid2345-kicker',hero(v,m.slot)+' · '+(d?.title||'Заведение'));
    node(card,'strong','raid2345-tv-title',m.phase==='done'?results[m.score]:'ОГРАБЛЕНИЕ');
    node(card,'div','raid2345-tv-quote',(names[m.kind]||'Хозяин')+': «'+(m.phase==='done'?quotes[m.score]:'Да вы издеваетесь?!')+'»');
    if(m.phase==='done')node(card,'div','raid2345-tv-reward',m.reward?'+'+m.reward+' ¢':m.score+' / 3 попаданий');
    else node(card,'div','raid2345-tv-pulse','Мини-игра на контроллере…');
    tvTimer=setTimeout(hideTV,m.phase==='done'?2800:Math.max(100,EXPIRES-(Date.now()-m.at)));
  }
  function sync(v){
    updateLaunchers(v);
    if(!v?.started)tvToken='';
    const m=v?.raid2345, now=Date.now();
    if(local){
      if(!v?.started||v.resultG||v.battle||v.turn!==local.slot||!linked(local)||m?.id!==local.id){local=null;closeDialog();}
      else if(m.phase==='done'){present(local,m);}
    }
    if(!mySlot&&(active(v,m,now)||(m?.phase==='done'&&!v?.resultG&&v.day===m.day&&v.turn===m.slot&&now-m.ended<3500)))showTV(v,m);
    else hideTV();
    return !!local||!!pending;
  }
  function reset(){pending=null;local=null;closeDialog();hideTV();tvToken='';launchers.clear();}
  return {attach,sync,reset,rules:{beginState,finishState,remains,active,hit,count,center,position,credits}};
})();
window.modules230.add('raid');
