// ax/ay: Armhaltung (Betrag 1 = voll ausgestreckt). 0/0 = senkrecht nach unten, ay > 0 = nach hinten.
// Tastatur, Maus und Touch in einem Zustand zusammengeführt. held: Zeitlupe gewünscht, fire: jetzt schießen
export const input = { mx: 0, my: 0, jump: false, hold: false, slide: false, ax: 0, ay: 0.6, held: false, fire: false, sens: 1 };
// Nur ohne Zeigersperre: Mausposition rund um die Figur ergibt die Armhaltung
const aimDisc = () => ({ x: innerWidth / 2, y: innerHeight * 0.6, r: Math.min(innerWidth, innerHeight) * 0.3 });
export const touch = matchMedia('(pointer: coarse)').matches;

export function initInput(canvas, { onKey, onLockLost, active }) {
  const keys = new Set();
  const MOVE = { KeyW: 1, ArrowUp: 1, KeyS: 1, ArrowDown: 1, KeyA: 1, ArrowLeft: 1, KeyD: 1, ArrowRight: 1 };
  const refresh = () => {
    const on = (...k) => k.some(c => keys.has(c)) ? 1 : 0;
    input.mx = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft');
    input.my = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown');
    input.hold = !!on('Space');
    input.slide = !!on('ShiftLeft', 'ShiftRight', 'KeyC');
  };
  const clear = () => { keys.clear(); input.held = false; refresh(); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code !== 'Escape' && e.target.matches?.('input:not([type=range]), select')) return;   // hier wird getippt
    if (active() && (MOVE[e.code] || e.code === 'Space')) e.preventDefault();
    if (e.repeat) return;
    if (onKey(e.code)) { e.preventDefault(); return; }
    if (!active()) return;
    keys.add(e.code);
    if (e.code === 'Space') input.jump = true;
    refresh();
  });
  addEventListener('keyup', e => { keys.delete(e.code); refresh(); });
  addEventListener('blur', clear);

  // Maus zielt: bei gesperrtem Zeiger relativ, sonst direkt über die Position
  const setAim = (x, y) => { const l = Math.max(1, Math.hypot(x, y)); input.ax = x / l; input.ay = y / l; };
  let wasLocked = false;
  document.addEventListener('pointerlockchange', () => {
    const now = document.pointerLockElement === canvas;
    if (wasLocked && !now) { clear(); onLockLost(); }
    wasLocked = now;
  });
  document.addEventListener('mousemove', e => {
    if (!active()) return;
    if (document.pointerLockElement === canvas) setAim(input.ax + e.movementX * input.sens / 210, input.ay + e.movementY * input.sens / 210);
    else { const d = aimDisc(); setAim((e.clientX - d.x) / d.r, (e.clientY - d.y) / d.r); }
  });
  // Linksklick schießt sofort, Rechtsklick halten ist Zeitlupe; beides geht gleichzeitig
  canvas.addEventListener('mousedown', e => {
    if (!active() || touch) return;
    if (e.button === 0) input.fire = true;
    if (e.button === 2) input.held = true;
  });
  addEventListener('mouseup', e => { if (e.button === 2 && !touch) input.held = false; });
  addEventListener('contextmenu', e => { if (e.target === canvas || active()) e.preventDefault(); });

  // Touch: links Stick, rechts zielen, Loslassen schießt
  const stick = document.getElementById('stick'), knob = stick.firstElementChild;
  let sid = null, lid = null, ox = 0, oy = 0, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || !active()) return;
    canvas.setPointerCapture(e.pointerId);
    if (e.clientX < innerWidth * 0.45 && sid === null) {
      sid = e.pointerId; ox = e.clientX; oy = e.clientY;
      stick.style.left = ox + 'px'; stick.style.top = oy + 'px'; stick.classList.add('on');
    } else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; input.held = true; }
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId === sid) {
      let dx = (e.clientX - ox) / 52, dy = (e.clientY - oy) / 52;
      const l = Math.hypot(dx, dy);
      if (l > 1) { dx /= l; dy /= l; }
      input.mx = dx; input.my = -dy;
      knob.style.transform = `translate(${dx * 40}px, ${dy * 40}px)`;
    } else if (e.pointerId === lid) {
      // Der Finger schiebt den Arm von seiner jetzigen Haltung weiter
      setAim(input.ax + (e.clientX - lx) * input.sens / 85, input.ay + (e.clientY - ly) * input.sens / 85);
      lx = e.clientX; ly = e.clientY;
    }
  });
  const up = e => {
    if (e.pointerId === sid) { sid = null; input.mx = input.my = 0; knob.style.transform = ''; stick.classList.remove('on'); }
    if (e.pointerId === lid) { lid = null; if (input.held) { input.held = false; input.fire = e.type === 'pointerup' && active(); } }
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  const button = (id, down, release) => {
    const b = document.getElementById(id);
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); down(); });
    for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, release);
  };
  button('bJump', () => { input.jump = true; input.hold = true; }, () => { input.hold = false; });
  button('bSlide', () => { input.slide = true; }, () => { input.slide = false; });
}
