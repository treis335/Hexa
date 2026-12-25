"use client";

import { Suspense, useCallback, useState } from "react";
import WorldScene from "./world-scene";

type MoveKey = "left" | "right" | "forward" | "back";

export default function WorldExperience() {
  const [cameraMode, setCameraMode] = useState<"third" | "first">("third");
  const [discovered, setDiscovered] = useState(false);
  const setMove = useCallback((key: MoveKey, pressed: boolean) => {
    (window as Window & { __hexaMove?: (key: string, value: boolean) => void }).__hexaMove?.(key, pressed);
  }, []);

  const controls: { key: MoveKey; label: string; symbol: string }[] = [
    { key: "left", label: "Move left", symbol: "←" },
    { key: "forward", label: "Move forward", symbol: "↑" },
    { key: "back", label: "Move backward", symbol: "↓" },
    { key: "right", label: "Move right", symbol: "→" },
  ];

  return <>
    <div className="world-canvas">
      <Suspense fallback={null}><WorldScene cameraMode={cameraMode} onDiscover={() => setDiscovered(true)} /></Suspense>
    </div>
    <div className="hud">
      <header className="topbar">
        <div>
          <div className="brand">HE<span>X</span>A</div>
          <div className="eyebrow">A world waiting to be found</div>
        </div>
        <div className="world-chip"><span className="status-dot" /> Earth / 001</div>
      </header>

      {discovered && <div className="discovery-toast" role="status"><span>✦</span><div><strong>Relic discovered</strong><small>Ancient light · Earth / 001</small></div></div>}

      <section className="hero-copy">
        <div className="eyebrow">The first world</div>
        <h1>Find your<br />own way.</h1>
        <p>Explore the wild. Discover what others missed. Make this world yours.</p>
      </section>

      <footer className="bottom-hud">
        <div className="hint">WASD / ↑↓←→ &nbsp; Move &nbsp; · &nbsp; SPACE &nbsp; Jump</div>
        <div className="mobile-controls" aria-label="Touch movement controls">
          {controls.map(({ key, label, symbol }) => (
            <button
              key={key}
              type="button"
              aria-label={label}
              onPointerDown={(event) => {
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                setMove(key, true);
              }}
              onPointerUp={() => setMove(key, false)}
              onPointerCancel={() => setMove(key, false)}
              onLostPointerCapture={() => setMove(key, false)}
              onContextMenu={(event) => event.preventDefault()}
            >
              {symbol}
            </button>
          ))}
          <button type="button" className="jump-control" aria-label="Jump" onPointerDown={(event) => { event.preventDefault(); (window as Window & { __hexaJump?: () => void }).__hexaJump?.(); }}>✦</button>
          <button type="button" className="interact-control" aria-label="Interact" onClick={() => (window as Window & { __hexaInteract?: () => void }).__hexaInteract?.()}>E</button>
        </div>
        <button className="mode-toggle" type="button" onClick={() => setCameraMode((v) => v === "third" ? "first" : "third")}>
          {cameraMode === "third" ? "◉ THIRD PERSON" : "◎ FIRST PERSON"}
        </button>
      </footer>
    </div>
  </>;
}
