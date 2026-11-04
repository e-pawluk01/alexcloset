"use client";

import { useEffect } from "react";
import { applyPatterns } from "@/lib/game/icons.js";

// Paints the gingham background and the lace valance once the page loads.
export default function Patterns() {
  useEffect(applyPatterns, []);
  return null;
}
