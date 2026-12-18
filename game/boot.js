const required230 = Array.from(document.querySelectorAll('script[src^="game/"]')).map(n => n.getAttribute('src').slice(5).split('.')[0]).filter(k => k !== 'boot');
const missing230 = required230.filter(k => !window.modules230?.has(k));
const sheet230 = getComputedStyle(document.documentElement);
for (const [i, n] of ['style.css', 'game/interface.css','game/bars.css','game/casino.css','game/clinic.css','game/shops.css', 'game/shelters.css','game/barks.css','game/chat.css','game/invites.css'].entries()) if (!sheet230.getPropertyValue('--style' + i + '-230').trim()) missing230.push(n);
if (missing230.length) {
  const el = document.getElementById('loadError230');
  el.hidden = false;
  el.textContent = 'Проверьте файлы 2.3.30 · ' + missing230.join(', ');
} else if (typeof window.engine265 === 'function' && window.engine265 === newGame && document.getElementById('atlas264')) {
  window.cityReady265 = true;
  if (location.protocol.startsWith('http')) Promise.all(firebaseScripts.map(loadOnlineScript)).catch(() => {});
  window.dispatchEvent(new Event('city-ready-265'));
} else stage265('Ошибка загрузки города. Обновите страницу.');
window.modules230.add("boot");
