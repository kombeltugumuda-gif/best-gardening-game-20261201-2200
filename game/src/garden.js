// Willowmere Garden — state and the rules that move it.
// One job: what a garden IS (beds, seeds, crate, day, season) and what
// each player action does to it. No drawing lives here.

import {
  CROP_LIST, CROP_LOOKUP, DAYS_IN_SEASON, DAYS_IN_YEAR, BED_COUNT,
  SEASON_NAMES, SEASON_TARGETS, TARGET_BONUS, OPENING_COINS,
} from './tuning.js';
import { makeSeeded, rollWeather } from './rng.js';

export function seasonIndex(day) {
  return Math.floor((day - 1) / DAYS_IN_SEASON) % SEASON_NAMES.length;
}

export function seasonName(day) {
  return SEASON_NAMES[seasonIndex(day)];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_IN_SEASON) + 1;
}

export function yearNumber(day) {
  return Math.floor((day - 1) / DAYS_IN_YEAR) + 1;
}

// Days a crop needs to ripen, in the season of this day.
export function ripenDays(crop, day) {
  const season = seasonName(day);
  let days = crop.grow;
  if (season === crop.loves) days -= 1;
  if (season === 'Winter') days += 1;
  return Math.max(1, days);
}

// What one harvested crop sells for, in the season of this day.
export function sellPrice(crop, day) {
  const season = seasonName(day);
  return Math.round(crop.price * (season === crop.loves ? 1.5 : 1));
}

export function freshBed() {
  return { crop: null, grown: 0, wet: 0 };
}

export function newGarden(seed = 20261201) {
  const rng = makeSeeded(seed);
  return {
    rng,
    coins: OPENING_COINS,
    day: 1,
    weather: 'Sunny',
    beds: Array.from({ length: BED_COUNT }, () => freshBed()),
    seeds: { carrot: 4, lettuce: 3, tomato: 2, pumpkin: 0, berry: 0 },
    crate: {},
    tool: 'water',
    seedPick: 'carrot',
    earnedThisSeason: 0,
    targetMet: false,
    notices: [],
    sparks: [],
    popups: [],
    muted: false,
    hover: null, // { kind, index } under the pointer
    pointer: { x: -100, y: -100, inside: false },
    stagedCursor: null, // screenshot scenes park a fake cursor here
    counts: { planted: 0, watered: 0, harvested: 0, earned: 0, sold: 0 },
    note: 'Welcome to Willowmere Garden! Plant seeds, water them, harvest at dusk.',
  };
}

export function say(g, text) {
  g.notices.push({ text, life: 3.4 });
  if (g.notices.length > 3) g.notices.shift();
  g.note = text;
}

export function popup(g, x, y, text, color) {
  g.popups.push({ x, y, text, color: color || '#fff8d6', life: 1.5 });
}

export function burst(g, x, y, color) {
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    g.sparks.push({
      x, y,
      vx: Math.cos(angle) * (30 + (i % 3) * 22),
      vy: Math.sin(angle) * (30 + (i % 3) * 22) - 24,
      color, life: 0.7,
    });
  }
}

// ---- player actions (each returns true when it changed something) ----

export function sowSeed(g, bedIndex) {
  const bed = g.beds[bedIndex];
  const crop = CROP_LOOKUP[g.seedPick];
  if (!bed || bed.crop) return false;
  if ((g.seeds[crop.id] || 0) <= 0) {
    say(g, `No ${crop.label} seeds left — buy more in the seed shop.`);
    return false;
  }
  g.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.grown = 0;
  bed.wet = 0;
  g.counts.planted += 1;
  say(g, `Planted ${crop.label}. Water it tonight so it grows.`);
  return true;
}

export function waterBed(g, bedIndex) {
  const bed = g.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  if (bed.wet >= 2) {
    say(g, 'This bed is already soaked.');
    return false;
  }
  bed.wet = 2;
  g.counts.watered += 1;
  return true;
}

