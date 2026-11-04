export type Outfit = { id: string; eq: Record<string, { id: string; way: string }>; scene: number; created_at: string };
export function startGame(opts?: { pieces?: { id: string; name: string; slot: string; layers: Record<string, ImageData> }[]; outfits?: Outfit[]; notice?: string }): void;
