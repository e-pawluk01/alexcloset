"use client";

import { useEffect, useRef } from "react";

// The game. Her pieces are fetched, turned into image data, and handed to the
// game engine, which then runs the page itself (React only draws the frame).

type Piece = { id: string; name: string; slot: string; layers: Record<string, string> };

function loadImageData(url: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const cv = document.createElement("canvas");
      cv.width = img.width; cv.height = img.height;
      const g = cv.getContext("2d")!;
      g.drawImage(img, 0, 0);
      resolve(g.getImageData(0, 0, img.width, img.height));
    };
    img.onerror = () => reject(new Error("A piece's picture didn't load."));
    img.src = url;
  });
}

export default function Closet() {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const { startGame } = await import("@/lib/game/engine.js");
      try {
        const [res, saved] = await Promise.all([fetch("/api/items"), fetch("/api/outfits")]);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        const pieces = await Promise.all((data.pieces as Piece[]).map(async p => ({
          ...p,
          layers: Object.fromEntries(await Promise.all(Object.entries(p.layers).map(async ([z, url]) => [z, await loadImageData(url)]))),
        })));
        const outfits = saved.ok ? (await saved.json()).outfits : [];
        startGame({ pieces, outfits, notice: saved.ok ? "" : "Saved outfits couldn't load." });
      } catch (e) {
        startGame({ notice: (e as Error).message });
      }
    })();
  }, []);

  return (
    <>
      <div className="app">
        <header className="top">
          <div className="brand">
            <canvas id="logo" width={9} height={11} aria-hidden="true" />
            <h1>Alex&apos;s Closet</h1>
          </div>
          <div className="top-actions">
            <button className="ibtn" id="surpriseBtn" aria-label="Surprise me" title="Surprise me" />
            <button className="ibtn" id="saveBtn" aria-label="Save outfit" title="Save outfit" />
            <button className="ibtn" id="photoBtn" aria-label="Save as picture" title="Save as picture" />
          </div>
        </header>

        <main className="stage" id="stage">
          <div className="screen">
            <canvas id="scene" width={104} height={150} role="img" aria-label="The doll wearing the current coord" />
            <button className="corner l" id="sceneBtn" aria-label="Change scene" title="Change scene" />
            <button className="corner r" id="soundBtn" aria-label="Sound" aria-pressed="true" />
          </div>
          <div className="toast" id="toast" role="status" aria-live="polite" hidden />
        </main>

        <section className="drawer" aria-label="Wardrobe">
          <div className="tabs" id="tabs" role="tablist" />
          <div className="colours" id="colours" />
          <div className="grid" id="grid" role="tabpanel" />
        </section>
      </div>

      <div className="modal" id="modal" hidden>
        <div className="card" role="dialog" aria-modal="true" aria-label="Coord card">
          {/* eslint-disable-next-line @next/next/no-img-element -- a generated data URL */}
          <img id="cardImg" alt="Coord card showing the doll and the list of pieces she is wearing" />
          <p>Press and hold the picture to save it.</p>
          <button className="btn" id="closeModal">Close</button>
        </div>
      </div>
    </>
  );
}
