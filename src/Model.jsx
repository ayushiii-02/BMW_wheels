import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import { useGLTF, OrbitControls, Environment } from "@react-three/drei";

function BMW() {
  const { scene } = useGLTF("/BMW.glb");
  const secondScene = scene.clone(true);
    const carRef = useRef();
    const carRef2 = useRef();
  const wheelRefs = useRef([]);
  const lastScroll = useRef(window.scrollY);

  // 🔍 Collect wheel parts (rim + tire)
  useEffect(() => {
  wheelRefs.current = [];

  const collectWheels = (root) => {
    root.traverse((child) => {
      if (
        child.isMesh &&
        (child.name.toLowerCase().includes("wheel") ||
          child.name.toLowerCase().includes("tire"))
      ) {
        wheelRefs.current.push(child);

        child.userData.initRotation = child.rotation.x;
        child.userData.initPosition = child.position.clone();

        console.log("Wheel Part Found:", child.name);
      }

      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material.map) {
          child.material.map.colorSpace = THREE.SRGBColorSpace;
        }

        child.material.needsUpdate = true;
      }
    });
  };

  collectWheels(scene);
  collectWheels(secondScene);

}, [scene, secondScene]);

  // Scroll based wheel spin
  useEffect(() => {
  const onScroll = () => {
    const currentScroll = window.scrollY;
    const delta = currentScroll - lastScroll.current;

    //  Wheels
    wheelRefs.current.forEach((wheel) => {
      if (!wheel.userData.initPosition) return;

      wheel.position.copy(wheel.userData.initPosition);
      wheel.rotation.x += delta * 0.01;
    });

    //  MOVE CAR left
    if (carRef.current && carRef2.current) {
  carRef.current.position.x -= delta * 0.002;
  carRef2.current.position.x -= delta * 0.002;
}

    lastScroll.current = currentScroll;
  };

  window.addEventListener("scroll", onScroll);
  return () => window.removeEventListener("scroll", onScroll);
}, []);

  return (
    <>
  {/* FRONT CAR */}
  <primitive
    ref={carRef}
    object={scene}
    scale={2}
    position={[0, -1, 0]}
    rotation={[0, -Math.PI / 2, 0]}
  />

  {/* BACK CAR */}
  <primitive
    ref={carRef2}
    object={secondScene}
    scale={2}
    position={[15, -1, 0]}   //  pushed behind
    rotation={[0, -Math.PI / 2, 0]}
  />
</>
  );
}

export default function Model() {
  return (
    <>
      {/* Invisible scroll space */}
      <div style={{ height: "1100vh" }} />

      {/* Fixed Canvas */}
      <div
        style={{
          position: "fixed",
          inset: 0,
        }}
      >
        <Canvas
          shadows
          camera={{ position: [0, 2, 8], fov: 50 }}
          gl={{
            outputColorSpace: THREE.SRGBColorSpace,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.3,
          }}
        >
          <Environment preset="studio" />
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1}
            castShadow
          />

          <Suspense fallback={null}>
            <BMW />
          </Suspense>
        </Canvas>
      </div>
    </>
  );
}