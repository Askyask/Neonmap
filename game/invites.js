/* Share one Firebase room across many physical displays. Opening a display
   link observes existing state, without taking a player seat or creating a room. */
(() => {
  'use strict';
  const roomPattern = /^[a-f0-9]{32}$/;
  let remoteTarget = null;
  const roomId = () => roomPattern.test(String(ref?.key || '')) ? ref.key : null;
  function roomUrl(id,display=true) {
    if(!roomPattern.test(String(id || ''))) return null;
    const url = new URL(location.href);
    url.search = ''; url.hash = '';
    url.searchParams.set(display ? 'invite' : 'room',id);
    return url.href;
  }
  function el(tag,cls,text) {
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!=null)node.textContent=text;
    return node;
  }
  function fallback(link,box) {
    const input=el('input','invite2330-link'); input.type='text';input.readOnly=true;input.value=link;
    input.setAttribute('aria-label','Ссылка-приглашение');
    box.replaceChildren(input);box.hidden=false;
    input.focus();input.select();
    try{input.setSelectionRange(0,input.value.length);}catch(e){}
  }
  async function copy(button,box) {
    const link=roomUrl(roomId());
    if(!link)return;
    let copied=false;
    try {
      if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(link);copied=true;}
    }catch(e){}
    if(!copied){
      const tmp=el('textarea','invite2330-copy');tmp.value=link;tmp.setAttribute('readonly','');
      document.body.append(tmp);
      try{tmp.select();copied=!!document.execCommand?.('copy');}catch(e){}
      tmp.remove();
    }
    if(copied){
      box.replaceChildren(el('span','invite2330-confirm','Ссылка скопирована'));box.hidden=false;
      if(button.isConnected!==false)button.focus();
      gameToast('Ссылка на игровой экран скопирована');
    } else fallback(link,box);
  }
  function invitationBlock() {
    const section=el('section','invite2330');
    const button=el('button','invite2330-button','Пригласить');button.type='button';
    const status=el('div','invite2330-status');status.hidden=true;status.setAttribute('role','status');
    button.addEventListener('click',()=>copy(button,status));
    section.append(button,status);
    return section;
  }
  function appendLobby(parent) {
    if(!roomId() || !g || g.started || !mySlot)return;
    const block=invitationBlock();
    if(g.controllerMode==='single'){
      block.append(el('small','invite2330-help','Один контроллер: по ссылке можно смотреть игру. Для отдельных игроков переключитесь на несколько контроллеров.'));
      if((g.host||g.owner)===uid && Object.keys(g.members||{}).length===1){
        const change=el('button','invite2330-switch','Несколько контроллеров');change.type='button';
        change.addEventListener('click',()=>lobbyChange(v=>{
          if((v.host||v.owner)!==uid || v.controllerMode!=='single' || Object.keys(v.members||{}).length!==1)return v;
          v.controllerMode='multi';v.limit=Math.max(2,Number(v.limit)||2);return v;
        }));
        block.append(change);
      }
    }
    parent.append(block);
  }
  function pairUI(id) {
    const pair=$('pair');
    if(!pair)return;
    const existing=$('invite2330-pair');
    existing?.remove();
    const block=invitationBlock();block.id='invite2330-pair';
    const controllerLink=el('a','invite2330-controller','Играть на этом устройстве');
    controllerLink.href=roomUrl(id,false);
    const occupancy=el('div','invite2331-seats');occupancy.id='invite2331-seats';
    occupancy.setAttribute('role','status');
    const help=el('small','invite2330-help','Для второго экрана отправьте приглашение. Для игры с телефона отсканируйте QR-код.');
    block.append(occupancy,controllerLink,help);pair.append(block);
  }
  function syncPair(v) {
    const node=$('invite2331-seats');
    if(!node || !v)return;
    const count=slots.filter(k=>!!v.members?.[k]).length;
    const limit=v.controllerMode==='single'?1:Math.max(1,Math.min(slots.length,Number(v.limit)||2));
    node.textContent=v.started?'ИГРА ИДЁТ':(v.controllerMode==='single'?'Контроллеры: ':'Игроки: ')+count+' / '+limit;
    const button=$('invite2330-pair')?.querySelector('.invite2330-controller');
    if(button)button.textContent=v.controllerMode==='single'&&count?'Подключить свой контроллер повторно':'Играть на этом устройстве';
  }
  function qrFor(id,target) {
    const url=roomUrl(id,false);
    const qr=$('qr');qr.textContent='Готовим QR…';qr.style.color='black';
    timed265(loadOnlineScript(qrScript),'QR',8000).then(()=>{
      if(ref!==target || mySlot)return;
      qr.textContent='';new QRCode(qr,{text:url,width:180,height:180});
    }).catch(()=>{
      if(ref===target && !mySlot)qr.textContent='Откройте ссылку «Играть на этом устройстве»';
    });
  }
  function showDisplay(target,state,id) {
    detachRoom230();
    ref=target;g=state;mySlot=null;remoteTarget=target;
    document.body.classList.remove('pc-direct','pc-direct-lobby');
    document.body.classList.add('tv-display');
    const pad=$('pad');pad.hidden=true;pad.setAttribute('aria-hidden','true');
    for(const [k,v] of [['display','none'],['visibility','hidden'],['opacity','0'],['pointer-events','none']]) pad.style.setProperty(k,v,'important');
    $('lobby').hidden=true;$('home').style.display='none';$('screen').style.display='block';
    const code=/^\d{6}$/.test(String(state.roomCode2330||''))?String(state.roomCode2330):'';
    $('room').textContent=code?'Код: '+code:'Удалённый экран';
    $('short').textContent=code||'КОМНАТА';
    $('pair').style.display=state.started?'none':'block';
    pairUI(id);
    if(!state.started)qrFor(id,target);
    listen();
  }
  async function watch(id) {
    if(!window.cityReady265 || joining || creatingRoom)return false;
    if(!roomPattern.test(String(id||''))){
      $('status').textContent='Некорректная ссылка на комнату.';return false;
    }
    joining=true;stage265('Подключение к экрану комнаты…');
    try{
      await getOnline();
      const target=db.ref('games20/'+id);
      const state=(await timed265(target.once('value'),'Поиск комнаты')).val();
      if(!state || state.cityMap257!=='city56' || !state.blue)throw Error('Комната не найдена. Попросите новое приглашение.');
      showDisplay(target,state,id);
      return true;
    }catch(error){
      $('status').textContent=error.message;
      // Home remains available if a stale invitation cannot be opened.
      const retry=el('button','invite2330-switch','Повторить подключение');
      retry.type='button';retry.addEventListener('click',()=>{retry.remove();watch(id);});
      const status=$('status');status.append(retry);
      return false;
    }finally{joining=false;stage265('');}
  }
  window.invites2330={watch,roomUrl,roomId,appendLobby,pairUI,syncPair,isRemoteDisplay:()=>!!remoteTarget&&ref===remoteTarget&&!mySlot};
  window.modules230.add('invites');
})();
