"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { WebGLBoundary, useCanRenderWebGL } from "@/components/three/WebGLBoundary";

function LabStructures({ activeIndex }: { activeIndex: number }) {
  const dnaRef = useRef<THREE.Group>(null);
  const chipRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const helixPoints = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const y = (i - 8.5) * 0.22;
      const angle = i * 0.52;
      return {
        a: [Math.cos(angle) * 0.65, y, Math.sin(angle) * 0.65] as [number, number, number],
        b: [Math.cos(angle + Math.PI) * 0.65, y, Math.sin(angle + Math.PI) * 0.65] as [number, number, number],
      };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (dnaRef.current) {
      dnaRef.current.rotation.y += delta * 0.45;
      dnaRef.current.position.y = Math.sin(t * 0.9) * 0.1;
    }
    if (chipRef.current) {
      chipRef.current.rotation.z += delta * 0.18;
      chipRef.current.rotation.x = 0.6 + Math.sin(t * 0.5) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.y -= delta * 0.35;
      const s = 1 + (activeIndex % 3) * 0.04;
      ringRef.current.scale.setScalar(s);
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.3}>
      <group>
        {/* Double-helix / bioinformatics motif */}
        <group ref={dnaRef}>
          {helixPoints.map((pt, i) => (
            <group key={i}>
              <mesh position={pt.a}>
                <sphereGeometry args={[0.055, 12, 12]} />
                <meshStandardMaterial
                  color="#00D9FF"
                  emissive="#00D9FF"
                  emissiveIntensity={1.6}
                />
              </mesh>
              <mesh position={pt.b}>
                <sphereGeometry args={[0.055, 12, 12]} />
                <meshStandardMaterial
                  color="#2563FF"
                  emissive="#2563FF"
                  emissiveIntensity={1.5}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Semiconductor wafer / planar array */}
        <mesh ref={chipRef} position={[0, -1.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2.1, 2.1, 0.05, 6]} />
          <meshStandardMaterial
            color="#0c1020"
            metalness={0.92}
            roughness={0.2}
            emissive="#2563FF"
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* Orbital sensor ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.85, 0.015, 12, 96]} />
          <meshStandardMaterial
            color="#00D9FF"
            emissive="#00D9FF"
            emissiveIntensity={1.4}
          />
        </mesh>
      </group>
    </Float>
  );
}

export function LabEnvironmentCanvas({ activeIndex = 0 }: { activeIndex?: number }) {
  const { ready, supported, reducedMotion } = useCanRenderWebGL();

  const fallback = (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-white/10 bg-[#0b0d14]/70">
      <div className="h-32 w-32 rounded-full border border-[#00D9FF]/30 bg-[#2563FF]/10 blur-sm" />
    </div>
  );

  if (!ready || !supported || reducedMotion) {
    return fallback;
  }

  return (
    <WebGLBoundary fallback={fallback}>
      <div className="h-[320px] w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#090c16] to-[#050505] lg:h-[440px]">
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.4, 5.2], fov: 44 }} gl={{ antialias: true, alpha: true }}>
          <fog attach="fog" args={["#050505", 6, 15]} />
          <ambientLight intensity={0.4} />
          <pointLight position={[4, 4, 4]} intensity={14} color="#00D9FF" />
          <pointLight position={[-4, -2, 2]} intensity={12} color="#2563FF" />
          <LabStructures activeIndex={activeIndex} />
        </Canvas>
      </div>
    </WebGLBoundary>
  );
}
