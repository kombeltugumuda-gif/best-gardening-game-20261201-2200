// Willowmere Garden — mouse and keyboard.
// One job: turn pointer position and key presses into game actions.
// It knows where every clickable rectangle is; it never draws.

import {
  BED_COUNT, CROP_LIST, CRATE_RECT, DAYPANEL_RECT,
  SHOP_RECT, TOOLBAR_RECT, TOOL_ORDER, TOOL_SHORTCUTS,
} from './tuning.js';
import { bedRect } from './draw.js';
import {
  burst, buyOneSeed, digUp, pickCrop, popup, say, sellCrate,
  sleepNight, sowSeed, waterBed,
} from './garden.js';

function inside(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function locateHover(g, x, y) {
  for (let i = 0; i < BED_COUNT; i++) {
    if (inside(x, y, bedRect(i))) return { kind: 'bed', index: i };
  }
  if (inside(x, y, TOOLBAR_RECT)) {
    for (let i = 0; i < TOOL_ORDER.length; i++) {
      const bx = TOOLBAR_RECT.x + 14 + i * 200;
      if (inside(x, y, { x: bx, y: TOOLBAR_RECT.y + 34, w: 186, h: 52 })) return { kind: 'tool', index: i };
    }
    return { kind: 'toolbar', index: -1 };
  }
  if (inside(x, y, SHOP_RECT)) {
    for (let i = 0; i < CROP_LIST.length; i++) {
      const ry = SHOP_RECT.y + 30 + i * 28 - 2;
      if (inside(x, y, { x: SHOP_RECT.x + 8, y: ry, w: SHOP_RECT.w - 16, h: 26 })) return { kind: 'seed', index: i };
    }
    return { kind: 'shop', index: -1 };
  }
  if (inside(x, y, CRATE_RECT)) {
    const btn = { x: CRATE_RECT.x + CRATE_RECT.w - 130, y: CRATE_RECT.y + 66, w: 116, h: 34 };
    if (inside(x, y, btn)) return { kind: 'sell', index: -1 };
    return { kind: 'crate', index: -1 };
  }
  if (inside(x, y, DAYPANEL_RECT)) {
    const btn = { x: DAYPANEL_RECT.x + 14, y: DAYPANEL_RECT.y + 82, w: DAYPANEL_RECT.w - 28, h: 32 };
    if (inside(x, y, btn)) return { kind: 'sleep', index: -1 };
    return { kind: 'daypanel', index: -1 };
  }
  return null;
}

// Run the tool the player carries on one bed; sparkle when it lands.
function useToolOnBed(g, index, sfx) {
  const r = bedRect(index);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  let done = false;
  if (g.tool === 'harvest') {
    done = pickCrop(g, index);
    if (done) {
      sfx('harvest');
      burst(g, cx, cy, '#ffd75e');
      popup(g, cx, r.y + 12, '+1 basket', '#ffe9a8');
    }
  } else if (g.tool === 'water') {
    done = waterBed(g, index);
    if (done) {
      sfx('water');
      burst(g, cx, cy, '#8cbeff');
    }
  } else if (g.tool === 'plant') {
    done = sowSeed(g, index);
    if (done) {
      sfx('plant');
      burst(g, cx, cy, '#a5cf6e');
    }
  } else {
    done = digUp(g, index);
    if (done) sfx('clear');
  }
  return done;
}

export function clickAt(g, x, y, sfx) {
  const hit = locateHover(g, x, y);
  if (!hit) return;
  if (hit.kind === 'bed') {
    useToolOnBed(g, hit.index, sfx);
    return;
  }
  if (hit.kind === 'tool') {
    g.tool = TOOL_ORDER[hit.index];
    sfx('click');
    return;
  }
  if (hit.kind === 'seed') {
    const crop = CROP_LIST[hit.index];
    if ((g.seeds[crop.id] || 0) > 0) {
      g.seedPick = crop.id;
      g.tool = 'plant';
      say(g, `${crop.label} picked — click an empty bed to sow it.`);
    } else {
      buyOneSeed(g, crop.id);
    }
    sfx('click');
    return;
  }
  if (hit.kind === 'sell') {
    const got = sellCrate(g);
    if (got > 0) sfx('sell');
    return;
  }
  if (hit.kind === 'sleep') {
    sleepNight(g);
    sfx('sleep');
  }
}

export function keyPressed(g, key, sfx) {
  const k = key.toLowerCase();
  if (k === ' ') {
    sleepNight(g);
    sfx('sleep');
    return true;
  }
  if (k === 'm') {
    g.muted = !g.muted;
    say(g, g.muted ? 'Sound off.' : 'Sound on.');
    return true;
  }
  const toolIndex = TOOL_ORDER.findIndex((t) => TOOL_SHORTCUTS[t] === k);
  if (toolIndex >= 0) {
    g.tool = TOOL_ORDER[toolIndex];
    sfx('click');
    return true;
  }
  const crop = CROP_LIST.find((c) => c.key.toLowerCase() === k);
  if (crop) {
    g.seedPick = crop.id;
    g.tool = 'plant';
    say(g, `${crop.label} picked — click an empty bed to sow it.`);
    sfx('click');
    return true;
  }
  return false;
}
