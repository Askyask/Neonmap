function playElizIntro() {
  const loader = $('eliz-loader');
  const car = loader.querySelector('img');
  const road = loader.querySelector('.eliz-road');
  const home = $('home');
  const sun = home.querySelector('.eliz-sun');
  const night = home.querySelector('.eliz-night');
  const title = $('versionHeading');
  const controls = home.querySelector('.eliz-controls');
  let elapsed = 0;
  let previous;
  let phase = 'loading';
  function frame(now) {
    // Count rendered time so a suspended tab or a slow first frame can't skip a scene.
    elapsed += previous === undefined ? 0 : Math.min(40, now - previous);
    previous = now;
    if (phase === 'loading') {
      const offset = Math.round(13 * Math.sin(elapsed / 100));
      car.style.transform = `translate(${offset}px,${Math.round(2 * Math.sin(elapsed / 43))}px)`;
      car.style.filter = elapsed % 320 < 160 ? 'brightness(1.3)' : 'brightness(.88)';
      road.style.backgroundPosition = `-${Math.floor(elapsed / 6) % 28}px 0`;
      if (elapsed >= 1050) {
        loader.hidden = true;
        phase = 'sunset';
        elapsed = 0;
        if (incoming && /^[a-f0-9]{32}$/.test(incoming)) {
          finish();
          phone();
          $('code').value = incoming;
          connect();
          return;
        }
      }
    } else if (phase === 'sunset') {
      const progress = Math.min(1, Math.max(0, (elapsed - 550) / 2325));
      sun.style.transform = `translateY(${Math.round(progress * 84)}vh)`;
      night.style.opacity = (progress * .68).toFixed(2);
      if (progress === 1) {
        phase = 'title';
        elapsed = 0;
      }
    } else {
      const rise = Math.min(1, elapsed / 580);
      title.style.transform = `translateY(${Math.round(44 * (1 - rise) ** 2)}px)`;
      title.style.opacity = rise;
      controls.style.opacity = Math.min(1, Math.max(0, (elapsed - 580) / 420));
      if (elapsed >= 1000) {
        finish();
        return;
      }
    }
    requestAnimationFrame(frame);
  }
  function finish() {
    sun.hidden = true;
    night.style.opacity = .68;
    title.style.opacity = 1;
    controls.style.opacity = 1;
    controls.inert = false;
  }
  whenCity265(() => {
    if (incoming && /^[a-f0-9]{32}$/.test(incoming)) {
      loader.hidden = true;
      finish();
      phone();
      $('code').value = incoming;
      connect();
      return;
    }
    requestAnimationFrame(frame);
  });
}
const renderBattleImmediate = battleRender;
let battleRenderPending = false;
battleRender = function () {
  if (battleRenderPending) return;
  battleRenderPending = true;
  requestAnimationFrame(() => {
    battleRenderPending = false;
    renderBattleImmediate();
  });
};
playElizIntro();
;
window.modules230.add("intro");

// One local loading overlay per committed taxi trip; no route animation or extra writes.
(() => {
 const el=document.createElement('div');el.id='taxiLoader236';el.hidden=true;el.setAttribute('role','status');
 el.innerHTML='<div><span class="eliz-car"><i class="eliz-road"></i><span class="taxiCab236"></span></span><strong>NEON TAXI</strong><small>ПОЕЗДКА</small></div>';document.body.append(el);
 let last=null,timer=0;
 function reset(){clearTimeout(timer);last=null;el.hidden=true;window.taxi236Active=false;}
 window.resetTaxi236=reset;
 window.syncTaxi236=v=>{
   if(!v?.started){reset();return;}
   const trip=v.taxiRide236,seq=trip?.seq||0;
   if(last===null){last=seq;return;}
   if(seq===last)return;last=seq;
   if(!trip||v.battle||v.resultG)return;
   if(mySlot && mySlot!==trip.slot && !document.body.classList.contains('pc-direct'))return;
   clearTimeout(timer);el.hidden=false;window.taxi236Active=true;
   el.querySelector('small').textContent='ПОЕЗДКА · −'+trip.cost+' ¢';
   timer=setTimeout(()=>{el.hidden=true;window.taxi236Active=false;draw();},1500);
 };
})();

// Local comic interstitial, no additional room writes.
(()=>{
 const el=document.createElement('div');el.id='escortLoader328';el.hidden=true;el.innerHTML='<div><span class="bed328">♥</span><strong>МИНУТКА ОТДЫХА</strong></div>';document.body.append(el);
 let last=null,timer=0;window.resetEscort328=()=>{clearTimeout(timer);last=null;el.hidden=true;};
 window.syncEscort328=v=>{if(!v?.started){window.resetEscort328();return;}const trip=v.escortRide328,seq=trip?.seq||0;if(last===null){last=seq;return;}if(last===seq)return;last=seq;if(!trip||v.battle||v.resultG)return;if(mySlot&&mySlot!==trip.slot&&!document.body.classList.contains('pc-direct'))return;clearTimeout(timer);el.hidden=false;timer=setTimeout(()=>{el.hidden=true;draw();},2400);};
})();
