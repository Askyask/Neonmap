// ELIZARIS 2.3.48 — local-only, deterministic canvas battle particles.
// Existing battle snapshots/ordered attack cues are the only inputs. Never mutates game state.
(() => {
  'use strict';
  const MAX=32, TAU=Math.PI*2;
  const color={strike:'#ffd38d',bullet:'#ffe7ac',laser:'#ff74cb',electric:'#7eeaff',acid:'#b3ff70',heal:'#73ffae',spawn:'#63eaff',revive:'#e3a6ff',death:'#ff797d',robotDeath:'#ffc77d',poison:'#c38aff',bleed:'#ff6a90',stun:'#ffe575',slow:'#8be6ff',buff:'#ffda77',shield:'#74c8ff',cleanse:'#e1fff2',energy:'#83ddff',area:'#ffae75',banish:'#bd9aff'};
  const life={hit:920,heal:950,spawn:950,revive:1150,death:850,robotDeath:950,poison:830,bleed:770,stun:850,slow:800,buff:850,shield:840,cleanse:820,energy:850,area:650,banish:800};
  const status={
    poison:['venom'],bleed:['bleed'],acid:['acid'],stun:['stunned'],slow:['slow','shotWeak','dogWeak'],
    shield:['shieldH','shieldPoints2334','def'],buff:['buffed','bonus','extra','adjBonus','dj2347','stimH','pills2334','helmet2334','cocktail2334','ratBonus','lionBonus']
  };
  const fields=[...new Set(Object.values(status).flat())];
  let previous=null,key=null,seen=0,fx=[],heavy=-Infinity,serial=0;
  let reduced=false;
  try{const mq=matchMedia('(prefers-reduced-motion: reduce)');reduced=mq.matches;
    mq.addEventListener?.('change',e=>{reduced=e.matches;});}catch(_){}
  const num=v=>Number(v)||0;
  const point=u=>[20+num(u.x)*30+(num(u.y)%2)*15,18+num(u.y)*26];
  const valid=u=>u&&Number.isFinite(u.x)&&Number.isFinite(u.y)&&u.x>=0&&u.x<15&&u.y>=0&&u.y<11;
  function pick(u){const out={id:u.id,k:u.k,x:u.x,y:u.y,side:u.side,hp:num(u.hp)};for(const f of fields)if(u[f])out[f]=num(u[f]);return out;}
  const isRobot=u=>typeof robot==='function'&&robot(u);
  function type(u,range){
    if(['laser','drone'].includes(u.k)&&range>1)return 'laser';
    if(['hacker','shieldbearer','welder2347'].includes(u.k))return 'electric';
    if(['slime','spitter'].includes(u.k))return 'acid';
    return range>1?'bullet':'strike';
  }
  const active=(u,fields)=>fields.some(k=>num(u[k])>0);
  const up=(o,u,fields)=>fields.some(k=>num(u[k])>Math.max(0,num(o[k])));
  function reset(){previous=null;key=null;seen=0;fx=[];heavy=-Infinity;serial=0;}
  function add(kind,u,now,extra={}){
    if(!valid(u)&&kind!=='energy')return;
    // Lifetime is local wall-clock monotonic. An event has no per-particle allocations.
    fx.push({kind,u,at:now,id:++serial,...extra});
    if(fx.length>MAX)fx.splice(0,fx.length-MAX);
  }
  function observe(b,now,roomKey=''){
    if(!b){reset();return;}
    const k=String(roomKey)+'|'+[b.instance230||b.key||'',b.pvp||'',b.guardJ||'',b.test||''].join('|');
    const events=Array.isArray(b.hdBEvents)?b.hdBEvents:[];
    let top=0;for(const e of events)top=Math.max(top,num(e.seq));
    const es=events.filter(e=>num(e.seq)>seen&&valid(e.from)&&valid(e.to));
    const units=Object.create(null);
    for(const u of Object.values(b.units||{}))if(valid(u))units[u.id]=pick(u);
    // Reconnect / first frame is a baseline, never replay stale events.
    if(!previous||k!==key||num(b.round)<previous.round||top<seen){
      reset();key=k;seen=top;previous={units,round:num(b.round),energy:num(b.energy),enemyEnergy:num(b.enemyEnergy)};return;
    }
    const old=previous.units;
    const damage=[];
    for(const [id,u] of Object.entries(units)){
      const o=old[id];
      if(!o){if(u.hp>0)add('spawn',u,now);continue;}
      if(o.hp<=0&&u.hp>0){add('revive',u,now);continue;}
      if(o.hp<=0)continue;
      if(u.hp<o.hp){
        const n=o.hp-Math.max(0,u.hp),matching=es.find(e=>e.to.id===id);
        damage.push({u,n,matching});
        if(u.hp<=0)add(isRobot(u)?'robotDeath':'death',u,now,matching?{waitSeq:matching.seq,waitUntil:now+1800}:{});
        if(n>=5&&!matching)heavy=now;
      }else if(u.hp>o.hp)add('heal',u,now,{n:u.hp-o.hp});
      if(u.hp<=0)continue;
      for(const [kind,fields] of Object.entries(status)){
        if(up(o,u,fields))add(kind,u,now);
      }
      if(['poison','bleed','acid','stun','slow'].some(kind=>active(o,status[kind])&&!active(u,status[kind]))&&u.hp>=o.hp&&num(b.round)===previous.round)add('cleanse',u,now);
    }
    for(const [id,o] of Object.entries(old))if(o.hp>0&&!units[id])add('banish',o,now);
    // Multi-target changes not represented by a direct attack (e.g. area attack/item)
    // receive a single expanding wave and individual damage amounts. No invented damage.
    const extras=damage.filter(e=>!e.matching);
    if(damage.length>=2&&extras.length){
      const targets=extras.length>=2?extras:damage;
      const a=targets[0].u;
      add('area',a,now,{targets:targets.slice(0,8).map(e=>e.u)});
      heavy=now;
    }
    for(const {u,n,matching} of damage){
      const o=old[u.id];
      let visual=matching?type(matching.from,matching.range):active(o,status.acid)?'acid':active(o,status.poison)?'poison':active(o,status.bleed)?'bleed':'strike';
      add('hit',u,now,{n,visual,...(matching?{waitSeq:matching.seq,waitUntil:now+1800}:{})});
    }
    for(const [field,side] of [['energy','a'],['enemyEnergy','e']]){
      const gain=num(b[field])-previous[field];
      if(gain>0&&(side==='a'||b.pvp)){
        // Round energy is already visible in HUD; show a pulse only for actual gains.
        const bank=Object.values(units).find(u=>u.side===side&&u.hp>0&&u.k==='atm2347');
        const anchor=bank||Object.values(units).find(u=>u.side===side&&u.hp>0);
        if(anchor)add('energy',anchor,now,{n:gain,side});
      }
    }
    seen=Math.max(seen,top);
    previous={units,round:num(b.round),energy:num(b.energy),enemyEnergy:num(b.enemyEnergy)};
    prune(now);
  }
  function prune(now){fx=fx.filter(f=>f.waitSeq!==undefined||now-f.at<(life[f.kind]||850));}
  function releaseCues(now,cue){
    for(const f of fx){
      if(f.waitSeq===undefined)continue;
      if(cue?.f?.seq===f.waitSeq||now>=f.waitUntil){
        f.at=cue?.f?.seq===f.waitSeq?Math.max(f.at,cue.start+420):now;
        if(f.kind==='hit'&&f.n>=5)heavy=f.at;
        delete f.waitSeq;delete f.waitUntil;
      }
    }
  }
  function path(ctx,points,col,width=1){
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();
    ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.stroke();
  }
  function ring(ctx,x,y,rx,ry,col,width=1.4,angle=0){
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(x,y,Math.max(.2,rx),Math.max(.2,ry),angle,0,TAU);ctx.stroke();
  }
  function dot(ctx,x,y,s,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);}
  function burst(ctx,x,y,p,col,seed,count=9,spread=23){
    const n=reduced?3:count;
    for(let i=0;i<n;i++){
      const a=i*TAU/n+seed*.71,r=3+(spread+(i%3)*4)*p,s=1+(i%3===0?1.3:0);
      const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.78;
      dot(ctx,xx,yy,s,i%3===0?'#fff4da':col);
      if(!reduced&&i%3===0)path(ctx,[[xx,yy],[xx-Math.cos(a)*4,yy-Math.sin(a)*3]],col,.8);
    }
  }
  function label(ctx,x,y,text,col,p){
    ctx.save();ctx.translate(x,y);
    // Correct the legacy perspective's non-uniform x/y scale for readable text.
    if(ctx.getTransform){const m=ctx.getTransform(),sx=Math.hypot(m.a,m.b),sy=Math.hypot(m.c,m.d);if(sx>0&&sy>0)ctx.scale(Math.min(1,sy/sx*1.1),1);}
    ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=2.8;ctx.strokeStyle='#101022';
    ctx.strokeText(text,0,0);ctx.fillStyle=col;ctx.fillText(text,0,0);ctx.restore();
  }
  // Use the SAME queued cue as the fighter attack pose. At most one animated projectile.
  function attack(ctx,cue,now){
    const e=cue?.f;if(!e||num(e.seq)>seen||!valid(e.from)||!valid(e.to))return;
    const t=(now-cue.start)/850;
    if(t<0||t>=1)return;
    let [ax,ay]=point(e.from),[x,y]=point(e.to);ay-=15;y-=16;
    const k=type(e.from,e.range),col=color[k],dx=x-ax,dy=y-ay,angle=Math.atan2(dy,dx);
    ctx.save();
    if(k==='strike'){
      if(t>=.24&&t<.68){
        const p=(t-.24)/.44;ctx.globalAlpha=(1-p)*.93;
        ctx.strokeStyle='#fff5c7';ctx.lineWidth=3-1.7*p;
        ctx.beginPath();ctx.arc(x,y,10+8*p,angle-1.25+p*.4,angle+1.1+p*.4);ctx.stroke();
        ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,14+8*p,angle-1.1+p*.4,angle+.9+p*.4);ctx.stroke();
      }
    }else if(t>=.17&&t<.51){
      const p=Math.min(1,(t-.17)/.33),xx=ax+dx*p,yy=ay+dy*p;
      ctx.globalAlpha=.92;
      if(k==='electric'||k==='laser'){
        const line=[[ax,ay]];
        for(let j=1;j<7;j++){
          const z=j/7,off=Math.sin(j*4.7+Math.floor(t*22)*2)*3;
          line.push([ax+dx*z-Math.sin(angle)*off,ay+dy*z+Math.cos(angle)*off]);
        }
        line.push([x,y]);
        ctx.globalAlpha=.31;path(ctx,line,col,5);ctx.globalAlpha=.96;path(ctx,line,k==='laser'?'#ffe0f5':'#d8ffff',1.5);
      }else{
        const tail=Math.max(0,p-.22);
        path(ctx,[[ax+dx*tail,ay+dy*tail],[xx,yy]],col,2);
        dot(ctx,xx,yy,3,k==='acid'?'#e2ff8d':'#fff6db');
        if(t<.27){ring(ctx,ax,ay,5,4,col,2);burst(ctx,ax,ay,p,col,num(e.seq),5,8);}
      }
    }
    // Impact sparks aligned with the queued hit animation. HP text comes from the snapshot.
    if(t>=.49&&t<.90){const p=(t-.49)/.41;ctx.globalAlpha=1-p;
      ring(ctx,x,y,4+16*p,3+11*p,col,1.7);burst(ctx,x,y,p,col,num(e.seq),8,17);}
    ctx.restore();
  }
  function event(ctx,f,now){
    if(f.waitSeq!==undefined)return;
    const p=(now-f.at)/(life[f.kind]||850);
    if(p<0||p>=1)return;
    let [x,y]=point(f.u),col=color[f.kind]||color[f.visual]||color.strike;
    const a=Math.min(1,(1-p)*1.7);
    ctx.save();ctx.globalAlpha=a;
    switch(f.kind){
      case 'hit':{
        col=color[f.visual]||color.strike;
        burst(ctx,x,y-13,p,col,f.id,9,21);
        if(p<.37)ring(ctx,x,y-13,5+20*p,4+14*p,col,1.6);
        label(ctx,x,y-26-(reduced?4:p*19),'−'+f.n,'#ff9a9d',p);break;
      }
      case 'heal':{
        ring(ctx,x,y+6,10+13*p,4+6*p,col,1.5);
        for(let i=0;i<(reduced?2:5);i++){
          const xx=x+Math.sin(i*2.4+p*1.2)*13,yy=y-8-p*30+i%2*4;
          dot(ctx,xx,yy,2,col);ctx.fillStyle=col;ctx.fillRect(xx-3,yy-1,6,2);ctx.fillRect(xx-1,yy-3,2,6);
        }
        label(ctx,x,y-28-(reduced?3:p*13),'+'+f.n+' HP',col,p);break;
      }
      case 'spawn':case 'revive':case 'banish':{
        if(f.kind==='spawn')col=f.u.side==='e'?'#ff8ac3':'#63eaff';
        const r=f.kind==='banish'?23-15*p:7+18*p;
        ring(ctx,x,y+7,r,r*.4,col,1.9);ring(ctx,x,y+7,r*.76,r*.31,'#effaff',.8);
        if(!reduced){
          ctx.globalAlpha=a*.22;ctx.fillStyle=col;ctx.fillRect(x-5,y-48,10,54);
          ctx.globalAlpha=a*.88;for(let i=0;i<6;i++){
            const ang=i*TAU/6+p*1.8,xx=x+Math.cos(ang)*r,yy=y+6+Math.sin(ang)*r*.4-27*p;
            dot(ctx,xx,yy,2,i%2?col:'#ffffff');
          }
        }
        ctx.globalAlpha=a;label(ctx,x,y-33,(f.kind==='revive'?'ВОСКРЕШЁН':f.kind==='banish'?'ИСЧЕЗ':f.u.k==='policeofficer'?'ПОДКРЕПЛЕНИЕ':'ПРИЗЫВ'),col,p);break;
      }
      case 'death':case 'robotDeath':{
        const metal=f.kind==='robotDeath';
        burst(ctx,x,y-10,p,col,f.id,metal?12:7,metal?28:18);
        if(metal&&!reduced){
          ctx.globalAlpha=a*.2;ctx.fillStyle='#b0bbd5';
          for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x+(i-1)*6+4*p,y-13-i*5-26*p,4+i+5*p,0,TAU);ctx.fill();}
        }
        break;
      }
      case 'poison':case 'acid':case 'bleed':{
        for(let i=0;i<(reduced?3:7);i++){
          const dx=Math.sin(i*2.7+p*2)*13,dy=-6-i%3*4-p*20;
          dot(ctx,x+dx,y+dy,2+i%2,col);
        }
        ring(ctx,x,y+4,9+12*p,4+5*p,col,1.3);
        label(ctx,x,y-36,f.kind==='poison'?'ЯД':f.kind==='acid'?'КИСЛОТА':'КРОВОТЕЧ.',col,p);break;
      }
      case 'stun':{
        for(let i=0;i<3;i++){const xx=x+Math.cos(i*TAU/3+p*2)*13,yy=y-34+Math.sin(i*TAU/3+p*2)*4;
          path(ctx,[[xx-3,yy],[xx+3,yy]],col,1.3);path(ctx,[[xx,yy-3],[xx,yy+3]],col,1.3);}
        break;
      }
      case 'slow':case 'buff':case 'shield':case 'cleanse':{
        ring(ctx,x,y+5,11+11*p,5+6*p,col,1.6);
        if(f.kind==='shield')ring(ctx,x,y-12,14+p*4,22+p*4,col,1.2);
        else burst(ctx,x,y-10,p,col,f.id,6,16);
        label(ctx,x,y-34,{slow:'СЛАБОСТЬ',buff:'УСИЛЕНИЕ',shield:'ЗАЩИТА',cleanse:'ЭФФЕКТ СНЯТ'}[f.kind],col,p);break;
      }
      case 'energy':{
        ring(ctx,x,y+5,9+11*p,4+5*p,col,1.2);
        path(ctx,[[x+2,y-26],[x-3,y-17],[x+3,y-17],[x-2,y-8]],col,1.8);
        label(ctx,x,y-39-(reduced?0:8*p),'+'+f.n+' ЭН.',col,p);break;
      }
      case 'area':{
        const points=f.targets.map(point),cx=points.reduce((s,z)=>s+z[0],0)/points.length,cy=points.reduce((s,z)=>s+z[1],0)/points.length;
        const rr=Math.min(42,Math.max(15,...points.map(z=>Math.hypot(z[0]-cx,z[1]-cy)))*.65);
        ring(ctx,cx,cy+3,8+rr*p,4+rr*.58*p,col,2.1);
        for(const [xx,yy] of points)ring(ctx,xx,yy+5,6+12*p,3+6*p,col,.9);
        break;
      }
    }
    ctx.restore();
  }
  function statuses(ctx,b,now){
    ctx.save();ctx.font='bold 7px monospace';ctx.textAlign='center';
    for(const u of Object.values(b.units||{})){
      if(!valid(u)||u.hp<=0)continue;
      const selected=['poison','bleed','acid','stun','slow','shield'].filter(k=>active(u,status[k])).slice(0,3);
      if(!selected.length)continue;
      const [x,y]=point(u);
      selected.forEach((k,i)=>{
        const xx=x+18,yy=y+3-i*9;
        ctx.fillStyle='#101122';ctx.fillRect(xx-4,yy-6,8,8);
        ctx.strokeStyle=color[k];ctx.lineWidth=.65;ctx.strokeRect(xx-4,yy-6,8,8);
        ctx.fillStyle=color[k];ctx.fillText({poison:'Я',bleed:'К',acid:'A',stun:'!',slow:'↓',shield:'Щ'}[k],xx,yy);
      });
    }
    ctx.restore();
  }
  function paint(ctx,b,now,cue){
    if(!b)return;releaseCues(now,cue);prune(now);ctx.save();
    // Clip only horizontal edges / bottom, allow art to extend above first row.
    ctx.beginPath();ctx.rect(-10,-100,500,405);ctx.clip();
    attack(ctx,cue,now);
    for(const f of fx)event(ctx,f,now);
    statuses(ctx,b,now);ctx.restore();
  }
  function shake(ctx,now){
    const t=now-heavy;
    if(reduced||t<0||t>170)return;
    const s=(1-t/170)*1.7;
    ctx.translate(Math.sin(t*.095)*s,Math.cos(t*.11)*s*.6);
  }
  window.battleFX2348={observe,paint,shake,reset,inspect:()=>({key,seen,events:fx.map(f=>({...f})),reduced,heavy})};
})();
window.modules230.add('battle-fx2348');
