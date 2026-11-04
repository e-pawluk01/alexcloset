// The doll's exact pixel measurements, and where each kind of piece has to
// sit on her.
//
// The game draws at double resolution: the doll canvas is 192 × 288 real
// pixels. The boxes below are written on the original 96 × 144 grid (x runs
// 0–95, y runs 0–143, centre line between x=47 and x=48) and scaled up by S,
// so they line up with the drawing code in lib/game/engine.js.

export const S = 2;
export const W = 96 * S;
export const H = 144 * S;
export const CENTER_X = 48 * S;

const box = (x0, y0, x1, y1) => ({ x0: x0 * S, y0: y0 * S, x1: x1 * S + S - 1, y1: y1 * S + S - 1 });

// Each slot: the box nothing may leave, zones nothing may cover, how the code
// lines the result up (fit), and the sprite size Gemini is asked for.
//
// fit "dress" pins top, waist and hem; "width" scales the piece to an exact
// width (both legs or both feet) and stands it on the box's bottom edge, so
// tall shoes and socks keep their height; "box" scales to fit inside the box.
export const SLOTS = {
  dress: {
    label: "a dress (JSK, OP or skirt)",
    box: box(21, 44, 74, 110),
    forbid: [box(36, 15, 59, 43)],
    fit: "dress",
    anchors: { top: 45 * S, waist: 66 * S, bottom: 110 * S - 1, hemWidth: 54 * S, skirtTop: 64 * S },
    sprite: "108 art pixels wide at the hem and 130 art pixels tall (straps to lace). The waist is 24 art pixels wide and sits 42 art pixels below the top of the straps",
  },
  top: {
    label: "a blouse or top",
    box: box(25, 44, 70, 87),
    // Short-sleeved tops are wider than tall; they get this smaller box.
    shortBox: box(30, 44, 65, 72),
    forbid: [box(36, 15, 59, 43)],
    fit: "box",
    align: "top",
    sprite: "72 art pixels wide (sleeve to sleeve) and 58 art pixels tall if the sleeves are short; 92 wide and 88 tall if the sleeves are long",
  },
  legs: {
    label: "socks or tights",
    box: box(38, 77, 57, 141),
    forbid: [],
    fit: "width",
    width: 18 * S,
    align: "bottom",
    sprite: "32 art pixels wide (both socks together) and 84 art pixels tall for over-the-knee socks, 30 tall for ankle socks, 126 tall for tights",
  },
  shoes: {
    label: "a pair of shoes",
    // Tall enough for ankle straps and bows; anything above is trimmed.
    box: box(38, 110, 57, 141),
    forbid: [],
    fit: "width",
    width: 18 * S,
    align: "bottom",
    sprite: "36 art pixels wide (both shoes together) and 18 art pixels tall, or up to 40 tall if they have ankle straps or bows",
  },
  head: {
    label: "a head piece (head bow, headdress, bonnet or clip)",
    box: box(27, 0, 68, 26),
    forbid: [box(36, 27, 59, 44)],
    fit: "box",
    align: "bottom",
    sprite: "at most 80 art pixels wide and 52 art pixels tall",
  },
  bag: {
    label: "a bag",
    box: box(57, 82, 79, 110),
    forbid: [],
    fit: "box",
    align: "top",
    sprite: "at most 44 art pixels wide and 56 art pixels tall",
  },
};

// The box a piece of this shape is fitted into.
export const boxFor = (slotId, w, h) => SLOTS[slotId].shortBox && w >= h ? SLOTS[slotId].shortBox : SLOTS[slotId].box;

// The prompt Gemini gets. Tested on 2026-11-04: Gemini ignored exact canvas
// coordinates in 12 of 12 attempts (it always fills the picture), so this
// works with that habit — the item fills the picture, but is drawn as a sprite
// of an exact pixel size, so its pixels survive being shrunk onto the doll.
// The code then places it exactly (see fit() in pipeline.mjs).
export function buildSpritePrompt(slotId) {
  const slot = SLOTS[slotId];
  return [
    `Turn the clothing item in the photo into a pixel-art sprite of ${slot.label} for a dress-up game, in the style of a 32-bit era console game.`,
    "",
    "SIZE — strict, checked by a program:",
    `- The sprite is ${slot.sprite}.`,
    "- Scale the sprite up so it fills the image, keeping every art pixel a big, perfectly square, hard-edged block of one flat colour.",
    "- No anti-aliasing, no gradients, no blur, no noise, no detail smaller than one art pixel.",
    "- Everything that is not the item is pure #00FF00 green. No shadow, floor, hanger, mannequin or dress form (or its stand), person, text or border.",
    "",
    "STYLE:",
    "- Straight-on front view, as if worn by a small doll standing facing you. Left–right symmetric.",
    "- Flat cel shading, at most 3 tones per colour, light from the top left. A 1-art-pixel outline in a darker shade of the item's colour.",
    "- At most 16 colours.",
    "- Keep this exact item's colours, lace, bows, buttons and trims. Simplify busy fabric patterns into clean, readable shapes. Do not invent a different design.",
  ].join("\n");
}
