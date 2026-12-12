"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CircleHelp,
  Lightbulb,
  Pickaxe,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Suspense } from "react";

import { clue, type Discovery, label } from "./hunt";
import { type Hunt, useHunt } from "./use-hunt";
import { Journal } from "./journal";
import styles from "./game.module.css";

const Island = dynamic(() => import("./island"), { ssr: false, loading: Loading });

function Loading() {
  return (
    <p role="status" className={styles.loading}>
      Preparing the island…
    </p>
  );
}

function Sky() {
  return (
    <div className={styles.sky} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}

type ControlsProps = { hunt: Hunt };

function Tools({ hunt }: ControlsProps) {
  const Sound = hunt.muted ? VolumeX : Volume2;

  return (
    <div className={styles.tools}>
      <Link href="/resume" className={styles.button}>
        <ArrowLeft />
        Resume
      </Link>
      <button
        type="button"
        className={styles.button}
        aria-label={`Journal ${hunt.found.length}/${hunt.buried.length}`}
        onClick={() => {
          hunt.setPanel("journal");
        }}
        disabled={hunt.digging}
      >
        <BookOpen />
        <span>Journal</span> {hunt.found.length}/{hunt.buried.length}
      </button>
      <button
        type="button"
        className={styles.button}
        aria-label={hunt.muted ? "Turn sound on" : "Mute sound"}
        onClick={hunt.toggle}
      >
        <Sound />
      </button>
      <button
        type="button"
        className={styles.button}
        disabled={hunt.digging}
        aria-label="How to play"
        onClick={() => {
          hunt.setPanel("help");
        }}
      >
        <CircleHelp />
      </button>
    </div>
  );
}

const moves = [
  { Icon: ArrowLeft, name: "left", dx: -1, dy: 0 },
  { Icon: ArrowUp, name: "up", dx: 0, dy: -1 },
  { Icon: ArrowDown, name: "down", dx: 0, dy: 1 },
  { Icon: ArrowRight, name: "right", dx: 1, dy: 0 },
];

type MovementProps = ControlsProps & { next: string | null };

function Movement({ hunt, next }: MovementProps) {
  return (
    <div className={styles.moves}>
      {moves.map(({ Icon, name, dx, dy }) => (
        <button
          key={name}
          type="button"
          className={styles.button}
          aria-label={`Move ${name}`}
          data-next={name === next}
          onClick={() => {
            hunt.move(dx, dy);
          }}
        >
          <Icon />
        </button>
      ))}
      <span>Move</span>
    </div>
  );
}

type HintProps = ControlsProps & { text: string };

function Hint({ hunt, text }: HintProps) {
  return (
    <div role="status" className={styles.message}>
      <span className="sr-only">
        Square {label(hunt.tile)}. {hunt.dug.includes(hunt.tile) ? "Already dug." : ""}
      </span>
      {hunt.complete ? (
        <strong>{text}</strong>
      ) : hunt.hint ? (
        <>
          <Lightbulb />
          <strong>{hunt.buried.length - hunt.found.length} to find</strong>
          {text}
        </>
      ) : null}
    </div>
  );
}

function Controls({ hunt }: ControlsProps) {
  const tip = clue(hunt.tile, hunt.hidden);

  return (
    <div className={styles.controls}>
      <Hint hunt={hunt} text={tip.text} />
      <Movement hunt={hunt} next={hunt.hint ? tip.next : null} />
      <button
        type="button"
        className={styles.dig}
        onClick={() => {
          hunt.dig(hunt.tile);
        }}
      >
        <Pickaxe />
        Dig <kbd>Space</kbd>
      </button>
      <button
        type="button"
        className={styles.button}
        disabled={hunt.digging}
        aria-pressed={hunt.complete ? undefined : hunt.hint}
        aria-keyshortcuts={hunt.complete ? undefined : "H"}
        onClick={() => {
          if (hunt.complete) {
            hunt.setPanel("journal");
          } else {
            hunt.toggleHint();
          }
        }}
      >
        {hunt.complete ? (
          <>
            <BookOpen />
            Journal
          </>
        ) : (
          <>
            <Lightbulb />
            Hint <kbd aria-hidden="true">H</kbd>
          </>
        )}
      </button>
    </div>
  );
}

type GameProps = { name: string; finds: Discovery[] };

export function CareerDig({ name, finds }: GameProps) {
  return <Expedition key={JSON.stringify(finds)} name={name} finds={finds} />;
}

function Expedition({ name, finds }: GameProps) {
  const hunt = useHunt(finds.length);

  return (
    <div className={styles.game} data-game="">
      <Sky />
      <Tools hunt={hunt} />
      <div className={styles.title}>
        <h1>
          Career <span>Dig</span>
        </h1>
        <p>Unearth {name}’s résumé</p>
      </div>
      <div className={styles.scene}>
        <Suspense fallback={<Loading />}>
          <Island hunt={hunt} />
        </Suspense>
      </div>
      <Controls hunt={hunt} />
      {hunt.panel !== null && (
        <Journal key={hunt.panel} hunt={hunt} panel={hunt.panel} finds={finds} />
      )}
    </div>
  );
}
