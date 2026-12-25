"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Cloud, Environment, Float, Sky, Stars } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Props = { cameraMode: "third" | "first"; onDiscover: () => void };
type TreeData = { x: number; z: number; scale: number; tone: number };

function terrainHeight(x: number, z: number) {
  const d = Math.sqrt(x * x + z * z);
  const edge = 12.4 + Math.sin(Math.atan2(z, x) * 5) * 0.8 + Math.cos(Math.atan2(z, x) * 8) * 0.45;
  const coast = THREE.MathUtils.smoothstep(d, edge - 1.8, edge);
  const hills = Math.max(0, 1 - d / 13) * (
    Math.sin(x * 0.34 + z * 0.16) * 0.72 +
    Math.cos(z * 0.39 - x * 0.12) * 0.48 +
    Math.sin((x + z) * 0.2) * 0.35
  );
  return -0.22 + hills * (1 - coast) + Math.max(0, 1 - d / 13) * 0.32;
}

function IslandTerrain() {
  const geometry = useMemo(() => {
    const rings = 42, segments = 180, radius = 13.2;
    const positions: number[] = [], colors: number[] = [], indices: number[] = [];
    const color = new THREE.Color();
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      for (let s = 0; s <= segments; s++) {
        const a = (s / segments) * Math.PI * 2;
        const edge = radius + Math.sin(a * 5) * 0.8 + Math.cos(a * 8) * 0.45;
        const distance = t * edge;
        const x = Math.cos(a) * distance, z = Math.sin(a) * distance;
        const y = terrainHeight(x, z);
        positions.push(x, y, z);
        if (distance > edge - 1.5) color.set("#cbb58a");
        else if (y > 0.45) color.set("#8b9b78");
        else color.set("#62936d");
        const variation = 0.94 + (Math.sin(x * 3.1 + z * 1.7) * 0.025);
        colors.push(color.r * variation, color.g * variation, color.b * variation);
        if (r < rings && s < segments) {
          const i = r * (segments + 1) + s;
          indices.push(i, i + 1, i + segments + 1, i + 1, i + segments + 2, i + segments + 1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);
  return <mesh geometry={geometry} receiveShadow castShadow>
    <meshStandardMaterial vertexColors roughness={0.96} />
  </mesh>;
}

function Forest() {
  const trees = useMemo<TreeData[]>(() => Array.from({ length: 68 }, (_, i) => {
    const a = i * 2.399963, r = 4.2 + ((i * 37) % 71) / 10;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, scale: 0.68 + (i % 5) * 0.13, tone: i % 4 };
  }), []);
  return <group>{trees.map((tree, i) => {
    const y = terrainHeight(tree.x, tree.z);
    return <group key={i} position={[tree.x, y, tree.z]} scale={tree.scale}>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.2, 1.45, 7]} />
        <meshStandardMaterial color="#76513a" roughness={1} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <coneGeometry args={[0.88, 2.25, 7]} />
        <meshStandardMaterial color={["#28644d", "#347657", "#477f59", "#245b49"][tree.tone]} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 2.25, 0]} castShadow>
        <coneGeometry args={[0.58, 1.55, 7]} />
        <meshStandardMaterial color="#528b61" flatShading roughness={1} />
      </mesh>
    </group>;
  })}</group>;
}

function Trail() {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-8, terrainHeight(-8, 2) + 0.035, 2),
    new THREE.Vector3(-5, terrainHeight(-5, 1) + 0.035, 1),
    new THREE.Vector3(-2, terrainHeight(-2, 0) + 0.035, 0),
    new THREE.Vector3(1, terrainHeight(1, -1) + 0.035, -1),
    new THREE.Vector3(4, terrainHeight(4, -2) + 0.035, -2),
    new THREE.Vector3(7, terrainHeight(7, -3) + 0.035, -3),
  ]), []);
  return <mesh receiveShadow>
    <tubeGeometry args={[curve, 90, 0.34, 8, false]} />
    <meshStandardMaterial color="#b89a70" roughness={1} />
  </mesh>;
}

