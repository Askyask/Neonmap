// Shop visits: only the address, visit token and heartbeat are sent for the TV scene.
window.shops235=(()=>{
  const modal=$('modal');
  const sellers={
    shop:['Макс','Возьми аптечку. Вчерашний покупатель тоже говорил, что у него всё под контролем.'],
    premium:['Ирис','За стеклом выставочные образцы. Ваш заказ я достану из сейфа.'],
    blackmarket:['Ноль','Имена оставь за дверью. Кредиты можешь взять с собой.']
  };
  // Local vector glyphs keep the catalogue usable on slow connections.
  const icons={
    med:'M4 6h16v14H4z M9 6V3h6v3 M12 10v6 M9 13h6',
    bigmed:'M2 7h20v13H2z M8 7V3h8v4 M5 7v13 M19 7v13 M12 10v7 M9 13.5h6',
    drink:'M7 3h10M8 4L6 7v12l2 2h8l2-2V7l-2-3 M13 8l-4 5h6l-4 5',
    repair:'M14 7l4 3 4-4a6 6 0 0 1-8 7l-8 8-3-3 8-8a6 6 0 0 1 7-8z',
    antidote:'M8 3h8 M10 3v6L4 19l1 2h14l1-2-6-10V3 M8 14h8 M11 17h2',
    stim:'M8 3h8M12 3v4M7 7h10M9 7v10h6V7M12 17v5M9 11h3M9 14h3',
    battery:'M8 5V2h8v3M6 5h12v17H6zM13 8l-4 6h6l-4 5',
    shield:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 12l3 3 5-6',
    grenade:'M9 7V3h6v4M15 3h4l2 6M8 8h8l3 4v6l-3 3H8l-3-3v-6z M5 14h14M12 8v13',
    emp:'M3 12h4l3-7 4 14 3-7h4 M5 6a9 9 0 0 0 0 12 M19 6a9 9 0 0 1 0 12',
    life:'M12 21L3 12C-2 4 8 0 12 7c4-7 14-3 9 5zM12 10v6M9 13h6',
    loot:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10'
  };
  const catalog={
    med:['Аптечка','До +5 HP бойцу'],drink:['Энергетик','+3 шага до конца дня'],
    antidote:['Антидот','Снимает яд и кислоту'],repair:['Ремкомплект','До +10 HP роботу'],
    bigmed:['Большая аптечка','До +15 HP бойцу'],battery:['Батарея','+2 энергии в бою, максимум 10'],
    shield:['Щит','Поглощает следующий удар'],stim:['Стимулятор','+2 к атаке на 2 действия'],
    grenade:['Граната','1 урон по области'],emp:['ЭМИ','Оглушает роботов противника'],
    life:['Жизнь героя','Восстановить одну жизнь']
  };
  let active,tv,deadline,seen;
  const number=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  const money=n=>number(n)+' ¢';
  function node(parent,tag,cls,text){
    const el=document.createElement(tag);el.className=cls;
    if(text!=null)el.textContent=text;
    parent.append(el);return el;
  }
  function locationOf(v){
    const p=v?.[v.turn];
    if(v?.cityMap257!=='city56'||!v.started||v.battle||v.resultG||!p||p.police||(p.lives??10)<=0)return;
    return window.serviceDoors234.find(d=>sellers[d.service] && p.cityX===d.x && p.cityY===d.y);
  }
  function valid(v,s){
    return s && s.slot===v?.turn && s.day===v?.day && Number.isInteger(s.i) && locationOf(v)?.i===s.i;
  }
  function scene(root,d){
    const el=node(root,'section','counter235');
    el.dataset.kind=d.service;
    node(el,'div','pic235');
    const quote=node(el,'div','speech235'),[name,line]=sellers[d.service];
    node(quote,'strong','',name+'  /  '+d.title);
    node(quote,'div','',line);
    return el;
  }
  function hide(){clearTimeout(deadline);tv?.remove();tv=null}
  function sync(v){
    const m=v?.shopVisit235;
    if(active){
      if(!valid(v,active)||active.slot!==mySlot||(active.remote&&active.ready&&m?.id!==active.id))leave(false);
      else if(!active.busy)render(active,v);
    }
    if(mySlot||!valid(v,m)){hide();return}
    const stamp=m.id+'/'+m.seq;
    if(seen===stamp)return;
    seen=stamp;
    if(tv?.dataset.visit!==m.id){
      hide();tv=scene(document.body,locationOf(v));tv.id='storeTV235';tv.dataset.visit=m.id;
    }
    clearTimeout(deadline);deadline=setTimeout(hide,120000);
  }
  function leave(send=true){
    const s=active;if(!s)return;
    active=null;clearInterval(s.timer);modal.classList.remove('store235');
    if(panel==='store235'){
      panel='';$('mb').replaceChildren();
      if(modal.open)modal.close();
    }
    if(send&&s.remote&&ref===s.target)update(v=>{
      if(v.shopVisit235?.id===s.id)delete v.shopVisit235;
      return v;
    });
  }
  new MutationObserver(()=>{if(active&&!modal.open)leave()}).observe(modal,{attributes:true,attributeFilter:['open']});
  function reset(){leave(false);hide();seen=null}
  async function commit(s,fn,first=false){
    const apply=v=>{
      if(s!==active||s.slot!==mySlot||!valid(v,s))return;
      if(!s.sandbox&&(s.target!==ref||v.members?.[s.slot]!==uid))return;
      if(s.remote&&!first&&v.shopVisit235?.id!==s.id)return;
      if(fn(v,v[s.slot])!==false)return v;
    };
    if(s.sandbox)return apply(g);
    const r=await gameTransaction2349(s.target,v=>window.match2343.mutate(v,apply),undefined,false);
    if(r.committed)return r.snapshot.val();
  }
  async function pulse(s,first=false){
    const {id,slot,i,day}=s,seq=++s.seq;
    try{
      const v=await commit(s,v=>{
        v.shopVisit235={id,slot,i,day,seq};
        delete v.barVisit231;delete v.visit232;delete v.clinicVisit233;delete v.shelterVisit2318;
      },first);
      if(active!==s||seq!==s.seq)return;
      if(!v)throw Error();
      s.ready=true;if(!s.busy)render(s,v);
    }catch(e){
      if(s===active){s.message='Нет связи с комнатой. Войдите заново.';render(s,g)}
    }
  }
  function offer(v,p,kind,k,sell){
    if(kind==='blackmarket'){
      if(sell)return null;
      if(k==='life')return 15000;
      if(k==='drink'||k==='emp')return goods[k].buy;
      return null;
    }
    if(!Object.prototype.hasOwnProperty.call(goods,k))return null;
    if(sell)return p.bag?.[k]>0?cityResale2346(v,k):null;
    if(!services234.offers(p,k))return null;
    return Math.floor(goods[k].buy*(p.upgrades?.discount ? .95 : 1)*(p.hero==='corp' ? .9 : 1)*cityPriceI(v,p,k));
  }
  async function deal(s,k,price){
    if(active!==s||!s.ready||s.busy)return;
    if(k==='life'&&!s.confirm){s.confirmAfter=performance.now()+350;s.confirm=true;s.message='Вернуть одну жизнь за '+money(price)+'?';render(s,g);return}
    if(s.confirm && (k!=='life'||performance.now()<s.confirmAfter))return;
    const sell=s.sell;
    s.busy=true;s.confirm=false;s.message='Проверяем сделку…';render(s,g);
    try{
      const v=await commit(s,(v,p)=>{
        const actual=offer(v,p,locationOf(v).service,k,sell);
        if(actual==null||actual!==price||!Number.isSafeInteger(p.cash))return false;
        if(sell){
          if(!(p.bag?.[k]>0))return false;
          p.bag[k]--;p.cash+=actual;
        }else{
          if(p.cash<actual)return false;
          if(k==='life'){
            if(!buyLife2335(p))return false;
          }else{
            if(!addBag2333(p,k))return false;
          }
          p.cash-=actual;
        }
        if(s.kind==='blackmarket'){delete v.notice;releaseJ(v)}
      });
      if(!v)throw Error();
      s.message=(sell?'Продано':'Куплено')+' · '+(catalog[k]?.[0]||goods[k].name)+'  '+(sell?'+':'−')+money(price);
    }catch(e){s.message=!sell&&k!=='life'&&!canReceive2333(g?.[s.slot],k)?BAG_FULL2333:'Сделка не подтверждена. Проверьте баланс.'}
    finally{if(s===active){s.busy=false;render(s,g)}}
  }
  function render(s,v){
    const p=v?.[s.slot];if(!p)return;
    s.raidRefresh?.();
    const signature=JSON.stringify([s.ready,s.sell,s.busy,s.confirm,s.message,p.cash,p.bag,p.lives,p.implants2333,p.hero,p.upgrades?.discount,cityPriceI(v,p),cityPriceI(v,p,'med')]);
    if(signature===s.signature)return;
    s.signature=signature;
    const list=s.list,scroll=list.scrollTop;
    list.replaceChildren();s.cash.textContent=money(p.cash);
    s.tabs.forEach((b,i)=>{b.disabled=s.busy;b.setAttribute('aria-pressed',String(!!i===s.sell))});
    const special=s.kind==='blackmarket';
    s.note.textContent=s.message||(!s.ready?'Подключение…':special?'Жизни героя   '+(p.lives??10)+' / '+maxLives2335(p):s.sell?'Продажа по одной вещи':(cityPriceI(v,p)!==1||cityPriceI(v,p,'med')!==1?'NEON FM · цены изменены':p.upgrades?.discount||p.hero==='corp'?'Цены с учётом скидок':'Цена за одну вещь'));
    const keys=special?['life','emp','drink']:Object.keys(goods);
    for(const k of keys){
      const price=offer(v,p,s.kind,k,s.sell);
      if(price==null)continue;
      const row=node(list,'div','product235');
      const glyph=node(row,'div','icon235');
      if(itemMeta2333[k])bagIcon2333(glyph,k);else glyph.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+(icons[k]||icons.loot)+'"/></svg>';
      const info=node(row,'div','desc235');
      const [title,detail]=k==='life'?catalog.life:itemMeta2333[k]?[meta2333(k)[0],meta2333(k)[3]]:catalog[k]||[goods[k].name,'Ресурс'];
      node(info,'strong','',title);
      node(info,'small','',detail);
      node(info,'span','',k==='life'?'Жизни   '+(p.lives??10)+'/'+maxLives2335(p):'В рюкзаке  ×'+(p.bag?.[k]||0));
      const actions=node(row,'div','actions235');
      const blocked=k==='life'&&(p.lives??10)>=maxLives2335(p)?'Максимум':!s.sell&&k!=='life'&&!canReceive2333(p,k)?'Рюкзак полон':!s.sell&&p.cash<price?'Мало средств':'';
      const confirm=k==='life'&&s.confirm;
      const b=node(actions,'button','buy235');
      node(b,'strong','',money(price));
      node(b,'small','',blocked||(confirm?'Подтвердить':s.sell?'Продать':'Купить'));
      b.setAttribute('aria-label',title+' · '+b.querySelector('small').textContent+' · '+money(price));
      b.disabled=!!blocked||!s.ready||s.busy||(!confirm&&s.confirm);
      b.onclick=()=>deal(s,k,price);
      if(confirm){
        const cancel=node(actions,'button','cancel235','Отмена');
        actions.prepend(cancel);
        cancel.onclick=()=>{s.confirm=false;s.message='';render(s,g)};
      }
    }
    if(!list.childElementCount)node(list,'p','','В рюкзаке нет вещей для продажи.');
    list.scrollTop=scroll;
  }
  function open(){
    const d=locationOf(g);
    if(!d||mySlot!==g.turn||active)return;
    const remote=!localCitySandbox&&!document.body.classList.contains('pc-direct');
    const s=active={slot:mySlot,i:d.i,kind:d.service,id:crypto.getRandomValues(new Uint32Array(3)).join('-'),day:g.day,target:ref,sandbox:localCitySandbox,remote,seq:0,ready:!remote,sell:false,tabs:[]};
    panel='store235';modal.classList.add('store235');$('mt').textContent=d.title;
    const root=$('mb');root.replaceChildren();scene(root,d);
    const menu=node(root,'section','stock235');menu.dataset.kind=d.service;
    const head=node(menu,'div','head235');
    node(head,'strong','',({shop:'Магазин',premium:'Премиум',blackmarket:'Чёрный рынок'})[s.kind]);
    s.cash=node(head,'b','');
    if(s.kind!=='blackmarket'){
      const nav=node(menu,'nav','');
      s.tabs=['Купить','Продать'].map((name,i)=>{
        const b=node(nav,'button','',name);
        b.onclick=()=>{s.sell=!!i;s.message='';s.list.scrollTop=0;render(s,g)};
        return b;
      });
    }
    s.note=node(menu,'div','msg235');s.note.setAttribute('aria-live','polite');
    s.raidRefresh=window.raid2345?.attach(menu,d,()=>active===s&&s.ready&&!s.busy&&!s.confirm);
    s.list=node(menu,'div','list235');render(s,g);
    if(!modal.open)modal.showModal();
    if(remote){
      s.timer=setInterval(()=>{if(s.ready)pulse(s)},60000);pulse(s,true);
    }
  }
  return {open,sync,reset};
})();
window.modules230.add('shops');
