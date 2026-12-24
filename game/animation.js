const hdBFrames = {},
  hdBAnim = {
    bandit: {
      walk: [1, 2, 3, 4],
      idle: [13, 14, 15, 16],
      attack: [21, 22, 23, 24],
      hit: [29, 30, 31, 32],
      death: [33, 34, 35]
    },
    sniper: {
      walk: [9, 10, 11, 12],
      idle: [17, 18, 19, 20],
      attack: [25, 26, 27, 28],
      hit: [36, 37],
      death: [38, 39, 40]
    }
  };
Object.assign(hdBAnim, {
  "tank": {
    "idle": [101, 102, 103, 104, 105, 106, 107, 108],
    "walk": [109, 111, 114, 116],
    "attack": [117, 119, 122, 124],
    "hit": [125, 129, 132],
    "death": [133, 135, 138, 140]
  },
  "boss": {
    "idle": [141, 142, 143, 144, 145],
    "walk": [146, 148, 151, 153],
    "attack": [154, 156, 158, 160],
    "hit": [161, 163, 166],
    "death": [167, 169, 172, 174]
  }
});
Object.assign(hdBAnim, {
  clown: {
    idle: [201, 202, 203, 204],
    walk: [205, 206, 207, 208],
    attack: [209, 210, 211, 212],
    hit: [213, 214, 215, 216],
    death: [217, 218, 219, 220]
  },
  scientist: {
    idle: [221, 222, 223, 224],
    walk: [225, 226, 227, 228],
    attack: [229, 230, 231, 232],
    hit: [233, 234, 235, 236],
    death: [237, 238, 239, 240]
  },
  brute: {
    idle: [241, 242, 243, 244],
    walk: [245, 246, 247, 248],
    attack: [249, 250, 251, 252],
    hit: [253, 254, 255, 256],
    death: [257, 258, 259, 260]
  },
  avenger: {
    idle: [261, 262, 263, 264],
    walk: [265, 266, 267, 268],
    attack: [269, 270, 271, 272],
    hit: [273, 274, 275, 276],
    death: [277, 278, 279, 280]
  },
  helper: {
    idle: [281, 282, 283, 284],
    walk: [285, 286, 287, 288],
    attack: [289, 290, 291, 292],
    hit: [293, 294, 295, 296],
    death: [297, 298, 299, 300]
  },
  mutant: {
    idle: [301, 302, 303, 304],
    walk: [305, 306, 307, 308],
    attack: [309, 310, 311, 312],
    hit: [313, 314, 315, 316],
    death: [317, 318, 319, 320]
  },
  glutton: {
    idle: [321, 322, 323, 324],
    walk: [325, 326, 327, 328],
    attack: [329, 330, 331, 332],
    hit: [333, 334, 335, 336],
    death: [337, 338, 339, 340]
  },
  mother: {
    idle: [341, 342, 343, 344],
    walk: [345, 346, 347, 348],
    attack: [349, 350, 351, 352],
    hit: [353, 354, 355, 356],
    death: [357, 358, 359, 360]
  }
});
const hdBExtra = {
  "101": "assets/f56651db4a30c4bdea0c84ff.png",
  "102": "assets/659d0215f6892c689bcfab9b.png",
  "103": "assets/e7fe0f0b244e8da8ea38a7f3.png",
  "104": "assets/6b3142d0fa0e08ff55d461fa.png",
  "105": "assets/f31c22ce9886211265c0f921.png",
  "106": "assets/7f77438e58e4bc3867f7c861.png",
  "107": "assets/73630c5fef73912bc1f8b1eb.png",
  "108": "assets/04da76b093a761cfe0edfa57.png",
  "109": "assets/0b4df843621bccbff4ca88eb.png",
  "111": "assets/f6c8950ba5076fb0247e6b49.png",
  "114": "assets/3bb952c09dd398ae9150be5d.png",
  "116": "assets/ffafc33bc9929f9f9d13befb.png",
  "117": "assets/8d6e41587b9815a95f514cd3.png",
  "119": "assets/7e41fa40de5ca0bde56a6120.png",
  "122": "assets/7a396e67fefbe6c63b5edf1c.png",
  "124": "assets/1363d9cc58b7418607c415ad.png",
  "125": "assets/72fb726f4b80533123cb0bc1.png",
  "129": "assets/32ead94090fb24393c1a03e8.png",
  "132": "assets/e7a1815f9793c71c4a57f1da.png",
  "133": "assets/8f5f2dab17736099a189e174.png",
  "135": "assets/d55b60f2bc921495e9ada2e2.png",
  "138": "assets/8213b6e82deb7bf765672c6a.png",
  "140": "assets/962557b6cd7829dd0744efde.png",
  "141": "assets/d881b220961be40155061df0.png",
  "142": "assets/bcae1389a221609522487d67.png",
  "143": "assets/6256564821d1bb864b97b23d.png",
  "144": "assets/34c7e7bbbb78a8fcb0332507.png",
  "145": "assets/dff5c350c5fdd62953fc9848.png",
  "146": "assets/2599b17ea0caf3304ff033ac.png",
  "148": "assets/383370d6b59c2aa7af43d7ee.png",
  "151": "assets/1b07609e5454568d04ac0d09.png",
  "153": "assets/618880701c94f1d4af3eb9b1.png",
  "154": "assets/440b8708c0c42c8a848f11a0.png",
  "156": "assets/2a1541dd58e0916ede1198a4.png",
  "158": "assets/7a36af9cf70e2e70d164081a.png",
  "160": "assets/d15a2fc66fc147281df64b7c.png",
  "161": "assets/1dca7e4dcf474cf1bbecf7de.png",
  "163": "assets/be88022d399d7966ec411871.png",
  "166": "assets/e0750e10a76bd6c7a57fefc1.png",
  "167": "assets/36c35a1b9cb2eeaaadf49f91.png",
  "169": "assets/e60f29c1da7edd97793b828d.png",
  "172": "assets/67cb80918cfeb88466177caa.png",
  "174": "assets/b30edbb32e89c6fce35b7e51.png",
  "201": "assets/337f8efbf9b1b12ec1bbaed1.webp",
  "202": "assets/a2a945ab8940fdd6cbf42c6f.webp",
  "203": "assets/30972159ba0ffa8b1c3e4bba.webp",
  "204": "assets/eb5c8ba51ad0211fc17dd8d4.webp",
  "205": "assets/2e01bcd9904090a867c061ef.webp",
  "206": "assets/cdb766bb5b9a0763f3502898.webp",
  "207": "assets/aa46d4b4359412257d93cfa3.webp",
  "208": "assets/8a7e13d2031855a5f2a8de43.webp",
  "209": "assets/a3c360c3046727fa0d0d723f.webp",
  "210": "assets/62bb1f9f5d1e06a195ee8bcf.webp",
  "211": "assets/d04f10cfb32ee253b6921b67.webp",
  "212": "assets/56d8aef4e94a1fc73f5e16e5.webp",
  "213": "assets/30ef77d3fd9ee7e79edf974f.webp",
  "214": "assets/a035f079afb1856d149c31ce.webp",
  "215": "assets/110a3eef35aef127eb490396.webp",
  "216": "assets/d3cb77b54ff2eb5dd34a8efb.webp",
  "217": "assets/c36fa5df4cbbdea58a2f70ff.webp",
  "218": "assets/44c6ed9968fae0a4e2d7935e.webp",
  "219": "assets/826d28e4df1512c45048517a.webp",
  "220": "assets/837aed3c994e3956f02dcc9d.webp",
  "221": "assets/663646fe795193a49a6065a5.webp",
  "222": "assets/58050a4e3d1c80f2d35e8d22.webp",
  "223": "assets/9c17a80a36c7b5eaa2b873cf.webp",
  "224": "assets/2c0528d5fd4839f1c90e4df0.webp",
  "225": "assets/924011462e33acb71aeb392d.webp",
  "226": "assets/0519c4a1bfc497576dd2f0aa.webp",
  "227": "assets/fb134276161bdbb728efc42d.webp",
  "228": "assets/02c16c777ae8fb676b4b77ba.webp",
  "229": "assets/73af53192b1ca8f505253fa1.webp",
  "230": "assets/68ec6d17ea97b3a56c6eec42.webp",
  "231": "assets/c2b32b9ac25890e763991587.webp",
  "232": "assets/d3df7be642da19f39f4c2e7d.webp",
  "233": "assets/e759cb9c5a704b4f59ca77a7.webp",
  "234": "assets/a3aabc2af1d4b12af6f4f8b1.webp",
  "235": "assets/f2a2e90ed55783e8da3781aa.webp",
  "236": "assets/71c399a002e0660a2454233c.webp",
  "237": "assets/67b0c9dcee055f5b13603b5e.webp",
  "238": "assets/5ad1661a523bf08be43e1fd0.webp",
  "239": "assets/c29921b11f13993b6d21114b.webp",
  "240": "assets/36271972107e94f0fb39d801.webp",
  "241": "assets/d45071b3b5f0db0857e2620a.webp",
  "242": "assets/7ce120e0bc5b3df452cd0d86.webp",
  "243": "assets/71c586809303c7fdf001b68f.webp",
  "244": "assets/f00fe0750d5ebf9afbfd2f87.webp",
  "245": "assets/13f9353be8881ae9207bedf3.webp",
  "246": "assets/e4619a85feaa8e76a35a96a7.webp",
  "247": "assets/e74dea9dd4aa60839349d3a5.webp",
  "248": "assets/2f3294ee7e6162b5eaa68c41.webp",
  "249": "assets/9bf90294232f66c7a5358c72.webp",
  "250": "assets/8388d2f6a364d18394ea0acd.webp",
  "251": "assets/fc92c5e4b1cb37c7c298778a.webp",
  "252": "assets/97fc93454e5b7c676f38ae27.webp",
  "253": "assets/ae56a8ca969e6af2e01ecbcd.webp",
  "254": "assets/7b140f1b64b9f7a4414e0c3a.webp",
  "255": "assets/75b714d057a574418c4f68b5.webp",
  "256": "assets/dd3338f96b49439683c080f1.webp",
  "257": "assets/540d8074861b642fe2d1f2b8.webp",
  "258": "assets/c7152dfa6ee5dccfbe704c67.webp",
  "259": "assets/215a57c00a16a651b89a2076.webp",
  "260": "assets/7308f6e6ac8feba8066e42e5.webp",
  "261": "assets/de6d53ff19e25862095daea2.webp",
  "262": "assets/6ea22169fd30798205440583.webp",
  "263": "assets/38d300f5c1bd3f10c718c098.webp",
  "264": "assets/69ec7cec1a4199931edc15c5.webp",
  "265": "assets/fdbd01004c29906b06c3f4a8.webp",
  "266": "assets/f2b2f224848f00338a0b8d62.webp",
  "267": "assets/fb9ac0602bee5487d83a5ca8.webp",
  "268": "assets/a6a165f90bd948a0b55ebf66.webp",
  "269": "assets/67861455b20090aa6702ae9a.webp",
  "270": "assets/9d8df5ed2b8b8b8838314fdc.webp",
  "271": "assets/5308878b587bc4d7e5649403.webp",
  "272": "assets/a199712ee7061a53da8fc3cf.webp",
  "273": "assets/b2436cbb733a2d0b8d60f80d.webp",
  "274": "assets/a8639b9da9dc4647b6d208f7.webp",
  "275": "assets/9d311fb179668d54c85af4e2.webp",
  "276": "assets/07f70c0054cac8f0af189781.webp",
  "277": "assets/be6d2a9240cea741f11dea44.webp",
  "278": "assets/f86f3e2f5e5de30deddd1eb4.webp",
  "279": "assets/76f45823379db898154ac5b0.webp",
  "280": "assets/1d65d40499e0de31fb1449dd.webp",
  "281": "assets/e1651ba4635de685605704d7.webp",
  "282": "assets/d6bde3ffdb27e83cfb2ee576.webp",
  "283": "assets/cfe2c68534ffcf2b46b8e891.webp",
  "284": "assets/255fde885e079150708de794.webp",
  "285": "assets/7b0a213aa68ba27c44e774c9.webp",
  "286": "assets/cf90ebe6816f712222ea9891.webp",
  "287": "assets/a41f68c0064c3007ca3d5c9d.webp",
  "288": "assets/d14f9f8f547d2406ee8fa082.webp",
  "289": "assets/a4e29dd0980e711465e0050b.webp",
  "290": "assets/533700d15f24b0a30d765b2c.webp",
  "291": "assets/ca1cf328b29d5b147dcb1c4c.webp",
  "292": "assets/940f30ba0a644ddb99c1b2c6.webp",
  "293": "assets/170e3c570ab557d18e4dba6a.webp",
  "294": "assets/7f6069d36d75286c1f4851f5.webp",
  "295": "assets/54f5aa104db8fd7a5714d819.webp",
  "296": "assets/f78b8f0e29eb654e7c646c86.webp",
  "297": "assets/7c88eb2fc0b1b10b061b6d00.webp",
  "298": "assets/0ef2eaec8dd9d5e49381e6fd.webp",
  "299": "assets/f655892330df8901d6e14059.webp",
  "300": "assets/51b20949f5e4099be9abe7e5.webp"
};
let hdBKey = null,
  hdBSeq = null,
  hdBCue = null,
  hdBDead = {},
  hdBDir = {},
  hdBHit = {};
