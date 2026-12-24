// Interactive bars for city56. Only the visit id and door are shared.
window.bars231 = (() => {
  const themes = [
    ['The Wrench','Бруно','#ffac52','За бильярдом сидят двое. Бери того, кто проигрывает. Второй жульничает.'],
    ['Pink Palace','Вивьен','#ff78c1','Поднимайся в ложу. Если спросят, ты со мной.'],
    ['Дыра','Рута','#beef49','Стакан держи при себе. Здесь даже лёд воруют.'],
    ['Neon Lounge','Эйда','#52edff','У тебя пропущенный вызов из завтрашнего дня. Соединить?']
  ];
  const styles = {S22:0,P2:0,N6:1,S12:2,D5:0,N9:3};
  const modal = $('modal');
  let local, screen, timer, lastKey;
  function door(v) {
    if (!v?.started || v.battle || v.resultG || v.cityMap257 !== 'city56') return;
    const p=v[v.turn];
    if (!p || p.police) return;
    return window.barDoor231(p);
  }
  function matches(v,m) {
    const d=door(v);
    return !!(m && d && m.slot===v.turn && m.day===v.day && m.i===d.i);
  }
  function scene(d) {
    const i=d.style ?? styles[d.code] ?? 0, [name,host,color,line]=themes[i];
    const el=document.createElement('section');
    el.className='barScene231 b'+i;
    el.style.setProperty('--neon',color);
    el.innerHTML='<div class="barArt231"><i></i></div><header><small></small><strong></strong></header><footer><b></b><div></div></footer>';
    el.querySelector('small').textContent=d.title.toUpperCase();
    el.querySelector('strong').textContent=name;
    el.querySelector('b').textContent=host;
    el.querySelector('footer div').textContent=line;
    return el;
  }
  function hide() {
    screen?.remove(); screen=null;
    clearTimeout(timer);
  }
  function sync(v) {
    const m=v?.barVisit231;
    if(local && (!matches(v,local) || (m && m.id!==local.id && m.id!==local.previous))) close(false);
    if(mySlot || !matches(v,m)) {hide();return}
    const key=m.id+'-'+m.pulse;
    if(key===lastKey)return;
    lastKey=key;
    if(screen?.dataset.id!==m.id) {
      hide();
      screen=scene(door(v));
      screen.id='barTV231';
      screen.dataset.id=m.id;
      document.body.append(screen);
    }
    clearTimeout(timer);
    timer=setTimeout(hide,120000);
  }
  function close(send=true) {
    const s=local;
    if(!s)return;
    local=null;
    clearInterval(s.clock);
    modal.classList.remove('bar231');
    if(panel==='bar') {
      panel='';
      $('mb').replaceChildren();
      if(modal.open)modal.close();
    }
    if(send && s.remote && ref===s.target)update(v=>{
      if(v.barVisit231?.id===s.id)delete v.barVisit231;
      return v;
    });
  }
  modal.addEventListener('close',()=>{if(!modal.open)close()});
  function reset(){close(false);hide();lastKey=null}
  function pulse(s) {
    const {id,i,day,slot}=s, pulse=++s.pulse;
    update(v=>{
      if(!matches(v,s) || (pulse>1 && v.barVisit231?.id!==id))return v;
      v.barVisit231={id,i,day,slot,pulse};
      delete v.shelterVisit2318;
      return v;
    });
  }
  function price(v,p) {
    return Math.floor(goods.drink.buy*(p.upgrades?.discount ? .95:1)*(p.hero==='corp' ? .9:1)*cityPriceI(v,p,'drink','bar'));
  }
  function order(s,buy) {
    if(s!==local)return;
    update(v=>{
      if(!matches(v,s))return v;
      const p=v[v.turn], cost=price(v,p);
      p.bag=p.bag||{};
      if(buy && p.cash>=cost){if(!addBag2333(p,"drink")){v.notice=BAG_FULL2333;return v}p.cash-=cost}
      else if(!buy){cityItem2334(v,s.slot,"drink")}
      return v;
    });
    if(localCitySandbox)render(s);
  }
  function render(s) {
    const p=g[g.turn], size=getRoster(p).length, cap=cap60(p), count=p.bag?.drink||0;
    const cost=price(g,p), key=[size,cap,count,cost,p.cash,g.moves,s.tab,s.unit,p.upgrades?.diplomat,bagSize2333(p)].join('/');
    if(key===s.key)return;
    s.key=key;
    const root=s.root, list=root.querySelector('.barList231');
    const scroll=list.scrollTop;
    root.querySelector('.barBalance231').textContent=p.cash+' ¢';
    root.querySelector('.barCount231').textContent='Отряд '+size+' / '+cap;
    root.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.tab)));
    list.replaceChildren();
    const item=(tag,text,fn,parent=list)=>{
      const el=document.createElement(tag);el.textContent=text;
      if(fn)el.onclick=fn;
      parent.append(el);return el;
    };
    if(s.tab===1) {
      item('h3','Энергетик');
      item('p','+3 шага до конца дня · Осталось '+g.moves);
      item('p','В рюкзаке × '+count);
      item('button','Купить за '+cost+' ¢',()=>order(s,true)).disabled=p.cash<cost||!canReceive2333(p,'drink');
      item('button','Выпить из рюкзака',()=>order(s,false)).disabled=!count;
    } else {
      const fee=k=>Math.floor(prices[k]*(p.upgrades?.diplomat ? .95 : 1));
      if(s.unit) {
        const k=s.unit,t=types[k],paid=fee(k);
        item('button','‹ Все бойцы',()=>{s.unit=null;render(s)});
        item('h3',t[0]);
        item('p','Атака '+t[1]+' · Здоровье '+t[2]+' · Энергия '+t[3]);
        item('p',unitPassive(k));
        const reason=size>=cap?'Отряд заполнен':p.cash<paid?'Не хватает кредитов':'';
        item('button',reason||'Нанять за '+paid+' ¢',()=>{
          if(local!==s)return;
          close();hireUnit(k);
        }).disabled=!!reason;
      } else for(const k of Object.keys(prices)) {
        if(!types[k]||!prices[k])continue;
        const t=types[k], b=item('button','',()=>{s.unit=k;s.scroll=list.scrollTop;render(s)});
        b.className='barRow231';
        const img=item('img','',null,b);
        img.alt='';img.loading='lazy';img.onerror=()=>img.remove();
        if(art96[k])img.src=art96[k];else img.remove();
        const desc=item('span',t[0],null,b);
        item('small','АТК '+t[1]+'   HP '+t[2]+'   ЭН '+t[3],null,desc);
        item('b',fee(k)+' ¢',null,b);
      }
    }
    list.scrollTop=s.unit||s.tab?0:s.scroll??scroll;
    s.scroll=null;
  }
  function open() {
    const d=door(g);
    if(!d || g.turn!==mySlot){close();return}
    if(local && matches(g,local) && modal.open){render(local);return}
    close();
    const s=local={id:crypto.getRandomValues(new Uint32Array(3)).join('-'),i:d.i,day:g.day,slot:g.turn,
      previous:g.barVisit231?.id,target:ref,remote:!!ref&&!localCitySandbox&&!document.body.classList.contains('pc-direct'),pulse:0,tab:0};
    panel='bar';
    modal.classList.add('bar231');
    const root=s.root=$('mb');
    $('mt').textContent='Бар';
    const art=scene(d);
    root.replaceChildren(art);
    const menu=document.createElement('section');
    menu.className='barMenu231';
    menu.style.setProperty('--neon',art.style.getPropertyValue('--neon'));
    menu.innerHTML='<div class="barHead231"><span class="barCount231"></span><b class="barBalance231"></b></div><nav><button>Наёмники</button><button>Напитки</button></nav><div class="barList231"></div>';
    root.append(menu);
    if(window.raid2345?.attach(menu,d,()=>local===s))menu.insertBefore(menu.lastElementChild,menu.querySelector('.barList231'));
    menu.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{s.tab=i;s.unit=null;s.scroll=0;render(s)});
    render(s);
    if(!modal.open)modal.showModal();
    if(s.remote){s.clock=setInterval(()=>pulse(s),60000);pulse(s)}
  }
  return {open,sync,reset};
})();
window.modules230.add('bars');