function Ruins() {
  const y = terrainHeight(-3.8, -5.2);
  return <group position={[-3.8, y, -5.2]} rotation={[0, -0.25, 0]}>
    <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
      <boxGeometry args={[3.8, 0.22, 2.7]} />
      <meshStandardMaterial color="#9b927c" roughness={1} />
    </mesh>
    {[-1.55, 1.55].map((x) => <group key={x} position={[x, 0, 0]}>
      <mesh position={[0, 1.15, -1]} castShadow><boxGeometry args={[0.34, 2.3, 0.34]} /><meshStandardMaterial color="#aaa18a" roughness={1} /></mesh>
      <mesh position={[0, 1.15, 1]} castShadow><boxGeometry args={[0.34, 2.3, 0.34]} /><meshStandardMaterial color="#aaa18a" roughness={1} /></mesh>
    </group>)}
    <mesh position={[0, 2.35, 0]} castShadow><boxGeometry args={[3.8, 0.3, 0.34]} /><meshStandardMaterial color="#b6a88d" roughness={1} /></mesh>
    <mesh position={[0, 0.28, 0]}><boxGeometry args={[1.15, 0.55, 0.12]} /><meshStandardMaterial color="#514f43" roughness={1} /></mesh>
  </group>;
}

function Rocks() {
  const rocks = useMemo(() => Array.from({ length: 24 }, (_, i) => {
    const a = i * 2.4, r = 5.5 + (i % 6) * 1.05;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.22 + (i % 4) * 0.13 };
  }), []);
  return <group>{rocks.map((rock, i) => <mesh key={i} position={[rock.x, terrainHeight(rock.x, rock.z) + rock.s * 0.35, rock.z]} scale={[rock.s * 1.4, rock.s, rock.s]} rotation={[i * 0.3, i, 0.2]} castShadow>
    <dodecahedronGeometry args={[1, 0]} />
    <meshStandardMaterial color={i % 3 === 0 ? "#8d9588" : "#777f75"} flatShading roughness={1} />
  </mesh>)}</group>;
}

function Island() {
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.48, 0]}>
      <circleGeometry args={[100, 96]} />
      <meshStandardMaterial color="#397e82" roughness={0.34} metalness={0.08} />
    </mesh>
    <mesh position={[0, -1.4, 0]} scale={[1, 0.1, 1]} receiveShadow>
      <sphereGeometry args={[12.9, 64, 32]} />
      <meshStandardMaterial color="#655d4d" roughness={1} />
    </mesh>
    <IslandTerrain />
    <Trail />
    <Forest />
    <Rocks />
    <Ruins />
  </group>;
}

