// 2.3.49: a saved game is its original live Firebase room, not a duplicate snapshot.
// Local storage contains only resumable shortcuts. Gameplay is authoritative in games20.
(() => {
  'use strict';
  const KEY='elizSavedRooms2349',LIMIT=24,roomRX=/^[a-f0-9]{32}$/;
  const paused=v=>v?.save2349?.paused===true;
  const authorized=(v,who)=>!!(v&&typeof who==='string'&&who&&(v.owner===who||v.host===who));
  const actualRoom=v=>!!(v?.cityMap257==='city56'&&v.blue);
  const revision=v=>Math.max(0,Math.floor(Number(v?.save2349?.revision)||0));
  const finite=n=>Number.isFinite(n)?n:0;
  function changeState(v,who,want,now,expected){
    if(!actualRoom(v)||!authorized(v,who)||!v.started||v.resultG||!Number.isFinite(now)||revision(v)!==expected)return;
    if(paused(v)===want)return; // no duplicate pause/resume or revision advance
    const old=v.save2349||{},data={revision:revision(v)+1,paused:want,changedAt:now};
    if(want){
      // The short timed raid cannot be resumed midway; never consume or refund its result on pause.
      const raid=v.raid2345;
      if(raid?.phase==='playing'&&v.turn===raid.slot&&v.day===raid.day&&!v.battle&&Number.isFinite(raid.at)&&now-raid.at<35000&&now-raid.at>=-30000)return;
      data.pausedAt=now;
      data.pausedTotal=finite(old.pausedTotal);
      // Only ephemeral venue scene/presence markers are cleared. All economy, stock,
      // cooldowns, armies, combat turns, inventory and map discovery stay unchanged.
      for(const f of ['barVisit231','visit232','clinicVisit233','shopVisit235','shelterVisit2318'])delete v[f];
    }else{
      const dt=Number.isFinite(old.pausedAt)?Math.max(0,now-old.pausedAt):0;
      // Turn and final time statistics exclude a deliberate overnight pause.
      data.pausedTotal=finite(old.pausedTotal)+dt;
      if(v.match2343){
        if(Number.isFinite(v.match2343.turnAt))v.match2343.turnAt+=dt;
        v.match2343.pausedMs=finite(v.match2343.pausedMs)+dt;
      }
    }
    v.save2349=data;return v;
  }
  function extractId(raw){
    const val=String(raw||'').trim().toLowerCase();
    if(roomRX.test(val))return val;
    try{
      const url=new URL(val);
      if(!['http:','https:','file:'].includes(url.protocol))return null;
      const id=url.searchParams.get('room')||url.searchParams.get('invite');
      return roomRX.test(String(id||''))?id:null;
    }catch(_){return null;}
  }
  function status(v){return v.resultG?'finished':paused(v)?'paused':v.started?'active':'lobby';}
  let memory=[],storageOK=true,scopeKey=KEY,lastWrite=0,lastSignature='',busy=false,epoch=0,ui=null,pausedKey='',missingKey='';
  function sanitize(list){
    if(!Array.isArray(list))return [];
    const seen=new Set(),out=[];
    for(const x of list){
      if(!x||!roomRX.test(String(x.id||''))||seen.has(x.id))continue;
      seen.add(x.id);
      out.push({id:x.id,at:Math.max(0,finite(x.at)),state:['active','paused','finished','lobby','unknown','missing'].includes(x.state)?x.state:'unknown',
        code:/^\d{6}$/.test(String(x.code||''))?String(x.code):'',
        day:Math.max(0,Math.floor(finite(x.day))),round:Math.max(0,Math.floor(finite(x.round))),
        count:Math.max(0,Math.min(8,Math.floor(finite(x.count)))),
        slot:typeof x.slot==='string'?x.slot.slice(0,12):'',hero:typeof x.hero==='string'?x.hero.slice(0,40):'',
        controller:x.controller===true,display:x.display===true,
        lastRole:x.lastRole==='controller'?'controller':'display'});
    }
    return out.sort((a,b)=>b.at-a.at).slice(0,LIMIT);
  }
  function scope(){
    const id=window.accounts2350?.scope();
    const next=id?KEY+':'+id:KEY;
    if(next!==scopeKey){scopeKey=next;memory=[];storageOK=true;}
    // The old unscoped list is assigned only to the first restored identity on
    // this browser. It is not copied on an account switch.
    if(id){
      try{
        const previous=localStorage.getItem(KEY);
        const legacy=localStorage.getItem('neonLastRoom');
        if(localStorage.getItem(scopeKey)===null){
          if(previous!==null)localStorage.setItem(scopeKey,previous);
          else if(roomRX.test(String(legacy||'')))localStorage.setItem(scopeKey,JSON.stringify([{id:legacy,at:0,state:'unknown',controller:true,lastRole:'controller'}]));
        }
        localStorage.removeItem(KEY);localStorage.removeItem('neonLastRoom');
      }catch(_){}
    }
    return scopeKey;
  }
  function list(){
    scope();
    if(!storageOK)return memory.slice();
    try{
      const raw=localStorage.getItem(scopeKey);
      if(raw!==null)memory=sanitize(JSON.parse(raw));
      else {
        // Compatibility with the previous one-entry "Continue" button.
        const id=localStorage.getItem('neonLastRoom');
        if(scopeKey===KEY&&roomRX.test(String(id||''))&&!memory.some(x=>x.id===id))memory=sanitize([{id,at:0,state:'unknown',controller:true,lastRole:'controller'},...memory]);
      }
    }catch(_){storageOK=false;}
    return memory.slice();
  }
  function store(entries){
    scope();memory=sanitize(entries);
    try{localStorage.setItem(scopeKey,JSON.stringify(memory));storageOK=true;}catch(_){storageOK=false;}
    return memory.slice();
  }
  function remove(id){
    store(list().filter(x=>x.id!==id));
    window.accounts2350?.removeRoom(id);
    // Do not resurrect a manually removed legacy shortcut. Never delete the room.
    try{if(localStorage.getItem('neonLastRoom')===id)localStorage.removeItem('neonLastRoom');}catch(_){}
  }
  function record(v,id,role,slot,now=Date.now()){
    if(!actualRoom(v)||!roomRX.test(String(id||'')))return null;
    const entries=list(),old=entries.find(x=>x.id===id)||{};
    const controller=role==='controller';
    const item={id,at:now,state:status(v),code:v.roomCode2330,day:v.day,round:v.battle?.round||0,
      count:Object.keys(v.members||{}).length,slot:controller?slot:old.slot,
      hero:controller?(heroes[v[slot]?.hero]||''):old.hero,
      controller:controller||old.controller===true,display:!controller||old.display===true,lastRole:role};
    const clean=store([item,...entries.filter(x=>x.id!==id)]).find(x=>x.id===id);
    window.accounts2350?.recordRoom(v,clean);
    return clean;
  }
  function markMissing(id){
    if(!roomRX.test(String(id||'')))return;
    const entries=list(),old=entries.find(x=>x.id===id);
    if(old)store([{...old,state:'missing',at:Date.now()},...entries.filter(x=>x.id!==id)]);
  }
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
  const button=(text,action,cls='')=>{const b=el('button',cls,text);b.type='button';b.onclick=action;return b;};
  function initialize(){
    if(ui)return ui;
    const dialog=el('dialog','save49-dialog');dialog.id='savedRooms2349';dialog.setAttribute('aria-labelledby','save49-title');
    const head=el('header','save49-head'),title=el('h2','','МОИ ПАРТИИ');title.id='save49-title';
    const close=button('×',()=>dialog.close(),'save49-close');close.setAttribute('aria-label','Закрыть');head.append(title,close);
    const content=el('div','save49-content'),msg=el('div','save49-msg');msg.setAttribute('role','status');
    dialog.append(head,content,msg);
    const hold=el('dialog','save49-dialog save49-hold');hold.id='savePause2349';hold.setAttribute('aria-labelledby','save49-hold-title');
    hold.addEventListener('cancel',e=>e.preventDefault());
    const hd=el('h2','','ПАРТИЯ НА ПАУЗЕ');hd.id='save49-hold-title';
    const htxt=el('p','save49-summary'),ha=el('div','save49-actions'),hm=el('div','save49-msg');hm.setAttribute('role','status');
    hold.append(el('div','save49-kicker','ELIZARIS'),hd,htxt,ha,hm);
    const tvButton=button('Партия',openCurrent,'save49-tv-button');tvButton.id='save49-tv';
    tvButton.hidden=true;tvButton.setAttribute('aria-haspopup','dialog');
    const cityButton=button('Партия / сохранение',openCurrent,'save49-city-button');cityButton.hidden=true;
    const battleButton=button('Партия',openCurrent,'save49-battle-button');battleButton.hidden=true;
    battleButton.setAttribute('aria-label','Партия и сохранение');
    document.body.append(dialog,hold);
    $('screen')?.querySelector(':scope > div:first-child')?.append(tvButton);
    $('citySettings200')?.append(cityButton);
    $('battlepad')?.append(battleButton);
    ui={dialog,title,content,msg,hold,hd,htxt,ha,hm,tvButton,cityButton,battleButton};
    return ui;
  }
  const stateName={active:'Идёт игра',paused:'На паузе',finished:'Завершена',lobby:'Лобби',unknown:'Последняя комната',missing:'Недоступна'};
  function detail(x){
    const parts=[stateName[x.state]||'Партия'];
    if(x.day)parts.push('день '+x.day);
    if(x.round)parts.push('бой · раунд '+x.round);
    if(x.count)parts.push(x.count+' гер.');
    if(x.hero)parts.push(x.hero);
    return parts.join(' · ');
  }
  const stamp=t=>t?new Date(t).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
  function goHome(){
    detachRoom230();
    const url=new URL(location.href);url.search='';url.hash='';location.assign(url.href);
  }
  function copied(id,display,msg){
    const link=window.invites2330?.roomUrl(id,display);
    if(!link)return;
    const fallback=()=>{
      const input=el('input','save49-link');input.type='text';input.readOnly=true;input.value=link;
      msg.replaceChildren(el('span','','Скопируйте ссылку:'),input);input.focus();input.select();
    };
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(link).then(()=>{msg.textContent='Ссылка скопирована.';}).catch(fallback);
    else fallback();
  }
  async function openRoom(id,role){
    if(joining||creatingRoom||!roomRX.test(String(id||'')))return false;
    const u=initialize();if(u.dialog.open)u.dialog.close();
    if(role==='controller'){
      phone();$('code').value=id;
      return !!(await connect());
    }
    return !!(await window.invites2330?.watch(id));
  }
  function openList(){
    const u=initialize();if(joining||creatingRoom||paused(g)&&ref)return;
    u.title.textContent='СОХРАНЁННЫЕ ПАРТИИ';u.content.replaceChildren();u.msg.textContent='';
    const local=list();
    const entries=window.accounts2350?(window.accounts2350.catalog().reduce(window.accounts2350.merge,local)):local;
    window.accounts2350?.appendCatalogControls(u.content,openList);
    u.content.append(el('p','save49-intro','Открывается актуальное состояние комнаты. Код из 6 цифр может истечь — сохранённая ссылка остаётся полной.'));
    if(!entries.length)u.content.append(el('p','save49-empty','Пока нет сохранённых комнат. Создай игру или подключись к друзьям.'));
    for(const x of entries){
      const card=el('article','save49-entry'),top=el('div','save49-entry-head');
      const label=el('strong','',x.code?'Комната '+x.code:'Комната · '+x.id.slice(0,6).toUpperCase());
      const time=el('small','',stamp(x.at));top.append(label,time);
      const line=el('p','',detail(x));line.className='save49-meta';
      const actions=el('div','save49-actions');
      if(x.controller){
        actions.append(button('Продолжить игроком',()=>openRoom(x.id,'controller'),'save49-primary'));
        actions.append(button('Открыть экран',()=>openRoom(x.id,'display')));
      }else actions.append(button('Открыть экран',()=>openRoom(x.id,'display'),'save49-primary'));
      actions.append(button('Ссылка на экран',()=>copied(x.id,true,u.msg)));
      actions.append(button('Убрать из списка',()=>{remove(x.id);openList();},'save49-subtle'));
      card.append(top,line,actions);u.content.append(card);
    }
    const manual=el('section','save49-manual'),input=el('input','save49-link');input.type='text';input.placeholder='Код или полная ссылка';input.setAttribute('aria-label','Код или ссылка комнаты');
    const row=el('div','save49-actions');
    row.append(button('Подключить контроллер',()=>{
      const raw=input.value.trim();if(!raw){u.msg.textContent='Введите код или ссылку.';return;}
      if(u.dialog.open)u.dialog.close();phone();$('code').value=extractId(raw)||raw;connect();
    }),button('Открыть экран',()=>{const id=extractId(input.value);if(id)openRoom(id,'display');else u.msg.textContent='Для экрана нужна полная ссылка или ID комнаты.';}));
    manual.append(el('strong','','Другая комната'),input,row);u.content.append(manual);
    u.content.append(el('p','save49-intro','На другом устройстве войди в тот же аккаунт, чтобы занять своего прежнего героя. Ссылка на экран позволяет наблюдать за партией без занятия игрового места.'));
    if(!storageOK)u.msg.textContent='Браузер не сохраняет список на устройстве. Используй полные ссылки.';
    if(!u.dialog.open)u.dialog.showModal();
  }
  async function serverNow(){
    try{
      const snap=await timed265(db.ref('.info/serverTimeOffset').once('value'),'Время сервера',6000);
      return Date.now()+finite(Number(snap.val()));
    }catch(_){return Date.now();}
  }
  async function setPause(want,leave=false){
    const target=ref,state=g,who=uid;
    if(busy||!target||!authorized(state,who)||!state?.started||state.resultG||paused(state)===want)return false;
    const u=initialize(),e=epoch,expected=revision(state);busy=true;
    const notice=want?u.msg:u.hm;
    notice.textContent=want?'Сохраняем и останавливаем комнату…':'Продолжаем партию…';
    const activeButtons=[...u.dialog.querySelectorAll('button'),...u.hold.querySelectorAll('button')];activeButtons.forEach(b=>b.disabled=true);
    try{
      const now=await serverNow();
      if(ref!==target||epoch!==e||uid!==who)return false;
      const r=await timed265(target.transaction(v=>{
        if(ref!==target||epoch!==e||uid!==who)return;
        return changeState(v,who,want,now,expected);
      },undefined,false),'Сохранение партии');
      if(ref!==target||epoch!==e)return false;
      const result=r.snapshot?.val();
      if(!r.committed||!result||paused(result)!==want)throw Error(want?'Не удалось поставить на паузу. Завершите ограбление, если оно идёт, или обновите комнату.':'Партия изменилась. Повторите попытку.');
      record(result,target.key,mySlot?'controller':'display',mySlot,Date.now());
      if(leave){await window.accounts2350?.flush();goHome();return true;}
      return true;
    }catch(err){
      if(ref===target&&epoch===e){const visible=u.hold.open?u.hm:u.msg;visible.textContent=err.message||'Нет подтверждения сервера. Повторите после подключения.';}
      return false;
    }finally{
      if(epoch===e){busy=false;activeButtons.forEach(b=>b.disabled=false);}
    }
  }
  function openCurrent(){
    const u=initialize();
    if(!g||!ref||!actualRoom(g)||localCitySandbox||localBattleSandbox)return;
    if(paused(g)){showHold(g);return;}
    u.title.textContent='ПАРТИЯ';u.content.replaceChildren();u.msg.textContent='';
    const id=ref.key;
    u.content.append(el('p','save49-summary',(g.started?'День '+g.day:'Лобби')+(g.battle?' · Бой, раунд '+g.battle.round:'')));
    u.content.append(el('p','save49-intro','Прогресс автоматически остаётся в этой комнате после каждого подтверждённого действия.'));
    const actions=el('div','save49-actions save49-vertical');
    if(authorized(g,uid)&&g.started&&!g.resultG){
      actions.append(button('Сохранить и выйти',()=>setPause(true,true),'save49-primary'));
      actions.append(button('Поставить на паузу',()=>setPause(true,false)));
      u.content.append(el('p','save49-intro','Пауза остановит игру у всех участников. Продолжить её может хозяин или создатель комнаты.'));
    }else{
      actions.append(button('Выйти в меню',goHome,'save49-primary'));
      u.content.append(el('p','save49-intro',g.resultG?'Результат останется в комнате.':'Выход с этого устройства не останавливает других игроков.'));
    }
    actions.append(button('Ссылка на экран',()=>copied(id,true,u.msg)));
    actions.append(button('Ссылка для контроллера',()=>copied(id,false,u.msg)));
    u.content.append(actions);if(!u.dialog.open)u.dialog.showModal();
  }
  function closePlayUI(){
    // Reset ephemeral local venue/overlay timers, NEVER detach the subscription.
    for(const x of [window.bars231,window.club232,window.clinic233,window.shops235,window.shelters2318,window.barks2326,window.raid2345,window.chat2328,window.escort2328])x?.reset?.();
    window.resetTaxi236?.();
    if($('modal')?.open)$('modal').close();
    panel='';selectedReserve=-1;
    if($('citySettings200'))$('citySettings200').open=false;
  }
  function showHold(v){
    const u=initialize(),k=[ref?.key,revision(v),authorized(v,uid),v.day,v.battle?.round].join('|');
    if(pausedKey!==k||!u.hold.open){
      pausedKey=k;
      if(u.dialog.open)u.dialog.close();
      closePlayUI();
      // In case a game panel was opened immediately before the pause arrived.
      for(const d of document.querySelectorAll('dialog[open]'))if(d!==u.hold)try{d.close();}catch(_){}
      u.hd.textContent='ПАРТИЯ НА ПАУЗЕ';u.htxt.textContent='День '+v.day+(v.battle?' · Бой, раунд '+v.battle.round:'')+' · Прогресс сохранён в комнате.';
      u.ha.replaceChildren();u.hm.textContent='';
      if(authorized(v,uid))u.ha.append(button('Продолжить партию',()=>setPause(false,false),'save49-primary'));
      else u.ha.append(el('p','save49-intro','Ожидаем хозяина комнаты.'));
      u.ha.append(button('Выйти в меню',goHome));u.ha.append(button('Ссылка на экран',()=>copied(ref?.key,true,u.hm)));
      if(!u.hold.open)u.hold.showModal();
    }
  }
  function showMissing(){
    const id=ref?.key;if(!roomRX.test(String(id||'')))return;
    if(missingKey===id)return;missingKey=id;markMissing(id);
    const u=initialize();closePlayUI();
    if(u.dialog.open)u.dialog.close();
    u.hd.textContent='КОМНАТА НЕДОСТУПНА';u.htxt.textContent='Сервер не вернул данные этой комнаты. Сохранённая ссылка остаётся в списке.';
    u.ha.replaceChildren(button('Выйти в меню',goHome,'save49-primary'));
    u.hm.textContent='';if(!u.hold.open)u.hold.showModal();
  }
  function sync(v){
    const u=initialize(),id=ref?.key,real=!!(!localCitySandbox&&!localBattleSandbox&&actualRoom(v)&&roomRX.test(String(id||'')));
    u.tvButton.hidden=!real||!!v.resultG;u.cityButton.hidden=!real||!!v.resultG||!mySlot;u.battleButton.hidden=!real||!!v.resultG||!mySlot||!v.battle;
    if(!real){if(!v&&ref&&!localBattleSandbox&&!localCitySandbox)showMissing();return false;}
    const role=mySlot?'controller':'display',slot=mySlot;
    const sign=[id,role,slot,v.day,v.battle?.round,status(v),revision(v),v.roomCode2330,v[slot]?.hero,Object.keys(v.members||{}).length].join('|');
    const at=Date.now();
    if(sign!==lastSignature||at-lastWrite>30000){
      record(v,id,role,slot,at);lastSignature=sign;lastWrite=at;
    }
    missingKey='';
    if(!v.started&&mySlot&&$('lobby')&&!$('lobby').querySelector('.save49-lobby-button')){
      const b=button('Партия / выход',openCurrent,'save49-lobby-button');$('lobby').append(b);
    }
    if(paused(v)){showHold(v);return true;}
    if(u.hold.open)u.hold.close();pausedKey='';
    return false;
  }
  function reset(){
    epoch++;busy=false;lastWrite=0;lastSignature='';pausedKey='';missingKey='';
    if(ui){if(ui.hold.open)ui.hold.close();if(ui.dialog.open)ui.dialog.close();ui.tvButton.hidden=true;ui.cityButton.hidden=true;ui.battleButton.hidden=true;}
  }
  window.saved2349={paused,authorized,revision,changeState,extractId,list,sanitize,remove,record,markMissing,openList,openCurrent,openRoom,setPause,sync,reset};
  // Replace the previous one-room localStorage shortcut without touching the home layout.
  elizContinue=function(){return window.accounts2350?window.accounts2350.openSaves():openList();};
  window.modules230.add('saves2349');
})();
