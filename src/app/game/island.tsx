import { Canvas, type ThreeEvent, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { type Camera, OrthographicCamera } from "three";

import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

import { HEIGHT, row, TILES, WIDTH } from "./hunt";
import { type BoardProps, Miner, Debris, Glints, Model } from "./pieces";
import { pitch, yaw, xOf, zOf } from "./positions";
import type { Hunt } from "./use-hunt";
import { SceneSurface } from "./scene-surface";

type Props = { hunt: Hunt };

function tileAt(event: ThreeEvent<PointerEvent | MouseEvent>) {
  const x = Math.min(WIDTH - 1, Math.floor(event.point.x + WIDTH / 2));
  const y = Math.min(HEIGHT - 1, Math.floor(event.point.z + HEIGHT / 2));

  return y * WIDTH + x;
}

type TargetProps = Props & { setHover: (tile: number | null) => void };

function Target({ hunt, setHover }: TargetProps) {
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position-y={0.01}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse") {
          setHover(tileAt(event));
        }
      }}
      onPointerLeave={() => {
        setHover(null);
      }}
      onClick={(event) => {
        hunt.dig(tileAt(event));
      }}
    >
      <planeGeometry args={[WIDTH, HEIGHT]} />
      <meshBasicMaterial visible={false} />
    </mesh>
  );
}

function Board({ parts, hunt, still }: BoardProps) {
  const [hover, setHover] = useState<number | null>(null);

  const last = hunt.dug.at(-1);

  return (
    <>
      <Model parts={parts} name="Island" />
      {TILES.map((tile) => {
        const dug = hunt.dug.includes(tile);

        return (
          <group key={tile} position={[xOf(tile), 0, zOf(tile)]}>
            <Model parts={parts} name={dug ? "Pit" : `Soil${(tile * 3 + row(tile) * 2) % 5}`} />
            {dug && hunt.buried.includes(tile) && (
              <group position-y={-0.15}>
                <Model parts={parts} name="Jewel" />
              </group>
            )}
            {(tile === hunt.tile || tile === hover) && (
              <group position-y={0.026}>
                <Model parts={parts} name="Cursor" lit={false} />
              </group>
            )}
          </group>
        );
      })}
      <Glints parts={parts} tiles={hunt.hidden.slice(0, 2)} still={still} />
      <Miner parts={parts} hunt={hunt} still={still} />
      {last !== undefined && !still && <Debris parts={parts} key={last} tile={last} />}
      <Target hunt={hunt} setHover={setHover} />
    </>
  );
}

type LandscapeProps = Props & { onReady: () => void; still: boolean };

function frame(camera: Camera, zoom: number, height: number) {
  if (camera instanceof OrthographicCamera) {
    camera.zoom = zoom;
    camera.rotation.set(-pitch, yaw, 0, "YXZ");
    camera.position.set(0, (height * 0.046) / zoom, 22).applyQuaternion(camera.quaternion);
    camera.updateProjectionMatrix();
  }
}

function Sun() {
  return (
    <directionalLight
      position={[-5, 10, 4]}
      intensity={2.05}
      color="#fff4d8"
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-bias={-0.0004}
      shadow-normalBias={0.015}
      shadow-camera-left={-7}
      shadow-camera-right={7}
      shadow-camera-top={7}
      shadow-camera-bottom={-7}
    />
  );
}

function Landscape({ hunt, onReady, still }: LandscapeProps) {
  const { nodes } = useLoader(GLTFLoader, "/game/island.glb", (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });

  const { width, height } = useThree((state) => state.size);
  const zoom = Math.min(width / 11.2, height / (width < 761 && height > 610 ? 15.8 : 13.65));
  const get = useThree((state) => state.get);
  useLayoutEffect(() => {
    frame(get().camera, zoom, height);
    onReady();
  }, [get, zoom, height, onReady]);
  const side = width / zoom;
  const tall = height / zoom;

  return (
    <>
      <fog attach="fog" args={["#c7efff", 30, 61]} />
      <hemisphereLight args={["#fffaff", "#ffd2cb", 1.8]} />
      <Sun />
      {side > 15 && (
        <group rotation={[-pitch, yaw, 0, "YXZ"]}>
          <group
            position={[-side * 0.4, tall * 0.102, -29]}
            rotation={[pitch, -yaw, 0, "XYZ"]}
            scale={0.59}
          >
            <Model parts={nodes} name="Outcrop0" />
          </group>
          <group
            position={[side * 0.415, tall * 0.21, -31]}
            rotation={[pitch, -yaw, 0, "XYZ"]}
            scale={0.79}
          >
            <Model parts={nodes} name="Outcrop1" />
          </group>
        </group>
      )}
      <Board parts={nodes} hunt={hunt} still={still} />
    </>
  );
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);

  return () => {
    query.removeEventListener("change", onChange);
  };
}

export default function Island({ hunt }: Props) {
  const [ready, setReady] = useState(false);

  const still = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
  );

  return (
    <SceneSurface ready={ready} hunt={hunt}>
      <Canvas
        orthographic
        flat
        camera={{ near: 0.1, far: 80 }}
        shadows="percentage"
        dpr={[1, 2]}
        frameloop={still || hunt.panel !== null ? "demand" : "always"}
      >
        <Suspense fallback={null}>
          <Landscape
            hunt={hunt}
            still={still}
            onReady={() => {
              setReady(true);
            }}
          />
        </Suspense>
      </Canvas>
    </SceneSurface>
  );
}