function Avatar({ cameraMode, onDiscover }: Props) {
  const root = useRef<THREE.Group>(null);
  const keys = useRef<Record<string, boolean>>({});
  const velocity = useRef(0);
  const yaw = useRef(0);
  const jump = useRef(0);
  const verticalVelocity = useRef(0);
  const relicFound = useRef(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (e.code === "Space" && jump.current <= 0.02) verticalVelocity.current = 5.2;
    };
    const up = (e: KeyboardEvent) => { keys.current[e.code] = false; };
    const interact = () => { keys.current.KeyE = true; };
    const touch = (window as Window & { __hexaMoveState?: Record<string, boolean> }).__hexaMoveState ?? {};
    (window as Window & { __hexaMoveState?: Record<string, boolean> }).__hexaMoveState = touch;
    (window as Window & { __hexaMove?: (key: string, value: boolean) => void }).__hexaMove = (key, value) => { touch[key] = value; };
    (window as Window & { __hexaJump?: () => void }).__hexaJump = () => { if (jump.current <= 0.02) verticalVelocity.current = 5.2; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    (window as Window & { __hexaInteract?: () => void }).__hexaInteract = interact;
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      delete (window as Window & { __hexaInteract?: () => void }).__hexaInteract;
      delete (window as Window & { __hexaMove?: (key: string, value: boolean) => void }).__hexaMove;
      delete (window as Window & { __hexaJump?: () => void }).__hexaJump;
    };
  }, []);

  useFrame((state, delta) => {
    if (!root.current) return;
    const k = keys.current;
    const t = (window as Window & { __hexaMoveState?: Record<string, boolean> }).__hexaMoveState ?? {};
    const forward = k.KeyW || k.ArrowUp || t.forward;
    const backward = k.KeyS || k.ArrowDown || t.back;
    const left = k.KeyA || k.ArrowLeft || t.left;
    const right = k.KeyD || k.ArrowRight || t.right;
    const dir = (forward ? 1 : 0) - (backward ? 1 : 0);
    if (k.KeyE && !relicFound.current && Math.hypot(root.current.position.x - 4, root.current.position.z - 2) < 2.5) {
      relicFound.current = true;
      onDiscover();
    }
    k.KeyE = false;
    const turn = (right ? 1 : 0) - (left ? 1 : 0);
    yaw.current -= turn * delta * 2.25;
    velocity.current = THREE.MathUtils.damp(velocity.current, dir * 4.1, 5, delta);
    const nextX = root.current.position.x + Math.sin(yaw.current) * velocity.current * delta;
    const nextZ = root.current.position.z + Math.cos(yaw.current) * velocity.current * delta;
    if (Math.hypot(nextX, nextZ) < 11.7) {
      root.current.position.x = nextX;
      root.current.position.z = nextZ;
    } else velocity.current = 0;

    verticalVelocity.current -= 12 * delta;
    jump.current = Math.max(0, jump.current + verticalVelocity.current * delta);
    if (jump.current <= 0) { jump.current = 0; verticalVelocity.current = 0; }
    const ground = terrainHeight(root.current.position.x, root.current.position.z);
    root.current.position.y = ground + 0.12 + jump.current + (Math.abs(velocity.current) > 0.2 ? Math.abs(Math.sin(state.clock.elapsedTime * 9)) * 0.035 : 0);
    root.current.rotation.y = yaw.current;

    const target = new THREE.Vector3(root.current.position.x, root.current.position.y + (cameraMode === "first" ? 1.55 : 1.7), root.current.position.z);
    const behind = new THREE.Vector3(-Math.sin(yaw.current) * (cameraMode === "first" ? 0 : 5.4), cameraMode === "first" ? 0 : 2.3, -Math.cos(yaw.current) * (cameraMode === "first" ? 0 : 5.4));
    state.camera.position.lerp(target.clone().add(behind), 1 - Math.exp(-5.5 * delta));
    state.camera.lookAt(target.x + Math.sin(yaw.current) * 4, target.y, target.z + Math.cos(yaw.current) * 4);
  });

  return <group ref={root} position={[0, 0.1, 3]}>
    {cameraMode === "third" && <group>
      <mesh position={[0, 1, 0]} castShadow><capsuleGeometry args={[0.32, 0.75, 4, 8]} /><meshStandardMaterial color="#d5e4d8" roughness={0.72} /></mesh>
      <mesh position={[0, 1.72, 0]} castShadow><sphereGeometry args={[0.27, 24, 18]} /><meshStandardMaterial color="#d9a77d" roughness={0.8} /></mesh>
      <mesh position={[0, 1.77, 0.22]}><sphereGeometry args={[0.08, 12, 8]} /><meshStandardMaterial color="#253a35" /></mesh>
      <mesh position={[0, 0.53, 0]} castShadow><boxGeometry args={[0.55, 0.16, 0.42]} /><meshStandardMaterial color="#354c47" /></mesh>
    </group>}
  </group>;
}

function SceneContent({ cameraMode, onDiscover, relicVisible }: Props & { relicVisible: boolean }) {
  return <>
    <color attach="background" args={["#9bc7c3"]} />
    <fog attach="fog" args={["#9bc7c3", 24, 72]} />
    <Sky distance={450000} sunPosition={[30, 40, 20]} inclination={0.52} azimuth={0.25} />
    <Stars radius={100} depth={30} count={450} factor={2} fade speed={0.2} />
    <ambientLight intensity={0.85} />
    <directionalLight position={[10, 18, 8]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-far={45} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18} />
    <Environment preset="sunset" />
    <Island />
    <Cloud position={[-8, 8, -14]} speed={0.15} opacity={0.32} />
    <Cloud position={[12, 10, 4]} speed={0.1} opacity={0.22} />
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.35}>
      {relicVisible && <group position={[4, terrainHeight(4, 2) + 2.3, 2]}>
        <mesh><dodecahedronGeometry args={[0.45, 0]} /><meshStandardMaterial color="#f4c76d" emissive="#a66c23" emissiveIntensity={0.8} metalness={0.35} roughness={0.24} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.78, 0.035, 8, 48]} /><meshBasicMaterial color="#ffe3a0" transparent opacity={0.8} /></mesh>
      </group>}
    </Float>
    <Avatar cameraMode={cameraMode} onDiscover={onDiscover} />
  </>;
}

export default function WorldScene({ cameraMode, onDiscover }: Props) {
  const [relicVisible, setRelicVisible] = useState(true);
  const discover = () => { setRelicVisible(false); onDiscover(); };
  return <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 3, 8], fov: 55 }} gl={{ antialias: true, powerPreference: "high-performance" }}>
    <SceneContent cameraMode={cameraMode} onDiscover={discover} relicVisible={relicVisible} />
  </Canvas>;
}
