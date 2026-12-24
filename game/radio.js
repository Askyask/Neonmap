const fmTracks = [{
  name: 'Midnight Circuit',
  bpm: 104,
  roots: [45, 41, 48, 43],
  minor: [true, false, false, false]
}, {
  name: 'Chrome Sunset',
  bpm: 92,
  roots: [48, 43, 45, 41],
  minor: [false, false, true, false]
}, {
  name: 'Neon Pursuit',
  bpm: 118,
  roots: [40, 48, 43, 38],
  minor: [true, false, false, true]
}];
// Built-in CC0 synthwave / cyberpunk radio. Tracks stream on demand, one at a time.
const fmCC0Playlist = [{
  name: "Rosa Walton as Hallie Coggins — I Really Want to Stay at Your House",
  src: './music/' + encodeURIComponent("Rosa Walton as Hallie Coggins — I Really Want to Stay at Your House (www.lightaudio.ru).m4a")
}, {
  name: "dario bianki m kool",
  src: './' + encodeURIComponent("dario-bianki-m-kool.mp3")
}, {
  name: "ichisan gonzo bossa nova",
  src: './music/' + encodeURIComponent("ichisan-gonzo-bossa-nova.mp3")
}, {
  name: "artemas slow dance",
  src: './music/' + encodeURIComponent("artemas-slow-dance.mp3")
}, {
  name: "gorillaz baby queen",
  src: './music/' + encodeURIComponent("gorillaz-baby-queen.mp3")
}, {
  name: "gorillaz feat. d.r.a.m. andromeda",
  src: './music/' + encodeURIComponent("gorillaz-feat.-d.r.a.m.-andromeda.mp3")
}, {
  name: "the bucketheads the bomb these sounds fall into my mind radio edit",
  src: './music/' + encodeURIComponent("the-bucketheads-the-bomb-these-sounds-fall-into-my-mind-radio-edit.mp3")
}, {
  name: "captain jack another one bites the dust",
  src: './music/' + encodeURIComponent("captain-jack-another-one-bites-the-dust.mp3")
}, {
  name: "tatjana bulanova jasnyjj mojj svet",
  src: './music/' + encodeURIComponent("tatjana-bulanova-jasnyjj-mojj-svet.mp3")
}, {
  name: "ron wright scherr your words don039t count",
  src: './music/' + encodeURIComponent("ron-wright-scherr-your-words-don039t-count.mp3")
}, {
  name: "vnv nation homeward",
  src: './music/' + encodeURIComponent("vnv-nation-homeward.mp3")
}, {
  name: "the weeknd do it",
  src: './music/' + encodeURIComponent("the-weeknd-do-it.mp3")
}, {
  name: "the weeknd feat. daft punk starboy",
  src: './music/' + encodeURIComponent("the-weeknd-feat.-daft-punk-starboy.mp3")
}, {
  name: "Röyksopp — The Fear (Atomic heart OST)",
  src: './music/' + encodeURIComponent("Röyksopp — The Fear (Atomic heart OST) (www.lightaudio.ru).m4a")
}, {
  name: "Atomic Heart OST, Земляне — Трава у дома",
  src: './music/' + encodeURIComponent("Atomic Heart OST, Земляне — Трава у дома (www.lightaudio.ru).m4a")
}, {
  name: "hi fi pioner",
  src: './music/' + encodeURIComponent("hi-fi-pioner.mp3")
}, {
  name: "virus ty menja ne ishhi",
  src: './music/' + encodeURIComponent("virus-ty-menja-ne-ishhi.mp3")
}, {
  name: "c. willys amp les top machine kalimba de luna",
  src: './music/' + encodeURIComponent("c.-willys-amp-les-top-machine-kalimba-de-luna.mp3")
}, {
  name: "deee lite who was that",
  src: './music/' + encodeURIComponent("deee-lite-who-was-that.mp3")
}, {
  name: "locussolus throwdown harveys dub",
  src: './music/' + encodeURIComponent("locussolus-throwdown-harveys-dub.mp3")
}, {
  name: "rick james give it to me baby",
  src: './music/' + encodeURIComponent("rick-james-give-it-to-me-baby.mp3")
}, {
  name: "trent walton signals",
  src: './music/' + encodeURIComponent("trent-walton-signals.mp3")
}, {
  name: "cassetter virtual desert",
  src: './music/' + encodeURIComponent("cassetter-virtual-desert.mp3")
}, {
  name: "cassetter planet b",
  src: './music/' + encodeURIComponent("cassetter-planet-b.mp3")
}, {
  name: "axel zambrano devias",
  src: './music/' + encodeURIComponent("axel-zambrano-devias.mp3")
}, {
  name: "fm 84 delorean",
  src: './music/' + encodeURIComponent("fm-84-delorean.mp3")
}, {
  name: "cassetter diskette",
  src: './music/' + encodeURIComponent("cassetter-diskette.mp3")
}, {
  name: "imael angel amp cali bee bad times",
  src: './music/' + encodeURIComponent("imael-angel-amp-cali-bee-bad-times.mp3")
}];
if ($('fmTrackCount')) $('fmTrackCount').textContent = '-- / ' + String(fmCC0Playlist.length).padStart(2, '0');
let fmCC0Audio = null,
  fmCC0Index = 0,
  fmCC0Failed = false,
  fmCC0Failures = 0,
  fmCC0AttemptId = 0;
