"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PixelIcon from "@/components/pixel-icon";

// Add a piece: photo → kind of piece → name → make it pixel (one Gemini call,
// about $0.07) → see it on the doll → add it to her closet or try again.

const KINDS = [
  { slot: "dress", icon: "dress", label: "Dress or skirt" },
  { slot: "top", icon: "top", label: "Blouse or top" },
  { slot: "legs", icon: "sock", label: "Socks or tights" },
  { slot: "shoes", icon: "shoe", label: "Shoes" },
  { slot: "head", icon: "bow", label: "Head bow or headwear" },
  { slot: "bag", icon: "bag", label: "Bag" },
];

type Budget = { spent: number; cap: number; perConversion: number; canConvert: boolean };
type Result = { layers: Record<string, string>; preview: string };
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

export default function AddPiece() {
  const router = useRouter();
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [slot, setSlot] = useState("");
  const [name, setName] = useState("");
  const [budget, setBudget] = useState<Budget | null>(null);
  const [phase, setPhase] = useState<"form" | "working" | "result" | "saving">("form");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/budget").then(async r => {
      const d = await r.json();
      if (r.ok) setBudget(d); else setError(d.error);
    }).catch(() => setError("Couldn't check this month's spending."));
  }, []);

  async function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const small = await shrink(file);
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhoto(small);
    setPhotoUrl(URL.createObjectURL(small));
  }

  async function makePixel() {
    if (!photo || !slot) return;
    setPhase("working");
    setError("");
    const form = new FormData();
    form.append("photo", photo, "photo.jpg");
    form.append("slot", slot);
    const res = await fetch("/api/convert", { method: "POST", body: form }).catch(() => null);
    const d = res ? await res.json().catch(() => ({})) : {};
    if (typeof d.spent === "number" && budget) setBudget({ ...budget, spent: d.spent, canConvert: d.spent + budget.perConversion <= budget.cap });
    if (!res || !res.ok) {
      setError(d.error ?? "The connection dropped. Check your signal and try again.");
      setPhase(result ? "result" : "form");
      return;
    }
    setResult({ layers: d.layers, preview: d.preview });
    setPhase("result");
  }

  async function save() {
    if (!result) return;
    setPhase("saving");
    setError("");
    const res = await fetch("/api/items", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, slot, layers: result.layers }) });
    if (res.ok) return router.push("/closet");
    setError((await res.json().catch(() => ({}))).error ?? "Couldn't save. Try again.");
    setPhase("result");
  }

  function startOver() {
    setResult(null); setPhoto(null); setPhotoUrl(""); setSlot(""); setName(""); setError(""); setPhase("form");
  }

  const kind = KINDS.find(k => k.slot === slot);
  const ready = !!photo && !!slot && !!name.trim() && !!budget?.canConvert;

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
          <p>Drawing it in pixels…<br />This takes about 20 seconds.</p>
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
            <button className="btn" onClick={makePixel} disabled={phase === "saving" || !budget?.canConvert}>Try again · {money(budget?.perConversion ?? 0.07)}</button>
          </div>
          <button className="btn" onClick={startOver} disabled={phase === "saving"}>Start over</button>
        </section>
      )}

      {phase === "form" && (
        <>
          <section className="panel frame">
            <h2>1. Photo</h2>
            <label className="photo-pick">
              <input type="file" accept="image/*" onChange={pickPhoto} />
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of her photo */}
              {photoUrl ? <img src={photoUrl} alt="The photo you picked" /> : <PixelIcon name="camera" size={40} />}
              <span>{photoUrl ? "Tap to choose a different photo" : "Take or choose a photo"}</span>
            </label>
          </section>

          <section className="panel frame">
            <h2>2. What is it?</h2>
            <div className="types" role="group" aria-label="Kind of piece">
              {KINDS.map(k => (
                <button key={k.slot} className="type" aria-pressed={slot === k.slot} aria-label={k.label} title={k.label} onClick={() => setSlot(k.slot)}>
                  <PixelIcon name={k.icon} size={26} />
                </button>
              ))}
            </div>
            <p className="type-name">{kind ? kind.label : "Tap the one that fits"}</p>
          </section>

          <section className="panel frame">
            <h2><label htmlFor="name">3. Name</label></h2>
            <input id="name" className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Bunny print JSK" maxLength={60} />
          </section>

          <section className="panel frame">
            {budget && (
              <div className="budget">
                <span>This month: {money(budget.spent)} of {money(budget.cap)} used</span>
                <div className="meter" aria-hidden="true"><span style={{ width: `${Math.min(100, (budget.spent / budget.cap) * 100)}%` }} /></div>
              </div>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn primary" onClick={makePixel} disabled={!ready}>
              Make it pixel · {money(budget?.perConversion ?? 0.07)}
            </button>
            {budget && !budget.canConvert && <p className="error">This month&apos;s {money(budget.cap)} is used up. It resets on the 1st.</p>}
          </section>
        </>
      )}
    </main>
  );
}
