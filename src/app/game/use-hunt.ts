import { useEffect, useEffectEvent, useRef, useState } from "react";

import { FIRST_MAP, newMap, START, step } from "./hunt";

export type Panel = "journal" | "help" | number;

type Direction = [number, number];

const keys = new Map<string, Direction>([
  ["ArrowUp", [0, -1]],
  ["KeyW", [0, -1]],
  ["ArrowDown", [0, 1]],
  ["KeyS", [0, 1]],
  ["ArrowLeft", [-1, 0]],
  ["KeyA", [-1, 0]],
  ["ArrowRight", [1, 0]],
  ["KeyD", [1, 0]],
]);

function useSounds() {
  const player = useRef<AudioContext | null>(null);
  const [muted, setMuted] = useState(false);
  useEffect(
    () => () => {
      player.current?.close().catch(() => {});
      player.current = null;
    },
    [],
  );

  function sound(notes: number[]) {
    if (muted || typeof AudioContext === "undefined") {
      return;
    }

    const audio = (player.current ??= new AudioContext());

    if (audio.state === "suspended") {
      audio.resume().catch(() => {});
    }

    for (const [i, hz] of notes.entries()) {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      const start = audio.currentTime + i * 0.084;
      tone.type = "triangle";
      tone.frequency.value = hz;
      volume.gain.setValueAtTime(0.095, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.23);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + 0.25);
    }
  }

  return {
    muted,
    toggle: () => {
      setMuted(!muted);
    },
    sound,
  };
}

type Input = {
  tile: number;
  panel: Panel | null;
  move: (dx: number, dy: number) => void;
  dig: (target: number) => void;
  toggleHint: () => void;
};

function useKeys({ tile, panel, move, dig, toggleHint }: Input) {
  const keydown = useEffectEvent((event: KeyboardEvent) => {
    if (panel !== null || event.altKey || event.metaKey || event.ctrlKey) {
      return;
    }

    const direction = keys.get(event.code);

    if (direction) {
      event.preventDefault();

      if (event.target instanceof HTMLElement) {
        event.target.blur();
      }

      move(...direction);
    } else if (event.code === "KeyH" && !event.repeat) {
      toggleHint();
    } else if (
      event.code === "Space" &&
      !(event.target instanceof HTMLElement && event.target.closest("button,a"))
    ) {
      event.preventDefault();

      if (!event.repeat) {
        dig(tile);
      }
    }
  });

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      keydown(event);
    };

    window.addEventListener("keydown", handle);

    return () => {
      window.removeEventListener("keydown", handle);
    };
  }, []);
}

function useStrike(finish: (target: number) => void) {
  const [pending, setPending] = useState<number | null>(null);
  const land = useEffectEvent(finish);
  useEffect(() => {
    if (pending === null) {
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const timer = window.setTimeout(
      () => {
        setPending(null);
        land(pending);
      },
      reduced ? 30 : 490,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [pending]);

  return { digging: pending !== null, strike: setPending };
}

function useBoard(count: number) {
  const [layout, setLayout] = useState(FIRST_MAP);
  const [dug, setDug] = useState<number[]>([]);
  const [tile, setTile] = useState(START);
  const [hint, setHint] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  // Reuse squares for longer feeds, keeping a single hint marker per square.
  const buried = Array.from({ length: count }, (_, i) => layout[i % layout.length]);
  const hidden = layout.slice(0, count).filter((t) => !dug.includes(t));
  const found = buried.flatMap((t, i) => (dug.includes(t) ? [i] : []));

  function restart() {
    setLayout(newMap());
    setDug([]);
    setTile(START);
    setHint(false);
    setPanel(null);
  }

  function reveal(target: number) {
    const index = buried.indexOf(target);

    if (index >= 0) {
      setPanel(index);
    } else {
      setHint(true);
    }
  }

  const board = {
    tile,
    dug,
    found,
    hidden,
    buried,
    hint,
    panel,
    complete: hidden.length === 0,
    setHint,
    setPanel,
    restart,
  };

  return { board, setTile, setDug, reveal };
}

export function useHunt(count: number) {
  const { board, setTile, setDug, reveal } = useBoard(count);
  const { tile, panel, dug, setHint, hidden } = board;
  const { sound, muted, toggle } = useSounds();

  const { digging, strike } = useStrike((target) => {
    setDug((prev) => [...prev, target]);
    reveal(target);

    if (hidden.includes(target)) {
      sound(hidden.length === 1 ? [523, 659, 784, 1047, 1319] : [523, 659, 784]);
    }
  });

  function move(dx: number, dy: number) {
    if (!digging) {
      setTile((prev) => step(prev, dx, dy));
    }
  }

  function dig(target: number) {
    if (digging) {
      return;
    }

    setTile(target);

    if (dug.includes(target)) {
      reveal(target);

      return;
    }

    strike(target);
    sound([123, 82]);
  }

  function toggleHint() {
    if (!digging && !board.complete) {
      setHint(!board.hint);
    }
  }

  useKeys({ tile, panel, move, dig, toggleHint });

  return { ...board, digging, muted, toggle, dig, move, toggleHint };
}

export type Hunt = ReturnType<typeof useHunt>;
