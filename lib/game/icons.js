// The game's pixel icons and background patterns, shared by every page.
// Icons are drawn from these little maps, one letter per pixel.

export const IC = { k: '#5a2a48', p: '#f088b8', w: '#ffffff', d: '#d06098', l: '#c8e0f8', y: '#f8d860', g: '#80d0b8', b: '#a87050', s: '#f8e0d0' };
export const ICONS = {
  bunny: ['..kk.kk..', '.kwk.kwk.', '.kpk.kpk.', '.kwk.kwk.', '.kwkkkwk.', 'kwwwwwwwk', 'kwkwwwkwk', 'kwwwpwwwk', 'kpwwwwwpk', '.kwwwwwk.', '..kkkkk..'],
  // Actions
  dice: ['.kkkkkkkkkk.', 'kwwwwwwwwwwk', 'kwddwwwwwwwk', 'kwddwwwwwwwk', 'kwwwwwwwwwwk', 'kwwwwddwwwwk', 'kwwwwddwwwwk', 'kwwwwwwwwwwk', 'kwwwwwwwddwk', 'kwwwwwwwddwk', 'kwwwwwwwwwwk', '.kkkkkkkkkk.'],
  eye: ['....kkkkk....', '..kkwwwwwkk..', '.kwwwkkkwwwk.', 'kwwwkpwpkwwwk', 'kwwwkpkpkwwwk', '.kwwkpppkwwk.', '..kkwkkkwkk..', '....kkkkk....'],
  heart: ['..kk...kk..', '.kppk.kppk.', 'kpwppkppppk', 'kpwpppppppk', 'kpppppppppk', '.kpppppppk.', '..kpppppk..', '...kpppk...', '....kpk....', '.....k.....'],
  camera: ['...kkk.......', '.kkkkkkkkkkk.', 'kwwwkkkkkwwwk', 'kwwkpppppkwwk', 'kwwkpwpppkwwk', 'kwwkpppppkwwk', 'kwwwkkkkkwwwk', '.kkkkkkkkkkk.'],
  scene: ['kkkkkkkkkkkkk', 'klllllllyyllk', 'klllllllyyllk', 'klllllllllllk', 'kllllgllllllk', 'klllggglllllk', 'kllgggggllggk', 'kgggggggggggk', 'kkkkkkkkkkkkk'],
  sound: ['.....k.......', '....kk...k...', '...kpk....k..', 'kkkppk.k...k.', 'kppppk..k..k.', 'kppppk..k..k.', 'kppppk..k..k.', 'kkkppk.k...k.', '...kpk....k..', '....kk...k...', '.....k.......'],
  mute: ['.....k.......', '....kk.......', '...kpk.......', 'kkkppk..d...d', 'kppppk...d.d.', 'kppppk....d..', 'kppppk...d.d.', 'kkkppk..d...d', '...kpk.......', '....kk.......', '.....k.......'],
  // Wardrobe tabs
  dress: ['...kk...kk...', '...kpk.kpk...', '...kppkppk...', '...kpppppk...', '...kkkkkkk...', '..kpppppppk..', '..kpppppppk..', '.kpppppppppk.', '.kpppppppppk.', 'kpppppppppppk', 'kpppppppppppk', 'kwwwwwwwwwwwk', '.kkkkkkkkkkk.'],
  top: ['....kk.kk....', '.kkkppkppkkk.', 'kwwwkpppkwwwk', 'kwwwwkkkwwwwk', 'kwwwwwwwwwwwk', '.kkkwwwwwkkk.', '...kwwwwwk...', '...kwwwwwk...', '...kwwwwwk...', '...kkkkkkk...'],
  sock: ['..kkkkk....', '..kwwwk....', '..kkkkk....', '..kpppk....', '..kpppk....', '..kpppk....', '..kpppk....', '..kppppk...', '..kppppkk..', '..kpppppppk', '..kpppppppk', '...kkkkkkk.'],
  shoe: ['kkk..........', 'kpk.....kkk..', 'kpkkkkkkpppk.', 'kpppppppppppk', 'kpppppppppppk', 'kkkkkkkkkkkkk', 'kkk..........'],
  bow: ['.kk.......kk.', 'kppk.....kppk', 'kpppk...kpppk', 'kppppkkkppppk', 'kpppkpppkpppk', 'kppppkkkppppk', 'kpppk.k.kpppk', 'kppk.kpk.kppk', '.kk..kpk..kk.', '....kk.kk....'],
  wig: ['....kkkkk....', '...kbbbbbk...', '..kbbbbbbbk..', '.kbbbbbbbbbk.', '.kbbkkkkkbbk.', '.kbkssssskbk.', '.kbkskskskbk.', '.kbkssssskbk.', '.kbbkkkkkbbk.', '.kbbbk.kbbbk.', '.kbbbk.kbbbk.', '.kbbbk.kbbbk.', '..kkk...kkk..'],
  plus: ['....kkk....', '....kpk....', '....kpk....', 'kkkkkpkkkkk', 'kpppppppppk', 'kkkkkpkkkkk', '....kpk....', '....kpk....', '....kkk....'],
  back: ['....kk.....', '...kpk.....', '..kppkkkkkk', '.kppppppppk', 'kpppppppppk', '.kppppppppk', '..kppkkkkkk', '...kpk.....', '....kk.....'],
  bag: ['....kkkkk....', '...k.....k...', '...k.....k...', '.kkkkkkkkkkk.', 'kpppppppppppk', 'kpppppkpppppk', 'kppppkykppppk', 'kpppppkpppppk', 'kpppppppppppk', 'kpppppppppppk', '.kkkkkkkkkkk.'],
};

// A canvas showing the icon, sized to at most `max` CSS pixels and kept
// pixel-perfect on any screen.
export function iconCanvas(name, max) {
  const rows = ICONS[name], h = rows.length, w = rows[0].length;
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d");
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = IC[rows[j][i]]; if (c) { g.fillStyle = c; g.fillRect(i, j, 1, 1); } }
  const dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(max / Math.max(w, h) * dpr));
  cv.style.width = (w * k / dpr) + "px"; cv.style.height = (h * k / dpr) + "px";
  cv.style.imageRendering = "pixelated";
  cv.setAttribute("aria-hidden", "true");
  return cv;
}

function patternURL(rows, map, scale) {
  const h = rows.length, w = rows[0].length, cv = document.createElement('canvas');
  cv.width = w * scale; cv.height = h * scale;
  const g = cv.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) { g.fillStyle = c; g.fillRect(i * scale, j * scale, scale, scale); } }
  return `url(${cv.toDataURL()})`;
}

// The gingham page background and the lace valance, as CSS variables.
export function applyPatterns() {
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--lace', patternURL(['xxxxxxxx', 'xexxxexx', 'bxxxxxxb', '.bxxxxb.', '..bbbb..'], { x: '#ffffff', e: '#f2b8d2', b: '#e890b8' }, 3));
  rootStyle.setProperty('--gingham', patternURL(['xxyyyyyy', 'xxyyyyyy', 'yyzzzzzz', 'yyzzzzzz', 'yyzzzzzz', 'yyzzzzzz', 'yyzzzzzz', 'yyzzzzzz'], { x: '#f6c8dc', y: '#fbdcea', z: '#fff3f8' }, 3));
}
