// European wheel. One committed spin supplies both displays.
window.club232 = (() => {
  const order=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const names=['Красное','Чёрное','Зеро'], tau=2*Math.PI, step=tau/37;
  const color=casinoColor2337;
  const modal=$('modal'), id=()=>crypto.getRandomValues(new Uint32Array(3)).join('-');
  const door=v=>v?.cityMap257==='city56' && v.started && !v.resultG && !v.battle && v[v.turn] && !v[v.turn].police &&
    casinoDoors232.find(d=>d.x===v[v.turn].cityX && d.y===v[v.turn].cityY);
  const valid=(v,s)=>s && s.day===v?.day && s.slot===v?.turn && door(v)?.i===s.i && Number.isInteger(s.i);
  let player,tv,expiry,lastPulse;
  function wheel(canvas) {
    const c=canvas.getContext('2d'), R=320;
    canvas.width=canvas.height=640;
    c.translate(R,R);
    function disk(r,fill) {
      c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=fill;c.fill();
    }
    const gold=c.createLinearGradient(-200,-245,185,270);
    ['#85401b','#ffe797','#9f5316','#fff2bb','#a45513','#f7c86a'].forEach((s,i)=>gold.addColorStop(i/5,s));
    const wood=c.createRadialGradient(0,0,4,0,0,320);
    ['#2c100c','#913d20','#47120f','#aa4720','#26080a','#893c21','#18090b'].forEach((s,i)=>wood.addColorStop(i/6,s));
    disk(319,gold);disk(312,wood);disk(297,gold);disk(293,'#341219');disk(270,gold);
    c.save();c.textAlign='center';c.font='bold 21px Georgia,serif';
    for(let n of order){
      c.beginPath();c.moveTo(0,0);c.arc(0,0,267,-Math.PI/2-step*.48,-Math.PI/2+step*.48);c.closePath();
      c.fillStyle=['#bf1630','#161221','#00835b'][color(n)];c.fill();
      c.fillStyle='#fff4d0';c.fillText(n,0,-238);
      c.fillStyle='#0007';c.fillRect(-12,-224,24,35);
      c.fillStyle=gold;c.fillRect(-1,-289,2,10);c.rotate(step);
    }
    c.restore();disk(189,gold);disk(184,wood);disk(170,gold);disk(167,wood);
    for(let j=0;j<8;j++){
      c.rotate(tau/8);c.fillStyle=gold;c.fillRect(-2,-146,4,103);
      c.save();c.translate(0,-147);disk(6,gold);c.restore();
    }
    disk(91,gold);disk(85,'#240d12');disk(72,gold);disk(64,wood);
    for(let j=0;j<4;j++){
      c.rotate(tau/4);c.fillStyle=gold;c.fillRect(-7,-115,14,115);
      c.save();c.translate(0,-113);disk(15,gold);c.restore();
    }
    disk(35,gold);disk(27,'#5e3118');disk(22,gold);
  }
  function scene() {
    const el=document.createElement('div');
    el.className='hall232';
    el.innerHTML='<div class="brand232">♦ &nbsp; CASINO &nbsp; ♦</div><div class="wheel232"><canvas></canvas><i></i></div><div class="voice232" aria-live="polite"><b>МИРА &nbsp; / &nbsp; КРУПЬЕ</b><span>Ваши ставки, господа.</span></div>';
    wheel(el.querySelector('canvas'));
    return {el,rotor:el.querySelector('canvas'),ball:el.querySelector('i'),caption:el.querySelector('.voice232 span'),angle:0,orbit:0,radius:44};
  }
  function animate(s,a,done) {
    if(!a || a.id===s.spin || !order.includes(a.n))return;
    s.spin=a.id;
    cancelAnimationFrame(s.raf);
    clearTimeout(s.fallback);
    const start=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?150:3750;
    const from=s.angle,initial=s.orbit,base=s.radius;
    const end=tau*4-step*order.indexOf(a.n),finish=-tau*5;
    s.caption.textContent=names[a.pick]+' · '+a.stake+' ¢'+(a.boosted?' · Чип использован':'')+' — Ставки сделаны.';
    let last=-100;
    function tick(now){
      const t=Math.min(1,Math.max(0,(now-start)/dur));
      if(t<1)s.raf=requestAnimationFrame(tick);
      if(now-last<30 && t<1)return;
      last=now;
      s.angle=from+(end-from)*(1-(1-t)**2);
      const u=Math.min(1,t/.85);
      s.orbit=initial+(finish-(end-from)*.15**2-initial)*(1-(1-u)**2);
      if(t>=.85)s.orbit=finish+s.angle-end;
      s.radius=base+(44-base)*Math.min(1,t*8)-12*Math.min(1,Math.max(0,(t-.58)/.27));
      s.rotor.style.transform='rotate('+s.angle+'rad)';
      s.ball.style.left=(50+Math.sin(s.orbit)*s.radius)+'%';
      s.ball.style.top=(50-Math.cos(s.orbit)*s.radius)+'%';
      if(t===1){
        clearTimeout(s.fallback);
        s.angle=-step*order.indexOf(a.n);s.orbit=0;
        s.caption.textContent=a.n+' · '+names[color(a.n)]+'   '+(a.delta>0?' +':' ')+a.delta+' ¢'+(a.boosted?' · Чип использован':'');
        done?.();
      }
    }
    s.fallback=setTimeout(()=>{cancelAnimationFrame(s.raf);tick(start+dur+1)},dur+180);
    tick(start);
  }
  function hideTV(){clearTimeout(expiry);if(tv){clearTimeout(tv.fallback);cancelAnimationFrame(tv.raf);tv.el.remove();tv=null}}
  function sync(v){
    const m=v?.visit232;
    if(player && (!valid(v,player)|| (player.ready && m?.id!==player.id)))leave(false);
    if(mySlot || !valid(v,m)){hideTV();return}
    const key=m.id+'/'+m.pulse;
    if(lastPulse===key)return;
    lastPulse=key;
    if(tv?.id!==m.id){
      hideTV();tv=scene();tv.id=m.id;tv.el.id='tv232';document.body.append(tv.el);
    }
    animate(tv,m.spin);
    clearTimeout(expiry);expiry=setTimeout(hideTV,120000);
  }
  function leave(send=true){
    const s=player;if(!s)return;
    player=null;clearInterval(s.timer);cancelAnimationFrame(s.raf);
    clearTimeout(s.fallback);
    modal.classList.remove('club232');
    if(panel==='casino232'){
      panel='';$('mb').replaceChildren();
      if(modal.open)modal.close();
    }
    if(send && s.target===ref && !s.sandbox)update(v=>{
      if(v.visit232?.id===s.id)delete v.visit232;return v;
    });
    if(s.sandbox && g?.visit232?.id===s.id)delete g.visit232;
  }
  function reset(){leave(false);hideTV();lastPulse=null}
  modal.addEventListener('close',()=>{if(!modal.open)leave()});
  async function write(s,fn,opening=false){
    const apply=v=>{
      if(player!==s || !valid(v,s) || mySlot!==s.slot || (!opening && v.visit232?.id!==s.id))return;
      if(!s.sandbox && (s.target!==ref || v.members?.[s.slot]!==uid || (v[s.slot].lives??10)<=0))return;
      if(fn(v,v[s.slot])===false)return;
      v.visit232.pulse++;return v;
    };
    if(s.sandbox)return apply(g);
    const result=await gameTransaction2349(s.target,v=>window.match2343.mutate(v,apply),undefined,false);
    if(result.committed)return result.snapshot.val();
  }
  function refresh(s,p){
    s.cash.textContent=p.cash+' ¢';
    const stake=Number(s.amount.value),chips=bagCount2333(p,'casinochip'),canChip=casinoCanChip2337(p,s.pick,stake),eventBonus=cityCasinoBonus2346(g);
    if(!s.busy&&!canChip)s.useChip=false;
    s.form.querySelector('.odds232').textContent=s.busy?'Ставки закрыты':Number.isSafeInteger(stake)&&stake>=100&&stake<=p.cash?
      names[s.pick]+'  ·  При победе +'+stake*(s.pick===2?35:1)+' ¢'+(s.pick!==2&&(eventBonus||s.useChip&&canChip)?' · Шанс '+((18/37+(s.useChip&&canChip?CASINO_CHIP_BONUS2337:0)+eventBonus)*100).toFixed(1)+'%':'')+(s.pick!==2&&eventBonus?' · NEON FM +3 п.п.':''):'Минимальная ставка 100 ¢';
    s.play.disabled=s.busy || !s.ready || !Number.isSafeInteger(stake)||stake<100||stake>p.cash;
    s.play.textContent=s.busy?'Вращение…':!s.ready?'Подключение…':stake>p.cash?'Мало кредитов':!Number.isSafeInteger(stake)||stake<100?'Минимум 100 ¢':'Вращать';
    s.form.querySelectorAll('button:not(.play232), input').forEach(el=>el.disabled=s.busy||!s.ready);
    s.chipToggle.disabled=s.busy||!s.ready||!canChip;
    s.raidRefresh?.();
    s.chipToggle.setAttribute('aria-pressed',String(!!s.useChip&&canChip));
    s.chipToggle.textContent='Счастливый чип ×'+chips+(s.useChip&&canChip?' · Включён':' · +5 п.п.');
    s.chipHint.textContent=!chips?'Нет чипов':s.pick===2?'Зеро без чипа':stake>CASINO_CHIP_CAP2337?'Чип действует до 2 000 ¢':s.useChip?'Один чип будет списан при подтверждении ставки.':'Используется на одну ставку до 2 000 ¢';
    s.items.replaceChildren();
    for(const [k,item] of Object.entries(goods)){
      if(!p.bag?.[k]||!Number.isFinite(item.sell))continue;
      const b=document.createElement('button');
      b.textContent=item.name+' ×'+p.bag[k]+'   ·   Продать за '+cityResale2346(g,k)+' ¢';
      b.disabled=s.busy||!s.ready;
      b.onclick=()=>deal(s,k);s.items.append(b);
    }
    if(!s.items.childElementCount)s.items.textContent='Нет вещей для продажи';
  }
  async function deal(s,k){
    if(player!==s||s.busy||!s.ready)return;
    const pick=s.pick,stake=Number(s.amount.value),boosted=!k&&!!s.useChip;
    // Fix the outcome before the transaction. Retries cannot reroll the wheel.
    const eventBonus=cityCasinoBonus2346(g),salePrice=k?cityResale2346(g,k):null;
    const spin=k?null:makeCasinoSpin2337(pick,stake,boosted,id(),Math.random(),Math.random(),eventBonus);
    s.busy=true;refresh(s,g[s.slot]);
    try{
      const v=await write(s,(v,p)=>{
        if(k){
          if(!(p.bag?.[k]>0) || salePrice===null||cityResale2346(v,k)!==salePrice)return false;
          p.bag[k]--;p.cash+=salePrice;
        }else{
          if(cityCasinoBonus2346(v)!==eventBonus||v.visit232.spin?.id===spin.id||!applyCasinoSpin2337(p,spin))return false;
          v.visit232.spin=spin;
        }
        delete v.notice;releaseJ(v);
      });
      if(player!==s)return;
      if(!v)throw Error();
      const complete=()=>{if(player===s){s.busy=false;refresh(s,v[s.slot])}};
      if(k){s.caption.textContent='Продано · +'+salePrice+' ¢';complete()}
      else {s.useChip=false;animate(s,spin,()=>{
        const chip=document.createElement('span');
        chip.textContent=spin.n;
        chip.className='chip232 c'+color(spin.n);
        s.history.prepend(chip);
        if(s.history.childElementCount>7)s.history.lastChild.remove();
        complete();
      });}
    }catch(e){
      if(player===s){s.busy=false;s.caption.textContent='Операция не подтверждена. Проверьте баланс.';refresh(s,g[s.slot])}
    }
  }
  async function open(){
    const d=door(g);
    if(!d || g.turn!==mySlot || player)return;
    const s=player=Object.assign(scene(),{slot:mySlot,id:id(),day:g.day,i:d.i,target:ref,sandbox:localCitySandbox,pick:0,useChip:false});
    panel='casino232';modal.classList.add('club232');$('mt').textContent='Казино';
    const f=s.form=document.createElement('div');f.className='desk232';
    f.innerHTML='<header>РУЛЕТКА <b></b></header><nav><button>Ставки</button><button>Продажа</button></nav><div class="bets232"><div class="options232"><button>Красное<small>1 к 1</small></button><button>Чёрное<small>1 к 1</small></button><button>Зеро<small>35 к 1</small></button></div><div class="amount232"><button aria-label="Уменьшить на 100">−</button><input aria-label="Ставка в кредитах" type="number" step="1" min="100" inputmode="numeric" value="100"><button aria-label="Увеличить на 100">+</button></div><div class="bonus2337"><button class="usechip2337" type="button" aria-pressed="false">Счастливый чип</button><small class="chiphint2337"></small></div><button class="play232">Вращать</button><div class="odds232"></div><div class="tail232"><strong>ЗА ЭТИМ СТОЛОМ</strong><div class="history232"></div></div></div><div class="items232" hidden></div>';
    const get=q=>f.querySelector(q);
    s.history=get('.history232');s.cash=get('header b');s.amount=get('input');s.play=get('.play232');s.items=get('.items232');
    s.chipToggle=get('.usechip2337');s.chipHint=get('.chiphint2337');
    s.chipToggle.onclick=()=>{if(player===s&&!s.busy&&s.ready&&casinoCanChip2337(g?.[s.slot],s.pick,Number(s.amount.value))){s.useChip=!s.useChip;refresh(s,g[s.slot]);}};
    function select(q,i){f.querySelectorAll(q+' button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
    for(const q of ['nav','.options232']){
      select(q,0);f.querySelectorAll(q+' button').forEach((b,i)=>b.onclick=()=>{
        select(q,i);
        if(q==='nav'){s.items.hidden=!i;get('.bets232').hidden=!!i}
        else {s.pick=i;refresh(s,g[s.slot])}
      });
    }
    s.amount.oninput=()=>refresh(s,g[s.slot]);
    f.querySelectorAll('.amount232 button').forEach((b,i)=>b.onclick=()=>{
      s.amount.value=Math.max(100,Math.min(g[s.slot].cash,Math.floor(Number(s.amount.value))+(i?100:-100)));
      s.amount.oninput();
    });
    s.play.onclick=()=>deal(s);
    $('mb').replaceChildren(s.el,f);s.raidRefresh=window.raid2345?.attach(f,d,()=>player===s&&s.ready&&!s.busy);if(s.raidRefresh)f.insertBefore(f.lastElementChild,f.querySelector('nav'));refresh(s,g[s.slot]);
    if(!modal.open)modal.showModal();
    try{
      const state=await write(s,v=>{v.visit232={id:s.id,slot:s.slot,day:s.day,i:s.i,pulse:0};delete v.barVisit231;delete v.shelterVisit2318},true);
      if(s!==player)return;
      if(!state)throw Error();
      s.ready=true;refresh(s,state[s.slot]);
      if(!s.sandbox)s.timer=setInterval(()=>write(s,()=>{}).catch(()=>{}),60000);
    }catch(e){
      if(s===player){s.caption.textContent='Нет связи с комнатой. Войдите заново.';s.play.textContent='Нет связи'}
    }
  }
  return {open,sync,reset};
})();
window.modules230.add('casino');
