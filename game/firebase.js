let ref, g, uid, db, online;
const firebaseScripts = ["https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js", "https://www.gstatic.com/firebasejs/10.12.5/firebase-database-compat.js"];
const qrScript = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
const loadedScripts = new Map();
function loadOnlineScript(src) {
  if (!loadedScripts.has(src)) {
    const script = document.createElement('script');
    script.async = false;
    script.src = src;
    const loaded = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Сервер загрузки недоступен. Повторите попытку.')), 12000);
      script.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      script.onerror = () => reject(Error('Не удалось загрузить подключение. Попробуйте ещё раз.'));
    }).catch(error => {
      loadedScripts.delete(src);
      script.remove();
      throw error;
    });
    loadedScripts.set(src, loaded);
    document.head.append(script);
  }
  return loadedScripts.get(src);
}
// Initialize Auth once and wait for its persisted session before creating a guest.
// Never call signInAnonymously over a permanent account.
let firebaseReady2350=null;
function initFirebase2350(){
  if(!firebaseReady2350){
    firebaseReady2350=(async()=>{
      await Promise.all(firebaseScripts.map(loadOnlineScript));
      if (!firebase.apps.length) firebase.initializeApp({
        apiKey: 'AIzaSyAxsIqVrLZ-DLeob3dC3dXabrlh5U7JJWs',
        authDomain: 'neonmap-7df05.firebaseapp.com',
        projectId: 'neonmap-7df05',
        databaseURL: 'https://neonmap-7df05-default-rtdb.asia-southeast1.firebasedatabase.app',
        appId: '1:164244936620:web:53e0e1394634cd91314c09'
      });
      db=firebase.database();
      const auth=firebase.auth();
      let unsub;
      try{
        await timed265(new Promise((resolve,reject)=>{unsub=auth.onAuthStateChanged(resolve,reject);}), 'Восстановление входа');
      }finally{unsub?.();}
      window.accounts2350?.observe(auth);
      return auth;
    })().catch(error=>{firebaseReady2350=null;throw error;});
  }
  return firebaseReady2350;
}
function getOnline(){
  if(window.accounts2350?.isBusy())return Promise.reject(Error('Дождитесь завершения входа в аккаунт.'));
  if(!online){
    $('status').textContent='Подключение…';
    online=(async()=>{
      const auth=await initFirebase2350();
      const user=auth.currentUser||(await auth.signInAnonymously()).user;
      if(!user||auth.currentUser?.uid!==user.uid)throw Error('Вход изменился. Повторите подключение.');
      uid=user.uid;
      window.accounts2350?.identity(user);
      $('status').textContent='';
    })().catch(error=>{$('status').textContent=error.message;online=null;throw error;});
  }
  return online;
}
function elizContinue() {
  phone();
  try {
    const last = localStorage.getItem('neonLastRoom');
    if (last && /^[a-f0-9]{32}$/.test(last)) {
      $('code').value = last;
      connect();
      return;
    }
  } catch (error) {}
  $('code').focus();
}
let observedGameDay = null,
  observedTurn = null,
  observedMoves = null,
  dayFadeTimer = null,
  toastTimer = null,
  stepsTimer = null;
