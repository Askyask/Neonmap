// Optional permanent identities. Firebase Auth owns credentials; only private
// room shortcuts are sent to RTDB. Guest gameplay does not depend on the catalog.
(()=>{
'use strict';
const cloudEnabled=window.ELIZARIS_ACCOUNT_CLOUD2350===true;
const RX=/^[a-f0-9]{32}$/, path='accountSaves2350';
let user=null,observed=null,busy=false,loading=false,epoch=0,cloud=[],cloudStatus='',queue=Promise.resolve(),recent=new Map(),view=null;
const account=u=>!!(u&&!u.isAnonymous&&u.providerData?.some(p=>p.providerId==='password'));
const scope=()=>user?.uid||null;
const live=(who,e)=>epoch===e&&user?.uid===who&&firebase.auth().currentUser?.uid===who;
const home=()=>!ref&&!localCitySandbox&&!localBattleSandbox&&!joining&&!creatingRoom&&$('home').style.display!=='none';
const node=(tag,cls='',txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
const btn=(txt,fn,cls='')=>{const b=node('button',cls,txt);b.type='button';b.onclick=fn;return b;};
function refreshButton(){
  const b=$('account2350-home');if(b)b.textContent=account(user)?'Мой аккаунт':'Аккаунт / вход';
}
function identity(next){
  const previous=user?.uid||null,after=next?.uid||null;
  if(previous!==after){
    ++epoch;cloud=[];cloudStatus='';recent.clear();queue=Promise.resolve();
  }
  user=next||null;
  refreshButton();
  // Assign local save history to the restored identity before any new room.
  if(after)window.saved2349?.list();
}
function observe(auth){
  if(observed===auth)return;
  observed=auth;
  auth.onAuthStateChanged(next=>{
    // Switching accounts in another tab must never leave a live controller
    // with stale seat/owner authority. The room itself is not modified.
    if(!busy&&uid&&uid!==next?.uid&&(ref&&!localCitySandbox&&!localBattleSandbox||joining||creatingRoom)){
      detachRoom230();ref=null;g=null;mySlot=null;uid=null;online=null;location.reload();return;
    }
    if(!busy){
      if(!localCitySandbox&&!localBattleSandbox){uid=next?.uid||null;if(!next)online=null;}
      identity(next);
    }
  });
}
const sanitize=entries=>window.saved2349.sanitize(entries);
function fromCloud(raw){
  if(!raw||typeof raw!=='object')return [];
  return sanitize(Object.entries(raw).map(([id,v])=>v&&typeof v==='object'?{...v,id}:null));
}
function toCloud(entries){
  const data={};for(const item of sanitize(entries)){
    const {id,...rest}=item;data[id]=rest;
  }return Object.keys(data).length?data:null;
}
function merge(old,item){
  const a=old.find(x=>x.id===item.id);
  if(!a)return sanitize([item,...old]);
  // Merge device roles even if an offline device's metadata is older.
  const newer=item.at>=a.at?item:a;
  return sanitize([{...newer,controller:a.controller||item.controller,display:a.display||item.display,
    hero:item.hero||a.hero,slot:item.slot||a.slot},...old.filter(x=>x.id!==item.id)]);
}
function catalog(){return account(user)&&cloudEnabled?cloud.slice():[];}
function permitted(v,who){return !!(v&&who&&(v.owner===who||v.host===who||Object.values(v.members||{}).includes(who)));}
function canCloud(){return cloudEnabled&&account(user)&&!!db;}
async function pull(){
  if(!canCloud())return false;
  const who=user.uid,e=epoch;
  try{
    const snapshot=await timed265(db.ref(path+'/'+who).once('value'),'Список партий',6000);
    if(!live(who,e))return false;cloud=fromCloud(snapshot.val());cloudStatus='Список аккаунта обновлён';return true;
  }catch(_){if(live(who,e))cloudStatus='Облачный список недоступен. Локальные партии сохранены.';return false;}
}
function enqueue(change){
  if(!canCloud())return Promise.resolve(false);
  const who=user.uid,e=epoch;
  const task=queue.catch(()=>false).then(async()=>{
    if(!live(who,e))return false;
    try{
      const target=db.ref(path+'/'+who);
      // Keep a live snapshot during a transaction; don't overwrite a
      // nonempty list if a cold SDK cache initially supplies null.
      let receive,firstResolve,firstReject;
      const first=new Promise((resolve,reject)=>{firstResolve=resolve;firstReject=reject;});
      let latest;
      receive=snap=>{latest=snap.val();firstResolve(latest);};
      let result;
      try{
        target.on('value',receive,firstReject);
        await timed265(first,'Список аккаунта',6000);
        if(!live(who,e))return false;
        for(let attempt=0;attempt<2;attempt++){
          let cold=false;
          result=await timed265(target.transaction(v=>{
            if(!live(who,e))return;
            if(v===null&&latest!=null){cold=true;return;}
            return toCloud(change(fromCloud(v)));
          },undefined,false),'Синхронизация партий',7000);
          if(!live(who,e))return false;
          if(result.committed||!cold)break;
          latest=(await timed265(target.once('value'),'Обновление каталога',5000)).val();
        }
      }finally{target.off('value',receive);}
      if(!live(who,e))return false;
      if(!result?.committed){cloudStatus='Список изменился. Повторите синхронизацию.';return false;}
      cloud=fromCloud(result.snapshot.val());cloudStatus='Партии синхронизированы';return true;
    }catch(_){if(live(who,e))cloudStatus='Не удалось синхронизировать. Локальные партии сохранены.';return false;}
  });
  queue=task;return task;
}
function recordRoom(v,item){
  if(!item||!canCloud()||!permitted(v,user.uid))return;
  const slot=Object.keys(v.members||{}).find(k=>v.members[k]===user.uid);
  if(slot)item={...item,controller:true,slot,hero:heroes[v[slot]?.hero]||item.hero};
  const signature=[item.state,item.day,item.lastRole,item.slot,item.hero].join('|'),last=recent.get(item.id);
  const now=Date.now();
  if(last&&last.signature===signature&&now-last.at<120000)return;
  if(recent.size>=48)recent.delete(recent.keys().next().value);
  recent.set(item.id,{at:now,signature});
  enqueue(old=>merge(old,item)).then(ok=>{if(!ok&&recent.get(item.id)?.at===now)recent.delete(item.id);});
}
function removeRoom(id){
  if(!RX.test(String(id))||!canCloud())return;
  cloud=cloud.filter(x=>x.id!==id);recent.delete(id);
  return enqueue(old=>old.filter(x=>x.id!==id));
}
async function flush(){try{await timed265(queue,'Синхронизация каталога',3500);}catch(_){}}
async function importLocal(){
  if(!canCloud())return false;
  const who=user.uid,e=epoch,items=[];
  // Explicit import. Only rooms whose current membership/ownership belongs
  // to this very UID are promoted, never arbitrary spectator links.
  for(const x of window.saved2349.list()){
    if(!live(who,e))return false;
    try{
      const v=(await timed265(db.ref('games20/'+x.id).once('value'),'Проверка партии',5000)).val();
      if(v?.cityMap257!=='city56'||!permitted(v,who))continue;
      const slot=Object.keys(v.members||{}).find(k=>v.members[k]===who)||'';
      items.push({...x,controller:!!slot,slot,hero:slot?(heroes[v[slot]?.hero]||''):'',display:x.display||!slot,lastRole:slot&&x.lastRole==='controller'?'controller':'display'});
    }catch(_){/* A missing or denied room is left local. */}
  }
  if(!live(who,e))return false;
  if(!items.length){cloudStatus='Нет локальных партий, принадлежащих этому аккаунту.';return true;}
  return enqueue(old=>items.reduce(merge,old));
}
function reason(e){
  const messages={'auth/operation-not-allowed':'Вход по почте ещё не включён в Firebase. Можно продолжать гостем.',
    'auth/invalid-email':'Проверь адрес электронной почты.','auth/weak-password':'Пароль слишком короткий. Используй не менее 8 символов.',
    'auth/email-already-in-use':'Эта почта уже зарегистрирована. Войди в существующий аккаунт — гостевые герои не объединятся автоматически.',
    'auth/credential-already-in-use':'Почта уже привязана к другому аккаунту.','auth/network-request-failed':'Нет соединения с Firebase. Повтори попытку.',
    'auth/too-many-requests':'Слишком много попыток. Попробуй позже.','auth/user-disabled':'Этот аккаунт отключён.'};
  return messages[e?.code]||'Не удалось выполнить вход. Проверь данные и подключение.';
}
function initialize(){
  if(view)return view;
  const d=node('dialog','save49-dialog');d.id='account2350-dialog';d.setAttribute('aria-labelledby','account2350-title');
  const head=node('header','save49-head'),h=node('h2','','АККАУНТ');h.id='account2350-title';
  const close=btn('×',()=>d.close(),'save49-close');close.setAttribute('aria-label','Закрыть');head.append(h,close);
  const status=node('p','account50-status'),intro=node('p','save49-intro'),form=node('form','account50-form');
  const email=node('input');email.type='email';email.autocomplete='email';email.required=true;email.maxLength=254;
  const pass=node('input');pass.type='password';pass.autocomplete='current-password';pass.required=true;pass.maxLength=128;
  const label=(label,input)=>{const e=node('label','',label);e.append(input);return e;};
  const actions=node('div','save49-actions save49-vertical');
  const sign=btn('Войти',()=>run('login'),'save49-primary'),register=btn('Зарегистрировать гостя',()=>run('register')),
    reset=btn('Забыли пароль?',()=>run('reset'),'save49-subtle');
  form.append(label('Электронная почта',email),label('Пароль',pass),sign,register,reset);
  form.onsubmit=e=>{e.preventDefault();run('login');};
  const saves=btn('Мои партии',()=>{d.close();openSaves();},'save49-primary');
  const logout=btn('Выйти из аккаунта',()=>run('logout'),'save49-subtle');
  actions.append(saves,logout);
  const msg=node('p','save49-msg');msg.setAttribute('role','status');
  d.append(head,status,intro,form,actions,msg);
  d.addEventListener('cancel',e=>{if(busy||loading)e.preventDefault();});
  d.addEventListener('close',()=>{pass.value='';email.value='';msg.textContent='';});
  document.body.append(d);view={d,status,intro,form,email,pass,sign,register,reset,saves,logout,msg,close};return view;
}
function render(){
  const v=initialize(),registered=account(user);
  v.status.textContent=registered?'Вход выполнен · '+(user.email||'Аккаунт'):'Гостевой режим';
  v.intro.textContent=registered?'На другом устройстве войди с этой же почтой и паролем. '+(cloudEnabled?'Привязанные партии появятся в списке аккаунта.':'Облачный каталог пока выключен; для продолжения используй ссылку на комнату.'):'Можно играть без регистрации. Регистрация привяжет текущего гостя к почте и сохранит его героя. Вход в другой аккаунт не переносит гостевых героев.';
  v.form.hidden=registered;v.logout.hidden=!registered;v.saves.hidden=false;
  for(const b of [v.sign,v.register,v.reset,v.saves,v.logout,v.close])b.disabled=busy||loading;
  v.email.disabled=v.pass.disabled=busy||loading;
}
async function openAccount(){
  if(!home()||busy||loading)return;
  const v=initialize();loading=true;render();v.msg.textContent='Подключение к аккаунту…';v.d.showModal();
  try{await getOnline();v.msg.textContent='';}catch(e){v.msg.textContent=reason(e);}
  finally{loading=false;render();}
}
async function run(mode){
  if(!home()||busy||loading)return;
  const v=initialize(),email=v.email.value.trim(),password=v.pass.value;
  if(mode!=='logout'&&(!v.email.checkValidity()||!email)){v.msg.textContent='Введи корректную почту.';v.email.focus();return;}
  if(mode==='register'&&password.length<8){v.msg.textContent='Придумай пароль не короче 8 символов.';return;}
  if(mode==='login'&&!password){v.msg.textContent='Введи пароль.';return;}
  if(mode==='login'&&user?.isAnonymous&&window.saved2349.list().length&&!confirm('Войти в другой аккаунт? Гостевые партии не перейдут к нему. Чтобы сохранить их, выбери «Зарегистрировать гостя».'))return;
  if(mode==='logout'&&!confirm('Выйти из аккаунта на этом устройстве? Прогресс в комнатах останется.'))return;
  busy=true;render();v.msg.textContent='Подключение…';
  try{
    const auth=await initFirebase2350();
    if(mode==='reset'){
      await auth.sendPasswordResetEmail(email);v.msg.textContent='Если аккаунт существует, инструкция придёт на указанную почту.';return;
    }
    if(mode==='logout'){
      await auth.signOut();uid=null;online=null;identity(null);v.msg.textContent='Выход выполнен.';return;
    }
    let result;
    if(mode==='register'){
      const guest=auth.currentUser||(await auth.signInAnonymously()).user;
      if(!guest.isAnonymous)throw Error('Already signed in');
      // Linking, unlike createUserWithEmailAndPassword, retains guest UID.
      result=await guest.linkWithCredential(firebase.auth.EmailAuthProvider.credential(email,password));
      if(result.user.uid!==guest.uid)throw Error('Unexpected identity');
      // Sign in with the newly linked credential so the database token's
      // sign_in_provider is password, including after an anonymous upgrade.
      const linked=result.user;
      try{
        result=await auth.signInWithEmailAndPassword(email,password);
        if(result.user.uid!==linked.uid)throw Error('Unexpected identity');
      }catch(_){
        uid=linked.uid;online=Promise.resolve();identity(auth.currentUser||linked);
        v.pass.value='';v.msg.textContent='Регистрация выполнена. Для облачной синхронизации войдите заново.';return;
      }
    }else result=await auth.signInWithEmailAndPassword(email,password);
    uid=result.user.uid;online=Promise.resolve();identity(result.user);v.pass.value='';v.email.value='';
    v.msg.textContent=mode==='register'?'Гость стал постоянным аккаунтом. Игровой ID сохранён.':'Вход выполнен.';
    if(cloudEnabled){try{await result.user.getIdToken(true);}catch(_){}await pull();}
  }catch(e){v.msg.textContent=reason(e);const current=observed?.currentUser;uid=current?.uid||null;online=current?Promise.resolve():null;identity(current);}
  finally{
    busy=false;
    // An auth update from another tab could arrive while an operation was busy.
    // Always use the real SDK user, not a captured result from an older request.
    if(observed){
      const current=observed.currentUser;
      if(current?.uid!==user?.uid){uid=current?.uid||null;online=current?Promise.resolve():null;identity(current);}
    }
    render();
  }
}
async function openSaves(){
  if(!home()||busy||loading)return;
  loading=true;refreshButton();
  try{await getOnline();await pull();}
  catch(_){/* The on-device catalog remains available if connection fails. */}
  finally{loading=false;}
  if(home())window.saved2349.openList();
}
function appendCatalogControls(parent,rerender){
  const box=node('section','account50-cloud');
  box.append(node('strong','',account(user)?'Мой аккаунт':'Сохранения на устройстве'));
  const msg=node('p','',account(user)?(cloudEnabled?(cloudStatus||'Облачные сохранения и местная история'):'Облачный список ещё не включён. Ссылки и вход в аккаунт доступны.'):'Для игры за того же героя на другом устройстве создай аккаунт.');
  box.append(msg);
  const row=node('div','save49-actions');
  row.append(btn(account(user)?'Аккаунт':'Войти / регистрация',()=>{$('savedRooms2349')?.close();openAccount();}));
  if(canCloud()){
    const action=(label,fn)=>btn(label,async()=>{for(const b of row.querySelectorAll('button'))b.disabled=true;msg.textContent='Синхронизация…';await fn();if($('savedRooms2349')?.open)rerender();});
    row.append(action('Обновить список',pull),action('Добавить локальные партии',importLocal));
  }
  box.append(row);parent.append(box);
}
async function incomingController(id){
  phone();$('code').value=id;
  try{
    const auth=await initFirebase2350();
    if(account(auth.currentUser)&&home()){await connect();return;}
  }catch(_){}
  if(home())$('status').textContent='Подключись гостем или сначала войди в свой аккаунт, чтобы вернуться к прежнему герою.';
}
const b=btn('Аккаунт / вход',openAccount);b.id='account2350-home';
$('home').querySelector('.eliz-actions')?.append(b);
window.accounts2350={identity,observe,scope,incomingController,isBusy:()=>busy,openSaves,recordRoom,removeRoom,appendCatalogControls,catalog,flush,merge,fromCloud,toCloud,permitted,account,importLocal,pull};
window.modules230.add('accounts2350');
if(location.protocol?.startsWith('http'))whenCity265(()=>initFirebase2350().catch(()=>{}));
})();
