// The room carries only the current department. Each device renders the same local artwork.
window.clinic233=(()=>{
  const modal=$('modal'), tabs=['Приёмная','Палата','Капсулы'];
  const quotes=[
    ['Ника · Регистратура','Давайте список отряда. Кого сегодня штопаем?'],
    ['Дежурный врач','Покажите, где болит. И давайте сюда аптечку.'],
    ['Блок восстановления','Капсулы на автопилоте. Срок возвращения указан в карте.']
  ];
  let current,screen,expiry,last;
  function entry(v){
    if(!v?.started||v.battle||v.resultG||v.cityMap257!=='city56')return;
    const p=v[v.turn];
    if(!p||p.police||(p.lives??10)<=0)return;
    return clinicDoors233.find(d=>p.cityX===d.x&&p.cityY===d.y);
  }
  const valid=(v,s)=>s && s.slot===v?.turn && s.day===v?.day && Number.isInteger(s.i) && entry(v)?.i===s.i;
  function node(parent,tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text!=null)el.textContent=text;
    parent.append(el);return el;
  }
  function art(parent){
    const el=node(parent,'div','ward233');
    node(el,'div','image233');
    const caption=node(el,'div','quote233');
    node(caption,'b','');node(caption,'div','');
    return el;
  }
  function show(el,tab){
    el.dataset.tab=tab;
    el.querySelector('b').textContent=quotes[tab][0];
    el.querySelector('.quote233 div').textContent=quotes[tab][1];
  }
  function hide(){clearTimeout(expiry);screen?.remove();screen=null}
  function sync(v){
    const m=v?.clinicVisit233;
    if(current){
      if(!valid(v,current)||current.slot!==mySlot||(current.ready&&current.remote&&m?.id!==current.id))leave(false);
      else if(!current.busy)render(current,v);
    }
    if(mySlot||!valid(v,m)||!Number.isInteger(m.tab)||!tabs[m.tab]){hide();return}
    const key=m.id+'/'+m.seq;
    if(last===key)return;
    last=key;
    if(!screen){screen=art(document.body);screen.id='clinicTV233'}
    show(screen,m.tab);
    clearTimeout(expiry);expiry=setTimeout(hide,120000);
  }
  function leave(send=true){
    const s=current;if(!s)return;
    current=null;clearInterval(s.clock);modal.classList.remove('clinic233');
    if(panel==='clinic233'){
      panel='';$('mb').replaceChildren();
      if(modal.open)modal.close();
    }
    if(send&&s.remote&&s.target===ref)update(v=>{
      if(v.clinicVisit233?.id===s.id)delete v.clinicVisit233;
      return v;
    });
  }
  modal.addEventListener('close',()=>{if(!modal.open)leave()});
  new MutationObserver(()=>{if(current&&!modal.open)leave()}).observe(modal,{attributes:true,attributeFilter:["open"]});
  function reset(){leave(false);hide();last=null}
  async function commit(s,fn,first=false){
    const apply=v=>{
      if(current!==s||mySlot!==s.slot||!valid(v,s))return;
      if(!s.sandbox && (s.target!==ref || v.members?.[s.slot]!==uid))return;
      if(!first && s.remote && v.clinicVisit233?.id!==s.id)return;
      if(fn(v,v[s.slot])!==false)return v;
    };
    if(s.sandbox)return apply(g);
    const result=await gameTransaction2349(s.target,v=>window.match2343.mutate(v,apply),undefined,false);
    if(result.committed)return result.snapshot.val();
  }
  async function send(s,first=false){
    if(!s.remote)return;
    const {id,slot,day,i,tab}=s,seq=++s.seq;
    try{
      const state=await commit(s,v=>{
        if(v.clinicVisit233?.id===id&&v.clinicVisit233.seq>=seq)return false;
        v.clinicVisit233={id,slot,day,i,tab,seq};
        delete v.visit232;delete v.barVisit231;delete v.shelterVisit2318;
      },first);
      if(current!==s||seq!==s.seq)return;
      if(!state)throw Error();
      s.ready=true;render(s,state);
    }catch(e){
      if(current===s){s.status='Нет связи с комнатой. Войдите заново.';render(s,g)}
    }
  }
  async function heal(s,index,record,key){
    if(current!==s||s.busy||!s.ready||s.tab!==1)return;
    const dose={med:5,bigmed:15}[key];
    if(!dose)return;
    s.busy=true;s.status='Применяем аптечку…';render(s,g);
    try{
      const v=await commit(s,(v,p)=>{
        const list=healthRecords(p),z=list[index];
        if(!z||z.until||z.k!==record.k||z.hp!==record.hp||z.hp>=types[z.k][2]||!(p.bag?.[key]>0))return false;
        z.hp=Math.min(types[z.k][2],z.hp+dose);
        p.bag[key]--;p.healthRecords=list;
      });
      if(!v)throw Error();
      s.status=types[record.k][0]+' · +'+(healthRecords(v[s.slot])[index].hp-record.hp)+' HP';
    }catch(e){s.status='Лечение не подтверждено. Проверьте отряд.'}
    finally{if(current===s){s.busy=false;render(s,g)}}
  }
  function page(s,i){
    if(s.busy||s!==current)return;
    s.tab=i;s.status='';s.list.scrollTop=0;render(s,g);
    if(s.ready)send(s);
  }
  function render(s,v){
    const p=v?.[s.slot];if(!p)return;
    const r=healthRecords(p),waiting=r.filter(z=>z.until).length;
    const hurt=z=>!z.until&&z.hp<types[z.k][2];
    const injured=r.filter(hurt).length;
    const signature=JSON.stringify([s.tab,s.status,s.ready,s.busy,r,p.bag?.med,p.bag?.bigmed]);
    if(s.signature===signature)return;
    s.signature=signature;
    show(s.el,s.tab);
    s.nav.forEach((b,i)=>{b.setAttribute('aria-pressed',String(s.tab===i));b.disabled=s.busy||!s.ready});
    const list=s.list,scroll=list.scrollTop;
    list.replaceChildren();
    s.note.textContent=s.status||(!s.ready?'Подключение…':s.tab===1?'Аптечки  +5 × '+(p.bag?.med||0)+'     +15 × '+(p.bag?.bigmed||0):s.tab===2?'Возврат в отряд в начале указанного дня':'Отряд · '+r.length+'     День · '+v.day);
    if(!s.tab){
      for(const [label,n,i] of [['Без ранений',r.length-injured-waiting,1],['Ранены',injured,1],['Временно недоступны',waiting,2]]){
        const b=node(list,'button','line233');node(b,'span','',label);node(b,'b','',n+'  ›');b.disabled=!s.ready;b.onclick=()=>page(s,i);
      }
      node(list,'p','','В палате можно использовать аптечки из рюкзака. Восстановление в капсуле проходит автоматически.');
    }else{
      const records=r.map((z,i)=>({z,i})).filter(({z})=>s.tab===1?!z.until:!!z.until);
      if(!records.length)node(list,'p','',s.tab===2?'Никто не ожидает восстановления.':'В палате нет бойцов.');
      for(const {z,i} of records){
        const t=types[z.k],row=node(list,'div','case233');
        const line=node(row,'div','line233');
        node(line,'strong','',t[0]);
        node(line,'b','',z.until?'До дня '+z.until:z.hp+' / '+t[2]+' HP');
        if(z.until)continue;
        const meter=node(row,'div','meter233');
        node(meter,'i','').style.width=(100*z.hp/t[2])+'%';
        if(!hurt(z))continue;
        const controls=node(row,'div','doses233');
        for(const [key,dose] of [['med',5],['bigmed',15]]){
          const b=node(controls,'button','','Аптечка +'+dose);
          b.disabled=!s.ready||s.busy||!(p.bag?.[key]>0);
          b.onclick=()=>heal(s,i,z,key);
        }
      }
      if(waiting&&s.tab===2)node(list,'p','','Здесь также указаны сроки задержания. Аптечка не ускоряет возвращение.');
    }
    list.scrollTop=scroll;
  }
  function open(){
    const d=entry(g);
    if(!d||mySlot!==g.turn||current)return;
    const remote=!localCitySandbox&&!document.body.classList.contains('pc-direct');
    const s=current={id:crypto.getRandomValues(new Uint32Array(3)).join('-'),slot:mySlot,day:g.day,i:d.i,target:ref,sandbox:localCitySandbox,remote,tab:0,seq:0,ready:!remote};
    panel='clinic233';modal.classList.add('clinic233');$('mt').textContent=d.title;
    const root=$('mb');root.replaceChildren();s.el=art(root);
    const menu=node(root,'div','chart233');
    node(menu,'div','heading233','✚   '+d.title);
    const nav=node(menu,'nav','');
    s.nav=tabs.map((t,i)=>{const b=node(nav,'button','',t);b.onclick=()=>page(s,i);return b});
    s.note=node(menu,'div','note233');s.note.setAttribute('aria-live','polite');
    s.list=node(menu,'div','list233');
    render(s,g);if(!modal.open)modal.showModal();
    if(remote){
      s.nav.forEach(b=>b.disabled=true);
      s.clock=setInterval(()=>{if(s.ready)send(s)},60000);
      send(s,true);
    }
  }
  return {open,sync,reset};
})();
window.modules230.add('clinic');
