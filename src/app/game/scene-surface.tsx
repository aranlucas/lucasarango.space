import { Component, type ReactNode, useState } from "react";
import WebGL from "three/examples/jsm/capabilities/WebGL.js";

import { label, TILES } from "./hunt";
import type { Hunt } from "./use-hunt";
import styles from "./game.module.css";

type Props = { hunt: Hunt };

function SimpleBoard({ hunt }: Props) {
  return (
    <div className={styles.simple}>
      {TILES.map((tile) => (
        <button
          key={tile}
          type="button"
          aria-label={`Dig ${label(tile)}`}
          data-sparkle={hunt.hidden.slice(0, 2).includes(tile)}
          aria-current={hunt.tile === tile}
          onClick={() => {
            hunt.dig(tile);
          }}
        >
          {hunt.dug.includes(tile) ? "·" : label(tile)}
        </button>
      ))}
    </div>
  );
}

type BoundaryProps = { children: ReactNode; fallback: ReactNode };

class SceneBoundary extends Component<BoundaryProps> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type SurfaceProps = Props & { children: ReactNode; ready: boolean };

export function SceneSurface({ hunt, ready, children }: SurfaceProps) {
  const [supported] = useState(() => WebGL.isWebGL2Available());

  if (!supported) {
    return <SimpleBoard hunt={hunt} />;
  }

  return (
    <SceneBoundary fallback={<SimpleBoard hunt={hunt} />}>
      {!ready && (
        <p role="status" className={styles.loading}>
          Preparing the island…
        </p>
      )}
      {children}
    </SceneBoundary>
  );
}
