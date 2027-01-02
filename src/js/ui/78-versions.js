// ---------- older versions of the game: packed in the page itself, so they work without internet ----------
// An old version runs in a frame over the whole window with its own settings. This version waits underneath, asleep
const VER = '3.4',
  VERN = ['The giants', 'Airbus A380 and Boeing 747, softer landings'], // what this version brought: moves to list.json with the next one
  VERS = window.VERSIONS || [];
let oldV = null, // { id, el } while an old version is on screen
  verZ = null; // the unpacked archive
const verKey = s => s.length + s.slice(0, 24) + s.slice(-24);
async function verHtml(i) {
  if (!verZ) {
    const b = Uint8Array.from(atob($('verZ').textContent.trim()), c => c.charCodeAt(0));
    verZ = JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    verZ.pool = verZ.pool.split('\n');
    // photos and voices that did not change are read from this page
    verZ.here = {};
    for (const s of document.documentElement.outerHTML.match(/[A-Za-z0-9+/=]{1500,}/g) || []) verZ.here[verKey(s)] = s;
  }
  const r = verZ.v[i],
    L = [];
  for (let k = 0; k < r.length; k += 2) for (let j = 0; j < r[k + 1]; j++) L.push(verZ.pool[r[k] + j]);
  return L.join('\n').replace(/\u0001([^\u0002]*)\u0002/g, (_, k) => {
    const s = k == 'T' ? $('three').textContent : k[0] == '#' ? verZ.own[+k.slice(1)] : verZ.here[k];
    if (!s) throw new Error('a part of this version is missing');
    return s;
  });
}
// added to an old version: settings of its own, and a button on its first screen that opens this list (its own Versions button goes: its list is empty)
const verAdd = id => `<script>{const P=Storage.prototype,g=P.getItem,s=P.setItem;P.getItem=function(k){return g.call(this,k+'@${id}')};P.setItem=function(k,v){s.call(this,k+'@${id}',v)}}<${''}/script>
<style>#verB{display:none!important}#verO{position:fixed;right:14px;top:calc(14px + env(safe-area-inset-top));z-index:9999;display:none;min-height:40px;padding:0 18px;border-radius:99px;border:1px solid #ffffff59;background:#0d1b2b99;color:#fff;font:600 14px system-ui,-apple-system,sans-serif;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);cursor:pointer}
[data-mode="title"]:not([data-st="hangar"]):not([data-st="modes"]):not([data-st="setup"]) #verO{display:block}</style>`,
  verBtn = id => `<button id="verO" onclick="parent.postMessage('versions','*')">Version ${id} · change</button>`;
function verList() {
  const at = oldV ? oldV.id : VER,
    row = (id, date, name, text) =>
      `<button class="verR" data-v="${id}" aria-pressed="${id == at}"><b>${id}</b><span><strong>${name}</strong><small>${text}</small></span><em>${id == at ? 'Playing' : date}</em></button>`;
  $('verL').innerHTML = row(VER, 'Newest', ...VERN) + VERS.slice().reverse().map(v => row(v.id, v.date, v.name, v.text)).join('');
  $('verL').querySelectorAll('.verR').forEach(b => (b.onclick = () => verGo(b.dataset.v)));
}
function verOpen() {
  verList();
  $('verM').textContent = '';
  $('verP').classList.add('on');
  lensAll();
}
const verShut = () => {
  $('verP').classList.remove('on');
  if (oldV) oldV.el.focus();
};
let verBusy = 0;
async function verGo(id) {
  if (verBusy) return;
  if (id == (oldV ? oldV.id : VER)) return verShut();
  verBusy = 1;
  $('verM').textContent = 'Starting version ' + id + ' …';
  try {
    if (id == VER) {
      oldV.el.remove();
      oldV = null;
      mode = 'title';
      last = performance.now();
      if (au && au.state == 'suspended') au.resume();
      resize(true);
      verShut();
    } else {
      const i = VERS.findIndex(v => v.id == id),
        p = (await verHtml(i)).replace('<head>', () => '<head>' + verAdd(id)),
        e = p.lastIndexOf('</body>'), // the last one: from 3.0 on these words also stand in the game's own code
        h = p.slice(0, e) + verBtn(id) + p.slice(e),
        f = document.createElement('iframe');
      f.id = 'verF';
      f.title = 'Butter Landing 3D, version ' + id;
      f.allow = 'autoplay; fullscreen; gamepad';
      f.srcdoc = h;
      if (oldV) oldV.el.remove();
      oldV = { id, el: f };
      mode = 'old'; // stops this version's pictures and keys; the Mac app then holds back updates as it does in a flight
      if (au && au.state == 'running') au.suspend();
      // give the graphics memory of this version to the old one. Everything comes back by itself
      for (const o of [rt, mirRT, sun.shadow.map, sunFar.shadow.map, ...bl, ...(aoRT || [])]) if (o) o.dispose();
      await new Promise(r => {
        f.onload = r;
        document.body.append(f);
      });
      verShut();
    }
  } catch (e) {
    $('verM').textContent = 'This version could not be started in this browser.';
    console.warn(e);
  }
  verBusy = 0;
}
$('verB').querySelector('small').textContent = VER;
if (PHONE) $('verB').style.display = 'none'; // the older versions need more memory than a phone gives
$('verB').onclick = () => {
  audio();
  verOpen();
};
$('verX').onclick = verShut;
$('verP').onclick = e => e.target == $('verP') && verShut();
addEventListener('message', e => e.data == 'versions' && oldV && e.source == oldV.el.contentWindow && verOpen());
addEventListener('keydown', e => {
  if (e.code == 'Escape' && $('verP').classList.contains('on')) {
    e.stopImmediatePropagation();
    verShut();
  }
}, true);
