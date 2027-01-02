// Screenshots to look at with your own eyes. Usage:
//   node tests/shots.mjs                      every scene
//   node tests/shots.mjs cockpit-a320 menu    only those
import { readFileSync } from 'node:fs';
import { open } from './lib/harness.mjs';
const deck = t => ({ mode: 'sim', type: t, map: 'city', js: "cfg.seat='c';setView('Cockpit');reset();for(let i=0;i<240;i++)step(1/60)" });
const chase = map => ({ mode: 'sim', type: 2, map, js: "setView('Chase');reset();for(let i=0;i<300;i++)step(1/60)" });
// the hangar with Headbob on, held at one moment of the beat: 0.23 is lowest, 0.73 highest
const bob = f => `stageSet('hangar');const go=(n,d)=>{for(let i=0;i<n;i++)tick(d,performance.now())};go(180,1/30);$('bobOn').click();$('bobIr').value=100;$('bobIr').dispatchEvent(new Event('input',{bubbles:true}));go(150,1/30);shed.bph=${f};cfg.bobT=0;go(1,1/60)`;
const BOT = readFileSync(new URL('./lib/carrier.js', import.meta.url), 'utf8');
const cat = (c, until, view) => `${BOT};CB.start('${c}');CB.${c > 0 ? 'cat' : 'fin'}(()=>${until});setView('${view}')`;
const SCENES = {
  'menu': { js: 'demo.st=3' },
  'menu-hangar': { js: "stageSet('hangar');for(let i=0;i<420;i++)tick(1/60,performance.now())" },
  'headbob-down': { js: bob(0.23) },
  'headbob-up': { js: bob(0.73) },
  'headbob-concorde': { js: "cfg.type='3';applyCfg('type');" + bob(0.23) },
  'headbob-phone': { js: bob(0.23), w: 390, h: 844 },
  'headbob-phone-wide': { js: bob(0.23), w: 844, h: 390 },
  'bare-hangar': { js: bob(0.23) + ';bareSet(1);go(60,1/30)' },
  'bare-flight': { mode: 'sim', type: 2, map: 'city', js: "setView('Chase');reset();for(let i=0;i<300;i++)step(1/60);bareSet(1)" },
  'menu-modes': { js: "stageSet('modes');demo.st=3" },
  'menu-sim': { js: "setMode('sim');stageSet('setup');demo.st=3" },
  'menu-free': { js: "setMode('free');stageSet('setup');demo.st=3" },
  'cockpit-a330': deck(0), 'cockpit-777': deck(1), 'cockpit-a320': deck(2), 'cockpit-concorde': deck(3), 'cockpit-a380': deck(5), 'cockpit-747': deck(6),
  'map-city': chase('city'), 'map-valley': chase('valley'), 'map-island': chase('island'), 'map-bay': chase('bay'), 'map-lax': chase('lax'),
  'weather-storm': { mode: 'sim', type: 2, map: 'city', js: "wxPick('storm');setView('Chase');reset();for(let i=0;i<300;i++)step(1/60)" },
  'weather-snow': { mode: 'sim', type: 2, map: 'city', js: "wxPick('snow');setView('Chase');reset();for(let i=0;i<300;i++)step(1/60)" },
  'wheel': { mode: 'sim', type: 2, map: 'city', js: "wxPick('rain');reset();ready=true;step(1/60);wheelShow(1);whOpen('wind')" },
  'gear-cam': { mode: 'sim', type: 0, map: 'city', js: "setView('Gear cam');reset();for(let i=0;i<300;i++)step(1/60)" },
  'concorde-reheat': { mode: 'free', type: 3, js: "cfg.cst='rwy';setView('Chase');reset();setThrust(2);for(let i=0;i<1200;i++)step(1/60)" },
  'concorde-mach2': { mode: 'free', type: 3, js: "cfg.cst='m2';setView('Side');reset();for(let i=0;i<180;i++)step(1/60)" },
  'cabin-a320': { mode: 'sim', type: 2, map: 'city', js: "setView('Cabin');reset();for(let i=0;i<60;i++)step(1/60)" },
  'cabin-a330': { mode: 'sim', type: 0, map: 'city', js: "setView('Cabin');reset();for(let i=0;i<60;i++)step(1/60)" },
  'cabin-777': { mode: 'sim', type: 1, map: 'city', js: "cfg.cseat='w';setView('Cabin');reset();for(let i=0;i<60;i++)step(1/60)" },
  'cabin-a380': { mode: 'sim', type: 5, map: 'city', js: "setView('Cabin');reset();for(let i=0;i<60;i++)step(1/60)" },
  'cabin-747': { mode: 'sim', type: 6, map: 'city', js: "cfg.cseat='w';setView('Cabin');reset();for(let i=0;i<60;i++)step(1/60)" },
  'side-a380': { mode: 'sim', type: 5, map: 'city', js: "setView('Side');reset();for(let i=0;i<300;i++)step(1/60)" },
  'side-747': { mode: 'sim', type: 6, map: 'city', js: "setView('Side');reset();for(let i=0;i<300;i++)step(1/60)" },
  'carrier-setup': { js: "setMode('carrier');stageSet('setup');demo.st=3" },
  'carrier-launch': { mode: 'carrier', type: 4, js: cat('1', 'g.cp==5&&g.cs>32', 'Side') },
  'carrier-deck': { mode: 'carrier', type: 4, js: cat('1', 'g.cp==4', 'Chase') },
  'carrier-ball': { mode: 'carrier', type: 4, js: cat('final', 'g.d>900', 'Chase') },
  'carrier-wire': { mode: 'carrier', type: 4, js: cat('final', 'g.wi&&g.wp>42', 'Gear cam') },
  'cockpit-f14': { mode: 'carrier', type: 4, js: cat('final', 'g.d>1000', 'Cockpit') },
  'concorde-cabin': { mode: 'free', type: 3, js: "cfg.cst='m2';setView('Cabin');reset();for(let i=0;i<60;i++)step(1/60)" }
};
const want = process.argv.slice(2);
const bad = want.filter(n => !SCENES[n]);
if (bad.length) { console.error('unknown scene: ' + bad.join(', ') + '\nscenes: ' + Object.keys(SCENES).join(', ')); process.exit(1); }
for (const [name, s] of Object.entries(SCENES)) {
  if (want.length && !want.includes(name)) continue;
  await open(async T => {
    if (s.mode) await T.start(s.mode, s.type, s.map);
    await T.shot(name, s.js);
  }, { w: s.w || 1440, h: s.h || 810 });
}
