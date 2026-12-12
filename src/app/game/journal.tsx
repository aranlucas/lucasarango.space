import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Code,
  GraduationCap,
  LockKeyhole,
  RotateCcw,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";

import type { Discovery } from "./hunt";
import type { Hunt, Panel } from "./use-hunt";
import styles from "./game.module.css";

const icons = { Role: BriefcaseBusiness, Project: Code, Education: GraduationCap };

type EntryProps = { hunt: Hunt; panel: number; finds: Discovery[] };

function Entry({ hunt, panel, finds }: EntryProps) {
  const item = finds[panel];
  const Icon = icons[item.kind];
  const nearby = hunt.found.filter((i) => i !== panel && hunt.buried[i] === hunt.buried[panel]);

  return (
    <>
      <p className={styles.category}>
        <Icon />
        {item.kind} {item.date !== undefined && ` · ${item.date}`}
      </p>
      <h2 id="journal-heading">{item.name}</h2>
      <strong>{item.detail}</strong>
      {item.notes.length > 0 && <p>{item.notes[0]}</p>}
      {item.notes.length > 1 && (
        <details>
          <summary>More highlights</summary>
          {item.notes.slice(1).map((note) => (
            <p key={note}>{note}</p>
          ))}
        </details>
      )}
      {item.url !== undefined && (
        <a className={styles.button} target="_blank" rel="noreferrer" href={item.url}>
          Visit project <ArrowUpRight />
        </a>
      )}
      {nearby.length > 0 && (
        <ul>
          {nearby.map((index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() => {
                  hunt.setPanel(index);
                }}
              >
                <BookOpen />
                Also here · {finds[index].name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Guide() {
  return (
    <>
      <h2 id="journal-heading">How to play</h2>
      <p>
        Dig up the roles, education and projects buried on the island. A sparkle marks a sure find.
      </p>
      <p>
        Click or tap a soil block to dig. You can also move with the arrow keys or WASD and press
        Space to dig.
      </p>
      <p>
        Tap Hint or press H to show or hide directions. Follow the gold arrow to the nearest find.
        Empty holes turn hints on, and each discovery points you to the next one.
      </p>
      <p>Open the journal to read your finds again. Take your time!</p>
    </>
  );
}

type Props = { hunt: Hunt; panel: Panel; finds: Discovery[] };

function Index({ hunt, finds }: Omit<Props, "panel">) {
  return (
    <>
      <h2 id="journal-heading">{hunt.complete ? "Island complete!" : "Field journal"}</h2>
      <p>
        {hunt.found.length} of {finds.length} discoveries
      </p>
      <ol>
        {finds.map((item, i) => {
          const unlocked = hunt.found.includes(i);
          const Icon = unlocked ? icons[item.kind] : LockKeyhole;

          return (
            <li key={`${item.kind}-${item.name}-${item.date ?? item.detail}`}>
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  hunt.setPanel(i);
                }}
              >
                <Icon />
                <span>
                  {unlocked ? item.name : item.kind}
                  {unlocked && item.date !== undefined && <small>{item.date}</small>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {hunt.complete && (
        <button type="button" className={styles.button} onClick={hunt.restart}>
          <RotateCcw />
          Play again
        </button>
      )}
    </>
  );
}

export function Journal({ hunt, panel, finds }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current;
    element?.showModal();

    return () => {
      element?.close();
    };
  }, []);

  const close = () => {
    hunt.setPanel(null);
  };

  return (
    <dialog className={styles.journal} aria-labelledby="journal-heading" ref={ref} onCancel={close}>
      <button type="button" className={styles.close} aria-label="Close" onClick={close}>
        <X />
      </button>
      {panel === "help" && <Guide />}
      {panel === "journal" && <Index hunt={hunt} finds={finds} />}
      {panel !== "help" && panel !== "journal" && <Entry hunt={hunt} panel={panel} finds={finds} />}
      <div className={styles.actions}>
        {panel !== "help" && panel !== "journal" && (
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              hunt.setPanel("journal");
            }}
          >
            <BookOpen />
            Journal
          </button>
        )}
        <button type="button" className={styles.dig} onClick={close}>
          {hunt.complete ? "Back to island" : "Keep digging"}
        </button>
      </div>
    </dialog>
  );
}