function hdBObserve(b, now) {
  let key = battleKeyC;
  if (key !== hdBKey) {
    hdBKey = key;
    hdBSeq = null;
    hdBCue = null;
    hdBDead = {};
    hdBDir = {};
    hdBHit = {};
  }
  let f = b.fx96;
  if (f && f.seq !== hdBSeq) {
    hdBSeq = f.seq;
    hdBCue = {
      f,
      start: now
    };
    if (f.from.x !== f.to.x) hdBDir[f.from.id] = f.to.x > f.from.x ? 1 : -1;
  }
  for (let e of fxC) {
    if (e.kind === 'death') hdBDead[e.u.id] = e.start;
    if (e.kind === 'hit') hdBHit[e.u.id] = e.start;
    if (e.kind === 'move' && e.u.x !== e.old.x) hdBDir[e.u.id] = e.u.x > e.old.x ? 1 : -1;
  }
}
function hdBFrame(u, now, move) {
  let a = hdBAnim[u.k];
  if (!a) return null;
  let kind = 'idle',
    i = Math.floor(now / 420);
  if (hdBCue && hdBCue.f.from.id === u.id && now - hdBCue.start < 850) {
    kind = 'attack';
    i = Math.min(a.attack.length - 1, Math.floor((now - hdBCue.start) / 210));
  } else if (u.hp <= 0) {
    kind = 'death';
    i = Math.min(a.death.length - 1, Math.floor((now - (hdBDead[u.id] || now)) / 180));
  } else if (now - (hdBHit[u.id] || -10000) < 550) {
    kind = 'hit';
    i = Math.min(a.hit.length - 1, Math.floor((now - hdBHit[u.id]) / 150));
  } else if (move && now - move.start < 400) {
    kind = 'walk';
    i = Math.floor((now - move.start) / 100);
  }
  let n = a[kind][Math.max(0, i) % a[kind].length];
  if (g?.cityMap257 && kind !== 'idle') for (const next of a[kind]) if (!hdBFrames[next]) {
    const im = hdBFrames[next] = new Image();
    im.src = hdBExtra[next] || 'assets/hd97-frame-' + next + '.png';
  }
  if (!hdBFrames[n]) {
    let im = new Image();
    hdBFrames[n] = im;
    im.src = hdBExtra[n] || 'assets/hd97-frame-' + n + '.png';
  }
  let im = hdBFrames[n];
  return im.complete && im.naturalWidth ? im : null;
}

