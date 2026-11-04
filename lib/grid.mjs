import sharp from "sharp";

// A grid is a small RGBA image held in memory: { w, h, data }.

export const newGrid = (w, h) => ({ w, h, data: new Uint8ClampedArray(w * h * 4) });
export const at = (g, x, y) => (y * g.w + x) * 4;
export const solid = (g, x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h && g.data[at(g, x, y) + 3] > 0;

export async function fromPng(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { w: info.width, h: info.height, data: new Uint8ClampedArray(data) };
}

export function toPng(g, scale = 1) {
  let img = sharp(Buffer.from(g.data.buffer, g.data.byteOffset, g.data.byteLength), { raw: { width: g.w, height: g.h, channels: 4 } });
  if (scale > 1) img = img.resize(g.w * scale, g.h * scale, { kernel: "nearest" });
  return img.png().toBuffer();
}

// Paint src's solid pixels over dst.
export function over(dst, src) {
  for (let i = 0; i < src.data.length; i += 4) if (src.data[i + 3] > 0) dst.data.set(src.data.subarray(i, i + 4), i);
  return dst;
}

export function copy(g) {
  return { w: g.w, h: g.h, data: new Uint8ClampedArray(g.data) };
}