function fmBoardSet(name, index, total, state) {
  let title = $('fmTitle'),
    count = $('fmTrackCount'),
    air = $('fmBoardOnAir');
  if (title) title.textContent = String(name || 'ОЖИДАНИЕ СИГНАЛА').toLocaleUpperCase();
  if (count) count.textContent = Number.isInteger(index) && Number.isInteger(total) ? String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') : 'NEON FM';
  if (air) air.innerHTML = '<i></i> ' + (state || 'В ЭФИРЕ');
}
function fmCC0Fallback() {
  if (fmCC0Failed) return;
  fmCC0Failed = true;
  if (fmCC0Audio) fmCC0Audio.pause();
  if (fmCtx && fmMaster) {
    fmStop();
    fmMaster.gain.setTargetAtTime(0, fmCtx.currentTime, .08);
  }
  fmBoardSet('ПРОВЕРЬ ПАПКУ MUSIC', null, null, 'ФАЙЛЫ НЕ НАЙДЕНЫ');
}
function fmCC0TrackFailed(id) {
  if (id !== fmCC0AttemptId || fmCC0Failed) return;
  if (fmFailedAttempt217 === id) return;
  fmFailedAttempt217 = id;
  fmCC0Failures++;
  if (fmCC0Failures < fmCC0Playlist.length) fmNext217(true);else fmCC0Fallback();
}
function fmCC0Load(index) {
  if (!fmCC0Audio) return;
  fmCC0Index = (index + fmCC0Playlist.length) % fmCC0Playlist.length;
  let track = fmCC0Playlist[fmCC0Index],
    id = ++fmCC0AttemptId;
  fmCC0Audio.src = track.src;
  fmCC0Audio.volume = fmState(g).volume / 100;
  let play = fmCC0Audio.play();
  if (play && play.then) play.then(() => {
    fmCC0Failures = 0;
    if (!fmState(g).playlistUrl) fmBoardSet(track.name, fmCC0Index, fmCC0Playlist.length, 'В ЭФИРЕ');
  }).catch(e => fmPlayError217(e, id));
}
function fmCC0Start() {
  let r = fmState(g);
  if (fmCC0Failed || r.playlistUrl || !r.on) return;
  if (!fmCC0Audio) {
    fmCC0Audio = new Audio();
    fmCC0Audio.preload = 'none';
    fmCC0Audio.addEventListener('ended', () => {
      fmNext217();
    });
    fmCC0Audio.addEventListener('error', () => fmCC0TrackFailed(fmCC0AttemptId));
    fmCC0Audio.addEventListener('pause', () => {
      if (!fmCC0Audio.ended) setTimeout(() => {
        if (fmState(g).on && !fmState(g).playlistUrl && !fmCC0Failed && fmCC0Audio.paused && !fmCC0Audio.ended && fmCtx?.state === 'running') fmCC0Start();
      }, 1200);
    });
  }
  fmCC0Audio.volume = r.volume / 100;
  if (fmCC0Index !== r.track) {
    fmCC0Load(r.track);
    return;
  }
  if (!fmCC0Audio.src) fmCC0Load(r.track);else if (fmCC0Audio.paused) {
    let p = fmCC0Audio.play();
    if (p && p.catch) p.catch(e => fmPlayError217(e, fmCC0AttemptId));
  }
}
function fmCC0Stop() {
  if (fmCC0Audio) fmCC0Audio.pause();
}
function fmState(v) {
  let r = v && v.fm || {};
  return {
    on: r.on !== false,
    track: Number.isInteger(r.track) && r.track >= 0 && r.track < fmCC0Playlist.length ? r.track : 0,
    volume: typeof r.volume === 'number' && Number.isFinite(r.volume) ? Math.max(0, Math.min(100, r.volume)) : 35,
    shuffle: r.shuffle !== false,
    playlistUrl: typeof r.playlistUrl === 'string' ? r.playlistUrl.slice(0, 1200) : '',
    playlistEmbedUrl: typeof r.playlistEmbedUrl === 'string' ? r.playlistEmbedUrl.slice(0, 1200) : '',
    playlistEmbedProvider: typeof r.playlistEmbedProvider === 'string' ? r.playlistEmbedProvider.slice(0, 60) : '',
    playlistEmbedHeight: Number.isFinite(r.playlistEmbedHeight) ? Math.max(100, Math.min(300, r.playlistEmbedHeight)) : 180
  };
}
function fmChange(v, action) {
  let r = fmState(v);
  if (action === 'toggle') r.on = !r.on;else if (action === 'shuffle') r.shuffle = !r.shuffle;else if (action === 'next') r.track = r.shuffle ? (r.track + 1 + Math.floor(Math.random() * (fmCC0Playlist.length - 1))) % fmCC0Playlist.length : (r.track + 1) % fmCC0Playlist.length;else if (action === 'prev') r.track = (r.track + fmCC0Playlist.length - 1) % fmCC0Playlist.length;else if (action === 'up') r.volume = Math.min(100, r.volume + 10);else if (action === 'down') r.volume = Math.max(0, r.volume - 10);
  return r;
}
let fmCtx = null,
  fmMaster = null,
  fmBus = null,
  fmTimer = null,
  fmStep = 0,
  fmNext = 0,
  fmCurrent = -1,
  fmNoise = null;
