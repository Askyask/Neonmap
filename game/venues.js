(() => {
  const images = {
    casino: 'assets/83550aaec110d403e6b97aae.webp',
    taxi: 'assets/2c70a804c9f8893096794b74.webp',
    hospital: 'assets/a7540480472aad9aa5d080dc.webp',
    shop: 'assets/86cfb0f14fcce9d1571a4a49.webp',
    blackmarket: 'assets/3fc950f7cc4618380c32f0eb.webp',
    bar_wrench: 'assets/7d8db3af4ffbe89b5df54e55.webp',
    bar_palace: 'assets/20b8a4e301510b699fa4614b.webp',
    bar_pit: 'assets/cced78c37ef43629338f699c.webp',
    bar_lounge: 'assets/fdd0345e3387e3c50c5f5382.webp'
  };
  const art = Object.create(null);
  function loadArt(k) {
    if (!art[k] && images[k]) {
      const im = new Image();
      im.decoding = 'async';
      im.src = images[k];
      art[k] = im;
      im.onload = () => {
        if (activeKey === k) draw();
      };
    }
    return art[k];
  }
  const modal = document.getElementById('modal'),
    canvas = document.getElementById('map');
  let activeKey = null,
    raf = 0,
    lastFrame = 0;
  const fx = {
    casino: {
      xy: [.5, .35],
      color: [255, 191, 65]
    },
    taxi: {
      xy: [.48, .25],
      color: [255, 188, 48]
    },
    hospital: {
      xy: [.48, .42],
      color: [255, 63, 194]
    },
    shop: {
      xy: [.5, .12],
      color: [255, 81, 211]
    },
    blackmarket: {
      xy: [.52, .13],
      color: [255, 55, 105]
    },
    bar_wrench: {
      xy: [.47, .18],
      color: [255, 84, 185]
    },
    bar_palace: {
      xy: [.54, .25],
      color: [255, 83, 193]
    },
    bar_pit: {
      xy: [.46, .3],
      color: [190, 255, 87]
    },
    bar_lounge: {
      xy: [.49, .2],
      color: [68, 224, 255]
    }
  };
  function barKey() {
    try {
      const p = g && g[g.turn],
        list = Object.entries(places || {}).filter(([, v]) => v === 'bar').map(([k]) => k).sort();
      if (!p || !list.length) return 'bar_wrench';
      let best = 0,
        dist = 1e9;
      list.forEach((k, i) => {
        let [x, y] = k.split(/[,_]/).map(Number),
          d = Math.abs(x - p.x) + Math.abs(y - p.y);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      return ['bar_wrench', 'bar_palace', 'bar_pit', 'bar_lounge'][best % 4];
    } catch (e) {
      return 'bar_wrench';
    }
  }
  function keyFor(title) {
    let t = String(title || '').toLowerCase();
    if (t.includes('казино')) return 'casino';
    if (t.includes('taxi')) return 'taxi';
    if (t.includes('госпиталь') || t.includes('больниц')) return 'hospital';
    if (t.includes('чёрный рынок') || t.includes('черный рынок')) return 'blackmarket';
    if (t.startsWith('магазин')) return 'shop';
    if (typeof panel !== 'undefined' && panel === 'bar' || t.startsWith('найм ·')) return barKey();
    return null;
  }
  function setScene(key) {
    if (!key || !images[key]) {
      activeKey = null;
      document.body.classList.remove('venue-tv-open');
      modal?.classList.remove('venue-tv-dialog');
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (canvas && canvas.clientWidth) draw();
      return;
    }
    activeKey = key;
    loadArt(key);
    document.body.classList.add('venue-tv-open');
    modal?.classList.add('venue-tv-dialog');
    if (!raf) raf = requestAnimationFrame(loop);
    if (canvas && canvas.clientWidth) draw();
  }
  function paint(now) {
    if (!activeKey || !canvas || !canvas.clientWidth || !canvas.clientHeight) return;
    let w = canvas.width,
      h = canvas.height;
    const img = loadArt(activeKey),
      p = fx[activeKey] || fx.casino;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.filter = 'none';
    c.fillStyle = '#080816';
    c.fillRect(0, 0, w, h);
    if (img && img.complete && img.naturalWidth) {
      let ratio = img.naturalWidth / img.naturalHeight,
        dw = Math.min(w * .96, h * ratio),
        dh = dw / ratio,
        x = 0,
        y = (h - dh) / 2;
      c.imageSmoothingEnabled = true;
      c.drawImage(img, x, y, dw, dh);
      let shade = c.createLinearGradient(dw * .54, 0, w, 0);
      shade.addColorStop(0, 'rgba(6,5,17,0)');
      shade.addColorStop(.26, 'rgba(6,5,17,.43)');
      shade.addColorStop(.58, 'rgba(6,5,17,.94)');
      shade.addColorStop(1, 'rgba(6,5,17,.98)');
      c.fillStyle = shade;
      c.fillRect(dw * .42, 0, w - dw * .42, h);
      let pulse = .52 + .48 * Math.sin(now / 960);
      let ax = dw * p.xy[0],
        ay = h * p.xy[1],
        r = Math.min(w, h) * .24;
      const [r0, g0, b0] = p.color;
      let glow = c.createRadialGradient(ax, ay, 2, ax, ay, r);
      glow.addColorStop(0, `rgba(${r0},${g0},${b0},${.11 + .04 * pulse})`);
      glow.addColorStop(.35, `rgba(${r0},${g0},${b0},${.045 + .025 * pulse})`);
      glow.addColorStop(1, `rgba(${r0},${g0},${b0},0)`);
      c.globalCompositeOperation = 'screen';
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
      // a slow, low-contrast reflected neon sweep keeps the scene alive without distracting from the menu
      let sx = dw * (now % 8200 / 8200);
      let beam = c.createLinearGradient(sx - 16, 0, sx + 16, 0);
      beam.addColorStop(0, 'rgba(255,255,255,0)');
      beam.addColorStop(.5, 'rgba(255,210,245,.08)');
      beam.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = beam;
      c.fillRect(Math.max(0, sx - 16), 0, 32, h);
    }
    c.globalCompositeOperation = 'source-over';
    c.filter = 'none';
    c.restore();
  }
  function loop(now) {
    if (!activeKey || !modal?.open || g?.battle) {
      raf = 0;
      setScene(null);
      return;
    }
    if (now - lastFrame > 66) {
      lastFrame = now;
      const old = baseDraw;
      old();
      paint(now);
    }
    raf = requestAnimationFrame(loop);
  }
  const baseDraw = draw;
  draw = function () {
    baseDraw();
    if (activeKey && modal?.open && !g?.battle) paint(performance.now());
  };
  const originalOpenPanel = openPanel;
  openPanel = function (title) {
    const root = originalOpenPanel(title);
    setScene(keyFor(title));
    return root;
  };
  modal?.addEventListener('close', () => setScene(null));
})();
;
window.modules230.add("venues");
