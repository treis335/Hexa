"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Cloud, Environment, Float, Sky, Stars } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type Props = { cameraMode: "third" | "first" };

function Island() {
  const trees = useMemo(()=>Array.from({length:42},(_,i)=>({x:Math.sin(i*12.989)*7,z:Math.cos(i*7.123)*6,scale:.65+(i%5)*.12})),[]);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.18,0]} receiveShadow>
      <circleGeometry args={[15,96]}/><meshStandardMaterial color="#d5b77b" roughness={1}/>
    </mesh>
    <mesh position={[0,-.55,0]} scale={[1,.28,1]} receiveShadow>
      <sphereGeometry args={[13,64,32]}/><meshStandardMaterial color="#247d75" roughness={.9}/>
    </mesh>
    <mesh position={[0,.05,0]} scale={[1,.35,1]} receiveShadow>
      <sphereGeometry args={[10.5,64,32]}/><meshStandardMaterial color="#8abf83" roughness={1}/>
    </mesh>
    <mesh position={[-2,1.05,-2]} scale={[1.8,1.5,1.3]} castShadow receiveShadow>
      <coneGeometry args={[3,4,6]}/><meshStandardMaterial color="#738b79" flatShading/>
    </mesh>
    <mesh position={[3,.7,-4]} scale={[1.5,1.1,1.5]} castShadow>
      <coneGeometry args={[2.6,3,6]}/><meshStandardMaterial color="#9caf83" flatShading/>
    </mesh>
    {trees.map((t,i)=><group key={i} position={[t.x,.35,t.z]} scale={t.scale}>
      <mesh position={[0,.65,0]} castShadow><cylinderGeometry args={[.12,.2,1.3,6]}/><meshStandardMaterial color="#76533c"/></mesh>
      <mesh position={[0,1.55,0]} castShadow><coneGeometry args={[.85,2.1,6]}/><meshStandardMaterial color={i%3===0?"#276b52":"#3e8960"} flatShading/></mesh>
    </group>)}
    <group position={[4,.2,2]}>
      {[0,1,2].map(i=><mesh key={i} position={[i*.55, .25,0]} rotation={[0,0,0]} castShadow><boxGeometry args={[.5,.5,.5]}/><meshStandardMaterial color={i===1?"#c99d58":"#b9a17c"}/></mesh>)}
    </group>
  </group>;
}

function Avatar({ cameraMode }: Props) {
  const root=useRef<THREE.Group>(null);
  const keys=useRef<Record<string,boolean>>({});
  const velocity=useRef(0);
  const yaw=useRef(0);
  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{keys.current[e.code]=true};
    const up=(e:KeyboardEvent)=>{keys.current[e.code]=false};
    const touch=(window as any).__hexaMoveState ?? ((window as any).__hexaMoveState={});
    (window as any).__hexaMove=(key:string,value:boolean)=>{touch[key]=value};
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);
    return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up)};
  },[]);
  useFrame((state,delta)=>{
    if(!root.current)return;
    const k=keys.current as Record<string,boolean>;
    const t=(window as any).__hexaMoveState ?? {};
    const forward=k.KeyW||k.ArrowUp||t.forward||t.back;
    const backward=k.KeyS||k.ArrowDown;
    const left=k.KeyA||k.ArrowLeft||t.left;
    const right=k.KeyD||k.ArrowRight||t.right;
    const dir=(forward?1:0)-(backward?1:0);
    const turn=(right?1:0)-(left?1:0);
    yaw.current-=turn*delta*2.2;
    velocity.current=THREE.MathUtils.damp(velocity.current,dir*4.2,5,delta);
    root.current.position.x+=Math.sin(yaw.current)*velocity.current*delta;
    root.current.position.z+=Math.cos(yaw.current)*velocity.current*delta;
    root.current.rotation.y=yaw.current;
    root.current.position.y=.12+Math.abs(Math.sin(state.clock.elapsedTime*9))*Math.min(Math.abs(velocity.current)*.025,.09);
    const target=new THREE.Vector3(root.current.position.x, cameraMode==="first"?1.55:2.2,root.current.position.z);
    const behind=new THREE.Vector3(-Math.sin(yaw.current)* (cameraMode==="first"?0:5),cameraMode==="first"?0:2.2,-Math.cos(yaw.current)*(cameraMode==="first"?0:5));
    state.camera.position.lerp(target.clone().add(behind),1-Math.exp(-5*delta));
    state.camera.lookAt(target.x+Math.sin(yaw.current)*4,target.y,target.z+Math.cos(yaw.current)*4);
  });
  return <group ref={root} position={[0,.1,3]}>
    {cameraMode==="third"&&<group>
      <mesh position={[0,1,0]} castShadow><capsuleGeometry args={[.32,.75,4,8]}/><meshStandardMaterial color="#d5e4d8"/></mesh>
      <mesh position={[0,1.72,0]} castShadow><sphereGeometry args={[.27,20,16]}/><meshStandardMaterial color="#d9a77d"/></mesh>
      <mesh position={[0,1.77,.22]}><sphereGeometry args={[.08,12,8]}/><meshStandardMaterial color="#253a35"/></mesh>
    </group>}
  </group>;
}

function SceneContent({cameraMode}:Props){
  return <>
    <color attach="background" args={["#9bc7c3"]}/>
    <fog attach="fog" args={["#9bc7c3",18,55]}/>
    <Sky distance={450000} sunPosition={[30,40,20]} inclination={.52} azimuth={.25}/>
    <Stars radius={100} depth={30} count={500} factor={2} fade speed={.2}/>
    <ambientLight intensity={1.2}/>
    <directionalLight position={[10,18,8]} intensity={2.2} castShadow shadow-mapSize={[2048,2048]}/>
    <Environment preset="sunset"/>
    <Island/>
    <Cloud position={[-8,8,-14]} speed={.15} opacity={.35} />
    <Float speed={1.4} rotationIntensity={.15} floatIntensity={.35}>
      <mesh position={[4,2.2,2]}><dodecahedronGeometry args={[.45,0]}/><meshStandardMaterial color="#f4c76d" emissive="#a66c23" emissiveIntensity={.5}/></mesh>
    </Float>
    <Avatar cameraMode={cameraMode}/>
  </>;
}

export default function WorldScene({cameraMode}:Props){
  return <Canvas shadows dpr={[1,1.6]} camera={{position:[0,3,8],fov:55}} gl={{antialias:true, powerPreference:"high-performance"}}>
    <SceneContent cameraMode={cameraMode}/>
  </Canvas>;
}