function fmTone(midi, t, d, amp, type, cut) {
  let o = fmCtx.createOscillator(),
    a = fmCtx.createGain(),
    f = fmCtx.createBiquadFilter();
  o.type = type;
  o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  f.type = 'lowpass';
  f.frequency.value = cut;
  a.gain.setValueAtTime(.0001, t);
  a.gain.exponentialRampToValueAtTime(amp, t + .025);
  a.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(f);
  f.connect(a);
  a.connect(fmBus);
  o.start(t);
  o.stop(t + d + .02);
}
function fmDrum(t, k) {
  let a = fmCtx.createGain();
  a.connect(fmBus);
  if (k === 'kick') {
    let o = fmCtx.createOscillator();
    o.frequency.setValueAtTime(115, t);
    o.frequency.exponentialRampToValueAtTime(42, t + .13);
    a.gain.setValueAtTime(.22, t);
    a.gain.exponentialRampToValueAtTime(.0001, t + .22);
    o.connect(a);
    o.start(t);
    o.stop(t + .23);
  } else {
    let n = fmCtx.createBufferSource(),
      f = fmCtx.createBiquadFilter();
    n.buffer = fmNoise;
    f.type = 'highpass';
    f.frequency.value = k === 'hat' ? 6500 : 1100;
    a.gain.setValueAtTime(k === 'hat' ? .035 : .09, t);
    let d = k === 'hat' ? .055 : .16;
    a.gain.exponentialRampToValueAtTime(.0001, t + d);
    n.connect(f);
    f.connect(a);
    n.start(t);
    n.stop(t + d);
  }
}
function fmSchedule() {
  if (!fmCtx || fmCtx.state !== 'running' || !fmBus) return;
  let tr = fmTracks[fmCurrent],
    dt = 60 / tr.bpm / 4;
  if (fmNext < fmCtx.currentTime) fmNext = fmCtx.currentTime + .05;
  while (fmNext < fmCtx.currentTime + .15) {
    let s = fmStep % 16,
      bar = Math.floor(fmStep / 16) % 4,
      root = tr.roots[bar],
      third = tr.minor[bar] ? 3 : 4,
      t = fmNext;
    if (s % 4 === 0) fmDrum(t, 'kick');
    if (s === 4 || s === 12) fmDrum(t, 'snare');
    if (s % 2 === 0) fmDrum(t, 'hat');
    if (s % 2 === 0) fmTone(root + (s === 14 ? 12 : 0) - 12, t, dt * 1.7, .12, 'sawtooth', 650);
    if (s === 0) [0, third, 7, 12].forEach(n => fmTone(root + n + 12, t, dt * 15.5, .026, 'triangle', 1800));
    let arp = [0, 7, 12, third + 12, 7, 12, 19, 12];
    if (s % 2 === 1) fmTone(root + 12 + arp[(s >> 1) % 8], t, dt * 2.6, .035, 'triangle', 2600);
    fmStep++;
    fmNext += dt;
  }
}
function fmStop() {
  if (fmTimer !== null) {
    clearInterval(fmTimer);
    fmTimer = null;
  }
  if (fmBus) {
    fmBus.disconnect();
    fmBus = null;
  }
  fmCurrent = -1;
}
let fmExternalLastUrl = '',
  fmExternalResolveSeq = 0;