export function pickCrop(g, bedIndex) {
  const bed = g.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  const crop = CROP_LOOKUP[bed.crop];
  if (bed.grown < ripenDays(crop, g.day)) {
    say(g, `${crop.label} is not ripe yet — ${ripenDays(crop, g.day) - bed.grown} day(s) to go.`);
    return false;
  }
  g.crate[crop.id] = (g.crate[crop.id] || 0) + 1;
  g.beds[bedIndex] = freshBed();
  g.counts.harvested += 1;
  say(g, `Harvested a ${crop.label}! Sell it from the basket.`);
  return true;
}

export function digUp(g, bedIndex) {
  const bed = g.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  const crop = CROP_LOOKUP[bed.crop];
  g.beds[bedIndex] = freshBed();
  say(g, `Cleared the ${crop.label} bed.`);
  return true;
}

export function buyOneSeed(g, cropId) {
  const crop = CROP_LOOKUP[cropId];
  if (g.coins < crop.cost) {
    say(g, `Not enough coins for ${crop.label} seeds (${crop.cost}c).`);
    return false;
  }
  g.coins -= crop.cost;
  g.seeds[cropId] = (g.seeds[cropId] || 0) + 1;
  g.seedPick = cropId;
  say(g, `Bought 1 ${crop.label} seed for ${crop.cost} coins.`);
  return true;
}

export function crateWorth(g) {
  return CROP_LIST.reduce((sum, c) => sum + (g.crate[c.id] || 0) * sellPrice(c, g.day), 0);
}

export function sellCrate(g) {
  const worth = crateWorth(g);
  if (worth <= 0) {
    say(g, 'Your basket is empty — harvest something ripe first.');
    return 0;
  }
  const count = CROP_LIST.reduce((n, c) => n + (g.crate[c.id] || 0), 0);
  g.coins += worth;
  g.counts.earned += worth;
  g.counts.sold += count;
  g.earnedThisSeason += worth;
  g.crate = {};
  say(g, `Sold ${count} crop${count > 1 ? 's' : ''} for ${worth} coins!`);
  checkTarget(g);
  return worth;
}

function checkTarget(g) {
  const target = SEASON_TARGETS[seasonIndex(g.day)];
  if (!g.targetMet && g.earnedThisSeason >= target) {
    g.targetMet = true;
    g.coins += TARGET_BONUS;
    g.counts.earned += TARGET_BONUS;
    say(g, `Season goal complete! Bonus +${TARGET_BONUS} coins.`);
  }
}

// ---- night falls: moist beds grow, weather rolls on ----

export function sleepNight(g) {
  const seasonBefore = seasonIndex(g.day);
  for (const bed of g.beds) {
    if (!bed.crop) continue;
    const crop = CROP_LOOKUP[bed.crop];
    const need = ripenDays(crop, g.day);
    if (bed.wet > 0 && bed.grown < need) bed.grown += 1;
    bed.wet = Math.max(0, bed.wet - 1);
  }
  g.day += 1;
  g.weather = rollWeather(g.rng);
  if (g.weather === 'Rainy') {
    for (const bed of g.beds) if (bed.crop) bed.wet = 2;
  }
  const seasonAfter = seasonIndex(g.day);
  if (seasonAfter !== seasonBefore) {
    g.earnedThisSeason = 0;
    g.targetMet = false;
    say(g, `${SEASON_NAMES[seasonAfter]} has arrived! A new season goal: ${SEASON_TARGETS[seasonAfter]} coins.`);
  } else if (g.weather === 'Rainy') {
    say(g, `Day ${g.day} — rain watered every bed for free!`);
  } else {
    say(g, `Day ${g.day} — a ${g.weather.toLowerCase()} day in ${seasonName(g.day)}.`);
  }
  return g.weather;
}

// Growth stage of a bed: -1 bare, 0 seed, 1 sprout, 2 growing, 3 ripe.
export function growthStage(g, bed) {
  if (!bed.crop) return -1;
  const crop = CROP_LOOKUP[bed.crop];
  if (!crop) return -1; // unknown crop id: draw bare soil, never crash the frame
  const need = ripenDays(crop, g.day);
  if (bed.grown <= 0) return 0;
  if (bed.grown >= need) return 3;
  return bed.grown >= Math.ceil(need / 2) ? 2 : 1;
}
