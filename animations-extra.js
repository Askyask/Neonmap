// ELIZARA 1.9.3: align interactions with the buildings painted on the city map.
const cityPlaces193 = {
  '4,10': 'shop',
  // pawnshop
  '16,10': 'casino',
  // casino entrance
  '12,15': 'hospital',
  // clinic entrance
  '22,10': 'bar',
  // bar entrance
  '24,15': 'hideout',
  // shelter
  '42,15': 'shop',
  // street market
  '6,24': 'blackmarket' // backstreet market
};
Object.keys(places).forEach(k => delete places[k]);
Object.assign(places, cityPlaces193);
road = (x, y) => street102(x, y) && !places[x + ',' + y];
building = (x, y) => !street102(x, y, 15) || !!places[x + ',' + y];
nearPlace = (p, k) => Object.keys(places).some(a => {
  const [x, y] = a.split(',').map(Number);
  return places[a] === k && Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= 2;
});
home60 = (v, p) => nearPlace(p, 'hideout');
// Correct next-HQ cost and repair a malformed saved level before rendering it.
const baseMenu193 = baseMenu60;
baseMenu60 = function () {
  if (!g || !mySlot || g.turn !== mySlot || g.battle) return;
  const p = g[mySlot],
    b = base60(p),
    levelNow = Math.max(1, Math.min(5, Number(b.hq) || 1));
  if (b.hq !== levelNow) b.hq = levelNow;
  return baseMenu193();
};
syncPcCityControls104 = function () {
  const box = $('pc-city-controls104');
  if (!box) return;
  box.hidden = !(deviceMode104 === 'pc' && !!g?.started && !g?.battle && !g?.resultG);
};
const diagnostics193Base = globalDiagnostics;
globalDiagnostics = function () {
  const results = diagnostics193Base();
  const add = (name, expected, actual) => results.push({
    group: 'Исправления 1.9.3',
    name,
    expected,
    actual,
    ok: JSON.stringify(expected) === JSON.stringify(actual)
  });
  const services = ['shop', 'casino', 'hospital', 'bar', 'hideout', 'blackmarket'];
  add('Все городские заведения доступны с дороги', true, services.every(kind => {
    const keys = Object.keys(places).filter(k => places[k] === kind);
    return keys.some(key => {
      const [x, y] = key.split(',').map(Number);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) <= 2 && road(x + dx, y + dy) && !building(x + dx, y + dy)) return true;
      return false;
    });
  }));
  add('Стоимость следующего уровня штаба', 2000, buildings60.hq[1][2]);
  add('Фон города и игровая карта совпадают по пропорциям', true, Math.abs(map102.naturalWidth / map102.naturalHeight - 1536 / 1024) < .01);
  add('Контроллер ПК содержит кнопку взаимодействия', true, !!$('pc-city-controls104')?.querySelector('.pc-city-action104'));
  return results;
};

