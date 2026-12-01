// Willowmere Garden — tuning tables.
// One job: every number the garden balances on. Nothing here draws or
// decides; it only names crops, seasons, prices and screen geometry.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_IN_SEASON = 8;
export const DAYS_IN_YEAR = SEASON_NAMES.length * DAYS_IN_SEASON;
export const SEASON_TARGETS = [60, 120, 200, 280];
export const TARGET_BONUS = 25;
export const OPENING_COINS = 40;

export const TOOL_ORDER = ['harvest', 'water', 'plant', 'clear'];
export const TOOL_TITLES = {
  harvest: 'Harvest',
  water: 'Water',
  plant: 'Plant',
  clear: 'Clear',
};
export const TOOL_SHORTCUTS = { harvest: '1', water: '2', plant: '3', clear: '4' };

// Five original crops. Each ripens on its own schedule and loves one
// season: there it grows a day faster and sells for half as much again.
// Winter slows every crop by a day.
export const CROP_LIST = [
  { id: 'carrot',  label: 'Sunny Carrot',   grow: 2, cost: 3,  price: 8,  loves: 'Spring', sprout: '#57a83e', fruit: '#e8801a', key: 'Z' },
  { id: 'lettuce', label: 'Moon Lettuce',   grow: 2, cost: 4,  price: 9,  loves: 'Spring', sprout: '#a5cf6e', fruit: '#dcefc2', key: 'X' },
  { id: 'tomato',  label: 'Ember Tomato',   grow: 3, cost: 6,  price: 16, loves: 'Summer', sprout: '#3f8f37', fruit: '#d93a2b', key: 'C' },
  { id: 'pumpkin', label: 'Golden Pumpkin', grow: 4, cost: 10, price: 30, loves: 'Autumn', sprout: '#2f7d33', fruit: '#f2a007', key: 'V' },
  { id: 'berry',   label: 'Star Berry',     grow: 5, cost: 14, price: 45, loves: 'Summer', sprout: '#5a7d2e', fruit: '#7b4fd0', key: 'B' },
];
export const CROP_LOOKUP = Object.fromEntries(CROP_LIST.map((c) => [c.id, c]));

export const WEATHER_KINDS = ['Sunny', 'Rainy', 'Cloudy'];

// The garden bed: 6 across, 4 down.
export const BED = { cols: 6, rows: 4, x: 20, y: 76, w: 126, h: 98, gapX: 10, gapY: 10 };
export const BED_COUNT = BED.cols * BED.rows;

// Right-hand panel and toolbar rectangles, shared by drawing and input.
export const SIDE = { x: 884, w: 376 };
export const CAL_RECT = { x: 884, y: 76, w: 376, h: 168 };
export const SHOP_RECT = { x: 884, y: 256, w: 376, h: 172 };
export const CRATE_RECT = { x: 884, y: 440, w: 376, h: 124 };
export const DAYPANEL_RECT = { x: 884, y: 576, w: 376, h: 124 };
export const TOOLBAR_RECT = { x: 20, y: 566, w: 828, h: 108 };
export const MESSAGE_RECT = { x: 20, y: 682, w: 828, h: 28 };
export const TOPBAR_RECT = { x: 0, y: 0, w: 1280, h: 60 };

// One palette per season: the whole garden re-dresses four times a year.
export const SEASON_PAINT = {
  Spring: { skyTop: '#b5e6c6', skyLow: '#e9f7da', lawn: '#77b657', lawnDark: '#5c9c44', dirt: '#a9805a', dirtWet: '#6e4a2e', accent: '#e8a13c' },
  Summer: { skyTop: '#a5dbf0', skyLow: '#eaf7c8', lawn: '#5da244', lawnDark: '#478537', dirt: '#9c7748', dirtWet: '#66452a', accent: '#e8a13c' },
  Autumn: { skyTop: '#f2cf9a', skyLow: '#f7e3bd', lawn: '#a08a3e', lawnDark: '#857231', dirt: '#96703f', dirtWet: '#5f4126', accent: '#c96a2e' },
  Winter: { skyTop: '#cbdbe8', skyLow: '#eef3f6', lawn: '#b7c2b9', lawnDark: '#98a69b', dirt: '#8d7a68', dirtWet: '#5d4c3e', accent: '#7fa8c9' },
};
