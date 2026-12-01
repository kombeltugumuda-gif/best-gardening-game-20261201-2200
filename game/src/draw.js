// Willowmere Garden — everything the eye sees.
// One job: paint the garden, the panels, the toolbar and the cursor on a
// 1280x720 canvas. It reads state, it never changes it.

import {
  BED, BED_COUNT, CAL_RECT, CROP_LIST, CROP_LOOKUP, CRATE_RECT, DAYPANEL_RECT,
  DAYS_IN_SEASON, DAYS_IN_YEAR, MESSAGE_RECT, SEASON_NAMES, SEASON_PAINT, SEASON_TARGETS,
  SHOP_RECT, TOOLBAR_RECT, TOOL_ORDER, TOOL_SHORTCUTS, TOOL_TITLES,
  TOPBAR_RECT, VIEW_H, VIEW_W,
} from './tuning.js';
import { dayInSeason, growthStage, ripenDays, seasonIndex, seasonName, sellPrice, crateWorth, yearNumber } from './garden.js';

export function bedRect(index) {
  const col = index % BED.cols;
  const row = Math.floor(index / BED.cols);
  return {
    x: BED.x + col * (BED.w + BED.gapX),
    y: BED.y + row * (BED.h + BED.gapY),
    w: BED.w,
    h: BED.h,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.88)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, x + 14, y + 22);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn by crop and stage, centred at (cx, cy) on the bed.
