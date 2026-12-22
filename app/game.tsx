"use client";

import { useEffect, useRef, useState } from "react";
import PixelIcon from "@/components/pixel-icon";
import TitleLogo from "@/components/title-logo";
import { FIRST, HAIR, ITEMS, MIXES, SLOTS, byId, colourHex, colourName } from "@/lib/bizarre/catalog.js";
import TitleScreen from "./title-screen";
import "./bizarre.css";

// The whole game: one 3D stage, with the start screen and then the closet laid
// over it, so she never disappears between the two.

type Worn = { id: string; way?: string } | null;
type Outfit = { dress: Worn; head: Worn; socks: Worn; shoes: Worn; hair: { id: string; a: string; b: string; mix: number }; eyes: { id: string }; skin: number };
type Slot = "dress" | "hair" | "head" | "socks" | "shoes" | "eyes";
type Item = { id: string; slot: Slot; name: string; ways?: string[] };
type Stage = { wear(o: Outfit): void; resize(cover: number[]): void; pictures(i: Item[], o: Outfit): Record<string, string>; strike(i: number, quiet?: boolean): void; pose: number; count: number; changed(slot: string): void; face(): void; close(v: boolean): void; stand(v: boolean): void; sound(v: boolean): void; dispose(): void };

const items = ITEMS as Item[], find = byId as Record<string, Item>, hairs = HAIR as Record<string, string[]>;
const SKINS = [["Porcelain", "#f6d9c6"], ["Lilac", "#c9a9ee"], ["Mint", "#9fe3c4"], ["Frost", "#dcebff"]];
const POSES = ["Stand", "Reveal", "Accuse", "Swoon"];

function Swatch({ name, hex, on, pick }: { name: string; hex: string; on: boolean; pick: () => void }) {
  return <button type="button" className="bz-chip" style={{ background: hex }} aria-label={name} title={name} aria-pressed={on} onClick={pick} />;
}

