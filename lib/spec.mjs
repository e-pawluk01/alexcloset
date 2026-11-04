// The doll's exact pixel measurements, and where each kind of piece has to
// sit on her. Everything is in art pixels on the 96 × 144 doll canvas:
// x runs 0 (left) to 95 (right), y runs 0 (top) to 143 (bottom), and the
// doll's centre line falls between x=47 and x=48.
//
// These numbers are used twice: written into the Gemini prompt as rules,
// and then checked and enforced in code on whatever comes back.

export const W = 96;
export const H = 144;
export const CENTER_X = 48;

export const DOLL = [
  "Head: x=33–62, y=15–44. Face (must stay visible): x=36–59, y=27–44.",
  "Neck: x=45–50, y=44–48.",
  "Shoulder line: y=50, shoulders span x=38–57.",
  "Bust line: y=55.",
  "Waist: y=66, waist spans x=42–53 (12 px wide).",
  "Hips: y=78, hips span x=39–56.",
  "Knees: y=106.",
  "Legs: left leg x=41–47, right leg x=48–54. Ankles at y=128. Soles at y=139.",
  "Arms hang from the shoulders (x=35–39, y=50) down and slightly outward to the hands (left hand x=28–33, y=84–90; right hand x=62–67, y=84–90).",
];

// Each slot: the box nothing may leave, zones nothing may cover, the rules
// Gemini is told, and how the code lines the result up (fit).
export const SLOTS = {
  dress: {
    label: "a dress (JSK, OP or skirt)",
    box: { x0: 21, y0: 44, x1: 74, y1: 110 },
    forbid: [{ x0: 36, y0: 15, x1: 59, y1: 43 }],
    fit: "dress",
    anchors: { top: 45, waist: 66, bottom: 109, hemWidth: 54, skirtTop: 64 },
    sprite: "exactly 54 art pixels wide at the hem and 65 art pixels tall (straps to lace). The waist is 12 art pixels wide and sits 21 art pixels below the top of the straps",
    rules: [
      "Shoulder straps or neckline start at exactly y=45 (straps at x=42–43 and x=52–53 for a JSK).",
      "Bodice spans x=41–54 from y=45 down to the waist.",
      "Waist seam is exactly at y=66 and is 12–14 px wide (x=41–54).",
      "Skirt is a full bell shape (worn over a petticoat) that widens from the waist to the hem.",
      "Hem is at exactly y=106 and spans x=22–73 (52 px wide). Lace trim may hang below the hem to y=109, never lower.",
      "Left–right symmetric about the centre line between x=47 and x=48.",
      "If it is a one-piece with sleeves (OP), draw short puff sleeves only, over the shoulders at x=31–41 and x=54–64, y=49–59.",
      "If it is a skirt only (no bodice), the waistband is y=64–67 and nothing is drawn above y=64.",
      "Nothing outside x=21–74, y=44–110.",
    ],
  },
  top: {
    label: "a blouse or top",
    box: { x0: 25, y0: 44, x1: 70, y1: 87 },
    // Short-sleeved tops are wider than tall; they get this smaller box.
    shortBox: { x0: 30, y0: 44, x1: 65, y1: 72 },
    forbid: [{ x0: 36, y0: 15, x1: 59, y1: 43 }],
    fit: "box",
    align: "top",
    sprite: "36 art pixels wide (sleeve to sleeve) and 29 art pixels tall if the sleeves are short; 46 wide and 44 tall if the sleeves are long",
    rules: [
      "Collar sits at y=44–51 around x=40–55.",
      "Torso spans x=38–57 at the shoulders (y=50) and x=40–55 at the hem, which is at y=72.",
      "Sleeves follow the doll's arms. Short sleeves end at y=59. Long sleeves end at the wrists, y=82–86, at x=26–34 (left) and x=61–69 (right).",
      "Left–right symmetric about the centre line between x=47 and x=48.",
      "Nothing outside x=25–70, y=44–87.",
    ],
  },
  legs: {
    label: "socks or tights",
    box: { x0: 38, y0: 77, x1: 57, y1: 141 },
    forbid: [],
    fit: "box",
    align: "bottom",
    sprite: "16 art pixels wide (both socks together) and 42 art pixels tall for over-the-knee socks, 15 tall for ankle socks, 63 tall for tights",
    rules: [
      "Draw both socks, identical and mirrored: left on x=40–47, right on x=48–55.",
      "Soles end at y=140.",
      "Over-the-knee socks start at y=99. Ankle socks start at y=126. Tights start at y=78.",
      "Nothing outside x=38–57, y=77–141.",
    ],
  },
  shoes: {
    label: "a pair of shoes",
    box: { x0: 39, y0: 131, x1: 56, y1: 142 },
    forbid: [],
    fit: "box",
    align: "bottom",
    sprite: "16 art pixels wide (both shoes together) and 9 art pixels tall",
    rules: [
      "Two shoes seen from the front: left on x=40–48, right on x=47–55.",
      "Shoes span y=133–141; the soles are the bottom rows, y=140–141.",
      "Nothing outside x=39–56, y=131–142.",
    ],
  },
  head: {
    label: "a head piece (head bow, headdress, bonnet or clip)",
    box: { x0: 27, y0: 0, x1: 68, y1: 26 },
    forbid: [{ x0: 36, y0: 27, x1: 59, y1: 44 }],
    fit: "box",
    align: "bottom",
    sprite: "at most 40 art pixels wide and 26 art pixels tall",
    rules: [
      "It sits on top of the head, whose crown is at y=13 (the head is x=31–64 wide at y=20).",
      "It must not cover the face: nothing at x=36–59, y=27–44.",
      "Nothing outside x=27–68, y=0–26.",
    ],
  },
  bag: {
    label: "a bag",
    box: { x0: 57, y0: 82, x1: 79, y1: 110 },
    forbid: [],
    fit: "box",
    align: "top",
    sprite: "at most 22 art pixels wide and 28 art pixels tall",
    rules: [
      "It is held in the doll's right hand (viewer's right) at x=62–67, y=84–90 and hangs down from there.",
      "Nothing outside x=57–79, y=82–110.",
    ],
  },
};

