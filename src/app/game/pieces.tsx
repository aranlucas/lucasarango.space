import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import {
  BufferGeometry,
  type Group,
  Mesh,
  MeshLambertMaterial,
  MeshBasicMaterial,
  type Object3D,
} from "three";

import { TILES } from "./hunt";
import { pitch, yaw, xOf, zOf } from "./positions";
import type { Hunt } from "./use-hunt";

type GlintProps = { parts: Parts; tiles: number[]; still: boolean };

type DebrisProps = { parts: Parts; tile: number };

export type BoardProps = { hunt: Hunt; parts: Parts; still: boolean };

type ModelProps = { parts: Parts; name: string; lit?: boolean };

type Parts = Record<string, Object3D>;

const earth = new MeshLambertMaterial({ vertexColors: true });

const bright = new MeshBasicMaterial({ vertexColors: true });

export function Model({ parts, name, lit = true }: ModelProps) {
  const model = parts[name];

  if (!(model instanceof Mesh) || !(model.geometry instanceof BufferGeometry)) {
    throw new TypeError(`Missing piece: ${name}`);
  }

  return (
    <mesh
      geometry={model.geometry}
      position={model.position}
      scale={model.scale}
      material={lit ? earth : bright}
      castShadow={lit}
      receiveShadow={lit}
      dispose={null}
    />
  );
}

export function Miner({ hunt, parts, still }: BoardProps) {
  const actor = useRef<Group>(null);
  const tool = useRef<Group>(null);
  const start = useRef({ time: 0, tile: hunt.tile, digging: false });
  const target = hunt.tile;
  const lowered = hunt.dug.includes(target);
  const y = lowered ? -0.28 : 0.025;

  useFrame(({ clock }, delta) => {
    const body = actor.current;
    const pick = tool.current;

    if (!body || !pick) {
      return;
    }

    if (start.current.tile !== target || start.current.digging !== hunt.digging) {
      start.current = { time: performance.now(), tile: target, digging: hunt.digging };
    }

    const age = (performance.now() - start.current.time) / 1000;
    const t = still ? 1 : Math.min(age / 0.23, 1);

    const strike =
      hunt.digging && !still ? Math.sin(Math.PI * Math.min(1, Math.max(0, age - 0.22) / 0.27)) : 0;

    const ease = still || t === 1 ? 1 : 1 - Math.exp(-delta * 21);
    body.position.x += (xOf(target) - body.position.x) * ease;
    body.position.z += (zOf(target) - body.position.z) * ease;
    body.position.y =
      y + 0.29 * Math.sin(t * Math.PI) + (still ? 0 : 0.014 * Math.sin(clock.elapsedTime * 3));
    body.rotation.x = 0.23 * strike;
    pick.rotation.x = 2.15 * strike - 0.14;
  });

  return (
    <group ref={actor} rotation-y={yaw - 0.19}>
      <Model parts={parts} name="Miner" />
      <group ref={tool} position={[0.424, 0.48, 0.15]}>
        <Model parts={parts} name="Pick" />
      </group>
    </group>
  );
}

export function Debris({ parts, tile }: DebrisProps) {
  const dust = useRef<Group>(null);
  const birth = useRef(0);
  useFrame(({ clock }) => {
    if (!dust.current) {
      return;
    }

    if (!birth.current) {
      birth.current = clock.elapsedTime;
    }

    const t = (clock.elapsedTime - birth.current) * 1.85;
    dust.current.visible = t < 1;

    if (t >= 1) {
      return;
    }

    for (const [i, chip] of dust.current.children.entries()) {
      const angle = i * 2.4;
      const spread = t * (0.65 + (i % 3) * 0.19);
      chip.position.set(
        Math.sin(angle) * spread,
        (3.8 + (i % 4) * 0.44) * t * (1 - t),
        Math.cos(angle) * spread,
      );
      chip.rotation.set(t * 7, angle, t * 5);
      chip.scale.setScalar(0.15 * (1 - t));
    }
  });

  return (
    <group ref={dust} position={[xOf(tile), 0, zOf(tile)]}>
      {TILES.slice(0, 13).map((i) => (
        <group key={i} scale={0}>
          <Model name={`Soil${i % 5}`} parts={parts} />
        </group>
      ))}
    </group>
  );
}

export function Glints({ parts, tiles, still }: GlintProps) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!group.current || still) {
      return;
    }

    for (const [i, star] of group.current.children.entries()) {
      const wave = Math.sin(clock.elapsedTime * 3 + i * 2);
      star.position.y = 0.21 + 0.035 * wave;
      star.scale.setScalar(1 + 0.18 * wave);
    }
  });

  return (
    <group ref={group}>
      {tiles.map((tile) => (
        <group
          key={tile}
          position={[xOf(tile), 0.21, zOf(tile) + 0.14]}
          rotation={[-pitch, yaw, 0, "YXZ"]}
        >
          <Model parts={parts} name="Glint" lit={false} />
        </group>
      ))}
    </group>
  );
}
