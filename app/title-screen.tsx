"use client";

import { useState } from "react";
import TitleLogo from "@/components/title-logo";

// The start screen. The password is asked for once per device; after that
// it's just a Start button.
export default function TitleScreen({ unlocked, onStart }: { unlocked: boolean; onStart: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function start(e: React.FormEvent) {
    e.preventDefault();
    if (unlocked) return onStart();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      if (res.ok) return onStart();
      setError((await res.json().catch(() => ({}))).error ?? "Something went wrong. Try again.");
    } catch {
      setError("No connection. Try again.");
    }
    setBusy(false);
  }

  return (
    <div className="bz-title">
      <h1><TitleLogo /></h1>
      <form onSubmit={start}>
        {!unlocked && (
          <label>Password
            <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="bz-slab" disabled={busy}><span>{busy ? "Opening…" : "Start"}</span></button>
      </form>
    </div>
  );
}
