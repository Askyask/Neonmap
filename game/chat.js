/* ELIZARIS room chat: only the existing room, no separate service. */
(() => {
  'use strict';
  const LIMIT = 50, MAX = 240, WAIT = 1400;
  const palette = {blue:'#79dfff', red:'#ff8b95', green:'#8bf0ad', purple:'#d5a0ff'};
  let ui, target = null, seen = null, unread = 0, lastRendered = '', pending = false, epoch = 0, toastTimer;
  let list = [];
  const clean = value => Array.from(String(value ?? '').replace(/[\r\n\t]+/g,' ').trim()).slice(0,MAX).join('');
  const players = v => Object.values(v?.chat2328?.messages || {}).filter(m =>
    m && Number.isSafeInteger(m.id) && m.id > 0 && Object.prototype.hasOwnProperty.call(palette,m.slot) &&
    typeof m.text === 'string' && typeof m.name === 'string'
  ).sort((a,b)=>a.id-b.id).slice(-LIMIT);
  const news = v => Object.values(v?.cityNews2329 || {}).filter(m =>
    m && Number.isSafeInteger(m.id) && m.id > 0 && Number.isInteger(m.kind) &&
    !!cityNewsInfo2329[m.kind] && ['start','end'].includes(m.phase) &&
    Number.isInteger(m.day) && Number.isInteger(m.until)
  ).sort((a,b)=>a.id-b.id).slice(-20).map(m=>{
    const info=cityNewsInfo2329[m.kind];
    return {...m,system:true,name:'NEON FM',text:m.phase==='start' ?
      (info.districtName?info.districtName+' · ':'Город · ')+info.title + ' — ' + info.effect + ' До дня ' + m.until + '.' :
       (info.districtName?info.districtName+' · ':'Город · ')+'Событие «' + info.title + '» завершилось.'};
  });
  const history = v => players(v).concat(news(v)).sort((a,b)=>a.id-b.id);
  const activeNews = v => cityActiveList2346(v);
  const valid = (v, actor, actorUid) => !!(v?.started && v.save2349?.paused!==true && actorUid && Object.prototype.hasOwnProperty.call(palette,actor) &&
    v.members?.[actor] === actorUid && v[actor]);
  const playerName = (v, actor) => (heroes[v[actor]?.hero] || labels[actor]) + ' · ' + labels[actor];
  function make(tag, cls, content) {
    const e = document.createElement(tag);
    if(cls) e.className = cls;
    if(content != null) e.textContent = content;
    return e;
  }
  function initialize() {
    if(ui) return ui;
    const launcher = make('button','chat2328-toggle','Чат');
    launcher.id = 'chat2328-toggle'; launcher.type = 'button'; launcher.hidden = true;
    launcher.setAttribute('aria-label','Общий чат и новости комнаты');
    launcher.setAttribute('aria-haspopup','dialog');
    const pcLauncher = make('button','chat2328-pc-toggle','Чат');
    pcLauncher.type = 'button'; pcLauncher.hidden = true;
    pcLauncher.setAttribute('aria-haspopup','dialog');
    const battleLauncher = make('button','chat2328-battle-toggle','Чат');
    battleLauncher.type = 'button'; battleLauncher.hidden = true;
    battleLauncher.setAttribute('aria-haspopup','dialog');
    const modalLauncher = make('button','chat2328-modal-toggle','Чат');
    modalLauncher.type = 'button'; modalLauncher.hidden = true;
    modalLauncher.setAttribute('aria-haspopup','dialog');
    const dialog = make('dialog','chat2328-dialog'); dialog.id = 'chat2328-dialog';
    dialog.setAttribute('aria-labelledby','chat2328-title');
    const header = make('header','chat2328-header');
    const heading = make('strong','','ЧАТ / НОВОСТИ'); heading.id = 'chat2328-title';
    const close = make('button','chat2328-close','×'); close.type = 'button'; close.setAttribute('aria-label','Закрыть чат');
    header.append(heading,close);
    const identity = make('div','chat2328-identity');
    const active = make('section','chat2329-pinned');
    active.hidden = true;
    active.setAttribute('aria-label','Активные городские и районные события');
    const activeTitle=make('strong','chat2329-pinned-title');
    const activeText=make('div','chat2329-pinned-text');
    active.append(activeTitle,activeText);
    const log = make('div','chat2328-log'); log.setAttribute('role','log'); log.setAttribute('aria-label','Сообщения комнаты');
    const form = make('form','chat2328-form');
    const input = make('input','chat2328-input'); input.type = 'text'; input.placeholder = 'Сообщение…';
    input.maxLength = MAX * 2; input.autocomplete = 'off'; input.setAttribute('aria-label','Сообщение');
    const send = make('button','chat2328-send','Отправить'); send.type = 'submit';
    const status = make('div','chat2328-status'); status.setAttribute('role','status');
    form.append(input,send);
    dialog.append(header,identity,active,log,form,status);
    const toast = make('aside','chat2328-toast'); toast.hidden = true; toast.setAttribute('aria-live','polite');
    const toastName = make('strong'), toastText = make('span'); toast.append(toastName,toastText);
    document.body.append(pcLauncher,dialog,toast);
    document.getElementById('pad')?.querySelector('.menu')?.append(launcher);
    document.getElementById('battlepad')?.append(battleLauncher);
    document.getElementById('modal')?.append(modalLauncher);
    ui = {launcher,pcLauncher,battleLauncher,modalLauncher,dialog,identity,active,activeTitle,activeText,log,input,send,status,toast,toastName,toastText};
    const open = () => {
      if(launcher.hidden || dialog.open) return;
      unread = 0; badge(); render(true);
      dialog.showModal();
      close.focus();
      log.scrollTop = log.scrollHeight;
    };
    launcher.addEventListener('click',open); battleLauncher.addEventListener('click',open); pcLauncher.addEventListener('click',open); modalLauncher.addEventListener('click',open);
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{unread=0;badge();});
    input.addEventListener('input',()=>{
      if(Array.from(input.value).length > MAX) input.value = Array.from(input.value).slice(0,MAX).join('');
      setSend();
    });
    form.addEventListener('submit',e=>{e.preventDefault(); submit();});
    return ui;
  }
  function badge() {
    if(!ui) return;
    const title = 'Чат' + (unread ? ' · ' + (unread > 99 ? '99+' : unread) : '');
    const fmTitle = 'Чат/FM' + (unread ? ' · ' + (unread > 99 ? '99+' : unread) : '');
    ui.launcher.textContent = fmTitle; ui.pcLauncher.textContent = fmTitle; ui.battleLauncher.textContent = title; ui.modalLauncher.textContent = fmTitle;
    for(const button of [ui.launcher,ui.pcLauncher,ui.battleLauncher,ui.modalLauncher]) button.classList.toggle('unread',unread > 0);
  }
  function setSend() {
    if(!ui) return;
    ui.send.disabled = pending || !clean(ui.input.value) || ui.launcher.hidden;
  }
  function render(force=false) {
    if(!ui) return;
    const fingerprint = JSON.stringify(list);
    if(!force && fingerprint === lastRendered) return;
    lastRendered = fingerprint;
    const follow = force || ui.log.scrollHeight-ui.log.scrollTop-ui.log.clientHeight < 70;
    const entries = list.map(m=>{
      const row = make('article','chat2328-message');
      if(m.system) row.classList.add('system');
      else if(m.slot === mySlot) row.classList.add('own');
      const author = make('strong','',m.system?'NEON FM · ДЕНЬ '+m.day:m.name.slice(0,72)+(Number.isInteger(m.day)?' · День '+m.day:''));
      author.style.color = m.system?'#ffdc88':palette[m.slot];
      const body = make('div','',clean(m.text));
      row.append(author,body);
      return row;
    });
    ui.log.replaceChildren(...(entries.length ? entries : [make('p','chat2328-empty','Пока никто ничего не написал.')]));
    if(follow) ui.log.scrollTop = ui.log.scrollHeight;
  }
  function notify(m) {
    if(!m || !ui) return;
    clearTimeout(toastTimer);
    ui.toastName.textContent = m.system ? 'NEON FM · НОВОСТИ ГОРОДА' : 'ЧАТ · ' + m.name.slice(0,72);
    ui.toastName.style.color = m.system ? '#ffdc88' : palette[m.slot];
    ui.toastText.textContent = clean(m.text);
    ui.toast.hidden = false;
    toastTimer = setTimeout(()=>{if(ui) ui.toast.hidden=true;},4200);
  }
  function reset() {
    epoch++; target = null; seen = null; unread = 0; list = []; lastRendered = ''; pending = false;
    clearTimeout(toastTimer);
    if(!ui) return;
    if(ui.dialog.open) ui.dialog.close();
    ui.launcher.hidden = true; ui.pcLauncher.hidden = true; ui.battleLauncher.hidden = true; ui.modalLauncher.hidden = true; document.body.classList.remove('chat2328-active'); ui.toast.hidden = true;
    ui.input.value = ''; ui.identity.textContent = ''; ui.status.textContent = '';
    ui.active.hidden=true;ui.dialog.classList.remove('has-news2329');ui.activeTitle.textContent='';ui.activeText.replaceChildren();delete ui.activeText.dataset.news;
    ui.log.replaceChildren(); badge(); setSend();
  }
  function sync(v) {
    if(!ref || !v?.started || localBattleSandbox || localCitySandbox) { if(target) reset(); return; }
    if(target !== ref) { reset(); target = ref; }
    initialize();
    const can = valid(v,mySlot,uid);
    ui.launcher.hidden = !can; ui.pcLauncher.hidden = !can || !!v.battle; ui.battleLauncher.hidden = !can; ui.modalLauncher.hidden = !can;
    document.body.classList.toggle('chat2328-active',can);
    if(!can && ui.dialog.open) ui.dialog.close();
    const label = can ? playerName(v,mySlot) : '';
    if(ui.identity.textContent !== label) { ui.identity.textContent = label; lastRendered=''; }
    list = history(v);
    const pinned=activeNews(v);
    ui.active.hidden = !pinned.length;
    ui.dialog.classList.toggle('has-news2329',!!pinned.length);
    if(pinned.length){
      ui.activeTitle.textContent = 'NEON FM · АКТИВНЫЕ СОБЫТИЯ ('+pinned.length+')';
      const fingerprint=JSON.stringify(pinned);
      if(ui.activeText.dataset.news!==fingerprint){
        ui.activeText.dataset.news=fingerprint;
        ui.activeText.replaceChildren(...pinned.map(n=>{
          const row=make('article','news2346-row');
          row.append(make('strong','news2346-name',(n.districtName||'Весь город')+' · '+n.title),make('span','',n.effect+' До дня '+n.until+'.'));return row;
        }));
      }
    }else{ui.activeText.replaceChildren();delete ui.activeText.dataset.news;}
    for(const b of [ui.launcher,ui.pcLauncher,ui.battleLauncher,ui.modalLauncher]){
      b.classList.toggle('news2346-active',!!pinned.length);
      b.title='Чат / новости'+(pinned.length?' · активных событий: '+pinned.length:'');
    }
    const high = list[list.length-1]?.id || 0;
    if(seen !== null) {
      const incoming = list.filter(m=>m.id > seen);
      if(can && !ui.dialog.open) unread += incoming.filter(m=>m.system || m.slot !== mySlot).length;
      if(!mySlot && incoming.length) notify(incoming[incoming.length-1]);
      else if(can&&!v.battle&&!ui.dialog.open&&!document.getElementById('modal')?.open){const messages=incoming.filter(m=>m.system);if(messages.length)notify(messages[messages.length-1]);}
    }
    seen = Math.max(seen || 0,high);
    if(ui.dialog.open) unread = 0;
    badge(); setSend();
    if(ui.dialog.open) render();
  }
  async function submit() {
    if(!ui || pending || !target || target !== ref || !valid(g,mySlot,uid)) return;
    const actor = mySlot, actorUid = uid, room = target, stamp = epoch;
    const message = clean(ui.input.value);
    if(!message) return;
    pending = true; ui.status.textContent = 'Отправляем…'; setSend();
    const now = Date.now();
    let failure = 'Сообщение не отправлено.';
    try {
      const result = await room.transaction(v => {
        if(stamp !== epoch || target !== room || !valid(v,actor,actorUid)){
          failure = 'Вы больше не в этой комнате.'; return;
        }
        // The same UID can control all seats in single-controller mode.
        const chat = v.chat2328 || {};
        const last = Number(chat.last?.[actorUid]) || 0;
        if(now - last < WAIT) { failure='Подождите секунду перед следующим сообщением.'; return; }
        const recent = players(v);
        const lastNews = news(v);
        const seq = Math.max(Number.isSafeInteger(chat.seq) ? chat.seq : 0,recent[recent.length-1]?.id || 0,lastNews[lastNews.length-1]?.id || 0)+1;
        if(!Number.isSafeInteger(seq)) return;
        const msg = {id:seq,slot:actor,name:playerName(v,actor),text:message,day:v.day};
        const times={};
        for(const owner of Object.values(v.members || {})) {
          if(typeof owner === 'string' && Number.isFinite(chat.last?.[owner])) times[owner]=chat.last[owner];
        }
        times[actorUid]=now;
        v.chat2328 = {seq, messages:recent.concat(msg).slice(-LIMIT),last:times};
        return v;
      }, undefined, false);
      if(stamp !== epoch || target !== room) return;
      if(result.committed) {
        if(clean(ui.input.value) === message) ui.input.value='';
        ui.status.textContent='';
      } else ui.status.textContent=failure;
    } catch(e) {
      if(stamp===epoch && target===room) ui.status.textContent='Нет связи. Попробуйте ещё раз.';
    } finally {
      if(stamp===epoch && target===room) {pending=false;setSend();}
    }
  }
  // Suppress gameplay shortcuts while the independent chat dialog is open.
  window.chat2328 = {sync,reset,isOpen:()=>!!ui?.dialog.open};
  window.modules230.add('chat');
})();
