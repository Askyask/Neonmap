/* Short, non-explicit encounter transition, driven by a committed room event. */
(() => {
  'use strict';
  const root = document.createElement('div');
  root.id = 'escortLoader2328'; root.hidden = true;
  root.setAttribute('role','status'); root.setAttribute('aria-live','polite');
  root.innerHTML = '<div class="escortScene2328"><div class="escortBed2328" aria-hidden="true"><i class="escortHead2328"></i><i class="escortLeg2328 left"></i><i class="escortLeg2328 right"></i><i class="escortBase2328"></i><i class="escortMattress2328"></i><i class="escortPillow2328"></i><i class="escortBlanket2328"></i><i class="escortSpark2328 a">✦</i><i class="escortSpark2328 b">✧</i></div><strong>СВИДАНИЕ</strong><small class="escortSubtitle2328">ПЯТЬ МИНУТОЧЕК…</small><small class="escortRaid2328">ПОЛИЦИЯ НА ПОРОГЕ!</small></div>';
  document.body.append(root);
  let last = null, timer = 0, active = null, target = null;
  function end() {
    clearTimeout(timer);
    root.hidden = true;
    root.classList.remove('raid');
    active = null;
  }
  function reset() {
    end(); last = null; target = null;
  }
  function finish(marker, room) {
    if(!active || active.seq !== marker.seq || target !== room || ref !== room) return;
    end();
    if(!g?.started || g.escortVisit2328?.seq !== marker.seq) return;
    if(mySlot === marker.slot && g.turn === marker.slot) {
      gameToast(marker.notice + (marker.police ? ' · Полиция на пороге!' : ''));
      if(g[mySlot]?.police && !g.battle && !$('modal').open) policeMenu60();
    }
    draw();
  }
  function sync(v) {
    if(!v?.started || !ref || localCitySandbox || localBattleSandbox){if(target)reset();return false;}
    if(target !== ref){reset();target=ref;}
    const marker = v.escortVisit2328,seq = marker?.seq || 0;
    if(last === null){last=seq;return false;}
    if(active && (v.battle || v.resultG || v.turn !== active.slot))end();
    if(seq === last)return !!active;
    last=seq;
    if(!marker || v.battle || v.resultG || (mySlot && mySlot !== marker.slot))return false;
    end();
    active = marker;
    root.hidden=false;
    root.classList.toggle('raid',!!marker.police);
    const room = target;
    timer=setTimeout(()=>finish(marker,room),1800);
    return true;
  }
  window.escort2328 = {sync,reset,isActive:()=>!!active};
  window.modules230.add('escort');
})();