// 1.9.6 — Brute/Avenger visual cues layered over their existing combat abilities.
const enterAnimation196 = enter;
enter = function (b, u) {
  enterAnimation196(b, u);
  if (u?.k === 'brute') {
    u.visualAbilityAt = Date.now();
    alive(b, u.side).filter(z => z.id !== u.id && human(z) && z.buffed).forEach(z => z.visualBuffAt = Date.now());
  } else if (u?.k === 'avenger') u.visualAbilityAt = Date.now();
};
const damageAnimation196 = damage;
damage = function (b, t, n, u) {
  const avengerLethal = t?.k === 'avenger' && t.hp > 0 && n >= t.hp,
    opponents = avengerLethal ? alive(b, t.side === 'a' ? 'e' : 'a').map(z => z.id) : [];
  const result = damageAnimation196(b, t, n, u);
  if (t?.k === 'brute' && t.hp <= 0) alive(b, t.side).filter(z => human(z)).forEach(z => z.visualBuffAt = Date.now());
  if (avengerLethal) {
    const target = opponents.map(id => b.units[id]).find(z => z && z.hp <= 0);
    if (target) b.avengerSlashCue196 = {
      targetId: target.id,
      at: Date.now()
    };
  }
  return result;
};
const hdBFrameAnimation196 = hdBFrame;
hdBFrame = function (u, now, move) {
  if (u && ['brute', 'avenger'].includes(u.k) && u.hp > 0 && u.visualAbilityAt && Date.now() - u.visualAbilityAt < 1050) {
    const a = hdBAnim[u.k],
      i = Math.min(a.attack.length - 1, Math.floor((Date.now() - u.visualAbilityAt) / 220)),
      num = a.attack[i];
    if (!hdBFrames[num]) {
      const im = new Image();
      hdBFrames[num] = im;
      im.src = hdBExtra[num];
    }
    const im = hdBFrames[num];
    if (im.complete && im.naturalWidth) return im;
  }
  return hdBFrameAnimation196(u, now, move);
};
function drawAbilityCues196(b) {
  const stamp = Date.now();
  for (const u of Object.values(b?.units || {})) {
    const age = stamp - (u.visualBuffAt || 0);
    if (age < 0 || age > 900) continue;
    const p = age / 900,
      [x, y] = centerC(u);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = (1 - p) * .8;
    c.strokeStyle = '#6bf5ff';
    c.shadowColor = '#54eaff';
    c.shadowBlur = 13;
    c.lineWidth = 2.3;
    c.beginPath();
    c.ellipse(x, y + 3, 15 + p * 10, 6 + p * 3, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  const cue = b?.avengerSlashCue196,
    age = cue ? stamp - cue.at : 9999,
    target = cue && b.units?.[cue.targetId];
  if (!target || age < 0 || age > 760) return;
  const p = age / 760,
    [x, y] = centerC(target);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - p;
  c.translate(x, y - 8);
  c.rotate(-.25 + p * .5);
  c.strokeStyle = '#ff315f';
  c.shadowColor = '#ff174f';
  c.shadowBlur = 17;
  c.lineWidth = 4 * (1 - p * .45);
  for (let j = 0; j < 3; j++) {
    c.beginPath();
    c.moveTo(-19 + j * 2, -10 + j * 5);
    c.lineTo(19 - j * 2, 10 - j * 5);
    c.stroke();
  }
  c.restore();
}

// 1.9.10 — mutant trio animations and summon impact cues.
const summonMutantVisual198 = summon;
summon = function (b, u, k, n) {
  const before = new Set(Object.keys(b?.units || {})),
    result = summonMutantVisual198(b, u, k, n),
    stamp = Date.now();
  for (const [id, q] of Object.entries(b?.units || {})) if (!before.has(id)) {
    q.visualSpawnAt = stamp;
    q.visualSpawnKind = k;
  }
  return result;
};
const damageMutantVisual198 = damage;
damage = function (b, t, n, u) {
  const aliveChildren = t?.k === 'mother' && t.hp > 0 || t?.k === 'glutton' && t.hp > 0 ? alive(b, t.side).filter(z => z.k === (t.k === 'mother' ? 'child' : 'vomit')).map(z => z.id) : [],
    was = t?.hp > 0,
    result = damageMutantVisual198(b, t, n, u);
  if (was && t.hp <= 0 && aliveChildren.length) {
    const stamp = Date.now();
    aliveChildren.forEach(id => {
      if (b.units[id]) b.units[id].visualBuffAt = stamp;
    });
  }
  return result;
};
function drawSummonCues198(b) {
  const stamp = Date.now(),
    colors = {
      half: '#ca7cff',
      vomit: '#94ff56',
      child: '#ff73d8',
      helper: '#69eaff',
      bandit: '#ff6c9a'
    };
  for (const u of Object.values(b?.units || {})) {
    const age = stamp - (u.visualSpawnAt || 0);
    if (age < 0 || age > 760) continue;
    const p = age / 760,
      [x, y] = centerC(u),
      col = colors[u.visualSpawnKind] || '#6df4ff';
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = (1 - p) * .78;
    c.strokeStyle = col;
    c.shadowColor = col;
    c.shadowBlur = 13;
    c.lineWidth = 2.2 * (1 - p * .35);
    c.beginPath();
    c.ellipse(x, y + 4, 9 + p * 16, 4 + p * 8, 0, 0, Math.PI * 2);
    c.stroke();
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + p * 1.7,
        r = 8 + p * 14;
      c.globalAlpha = (1 - p) * .65;
      c.beginPath();
      c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.5, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    }
    c.restore();
  }
}
const mutantBatchFrames199 = {
  301: 'assets/003de79c5236734503c4059b.webp',
  302: 'assets/5f417fc0a430b452a63b620d.webp',
  303: 'assets/c63d8615b5f510be533bf8dc.webp',
  304: 'assets/a3966d11390bcf116b040211.webp',
  305: 'assets/7f8ecaa64b704e02baeb9a21.webp',
  306: 'assets/86fc76e3aea80e094a2d07d6.webp',
  307: 'assets/6680b56a3127aa104a84d6be.webp',
  308: 'assets/e5912445d0042798a7df4d32.webp',
  309: 'assets/db759812d32503385e3bcd87.webp',
  310: 'assets/2bff9db0acba26d79f493048.webp',
  311: 'assets/fc2b430eb50218d7278ab384.webp',
  312: 'assets/d63d7311ce7d498fe2278fce.webp',
  313: 'assets/5e0a545bea2ce0dda826fb59.webp',
  314: 'assets/6f16fd5f9f4e6362e6321e0a.webp',
  315: 'assets/269eef38ff071000b3716d67.webp',
  316: 'assets/e12c99e1287666cfc1473355.webp',
  317: 'assets/4ec6f06d385e4cf5a622b065.webp',
  318: 'assets/85c94cab54aa16ac4d8b6f79.webp',
  319: 'assets/7656c881a926463f5bf51563.webp',
  320: 'assets/3c048cac1a2621b27700fecf.webp',
  321: 'assets/75337dbb2da29f9cfc80c6e3.webp',
  322: 'assets/5d3304f0ab3fc828f5d2660e.webp',
  323: 'assets/dbc16f8845a17357c492ce62.webp',
  324: 'assets/eb3222e426acaf9414c7f61d.webp',
  325: 'assets/a89ab026dc566c6436551d03.webp',
  326: 'assets/51403bd53fb9947f335491da.webp',
  327: 'assets/4b8df1e90498895c7f443e41.webp',
  328: 'assets/20bdaba885d63d9630797d83.webp',
  329: 'assets/54a46b9f49228f25789e241d.webp',
  330: 'assets/7628d2c46a0f8fde6e19c287.webp',
  331: 'assets/38195c9ad34c912b861f6004.webp',
  332: 'assets/c33523bfa24aad0d47011945.webp',
  333: 'assets/45ea14ed3aa88a115e7f87d2.webp',
  334: 'assets/6e65da6cc177af917bd4c8fd.webp',
  335: 'assets/d126593c074defddaa285a1f.webp',
  336: 'assets/4ff0b50a93efd91237f4f5af.webp',
  337: 'assets/6f15c5703f85d40c9d41796f.webp',
  338: 'assets/3aa89e12537759a306bcc818.webp',
  339: 'assets/8d234813edeefe435e5ac667.webp',
  340: 'assets/46316070528628b49691db55.webp',
  341: 'assets/576a18f433f7eb3b4fe68373.webp',
  342: 'assets/88f132b7872d5b7e8c2139a5.webp',
  343: 'assets/e134b7722adfae752353f5c2.webp',
  344: 'assets/cd3cfec843e7f03068f10be2.webp',
  345: 'assets/5aee2120c98a7c2552cbb041.webp',
  346: 'assets/48bc3eb34f51f7268a4b9a1b.webp',
  347: 'assets/883999f8a327fa508e6886cd.webp',
  348: 'assets/0f0dd4ca80e236e9c2172e6e.webp',
  349: 'assets/39ecfdac92626246d9b19bd7.webp',
  350: 'assets/5242ecec2a13d4fbff9931fd.webp',
  351: 'assets/f2440bb9a36f355314384a90.webp',
  352: 'assets/033764cb307dc02320ab39ea.webp',
  353: 'assets/4d55e5ee5f964d4714381735.webp',
  354: 'assets/4748f117f929abead27b4858.webp',
  355: 'assets/4fa85a5787017dd85fdbc624.webp',
  356: 'assets/e862467ca4d66559de163e5f.webp',
  357: 'assets/8f42783364e10a2113ae73e0.webp',
  358: 'assets/e3a3ff7f2b8e15ff4eaf660f.webp',
  359: 'assets/ba95c3f0646b1e9c5c71c8c6.webp',
  360: 'assets/b74694e5c91f5d8a2c66d46d.webp'
};
Object.assign(hdBExtra, mutantBatchFrames199);
for (let n = 301; n <= 360; n++) delete hdBFrames[n];
Object.assign(hdBAnim, {
  mutant: {
    wait: [301, 302, 303, 304],
    idle: [301, 302, 303, 304],
    walk: [305, 306, 307, 308],
    attack: [309, 310, 311, 312],
    hit: [313, 314, 315, 316],
    death: [317, 318, 319, 320]
  },
  halfA: {
    wait: [321, 322, 323, 324],
    idle: [321, 322, 323, 324],
    walk: [325, 326, 327, 328],
    attack: [329, 330, 331, 332],
    hit: [333, 334, 335, 336],
    death: [337, 338, 339, 340]
  },
  halfB: {
    wait: [341, 342, 343, 344],
    idle: [341, 342, 343, 344],
    walk: [345, 346, 347, 348],
    attack: [349, 350, 351, 352],
    hit: [353, 354, 355, 356],
    death: [357, 358, 359, 360]
  }
});
delete hdBAnim.glutton;
delete hdBAnim.mother;
hdBAnim.half = hdBAnim.halfA;
const summonMutantBatch199 = summon;
summon = function (b, u, k, n) {
  const before = new Set(Object.keys(b.units));
  const result = summonMutantBatch199(b, u, k, n);
  if (u?.k === 'mutant' && k === 'half') {
    const spawned = Object.values(b.units).filter(q => !before.has(String(q.id)) && q.k === 'half');
    spawned.forEach((q, i) => {
      q.splitVariant = i === 1 ? 'b' : 'a';
    });
  }
  return result;
};
const hdBFrameMutantBatch199 = hdBFrame;
hdBFrame = function (u, now, move) {
  if (u?.k === 'half') {
    const visual = Object.create(u);
    visual.k = u.splitVariant === 'b' ? 'halfB' : 'halfA';
    return hdBFrameMutantBatch199(visual, now, move);
  }
  return hdBFrameMutantBatch199(u, now, move);
};
;

// ELIZARIS 1.9.12 — animated Glutton and Vomit sprites.
const gluttonVomitFrames1912 = {
  "361": "assets/0c8a65bbd2df1f46552ce6fb.webp",
  "362": "assets/cd43c4c28031e896f074abad.webp",
  "363": "assets/ea80d107886b7d248eefb9b4.webp",
  "364": "assets/f31e7aead28b31f485598774.webp",
  "365": "assets/f2a54477ca255e707ae1d264.webp",
  "366": "assets/107120cae6758bc2a95ffc3c.webp",
  "367": "assets/c462b8b969fce2457416b463.webp",
  "368": "assets/44f736602648351f9d292025.webp",
  "369": "assets/5930d84213c1bbfe89b0ae86.webp",
  "370": "assets/230c06f8d58abff448ae3d00.webp",
  "371": "assets/dddb2abc727bdfe3fe5be5b4.webp",
  "372": "assets/3951358ce962db33bd6f569e.webp",
  "373": "assets/9fbda8961355e17d63b9dded.webp",
  "374": "assets/0d7e4f7c40467bee59c251ba.webp",
  "375": "assets/e1069399ad10891d773bc945.webp",
  "376": "assets/c65b9b8d480c68d6fd824f3c.webp",
  "377": "assets/319eaae0f323f7f7a5960e35.webp",
  "378": "assets/c872da3b0eff9d940fa5d72a.webp",
  "379": "assets/a5eef9ef4ed05eec658e02f0.webp",
  "380": "assets/fb5dad1a29ee0f59895dbf60.webp",
  "381": "assets/288a751cb32f6afe4894c41a.webp",
  "382": "assets/83a9de6111ba7e684015394a.webp",
  "383": "assets/8d19f70c1ed7b66cae37d3ca.webp",
  "384": "assets/1fb5eb718339e4c70a322a28.webp",
  "385": "assets/ffe62ea3989f15df1fa3b83b.webp",
  "386": "assets/2570522e9f8315ac85fb7987.webp",
  "387": "assets/3294532ac483e50eb8a0d35d.webp",
  "388": "assets/a386abebf924fec64077fa7e.webp",
  "389": "assets/58439397ce85ad1f36630bc9.webp",
  "390": "assets/8fe88432ee5e5382e8d88b1e.webp",
  "391": "assets/3c01aacf661d6e8492f5993e.webp",
  "392": "assets/78dd69c5a9b308ab635004cb.webp",
  "393": "assets/3deb95d9c176c92616776e8f.webp",
  "394": "assets/84d9a4594748d058bfa6fd80.webp",
  "395": "assets/2d8156b878485139d450c6b0.webp",
  "396": "assets/2cc4e7a28ace8e414427bfda.webp",
  "397": "assets/5ad81d05e21115e1c0771049.webp",
  "398": "assets/15544c4d5016a64926415eef.webp",
  "399": "assets/d959592e95ea987e595d26f3.webp",
  "400": "assets/9a17842667dbb3dc5f4b6d2f.webp"
};
Object.assign(hdBExtra, gluttonVomitFrames1912);
Object.assign(hdBAnim, {
  glutton: {
    wait: [361, 362, 363, 364],
    idle: [361, 362, 363, 364],
    walk: [365, 366, 367, 368],
    attack: [369, 370, 371, 372],
    hit: [373, 374, 375, 376],
    death: [377, 378, 379, 380]
  },
  vomit: {
    wait: [381, 382, 383, 384],
    idle: [381, 382, 383, 384],
    walk: [385, 386, 387, 388],
    attack: [389, 390, 391, 392],
    hit: [393, 394, 395, 396],
    death: [397, 398, 399, 400]
  }
});
const enterGluttonAbility1912 = enter;
enter = function (b, u) {
  const result = enterGluttonAbility1912(b, u);
  if (u?.k === 'glutton' && u.hp > 0) u.visualGluttonAbility1912 = Date.now();
  return result;
};
const frameGluttonAbility1912 = hdBFrame;
hdBFrame = function (u, now, move) {
  if (u?.k === 'glutton' && u.hp > 0 && u.visualGluttonAbility1912) {
    const age = Date.now() - u.visualGluttonAbility1912;
    if (age >= 0 && age < 1000) {
      const seq = hdBAnim.glutton.attack,
        n = seq[Math.min(seq.length - 1, Math.floor(age / 220))];
      if (!hdBFrames[n]) {
        const im = new Image();
        hdBFrames[n] = im;
        im.src = hdBExtra[n];
      }
      const im = hdBFrames[n];
      if (im.complete && im.naturalWidth) return im;
    }
  }
  return frameGluttonAbility1912(u, now, move);
};
;

// ELIZARIS 1.9.13 — animated Mother and Child sprites.
const motherChildFrames1913 = {
  "401": "assets/5b374731195072bb203b4cb3.webp",
  "402": "assets/3b5c953fe11ef1ffa3f59a34.webp",
  "403": "assets/13a5985f97a4298028e48ef9.webp",
  "404": "assets/9eba161e1e3354005c672bcc.webp",
  "405": "assets/39a738b747e06c0ad6810e0d.webp",
  "406": "assets/e70d8a54e345b42b403c31ef.webp",
  "407": "assets/f879d3724529264cec4030cf.webp",
  "408": "assets/f2f6ea2c19eb5b6cdae8791d.webp",
  "409": "assets/b9c4887724090e8721836fe0.webp",
  "410": "assets/238888454c127d149411f8a6.webp",
  "411": "assets/cb804b33e279ce55023a2921.webp",
  "412": "assets/a09dbf75a7e6abcf945d99a7.webp",
  "413": "assets/0dd014756c51ff3138b13595.webp",
  "414": "assets/66903e274ffbc5ca3934c1cb.webp",
  "415": "assets/0f29e5c087d133bfcf74aeca.webp",
  "416": "assets/5c0df9cf35fa70292f3d0a7b.webp",
  "417": "assets/3d49c9d6585e388908ce00e0.webp",
  "418": "assets/79458914992ae2ef39f38cf6.webp",
  "419": "assets/9d6fb1cf542a951bb3c82df0.webp",
  "420": "assets/b0c83b40bd326181ca77e20e.webp",
  "421": "assets/df478e55b5a86a4a3770b1da.webp",
  "422": "assets/3b826854f2ddaf50d8c863ce.webp",
  "423": "assets/56ae665da68eaab4f174df2f.webp",
  "424": "assets/335f5e7919f5301cccfbee08.webp",
  "425": "assets/0c8454027b96621f1fdbec1f.webp",
  "426": "assets/82f401795b3265222e2bf267.webp",
  "427": "assets/d5b5888670c20868a6344153.webp",
  "428": "assets/5129ff65287ca8c50440b4cf.webp",
  "429": "assets/7ba10c27b944e40869fc36f4.webp",
  "430": "assets/42ef26918712dea1c30b3bf1.webp",
  "431": "assets/95b4f3f38a949510fd363042.webp",
  "432": "assets/e52d348ab44b12461980e4ac.webp",
  "433": "assets/a9ac6177510b0037f9ba14b9.webp",
  "434": "assets/9ee03eb37b9fdfdd0730e8ac.webp",
  "435": "assets/c6af3610640ae0dbd43f3cec.webp",
  "436": "assets/6336e3ffbac7335022c7cec6.webp",
  "437": "assets/c0986c20b8b2e09382ea33a6.webp",
  "438": "assets/2924fa07d8132431912d9f3e.webp",
  "439": "assets/dea13d55c825bbe1050cc8e1.webp",
  "440": "assets/f998099abdc73acb9bda390b.webp"
};
Object.assign(hdBExtra, motherChildFrames1913);
Object.assign(hdBAnim, {
  mother: {
    wait: [401, 402, 403, 404],
    idle: [401, 402, 403, 404],
    walk: [405, 406, 407, 408],
    attack: [409, 410, 411, 412],
    hit: [413, 414, 415, 416],
    death: [417, 418, 419, 420]
  },
  child: {
    wait: [421, 422, 423, 424],
    idle: [421, 422, 423, 424],
    walk: [425, 426, 427, 428],
    attack: [429, 430, 431, 432],
    hit: [433, 434, 435, 436],
    death: [437, 438, 439, 440]
  }
});
const enterMotherAbility1913 = enter;
enter = function (b, u) {
  const result = enterMotherAbility1913(b, u);
  if (u?.k === 'mother' && u.hp > 0) u.visualMotherAbility1913 = Date.now();
  return result;
};
const frameMotherAbility1913 = hdBFrame;
hdBFrame = function (u, now, move) {
  if (u?.k === 'mother' && u.hp > 0 && u.visualMotherAbility1913) {
    const age = Date.now() - u.visualMotherAbility1913;
    if (age >= 0 && age < 1000) {
      const seq = hdBAnim.mother.attack,
        n = seq[Math.min(seq.length - 1, Math.floor(age / 220))];
      if (!hdBFrames[n]) {
        const im = new Image();
        hdBFrames[n] = im;
        im.src = hdBExtra[n];
      }
      const im = hdBFrames[n];
      if (im.complete && im.naturalWidth) return im;
    }
  }
  return frameMotherAbility1913(u, now, move);
};
;
const butcherSlimeFrames1914 = {
  "441": "assets/a502a19455f0a5337980d91d.webp",
  "442": "assets/66a821bcc814289104f4e224.webp",
  "443": "assets/8859786596fa6994d5896dfc.webp",
  "444": "assets/1ba61c94927a619c339a638f.webp",
  "445": "assets/31c16bcc5ce62aca03c0e564.webp",
  "446": "assets/1f11ce25dcff7da1f2216bb2.webp",
  "447": "assets/fb7652aeef371a08a33d0ea8.webp",
  "448": "assets/0ceb4c7ef0f974864d15c145.webp",
  "449": "assets/bcdd0325896252e354acb245.webp",
  "450": "assets/a1c410a62b46a74ab0378232.webp",
  "451": "assets/4d9b0ad98e5cc8f4836dc7ff.webp",
  "452": "assets/f3e84338a24eb9183fe633ba.webp",
  "453": "assets/3a2a17352cfd9bd65e2c2206.webp",
  "454": "assets/e6ba508e9eed23c2e795335a.webp",
  "455": "assets/9137ae37d5c35284527c3302.webp",
  "456": "assets/d65388c3cef59402e79f5123.webp",
  "457": "assets/1e95e3ee87de46102277ffb9.webp",
  "458": "assets/2f0c14984406158b610fc1a2.webp",
  "459": "assets/524808ff20689d272031e335.webp",
  "460": "assets/8437bfcb9cd8e6d4f557c6a2.webp",
  "461": "assets/ee2c1f496232e6f4b65748b3.webp",
  "462": "assets/6c5f072de669d2c7c59f10a5.webp",
  "463": "assets/a0132462193ec1d5beda2edf.webp",
  "464": "assets/bb8a6d01d2895fb5cc3ecaeb.webp",
  "465": "assets/510ce228bc543e51a6aaef1d.webp",
  "466": "assets/47222eeea584522e6b028704.webp",
  "467": "assets/cfc0e8247bb90827cee5d0bc.webp",
  "468": "assets/4b843e0debf2eabf27d80091.webp",
  "469": "assets/9e662af871cd548ddc686e16.webp",
  "470": "assets/b5511083455b0526d8731f5c.webp",
  "471": "assets/9cbb6a0765b5670814d00091.webp",
  "472": "assets/3b3d2d6ad6bc83ec6da66d14.webp",
  "473": "assets/657071981613887587bf2e5b.webp",
  "474": "assets/5255e2e91808c6c02b6cad9a.webp",
  "475": "assets/fc59c2010bae4267a8537013.webp",
  "476": "assets/b9cd049e525cccf15c8bc5e8.webp",
  "477": "assets/a1e96936a6716430d68dcca7.webp",
  "478": "assets/84093b67e3e3c300559dcd69.webp",
  "479": "assets/b764535a9ce12cf9c099181b.webp",
  "480": "assets/5f0fdd27d9b8d917ca52ba19.webp"
};
Object.assign(hdBExtra, butcherSlimeFrames1914);
Object.assign(hdBAnim, {
  butcher: {
    wait: [441, 442, 443, 444],
    idle: [441, 442, 443, 444],
    walk: [445, 446, 447, 448],
    attack: [449, 450, 451, 452],
    hit: [453, 454, 455, 456],
    death: [457, 458, 459, 460]
  },
  slime: {
    wait: [461, 462, 463, 464],
    idle: [461, 462, 463, 464],
    walk: [465, 466, 467, 468],
    attack: [469, 470, 471, 472],
    hit: [473, 474, 475, 476],
    death: [477, 478, 479, 480]
  }
});
;
Object.assign(hdBExtra, {
  "481": "assets/bc21e2226f6193a8f83f20ea.png",
  "482": "assets/2a7524e42f9cb73e960dd530.png",
  "483": "assets/3a6f3cf40ebeb4c924f13fff.png",
  "484": "assets/d6cc231ea13e1e9d1d9d7fbd.png",
  "485": "assets/cfb3fbbd360cd76c78a8f3bd.png",
  "486": "assets/f47996b2da6cf60f84178eab.png",
  "487": "assets/cd8313cd5df4bb722c2b3628.png",
  "488": "assets/0a6eddb39651f362d2ba5b68.png",
  "489": "assets/05237696917877335fda3795.png",
  "490": "assets/2964e31aa3595c6435757bf9.png",
  "491": "assets/11642057a82552b15ce7c3c0.png",
  "492": "assets/6d3d1d5047fbfb6ef9090816.png",
  "493": "assets/1c25b0cff9bf021f1109edeb.png",
  "494": "assets/1e2efc75e7229602986cbeed.png",
  "495": "assets/34d1abeb7bb5e03e006dca06.png",
  "496": "assets/c410fb92b16a2199402613e7.png",
  "497": "assets/f247f5f2186d3a6b34d37f76.png",
  "498": "assets/9e3bb1b70f097bc0f0b88771.png",
  "499": "assets/26359cec39ddc8a87a6c1c8b.png",
  "500": "assets/757ac1f583cea668f7fbd8a1.png",
  "501": "assets/3402221e478fbb31ad6997ca.png",
  "502": "assets/419c584fa2dbba2fff1374ab.png",
  "503": "assets/e34259fa08d783efca376232.png",
  "504": "assets/1f0004fd1e717fd396da7bbb.png",
  "505": "assets/5134f8552c54ee7e0df3b383.png",
  "506": "assets/1de5d7bac7a456c2df858277.png",
  "507": "assets/b3d5e1dbaffa7d5e2477f79b.png",
  "508": "assets/0a3e1a08ab4dd7e9c4b3c222.png",
  "509": "assets/b71ef451f8d2246cb6e9862e.png",
  "510": "assets/fcd19ce7ec51026ec5d1916d.png",
  "511": "assets/89ccf0ead9a777992e1d1291.png",
  "512": "assets/bb2b8e77f96534ffb49f2e30.png",
  "513": "assets/41dcc124488c4540ac7a2343.png",
  "514": "assets/a686d73668e6aa9a7cfd820c.png",
  "515": "assets/c4acef682ac94900e9d578e4.png",
  "516": "assets/f9b670f70c28941a149a6793.png",
  "517": "assets/e865ae292dd6d533f596b3d0.png",
  "518": "assets/26fb6307f1157b0c7a84ce1a.png",
  "519": "assets/ac77f8aa6516f4bcf702399a.png",
  "520": "assets/a687b420505c5bfebe716c7c.png"
});
Object.assign(hdBAnim, {
  "surgeon": {
    "idle": [481, 482, 483, 484],
    "walk": [485, 486, 487, 488],
    "attack": [489, 490, 491, 492],
    "hit": [493, 494, 495, 496],
    "death": [497, 498, 499, 500],
    "wait": [481, 482, 483, 484]
  },
  "doublehead": {
    "idle": [501, 502, 503, 504],
    "walk": [505, 506, 507, 508],
    "attack": [509, 510, 511, 512],
    "hit": [513, 514, 515, 516],
    "death": [517, 518, 519, 520],
    "wait": [501, 502, 503, 504]
  }
});
Object.assign(hdBExtra, {
  "521": "assets/30c774121b35de1466549d93.png",
  "522": "assets/ca74812abee6ac427c8ee6e0.png",
  "523": "assets/bf2f9a3ada0df8ca96ad12a8.png",
  "524": "assets/3c354ec4e4b77dff1b707d59.png",
  "525": "assets/f1d4ae4ca7c206a044cddf55.png",
  "526": "assets/c12cdf8682f4a2bd05da37f2.png",
  "527": "assets/0b38137a44eaeccbb717a0f1.png",
  "528": "assets/244ab64117fbecd93654a9a1.png",
  "529": "assets/b3f02791863f19fd3c910c70.png",
  "530": "assets/5aad9dc1a094aab1576774f5.png",
  "531": "assets/6a1fbbca22eb70af227ba372.png",
  "532": "assets/7ddc2e1514b5a43eb70c9640.png",
  "533": "assets/4c594c3e6734f4b52fff448e.png",
  "534": "assets/0d04e3c468c259f09a19b24e.png",
  "535": "assets/7e4f2f0f993e6efc8de662e4.png",
  "536": "assets/84256e24b429d8ed8a6c68e4.png",
  "537": "assets/1e2282d1f1d3c4cc620f240a.png",
  "538": "assets/65b7bbe5487b964d64aa54b6.png",
  "539": "assets/647ec7d9060d65597dc665b0.png",
  "540": "assets/bd9e9391d3ac3c8ac4e8bd92.png"
});
Object.assign(hdBAnim, {
  "lizard": {
    "idle": [521, 522, 523, 524],
    "walk": [525, 526, 527, 528],
    "attack": [529, 530, 531, 532],
    "hit": [533, 534, 535, 536],
    "death": [537, 538, 539, 540],
    "wait": [521, 522, 523, 524]
  }
});
;
Object.assign(hdBExtra, {
  "541": "assets/41534de1c586b2fa3e66c357.webp",
  "542": "assets/eba11c5157b8c1c53368f975.webp",
  "543": "assets/10cba8ae3e2e64d4186b0997.webp",
  "544": "assets/a583521638d8b4259eed95b1.webp",
  "545": "assets/fe902f56911e00cfb1139f42.webp",
  "546": "assets/617c89e2e425fb24d84a3fa9.webp",
  "547": "assets/abdf3be05db0d77ebea7f506.webp",
  "548": "assets/dd6ef9ddd8f636634d8f4ba6.webp",
  "549": "assets/a8bdf946e9fe933028db026c.webp",
  "550": "assets/c55d99aa5cfefc8781609c24.webp",
  "551": "assets/a737fd76fa52e54c54adabfc.webp",
  "552": "assets/bdb9f5ba1f4d8f110dc61b7d.webp",
  "553": "assets/02df351c608e8a5e21eb1633.webp",
  "554": "assets/05dfbdeca97259203c99e7a0.webp",
  "555": "assets/021510e82ee1f63df9d4c4e6.webp",
  "556": "assets/e81c57a6db56d6b211d0db7d.webp",
  "557": "assets/8e69d36278bfdaab5ac951e9.webp",
  "558": "assets/9e45836061bebede0610ad2e.webp",
  "559": "assets/17ccc5a039a4676b79bb5f1b.webp",
  "560": "assets/c8d4bdd5e2c61f5e382eeef5.webp",
  "561": "assets/6b1a95573a8c30e3a1d54f04.webp",
  "562": "assets/0087be5b6a6230e74de85aa5.webp",
  "563": "assets/bb06df2e5347067ec5aa99a7.webp",
  "564": "assets/bb50f5f496e41f9332f93b98.webp",
  "565": "assets/63cf7779e1e6cfbcbd7a37b3.webp",
  "566": "assets/784ae6c5bd728bb200a159fe.webp",
  "567": "assets/d5b4330ed86609874d4cd6a4.webp",
  "568": "assets/535330318b9a49dc39edc1d5.webp",
  "569": "assets/d71a64a4198319ddea08f0e9.webp",
  "570": "assets/ad0e7c54b520193eaff631a0.webp",
  "571": "assets/731a66d3b0c2e9c14ee542e5.webp",
  "572": "assets/d6212561af37de7d4982b703.webp",
  "573": "assets/67c136fa80002ffc9655f71c.webp",
  "574": "assets/334010bb6f5b35cc640acdf0.webp",
  "575": "assets/c013eae4160ee9dd2a663245.webp",
  "576": "assets/1a4c03829a4b7d326d0be66e.webp",
  "577": "assets/cc77168271f4c48215a20a1e.webp",
  "578": "assets/e1a5b9b24291074f16a8b9a2.webp",
  "579": "assets/53669c2c4a5d5d972d18da82.webp",
  "580": "assets/531dfa4f97bd1b398a8110b5.webp"
});
Object.assign(hdBAnim, {
  "drone": {
    "idle": [541, 542, 543, 544],
    "walk": [545, 546, 547, 548],
    "attack": [549, 550, 551, 552],
    "hit": [553, 554, 555, 556],
    "death": [557, 558, 559, 560],
    "wait": [541, 542, 543, 544]
  },
  "laser": {
    "idle": [561, 562, 563, 564],
    "walk": [565, 566, 567, 568],
    "attack": [569, 570, 571, 572],
    "hit": [573, 574, 575, 576],
    "death": [577, 578, 579, 580],
    "wait": [561, 562, 563, 564]
  }
});
Object.assign(hdBExtra, {
  "581": "assets/wolf1918-581.webp",
  "582": "assets/wolf1918-582.webp",
  "583": "assets/wolf1918-583.webp",
  "584": "assets/wolf1918-584.webp",
  "585": "assets/wolf1918-585.webp",
  "586": "assets/wolf1918-586.webp",
  "587": "assets/wolf1918-587.webp",
  "588": "assets/wolf1918-588.webp",
  "589": "assets/wolf1918-589.webp",
  "590": "assets/wolf1918-590.webp",
  "591": "assets/wolf1918-591.webp",
  "592": "assets/wolf1918-592.webp",
  "593": "assets/wolf1918-593.webp",
  "594": "assets/wolf1918-594.webp",
  "595": "assets/wolf1918-595.webp",
  "596": "assets/wolf1918-596.webp",
  "597": "assets/wolf1918-597.webp",
  "598": "assets/wolf1918-598.webp",
  "599": "assets/wolf1918-599.webp",
  "600": "assets/wolf1918-600.webp",
  "601": "assets/wolf1918-601.webp",
  "602": "assets/wolf1918-602.webp",
  "603": "assets/wolf1918-603.webp",
  "604": "assets/wolf1918-604.webp",
  "605": "assets/wolf1918-605.webp",
  "606": "assets/wolf1918-606.webp",
  "607": "assets/wolf1918-607.webp",
  "608": "assets/wolf1918-608.webp",
  "609": "assets/wolf1918-609.webp",
  "610": "assets/wolf1918-610.webp",
  "611": "assets/wolf1918-611.webp",
  "612": "assets/wolf1918-612.webp",
  "613": "assets/wolf1918-613.webp",
  "614": "assets/wolf1918-614.webp",
  "615": "assets/wolf1918-615.webp",
  "616": "assets/wolf1918-616.webp",
  "617": "assets/wolf1918-617.webp",
  "618": "assets/wolf1918-618.webp",
  "619": "assets/wolf1918-619.webp",
  "620": "assets/wolf1918-620.webp"
});
Object.assign(hdBAnim, {
  "wolfguard": {
    "idle": [581, 582, 583, 584],
    "walk": [585, 586, 587, 588],
    "attack": [589, 590, 591, 592],
    "hit": [593, 594, 595, 596],
    "death": [597, 598, 599, 600],
    "wait": [581, 582, 583, 584]
  },
  "wolf": {
    "idle": [601, 602, 603, 604],
    "walk": [605, 606, 607, 608],
    "attack": [609, 610, 611, 612],
    "hit": [613, 614, 615, 616],
    "death": [617, 618, 619, 620],
    "wait": [601, 602, 603, 604]
  }
});
hdBAnim.wolfcopy = hdBAnim.wolf;
Object.assign(hdBExtra, {
  "621": "assets/robot1919-621.webp",
  "622": "assets/robot1919-622.webp",
  "623": "assets/robot1919-623.webp",
  "624": "assets/robot1919-624.webp",
  "625": "assets/robot1919-625.webp",
  "626": "assets/robot1919-626.webp",
  "627": "assets/robot1919-627.webp",
  "628": "assets/robot1919-628.webp",
  "629": "assets/robot1919-629.webp",
  "630": "assets/robot1919-630.webp",
  "631": "assets/robot1919-631.webp",
  "632": "assets/robot1919-632.webp",
  "633": "assets/robot1919-633.webp",
  "634": "assets/robot1919-634.webp",
  "635": "assets/robot1919-635.webp",
  "636": "assets/robot1919-636.webp",
  "637": "assets/robot1919-637.webp",
  "638": "assets/robot1919-638.webp",
  "639": "assets/robot1919-639.webp",
  "640": "assets/robot1919-640.webp",
  "641": "assets/robot1919-641.webp",
  "642": "assets/robot1919-642.webp",
  "643": "assets/robot1919-643.webp",
  "644": "assets/robot1919-644.webp",
  "645": "assets/robot1919-645.webp",
  "646": "assets/robot1919-646.webp",
  "647": "assets/robot1919-647.webp",
  "648": "assets/robot1919-648.webp",
  "649": "assets/robot1919-649.webp",
  "650": "assets/robot1919-650.webp",
  "651": "assets/robot1919-651.webp",
  "652": "assets/robot1919-652.webp",
  "653": "assets/robot1919-653.webp",
  "654": "assets/robot1919-654.webp",
  "655": "assets/robot1919-655.webp",
  "656": "assets/robot1919-656.webp",
  "657": "assets/robot1919-657.webp",
  "658": "assets/robot1919-658.webp",
  "659": "assets/robot1919-659.webp",
  "660": "assets/robot1919-660.webp"
});
Object.assign(hdBAnim, {
  "mechanic": {
    "idle": [621, 622, 623, 624],
    "walk": [625, 626, 627, 628],
    "attack": [629, 630, 631, 632],
    "hit": [633, 634, 635, 636],
    "death": [637, 638, 639, 640],
    "wait": [621, 622, 623, 624]
  },
  "wheel": {
    "idle": [641, 642, 643, 644],
    "walk": [645, 646, 647, 648],
    "attack": [649, 650, 651, 652],
    "hit": [653, 654, 655, 656],
    "death": [657, 658, 659, 660],
    "wait": [641, 642, 643, 644]
  }
});
Object.assign(hdBExtra, {
  "661": "assets/hacker1920-661.webp",
  "662": "assets/hacker1920-662.webp",
  "663": "assets/hacker1920-663.webp",
  "664": "assets/hacker1920-664.webp",
  "665": "assets/hacker1920-665.webp",
  "666": "assets/hacker1920-666.webp",
  "667": "assets/hacker1920-667.webp",
  "668": "assets/hacker1920-668.webp",
  "669": "assets/hacker1920-669.webp",
  "670": "assets/hacker1920-670.webp",
  "671": "assets/hacker1920-671.webp",
  "672": "assets/hacker1920-672.webp",
  "673": "assets/hacker1920-673.webp",
  "674": "assets/hacker1920-674.webp",
  "675": "assets/hacker1920-675.webp",
  "676": "assets/hacker1920-676.webp",
  "677": "assets/hacker1920-677.webp",
  "678": "assets/hacker1920-678.webp",
  "679": "assets/hacker1920-679.webp",
  "680": "assets/hacker1920-680.webp"
});
Object.assign(hdBAnim, {
  "hacker": {
    "idle": [661, 662, 663, 664],
    "walk": [665, 666, 667, 668],
    "attack": [669, 670, 671, 672],
    "hit": [673, 674, 675, 676],
    "death": [677, 678, 679, 680],
    "wait": [661, 662, 663, 664]
  }
});
Object.assign(hdBExtra, {
  "681": "assets/tank1921-681.webp",
  "682": "assets/tank1921-682.webp",
  "683": "assets/tank1921-683.webp",
  "684": "assets/tank1921-684.webp",
  "685": "assets/tank1921-685.webp",
  "686": "assets/tank1921-686.webp",
  "687": "assets/tank1921-687.webp",
  "688": "assets/tank1921-688.webp",
  "689": "assets/tank1921-689.webp",
  "690": "assets/tank1921-690.webp",
  "691": "assets/tank1921-691.webp",
  "692": "assets/tank1921-692.webp",
  "693": "assets/tank1921-693.webp",
  "694": "assets/tank1921-694.webp",
  "695": "assets/tank1921-695.webp",
  "696": "assets/tank1921-696.webp",
  "697": "assets/tank1921-697.webp",
  "698": "assets/tank1921-698.webp",
  "699": "assets/tank1921-699.webp",
  "700": "assets/tank1921-700.webp",
  "701": "assets/tank1921-701.webp",
  "702": "assets/tank1921-702.webp",
  "703": "assets/tank1921-703.webp",
  "704": "assets/tank1921-704.webp",
  "705": "assets/tank1921-705.webp",
  "706": "assets/tank1921-706.webp",
  "707": "assets/tank1921-707.webp",
  "708": "assets/tank1921-708.webp",
  "709": "assets/tank1921-709.webp",
  "710": "assets/tank1921-710.webp",
  "711": "assets/tank1921-711.webp",
  "712": "assets/tank1921-712.webp",
  "713": "assets/tank1921-713.webp",
  "714": "assets/tank1921-714.webp",
  "715": "assets/tank1921-715.webp",
  "716": "assets/tank1921-716.webp",
  "717": "assets/tank1921-717.webp",
  "718": "assets/tank1921-718.webp",
  "719": "assets/tank1921-719.webp",
  "720": "assets/tank1921-720.webp"
});
Object.assign(hdBAnim, {
  "heavytank": {
    "idle": [681, 682, 683, 684],
    "walk": [685, 686, 687, 688],
    "attack": [689, 690, 691, 692],
    "hit": [693, 694, 695, 696],
    "death": [697, 698, 699, 700],
    "wait": [681, 682, 683, 684]
  },
  "minitank": {
    "idle": [701, 702, 703, 704],
    "walk": [705, 706, 707, 708],
    "attack": [709, 710, 711, 712],
    "hit": [713, 714, 715, 716],
    "death": [717, 718, 719, 720],
    "wait": [701, 702, 703, 704]
  }
});
;
Object.assign(hdBExtra, {
  "721": "assets/scrap1922-721.webp",
  "722": "assets/scrap1922-722.webp",
  "723": "assets/scrap1922-723.webp",
  "724": "assets/scrap1922-724.webp",
  "725": "assets/scrap1922-725.webp",
  "726": "assets/scrap1922-726.webp",
  "727": "assets/scrap1922-727.webp",
  "728": "assets/scrap1922-728.webp",
  "729": "assets/scrap1922-729.webp",
  "730": "assets/scrap1922-730.webp",
  "731": "assets/scrap1922-731.webp",
  "732": "assets/scrap1922-732.webp",
  "733": "assets/scrap1922-733.webp",
  "734": "assets/scrap1922-734.webp",
  "735": "assets/scrap1922-735.webp",
  "736": "assets/scrap1922-736.webp",
  "737": "assets/scrap1922-737.webp",
  "738": "assets/scrap1922-738.webp",
  "739": "assets/scrap1922-739.webp",
  "740": "assets/scrap1922-740.webp",
  "741": "assets/scrap1922-741.webp",
  "742": "assets/scrap1922-742.webp",
  "743": "assets/scrap1922-743.webp",
  "744": "assets/scrap1922-744.webp",
  "745": "assets/scrap1922-745.webp",
  "746": "assets/scrap1922-746.webp",
  "747": "assets/scrap1922-747.webp",
  "748": "assets/scrap1922-748.webp",
  "749": "assets/scrap1922-749.webp",
  "750": "assets/scrap1922-750.webp",
  "751": "assets/scrap1922-751.webp",
  "752": "assets/scrap1922-752.webp",
  "753": "assets/scrap1922-753.webp",
  "754": "assets/scrap1922-754.webp",
  "755": "assets/scrap1922-755.webp",
  "756": "assets/scrap1922-756.webp",
  "757": "assets/scrap1922-757.webp",
  "758": "assets/scrap1922-758.webp",
  "759": "assets/scrap1922-759.webp",
  "760": "assets/scrap1922-760.webp"
});
Object.assign(hdBAnim, {
  "scrapper": {
    "idle": [721, 722, 723, 724],
    "walk": [725, 726, 727, 728],
    "attack": [729, 730, 731, 732],
    "hit": [733, 734, 735, 736],
    "death": [737, 738, 739, 740],
    "wait": [721, 722, 723, 724]
  },
  "robotdog": {
    "idle": [741, 742, 743, 744],
    "walk": [745, 746, 747, 748],
    "attack": [749, 750, 751, 752],
    "hit": [753, 754, 755, 756],
    "death": [757, 758, 759, 760],
    "wait": [741, 742, 743, 744]
  },
  "scrapdrone": {
    "idle": [541, 542, 543, 544],
    "walk": [545, 546, 547, 548],
    "attack": [549, 550, 551, 552],
    "hit": [553, 554, 555, 556],
    "death": [553, 554, 555, 556],
    "wait": [541, 542, 543, 544]
  }
});
;
Object.assign(hdBExtra, {
  "761": "assets/cyber1923-761.webp",
  "762": "assets/cyber1923-762.webp",
  "763": "assets/cyber1923-763.webp",
  "764": "assets/cyber1923-764.webp",
  "765": "assets/cyber1923-765.webp",
  "766": "assets/cyber1923-766.webp",
  "767": "assets/cyber1923-767.webp",
  "768": "assets/cyber1923-768.webp",
  "769": "assets/cyber1923-769.webp",
  "770": "assets/cyber1923-770.webp",
  "771": "assets/cyber1923-771.webp",
  "772": "assets/cyber1923-772.webp",
  "773": "assets/cyber1923-773.webp",
  "774": "assets/cyber1923-774.webp",
  "775": "assets/cyber1923-775.webp",
  "776": "assets/cyber1923-776.webp",
  "777": "assets/cyber1923-777.webp",
  "778": "assets/cyber1923-778.webp",
  "781": "assets/cyber1923-781.webp",
  "782": "assets/cyber1923-782.webp",
  "783": "assets/cyber1923-783.webp",
  "784": "assets/cyber1923-784.webp",
  "785": "assets/cyber1923-785.webp",
  "786": "assets/cyber1923-786.webp",
  "787": "assets/cyber1923-787.webp",
  "788": "assets/cyber1923-788.webp",
  "789": "assets/cyber1923-789.webp",
  "790": "assets/cyber1923-790.webp",
  "791": "assets/cyber1923-791.webp",
  "792": "assets/cyber1923-792.webp",
  "793": "assets/cyber1923-793.webp",
  "794": "assets/cyber1923-794.webp",
  "795": "assets/cyber1923-795.webp",
  "796": "assets/cyber1923-796.webp",
  "797": "assets/cyber1923-797.webp",
  "798": "assets/cyber1923-798.webp"
});
Object.assign(hdBAnim, {
  "cyberdog": {
    "idle": [761, 762, 763],
    "walk": [764, 765, 766, 767, 768, 769],
    "attack": [770, 771, 772],
    "hit": [773, 774],
    "death": [775, 776, 777, 778],
    "wait": [761, 762, 763]
  },
  "shieldbearer": {
    "idle": [781, 782, 783],
    "walk": [784, 785, 786, 787, 788, 789],
    "attack": [790, 791, 792],
    "hit": [793, 794],
    "death": [795, 796, 797, 798],
    "wait": [781, 782, 783]
  }
});
;
Object.assign(hdBExtra, {
  "801": "assets/cyber1924-801.webp",
  "802": "assets/cyber1924-802.webp",
  "803": "assets/cyber1924-803.webp",
  "804": "assets/cyber1924-804.webp",
  "805": "assets/cyber1924-805.webp",
  "806": "assets/cyber1924-806.webp",
  "807": "assets/cyber1924-807.webp",
  "808": "assets/cyber1924-808.webp",
  "809": "assets/cyber1924-809.webp",
  "810": "assets/cyber1924-810.webp",
  "811": "assets/cyber1924-811.webp",
  "812": "assets/cyber1924-812.webp",
  "813": "assets/cyber1924-813.webp",
  "814": "assets/cyber1924-814.webp",
  "815": "assets/cyber1924-815.webp",
  "816": "assets/cyber1924-816.webp",
  "817": "assets/cyber1924-817.webp",
  "818": "assets/cyber1924-818.webp",
  "819": "assets/cyber1924-819.webp",
  "820": "assets/cyber1924-820.webp",
  "821": "assets/cyber1924-821.webp",
  "822": "assets/cyber1924-822.webp",
  "823": "assets/cyber1924-823.webp",
  "824": "assets/cyber1924-824.webp",
  "825": "assets/cyber1924-825.webp",
  "826": "assets/cyber1924-826.webp",
  "827": "assets/cyber1924-827.webp",
  "828": "assets/cyber1924-828.webp",
  "829": "assets/cyber1924-829.webp",
  "830": "assets/cyber1924-830.webp",
  "831": "assets/cyber1924-831.webp",
  "832": "assets/cyber1924-832.webp",
  "833": "assets/cyber1924-833.webp",
  "834": "assets/cyber1924-834.webp",
  "835": "assets/cyber1924-835.webp",
  "836": "assets/cyber1924-836.webp",
  "837": "assets/cyber1924-837.webp",
  "838": "assets/cyber1924-838.webp",
  "839": "assets/cyber1924-839.webp",
  "840": "assets/cyber1924-840.webp"
});
Object.assign(hdBAnim, {
  "cybershot": {
    "idle": [801, 802, 803, 804],
    "walk": [805, 806, 807, 808],
    "attack": [809, 810, 811, 812],
    "hit": [813, 814, 815, 816],
    "death": [817, 818, 819, 820],
    "wait": [801, 802, 803, 804]
  },
  "head": {
    "idle": [821, 822, 823, 824],
    "walk": [825, 826, 827, 828],
    "attack": [829, 830, 831, 832],
    "hit": [833, 834, 835, 836],
    "death": [837, 838, 839, 840],
    "wait": [821, 822, 823, 824]
  }
});
;
Object.assign(hdBExtra, {
  "841": "assets/cyber1925-841.webp",
  "842": "assets/cyber1925-842.webp",
  "843": "assets/cyber1925-843.webp",
  "844": "assets/cyber1925-844.webp",
  "845": "assets/cyber1925-845.webp",
  "846": "assets/cyber1925-846.webp",
  "847": "assets/cyber1925-847.webp",
  "848": "assets/cyber1925-848.webp",
  "849": "assets/cyber1925-849.webp",
  "850": "assets/cyber1925-850.webp",
  "851": "assets/cyber1925-851.webp",
  "852": "assets/cyber1925-852.webp",
  "853": "assets/cyber1925-853.webp",
  "854": "assets/cyber1925-854.webp",
  "855": "assets/cyber1925-855.webp",
  "856": "assets/cyber1925-856.webp",
  "857": "assets/cyber1925-857.webp",
  "858": "assets/cyber1925-858.webp",
  "859": "assets/cyber1925-859.webp",
  "860": "assets/cyber1925-860.webp",
  "861": "assets/cyber1925-861.webp",
  "862": "assets/cyber1925-862.webp",
  "863": "assets/cyber1925-863.webp",
  "864": "assets/cyber1925-864.webp",
  "865": "assets/cyber1925-865.webp",
  "866": "assets/cyber1925-866.webp",
  "867": "assets/cyber1925-867.webp",
  "868": "assets/cyber1925-868.webp",
  "869": "assets/cyber1925-869.webp",
  "870": "assets/cyber1925-870.webp",
  "871": "assets/cyber1925-871.webp",
  "872": "assets/cyber1925-872.webp",
  "873": "assets/cyber1925-873.webp",
  "874": "assets/cyber1925-874.webp",
  "875": "assets/cyber1925-875.webp",
  "876": "assets/cyber1925-876.webp",
  "877": "assets/cyber1925-877.webp",
  "878": "assets/cyber1925-878.webp",
  "879": "assets/cyber1925-879.webp",
  "880": "assets/cyber1925-880.webp"
});
Object.assign(hdBAnim, {
  "cyberfighter": {
    "idle": [841, 842, 843, 844],
    "walk": [845, 846, 847, 848],
    "attack": [849, 850, 851, 852],
    "hit": [853, 854, 855, 856],
    "death": [857, 858, 859, 860],
    "wait": [841, 842, 843, 844]
  },
  "medic": {
    "idle": [861, 862, 863, 864],
    "walk": [865, 866, 867, 868],
    "attack": [869, 870, 871, 872],
    "hit": [873, 874, 875, 876],
    "death": [877, 878, 879, 880],
    "wait": [861, 862, 863, 864]
  }
});
;
Object.assign(hdBExtra, {
  "881": "assets/cyber1926-881.webp",
  "882": "assets/cyber1926-882.webp",
  "883": "assets/cyber1926-883.webp",
  "884": "assets/cyber1926-884.webp",
  "885": "assets/cyber1926-885.webp",
  "886": "assets/cyber1926-886.webp",
  "887": "assets/cyber1926-887.webp",
  "888": "assets/cyber1926-888.webp",
  "889": "assets/cyber1926-889.webp",
  "890": "assets/cyber1926-890.webp",
  "891": "assets/cyber1926-891.webp",
  "892": "assets/cyber1926-892.webp",
  "893": "assets/cyber1926-893.webp",
  "894": "assets/cyber1926-894.webp",
  "895": "assets/cyber1926-895.webp",
  "896": "assets/cyber1926-896.webp",
  "897": "assets/cyber1926-897.webp",
  "898": "assets/cyber1926-898.webp",
  "899": "assets/cyber1926-899.webp",
  "900": "assets/cyber1926-900.webp"
});
Object.assign(hdBAnim, {
  "warcyber": {
    "idle": [881, 882, 883, 884],
    "walk": [885, 886, 887, 888],
    "attack": [889, 890, 891, 892],
    "hit": [893, 894, 895, 896],
    "death": [897, 898, 899, 900],
    "wait": [881, 882, 883, 884]
  }
});
;
Object.assign(hdBExtra, {
  "901": "assets/cyber1927-901.webp",
  "902": "assets/cyber1927-902.webp",
  "903": "assets/cyber1927-903.webp",
  "904": "assets/cyber1927-904.webp",
  "905": "assets/cyber1927-905.webp",
  "906": "assets/cyber1927-906.webp",
  "907": "assets/cyber1927-907.webp",
  "908": "assets/cyber1927-908.webp",
  "909": "assets/cyber1927-909.webp",
  "910": "assets/cyber1927-910.webp",
  "911": "assets/cyber1927-911.webp",
  "912": "assets/cyber1927-912.webp",
  "913": "assets/cyber1927-913.webp",
  "914": "assets/cyber1927-914.webp",
  "915": "assets/cyber1927-915.webp",
  "916": "assets/cyber1927-916.webp",
  "917": "assets/cyber1927-917.webp",
  "918": "assets/cyber1927-918.webp",
  "919": "assets/cyber1927-919.webp",
  "920": "assets/cyber1927-920.webp",
  "921": "assets/cyber1927-921.webp",
  "922": "assets/cyber1927-922.webp",
  "923": "assets/cyber1927-923.webp",
  "924": "assets/cyber1927-924.webp",
  "925": "assets/cyber1927-925.webp",
  "926": "assets/cyber1927-926.webp",
  "927": "assets/cyber1927-927.webp",
  "928": "assets/cyber1927-928.webp",
  "929": "assets/cyber1927-929.webp",
  "930": "assets/cyber1927-930.webp",
  "931": "assets/cyber1927-931.webp",
  "932": "assets/cyber1927-932.webp",
  "933": "assets/cyber1927-933.webp",
  "934": "assets/cyber1927-934.webp",
  "935": "assets/cyber1927-935.webp",
  "936": "assets/cyber1927-936.webp",
  "937": "assets/cyber1927-937.webp",
  "938": "assets/cyber1927-938.webp",
  "939": "assets/cyber1927-939.webp",
  "940": "assets/cyber1927-940.webp",
  "941": "assets/cyber1927-941.webp",
  "942": "assets/cyber1927-942.webp",
  "943": "assets/cyber1927-943.webp",
  "944": "assets/cyber1927-944.webp",
  "945": "assets/cyber1927-945.webp",
  "946": "assets/cyber1927-946.webp",
  "947": "assets/cyber1927-947.webp",
  "948": "assets/cyber1927-948.webp",
  "949": "assets/cyber1927-949.webp",
  "950": "assets/cyber1927-950.webp",
  "951": "assets/cyber1927-951.webp",
  "952": "assets/cyber1927-952.webp",
  "953": "assets/cyber1927-953.webp",
  "954": "assets/cyber1927-954.webp",
  "955": "assets/cyber1927-955.webp",
  "956": "assets/cyber1927-956.webp",
  "957": "assets/cyber1927-957.webp",
  "958": "assets/cyber1927-958.webp",
  "959": "assets/cyber1927-959.webp",
  "960": "assets/cyber1927-960.webp"
});
Object.assign(hdBAnim, {
  "gunner": {
    "idle": [901, 902, 903, 904],
    "walk": [905, 906, 907, 908],
    "attack": [909, 910, 911, 912],
    "hit": [913, 914, 915, 916],
    "death": [917, 918, 919, 920],
    "wait": [901, 902, 903, 904]
  },
  "gunhalf": {
    "idle": [921, 922, 923, 924],
    "walk": [925, 926, 927, 928],
    "attack": [929, 930, 931, 932],
    "hit": [933, 934, 935, 936],
    "death": [937, 938, 939, 940],
    "wait": [921, 922, 923, 924]
  },
  "gunhalfB": {
    "idle": [941, 942, 943, 944],
    "walk": [945, 946, 947, 948],
    "attack": [949, 950, 951, 952],
    "hit": [953, 954, 955, 956],
    "death": [957, 958, 959, 960],
    "wait": [941, 942, 943, 944]
  }
});
const gunSummon1927 = summon;
summon = function (b, u, k, n) {
  const before = new Set(Object.keys(b.units));
  const result = gunSummon1927(b, u, k, n);
  if (k === 'gunhalf') Object.entries(b.units).filter(([id, q]) => !before.has(id) && q.k === k).forEach(([id, q], i) => {
    q.gunVisualVariant = i % 2;
  });
  return result;
};
const gunFrame1927 = hdBFrame;
hdBFrame = function (u, now, move) {
  if (u?.k === 'gunhalf' && u.gunVisualVariant === 1) {
    const visual = Object.create(u);
    visual.k = 'gunhalfB';
    return gunFrame1927(visual, now, move);
  }
  return gunFrame1927(u, now, move);
};
;
Object.assign(hdBExtra, {
  "961": "assets/beast1928-961.webp",
  "962": "assets/beast1928-962.webp",
  "963": "assets/beast1928-963.webp",
  "964": "assets/beast1928-964.webp",
  "965": "assets/beast1928-965.webp",
  "966": "assets/beast1928-966.webp",
  "967": "assets/beast1928-967.webp",
  "968": "assets/beast1928-968.webp",
  "969": "assets/beast1928-969.webp",
  "970": "assets/beast1928-970.webp",
  "971": "assets/beast1928-971.webp",
  "972": "assets/beast1928-972.webp",
  "973": "assets/beast1928-973.webp",
  "974": "assets/beast1928-974.webp",
  "975": "assets/beast1928-975.webp",
  "976": "assets/beast1928-976.webp",
  "977": "assets/beast1928-977.webp",
  "978": "assets/beast1928-978.webp",
  "979": "assets/beast1928-979.webp",
  "980": "assets/beast1928-980.webp",
  "981": "assets/beast1928-981.webp",
  "982": "assets/beast1928-982.webp",
  "983": "assets/beast1928-983.webp",
  "984": "assets/beast1928-984.webp",
  "985": "assets/beast1928-985.webp",
  "986": "assets/beast1928-986.webp",
  "987": "assets/beast1928-987.webp",
  "988": "assets/beast1928-988.webp",
  "989": "assets/beast1928-989.webp",
  "990": "assets/beast1928-990.webp",
  "991": "assets/beast1928-991.webp",
  "992": "assets/beast1928-992.webp",
  "993": "assets/beast1928-993.webp",
  "994": "assets/beast1928-994.webp",
  "995": "assets/beast1928-995.webp",
  "996": "assets/beast1928-996.webp",
  "997": "assets/beast1928-997.webp",
  "998": "assets/beast1928-998.webp",
  "999": "assets/beast1928-999.webp",
  "1000": "assets/beast1928-1000.webp"
});
Object.assign(hdBAnim, {
  "rat": {
    "idle": [961, 962, 963, 964],
    "walk": [965, 966, 967, 968],
    "attack": [969, 970, 971, 972],
    "hit": [973, 974, 975, 976],
    "death": [977, 978, 979, 980],
    "wait": [961, 962, 963, 964]
  },
  "chimp": {
    "idle": [981, 982, 983, 984],
    "walk": [985, 986, 987, 988],
    "attack": [989, 990, 991, 992],
    "hit": [993, 994, 995, 996],
    "death": [997, 998, 999, 1000],
    "wait": [981, 982, 983, 984]
  }
});
;
Object.assign(hdBExtra, {
  "1001": "assets/beast1929-1001.webp",
  "1002": "assets/beast1929-1002.webp",
  "1003": "assets/beast1929-1003.webp",
  "1004": "assets/beast1929-1004.webp",
  "1005": "assets/beast1929-1005.webp",
  "1006": "assets/beast1929-1006.webp",
  "1007": "assets/beast1929-1007.webp",
  "1008": "assets/beast1929-1008.webp",
  "1009": "assets/beast1929-1009.webp",
  "1010": "assets/beast1929-1010.webp",
  "1011": "assets/beast1929-1011.webp",
  "1012": "assets/beast1929-1012.webp",
  "1013": "assets/beast1929-1013.webp",
  "1014": "assets/beast1929-1014.webp",
  "1015": "assets/beast1929-1015.webp",
  "1016": "assets/beast1929-1016.webp",
  "1017": "assets/beast1929-1017.webp",
  "1018": "assets/beast1929-1018.webp",
  "1019": "assets/beast1929-1019.webp",
  "1020": "assets/beast1929-1020.webp",
  "1021": "assets/beast1929-1021.webp",
  "1022": "assets/beast1929-1022.webp",
  "1023": "assets/beast1929-1023.webp",
  "1024": "assets/beast1929-1024.webp",
  "1025": "assets/beast1929-1025.webp",
  "1026": "assets/beast1929-1026.webp",
  "1027": "assets/beast1929-1027.webp",
  "1028": "assets/beast1929-1028.webp",
  "1029": "assets/beast1929-1029.webp",
  "1030": "assets/beast1929-1030.webp",
  "1031": "assets/beast1929-1031.webp",
  "1032": "assets/beast1929-1032.webp",
  "1033": "assets/beast1929-1033.webp",
  "1034": "assets/beast1929-1034.webp",
  "1035": "assets/beast1929-1035.webp",
  "1036": "assets/beast1929-1036.webp",
  "1037": "assets/beast1929-1037.webp",
  "1038": "assets/beast1929-1038.webp",
  "1039": "assets/beast1929-1039.webp",
  "1040": "assets/beast1929-1040.webp"
});
Object.assign(hdBAnim, {
  "cobra": {
    "idle": [1001, 1002, 1003, 1004],
    "walk": [1005, 1006, 1007, 1008],
    "attack": [1009, 1010, 1011, 1012],
    "hit": [1013, 1014, 1015, 1016],
    "death": [1017, 1018, 1019, 1020],
    "wait": [1001, 1002, 1003, 1004]
  },
  "porcupine": {
    "idle": [1021, 1022, 1023, 1024],
    "walk": [1025, 1026, 1027, 1028],
    "attack": [1029, 1030, 1031, 1032],
    "hit": [1033, 1034, 1035, 1036],
    "death": [1037, 1038, 1039, 1040],
    "wait": [1021, 1022, 1023, 1024]
  }
});
;
Object.assign(hdBExtra, {
  "1041": "assets/beast1930-1041.webp",
  "1042": "assets/beast1930-1042.webp",
  "1043": "assets/beast1930-1043.webp",
  "1044": "assets/beast1930-1044.webp",
  "1045": "assets/beast1930-1045.webp",
  "1046": "assets/beast1930-1046.webp",
  "1047": "assets/beast1930-1047.webp",
  "1048": "assets/beast1930-1048.webp",
  "1049": "assets/beast1930-1049.webp",
  "1050": "assets/beast1930-1050.webp",
  "1051": "assets/beast1930-1051.webp",
  "1052": "assets/beast1930-1052.webp",
  "1053": "assets/beast1930-1053.webp",
  "1054": "assets/beast1930-1054.webp",
  "1055": "assets/beast1930-1055.webp",
  "1056": "assets/beast1930-1056.webp",
  "1057": "assets/beast1930-1057.webp",
  "1058": "assets/beast1930-1058.webp",
  "1059": "assets/beast1930-1059.webp",
  "1060": "assets/beast1930-1060.webp",
  "1061": "assets/beast1930-1061.webp",
  "1062": "assets/beast1930-1062.webp",
  "1063": "assets/beast1930-1063.webp",
  "1064": "assets/beast1930-1064.webp",
  "1065": "assets/beast1930-1065.webp",
  "1066": "assets/beast1930-1066.webp",
  "1067": "assets/beast1930-1067.webp",
  "1068": "assets/beast1930-1068.webp",
  "1069": "assets/beast1930-1069.webp",
  "1070": "assets/beast1930-1070.webp",
  "1071": "assets/beast1930-1071.webp",
  "1072": "assets/beast1930-1072.webp",
  "1073": "assets/beast1930-1073.webp",
  "1074": "assets/beast1930-1074.webp",
  "1075": "assets/beast1930-1075.webp",
  "1076": "assets/beast1930-1076.webp",
  "1077": "assets/beast1930-1077.webp",
  "1078": "assets/beast1930-1078.webp",
  "1079": "assets/beast1930-1079.webp",
  "1080": "assets/beast1930-1080.webp"
});
Object.assign(hdBAnim, {
  "tiger": {
    "idle": [1041, 1042, 1043, 1044],
    "walk": [1045, 1046, 1047, 1048],
    "attack": [1049, 1050, 1051, 1052],
    "hit": [1053, 1054, 1055, 1056],
    "death": [1057, 1058, 1059, 1060],
    "wait": [1041, 1042, 1043, 1044]
  },
  "gorilla": {
    "idle": [1061, 1062, 1063, 1064],
    "walk": [1065, 1066, 1067, 1068],
    "attack": [1069, 1070, 1071, 1072],
    "hit": [1073, 1074, 1075, 1076],
    "death": [1077, 1078, 1079, 1080],
    "wait": [1061, 1062, 1063, 1064]
  }
});
;
Object.assign(hdBExtra, {
  "1081": "assets/beast1931-1081.webp",
  "1082": "assets/beast1931-1082.webp",
  "1083": "assets/beast1931-1083.webp",
  "1084": "assets/beast1931-1084.webp",
  "1085": "assets/beast1931-1085.webp",
  "1086": "assets/beast1931-1086.webp",
  "1087": "assets/beast1931-1087.webp",
  "1088": "assets/beast1931-1088.webp",
  "1089": "assets/beast1931-1089.webp",
  "1090": "assets/beast1931-1090.webp",
  "1091": "assets/beast1931-1091.webp",
  "1092": "assets/beast1931-1092.webp",
  "1093": "assets/beast1931-1093.webp",
  "1094": "assets/beast1931-1094.webp",
  "1095": "assets/beast1931-1095.webp",
  "1096": "assets/beast1931-1096.webp",
  "1097": "assets/beast1931-1097.webp",
  "1098": "assets/beast1931-1098.webp",
  "1099": "assets/beast1931-1099.webp",
  "1100": "assets/beast1931-1100.webp",
  "1101": "assets/beast1931-1101.webp",
  "1102": "assets/beast1931-1102.webp",
  "1103": "assets/beast1931-1103.webp",
  "1104": "assets/beast1931-1104.webp",
  "1105": "assets/beast1931-1105.webp",
  "1106": "assets/beast1931-1106.webp",
  "1107": "assets/beast1931-1107.webp",
  "1108": "assets/beast1931-1108.webp",
  "1109": "assets/beast1931-1109.webp",
  "1110": "assets/beast1931-1110.webp",
  "1111": "assets/beast1931-1111.webp",
  "1112": "assets/beast1931-1112.webp",
  "1113": "assets/beast1931-1113.webp",
  "1114": "assets/beast1931-1114.webp",
  "1115": "assets/beast1931-1115.webp",
  "1116": "assets/beast1931-1116.webp",
  "1117": "assets/beast1931-1117.webp",
  "1118": "assets/beast1931-1118.webp",
  "1119": "assets/beast1931-1119.webp",
  "1120": "assets/beast1931-1120.webp"
});
Object.assign(hdBAnim, {
  "elephant": {
    "idle": [1081, 1082, 1083, 1084],
    "walk": [1085, 1086, 1087, 1088],
    "attack": [1089, 1090, 1091, 1092],
    "hit": [1093, 1094, 1095, 1096],
    "death": [1097, 1098, 1099, 1100],
    "wait": [1081, 1082, 1083, 1084]
  },
  "lion": {
    "idle": [1101, 1102, 1103, 1104],
    "walk": [1105, 1106, 1107, 1108],
    "attack": [1109, 1110, 1111, 1112],
    "hit": [1113, 1114, 1115, 1116],
    "death": [1117, 1118, 1119, 1120],
    "wait": [1101, 1102, 1103, 1104]
  }
});
;
window.modules230.add("animations-extra");
