"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PixelIcon from "@/components/pixel-icon";
import { buildSpritePrompt } from "@/lib/spec.mjs";

// Add a piece: kind of piece → a pixel drawing of it → name → see it on the
// doll → add it to her closet. The drawing comes either from the free Gemini
// app (she pastes our instructions there and uploads the result) or from
// this site asking Gemini directly (about $0.07).

const KINDS = [
  { slot: "dress", icon: "dress", label: "Dress or skirt" },
  { slot: "top", icon: "top", label: "Blouse or top" },
  { slot: "legs", icon: "sock", label: "Socks or tights" },
  { slot: "shoes", icon: "shoe", label: "Shoes" },
  { slot: "head", icon: "bow", label: "Head bow or headwear" },
  { slot: "bag", icon: "bag", label: "Bag" },
];

type Budget = { spent: number; cap: number; perConversion: number; canConvert: boolean };
type Result = { layers: Record<string, string>; preview: string; drawing: string };
const money = (n: number) => `$${n.toFixed(2)}`;

// Phone photos are big; send a 1280 px JPEG instead (the server shrinks it
// further before Gemini sees it).
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
    cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height);
    return await new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no()), "image/jpeg", 0.88));
  } catch {
    return file;
  }
}

// Drawings from the Gemini app can be large. Shrink big ones to 1400 px
// without smoothing, so the pixel-art blocks stay crisp.
async function shrinkDrawing(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    if (s === 1) return file;
    const cv = document.createElement("canvas");
    cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
    const g = cv.getContext("2d")!;
    g.imageSmoothingEnabled = false;
    g.drawImage(bmp, 0, 0, cv.width, cv.height);
    return await new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no()), "image/png"));
  } catch {
    return file;
  }
}

