// Willowmere Garden — deterministic screenshot scenes.
// One job: set the garden to a fixed, photogenic state for each shot
// (?shot=cover|play|harvest|winter), using only the real state and the
// real renderer, so every screenshot is a true render of the game.

import { freshBed } from './garden.js';
import { bedRect } from './draw.js';

function fillBed(g, index, crop, grown, wet) {
  g.beds[index] = { crop, grown, wet };
}

function emptyAll(g) {
  g.beds = g.beds.map(() => freshBed());
}

export function stageScene(g, shot) {
  emptyAll(g);
  g.notices = [];
  g.popups = [];
  g.sparks = [];
  if (shot === 'cover') {
    // Summer, mid-season: every growth stage on show, can in hand.
    g.day = 14; // Summer, day 6
    g.weather = 'Sunny';
    g.coins = 128;
    g.earnedThisSeason = 96;
    g.targetMet = false;
    g.tool = 'water';
    g.seedPick = 'tomato';
    g.seeds = { carrot: 6, lettuce: 4, tomato: 5, pumpkin: 2, berry: 3 };
    g.crate = { carrot: 4, tomato: 3, pumpkin: 1 };
    const plan = [
      ['tomato', 3, 2], ['tomato', 2, 2], ['carrot', 1, 1], ['carrot', 0, 0], ['pumpkin', 3, 2], ['berry', 2, 1],
      ['carrot', 3, 2], ['carrot', 3, 1], ['lettuce', 2, 2], ['tomato', 1, 1], ['pumpkin', 0, 0], ['berry', 3, 2],
      ['pumpkin', 2, 2], ['lettuce', 1, 0], ['lettuce', 3, 2], ['tomato', 0, 0], ['carrot', 2, 1], ['berry', 1, 1],
      ['lettuce', 0, 0], ['carrot', 1, 2], ['tomato', 2, 2], ['pumpkin', 1, 1], ['berry', 0, 0], ['lettuce', 2, 2],
    ];
    plan.forEach(([crop, grown, wet], i) => fillBed(g, i, crop, grown, wet));
    const r = bedRect(1); // a growing tomato, mid-watering
    g.stagedCursor = { x: r.x + r.w / 2 + 12, y: r.y + 18 };
    g.note = 'Summer in Willowmere — water the beds and watch them grow.';
  } else if (shot === 'play') {
    // Spring rain: fresh planting, sprouts everywhere, lettuce in hand.
    g.day = 3; // Spring, day 3
    g.weather = 'Rainy';
    g.coins = 52;
    g.earnedThisSeason = 18;
    g.targetMet = false;
    g.tool = 'plant';
    g.seedPick = 'lettuce';
    g.seeds = { carrot: 5, lettuce: 6, tomato: 3, pumpkin: 1, berry: 0 };
    g.crate = { carrot: 1 };
    const plan = [
      ['carrot', 1, 2], ['lettuce', 1, 2], ['tomato', 1, 2], ['tomato', 2, 2], null, null,
      ['lettuce', 1, 2], ['carrot', 0, 2], ['tomato', 1, 2], null, null, null,
      ['carrot', 0, 2], ['tomato', 2, 2], null, null, null, null,
      null, null, null, null, null, null,
    ];
    plan.forEach((cell, i) => {
      if (cell) fillBed(g, i, cell[0], cell[1], cell[2]);
    });
    const r = bedRect(4);
    g.stagedCursor = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    g.note = 'Spring rain — every bed watered for free. Plant away!';
  } else if (shot === 'harvest') {
    // Late autumn: ripe pumpkins and tomatoes, a full basket, goal met.
    g.day = 23; // Autumn, day 7
    g.weather = 'Sunny';
    g.coins = 342;
    g.earnedThisSeason = 200;
    g.targetMet = true;
    g.tool = 'harvest';
    g.seedPick = 'pumpkin';
    g.seeds = { carrot: 2, lettuce: 1, tomato: 4, pumpkin: 3, berry: 1 };
    g.crate = { pumpkin: 6, tomato: 8, carrot: 5, berry: 2 };
    const plan = [
      ['pumpkin', 4, 1], ['tomato', 3, 1], ['pumpkin', 4, 2], ['tomato', 3, 0], ['carrot', 2, 1], ['berry', 4, 1],
      ['tomato', 3, 2], ['pumpkin', 4, 1], ['tomato', 3, 1], ['pumpkin', 3, 0], ['lettuce', 2, 1], ['berry', 5, 2],
      ['pumpkin', 4, 2], ['carrot', 2, 2], ['tomato', 3, 1], ['pumpkin', 4, 0], ['lettuce', 2, 2], ['tomato', 3, 1],
      ['carrot', 1, 0], ['lettuce', 1, 1], ['pumpkin', 3, 1], ['tomato', 2, 2], ['berry', 4, 1], ['carrot', 2, 0],
    ];
    plan.forEach(([crop, grown, wet], i) => fillBed(g, i, crop, grown, wet));
    const r = bedRect(0); // a ripe pumpkin, basket in hand
    g.stagedCursor = { x: r.x + r.w / 2, y: r.y + 28 };
    g.note = 'Autumn harvest! Season goal complete — sell the basket!';
  } else if (shot === 'winter') {
    // Winter: snow, hardy berries ripening slowly, evening light.
    g.day = 28; // Winter, day 4
    g.weather = 'Cloudy';
    g.coins = 210;
    g.earnedThisSeason = 140;
    g.targetMet = false;
    g.tool = 'water';
    g.seedPick = 'berry';
    g.seeds = { carrot: 3, lettuce: 2, tomato: 1, pumpkin: 2, berry: 5 };
    g.crate = { berry: 3, carrot: 2 };
    const plan = [
      ['berry', 4, 1], ['berry', 3, 1], ['carrot', 2, 0], ['berry', 2, 1], ['pumpkin', 2, 0], ['berry', 6, 2],
      ['carrot', 3, 1], ['berry', 3, 2], ['lettuce', 1, 0], ['berry', 4, 1], ['carrot', 1, 0], ['berry', 2, 1],
      ['berry', 1, 0], ['pumpkin', 1, 0], ['berry', 3, 1], ['carrot', 2, 1], ['berry', 0, 0], ['lettuce', 1, 0],
      null, null, null, null, null, null,
    ];
    plan.forEach((cell, i) => {
      if (cell) fillBed(g, i, cell[0], cell[1], cell[2]);
    });
    const r = bedRect(5);
    g.stagedCursor = { x: r.x + r.w / 2, y: r.y + 22 };
    g.note = 'Winter in Willowmere — slow growth, but Star Berries endure.';
  }
  // A long-lived notice so the message line reads in the shot.
  g.notices = [{ text: g.note, life: 30 }];
}
