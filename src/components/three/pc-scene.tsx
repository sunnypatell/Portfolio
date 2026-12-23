"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Center, OrbitControls, useGLTF } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
  BrightnessContrast,
} from "@react-three/postprocessing";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { Group, Mesh } from "three";

const MODEL_URL = "/models/retro_computer.glb?v=6"; // swap this one path to use a different rig

function Model({ scale }: { scale: number }) {
  const ref = useRef<Group>(null);
  const { scene } = useGLTF(MODEL_URL, false); // meshopt only, so skip the draco decoder

  // sketchfab ships every material as alphaMode BLEND (renders see-through); force opaque + depth write
  useMemo(() => {
    scene.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (!m) return;
        m.transparent = false;
        m.depthWrite = true;
        m.alphaTest = 0;
        m.needsUpdate = true;
      });
    });
  }, [scene]);
  // gentle idle drift so the crt screen stays readable instead of spinning away.
  // own timer: the r3f clock restarts whenever the frameloop resumes, which would snap the pose
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = (elapsed.current += Math.min(delta, 0.1));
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
useGLTF.preload(MODEL_URL, false);

function ContextLossGuard({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);
  return null;
}

// transparent canvas; warm key + cool rim grade it into the theme, bloom lifts the crt glow
export default function PcScene({ active, onLost }: { active: boolean; onLost: () => void }) {
  // touch devices get the idle sway only, so a swipe scrolls the page instead of
  // grabbing the model; mouse-drag orbit stays on pointer-fine desktops. slightly
  // bigger model on phones now that the mobile hero has the room.
  const [isTouch] = useState(() => window.matchMedia("(any-pointer: coarse)").matches);
  const [scale] = useState(() => (window.matchMedia("(max-width: 1023px)").matches ? 1.5 : 1.3));

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      // no msaa here: the scene renders into the composer, so the canvas only receives a flat quad
      gl={{ antialias: false, powerPreference: "high-performance", alpha: true }}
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
        <Model scale={scale} />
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

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <BrightnessContrast brightness={-0.01} contrast={0.06} />
        <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.6} luminanceSmoothing={0.25} />
        <Vignette eskil={false} offset={0.3} darkness={0.8} />
      </EffectComposer>
    </Canvas>
  );
}
