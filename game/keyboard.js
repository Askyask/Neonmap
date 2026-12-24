window.addEventListener('keydown', e => {
  if(g?.save2349?.paused===true||$('savedRooms2349')?.open||$('savePause2349')?.open||$('account2350-dialog')?.open)return;
  if (window.escort2328?.isActive() || window.chat2328?.isOpen() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const target = e.target;
  if (target instanceof HTMLElement && target.closest('input,textarea,select,[contenteditable="true"]')) return;
  const k = e.key.toLowerCase(),
    dirs = {
      arrowup: [0, -1],
      w: [0, -1],
      arrowdown: [0, 1],
      s: [0, 1],
      arrowleft: [-1, 0],
      a: [-1, 0],
      arrowright: [1, 0],
      d: [1, 0]
    };
  if (controllerPreview104 && $('modal').open && deviceMode104 === 'pc') {
    const delta = dirs[k];
    if (delta) {
      e.preventDefault();
      changePreview104(...delta);
      return;
    }
    if (k === 'e' || k === ' ' || k === 'enter') {
      e.preventDefault();
      previewInteract104();
      return;
    }
    if (k === 'q') {
      e.preventDefault();
      previewEnd104();
      return;
    }
  }
  if (deviceMode104 !== 'pc' || !g?.started || !mySlot || g.turn !== mySlot || g.battle || $('modal').open || localBattleSandbox) return;
  const delta = dirs[k];
  if (delta) {
    e.preventDefault();
    move(...delta);
    return;
  }
  if (k === 'e' || k === ' ' || k === 'enter') {
    e.preventDefault();
    interact();
    return;
  }
  if (k === 'q') {
    e.preventDefault();
    end();
  }
}, true);
const controllerStyle104 = document.createElement('style');
controllerStyle104.textContent = `
.device-mode-switch104{position:absolute!important;left:6%!important;top:17%!important;z-index:8;display:flex;align-items:center;gap:5px;margin:0!important;padding:4px 7px;border:1px solid #68446c;border-radius:8px;background:#100a1ee8;color:#dcecff;font-size:clamp(9px,1.35vh,12px)}.device-mode-switch104 select{padding:4px 6px;min-width:78px;font-size:inherit}
body.device-pc #pad:not(.fighting) .joy{display:none!important}body:not(.battle-sandbox):not(.city-sandbox) #pad:not(.fighting) .menu{grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:repeat(4,minmax(42px,1fr))!important}body:not(.battle-sandbox):not(.city-sandbox) #pad:not(.fighting) .menu button[onclick="end()"]{grid-column:1/-1!important}.phone-controller-shell104{border-color:#8790a8!important;box-shadow:0 0 0 1px #151923,0 12px 32px #0009,inset 0 0 0 1px #48526c!important}#pc-control-hint104{position:absolute;left:4%;top:27%;z-index:5;width:29%;color:#91dce7;font-size:clamp(9px,1.4vh,12px);line-height:1.35;padding:6px;border:1px solid #346175;border-radius:6px;background:#10202d}
.controller-preview104{border:1px solid #607187;border-radius:10px;padding:12px;margin:0 0 12px;background:linear-gradient(135deg,#121d2d,#20132b)}.controller-preview104 h3{margin:0 0 6px;color:#72e7f0}.controller-preview104 p{margin:5px 0;font-size:12px;color:#c7bed1}.controller-preview-layout104{display:grid;grid-template-columns:minmax(180px,1fr) minmax(180px,1fr);gap:14px;align-items:center}.controller-preview-stage104{position:relative;display:grid;grid-template-columns:repeat(7,1fr);aspect-ratio:7/5;overflow:hidden;border:1px solid #40536b;border-radius:8px;background:linear-gradient(150deg,#171f2e,#29203b)}.controller-preview-cell104{border:1px solid #71839a18;background:linear-gradient(145deg,#303348,#1a2434)}.controller-preview-cell104:nth-child(5n){background:linear-gradient(145deg,#34505c,#223244)}#controller-preview-token104{position:absolute;transform:translate(-50%,-50%);width:26px;height:26px;border:2px solid #6af2ff;border-radius:50%;display:grid;place-items:center;color:#fff;background:#176777;box-shadow:0 0 14px #5deeff;transition:left .12s,top .12s}.controller-preview-controls104{display:flex;flex-direction:column;align-items:center;gap:6px}.controller-preview-controls104 .joy{width:156px;min-width:156px;display:grid;grid-template-columns:repeat(3,42px);grid-template-rows:repeat(3,42px);gap:4px;padding:7px}.controller-preview-controls104 .joy button{width:42px;height:42px;min-height:42px;padding:0}.controller-preview-keys104{text-align:center;max-width:250px}.controller-preview-controls104 #controller-preview-status104{text-align:center;color:#ffdd7d}.controller-preview-controls104 .joy button:nth-of-type(3){background:#8a3277;color:#fff}
@media(max-width:560px){.controller-preview-layout104{grid-template-columns:1fr}.controller-preview-controls104{flex-direction:row;flex-wrap:wrap;justify-content:center}.controller-preview-keys104{max-width:150px}}
`;
document.head.append(controllerStyle104);
const pcCityStyle104 = document.createElement('style');
pcCityStyle104.textContent = `
#pc-city-controls104{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:40;display:none;grid-template-columns:repeat(3,42px);grid-template-rows:auto repeat(2,42px) auto;gap:5px;align-items:center;justify-items:center;padding:10px;border:1px solid #69dce9;border-radius:14px;background:linear-gradient(145deg,#101c2deF,#1e1025eF);box-shadow:0 0 14px #42d8e955,0 8px 28px #0009;backdrop-filter:blur(8px);color:#b7f6ff;font:600 11px system-ui,Arial,sans-serif}
body.device-pc #pc-city-controls104:not([hidden]){display:grid}
#pc-city-controls104[hidden]{display:none!important}
#pc-city-controls104 .pc-city-title104{grid-column:1/-1;white-space:nowrap;color:#8deef8;letter-spacing:.08em}
#pc-city-controls104 button{width:42px;height:42px;min-height:42px;padding:0;border:1px solid #5d91a4;border-radius:9px;background:#17263a;color:#d6faff;font-size:18px;box-shadow:inset 0 0 10px #52ddeb20}
#pc-city-controls104 button:active{background:#284457;border-color:#72f4ff}
#pc-city-controls104 .pc-city-action104{font-size:12px;color:#ff9bdf;border-color:#d65aa9}
#pc-city-controls104 .pc-city-end104{grid-column:1/-1;width:100%;height:32px;min-height:32px;font-size:11px;color:#ffe08b;border-color:#957a40}
#pc-city-controls104 .pc-city-keys104{grid-column:1/-1;max-width:145px;text-align:center;line-height:1.3;color:#c6c5d4;font-size:10px}
@media(max-width:700px){#pc-city-controls104{transform:scale(.86);transform-origin:bottom right;right:8px;bottom:8px;opacity:.93}}
`;
document.head.append(pcCityStyle104);
function addPcCityControls104() {
  if ($('pc-city-controls104')) return;
  const box = document.createElement('aside');
  box.id = 'pc-city-controls104';
  box.hidden = true;
  box.setAttribute('aria-label', 'Управление городом');
  box.innerHTML = '<div class=\"pc-city-title104\">УПРАВЛЕНИЕ</div><span></span><button type=\"button\" aria-label=\"Вверх\" title=\"W / ↑\">▲</button><span></span><button type=\"button\" aria-label=\"Влево\" title=\"A / ←\">◀</button><button type=\"button\" class=\"pc-city-action104\" aria-label=\"Взаимодействие\" title=\"E / пробел\">E</button><button type=\"button\" aria-label=\"Вправо\" title=\"D / →\">▶</button><span></span><button type=\"button\" aria-label=\"Вниз\" title=\"S / ↓\">▼</button><span></span><div class=\"pc-city-keys104\">WASD / стрелки — ходьба<br>E — войти · Q — конец хода</div><button type=\"button\" class=\"pc-city-end104\">Конец хода · Q</button>';
  const buttons = box.querySelectorAll('button');
  buttons[0].onclick = () => move(0, -1);
  buttons[1].onclick = () => move(-1, 0);
  buttons[2].onclick = () => interact();
  buttons[3].onclick = () => move(1, 0);
  buttons[4].onclick = () => move(0, 1);
  buttons[5].onclick = () => end();
  $('screen').append(box);
  syncPcCityControls104();
}
addPcCityControls104();
setInterval(syncPcCityControls104, 400);
const exactPhonePreviewStyle104 = document.createElement('style');
exactPhonePreviewStyle104.textContent = `
.controller-preview104{border:1px solid #607187;border-radius:10px;padding:12px;margin:0 0 12px;background:linear-gradient(135deg,#121d2d,#20132b)}.controller-preview104 h3{margin:0 0 6px;color:#72e7f0}.controller-preview-toolbar104{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:8px 0 12px}.controller-preview-toolbar104 label{display:flex;gap:6px;align-items:center;font-size:12px;color:#dcecff}.controller-preview-toolbar104 select{padding:6px 8px}.phone-controller-shell104{position:relative;margin:0 auto;padding:8px;border:2px solid #657084;border-radius:30px;background:linear-gradient(145deg,#222b38,#080b12 30%);box-shadow:0 12px 32px #0009;overflow:hidden;box-sizing:content-box}.phone-controller-shell104 iframe{display:block;border:0;border-radius:22px;background:#080b15;transform-origin:top left}
`;
document.head.append(exactPhonePreviewStyle104);

// ELIZARIS 1.7.1 — concept UI for inventory, squad and combat.

;
window.modules230.add("keyboard");