export default function Game({ unlocked }: { unlocked: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null), deck = useRef<HTMLDivElement>(null), stage = useRef<Stage | null>(null);
  const [open, setOpen] = useState(false), [failed, setFailed] = useState(""), [ready, setReady] = useState(false);
  const [outfit, setOutfit] = useState<Outfit>(FIRST as Outfit), [slot, setSlot] = useState<Slot>("dress"), [pictures, setPictures] = useState<Record<string, string>>({});
  const [stand, setStand] = useState(true), [sound, setSound] = useState(true), [pose, setPose] = useState(2);
  const [folded, setFolded] = useState(false), [dyeing, setDyeing] = useState(false);

  useEffect(() => {
    let gone = false;
    import("@/lib/bizarre/stage.js").then(m => m.createStage(canvas.current!, FIRST, { pose: 2 })).then((s: Stage) => {
      if (gone) return s.dispose();
      stage.current = s; setPictures(s.pictures(items, FIRST as Outfit)); setReady(true);
    }).catch(() => { if (!gone) setFailed("The 3D picture couldn’t start. Try reloading the page."); });
    return () => { gone = true; stage.current?.dispose(); stage.current = null; };
  }, []);

  // Keep her in the part of the screen the controls leave free.
  useEffect(() => {
    if (!ready) return;
    const fit = () => { const d = deck.current; stage.current?.resize(!d ? [innerHeight * (innerWidth < 860 ? .3 : .06), 0] : d.offsetWidth < innerWidth * .7 ? [0, d.offsetWidth] : [d.offsetHeight + 14, 0]); };
    fit(); const watch = new ResizeObserver(fit); if (deck.current) watch.observe(deck.current); addEventListener("resize", fit);
    return () => { watch.disconnect(); removeEventListener("resize", fit); };
  }, [ready, open]);

  function change(next: Outfit, what: string) { setOutfit(next); stage.current?.wear(next); stage.current?.changed(what); }
  // The camera moves in for hair, headpieces and eyes, and back out for a pose.
  // Tapping the open tab again folds the tray away, to see all of her.
  function browse(s: Slot) {
    if (s === slot && innerWidth < 860) { setFolded(!folded); if (!folded) return stage.current?.close(false); } else setFolded(false);
    setSlot(s); setDyeing(false); stage.current?.close(s === "hair" || s === "head" || s === "eyes");
  }
  function strike(i: number) { setPose(i); stage.current?.close(false); stage.current?.face(); stage.current?.strike(i); }
  function choose(i: Item) {
    if (i.slot === "hair") return change({ ...outfit, hair: { ...outfit.hair, id: i.id } }, "hair");
    if (i.slot === "eyes") return change({ ...outfit, eyes: { id: i.id } }, "eyes");
    // Tapping what she has on takes it off.
    const off = outfit[i.slot]?.id === i.id; change({ ...outfit, [i.slot]: off ? null : { id: i.id, way: i.ways?.[0] } }, i.slot);
  }

  const worn = outfit[slot], item = worn ? find[worn.id] : null, way = worn && "way" in worn ? worn.way : undefined, { hair } = outfit;
  return (
    <main className="bz" data-open={open}>
      <canvas ref={canvas} role="img" aria-label="Alex as a low-poly 3D doll. Drag to spin her." />
      {failed && <p className="bz-fail" role="alert">{failed}</p>}
      {!open ? <TitleScreen unlocked={unlocked} onStart={() => { setOpen(true); strike(0); }} /> : <>
        <header>
          <h1><TitleLogo small /></h1>
          <div className="bz-side">
            <button className="bz-sq bz-pose" title="Next pose" aria-label={`Next pose. Now: ${POSES[pose]}`} onClick={() => strike((pose + 1) % POSES.length)}>Pose</button>
            <button className="bz-sq" aria-label="Her Stand" title="Her Stand" aria-pressed={stand} onClick={() => { setStand(!stand); stage.current?.stand(!stand); }}><PixelIcon name="bunny" size={24} /></button>
            <button className="bz-sq" aria-label="Sound" title="Sound" aria-pressed={sound} onClick={() => { setSound(!sound); stage.current?.sound(!sound); }}><PixelIcon name={sound ? "sound" : "mute"} size={24} /></button>
          </div>
        </header>
        <div className="bz-deck" ref={deck}><div className="bz-in">
          <div className="bz-tabs" role="tablist" aria-label="Closet">
            {SLOTS.map(s => <button key={s.id} role="tab" aria-selected={s.id === slot && !folded} aria-label={s.label} title={s.label} onClick={() => browse(s.id as Slot)}><PixelIcon name={s.icon} size={26} /></button>)}
          </div>
          {!folded && <>
            <div className="bz-bar">
              {dyeing ? <div className="bz-pick" role="group" aria-label="Colour style">{MIXES.map((m, i) => <button key={m} aria-pressed={hair.mix === i} onClick={() => change({ ...outfit, hair: { ...hair, mix: i } }, "hair")}><span>{m}</span></button>)}</div> : <b>{item?.name ?? "Nothing on"}</b>}
              {slot === "hair" && <div className="bz-pick"><button className="bz-swap" onClick={() => setDyeing(!dyeing)}><span>{dyeing ? "Styles" : "Colours"}</span></button></div>}
              {item?.ways && item.ways.length > 1 && <div className="bz-chips">{item.ways.map(w => <Swatch key={w} name={colourName(w)} hex={colourHex(w)} on={w === way} pick={() => change({ ...outfit, [slot]: { id: item.id, way: w } }, slot)} />)}</div>}
              {slot === "eyes" && <div className="bz-chips" role="group" aria-label="Skin">{SKINS.map(([name, hex], i) => <Swatch key={name} name={`${name} skin`} hex={hex} on={outfit.skin === i} pick={() => change({ ...outfit, skin: i }, "skin")} />)}</div>}
            </div>
            {dyeing ? <div className="bz-dye">
              {(["a", "b"] as const).slice(0, hair.mix ? 2 : 1).map(k => <div key={k} className="bz-row" role="group" aria-label={k === "a" ? "First colour" : "Second colour"}>{Object.entries(hairs).map(([id, [name, hex]]) => <Swatch key={id} name={name} hex={hex} on={hair[k] === id} pick={() => change({ ...outfit, hair: { ...hair, [k]: id } }, "hair")} />)}</div>)}
            </div> : <div className="bz-cards">
              {items.filter(i => i.slot === slot).map(i => <button key={i.id} aria-label={i.name} title={i.name} aria-pressed={worn?.id === i.id} onClick={() => choose(i)}>{pictures[i.id] && /* eslint-disable-next-line @next/next/no-img-element -- drawn on the spot, nothing to optimise */ <img src={pictures[i.id]} alt="" />}</button>)}
            </div>}
          </>}
        </div></div>
      </>}
    </main>
  );
}
