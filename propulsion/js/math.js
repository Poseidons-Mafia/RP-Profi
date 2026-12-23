// Winkelfunktionen, die in jedem Browser aufs letzte Bit dasselbe liefern. Die eingebauten dürfen sich zwischen Chrome,
// Firefox und Safari in der letzten Stelle unterscheiden. Der Server spielt Läufe für die Rangliste nach (run.js),
// darum muss die Physik überall genau gleich rechnen. Hier kommt alles aus + - * / und sqrt, die sind genau festgelegt.
// Die Formeln folgen fdlibm (Sun Microsystems, frei verwendbar).
// Gebrauch in allem, was die Bewegung beeinflusst: import { Math } from './math.js'; und x * x statt x ** 2.
const M = globalThis.Math;
const HI = 1.57079632673412561417, LO = 6.07710050650619224932e-11;   // Pi / 2 in zwei Teilen

const kSin = x => { const z = x * x; return x + x * z * (-1.66666666666666324348e-01 + z * (8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))))); };
const kCos = x => { const z = x * x; return 1 - (0.5 * z - z * z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11)))))); };
function turn(x, shift) {
  const n = M.round(x / M.PI * 2), r = x - n * HI - n * LO, q = (((n + shift) % 4) + 4) % 4;
  return q === 0 ? kSin(r) : q === 1 ? kCos(r) : q === 2 ? -kSin(r) : -kCos(r);
}
const sin = x => turn(x, 0), cos = x => turn(x, 1);

const AT = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02,
  6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02];
// Bogen zu t zwischen 0 und 1, in der Nähe von 0.5 und 1 um einen bekannten Winkel verschoben
function atan(t) {
  const [base, x] = t < 0.4375 ? [0, t] : t < 0.6875 ? [4.63647609000806093515e-01, (2 * t - 1) / (2 + t)] : [7.85398163397448278999e-01, (t - 1) / (t + 1)];
  const z = x * x;
  let s = 0;
  for (let i = AT.length - 1; i >= 0; i--) s = AT[i] + z * s;
  return base + (x - x * z * s);
}
function atan2(y, x) {
  const a = M.abs(y), b = M.abs(x);
  if (a === 0 && b === 0) return M.atan2(y, x);   // nur 0 oder Pi mit Vorzeichen
  let r = a > b ? M.PI / 2 - atan(b / a) : atan(a / b);
  if (x < 0) r = M.PI - r;
  return y < 0 || Object.is(y, -0) ? -r : r;
}

function exp(x) {
  if (x < -700) return 0;
  const k = M.round(x / M.LN2), hi = x - k * 6.93147180369123816490e-01, lo = k * 1.90821492927058770002e-10, r = hi - lo, z = r * r;
  const c = r - z * (1.66666666666666019037e-01 + z * (-2.77777777770155933842e-03 + z * (6.61375632143793436117e-05 + z * (-1.65339022054652515390e-06 + z * 4.13813679705723846039e-08))));
  let y = 1 - ((lo - r * c / (2 - c)) - hi);
  for (let i = 0; i < k; i++) y *= 2;
  for (let i = 0; i > k; i--) y /= 2;
  return y;
}
const hypot = (x, y, z = 0) => M.sqrt(x * x + y * y + z * z);

const tan = x => sin(x) / cos(x), asin = x => atan2(x, M.sqrt(1 - x * x)), acos = x => atan2(M.sqrt(1 - x * x), x);

const math = Object.assign(Object.create(M), { sin, cos, tan, asin, acos, atan: x => atan2(x, 1), atan2, exp, hypot });
export { math as Math };