// B1: retain ordered attack events across Firebase snapshots, independent of render speed.
let hdBQueue = [],
  hdBSeen = 0,
  hdBCapture = null;
const hdBHitBase = hit,
  hdBDamageBase = damage;
function hdBRecord(b, u, t, n) {
  let seq = (b.hdBSerial || 0) + 1;
  b.hdBSerial = seq;
  let e = {
    seq,
    from: {
      id: u.id,
      k: u.k,
      x: u.x,
      y: u.y
    },
    to: {
      id: t.id,
      k: t.k,
      x: t.x,
      y: t.y
    },
    range: dist(u, t),
    n: n || 0
  };
  b.hdBEvents = (Array.isArray(b.hdBEvents) ? b.hdBEvents : []).concat(e).slice(-24);
}
hit = function (b, u, t) {
  let prev = hdBCapture;
  hdBCapture = {
    b,
    u,
    t,
    main: false
  };
  try {
    hdBRecord(b, u, t, 0);
    return hdBHitBase(b, u, t);
  } finally {
    hdBCapture = prev;
  }
};
damage = function (b, t, n, u) {
  let cap = hdBCapture,
    hp = t.hp;
  if (cap && cap.b === b && u && hp > 0 && n > 0) {
    if (u.id === cap.u.id && t.id === cap.t.id && !cap.main) {
      cap.main = true;
      let e = b.hdBEvents[b.hdBEvents.length - 1];
      e.n = Math.min(hp, n);
    } else if (u.id === cap.t.id && t.id === cap.u.id) {
      hdBRecord(b, u, t, Math.min(hp, n));
    }
  }
  return hdBDamageBase(b, t, n, u);
};
function hdBPreload() {
  Object.values(hdBAnim).forEach(a => Object.values(a).forEach(ns => ns.forEach(n => {
    if (!hdBFrames[n]) {
      let im = new Image();
      hdBFrames[n] = im;
      im.src = hdBExtra[n] || 'assets/hd97-frame-' + n + '.png';
    }
  })));
}
hdBObserve = function (b, now) {
  let key = battleKeyC;
  const latest = Math.max(0,...(Array.isArray(b.hdBEvents)?b.hdBEvents.map(e=>Number(e.seq)||0):[]));
  if (key !== hdBKey || latest < hdBSeen) {
    hdBKey = key;
    hdBQueue = [];
    // A first snapshot may be a reconnect; do not replay the old attack history.
    hdBSeen = latest;
    hdBCue = null;
    hdBDead = {};
    hdBDir = {};
    hdBHit = {};
  }
  let es = Array.isArray(b.hdBEvents) ? b.hdBEvents : [];
  es.forEach(e => {
    if (e.seq > hdBSeen) {
      hdBQueue.push(e);
      hdBSeen = e.seq;
    }
  });
  if (hdBQueue.length > 8) hdBQueue.splice(0,hdBQueue.length-8);
  if (hdBCue && now - hdBCue.start >= 850) hdBCue = null;
  if (!hdBCue && hdBQueue.length) {
    let f = hdBQueue.shift();
    hdBCue = {
      f,
      start: now
    };
    if (f.from.x !== f.to.x) hdBDir[f.from.id] = f.to.x > f.from.x ? 1 : -1;
  }
  for (let e of fxC) {
    if (e.kind === 'death' && hdBAnim[e.u.k]) hdBDead[e.u.id] = e.start;
    if (e.kind === 'hit' && !hdBQueuedTarget(e.u.id)) hdBHit[e.u.id] = e.start;
    if (e.kind === 'move' && e.u.x !== e.old.x) hdBDir[e.u.id] = e.u.x > e.old.x ? 1 : -1;
  }
  if (hdBCue && now - hdBCue.start >= 420 && !hdBCue.impact) {
    hdBCue.impact = true;
    hdBHit[hdBCue.f.to.id] = now;
  }
};
function hdBQueuedTarget(id) {
  return !!(hdBCue && hdBCue.f.to.id === id) || hdBQueue.some(e => e.to.id === id);
}
function hdBEffects(now) {
  if (!hdBCue) return;
  let f = hdBCue.f,
    t = (now - hdBCue.start) / 850;
  if (t < 0 || t >= 1) return;
  let a = centerC(f.from),
    z = centerC(f.to),
    kind = kind96(f.from.k, f.range),
    col = kind === 'acid' ? '#83ff42' : kind === 'laser' ? '#ff438d' : '#ffe4a0';
  a[1] -= 14;
  z[1] -= 12;
  c.save();
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineWidth = 2;
  if (kind === 'melee' && t >= .2 && t < .58) {
    let p = (t - .2) / .38,
      dx = z[0] - a[0],
      dy = z[1] - a[1],
      ang = Math.atan2(dy, dx),
      r = 9 + p * 5;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = .95 * (1 - p * .35);
    c.strokeStyle = '#fff0a6';
    c.shadowColor = '#ffdb69';
    c.shadowBlur = 12;
    c.lineWidth = 3.2 - p * 1.4;
    c.beginPath();
    c.arc(z[0], z[1], r, ang - 1.25 + p * .25, ang + .65 + p * .35);
    c.stroke();
    c.globalAlpha = .72;
    c.beginPath();
    c.moveTo(z[0] - Math.cos(ang) * 7, z[1] - Math.sin(ang) * 7);
    c.lineTo(z[0] + Math.cos(ang) * 13, z[1] + Math.sin(ang) * 13);
    c.stroke();
  }
  if (kind !== 'melee' && t >= .22 && t < .5) {
    let p = (t - .22) / .28,
      x = a[0] + (z[0] - a[0]) * p,
      y = a[1] + (z[1] - a[1]) * p;
    c.beginPath();
    c.moveTo(x - (z[0] - a[0]) * .12, y - (z[1] - a[1]) * .12);
    c.lineTo(x, y);
    c.stroke();
    c.beginPath();
    c.arc(x, y, 2, 0, 7);
    c.fill();
    if (t < .34) {
      c.beginPath();
      c.arc(a[0], a[1], 5, 0, 7);
      c.fill();
    }
  }
  if (t >= .49) {
    let p = (t - .49) / .51;
    c.globalAlpha = 1 - p;
    for (let i = 0; i < 8; i++) {
      let ang = i * Math.PI / 4,
        r = 3 + p * 15;
      c.beginPath();
      c.moveTo(z[0] + Math.cos(ang) * r, z[1] + Math.sin(ang) * r);
      c.lineTo(z[0] + Math.cos(ang) * (r + 5), z[1] + Math.sin(ang) * (r + 5));
      c.stroke();
    }
    if (f.n) {
      c.fillStyle = '#ff668c';
      c.font = 'bold 13px monospace';
      c.textAlign = 'center';
      c.fillText('−' + f.n, z[0], z[1] - 18 - p * 15);
    }
  }
  c.restore();
}
// B2: local visual sandbox, same canvas and renderer; never writes to Firebase.

;
window.modules230.add("animation");
