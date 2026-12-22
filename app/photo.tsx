"use client";

import { useEffect, useState } from "react";
import PixelIcon from "@/components/pixel-icon";

// Photo mode: everything else is out of the way, and the picture is exactly
// what's on screen without the buttons. On a phone, Save opens the share sheet,
// which is the only way a website can put a picture in Photos.
export default function Photo({ take, close, children }: { take: () => Promise<Blob>; close: () => void; children: React.ReactNode }) {
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null), [error, setError] = useState("");
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot.url); }, [shot]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { if (shot) setShot(null); else close(); } };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [shot, close]);

  async function shoot() {
    setError("");
    try { const file = new File([await take()], "alexs-closet.png", { type: "image/png" }); setShot({ file, url: URL.createObjectURL(file) }); }
    catch { setError("The photo didn’t work. Try again."); }
  }
  async function save() {
    if (!shot) return;
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [shot.file] })) {
      try { await navigator.share({ files: [shot.file] }); } catch (e) { if ((e as Error).name !== "AbortError") setError("Couldn’t open the save menu. Press and hold the picture instead."); }
      return;
    }
    const a = document.createElement("a"); a.href = shot.url; a.download = shot.file.name; a.click();
  }

  return <>
    {!shot && <div className="bz-camera">
      <button className="bz-sq" aria-label="Back to the closet" title="Back to the closet" onClick={close}><PixelIcon name="back" size={24} /></button>
      {children}
      <button className="bz-shutter" aria-label="Take the photo" title="Take the photo" onClick={shoot}><PixelIcon name="camera" size={42} /></button>
    </div>}
    {shot && <div className="bz-shot" role="dialog" aria-modal="true" aria-label="Your photo">
      <i aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- a local picture that was just taken */}
      <img src={shot.url} alt="The photo you just took" />
      <div>
        <button className="bz-slab" onClick={() => { setError(""); setShot(null); }}><span>Again</span></button>
        <button className="bz-slab" autoFocus onClick={save}><span>Save</span></button>
      </div>
    </div>}
    {error && <p className="bz-fail" role="alert">{error}</p>}
  </>;
}