function fmResolveLinkStatic(raw) {
  let value = String(raw || '').trim();
  if (!value) throw Error('Вставь ссылку на плейлист.');
  let embed = value.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (embed) value = embed[1].replace(/&amp;/g, '&');
  let u;
  try {
    u = new URL(value);
  } catch (e) {
    throw Error('Вставь ссылку на плейлист.');
  }
  if (u.protocol !== 'https:' || u.username || u.password) throw Error('Разрешены только ссылки https://');
  let host = u.hostname.toLowerCase(),
    path = u.pathname,
    open = u.href;
  if (['music.yandex.ru', 'music.yandex.com', 'music.yandex.by', 'music.yandex.kz'].includes(host)) {
    let m = path.match(/^\/iframe\/playlist\/([^/]+)\/(\d+)/);
    if (!m) {
      m = path.match(/^\/users\/([^/]+)\/playlists\/(\d+)/);
      if (m) return {
        provider: 'Яндекс Музыка',
        url: open,
        src: 'https://music.yandex.ru/iframe/playlist/' + encodeURIComponent(m[1]) + '/' + m[2],
        height: 180
      };
    }
    if (m) return {
      provider: 'Яндекс Музыка',
      url: open,
      src: open,
      height: 180
    };
    if (path.startsWith('/iframe/')) return {
      provider: 'Яндекс Музыка',
      url: open,
      src: open,
      height: 180
    };
    m = path.match(/^\/playlists\/([a-f0-9-]{12,})/i);
    if (m) return {
      provider: 'Яндекс Музыка',
      url: open,
      uuid: m[1],
      height: 180
    };
    throw Error('Не распознал ссылку Яндекс Музыки. Вставь ссылку «Поделиться» на плейлист.');
  }
  if (host === 'open.spotify.com') {
    let m = path.match(/^\/(playlist|album|track|artist)\/([A-Za-z0-9]+)/);
    if (path.startsWith('/embed/')) return {
      provider: 'Spotify',
      url: open,
      src: open,
      height: 152
    };
    if (!m) throw Error('Не нашёл в ссылке Spotify плейлист, альбом или трек.');
    return {
      provider: 'Spotify',
      url: open,
      src: 'https://open.spotify.com/embed/' + m[1] + '/' + m[2],
      height: 152
    };
  }
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtube-nocookie.com'].includes(host)) {
    let list = u.searchParams.get('list'),
      id = '',
      em;
    if (host === 'youtu.be') id = path.slice(1);else id = u.searchParams.get('v') || ((em = path.match(/^\/embed\/([^/]+)/)) ? em[1] : '');
    if (list) return {
      provider: 'YouTube',
      url: open,
      src: 'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(list) + '&playsinline=1',
      height: 200
    };
    if (id) return {
      provider: 'YouTube',
      url: open,
      src: 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?playsinline=1',
      height: 200
    };
    throw Error('В ссылке YouTube не нашёл видео или ID плейлиста.');
  }
  if (['vk.com', 'www.vk.com', 'm.vk.com', 'vk.ru', 'www.vk.ru'].includes(host)) {
    if (path === '/widget_playlist.php') return {
      provider: 'VK Музыка',
      url: open,
      src: open,
      height: 200
    };
    throw Error('Для VK вставь ссылку на встроенный виджет плейлиста.');
  }
  throw Error('Для этого сервиса пока нет встроенного плеера.');
}
async function fmResolveLink(raw) {
  let info = fmResolveLinkStatic(raw);
  if (info.uuid) throw Error('Для обычной ссылки Яндекса пока нужен сервер. Встроенная CC0-подборка уже играет без входа и настроек.');
  return info;
}
function fmRoomOwner(v = g) {
  return v && (v.host || v.owner) || '';
}
function fmIsOwner(v = g) {
  return !!(fmRoomOwner(v) && fmRoomOwner(v) === uid);
}
async function fmSetPlaylist(raw) {
  if (!fmIsOwner()) {
    alert('Музыкой управляет только создатель комнаты.');
    return;
  }
  let clean = String(raw || '').trim(),
    target = null;
  if (clean) {
    try {
      target = await fmResolveLink(clean);
    } catch (e) {
      alert(e.message);
      return;
    }
  }
  if (!ref) {
    alert('Сначала подключись к игровой комнате.');
    return;
  }
  ref.transaction(v => {
    if (!v || v.save2349?.paused===true || fmRoomOwner(v) !== uid || !v.members || !Object.keys(v.members).some(k => v.members[k] === uid)) return;
    v.fm = {
      ...fmState(v),
      playlistUrl: clean,
      playlistEmbedUrl: target ? target.src : '',
      playlistEmbedProvider: target ? target.provider : '',
      playlistEmbedHeight: target ? target.height : 180
    };
    return v;
  }).then(r => {
    if (!r.committed) {
      alert('Ссылку может менять только создатель комнаты.');
      return;
    }
    $('modal').close();
  }).catch(e => alert(e.message));
}
function fmCommand(action) {
  if (!ref) return;
  ref.transaction(v => {
    if (!v || v.save2349?.paused===true || !v.members || !Object.keys(v.members).some(k => v.members[k] === uid)) return;
    v.fm = fmChange(v, action);
    return v;
  }).catch(e => alert(e.message));
}
function fmMenu() {
  panel = 'radio';
  let root = openPanel('NEON FM'),
    r = fmState(g),
    track = fmCC0Playlist[r.track] || {
      name: 'ОЖИДАНИЕ ЭФИРА'
    };
  let now = document.createElement('div');
  now.className = 'fm-now-playing';
  let label = document.createElement('span');
  label.textContent = 'СЕЙЧАС В ЭФИРЕ';
  let title = document.createElement('strong');
  title.textContent = track.name;
  now.append(label, title);
  root.append(now);
  let controls = document.createElement('div');
  controls.className = 'fm-controls';
  function control(text, action, extra) {
    let b = document.createElement('button');
    b.type = 'button';
    b.className = extra || '';
    b.textContent = text;
    b.onclick = () => fmCommand(action);
    controls.append(b);
  }
  control('⏮', 'prev');
  control(r.on ? '⏸ Пауза' : '▶ Играть', 'toggle', 'fm-toggle');
  control('⏭', 'next');
  control(r.shuffle ? '🔀 СЛУЧАЙНО: ВКЛ' : '🔀 СЛУЧАЙНО: ВЫКЛ', 'shuffle', r.shuffle ? 'fm-shuffle active' : 'fm-shuffle');
  controls.lastChild.setAttribute('aria-label', 'Случайный порядок треков');
  root.append(controls);
  let volume = document.createElement('div');
  volume.className = 'fm-volume';
  let down = document.createElement('button');
  down.type = 'button';
  down.textContent = '−';
  down.setAttribute('aria-label', 'Тише');
  down.onclick = () => fmCommand('down');
  let level = document.createElement('span');
  level.textContent = 'Громкость · ' + r.volume + '%';
  let up = document.createElement('button');
  up.type = 'button';
  up.textContent = '+';
  up.setAttribute('aria-label', 'Громче');
  up.onclick = () => fmCommand('up');
  volume.append(down, level, up);
  root.append(volume);
  let status = document.createElement('div');
  status.className = 'fm-link-status';
  status.textContent = r.playlistUrl ? 'Сейчас подключён внешний источник.' : 'Встроенное радио: 28 треков. Если звука нет, один раз нажми «Звук разрешён» на телевизоре.';
  root.append(status);
  if (fmIsOwner()) {
    let details = document.createElement('details');
    details.className = 'fm-source-settings';
    let summary = document.createElement('summary');
    summary.textContent = 'Дополнительно · ссылка на источник';
    details.append(summary);
    let input = document.createElement('textarea');
    input.className = 'fm-link';
    input.rows = 2;
    input.placeholder = 'Вставь ссылку на плеер, если хочешь сменить источник';
    input.autocomplete = 'off';
    input.value = r.playlistUrl || '';
    details.append(input);
    let actions = document.createElement('div');
    actions.className = 'fm-source-actions';
    let connect = document.createElement('button');
    connect.textContent = r.playlistUrl ? 'Заменить источник' : 'Подключить источник';
    connect.onclick = () => fmSetPlaylist(input.value);
    actions.append(connect);
    if (r.playlistUrl) {
      let clear = document.createElement('button');
      clear.textContent = 'Вернуть NEON FM';
      clear.onclick = () => fmSetPlaylist('');
      actions.append(clear);
    }
    details.append(actions);
    root.append(details);
  } else {
    let note = document.createElement('div');
    note.className = 'fm-link-status';
    note.textContent = 'Сменить источник может создатель комнаты. Управлять треками и громкостью можно с этого телефона.';
    root.append(note);
  }
}
function fmSync() {
  let r = fmState(g);
  if (panel === 'radio' && $('modal').open) fmMenu();
  if (fmCC0Audio && !fmCC0Audio.paused) fmCC0Audio.volume = r.volume / 100;
  if (r.on && !r.playlistUrl && fmCC0Audio && fmCC0Index !== r.track) fmCC0Load(r.track);
  if (!(fmCC0Audio && !fmCC0Audio.paused)) {
    if (r.playlistUrl) fmBoardSet('ЛИЧНЫЙ ПЛЕЙЛИСТ', null, null, 'ВНЕШНИЙ СИГНАЛ');else if (!r.on) fmBoardSet('РАДИО НА ПАУЗЕ', null, null, 'ПАУЗА');else if (fmCC0Failed) fmBoardSet('ПРОВЕРЬ ПАПКУ MUSIC', null, null, 'ФАЙЛЫ НЕ НАЙДЕНЫ');else fmBoardSet('ОЖИДАНИЕ СИГНАЛА', null, null, 'ГОТОВ К ЭФИРУ');
  }
  let box = $('fmExternalPlayer'),
    frame = $('fmExternalFrame'),
    screen = $('screen'),
    playerKey = [r.playlistUrl, r.playlistEmbedUrl, r.playlistEmbedProvider, r.playlistEmbedHeight].join('|');
  if (box && frame && screen && screen.getBoundingClientRect().width > 0) {
    box.hidden = !r.playlistUrl;
    if (playerKey !== fmExternalLastUrl) {
      fmExternalLastUrl = playerKey;
      let seq = ++fmExternalResolveSeq;
      if (!r.playlistUrl) {
        frame.src = 'about:blank';
        box.hidden = true;
      } else {
        let resolved = r.playlistEmbedUrl ? Promise.resolve({
          provider: r.playlistEmbedProvider || 'Яндекс Музыка',
          src: r.playlistEmbedUrl,
          height: r.playlistEmbedHeight
        }) : fmResolveLink(r.playlistUrl);
        resolved.then(target => {
          if (seq !== fmExternalResolveSeq || fmState(g).playlistUrl !== r.playlistUrl) return;
          frame.src = target.src;
          frame.style.height = target.height + 'px';
          box.style.height = target.height + 'px';
          box.setAttribute('aria-label', target.provider + ' player');
          box.hidden = false;
        }).catch(() => {
          if (seq !== fmExternalResolveSeq) return;
          frame.src = 'about:blank';
          box.hidden = true;
        });
      }
    }
  }
  if (!fmCtx || !fmMaster) return;
  if (r.playlistUrl) {
    fmMaster.gain.setTargetAtTime(0, fmCtx.currentTime, .08);
    fmCC0Stop();
    fmStop();
    return;
  }
  if (!r.on) {
    fmCC0Stop();
    fmStop();
    return;
  }
  if (fmCC0Failed) {
    fmCC0Stop();
    fmStop();
    fmMaster.gain.setTargetAtTime(0, fmCtx.currentTime, .08);
    return;
  }
  fmMaster.gain.setTargetAtTime(0, fmCtx.currentTime, .08);
  fmStop();
  fmCC0Start();
}
function fmUnlock() {
  try {
    fmCC0Failed = false;
    fmCC0Failures = 0;
    if (!fmCtx) {
      let AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw Error('Web Audio не поддерживается');
      fmCtx = new AC();
      fmMaster = fmCtx.createGain();
      fmMaster.connect(fmCtx.destination);
      fmNoise = fmCtx.createBuffer(1, Math.ceil(fmCtx.sampleRate * .2), fmCtx.sampleRate);
      let a = fmNoise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    if (g && !fmState(g).playlistUrl) fmCC0Start();
    Promise.resolve(fmCtx.resume()).then(() => {
      if (fmCtx.state === 'running') {
        $('fmUnlock').textContent = 'Звук разрешён';
        fmSync();
      } else $('fmUnlock').textContent = 'Нажмите для звука';
    }).catch(() => {
      $('fmUnlock').textContent = 'Нажмите для звука';
    });
  } catch (e) {
    $('fmUnlock').textContent = 'Звук недоступен';
  }
}
const fmDiag = globalDiagnostics;
globalDiagnostics = function () {
  let r = fmDiag();
  function t(name, expected, actual) {
    r.push({
      group: 'NEON FM',
      name,
      expected,
      actual,
      ok: JSON.stringify(expected) === JSON.stringify(actual)
    });
  }
  t('Начальная громкость', 35, fmState({}).volume);
  t('Следующий трек по кругу', 0, fmChange({
    fm: {
      track: fmCC0Playlist.length - 1,
      shuffle: false
    }
  }, 'next').track);
  t('Предыдущий трек по кругу', fmCC0Playlist.length - 1, fmChange({
    fm: {
      track: 0,
      shuffle: false
    }
  }, 'prev').track);
  t('Переключение случайного порядка', false, fmChange({}, 'shuffle').shuffle);
  t('Максимальная громкость', 100, fmChange({
    fm: {
      volume: 95
    }
  }, 'up').volume);
  t('Минимальная громкость', 0, fmChange({
    fm: {
      volume: 5
    }
  }, 'down').volume);
  t('Выключение', false, fmChange({}, 'toggle').on);
  return r;
};

// 0.90F: local sound effects from committed game snapshots, never from transactions.
let sfxPrevious = null,
  sfxRoom = null;
function sfxEvents(a, b) {
  let out = [];
  if (!a || !b || !a.started || !b.started) return out;
  if (a.battle && b.battle && a.battle.key === b.battle.key) {
    let oldSeq = a.battle.hdBSerial || 0;
    for (let e of b.battle.hdBEvents || []) {
      if (e.seq <= oldSeq) continue;
      let ranged = ['sniper', 'drone', 'laser', 'cybershot', 'gunner', 'gunhalf'].includes(e.from?.k);
      out.push(e.range <= 1 ? 'melee' : e.from?.k === 'laser' || e.from?.k === 'sniper' ? 'laser' : ranged ? 'shoot' : 'melee');
    }
  }
  if (!a.battle && b.battle) out.push('battle');
  if (a.battle && !b.battle) out.push('finish');
  if (!a.resultG && b.resultG) out.push('finish');
  if (a.turn !== b.turn) out.push('turn');
  if (a.turn === b.turn && a[a.turn] && b[b.turn]) {
    let p = a[a.turn],
      q = b[b.turn];
    if (p.x !== q.x || p.y !== q.y) out.push('step');
    if (q.cash > p.cash) out.push('cash');
    if (q.cash < p.cash) out.push('buy');
  }
  if (a.battle && b.battle && a.turn === b.turn) {
    let old = a.battle.units || {},
      next = b.battle.units || {};
    for (let k of Object.keys(next)) {
      let u = next[k],
        v = old[k];
      if (!v && u.hp > 0) out.push('spawn');else if (v) {
        if (v.hp > 0 && u.hp <= 0) out.push('death');else if (u.hp < v.hp) out.push('hit');else if (u.hp > v.hp) out.push('heal');
        if (u.hp > 0 && (u.x !== v.x || u.y !== v.y)) out.push('step');
      }
    }
  }
  return [...new Set(out)];
}
const sfxPatterns = {
  melee: [150, 42, .16, 'square'],
  shoot: [780, 130, .095, 'sawtooth'],
  laser: [1050, 170, .24, 'sawtooth'],
  step: [100, 65, .065, 'triangle'],
  cash: [650, 1100, .18, 'sine'],
  buy: [420, 260, .12, 'triangle'],
  battle: [140, 480, .35, 'sawtooth'],
  finish: [440, 880, .4, 'triangle'],
  turn: [440, 660, .15, 'sine'],
  spawn: [180, 740, .22, 'triangle'],
  death: [180, 35, .3, 'sawtooth'],
  hit: [180, 55, .12, 'square'],
  heal: [520, 1040, .25, 'sine']
};
function sfxPlay(k, delay) {
  if (!fmCtx || fmCtx.state !== 'running' || !fmState(g).volume) return;
  let p = sfxPatterns[k];
  if (!p) return;
  let t = fmCtx.currentTime + delay,
    o = fmCtx.createOscillator(),
    a = fmCtx.createGain();
  o.type = p[3];
  o.frequency.setValueAtTime(p[0], t);
  o.frequency.exponentialRampToValueAtTime(p[1], t + p[2]);
  a.gain.setValueAtTime(.0001, t);
  a.gain.exponentialRampToValueAtTime(.055 * fmState(g).volume / 100, t + .012);
  a.gain.exponentialRampToValueAtTime(.0001, t + p[2]);
  o.connect(a);
  a.connect(fmCtx.destination);
  o.start(t);
  o.stop(t + p[2] + .02);
}
const syncF = fmSync;
fmSync = function () {
  syncF();
  let room = ref && ref.toString();
  if (room !== sfxRoom) {
    sfxRoom = room;
    sfxPrevious = null;
  }
  let events = sfxEvents(sfxPrevious, g);
  sfxPrevious = g ? JSON.parse(JSON.stringify(g)) : null;
  if ($('screen').style.display === 'block') events.slice(0, 4).forEach((k, i) => {
    try {
      sfxPlay(k, i * .07);
    } catch (e) {
      console.warn('SFX', e);
    }
  });
};
const diagSfxF = globalDiagnostics;
globalDiagnostics = function () {
  let r = diagSfxF();
  let a = {
      started: true,
      turn: 'blue',
      blue: {
        x: 1,
        y: 1,
        cash: 100
      }
    },
    b = JSON.parse(JSON.stringify(a));
  function t(name, expected, actual) {
    r.push({
      group: 'Звуки',
      name,
      expected,
      actual,
      ok: JSON.stringify(expected) === JSON.stringify(actual)
    });
  }
  t('Первый снимок без звука', [], sfxEvents(null, a));
  t('Повтор снимка без звука', [], sfxEvents(a, b));
  b.blue.x++;
  t('Шаг', ['step'], sfxEvents(a, b));
  b.blue.cash += 10;
  t('Шаг и доход', ['step', 'cash'], sfxEvents(a, b));
  b = JSON.parse(JSON.stringify(a));
  b.battle = {
    units: {}
  };
  t('Начало боя', ['battle'], sfxEvents(a, b));
  t('Конец боя', ['finish'], sfxEvents(b, a));
  return r;
};

// 0.91: fixed districts, deterministic regional loot and enemy composition.

;
window.modules230.add("radio");
