// Match results are stored alongside the gameplay transaction, never on a separate timer.
(() => {
  'use strict';
  const participants=v=>gameSlots2338(v).filter(k=>v.members?.[k]);
  const empty=()=>({wins:0,losses:0,permanentLosses:0,bossWins:0,police:0,casinoNet:0,casinoSpins:0,raids:0,raidWins:0,income:0,spent:0,turns:0,turnMs:0});
  const stats=p=>p?.matchStats2343;
  const add=(p,k,n=1)=>{const s=stats(p);if(s)s[k]=(Number(s[k])||0)+n;};
  const num=x=>Number.isFinite(x)?x:0;
  const shelters=(v,k)=>Object.values(v.shelters237||{}).filter(z=>z.holder===k).length;
  const reason=v=>v.resultG?.winner?(shelters(v,v.resultG.winner)===8?'shelters':'survivor'):'draw';
  const clock=()=>Date.now();
  function annotate(v,now) {
    if(!v?.resultG)return;
    v.resultG.reason2343=v.resultG.reason2343||reason(v);
    v.resultG.endedAt2343=v.resultG.endedAt2343||now;
  }
  function mutate(v,fn) {
    if(v?.save2349?.paused===true)return;
    const now=clock(), started=!!v?.started, ended=!!v?.resultG, oldDay=v?.day, oldTurn=v?.turn;
    const before=Object.fromEntries(v?participants(v).map(k=>[k,{cash:num(v[k].cash),police:!!v[k].police}]):[]);
    const out=fn(v);
    if(!out||typeof out!=='object')return out;
    if(!started&&out.started) {
      out.match2343={startedAt:now,turnAt:now};
      participants(out).forEach(k=>out[k].matchStats2343=empty());
    } else if(started&&!ended&&out.match2343) {
      for(const k of participants(out)) {
        const prior=before[k];if(!prior)continue;
        const p=out[k],delta=num(p.cash)-prior.cash;
        if(delta>0)add(p,'income',delta);
        if(delta<0)add(p,'spent',-delta);
        if(!prior.police&&p.police)add(p,'police');
      }
      if(oldDay!==out.day||oldTurn!==out.turn||out.resultG) {
        const p=out[oldTurn],duration=now-Number(out.match2343.turnAt);
        if(Number.isFinite(duration)&&duration>=0){add(p,'turns');add(p,'turnMs',duration);}
        out.match2343.turnAt=now;
      }
    }
    if(out.resultG)annotate(out,now);
    return out;
  }
  const oldResult=checkResultG;
  checkResultG=function(v) {
    if(v.resultG)return true;
    const result=oldResult(v);
    if(v.resultG)annotate(v,clock());
    return result;
  };
  const oldHealth=saveHealth;
  saveHealth=function(p,...args) {
    const n=stats(p)?healthRecords(p).length:0;
    const result=oldHealth(p,...args);
    if(stats(p))add(p,'permanentLosses',Math.max(0,n-healthRecords(p).length));
    return result;
  };
  const oldSpin=applyCasinoSpin2337;
  applyCasinoSpin2337=function(p,spin) {
    const ok=oldSpin(p,spin);
    if(ok){add(p,'casinoNet',spin.delta);add(p,'casinoSpins');}
    return ok;
  };
  function installFinish() {
    const old=finish;
    finish=function(v,win) {
      const b=v.battle,k=v.turn,rival=b?.pvp,boss=v.gangs?.[b?.key]?.bossF;
      const regular=b&&v.started&&!b.test&&!b.sandbox&&(!v.resultG)&&!(win&&!b.pvp&&!b.shelter237&&!b.guardJ&&!b.police100&&!v.gangs?.[b.key]);
      const out=old(v,win);
      if(regular&&!v.battle){
        add(v[k],win?'wins':'losses');
        if(rival)add(v[rival],win?'losses':'wins');
        if(win&&boss&&!rival)add(v[k],'bossWins');
      }
      return out;
    };
  }

  const lines={
    mutant:'Я просил просто оставить мне подвал. Теперь придётся жить во всём городе.',
    corp:'Напоминаю: захват города не входит в стоимость базового тарифа.',
    merc:'Контракт выполнен. Кто платит за переработку?',
    robot:'Город успешно присоединён. Обновление прошивки не требуется.',
    gennady:'Я вообще-то за тапочками вышел.',
    octopus:'Восемь рук. И ни одной свободной, чтобы аплодировать.',
    industrial:'Починила город. Гарантия до первого взрыва.',
    veteran:'А я говорил: раньше всё работало нормально.'
  };
  const reasons={shelters:'Все восемь убежищ под контролем',survivor:'Последний герой в игре',draw:'Никто не остался в игре'};
  let root=null,signature='',busy=false;
  function el(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=String(txt);return x;}
  function name(v,k){return heroes[v[k]?.hero]||labels[k]||'Игрок';}
  const fmt=n=>Number.isFinite(n)?Math.round(n).toLocaleString('ru-RU'):'—';
  const signed=n=>Number.isFinite(n)?(n>0?'+':'')+fmt(n):'—';
  function duration(ms) {
    if(!Number.isFinite(ms)||ms<0)return '—';
    const min=Math.floor(ms/60000),sec=Math.floor(ms/1000)%60;
    return min>=60?Math.floor(min/60)+' ч '+min%60+' мин':min?min+' мин '+sec+' с':sec+' с';
  }
  function portrait(v,k,cls) {
    const img=el('img',cls);
    img.alt=name(v,k);img.src=heroConceptArt174[v[k]?.hero]||'';
    img.onerror=()=>{img.style.visibility='hidden';};
    return img;
  }
  function awards(v,ks) {
    const out=[];
    function highest(title,desc,get,display=fmt,filter=()=>true) {
      const a=ks.filter(k=>stats(v[k])&&filter(k)).map(k=>({k,n:get(stats(v[k]))})).filter(z=>Number.isFinite(z.n)&&z.n>0);
      if(!a.length)return;
      const n=Math.max(...a.map(z=>z.n));
      out.push({title,desc:desc+' · '+display(n),names:a.filter(z=>z.n===n).map(z=>name(v,z.k)).join(', ')});
    }
    highest('Олигарх','Больше всех поступлений',s=>s.income,n=>fmt(n)+' ¢');
    highest('Спонсор казино','Проиграл больше всех',s=>-s.casinoNet,n=>fmt(n)+' ¢');
    highest('Любимец полиции','Встречи с полицией',s=>s.police);
    highest('Ритуальные услуги','Наёмники потеряны навсегда',s=>s.permanentLosses);
    highest('Гроза касс','Удачные ограбления',s=>s.raidWins||0);
    highest('Гроза боссов','Побеждено боссов',s=>s.bossWins);
    highest('Черепаха','Среднее время хода',s=>s.turns>0?Math.round(s.turnMs/s.turns):0,duration,k=>!isBot2338(v,k));
    return out;
  }
  function goHome() {
    detachRoom230();const url=new URL(location.href);url.search='';url.hash='';location.assign(url.href);
  }
  function canRematch(v){return !!uid&&(v.host||v.owner)===uid;}
  function freshRoom(v,seed) {
    const next=window.engine265(seed);
    next.members={};
    const single=v.controllerMode==='single';
    for(const k of slots)if(v.members?.[k]&&!isBot2338(v,k)&&(!single||!Object.keys(next.members).length))next.members[k]=v.members[k];
    for(const k of slots)if(v[k]?.hero&&next[k])next[k].hero=v[k].hero;
    for(const k of ['owner','host','roomCode2330','limit','controllerMode','mode','botMode2338','fm'])if(v[k]!==undefined)next[k]=v[k];
    next.started=false;
    return next;
  }
  async function rematch(button,notice) {
    if(busy||!ref||!g?.resultG||!canRematch(g))return;
    busy=true;button.disabled=true;notice.textContent='Готовим новый город…';
    const target=ref,stamp=g.resultG.endedAt2343,seed=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
    try {
      const result=await target.transaction(v=>{
        if(ref!==target||!v?.resultG||v.resultG.endedAt2343!==stamp||!canRematch(v))return;
        return freshRoom(v,seed);
      },undefined,false);
      if(!result.committed)throw Error('Комната изменилась');
    } catch(e){if(notice.isConnected)notice.textContent='Не удалось начать реванш. '+(e.message||'Повторите попытку.');}
    finally{busy=false;button.disabled=false;}
  }
  function reset(){if(root){root.remove();root=null;}signature='';busy=false;}
  function fanfare(v) {
    // A short original synth cue on the display only; respects the existing audio settings.
    if(mySlot&& !document.body.classList.contains('pc-direct'))return;
    if(!fmCtx||fmCtx.state!=='running'||!fmState(v).on||fmState(v).playlistUrl)return;
    try {
      const t=fmCtx.currentTime+.08,volume=Math.max(0,Math.min(1,fmState(v).volume/100));
      if(!volume)return;
      const notes=[57,60,64,69,67,64,72,69,69,72,76,81];
      notes.forEach((m,i)=>{
        const o=fmCtx.createOscillator(),a=fmCtx.createGain(),start=t+i*.21;
        o.type=i%3===0?'triangle':'sine';o.frequency.value=440*Math.pow(2,(m-69)/12);
        a.gain.setValueAtTime(.0001,start);a.gain.exponentialRampToValueAtTime(.07*volume+.0001,start+.04);
        a.gain.exponentialRampToValueAtTime(.0001,start+(i===notes.length-1?.65:.26));
        o.connect(a);a.connect(fmCtx.destination);o.start(start);o.stop(start+(i===notes.length-1?.7:.31));
      });
    }catch(e){console.warn('Finale cue',e);}
  }
  function statTable(v,ordered) {
    const scroll=el('div','match43-table-wrap'),table=el('table','match43-table');
    const head=el('thead'),hr=el('tr');
    ['Герой','Ур.','Жизни','Убежища','Казна','Победы','Поражения','Потери','Грабежи'].forEach(x=>hr.append(el('th','',x)));
    head.append(hr);table.append(head);const body=el('tbody');
    for(const k of ordered){
      const p=v[k],s=stats(p),tr=el('tr',k===v.resultG.winner?'match43-winner':'');
      const first=el('td'),person=el('div','match43-person');
      const info=el('div');info.append(el('strong','',name(v,k)),el('small','',playerLabel2338(v,k)));
      person.append(portrait(v,k,'match43-avatar'),info);first.append(person);tr.append(first);
      [level(p),p.lives??10,shelters(v,k),fmt(p.cash)+' ¢',s?fmt(s.wins):'—',s?fmt(s.losses):'—',s?fmt(s.permanentLosses):'—',s?fmt(s.raids||0):'—'].forEach(n=>tr.append(el('td','',n)));
      body.append(tr);
    }
    table.append(body);scroll.append(table);return scroll;
  }
  function personal(v,k) {
    const p=v[k],s=stats(p),section=el('section','match43-personal');
    const header=el('div','match43-person');header.append(portrait(v,k,'match43-avatar'),el('h2','',name(v,k)+' · '+(k===v.resultG.winner?'Победа':'Партия окончена')));section.append(header);
    const grid=el('div','match43-stats');
    const metrics=[['Уровень',level(p)],['Жизни',p.lives??10],['Убежища',shelters(v,k)],['Казна',fmt(p.cash)+' ¢'],['Победы',s?fmt(s.wins):'—'],['Поражения',s?fmt(s.losses):'—'],['Потери навсегда',s?fmt(s.permanentLosses):'—'],['Казино',s?signed(s.casinoNet)+' ¢':'—'],['Поступления',s?fmt(s.income)+' ¢':'—'],['Расходы',s?fmt(s.spent)+' ¢':'—'],['Ограбления',s?fmt(s.raids||0):'—'],['Удачные',s?fmt(s.raidWins||0):'—']];
    metrics.forEach(([label,value])=>{const x=el('div');x.append(el('small','',label),el('strong','',value));grid.append(x);});
    section.append(grid);return section;
  }
  function sync(v) {
    if(!v?.resultG||!v.started){reset();return false;}
    const key=[ref?.toString(),v.resultG.winner,v.resultG.endedAt2343,mySlot,canRematch(v)].join('|');
    if(root&&signature===key)return true;
    const first=!root;reset();signature=key;
    if($('modal').open)$('modal').close();
    panel=''; selectedReserve=-1;
    document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close();}catch(e){}});
    root=el('main','match43'+(mySlot&&!document.body.classList.contains('pc-direct')?' match43-phone':''));
    root.id='match-finale2343';root.setAttribute('aria-label','Итоги партии');
    const wrap=el('div','match43-inner');
    const top=el('header','match43-top');top.append(el('span','match43-logo','ELIZARIS'),el('span','match43-day','ДЕНЬ '+v.day));
    wrap.append(top);
    const p=v.resultG.winner,ends=v.resultG.endedAt2343,starts=v.match2343?.startedAt;
    const hero=el('section','match43-hero'),copy=el('div','match43-copy');
    if(p&&v[p])hero.append(portrait(v,p,'match43-hero-art'));
    copy.append(el('div','match43-kicker',p?'ПОБЕДИТЕЛЬ':'ПАРТИЯ ЗАВЕРШЕНА'),el('h1','',p?name(v,p):'ГОРОД НЕ ДОСТАЛСЯ НИКОМУ'));
    if(p)copy.append(el('div','match43-owner',playerLabel2338(v,p)),el('p','match43-quote','«'+(lines[v[p]?.hero]||'Вот и всё.')+'»'));
    const why=el('div','match43-summary');
    why.append(el('span','',reasons[v.resultG.reason2343||reason(v)]||'Партия завершена'));
    if(Number.isFinite(ends)&&Number.isFinite(starts)&&ends>=starts)why.append(el('span','',duration(Math.max(0,ends-starts-(Number(v.match2343?.pausedMs)||0)))));
    copy.append(why);hero.append(copy);wrap.append(hero);
    if(mySlot&&v[mySlot]&&v.members?.[mySlot]&&!isBot2338(v,mySlot))wrap.append(personal(v,mySlot));
    const ks=participants(v).sort((a,b)=>Number(b===p)-Number(a===p)||shelters(v,b)-shelters(v,a)||(v[b].lives??10)-(v[a].lives??10));
    const results=el('section','match43-results');results.append(el('h2','','ИТОГИ ИГРОКОВ'),statTable(v,ks));wrap.append(results);
    const trophies=awards(v,ks);if(trophies.length){const section=el('section','match43-awards');section.append(el('h2','','НАГРАДЫ ПАРТИИ'));const grid=el('div','match43-awards-grid');for(const a of trophies){const card=el('article','match43-award');card.append(el('small','',a.title),el('strong','',a.names),el('span','',a.desc));grid.append(card);}section.append(grid);wrap.append(section);}
    if(!v.match2343)wrap.append(el('p','match43-note','Эта партия началась до обновления. Подробная статистика доступна со следующей партии.'));
    const controls=el('footer','match43-controls'),notice=el('span','match43-note');
    if(canRematch(v)){const b=el('button','match43-primary','Реванш');b.type='button';b.onclick=()=>rematch(b,notice);controls.append(b);}
    else notice.textContent='Реванш может начать хозяин комнаты.';
    const home=el('button','match43-secondary','В главное меню');home.type='button';home.onclick=goHome;controls.append(home,notice);wrap.append(controls);
    root.append(wrap);document.body.append(root);
    if(first)fanfare(v);
    return true;
  }
  window.match2343={mutate,sync,reset,installFinish,freshRoom,awards};
  window.modules230.add('finale');
})();
