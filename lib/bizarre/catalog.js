// Everything in the closet. To add a piece: put its photo textures in
// public/bizarre (scripts/build-textures.mjs), its shape in clothes.js, and a
// line here.

export const SLOTS = [
  { id: 'dress', label: 'Dresses', icon: 'dress' },
  { id: 'hair', label: 'Hair', icon: 'wig' },
  { id: 'head', label: 'Head accessories', icon: 'bow' },
  { id: 'socks', label: 'Socks', icon: 'sock' },
  { id: 'shoes', label: 'Shoes', icon: 'shoe' },
  { id: 'other', label: 'Other', icon: 'top' },
  { id: 'eyes', label: 'Eyes and skin', icon: 'eye' },
  { id: 'scene', label: 'Backgrounds', icon: 'scene' },
];

export const PLACES = [
  { id: 'manga', name: 'Manga page' },
  { id: 'garden', name: 'Rose garden' },
  { id: 'tea', name: 'Giant tea party' },
  { id: 'chapel', name: 'Stained glass chapel' },
  { id: 'graves', name: 'Moonlit graveyard' },
];

const COLOURS = { white: ['White', '#ffffff'], black: ['Black', '#2b2135'], pink: ['Pink', '#ffb3cf'], red: ['Red', '#c81f45'], sax: ['Sax blue', '#8fc4ea'] };
export const colourName = w => COLOURS[w][0], colourHex = w => COLOURS[w][1];

export const ITEMS = [
  { id: 'lacing', slot: 'dress', name: 'Cross lace JSK', ways: ['black'] },
  { id: 'cupcake', slot: 'dress', name: 'Tiered lace dress', ways: ['white'] },
  { id: 'ribbon', slot: 'dress', name: 'Ribbon strap dress', ways: ['black'] },
  { id: 'eyelet', slot: 'dress', name: 'White eyelet dress', ways: ['white'] },
  { id: 'collar', slot: 'dress', name: 'Collar and bows dress', ways: ['white'] },
  // The Other tab. The babydoll goes on instead of a dress; the poncho goes over anything.
  { id: 'poncho', slot: 'over', tab: 'other', name: 'Bunny poncho', ways: ['pink'] },
  { id: 'babydoll', slot: 'dress', tab: 'other', name: 'Babydoll top', ways: ['black'] },
  { id: 'headband', slot: 'head', name: 'Crown charm headband', ways: ['black'] },
  { id: 'frill', slot: 'socks', name: 'Frilly low socks', ways: ['white', 'black', 'pink'] },
  { id: 'garter', slot: 'socks', name: 'Ribbon over-knees', ways: ['white', 'black', 'red'] },
  { id: 'diamond', slot: 'socks', name: 'Diamond over-knees', ways: ['black', 'pink', 'sax'] },
  { id: 'heartboot', slot: 'shoes', name: 'Heart heel boots', ways: ['white', 'pink'] },
  { id: 'platform', slot: 'shoes', name: 'Satin platform heels', ways: ['white'] },
  { id: 'hime', slot: 'hair', name: 'Hime cut' },
  { id: 'waves', slot: 'hair', name: 'Long waves' },
  { id: 'drills', slot: 'hair', name: 'Drill twin tails' },
  { id: 'tails', slot: 'hair', name: 'Sky-high tails' },
  { id: 'ringlets', slot: 'hair', name: 'Doll ringlets' },
  { id: 'buns', slot: 'hair', name: 'Bear buns' },
  { id: 'bob', slot: 'hair', name: 'Blunt bob' },
  { id: 'pomp', slot: 'hair', name: 'Royal pompadour' },
  { id: 'spikes', slot: 'hair', name: 'Bizarre spikes' },
  { id: 'brown', slot: 'eyes', name: 'Natural brown', eye: { iris: '#7a4326', ring: '#a8693a', pupil: 'round' } },
  { id: 'rose', slot: 'eyes', name: 'Rose', eye: { iris: '#d6247e', ring: '#ff7fb8', pupil: 'round' } },
  { id: 'ice', slot: 'eyes', name: 'Ice', eye: { iris: '#2f7fe8', ring: '#a8e4ff', pupil: 'round' } },
  { id: 'cat', slot: 'eyes', name: 'Cat', eye: { iris: '#d98a00', ring: '#ffe14a', pupil: 'cat' } },
  { id: 'love', slot: 'eyes', name: 'Heartbreaker', eye: { iris: '#ff8fc4', ring: '#ffc6e0', pupil: 'heart', pupilColour: '#c4123f' } },
  { id: 'star', slot: 'eyes', name: 'Star', eye: { iris: '#4a2496', ring: '#7b4fd0', pupil: 'star', pupilColour: '#ffe14a' } },
  { id: 'odd', slot: 'eyes', name: 'Odd eyes', eye: { iris: '#c4123f', left: '#1f8fd0', pupil: 'round' } },
  { id: 'grave', slot: 'eyes', name: 'Gothic cross', eye: { iris: '#e8e2f2', ring: '#ffffff', pupil: 'cross' } },
  { id: 'hypno', slot: 'eyes', name: 'Hypnotist', eye: { iris: '#1fae7a', ring: '#8ff5c8', pupil: 'spiral' } },
];
export const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));

export const HAIR = { dark: ['Dark brown', '#2f1812'], red: ['Red', '#b3182f'], black: ['Black', '#1f1826'], blonde: ['Blonde', '#f8d490'], ginger: ['Ginger', '#d5672a'], pink: ['Pink', '#ff86b8'], lilac: ['Lilac', '#b295ea'], blue: ['Blue', '#3f74dc'], teal: ['Teal', '#1ca79c'], mint: ['Mint', '#9ff0cf'], silver: ['Silver', '#dcd9ec'] };
export const MIXES = ['Plain', 'Split', 'Dipped', 'Streaks'];

export const FIRST = { dress: { id: 'lacing', way: 'black' }, over: null, hair: { id: 'hime', a: 'dark', b: 'red', mix: 3 }, head: { id: 'headband', way: 'black' }, socks: { id: 'garter', way: 'white' }, shoes: { id: 'heartboot', way: 'white' }, eyes: { id: 'brown' }, skin: 0 };

// A surprise outfit. Always dressed and shod, never what she already has on.
const any = list => list[Math.floor(Math.random() * list.length)];
export function randomOutfit(now) {
  const pick = slot => { const rest = ITEMS.filter(i => i.slot === slot && !i.tab), i = any(rest.length > 1 ? rest.filter(x => x.id !== now[slot]?.id) : rest); return { id: i.id, way: i.ways && any(i.ways) }; };
  const a = any(Object.keys(HAIR)), b = any(Object.keys(HAIR).filter(c => c !== a));
  const over = Math.random() < .2 ? { id: 'poncho', way: 'pink' } : null;
  return { ...now, over, dress: pick('dress'), head: !over && Math.random() < .75 ? pick('head') : null, socks: pick('socks'), shoes: pick('shoes'), eyes: { id: pick('eyes').id }, hair: { id: pick('hair').id, a, b, mix: Math.floor(Math.random() * MIXES.length) } };
}

// Pictures the clothes are made from.
export const TEXTURES = ['d1-top', 'd1-skirt', 'd2-top', 'd2-front', 'd2-cloth', 'd2-lace', 'd3-top', 'd3-skirt', 'boot-leather', 'boot-fur', 'boot-ribbon', 'headband', 'charm', 'e1-top', 'e1-skirt', 'e2-cloth', 'e3-lace', 'e4-plush'];
