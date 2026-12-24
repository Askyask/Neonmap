// A delayed action belongs to one room, one battle instance and one turn.
let job230 = null;
function cancelAI230() {
  if (job230) clearTimeout(job230.timer);
  job230 = null;
}
function stepKey230(b) {
  return b && b.aiPending && !b.pvp && !b.sandbox ? JSON.stringify([b.instance230, b.key, b.guardJ, b.test, b.round, b.active, b.aiToken]) : null;
}
function scheduleBattleAI(state) {
  const key = state?.save2349?.paused===true?null:stepKey230(state?.battle),
    target = ref,
    session = activeSession230;
  if (!key || !target) {
    cancelAI230();
    return;
  }
  if (job230 && job230.target === target && job230.key === key) return;
  cancelAI230();
  const job = job230 = {
    key,
    target,
    tries: 0
  };
  const current = () => job230 === job && target === ref && session === activeSession230;
  async function run() {
    if (!current()) return;
    try {
      await gameTransaction2349(target,v => {
        if (target !== ref || session !== activeSession230 || v?.save2349?.paused===true || stepKey230(v?.battle) !== key) return;
        return window.match2343.mutate(v, state=>{state.battle.aiPending=false;advance(state);return state;});
      });
      if (current()) job230 = null;
    } catch (error) {
      if (!current()) return;
      console.warn('Battle AI step', error);
      if (++job.tries <= 3 && stepKey230(g?.battle) === key) job.timer = setTimeout(run, 560 * job.tries);else job230 = null;
    }
  }
  job.timer = setTimeout(run, isBot2338(state,state?.turn)?135:560);
}
function queueBattleAI(b) {
  if (!b || b.pvp || b.sandbox) return false;
  b.aiPending = true;
  b.aiToken = (b.aiToken || 0) + 1;
  return true;
}
function advance(v) {
  let b = v.battle;
  if (b?.aiPending) return;
  for (let guard = 0; guard < 80; guard++) {
    if (!alive(b, 'e').length) {
      finish(v, true);
      return;
    }
    if (!alive(b, 'a').length) {
      finish(v, false);
      return;
    }
    if (b.babyPendingId) return;
    let order = alive(b).filter(u => !u.done).sort((a, z) => Number(!!a.wait) - Number(!!z.wait) || types[z.k][5] - types[a.k][5] || a.id.localeCompare(z.id));
    if (!order.length) {
      b.round++;
      b.energy = Math.min(10, b.round);
      if (b.pvp) b.enemyEnergy = b.energy;
      defenseRoundH(b);
      mutantRound(b);
      alive(b).forEach(u => {
        u.done = false;
        u.ret = false;
        u.wait = false;
        u.turnStarted = false;
        if (u.k === 'scientist' && b.round % 2 === 0) {
          let z = weakest(b, u);
          if (z && dist(u, z) <= 10) {
            heal(z, 2);
            eventLog(b, 'Учёный лечит ' + types[z.k][0] + ' +2 HP');
          }
        }
      });
      continue;
    }
    let u = order[0];
    b.active = u.id;
    if (!u.turnStarted) {
      u.turnStarted = true;
      tickEffects(b, u);
      if (u.hp <= 0) {
        if (u.side === 'e' && queueBattleAI(b)) return;
        continue;
      }
    }
    u.hidden = false;
    if (u.stunned) {
      u.stunned = false;
      finishAction(u);
      if (u.side === 'e' && queueBattleAI(b)) return;
      continue;
    }
    if (u.side === 'a' || b.pvp) return;
    u.def = false;
    let targets = alive(b, 'a').sort((a, z) => dist(u, a) - dist(z, a));
    let t = targets.find(t => canHit(b, u, t));
    if (t) hit(b, u, t);else {
      let cells = [...reachable(b, u)].map(k => {
        let [x, y] = k.split(',').map(Number);
        return {
          x,
          y
        };
      }).sort((a, z) => dist(a, targets[0]) - dist(z, targets[0]));
      if (cells.length) {
        moveRobot(b, u, cells[0].x, cells[0].y);
      }
      t = targets.find(t => canHit(b, u, t));
      if (t) hit(b, u, t);
    }
    finishAction(u);
    if (queueBattleAI(b)) return;
  }
}
;
window.modules230.add("ai");
