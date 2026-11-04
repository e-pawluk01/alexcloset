"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PixelIcon from "@/components/pixel-icon";

// The title screen. The password is asked for once per device; after that
// it's just a Start button.
export default function TitleScreen({ unlocked }: { unlocked: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function start(e: React.FormEvent) {
    e.preventDefault();
    if (unlocked) return router.push("/closet");
    setBusy(true);
    setError("");
    const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (res.ok) return router.push("/closet");
    setError((await res.json().catch(() => ({}))).error ?? "Something went wrong. Try again.");
    setBusy(false);
  }

  return (
    <main className="title-screen">
      <div className="title-card frame">
        <PixelIcon name="bunny" size={66} />
        <h1>Alex&apos;s Closet</h1>
        <form onSubmit={start}>
          {!unlocked && (
            <>
              <label htmlFor="password">Password</label>
              <input id="password" className="input" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
            </>
          )}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn primary" disabled={busy}>
            <span className={busy ? "" : "press"}>{busy ? "Opening…" : "♡ Start ♡"}</span>
          </button>
        </form>
      </div>
    </main>
  );
}
