"use client";

import { useEffect, useRef } from "react";
import { iconCanvas } from "@/lib/game/icons.js";

// One of the game's pixel icons, at most `size` CSS pixels.
export default function PixelIcon({ name, size }: { name: string; size: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => { ref.current?.replaceChildren(iconCanvas(name, size)); }, [name, size]);
  return <span ref={ref} aria-hidden="true" style={{ display: "inline-grid", placeItems: "center", lineHeight: 0, minWidth: size, minHeight: size }} />;
}
