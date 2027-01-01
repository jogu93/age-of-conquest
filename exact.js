// Sums that come out the same to the last digit on every phone. Browsers may round Math.sin and friends
// differently, and a two-player battle only stays in step if both phones agree. The simulation uses these
// (+ - * / and square root are exact everywhere) and Sim.rnd, never Math.random, hypot, sin, cos, atan2 or pow.
const hypot = (a, b) => Math.sqrt(a * a + b * b);
const sin = x => {
  const q = Math.round(x / 1.5707963267948966), r = x - q * 1.5707963267948966, z = r * r;
  const s = r * (1 + z * (-1 / 6 + z * (1 / 120 + z * (-1 / 5040 + z * (1 / 362880 + z * (-1 / 39916800 + z / 6227020800))))));
  const c = 1 + z * (-1 / 2 + z * (1 / 24 + z * (-1 / 720 + z * (1 / 40320 + z * (-1 / 3628800 + z * (1 / 479001600 - z / 87178291200))))));
  const k = ((q % 4) + 4) % 4; return k === 0 ? s : k === 1 ? c : k === 2 ? -s : -c;
};
const cos = x => sin(x + 1.5707963267948966);
const atan01 = v => { let a = 0; if (v > .41421356237309503) { a = .7853981633974483; v = (v - 1) / (v + 1); } const z = v * v; let s = 0; for (let n = 31; n > 0; n -= 2) s = 1 / n - z * s; return a + v * s; };
const atan2 = (y, x) => { const a = Math.abs(x), b = Math.abs(y); if (!a && !b) return 0; let r = b <= a ? atan01(b / a) : 1.5707963267948966 - atan01(a / b); if (x < 0) r = 3.141592653589793 - r; return y < 0 ? -r : r; };
// b to the power e, for b of 1 or more
const powr = (b, e) => { let k = 0; while (b >= 1.5) { b /= 2; k++; } const t = (b - 1) / (b + 1), z = t * t; let l = 0; for (let n = 31; n > 0; n -= 2) l = 1 / n + z * l; let x = e * (k * .6931471805599453 + 2 * t * l), h = 0; while (Math.abs(x) > .5) { x /= 2; h++; } let s = 1; for (let n = 16; n > 0; n--) s = 1 + x / n * s; while (h--) s *= s; return s; };