// The box a piece of this shape is fitted into.
export const boxFor = (slotId, w, h) => SLOTS[slotId].shortBox && w >= h ? SLOTS[slotId].shortBox : SLOTS[slotId].box;

// The prompt Gemini actually gets. Tested on 2026-11-04: Gemini ignored canvas
// coordinates in 12 of 12 attempts (it always fills the picture), so this one
// works with that habit — the item fills the picture, but is drawn as a sprite
// of an exact pixel size, so its pixels survive being shrunk onto the doll.
// The code then places it exactly (see fit() in pipeline.mjs).
export function buildSpritePrompt(slotId) {
  const slot = SLOTS[slotId];
  return [
    `Turn the clothing item in the photo into a tiny 16-bit (SNES-era) pixel-art sprite of ${slot.label} for a dress-up game.`,
    "",
    "SIZE — strict, checked by a program:",
    `- The sprite is ${slot.sprite}.`,
    "- Scale the sprite up so it fills the image, keeping every art pixel a big, perfectly square, hard-edged block of one flat colour.",
    "- No anti-aliasing, no gradients, no blur, no noise, no detail smaller than one art pixel.",
    "- Everything that is not the item is pure #00FF00 green. No shadow, floor, hanger, mannequin, person, text or border.",
    "",
    "STYLE:",
    "- Straight-on front view, as if worn by a small doll standing facing you. Left–right symmetric.",
    "- Flat cel shading, at most 3 tones per colour, light from the top left. A 1-art-pixel outline in a darker shade of the item's colour.",
    "- At most 16 colours.",
    "- Keep this exact item's colours, lace, bows, buttons and trims. Simplify prints to a few art pixels per motif. Do not invent a different design.",
  ].join("\n");
}

// The first prompt: exact positions on the doll's 96 × 144 canvas. Kept for
// comparison; Gemini didn't follow the positions (see buildSpritePrompt).
export function buildPrompt(slotId, { withDoll = false, feedback = [] } = {}) {
  const slot = SLOTS[slotId];
  return [
    `Turn the clothing item in the photo into a 16-bit (SNES-era) pixel-art sprite of ${slot.label} for a dress-up game.`,
    "",
    "CANVAS — these rules are strict and will be checked by a program; an image that breaks them is rejected:",
    "- Output ONE image with a 2:3 aspect ratio that represents a canvas of exactly 96 columns × 144 rows of art pixels.",
    "- Every art pixel is a perfectly square, hard-edged block of one flat colour. No anti-aliasing, no gradients, no blur, no noise.",
    "- Coordinates are in art pixels: x from 0 (left) to 95 (right), y from 0 (top) to 143 (bottom). Centre line between x=47 and x=48.",
    "- Every pixel that is not the item is pure #00FF00 green. No shadow, floor, hanger, mannequin, doll, skin, arms, hands, legs, head, text or border.",
    "",
    "STYLE:",
    "- Straight-on front view. Flat cel shading, at most 3 tones per colour, light from the top left.",
    "- A 1-pixel outline around the item in a darker shade of its own colour.",
    "- At most 16 colours in total.",
    "- Keep this exact item's colours, print motifs (simplified to a few pixels each), lace, bows, buttons and trims. Do not invent a different design.",
    "",
    "THE DOLL IT MUST FIT (do not draw her):",
    ...DOLL.map(d => `- ${d}`),
    "",
    "PLACEMENT — exact, in art pixels:",
    ...slot.rules.map(r => `- ${r}`),
    ...(withDoll ? ["", "The second image is the doll on the same 96 × 144 canvas, scaled up. Draw the item so it fits her exactly at those coordinates, but output ONLY the item — never the doll."] : []),
    ...(feedback.length ? ["", "YOUR LAST ATTEMPT WAS REJECTED. Fix every one of these:", ...feedback.map(f => `- ${f}`)] : []),
  ].join("\n");
}