function drawPlant(ctx, crop, stage, cx, cy, ripe) {
  if (stage === 0) {
    // Freshly sown: two seed dots on the soil.
    ctx.fillStyle = '#5d4128';
    ctx.beginPath(); ctx.arc(cx - 7, cy + 4, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 8, cy - 2, 3.5, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (stage === 1) {
    leaf(ctx, cx - 4, cy + 6, 16, -0.5, crop.sprout);
    leaf(ctx, cx + 4, cy + 6, 16, 0.5, crop.sprout);
    leaf(ctx, cx, cy + 4, 18, 0, crop.sprout);
    return;
  }
  // Stages 2 and 3: a leafy plant; stage 3 adds the fruit.
  const size = stage === 3 ? 1.25 : 1;
  ctx.strokeStyle = crop.sprout;
  ctx.lineWidth = 4 * size;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 14);
  ctx.quadraticCurveTo(cx - 4, cy - 2, cx, cy - 16 * size);
  ctx.stroke();
  leaf(ctx, cx - 10, cy + 2, 20 * size, -0.9, crop.sprout);
  leaf(ctx, cx + 10, cy + 2, 20 * size, 0.9, crop.sprout);
  leaf(ctx, cx - 6, cy - 8, 18 * size, -0.4, crop.sprout);
  leaf(ctx, cx + 6, cy - 8, 18 * size, 0.4, crop.sprout);
  if (stage === 2) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx - 6, cy - 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 7, cy - 10, 4, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // Ripe fruit, drawn per crop so each is recognisable at a glance.
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 6); ctx.lineTo(cx + 9, cy - 6); ctx.lineTo(cx, cy + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c85f10';
    ctx.beginPath(); ctx.arc(cx - 4, cy + 2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 4, cy + 6, 2, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'lettuce') {
    for (const [dx, dy, r] of [[-8, -4, 9], [8, -4, 9], [0, -10, 10], [0, 2, 8]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#b7d98a';
    ctx.beginPath(); ctx.arc(cx, cy - 6, 5, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'tomato') {
    for (const [dx, dy] of [[-10, -8], [8, -12], [2, -4], [-2, -14]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f2b8a0';
    ctx.beginPath(); ctx.arc(cx - 12, cy - 10, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 6, cy - 14, 2, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(cx, cy - 2, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c97a06';
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - 15);
      ctx.quadraticCurveTo(cx + dx * 1.4, cy - 2, cx + dx, cy + 11);
      ctx.stroke();
    }
    ctx.strokeStyle = '#2f7d33';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy - 15); ctx.quadraticCurveTo(cx + 2, cy - 22, cx + 8, cy - 22); ctx.stroke();
  } else {
    // Star Berry: a cluster of purple berries.
    for (const [dx, dy, r] of [[-9, -6, 5], [0, -12, 5.5], [9, -6, 5], [-4, 2, 5], [5, 2, 5], [0, -4, 5]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#d9c2ff';
    ctx.beginPath(); ctx.arc(cx - 2, cy - 13, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 7, cy - 7, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  if (ripe) {
    ctx.strokeStyle = 'rgba(255, 215, 90, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy - 2, 26, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawSky(ctx, g, paint, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, paint.skyTop);
  grad.addColorStop(0.55, paint.skyLow);
  grad.addColorStop(0.56, paint.lawn);
  grad.addColorStop(1, paint.lawnDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun or moon.
  const season = seasonName(g.day);
  ctx.fillStyle = season === 'Winter' ? '#f4f0d8' : '#ffd94d';
  ctx.beginPath(); ctx.arc(1200, 34, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 77, 0.25)';
  ctx.beginPath(); ctx.arc(1200, 34, 30, 0, Math.PI * 2); ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 6 + i * 420) % 1500) - 120;
    const cy = 18 + i * 16;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26, cy + 4, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // A wooden fence along the back of the garden.
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(0, 62, 860, 5);
  for (let x = 8; x < 860; x += 52) {
    ctx.fillRect(x, 44, 8, 24);
  }
}

function drawBeds(ctx, g, paint, t) {
  for (let i = 0; i < BED_COUNT; i++) {
    const r = bedRect(i);
    const bed = g.beds[i];
    const stage = growthStage(g, bed);
    const wet = bed.wet > 0;
    // Soil: darker and glossier when wet.
    ctx.fillStyle = wet ? paint.dirtWet : paint.dirt;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 3;
    for (const fy of [r.y + 26, r.y + 52, r.y + 78]) {
      ctx.beginPath(); ctx.moveTo(r.x + 8, fy); ctx.lineTo(r.x + r.w - 8, fy); ctx.stroke();
    }
    if (wet) {
      ctx.fillStyle = 'rgba(120, 180, 255, 0.20)';
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
      ctx.fill();
      // Water droplets glinting.
      ctx.fillStyle = 'rgba(200, 225, 255, 0.7)';
      for (const [dx, dy] of [[18, 18], [60, 70], [100, 30]]) {
        ctx.beginPath(); ctx.arc(r.x + dx, r.y + dy, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (stage >= 0) {
      const crop = CROP_LOOKUP[bed.crop];
      drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h / 2 + 8, stage === 3);
      if (stage === 3) {
        // A ripe bed shimmers so the player can spot it at a glance.
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + i);
        ctx.fillStyle = `rgba(255, 215, 90, ${0.25 + pulse * 0.25})`;
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('RIPE!', r.x + r.w / 2, r.y + 16);
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.font = '11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${bed.grown}/${ripenDays(crop, g.day)}d`, r.x + r.w / 2, r.y + r.h - 6);
      }
    }
    // Hover ring.
    if (g.hover && g.hover.kind === 'bed' && g.hover.index === i) {
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
      ctx.stroke();
    }
  }
}

function drawWeatherFx(ctx, g, t) {
  if (g.weather === 'Rainy') {
    ctx.strokeStyle = 'rgba(170, 200, 255, 0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 42; i++) {
      const x = (i * 97 + t * 260) % 1300 - 10;
      const y = (i * 173 + t * 520) % 740 - 10;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke();
    }
  } else if (seasonName(g.day) === 'Winter') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 36; i++) {
      const x = (i * 113 + t * 18) % 1300 - 10;
      const y = (i * 211 + t * 42) % 740 - 10;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawTopBar(ctx, g, paint) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.92)';
  ctx.fillRect(TOPBAR_RECT.x, TOPBAR_RECT.y, TOPBAR_RECT.w, TOPBAR_RECT.h);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Willowmere Garden', 20, 38);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#d8e8c8';
  ctx.fillText(`Year ${yearNumber(g.day)}  ·  Day ${g.day} of ${DAYS_IN_YEAR}`, 330, 36);
  const season = seasonName(g.day);
  ctx.fillStyle = paint.accent;
  roundRect(ctx, 560, 14, 150, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${season} · Day ${dayInSeason(g.day)}`, 635, 35);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`🪙 ${g.coins}`, 740, 38);
  ctx.fillStyle = '#d8e8c8';
  ctx.font = '15px Georgia, serif';
  const weatherIcon = g.weather === 'Rainy' ? '🌧️' : g.weather === 'Cloudy' ? '☁️' : '☀️';
  ctx.fillText(`${weatherIcon} ${g.weather}`, 880, 36);
  ctx.fillText(g.muted ? '🔇 M' : '🔊 M', 1060, 36);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Mira the gardener', 1260, 36);
  ctx.textAlign = 'left';
}

function drawCalendar(ctx, g) {
  panel(ctx, CAL_RECT.x, CAL_RECT.y, CAL_RECT.w, CAL_RECT.h, 'Season calendar — 32 days');
  const cellW = 40;
  const cellH = 26;
  const x0 = CAL_RECT.x + 14;
  const y0 = CAL_RECT.y + 32;
  for (let d = 1; d <= DAYS_IN_YEAR; d++) {
    const s = seasonIndex(d);
    const col = (d - 1) % 8;
    const row = Math.floor((d - 1) / 8);
    const x = x0 + col * (cellW + 3);
    const y = y0 + row * (cellH + 4);
    const isToday = d === g.day;
    const isPast = d < g.day;
    ctx.fillStyle = isToday ? '#ffd75e' : isPast ? 'rgba(255,255,255,0.14)' : SEASON_PAINT[SEASON_NAMES[s]].lawn;
    roundRect(ctx, x, y, cellW, cellH, 5);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.fillStyle = isToday ? '#3a2a00' : '#f4f8ec';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cellW / 2, y + 18);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d8e8c8';
  ctx.font = '12px Georgia, serif';
  let lx = CAL_RECT.x + 14;
  for (const name of SEASON_NAMES) {
    ctx.fillStyle = SEASON_PAINT[name].lawn;
    ctx.fillRect(lx, CAL_RECT.y + CAL_RECT.h - 18, 12, 12);
    ctx.fillStyle = '#e8f0dc';
    ctx.fillText(name, lx + 16, CAL_RECT.y + CAL_RECT.h - 8);
    lx += 88;
  }
}

function drawShop(ctx, g) {
  panel(ctx, SHOP_RECT.x, SHOP_RECT.y, SHOP_RECT.w, SHOP_RECT.h, 'Seed shop — click a row to buy, Z X C V B to pick');
  const y0 = SHOP_RECT.y + 30;
  CROP_LIST.forEach((crop, i) => {
    const y = y0 + i * 28;
    const selected = g.seedPick === crop.id;
    const owned = g.seeds[crop.id] || 0;
    if (selected) {
      ctx.fillStyle = 'rgba(255, 217, 77, 0.22)';
      roundRect(ctx, SHOP_RECT.x + 8, y - 2, SHOP_RECT.w - 16, 26, 7);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(SHOP_RECT.x + 24, y + 10, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f8ec';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${crop.label}`, SHOP_RECT.x + 38, y + 15);
    ctx.fillStyle = '#c8d8b8';
    ctx.font = '12px Georgia, serif';
    const fav = seasonName(g.day) === crop.loves ? ' ★' : '';
    ctx.fillText(`${crop.grow}d · ${crop.cost}c · sells ${sellPrice(crop, g.day)}c${fav}`, SHOP_RECT.x + 160, y + 15);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${owned}  [${crop.key}]`, SHOP_RECT.x + SHOP_RECT.w - 12, y + 15);
    ctx.textAlign = 'left';
  });
}

function drawCrate(ctx, g) {
  panel(ctx, CRATE_RECT.x, CRATE_RECT.y, CRATE_RECT.w, CRATE_RECT.h, 'Harvest basket');
  const items = CROP_LIST.filter((c) => (g.crate[c.id] || 0) > 0);
  ctx.fillStyle = '#f4f8ec';
  ctx.font = '14px Georgia, serif';
  if (items.length === 0) {
    ctx.fillStyle = '#c8d8b8';
    ctx.fillText('Empty — harvest ripe crops (gold glow) with tool 1.', CRATE_RECT.x + 14, CRATE_RECT.y + 52);
  } else {
    let x = CRATE_RECT.x + 14;
    for (const crop of items) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(x + 8, CRATE_RECT.y + 52, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f4f8ec';
      ctx.fillText(`×${g.crate[crop.id]}`, x + 20, CRATE_RECT.y + 57);
      x += 62;
    }
  }
  const worth = crateWorth(g);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`Worth ${worth} coins`, CRATE_RECT.x + 14, CRATE_RECT.y + 88);
  // Sell button.
  ctx.fillStyle = worth > 0 ? '#e8a13c' : '#5a6a52';
  roundRect(ctx, CRATE_RECT.x + CRATE_RECT.w - 130, CRATE_RECT.y + 66, 116, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell all', CRATE_RECT.x + CRATE_RECT.w - 72, CRATE_RECT.y + 88);
  ctx.textAlign = 'left';
}

function drawDayPanel(ctx, g) {
  panel(ctx, DAYPANEL_RECT.x, DAYPANEL_RECT.y, DAYPANEL_RECT.w, DAYPANEL_RECT.h, `${seasonName(g.day)} goal — earn coins`);
  const target = SEASON_TARGETS[seasonIndex(g.day)];
  const done = g.targetMet;
  const frac = Math.min(1, g.earnedThisSeason / target);
  ctx.fillStyle = '#f4f8ec';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(done ? `Goal met! +${25} bonus banked.` : `Earned ${g.earnedThisSeason} / ${target} coins this season`, DAYPANEL_RECT.x + 14, DAYPANEL_RECT.y + 48);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, DAYPANEL_RECT.x + 14, DAYPANEL_RECT.y + 58, DAYPANEL_RECT.w - 28, 14, 7);
  ctx.fill();
  ctx.fillStyle = done ? '#7fd07f' : '#ffd75e';
  roundRect(ctx, DAYPANEL_RECT.x + 14, DAYPANEL_RECT.y + 58, (DAYPANEL_RECT.w - 28) * frac, 14, 7);
  ctx.fill();
  // End Day button.
  ctx.fillStyle = '#3f7d44';
  roundRect(ctx, DAYPANEL_RECT.x + 14, DAYPANEL_RECT.y + 82, DAYPANEL_RECT.w - 28, 32, 9);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End day  (Space)', DAYPANEL_RECT.x + DAYPANEL_RECT.w / 2, DAYPANEL_RECT.y + 103);
  ctx.textAlign = 'left';
}

function drawToolbar(ctx, g) {
  panel(ctx, TOOLBAR_RECT.x, TOOLBAR_RECT.y, TOOLBAR_RECT.w, TOOLBAR_RECT.h, 'Tools — 1 Harvest · 2 Water · 3 Plant · 4 Clear');
  const icons = { harvest: '🧺', water: '🚿', plant: '🌱', clear: '⛏️' };
  const hints = {
    harvest: 'Click a gold-glowing bed to gather ripe crops.',
    water: 'Click a planted bed — moist soil grows for 2 days.',
    plant: 'Click an empty bed to sow the picked seed.',
    clear: 'Click a bed to dig its crop out.',
  };
  TOOL_ORDER.forEach((tool, i) => {
    const x = TOOLBAR_RECT.x + 14 + i * 200;
    const y = TOOLBAR_RECT.y + 34;
    const active = g.tool === tool;
    ctx.fillStyle = active ? '#ffd75e' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, x, y, 186, 52, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.font = '22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(icons[tool], x + 10, y + 35);
    ctx.fillStyle = active ? '#3a2a00' : '#f4f8ec';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`${TOOL_TITLES[tool]} [${TOOL_SHORTCUTS[tool]}]`, x + 44, y + 32);
  });
  ctx.fillStyle = '#e8f0dc';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(hints[g.tool], TOOLBAR_RECT.x + 14, TOOLBAR_RECT.y + 92);
  ctx.fillStyle = '#c8d8b8';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`Planted ${g.counts.planted} · watered ${g.counts.watered} · harvested ${g.counts.harvested} · earned ${g.counts.earned}c`, TOOLBAR_RECT.x + 430, TOOLBAR_RECT.y + 92);
}

function drawNotices(ctx, g) {
  ctx.textAlign = 'left';
  // The live message line sits under the toolbar.
  ctx.fillStyle = 'rgba(20, 30, 18, 0.88)';
  roundRect(ctx, MESSAGE_RECT.x, MESSAGE_RECT.y, MESSAGE_RECT.w, MESSAGE_RECT.h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(g.note.slice(0, 110), MESSAGE_RECT.x + 12, MESSAGE_RECT.y + 19);
  // Floating +coin popups.
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px Georgia, serif';
  for (const p of g.popups) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
  // Sparkles.
  for (const s of g.sparks) {
    ctx.fillStyle = s.color;
    ctx.globalAlpha = Math.max(0, s.life / 0.7);
    ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// The tool the player carries, drawn at the pointer.
function drawToolCursor(ctx, g) {
  const p = g.stagedCursor || (g.pointer.inside ? g.pointer : null);
  if (!p) return;
  const x = p.x;
  const y = p.y;
  ctx.save();
  ctx.translate(x, y);
  if (g.tool === 'water') {
    // A watering can, tipped forward.
    ctx.fillStyle = '#5b8fd6';
    roundRect(ctx, -14, -10, 26, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#4a7cc0';
    ctx.fillRect(-16, -14, 8, 6);
    ctx.strokeStyle = '#4a7cc0';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(26, 6); ctx.stroke();
    ctx.fillStyle = 'rgba(140, 190, 255, 0.85)';
    for (const [dx, dy] of [[26, 12], [31, 16], [22, 18]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#3a6aa8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-16, -1, 8, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  } else if (g.tool === 'harvest') {
    ctx.fillStyle = '#b07a3e';
    ctx.beginPath();
    ctx.moveTo(-14, -4); ctx.lineTo(14, -4); ctx.lineTo(10, 12); ctx.lineTo(-10, 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5f2e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -4, 10, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e8801a';
    ctx.beginPath(); ctx.arc(-5, -6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d93a2b';
    ctx.beginPath(); ctx.arc(5, -7, 4, 0, Math.PI * 2); ctx.fill();
  } else if (g.tool === 'plant') {
    ctx.fillStyle = '#e8dcc0';
    ctx.save();
    ctx.rotate(-0.25);
    roundRect(ctx, -10, -14, 20, 28, 3);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#57a83e';
    leaf(ctx, 0, -16, 12, -0.4, '#57a83e');
    leaf(ctx, 4, -16, 12, 0.4, '#57a83e');
  } else {
    // Shovel.
    ctx.strokeStyle = '#8a6a45';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, 12); ctx.lineTo(6, -8); ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath(); ctx.ellipse(9, -12, 6, 9, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function renderAll(ctx, g, t) {
  const paint = SEASON_PAINT[seasonName(g.day)];
  drawSky(ctx, g, paint, t);
  drawBeds(ctx, g, paint, t);
  drawWeatherFx(ctx, g, t);
  drawTopBar(ctx, g, paint);
  drawCalendar(ctx, g);
  drawShop(ctx, g);
  drawCrate(ctx, g);
  drawDayPanel(ctx, g);
  drawToolbar(ctx, g);
  drawNotices(ctx, g);
  drawToolCursor(ctx, g);
}