export default function AddPiece() {
  const router = useRouter();
  // "here": the site asks Gemini (about $0.07). "app": she makes the drawing in
  // the free Gemini app and uploads it, and the site only fits it (free).
  const [mode, setMode] = useState<"here" | "app">("app");
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [slot, setSlot] = useState("");
  const [name, setName] = useState("");
  const [budget, setBudget] = useState<Budget | null>(null);
  const [phase, setPhase] = useState<"form" | "working" | "result" | "saving">("form");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/budget").then(async r => {
      const d = await r.json();
      if (r.ok) setBudget(d); else setError(d.error);
    }).catch(() => setError("Couldn't check this month's spending."));
  }, []);

  async function pickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // Photos get shrunk before upload; Gemini's drawings are sent as they are,
    // since shrinking would blur their pixels.
    const picked = mode === "here" ? await shrink(file) : await shrinkDrawing(file);
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhoto(picked);
    setPhotoUrl(URL.createObjectURL(picked));
  }

  function switchMode(m: "here" | "app") {
    if (m === mode) return;
    setMode(m); setPhoto(null); setPhotoUrl(""); setError("");
  }

  async function copyPrompt() {
    if (!slot) return;
    try {
      await navigator.clipboard.writeText(buildSpritePrompt(slot));
      setCopied(true);
    } catch {
      setError("Couldn't copy. Open \"Show the instructions\" below and copy them by hand.");
    }
  }

  async function makePixel() {
    if (!photo || !slot) return;
    setPhase("working");
    setError("");
    const form = new FormData();
    form.append(mode === "here" ? "photo" : "drawing", photo, mode === "here" ? "photo.jpg" : "drawing");
    form.append("slot", slot);
    const res = await fetch("/api/convert", { method: "POST", body: form }).catch(() => null);
    const d = res ? await res.json().catch(() => ({})) : {};
    if (typeof d.spent === "number" && budget) setBudget({ ...budget, spent: d.spent, canConvert: d.spent + budget.perConversion <= budget.cap });
    if (!res || !res.ok) {
      setError(d.error ?? "The connection dropped. Check your signal and try again.");
      setPhase("form");
      return;
    }
    setResult({ layers: d.layers, preview: d.preview, drawing: d.drawing });
    setPhase("result");
  }

  async function save() {
    if (!result) return;
    setPhase("saving");
    setError("");
    const res = await fetch("/api/items", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, slot, layers: result.layers, drawing: result.drawing }) });
    if (res.ok) return router.push("/closet");
    setError((await res.json().catch(() => ({}))).error ?? "Couldn't save. Try again.");
    setPhase("result");
  }

  function tryAgain() {
    setResult(null); setError(""); setPhase("form");
    if (mode === "app") { setPhoto(null); setPhotoUrl(""); }
  }

  function startOver() {
    setResult(null); setPhoto(null); setPhotoUrl(""); setSlot(""); setName(""); setError(""); setCopied(false); setPhase("form");
  }

  const kind = KINDS.find(k => k.slot === slot);
  const ready = !!photo && !!slot && !!name.trim() && (mode === "app" || !!budget?.canConvert);

  return (
    <main className="add">
      <header className="top">
        <div className="brand">
          <a className="ibtn" href="/closet" aria-label="Back to the closet" title="Back to the closet"><PixelIcon name="back" size={24} /></a>
          <h1>Add a piece</h1>
        </div>
      </header>

      {phase === "working" && (
        <section className="panel frame working" aria-live="polite">
          <span className="hop"><PixelIcon name="bunny" size={48} /></span>
          <p>{mode === "here" ? <>Drawing it in pixels…<br />This takes about 20 seconds.</> : "Fitting it to her…"}</p>
        </section>
      )}

      {(phase === "result" || phase === "saving") && result && (
        <section className="panel frame result">
          <h2>{name.trim()}</h2>
          {/* eslint-disable-next-line @next/next/no-img-element -- a generated data URL */}
          <img src={result.preview} alt={`The doll wearing ${name.trim()}`} />
          {error && <p className="error" role="alert">{error}</p>}
          <div className="actions-row">
            <button className="btn primary" onClick={save} disabled={phase === "saving"}>{phase === "saving" ? "Saving…" : "Add to her closet"}</button>
            <button className="btn" onClick={tryAgain} disabled={phase === "saving"}>{mode === "here" ? "Try again" : "Use another drawing"}</button>
          </div>
          <button className="btn" onClick={startOver} disabled={phase === "saving"}>Start over</button>
        </section>
      )}

      {phase === "form" && (
        <>
          <section className="panel frame">
            <h2>Who draws it?</h2>
            <div className="modes" role="group" aria-label="Who draws it">
              <button className="mode" aria-pressed={mode === "app"} onClick={() => switchMode("app")}><b>Gemini app</b><span>Free</span></button>
              <button className="mode" aria-pressed={mode === "here"} onClick={() => switchMode("here")}><b>This site</b><span>{money(budget?.perConversion ?? 0.07)} each</span></button>
            </div>
          </section>

          <section className="panel frame">
            <h2>1. What is it?</h2>
            <div className="types" role="group" aria-label="Kind of piece">
              {KINDS.map(k => (
                <button key={k.slot} className="type" aria-pressed={slot === k.slot} aria-label={k.label} title={k.label} onClick={() => { setSlot(k.slot); setCopied(false); }}>
                  <PixelIcon name={k.icon} size={26} />
                </button>
              ))}
            </div>
            <p className={kind ? "type-name chosen" : "type-name"}>{kind ? kind.label : "Tap the one that fits"}</p>
          </section>

          {mode === "app" ? (
            <section className="panel frame">
              <h2>2. Make it in the Gemini app</h2>
              <ol className="steps">
                <li>Copy the instructions.</li>
                <li>In the Gemini app, attach the photo of the piece and paste them.</li>
                <li>Save the picture Gemini makes, then choose it below.</li>
              </ol>
              <button className="btn" onClick={copyPrompt} disabled={!slot}>{!slot ? "Pick what it is first" : copied ? "Copied ♡" : "Copy the instructions"}</button>
              {slot && (
                <details className="prompt">
                  <summary>Show the instructions</summary>
                  <textarea readOnly value={buildSpritePrompt(slot)} rows={8} aria-label="Instructions for Gemini" />
                </details>
              )}
              <label className="photo-pick">
                <input type="file" accept="image/*" onChange={pickImage} />
                {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of the drawing */}
                {photoUrl ? <img src={photoUrl} alt="The drawing you picked" /> : <PixelIcon name="scene" size={40} />}
                <span>{photoUrl ? "Tap to choose a different picture" : "Choose Gemini's picture"}</span>
              </label>
            </section>
          ) : (
            <section className="panel frame">
              <h2>2. Photo</h2>
              <label className="photo-pick">
                <input type="file" accept="image/*" onChange={pickImage} />
                {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of her photo */}
                {photoUrl ? <img src={photoUrl} alt="The photo you picked" /> : <PixelIcon name="camera" size={40} />}
                <span>{photoUrl ? "Tap to choose a different photo" : "Take or choose a photo"}</span>
              </label>
            </section>
          )}

          <section className="panel frame">
            <h2><label htmlFor="name">3. Name</label></h2>
            <input id="name" className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Bunny print JSK" maxLength={60} />
          </section>

          <section className="panel frame">
            {mode === "here" && budget && (
              <div className="budget">
                <span>This month: {money(budget.spent)} of {money(budget.cap)} used</span>
                <div className="meter" aria-hidden="true"><span style={{ width: `${Math.min(100, (budget.spent / budget.cap) * 100)}%` }} /></div>
              </div>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn primary" onClick={makePixel} disabled={!ready}>
              {mode === "here" ? `Make it pixel · ${money(budget?.perConversion ?? 0.07)}` : "Fit it to her · free"}
            </button>
            {mode === "here" && budget && !budget.canConvert && <p className="error">This month&apos;s {money(budget.cap)} is used up. It resets on the 1st.</p>}
          </section>
        </>
      )}
    </main>
  );
}
