"use client";

import { Suspense, useState } from "react";
import WorldScene from "./world-scene";

export default function WorldExperience() {
  const [cameraMode, setCameraMode] = useState<"third" | "first">("third");
  return <>
    <div className="world-canvas">
      <Suspense fallback={null}><WorldScene cameraMode={cameraMode} /></Suspense>
    </div>
    <div className="hud">
      <header className="topbar">
        <div><div className="brand">HE<span>X</span>A</div><div className="eyebrow">A world waiting to be found</div></div>
        <div className="world-chip">◉ &nbsp; Earth / 001</div>
      </header>
      <section className="hero-copy">
        <div className="eyebrow">The first world</div>
        <h1>Find your<br/>own way.</h1>
        <p>Explore the wild. Discover what others missed. Make this world yours.</p>
      </section>
      <footer className="bottom-hud">
        <div className="hint">WASD / ↑↓←→ &nbsp; Move &nbsp; · &nbsp; SPACE &nbsp; Jump</div>
        <div className="mobile-controls" aria-label="Touch movement controls">
          <button aria-label="Move left" onPointerDown={(e)=>{(window as any).__hexaMove?.("left",true)}} onPointerUp={()=>{(window as any).__hexaMove?.("left",false)}}>←</button>
          <button aria-label="Move forward" onPointerDown={()=>{(window as any).__hexaMove?.("forward",true)}} onPointerUp={()=>{(window as any).__hexaMove?.("forward",false)}}>↑</button>
          <button aria-label="Move backward" onPointerDown={()=>{(window as any).__hexaMove?.("back",true)}} onPointerUp={()=>{(window as any).__hexaMove?.("back",false)}}>↓</button>
          <button aria-label="Move right" onPointerDown={()=>{(window as any).__hexaMove?.("right",true)}} onPointerUp={()=>{(window as any).__hexaMove?.("right",false)}}>→</button>
        </div>
        <button className="mode-toggle" onClick={()=>setCameraMode(v=>v==="third"?"first":"third")}>{cameraMode==="third"?"◉ THIRD PERSON":"◎ FIRST PERSON"}</button>
      </footer>
    </div>
  </>;
}
