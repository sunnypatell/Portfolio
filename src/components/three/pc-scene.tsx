"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Center, OrbitControls } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
  BrightnessContrast,
} from "@react-three/postprocessing";
import { Suspense, useEffect, useRef, useState } from "react";
import { Texture, type Group, type Mesh } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_URL = "/models/retro_computer.glb?v=6"; // swap this one path to use a different rig
const withMeshopt = (loader: GLTFLoader) => void loader.setMeshoptDecoder(MeshoptDecoder);

function Model({ scale, onLive }: { scale: number; onLive: () => void }) {
  const ref = useRef<Group>(null);
  const { scene } = useLoader(GLTFLoader, MODEL_URL, withMeshopt);

  // the gltf cache outlives this canvas; dispose so it stops holding on to the old renderer
  useEffect(
    () => () =>
      scene.traverse((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        for (const material of [mesh.material].flat()) {
          for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
          material.dispose();
        }
      }),
    [scene]
  );

  // gentle idle drift so the crt screen stays readable instead of spinning away.
  // own timer: the r3f clock restarts whenever the frameloop resumes, which would snap the pose
  const elapsed = useRef(0);
  const frames = useRef(0);
  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = (elapsed.current += Math.min(delta, 0.1));
    if (++frames.current === 2) onLive(); // the first frame is on the canvas by now
    g.rotation.y = 4.4 + Math.sin(t * 0.6) * 0.1;
    g.rotation.x = -0.03 + Math.sin(t * 0.46) * 0.025;
  });
  return (
    <Center>
      <group ref={ref}>
        <primitive object={scene} scale={scale} />
      </group>
    </Center>
  );
}
useLoader.preload(GLTFLoader, MODEL_URL, withMeshopt);

function ContextLossGuard({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);
  return null;
}

// transparent canvas; warm key + cool rim grade it into the theme, bloom lifts the crt glow
export default function PcScene({
  active,
  live,
  onLive,
  onLost,
}: {
  active: boolean;
  live: boolean;
  onLive: () => void;
  onLost: () => void;
}) {
  // touch devices get the idle sway only, so a swipe scrolls the page instead of
  // grabbing the model; mouse-drag orbit stays on pointer-fine desktops. slightly
  // bigger model on phones now that the mobile hero has the room.
  const [isTouch] = useState(() => window.matchMedia("(any-pointer: coarse)").matches);
  const [scale] = useState(() => (window.matchMedia("(max-width: 1023px)").matches ? 1.5 : 1.3));

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      style={{ visibility: live ? "visible" : "hidden" }}
      // the composer owns the real render target, so the canvas needs no msaa or depth.
      // software rendering crawls at a few fps, so those machines keep the poster
      gl={{ antialias: false, depth: false, failIfMajorPerformanceCaveat: true }}
      camera={{ position: [0, 2.59, 9.67], fov: 28 }} // starts at the lower tilt (min polar)
      onCreated={({ gl }) => {
        // let a vertical swipe scroll the page instead of being eaten by the canvas
        gl.domElement.style.touchAction = "pan-y";
      }}
    >
      <ContextLossGuard onLost={onLost} />
      <ambientLight intensity={0.55} />
      <spotLight position={[-6, 7, 7]} angle={0.5} penumbra={1} intensity={130} color="#ffe9d2" />
      <pointLight position={[7, 1, 4]} intensity={45} color="#d9663d" />
      <pointLight position={[0, 1, 7]} intensity={22} color="#ffb27a" />

      <Suspense fallback={null}>
        <Model scale={scale} onLive={onLive} />
      </Suspense>

      {!isTouch && (
        <OrbitControls
          makeDefault
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2.4}
          maxPolarAngle={Math.PI / 2.05}
        />
      )}

      <EffectComposer multisampling={0}>
        <BrightnessContrast brightness={-0.01} contrast={0.06} />
        <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.6} luminanceSmoothing={0.25} />
        <Vignette eskil={false} offset={0.3} darkness={0.8} />
      </EffectComposer>
    </Canvas>
  );
}
