window.modules230 = new Set();
window.__elizMap226 = 'city266/classic.webp';
const images265 = new Map(),
  pending265 = new Map();
function source265(m, url) {
  if (!url.startsWith('@265:')) {
    m.src = url;
    return;
  }
  const k = url.slice(5);
  if (images265.has(k)) {
    m.src = images265.get(k);
    return;
  }
  if (!pending265.has(k)) pending265.set(k, new Set());
  pending265.get(k).add(m);
}
function supply265(k, url) {
  images265.set(k, url);
  for (const m of pending265.get(k) || []) m.src = url;
  pending265.delete(k);
}
function whenCity265(f) {
  if (window.cityReady265) f();else window.addEventListener('city-ready-265', f, {
    once: true
  });
}
function stage265(label) {
  let box = document.getElementById('stage265');
  if (!box) {
    box = document.createElement('div');
    box.id = 'stage265';
    box.setAttribute('role', 'status');
    box.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483647;border:1px solid #41edf6;background:#0a081efc;color:#bffaff;padding:18px 26px;font:bold 16px system-ui;text-align:center;border-radius:10px;box-shadow:0 0 0 150vmax #060314ae';
    document.body.appendChild(box);
  }
  box.textContent = label;
  box.hidden = !label;
}
function timed265(p, label, ms = 16000) {
  let t;
  return Promise.race([p, new Promise((_, reject) => {
    t = setTimeout(() => reject(Error(label + ' — нет ответа. Проверьте соединение и повторите.')), ms);
  })]).finally(() => clearTimeout(t));
}
const sharedImageData = ['assets/245d1925cee046ca5658435e.webp', 'assets/2e81b96f0842751aa0863e81.webp', 'assets/824e80c28ff13dd9e4804452.webp', 'assets/95d81543cb23ac9ef565b711.webp', 'assets/4b95f0f4b67e135d3fa75b4e.png', 'assets/6c681001f6d476aff6508bfc.png', 'assets/779974f8cc79254902161137.png', 'assets/3c93a567edf2622665512dda.png', 'assets/acf235f675fdc9b916d5612b.png', 'assets/111cf3fedb1add35bcc03eca.png', 'assets/f56236289c9f95d0b8fb0e30.png', 'assets/fd8a5dd34891dae483a4d431.png', 'assets/a26a590cc8097b0898d6039e.png', 'assets/3d5779bbc43e858d60749bb9.png', 'assets/fea83d78acbbde66dfb90bf8.png', 'assets/a2926a2fe599aa25bdeceb98.png', 'assets/33e2e89f997aeed5f2ccf196.png', 'assets/45ab2d5eb3d1365197350503.png', 'assets/777063aea45db9846eca30b4.png', 'assets/ef95c12d00bfc3be7f778d01.png', 'assets/8678f50c19f8523036f3a0e8.webp'];
const $ = id => document.getElementById(id);
function insideVirtualJoystick(event) {
  return event.target instanceof Element && event.target.closest('#pad .joy');
}
for (const type of ['selectstart', 'contextmenu', 'dblclick', 'gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(type, event => {
  if (insideVirtualJoystick(event)) event.preventDefault();
}, {
  passive: false
});
if (!Element.prototype.replaceChildren) Object.defineProperty(Element.prototype, 'replaceChildren', {
  configurable: true,
  writable: true,
  value: function (...nodes) {
    this.textContent = '';
    this.append(...nodes);
  }
});
const VERSION = '2.3.30';
document.title = 'ELIZARIS ' + VERSION;
$('eliz-version').textContent = VERSION;
;
window.modules230.add("core");