function gameToast(message) {
  let el = $('game-toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}
function showStepsEnded() {
  let el = $('steps-ended');
  if (!el) return;
  el.classList.add('show');
  clearTimeout(stepsTimer);
  stepsTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function observeDayAndSteps(v) {
  if (!v || !v.started) {
    observedGameDay = null;
    observedTurn = null;
    observedMoves = null;
    return;
  }
  if (observedGameDay === null) {
    observedGameDay = v.day;
    observedTurn = v.turn;
    observedMoves = v.moves;
    return;
  }
  if (v.day !== observedGameDay) {
    observedGameDay = v.day;
    $('day-transition-label').textContent = 'ДЕНЬ ' + v.day;
    $('day-transition').classList.add('show');
    clearTimeout(dayFadeTimer);
    dayFadeTimer = setTimeout(() => $('day-transition').classList.remove('show'), 2500);
  }
  if (v.turn === observedTurn && Number(observedMoves) > 0 && Number(v.moves) === 0) showStepsEnded();
  observedTurn = v.turn;
  observedMoves = v.moves;
}
function show(a, b) {
  panel = '';
  $('mt').textContent = a;
  $('mb').textContent = b;
  if (!$('modal').open) $('modal').showModal();
}
function phone() {
  $('join').hidden = false;
}
// Only one observer owns a room. An old snapshot must never drive a new session.
let activeSession230 = null;
// Capture the pause revision and room subscription BEFORE starting a
// gameplay transaction. Firebase may retry its callback after a pause or
// reconnect; that old command must never become a new action.
function gameTransaction2349(target,fn,...args) {
  const session=activeSession230,expected=Math.max(0,Math.floor(Number(g?.save2349?.revision)||0));
  return target.transaction(v=>{
    const actual=Math.max(0,Math.floor(Number(v?.save2349?.revision)||0));
    if(ref!==target||activeSession230!==session||v?.save2349?.paused===true||actual!==expected)return;
    return fn(v);
  },...args);
}
function detachRoom230() {
  ++battleLoadingToken; battleLoadingKey = ''; hideBattleLoader();
  window.match2343?.reset();
  window.saved2349?.reset();
  window.raid2345?.reset();
  window.bars231?.reset();
  window.club232?.reset();
  window.clinic233?.reset();
  window.shops235?.reset();
  window.shelters2318?.reset();
  window.barks2326?.reset();
  window.chat2328?.reset();
  window.escort2328?.reset();
  window.resetTaxi236?.();
  const old = activeSession230;
  activeSession230 = null;
  cancelAI230();
  window.bots2338?.cancel();
  if (old) old.target.off('value', old.receive);
}
function observeRoom230(receive) {
  if (!ref) return;
  detachRoom230();
  const session = {
    target: ref
  };
  activeSession230 = session;
  const current = () => session === activeSession230 && ref === session.target;
  session.receive = snap => {
    if (current()) receive(snap);
  };
  session.target.on('value', session.receive, error => {
    if (current()) {
      detachRoom230();
      alert(error.message);
    }
  });
}
function listen() {
  observeRoom230(snap => {
    g = snap.val();
    // A paused room retains its complete battle/city state. No game-local
    // timer, automatic AI action, visit panel, or game input is advanced.
    if (g?.save2349?.paused === true) {
      if (battleLoadingKey) ++battleLoadingToken;
      battleLoadingKey='';hideBattleLoader();
      cancelAI230();window.bots2338?.cancel();
      g.members=g.members||{};
      renderLobby();$('pair').style.display='none';
      $('info').textContent='Пауза · День '+g.day;
      window.saved2349?.sync(g);
      draw();
      return;
    }
    window.saved2349?.sync(g);
    window.syncTaxi236?.(g);
    window.bars231?.sync(g);
    window.club232?.sync(g);
    window.clinic233?.sync(g);
    window.shops235?.sync(g);
    window.shelters2318?.sync(g);
    window.barks2326?.sync(g);
    if (!g) {
      ++battleLoadingToken; battleLoadingKey = ''; hideBattleLoader();
      window.match2343?.reset();
      window.chat2328?.reset();
      window.raid2345?.reset();
      window.escort2328?.reset();
      cancelAI230();
      window.bots2338?.cancel();
      return;
    }
    observeDayAndSteps(g);
    let nextBattleKey = g.battle ? (g.battle.instance230 || g.battle.key) + '|' + (g.battle.pvp || '') : '';
    if (nextBattleKey && nextBattleKey !== battleLoadingKey) {
      battleLoadingKey = nextBattleKey;
      let token = ++battleLoadingToken;
      showBattleLoader('ЗАГРУЗКА АРЕНЫ');
      waitForBattleStart(g.battle, token);
    } else if (!nextBattleKey) {
      if (battleLoadingKey && g.cityMap257) for (const n of Object.keys(hdBFrames)) {
        hdBFrames[n].removeAttribute('src');
        delete hdBFrames[n];
      }
      if (battleLoadingKey) ++battleLoadingToken;
      battleLoadingKey = '';
      hideBattleLoader();
    }
    scheduleAfterBattleLoad2343();
    fmSync();
    g.members = g.members || {};
    if (mySlot && g.started && g.controllerMode === 'single') {
      let next = sharedSlot(g);
      if (!isBot2338(g,next) && next !== mySlot) {
        if ($('modal').open) $('modal').close();
        panel = '';
        selectedReserve = -1;
        mySlot = next;
      }
    }
    window.invites2330?.syncPair(g);
    window.chat2328?.sync(g);
    const escortLoading = window.escort2328?.sync(g);
    const raidBusy = window.raid2345?.sync(g);
    if (!g.started && mySlot && g.controllerMode==='single' && g.members[mySlot]!==uid) mySlot=slots.find(k=>g.members[k]===uid)||mySlot;
    renderLobby();
    window.saved2349?.sync(g);
    window.match2343?.sync(g);
    if (!g.started) {
      if (!mySlot) $('pair').style.display = 'block';
      return;
    }
    $('pair').style.display = 'none';
    $('info').textContent = g.resultG ? resultTextG(g) : 'День ' + g.day + ' • ' + playerLabel2338(g,g.turn);
    if (g.resultG) { draw(); return; }
    if (mySlot) {
      let p = g[mySlot];
      $('stats').textContent = g.resultG ? resultTextG(g) : labels[mySlot] + ' | День ' + g.day + ' | ' + (g.turn === mySlot ? 'ВАШ ХОД' : 'Ход: ' + playerLabel2338(g,g.turn)) + ' | ' + p.cash + ' ¢ | Ур. ' + level(p) + ' | ' + (g.turn === mySlot ? g.moves : 0) + ' шагов';
      if (g.turn !== mySlot && $('modal').open) $('modal').close();
      if (g.turn === mySlot && $('modal').open) {
        if (panel === 'shop') shop();else if (panel === 'inventory') inventory();else if (panel === 'mercs') mercs();else if (panel === 'bar') bar();
      }
      battleRender();
      uiRoster96();
      if (!g.battle && g.offerC && g.offerC.to === mySlot && g.controllerMode !== 'single' && !$('modal').open) tradeReplyC();
      if (g.turn === mySlot && p.police && !g.battle && !$('modal').open && !escortLoading && !raidBusy) policeMenu60();
      if (g.turn === mySlot && g.notice && g.notice !== lastNotice) {
        lastNotice = g.notice;
        if (!escortLoading && !raidBusy) { if (/шаг/i.test(g.notice)) gameToast(g.notice);else alert(g.notice); }
      }
      if (!g.notice) lastNotice = '';
    }
    draw();
  });
}
let joining = false;
let creatingRoom = false;
let localBattleSandbox = false,
  localCitySandbox = false,
  sandboxReturn = null,
  citySandboxReturn = null,
  sandboxTeams = ['bandit', 'tank', 'sniper', 'rat', 'boss', 'clown', 'scientist', 'brute'];
let battleLoadingKey = '',
  battleLoadingToken = 0;
function showBattleLoader(label) {
  $('battle-loader-label').textContent = label;
  $('battle-loader').hidden = false;
}
function hideBattleLoader() {
  $('battle-loader').hidden = true;
}
function preloadBattleStarts(b) {
  hd97Load();
  let imgs = Object.values(hd97Images);
  for (const u of Object.values(b.units || {})) {
    const anim = hdBAnim[u.k],
      first = anim?.idle?.[0];
    if (anim && !mySlot) for (const n of anim.idle || []) {
      if (!hdBFrames[n]) {
        const im = hdBFrames[n] = new Image();
        im.src = hdBExtra[n] || 'assets/hd97-frame-' + n + '.png';
      }
    }
    if (first) {
      if (!hdBFrames[first]) {
        let im = new Image();
        hdBFrames[first] = im;
        im.src = hdBExtra[first] || 'assets/hd97-frame-' + first + '.png';
      }
      imgs.push(hdBFrames[first]);
    } else if (hd97Images[u.k]) imgs.push(hd97Images[u.k]);
  }
  return imgs;
}
function scheduleAfterBattleLoad2343() {
  if (!g || g.resultG || g.save2349?.paused === true || !$('battle-loader').hidden || window.invites2330?.isRemoteDisplay()) {
    cancelAI230(); window.bots2338?.cancel(); return;
  }
  scheduleBattleAI(g); window.bots2338?.schedule(g);
}
function waitForBattleStart(b, token) {
  const started = Date.now();
  const imgs = preloadBattleStarts(b);
  const gif = document.querySelector('#battle-loader .approved-fight-gif177');
  if (gif) imgs.push(gif);
  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    if (token !== battleLoadingToken) return;
    hideBattleLoader();
    if (!localCitySandbox && !localBattleSandbox && ref) scheduleAfterBattleLoad2343();
  };
  const timer = setTimeout(finish, 6500);
  Promise.all(imgs.filter(im => !im.complete).map(im => new Promise(resolve => {
    if (im.complete) return resolve();
    im.addEventListener('load', resolve, {once:true});
    im.addEventListener('error', resolve, {once:true});
  }))).then(() => {
    if (settled) return;
    clearTimeout(timer);
    setTimeout(finish, Math.max(0, 2000 - (Date.now()-started)));
  });
}
async function tv(config2332) {
  if (!window.cityReady265 || creatingRoom || joining) return;
  // Capture the chosen mode at the click, before asynchronous room/auth work.
  const chosenMode2332=(config2332?.controllerMode ?? $('controllerMode').value)==='single'?'single':'multi';
  const chosenLimit2332=chosenMode2332==='single'&&config2332?.pc===true?1:2;
  document.body.classList.add('tv-display');
  const controllerPad = $('pad');
  controllerPad.hidden = true;
  controllerPad.setAttribute('aria-hidden', 'true');
  controllerPad.style.setProperty('display', 'none', 'important');
  controllerPad.style.setProperty('visibility', 'hidden', 'important');
  controllerPad.style.setProperty('opacity', '0', 'important');
  controllerPad.style.setProperty('pointer-events', 'none', 'important');
  $('lobby').hidden = true;
  creatingRoom = true;
  stage265('Подключение к серверу…');
  fmUnlock();
  try {
    await getOnline();
    let id = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
    const initial = window.engine265(id);
    if (initial.cityMap257 !== 'city56' || !Number.isInteger(initial.blue.cityX)) throw Error('Город не загружен. Обновите страницу.');
    stage265('Получаем код комнаты…');
    let short;
    let offset = (await timed265(db.ref('.info/serverTimeOffset').once('value'), 'Время сервера', 6000)).val() || 0;
    for (let i = 0; i < 12; i++) {
      let code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
      let r = await timed265(db.ref('roomCodes/' + code).transaction(v => !v || v.expiresAt < Date.now() + offset ? {
        room: id,
        owner: uid,
        expiresAt: Date.now() + offset + 23 * 3600000
      } : undefined), 'Код комнаты');
      if (r.committed) {
        short = code;
        break;
      }
    }
    if (!short) throw Error('Не удалось создать код. Попробуйте снова.');
    const created = db.ref('games20/' + id);
    initial.members = {};
    initial.roomCode2330 = short;
    initial.started = false;
    initial.limit = chosenLimit2332;
    initial.mode = 'free';
    initial.owner = uid;
    initial.controllerMode = chosenMode2332;
    initial.botMode2338 = 'normal';
    stage265('Сохраняем комнату…');
    await timed265(created.set(initial), 'Создание комнаты');
    detachRoom230();
    ref = created;
    g = initial;
    mySlot = null;
    $('home').style.display = 'none';
    $('screen').style.display = 'block';
    $('room').textContent = 'Код: ' + short;
    $('short').textContent = short;
    $('pair').style.display = 'block';
    window.invites2330?.pairUI(id);
    let url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('room', id);
    listen();
    draw();
    const qr = $('qr');
    qr.textContent = 'Готовим QR…';
    qr.style.color = 'black';
    timed265(loadOnlineScript(qrScript), 'QR', 8000).then(() => {
      if ($('short').textContent !== short) return;
      qr.textContent = '';
      new QRCode(qr, {
        text: url.href,
        width: 180,
        height: 180
      });
    }).catch(() => {
      qr.textContent = 'Введите код вручную';
    });
  } catch (e) {
    alert(e.message);
  } finally {
    creatingRoom = false;
    stage265('');
  }
}
const slots = ['blue', 'red', 'green', 'purple'],
  labels = {
    blue: 'Синий',
    red: 'Красный',
    green: 'Зелёный',
    purple: 'Фиолетовый', orange:'Оранжевый', cyan:'Бирюзовый', gold:'Золотой', pink:'Розовый'
  };
const extraSlots2338=['orange','cyan','gold','pink'];
const allSlots2338=[...slots,...extraSlots2338];
const gameSlots2338=v=>allSlots2338.filter(k=>!!v?.[k]);
const isBot2338=(v,k)=>!!(k&&v?.bots2338?.[k]&&v.members?.[k]==='bot:'+k);
const botMode2338=v=>['easy','normal','hard'].includes(v?.botMode2338)?v.botMode2338:'off';
const color2338=k=>({blue:'#43e6ff',red:'#ff5488',green:'#72ff9c',purple:'#c19aff',orange:'#ff9a51',cyan:'#55e8ca',gold:'#ffe079',pink:'#ff85b7'})[k]||'#ffffff';
const playerLabel2338=(v,k)=>(labels[k]||'Игрок')+(isBot2338(v,k)?' · БОТ':'');

let mySlot = null;
const heroes = {
  mutant: 'Мутант',
  corp: 'Корпорат',
  merc: 'Наёмник',
  robot: 'Робот',
  gennady: 'Голый мужик',
  octopus: 'Осьминог',
  industrial: 'Механик',
  veteran: 'Ветеран'
};
// Keep a room subscription alive while claiming a seat. RTDB transactions can
// otherwise see a cold null cache even after a successful one-time read.
function joinInfo2331(v, who) {
  if (!v || !v.blue || v.cityMap257 !== 'city56') return {error:'Комната не найдена. Попросите новое приглашение.'};
  const members=v.members || {};
  const occupied=slots.filter(k=>!!members[k]);
  const existing=slots.find(k=>members[k]===who);
  if(existing)return {seat:existing,existing:true};
  const limit=Math.max(1,Math.min(slots.length,Number(v.limit)||2));
  if(v.started)return {error:'Игра уже началась. Для возврата к своему герою войдите в прежний аккаунт в меню, затем повторите подключение. Новое место доступно только до старта.'};
  if(v.controllerMode==='single' && occupied.length)return {error:'В комнате уже подключён один контроллер. Хозяин может включить «Несколько контроллеров» до старта.'};
  if(occupied.length>=limit)return {error:'Комната заполнена ('+occupied.length+'/'+limit+'). Хозяин может увеличить количество игроков до старта.'};
  const seat=slots.find(k=>!members[k] && !!v[k]);
  return seat?{seat,existing:false}:{error:'В комнате нет свободных игровых мест.'};
}
async function claimRoomSeat2331(target, who) {
  let latest, firstResolve, firstReject, attached=false;
  const first=new Promise((resolve,reject)=>{firstResolve=resolve;firstReject=reject;});
  const receive=snap=>{latest=snap.val();firstResolve(latest);};
  try{
    // A value observer keeps a complete local snapshot alive throughout the
    // transaction, including retries. It is removed even if joining fails.
    attached=true;
    target.on('value',receive,firstReject);
    let initial=await timed265(first,'Поиск комнаты');
    if(!initial)initial=(await timed265(target.once('value'),'Обновление комнаты')).val();
    const initialCheck=joinInfo2331(initial,who);
    if(initialCheck.error)throw Error(initialCheck.error);
    for(let attempt=0;attempt<3;attempt++){
      let absent=false, rejection='';
      const result=await timed265(target.transaction(v=>{
        absent=!v;
        if(!v)return; // Never recreate a missing room or delete its state.
        const info=joinInfo2331(v,who);
        rejection=info.error||'';
        if(rejection)return;
        if(info.existing)return v;
        v.members=v.members || {};
        v.members[info.seat]=who;
        if(!v.host)v.host=who;
        v[info.seat].hero='merc';
        window.bots2338?.uniqueHumans(v);
        return v;
      },undefined,false),'Вход в комнату');
      const actual=result.snapshot?.val();
      const actualSeat=slots.find(k=>actual?.members?.[k]===who);
      if(result.committed && actualSeat)return {state:actual,seat:actualSeat};
      // No speculative state may be used to claim a seat. If the transaction
      // started on a cold cache, re-read from the active subscription and retry.
      if(absent || (!result.committed && !rejection)){
        const fresh=(await timed265(target.once('value'),'Обновление комнаты')).val();
        latest=fresh;
        const check=joinInfo2331(fresh,who);
        if(check.error)throw Error(check.error);
        if(attempt<2)continue;
        throw Error('Не удалось подтвердить вход. Обновите страницу и повторите подключение.');
      }
      const check=joinInfo2331(actual || latest,who);
      throw Error(check.error || rejection || 'Не удалось подтвердить вход. Повторите подключение.');
    }
    throw Error('Не удалось подтвердить вход. Повторите подключение.');
  }finally{
    if(attached)target.off('value',receive);
  }
}
async function connect() {
  if (!window.cityReady265 || joining || creatingRoom) return;
  joining = true;
  stage265('Подключение к серверу…');
  try {
    await getOnline();
    let id = window.saved2349?.extractId($('code').value) || $('code').value.replace(/\s/g, '').toLowerCase();
    if (/^\d{6}$/.test(id)) {
      let v = (await timed265(db.ref('roomCodes/' + id).once('value'), 'Поиск комнаты')).val();
      if (!v) throw Error('Код не найден или истёк');
      // Use the database clock for short codes, not a potentially wrong device clock.
      if(v.expiresAt <= Date.now()){
        let offset=0;try{offset=Number((await timed265(db.ref('.info/serverTimeOffset').once('value'),'Время сервера',6000)).val())||0;}catch(e){}
        if(v.expiresAt <= Date.now()+offset)throw Error('Код не найден или истёк');
      }
      id = v.room;
    }
    if (!/^[a-f0-9]{32}$/.test(id)) throw Error('Неверный код');
    let target = db.ref('games20/' + id);
    stage265("Вход в комнату…");
    const joined=await claimRoomSeat2331(target,uid);
    mySlot=joined.seat;
    detachRoom230();
    ref = target;
    try {
      if(!window.accounts2350?.scope())localStorage.setItem('neonLastRoom', id);
    } catch (e) {}
    $('home').style.display = 'none';
    document.body.classList.remove('tv-display');
    $('pad').hidden = false;
    $('pad').removeAttribute('aria-hidden');
    $('pad').style.removeProperty('display');
    $('pad').style.removeProperty('visibility');
    $('pad').style.removeProperty('opacity');
    $('pad').style.removeProperty('pointer-events');
    $('pad').style.display = 'flex';
    listen();
    return true;
  } catch (e) {
    $('status').textContent=e.message;
    alert(e.message);
    return false;
  } finally {
    joining = false;
    stage265('');
  }
}
function lobbyChange(fn) {
  ref.transaction(v => {
    if (!v || v.started || !v.members || v.members[mySlot] !== uid) return;
    return window.match2343.mutate(v,fn);
  }).catch(e => alert(e.message));
}
const heroPassivesLobby = {
  mutant: 'В начале боя призывает двух крыс.',
  corp: 'Штраф полиции вдвое меньше; покупки в магазине дешевле на 10%.',
  merc: 'Получает на 10% больше опыта с добычи и на 10% больше награды за победу.',
  robot: 'После атаки есть 20% шанс нанести цели ещё 1 урон.',
  gennady: 'Постоянный клиент: 15% шанс получить +5 шагов при встрече.',
  octopus: 'Восемь рук: +2 места в армии.',
  industrial: 'Золотые руки · Промзона. Строительство и улучшения убежищ на 20% дешевле.',
  veteran: 'Старая школа: +1 энергия в начале боя (максимум 10).'
};
const heroPortraitLobby = {
  mutant: 'mutant',
  corp: 'cybershot',
  merc: 'bandit',
  robot: 'warcyber'
};
let lobbySeatG = 0;
function lobbySelect(parent, label, value, options, onchange) {
  let wrap = document.createElement('label');
  wrap.className = 'lobby-select';
  let text = document.createElement('span');
  text.textContent = label;
  let select = document.createElement('select');
  select.setAttribute('aria-label', label);
  options.forEach(o => {
    let opt = document.createElement('option');
    opt.value = o.value;
    opt.textContent = o.label;
    opt.disabled = !!o.disabled;
    select.append(opt);
  });
  select.value = String(value);
  select.onchange = () => onchange(select.value);
  wrap.append(text, select);
  parent.append(wrap);
  return select;
}
function lobbyHeroCards(parent, slot) {
  let grid = document.createElement('div');
  grid.className = 'hero-picker-grid';
  Object.keys(heroes).forEach(key => {
    let card = document.createElement('button');
    card.type = 'button';
    card.className = 'hero-pick-card' + (g[slot]?.hero === key ? ' selected' : '');
    card.setAttribute('aria-pressed', String(g[slot]?.hero === key));
    let src = art96 && art96[heroPortraitLobby[key]];
    if (src) {
      let img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.className = 'hero-pick-image';
      card.append(img);
    }
    let copy = document.createElement('span');
    copy.className = 'hero-pick-copy';
    let name = document.createElement('strong');
    name.textContent = heroes[key];
    let passive = document.createElement('small');
    passive.textContent = heroPassivesLobby[key];
    copy.append(name, passive);
    let marker = document.createElement('i');
    marker.textContent = g[slot]?.hero === key ? 'ВЫБРАН' : 'ВЫБРАТЬ';
    card.append(copy, marker);
    const unavailable=window.bots2338?.heroTaken(g,slot,key);
    if(unavailable){card.disabled=true;card.title='Герой уже выбран';marker.textContent='ЗАНЯТ';}
    card.onclick = () => lobbyChange(v => {
      if(window.bots2338?.heroTaken(v,slot,key))return;
      v[slot].hero = key;
      return v;
    });
    grid.append(card);
  });
  parent.append(grid);
}
function lobbyPlayerCount(parent, onChange) {
  let currentCount = Object.keys(g.members || {}).length;
  return lobbySelect(parent, 'Игроков в партии', g.limit, [1, 2, 3, 4].map(n => ({
    value: n,
    label: n + ' ' + (n === 1 ? 'игрок' : n < 5 ? 'игрока' : 'игроков'),
    disabled: n < currentCount
  })), v => onChange(Number(v)));
}
function lobbyMode(parent, onChange) {
  return lobbySelect(parent, 'Режим игры', g.mode, [{
    value: 'free',
    label: 'Свободная игра'
  }, {
    value: 'versus',
    label: 'Противостояние'
  }], onChange);
}
function renderLobby() {
  $('pad').style.display = mySlot && g && g.started ? 'flex' : 'none';
  let el = $('lobby');
  /* TV is only the shared display: keep the QR/map visible there. Lobby controls belong to a connected phone. */
  if (!g || g.started || !mySlot) {
    el.hidden = true;
    el.replaceChildren();
    return;
  }
  el.hidden = false;
  el.classList.add('lobby-redesign');
  el.replaceChildren();
  let count = Object.keys(g.members || {}).length,
    host = (g.host || g.owner) === uid;
  let head = document.createElement('header');
  head.className = 'lobby-header';
  let title = document.createElement('strong');
  title.textContent = 'СОЗДАНИЕ ОТРЯДА';
  let summary = document.createElement('span');
  summary.textContent = 'КОМНАТА · ' + count + ' / ' + g.limit;
  head.append(title, summary);
  el.append(head);
  let joined = document.createElement('div');
  joined.className = 'lobby-members';
  slots.filter(k => g.members && g.members[k]).forEach(k => {
    let badge = document.createElement('span');
    badge.textContent = labels[k] + ' · ' + heroes[g[k].hero];
    joined.append(badge);
  });
  el.append(joined);
  if (!mySlot) return;
  if (g.controllerMode === 'single') {
    sharedLobby(el);
    window.invites2330?.appendLobby(el);
    return;
  }
  let settings = document.createElement('section');
  settings.className = 'lobby-settings';
  if (host) lobbyPlayerCount(settings, n => lobbyChange(v => {
    v.limit = n;
    return v;
  }));else {
    let countLabel = document.createElement('div');
    countLabel.className = 'lobby-setting-readonly';
    countLabel.textContent = 'Игроков в партии · ' + g.limit;
    settings.append(countLabel);
  }
  if (host) lobbyMode(settings, m => lobbyChange(v => {
    v.mode = m;
    return v;
  }));
  window.bots2338?.lobby(settings,host);
  el.append(settings);
  let pickHead = document.createElement('div');
  pickHead.className = 'lobby-section-title';
  pickHead.textContent = 'ВЫБЕРИ ГЕРОЯ';
  el.append(pickHead);
  lobbyHeroCards(el, mySlot);
  window.invites2330?.appendLobby(el);
  if (host) {
    let start = document.createElement('button');
    start.type = 'button';
    start.className = 'lobby-start';
    start.textContent = count === g.limit ? 'НАЧАТЬ ИГРУ' : 'ЖДЁМ ИГРОКОВ · ' + count + '/' + g.limit;
    start.disabled = count !== g.limit;
    start.onclick = () => lobbyChange(v => {
      if (Object.keys(v.members || {}).length !== v.limit) return;
      window.bots2338?.prepare(v);
      window.assignGennadyHome2313?.(v);
      v.started = true;
      return v;
    });
    el.append(start);
  }
}
;
window.modules230.add("firebase");
