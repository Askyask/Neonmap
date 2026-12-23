// District architecture is static. Ownership is the only dynamic appearance.
// The same small, lazy image cache is shared by the room map and phone atlas.
window.shelterFacades2344=(()=>{
  'use strict';
  const themes=Object.freeze({
    'north-west':{key:'mutant',name:'Био-логово Мутанта'},
    'north':{key:'robot',name:'Лаборатория Робота'},
    'north-east':{key:'merc',name:'Лагерь Наёмника'},
    'west':{key:'gennady',name:'Хоромы Геннадия'},
    'east':{key:'industrial',name:'Гараж Механика'},
    'south-west':{key:'corp',name:'Штаб Корпората'},
    'south':{key:'octopus',name:'Причал Осьминога'},
    'south-east':{key:'veteran',name:'Лесное убежище'}
  });
  const images=new Map();
  function title(site){return themes[site?.id]?.name||'Убежище';}
  function color(state){const k=state?.holder;return k&&k!=='neutral'?color2338(k):'#d7a7ff';}
  function image(site,refresh){
    const key=themes[site?.id]?.key;
    if(!key)return null;
    let entry=images.get(key);
    if(!entry){
      const img=new Image();
      entry={img,waiting:new Set(),status:'loading'};
      images.set(key,entry);
      const settle=status=>{
        entry.status=status;
        const callbacks=[...entry.waiting];entry.waiting.clear();
        callbacks.forEach(fn=>{try{fn();}catch(e){console.warn('Shelter facade redraw',e);}});
      };
      img.onload=()=>settle('ready');img.onerror=()=>settle('failed');
      img.src='game/media/facades/'+key+'.webp?v=2344';
    }
    if(entry.status==='ready')return entry.img;
    if(entry.status==='loading'&&typeof refresh==='function')entry.waiting.add(refresh);
    return null;
  }
  // All positions and sizes come from the existing building and door descriptor.
  // No route-grid changes, no state writes and no new Firebase keys.
  function bounds(door){
    const [,,px,py,,cx,cy,w,h]=door||[];
    if(![px,py,cx,cy,w,h].every(Number.isFinite)||w<=0||h<=0)return null;
    return Object.freeze({x:cx-w/2,y:cy-h,w,h});
  }
  function draw(ctx,site,x,y,w,h,refresh){
    if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)return false;
    const img=image(site,refresh);if(!img)return false;
    ctx.save();
    ctx.drawImage(img,x,y,w,h);
    ctx.restore();
    return true;
  }
  return {themes,title,color,bounds,draw};
})();
window.modules230.add('shelter-facades');
