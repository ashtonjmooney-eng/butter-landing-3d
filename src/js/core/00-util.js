'use strict';
const $ = i => document.getElementById(i),
  T = THREE,
  V3 = T.Vector3,
  box = $('v');
// A phone or tablet closes a page that uses too much memory, and then the browser says it cannot open the page. So there the pictures are
// smaller and everything is let go as soon as the graphics chip has it. 2: the last start was cut short, save even more. #phone in the address tries it on a computer
const PHONE = (() => {
  const n = navigator;
  if (!/iPhone|iPad|iPod|Android/.test(n.userAgent) && !(/Mac/.test(n.userAgent) && n.maxTouchPoints > 1) && !/^#phone/.test(location.hash)) return 0;
  try {
    const cut = localStorage.getItem('butterRun') == '1' || location.hash == '#phone2';
    const n = +localStorage.getItem('butterCuts') + cut;
    localStorage.setItem('butterCuts', n);
    localStorage.setItem('butterRun', '1');
    const seen = () => localStorage.setItem('butterRun', document.hidden ? '0' : '1');
    document.addEventListener('visibilitychange', seen);
    addEventListener('pagehide', () => localStorage.setItem('butterRun', '0'));
    return cut || n > 1 ? 2 : 1; // cut short twice: stay with the light one
  } catch (e) {
    return 1;
  }
})();
// On a phone there is a rest between the big building steps, so the browser can clear away what the last one left behind. Without it the leftovers pile up
const nap = () => new Promise(q => setTimeout(q, 900));
// half-size paint and panels
const slim = lo => lo || PHONE > 0 || qual == 'low';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
const rng = s => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
