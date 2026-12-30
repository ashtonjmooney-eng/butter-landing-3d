// ---------- key bindings ----------
const ACT = [
    ['Flying'],
    ['up', 'Nose up', 'ArrowUp'],
    ['down', 'Nose down', 'ArrowDown'],
    ['left', 'Bank or steer left', 'ArrowLeft'],
    ['right', 'Bank or steer right', 'ArrowRight'],
    ['rudL', 'Rudder left', 'Comma'],
    ['rudR', 'Rudder right', 'Period'],
    ['flap', 'Flaps: next (cycle)', 'KeyF'],
    ['flapB', 'Flaps: back one step', 'KeyV'],
    ['spoil', 'Spoilers: next (cycle)', 'KeyR'],
    ['spoilB', 'Spoilers: back one step', 'KeyE'],
    ['gear', 'Landing gear: up or down', 'KeyG'],
    ['hook', 'Tail hook: up or down (F-14)', 'KeyK'],
    ['thU', 'Thrust up (free flight, carrier)', 'KeyX'],
    ['thD', 'Thrust down (free flight, carrier)', 'KeyZ'],
    ['rh', 'Afterburner on or off (Concorde, F-14)', 'KeyH'],
    ['ap', 'Autopilot (Concorde)', 'KeyY'],
    ['tx', 'Time speed (Concorde)', 'KeyN'],
    ['en1', 'Engine 1 start or stop', 'Digit8'],
    ['en2', 'Engine 2 start or stop', 'Digit9'],
    ['en3', 'Engine 3 start or stop', 'Digit0'],
    ['en4', 'Engine 4 start or stop', 'Minus'],
    ['brk', 'Brakes (hold). On a catapult: launch', 'Space'],
    ['rev', 'Reverse thrust (hold)', 'KeyT'],
    ['Game'],
    ['wheel', 'Weather and options wheel', 'Tab'],
    ['hud', 'Hide or show the UI', 'KeyU'],
    ['mouse', 'Mouse steering on or off', 'KeyL'],
    ['pause', 'Pause', 'KeyP'],
    ['again', 'Restart', 'Backspace'],
    ['map', 'Large map (free flight)', 'KeyM'],
    ['Cameras'],
    ['cam', 'Next camera', 'KeyC'],
    ...['Chase', 'Gear cam', 'Cockpit', 'Side', 'Wing', 'Runway', 'Cabin'].map((v, i) => [
      'v' + i,
      v == 'Gear cam' ? 'Landing gear, or tail hook' : v == 'Runway' ? 'Runway or deck' : v == 'Wing' ? 'Wing or tail' : v == 'Cabin' ? 'Cabin' : v,
      'Digit' + (i + 1)
    ])
  ],
  ACTS = ACT.filter(a => a.length > 1);
const KN = {
  Space: 'Space',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Backspace: '⌫ Back',
  Enter: 'Enter',
  Tab: 'Tab',
  ShiftLeft: 'L Shift',
  ShiftRight: 'R Shift',
  ControlLeft: 'L Ctrl',
  ControlRight: 'R Ctrl',
  AltLeft: 'L Alt',
  AltRight: 'R Alt',
  MetaLeft: '⌘',
  MetaRight: '⌘',
  CapsLock: 'Caps',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: '<',
  Period: '>',
  Slash: '/'
};
const keyName = c => (c ? KN[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ') : 'None');
let bind = {};
const loadBind = () => {
    const k = cfg.keys && typeof cfg.keys == 'object' ? cfg.keys : {};
    bind = {};
    for (const [id, , d] of ACTS) bind[id] = typeof k[id] == 'string' ? k[id] : d;
  },
  actOf = c => {
    for (const id in bind) if (bind[id] === c) return id;
    return null;
  };
const WASD = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' },
  held = id => !!(keys[bind[id]] || (WASD[id] && keys[WASD[id]] && !actOf(WASD[id])));
