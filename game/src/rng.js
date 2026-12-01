// Willowmere Garden — seeded randomness.
// One job: a tiny deterministic generator so weather rolls the same way
// for a given seed, and screenshot scenes stay repeatable.

export function makeSeeded(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick tomorrow's weather. Rain is rarer than sun, clouds fill the rest.
export function rollWeather(rng) {
  const r = rng();
  if (r < 0.22) return 'Rainy';
  if (r < 0.55) return 'Cloudy';
  return 'Sunny';
}
