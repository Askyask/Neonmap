// Shared presentation for district shelters. Art is local and selected by authoritative HQ level.
// Themes stay tied to their district, including after capture.
window.shelters2318=(()=>{
  const modal=$('modal');
  const themes={'north-west':{title:'Био-логово',key:'mutant',levels:['Уличное убежище','Обжитая мастерская','Биолаборатория','Биокомплекс','Мутагенный комплекс']},'south-west':{title:'Корпоративный комплекс',key:'corp',levels:['Офис-аванпост','Обновлённый офис','Деловой центр','Корпоративный кампус','Штаб корпорации']},'north-east':{title:'Лагерь Наёмника',key:'merc',levels:['Пустынный лагерь','Обжитый аванпост','Торговый лагерь','Пустынный комплекс','Наёмничья цитадель']},'north':{title:'Лаборатория Робота',key:'robot',levels:['Ремонтная мастерская','Робототехнический цех','Исследовательская лаборатория','Научный институт','Техно-сборочный комплекс']},'west':{title:'Хоромы Геннадия',key:'gennady',levels:['Халупа с диваном','Халупа с удобствами','Двухэтажные хоромы','Резиденция Геннадия','Дворец Великого Геннадия']},'south':{title:'Причал Осьминога',key:'octopus',levels:['Рыбацкая будка','Плавучий домик','Портовая мастерская','Морская резиденция','Дворец Осьминога']},'south-east':{title:'Лесное убежище Ветерана',key:'veteran',levels:['Лесная избушка','Обжитая сторожка','Лесная усадьба','Старая резиденция','Штаб старой школы']},'east':{title:'Завод Механика',key:'industrial',levels:['Старый гараж','Ремонтный цех','Механическая мастерская','Инженерный завод','Промышленный комплекс']}};
  const tabs=['Постройки','Наём','Гарнизон'];
  let current=null,screen=null,expiry=null,last=null;
  const supports=id=>Object.prototype.hasOwnProperty.call(themes,id);
  const money=n=>Math.floor(Number(n)||0).toLocaleString('ru-RU')+' ¢';
  const level=z=>Math.max(1,Math.min(5,Math.floor(Number(z?.buildings?.hq)||1)));
  const art=(id,n)=>'game/media/shelters/'+themes[id].key+'/level-'+n+'.webp';
  function node(parent,tag,cls,txt){
    const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;parent.append(el);return el;
  }
  function locationOf(v){
    if(!v?.started||v.cityMap257!=='city56'||v.battle||v.resultG)return null;
    const p=v[v.turn];if(!p||p.police||(p.lives??10)<=0)return null;
    return window.shelterSites237?.find(s=>supports(s.id)&&p.cityX===s.x&&p.cityY===s.y&&v.shelters237?.[s.id]?.holder===v.turn)||null;
  }
  const valid=(v,s)=>!!(s&&typeof s.id==='string'&&s.slot===v?.turn&&s.day===v?.day&&locationOf(v)?.id===s.site);
  function scene(parent,site){
    const el=node(parent,'section','shelterScene2318');el.dataset.theme=themes[site.id].key;
    const img=node(el,'img','shelterArt2318');img.alt='';img.decoding='async';el._image=img;
    const top=node(el,'div','shelterSceneHead2318');
    node(top,'small','',site.district);el._title=node(top,'strong','');
    const foot=node(el,'div','shelterSceneFoot2318');
    el._level=node(foot,'b','');el._state=node(foot,'span','');
    return el;
  }
  function paint(el,site,z){
    if(!el)return;
    const n=level(z),theme=themes[site.id];
    if(el.dataset.level!==String(n)){
      el.dataset.level=String(n);el._image.src=art(site.id,n);
      el._title.textContent=theme.title;el._level.textContent='ШТАБ '+n+' / 5';el._state.textContent=theme.levels[n-1];
    }
  }
  function hide(){clearTimeout(expiry);screen?.remove();screen=null}
  function sync(v){
    const visit=v?.shelterVisit2318;
    if(current){
      if(!modal.open||panel!=='shelter2318'){leave(true)}
      else if(sandboxInvalid(v,current)||current.slot!==mySlot){leave(true)}
      else if(current.ready&&current.remote&&visit?.id!==current.id){leave(false)}
      else if(!current.busy)render(current,v);
    }
    if(mySlot||!valid(v,visit)){hide();last=null;return}
    const stamp=visit.id+'/'+visit.seq,site=locationOf(v);
    // No heartbeat means the scene times out; unrelated state writes don't re-open it.
    if(!screen&&stamp===last)return;
    if(!screen||screen.dataset.visit!==visit.id){
      hide();screen=scene(document.body,site);screen.id='shelterTV2318';screen.dataset.visit=visit.id;
    }
    paint(screen,site,v.shelters237[site.id]);
    if(stamp!==last){last=stamp;clearTimeout(expiry);expiry=setTimeout(hide,120000)}
  }
  function sandboxInvalid(v,s){return !valid(v,s)||(!s.sandbox&&s.target!==ref)}
  function leave(send=true){
    const s=current;if(!s)return;
    current=null;clearInterval(s.timer);modal.classList.remove('shelter2318');
    if(panel==='shelter2318'){
      panel='';$('mb').replaceChildren();if(modal.open)modal.close();
    }
    if(send&&s.remote&&s.target===ref){
      s.target.transaction(v=>{
        if(v?.save2349?.paused===true||v?.shelterVisit2318?.id!==s.id||v.members?.[s.slot]!==s.owner)return;
        delete v.shelterVisit2318;return v;
      },undefined,false).catch(()=>{});
    }
  }
  modal.addEventListener('close',()=>{if(!modal.open)leave()});
  new MutationObserver(()=>{if(current&&!modal.open)leave()}).observe(modal,{attributes:true,attributeFilter:['open']});
  function reset(){leave(false);hide();last=null}
  async function commit(s,fn,first=false){
    const apply=v=>{
      if(current!==s||mySlot!==s.slot||!valid(v,s)||(!s.sandbox&&(s.target!==ref||v.members?.[s.slot]!==s.owner)))return;
      if(s.remote&&!first&&v.shelterVisit2318?.id!==s.id)return;
      return fn(v,v[s.slot])===false?undefined:v;
    };
    if(s.sandbox)return apply(g);
    if(!s.target)return;
    const r=await gameTransaction2349(s.target,v=>window.match2343.mutate(v,apply),undefined,false);
    if(r.committed)return r.snapshot.val();
  }
  async function pulse(s,first=false){
    if(!s.remote||s.pulsing||s!==current)return;
    s.pulsing=true;const seq=++s.seq;
    try{
      const v=await commit(s,v=>{
        if(v.shelterVisit2318?.id===s.id&&Number(v.shelterVisit2318.seq)>=seq)return false;
        v.shelterVisit2318={id:s.id,slot:s.slot,day:s.day,site:s.site,seq};
        delete v.barVisit231;delete v.visit232;delete v.clinicVisit233;delete v.shopVisit235;
      },first);
      if(current!==s)return;
      if(!v)throw Error('visit');
      s.ready=true;s.message='';if(!s.busy)render(s,v);
    }catch(e){if(current===s){s.message='Нет связи с экраном. Войдите заново.';if(!s.busy)render(s,g)}}
    finally{s.pulsing=false}
  }
  async function action(s,kind,key,index){
    if(s!==current||s.busy||!s.ready)return;
    s.busy=true;s.message='Сохраняем…';render(s,g);
    try{
      const v=await commit(s,(v,p)=>{
        if(!window.shelterManage2318(v,p,s.site,kind,key,index))return false;
        // The dedicated interface provides its own acknowledgement; avoid blocking alert.
        delete v.notice;
      });
      if(!v)throw Error('rejected');
      s.message=kind==='build'?'Постройка улучшена':kind==='hire'?'Боец нанят':kind==='heal'?'Отряд вылечен':kind==='deposit'?'Боец в гарнизоне':'Боец в отряде';
      s.busy=false;if(s===current)render(s,v);
    }catch(e){s.message='Действие не выполнено. Проверьте условия и кредиты.';s.busy=false;if(s===current)render(s,g)}
  }
  function row(parent,name,detail,button,enabled,fn){
    const el=node(parent,'div','shelterRow2318');
    const copy=node(el,'div','shelterRowCopy2318');node(copy,'strong','',name);if(detail)node(copy,'small','',detail);
    if(button){const b=node(el,'button','shelterAction2318',button);b.type='button';b.disabled=!enabled;b.onclick=fn}
    return el;
  }
  function render(s,v){
    if(s!==current||!valid(v,s))return;
    const p=v[s.slot],z=v.shelters237[s.site],b=z.buildings||{},n=level(z),site=locationOf(v);
    const records=healthRecords(p),guard=Array.isArray(z.guard)?z.guard:Object.values(z.guard||{}),canAct=s.ready&&!s.busy,cap=cap60(p);
    const signature=JSON.stringify([b,z.builtDay,guard,records,p.cash,p.upgrades,p.hero,v.day,cityIncomeI(v,z.id),s.tab,s.busy,s.ready,s.message]);
    paint(s.scene,site,z);
    if(s.signature===signature)return;s.signature=signature;
    s.cash.textContent=money(p.cash);
    s.summary.textContent='Доход '+money(cityShelterIncome2346(v,z))+' / день · Отряд '+records.length+' / '+cap;
    s.status.textContent=s.message||(!s.ready?'Подключение к экрану…':s.tab===0?(z.builtDay===v.day?'Строительство на сегодня завершено':'Одно улучшение в день на убежище')+(p.hero==='industrial'?' · Скидка 20% учтена':''):'');
    s.nav.forEach((el,i)=>{el.setAttribute('aria-pressed',String(s.tab===i));el.disabled=s.busy});
    const scroll=s.list.scrollTop;s.list.replaceChildren();
    if(s.tab===0){
      for(const [key,[name,costs]] of Object.entries(buildings60)){
        const k=b[key]||0,done=k>=costs.length-1,cost=done?0:construction2317(p,costs[k+1]);
        const hint=done?'Максимальный уровень':'Уровень '+k+' / '+(costs.length-1);
        row(s.list,name,hint,done?'Максимум':money(cost),canAct&&!done&&z.builtDay!==v.day&&p.cash>=cost,()=>action(s,'build',key));
      }
      row(s.list,'Лечение отряда','Восстановление здоровья','Бесплатно',canAct,()=>action(s,'heal'));
    }else if(s.tab===1){
      const available=Object.keys(prices).filter(k=>types[k]&&!bosses80.includes(k)&&types[k][3]<=(b[species60(k)]||0));
      if(!available.length)node(s.list,'p','','Улучшите постройки, чтобы нанимать бойцов.');
      for(const k of available){
        const cost=Math.floor(prices[k]*(p.upgrades?.diplomat ? .95 : 1));
        row(s.list,types[k][0],'Энергия '+types[k][3],money(cost),canAct&&p.cash>=cost&&records.length<cap,()=>action(s,'hire',k));
      }
    }else{
      node(s.list,'h3','','Гарнизон '+guard.length+' / '+Math.min(10,5+5*n));
      if(!guard.length)node(s.list,'p','','Гарнизон пуст.');
      guard.forEach((r,i)=>row(s.list,types[r.k][0],r.hp+' HP'+(r.until?' · лечение':''),'Забрать',canAct&&records.length<cap,()=>action(s,'withdraw',r.k,i)));
      node(s.list,'h3','','Ваш отряд');
      records.forEach((r,i)=>row(s.list,types[r.k][0],r.hp+' HP'+(r.until?' · лечение':''),'Оставить',canAct&&!r.until&&records.length>1&&guard.length<Math.min(10,5+5*n),()=>action(s,'deposit',r.k,i)));
    }
    s.list.scrollTop=scroll;
  }
  function open(id){
    const site=locationOf(g);
    if(!site||site.id!==id||mySlot!==g.turn)return;
    if(current&&modal.open&&valid(g,current)){render(current,g);return}
    if(!localCitySandbox&&!ref){gameToast('Нет связи с комнатой');return}
    leave();
    const remote=!!ref&&!localCitySandbox&&!document.body.classList.contains('pc-direct');
    const s=current={id:Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-'),site:id,slot:mySlot,day:g.day,owner:uid,target:ref,sandbox:localCitySandbox,remote,ready:!remote,seq:0,tab:0,busy:false,message:''};
    panel='shelter2318';modal.classList.add('shelter2318');$('mt').textContent=themes[id].title;
    const root=$('mb');root.replaceChildren();s.scene=scene(root,site);
    const menu=node(root,'section','shelterMenu2318');menu.dataset.theme=themes[id].key;
    const head=node(menu,'header','shelterHeader2318');node(head,'strong','','Убежище');s.cash=node(head,'b','');
    const close=node(head,'button','shelterClose2318','×');close.type='button';close.setAttribute('aria-label','Выйти из убежища');close.onclick=()=>leave();
    s.summary=node(menu,'div','shelterSummary2318');
    const nav=node(menu,'nav','shelterNav2318');
    s.nav=tabs.map((txt,i)=>{const btn=node(nav,'button','',txt);btn.type='button';btn.onclick=()=>{if(s.busy||s!==current)return;s.tab=i;s.message='';s.list.scrollTop=0;render(s,g)};return btn});
    s.status=node(menu,'div','shelterStatus2318');s.status.setAttribute('aria-live','polite');
    s.list=node(menu,'div','shelterList2318');
    const territories=node(menu,'button','shelterTerritories2318','Все убежища');territories.type='button';territories.onclick=()=>{if(s.busy)return;leave();territoryC()};
    render(s,g);if(!modal.open)modal.showModal();
    if(remote){s.timer=setInterval(()=>{if(s.ready)pulse(s)},45000);pulse(s,true)}
  }
  return {supports,open,sync,reset};
})();
window.modules230.add('shelters');
