"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Sparkles, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { WebGLBoundary, useCanRenderWebGL } from "@/components/three/WebGLBoundary";

function OptionalGlbModel({ url, accentCyan }: { url: string; accentCyan: string }) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.25;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
  });

  return (
    <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.55}>
      <group ref={groupRef} scale={1.55}>
        <primitive object={scene} />
        <pointLight color={accentCyan} intensity={6} distance={8} />
      </group>
    </Float>
  );
}

function ProceduralTechCore({
  accentBlue,
  accentCyan,
}: {
  accentBlue: string;
  accentCyan: string;
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);

  const satellitePositions = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const radius = 2.6 + (i % 3) * 0.35;
      const y = Math.sin(i * 1.4) * 0.9;
      return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = t * 0.14;
      outerRingRef.current.rotation.y += delta * 0.22;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.y = -t * 0.28;
      midRingRef.current.rotation.z = Math.PI * 0.28 + Math.sin(t * 0.3) * 0.15;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x = -t * 0.42;
      innerRingRef.current.rotation.z = t * 0.2;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.35;
      coreRef.current.rotation.x = Math.sin(t * 0.5) * 0.25;
      const pulse = 1 + Math.sin(t * 2.1) * 0.035;
      coreRef.current.scale.setScalar(pulse);
    }
    if (wireRef.current) {
      wireRef.current.rotation.y -= delta * 0.25;
      wireRef.current.rotation.z += delta * 0.15;
    }
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y += delta * 0.12;
      satellitesRef.current.rotation.x = Math.sin(t * 0.2) * 0.12;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.22} floatIntensity={0.45}>
      <group>
        {/* Obsidian faceted technological core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial
            color="#0b0d14"
            metalness={0.92}
            roughness={0.14}
            emissive={accentBlue}
            emissiveIntensity={0.35}
          />
        </mesh>

        {/* Wireframe quantum lattice */}
        <mesh ref={wireRef} scale={1.18}>
          <icosahedronGeometry args={[0.98, 1]} />
          <meshBasicMaterial
            color={accentCyan}
            wireframe
            transparent
            opacity={0.42}
          />
        </mesh>

        {/* Inner glowing energy sphere */}
        <mesh scale={0.55}>
          <sphereGeometry args={[0.72, 24, 24]} />
          <meshBasicMaterial color={accentCyan} transparent opacity={0.16} />
        </mesh>

        {/* Outer gyroscopic ring */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[2.18, 0.022, 16, 128]} />
          <meshStandardMaterial
            color={accentBlue}
            emissive={accentBlue}
            emissiveIntensity={1.6}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>

        {/* Middle tilted cyan ring */}
        <mesh ref={midRingRef}>
          <torusGeometry args={[1.76, 0.015, 16, 120]} />
          <meshStandardMaterial
            color={accentCyan}
            emissive={accentCyan}
            emissiveIntensity={1.9}
            metalness={0.8}
            roughness={0.18}
          />
        </mesh>

        {/* Inner precision ring */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.38, 0.01, 12, 96]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={accentCyan}
            emissiveIntensity={0.7}
            transparent
            opacity={0.7}
          />
        </mesh>

        {/* Orbiting micro-nodes */}
        <group ref={satellitesRef}>
          {satellitePositions.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <octahedronGeometry args={[idx % 2 === 0 ? 0.075 : 0.05, 0]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? accentCyan : accentBlue}
                emissive={idx % 2 === 0 ? accentCyan : accentBlue}
                emissiveIntensity={2.1}
              />
            </mesh>
          ))}
        </group>

        {/* Subtle geometric halo frame */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
          <ringGeometry args={[2.75, 2.79, 96]} />
          <meshBasicMaterial
            color={accentBlue}
            transparent
            opacity={0.25}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </Float>
  );
}

function ParticleField({ count = 900, accentCyan }: { count?: number; accentCyan: string }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = (r * Math.sin(phi) * Math.sin(theta)) * 0.7;
      arr[i * 3 + 2] = r * Math.cos(phi) - 3;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.018;
    pointsRef.current.rotation.x += delta * 0.006;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={accentCyan}
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
      />
    </points>
  );
}

function ScrollCameraRig() {
  const { camera, pointer } = useThree();
  const scrollProgress = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollProgress.current = Math.min(Math.max(window.scrollY / max, 0), 1);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useFrame((_, delta) => {
    const p = scrollProgress.current;
    const step = Math.min(delta * 3.2, 1);
    const targetX = pointer.x * 0.55 + Math.sin(p * Math.PI * 2) * 1.1;
    const targetY = pointer.y * 0.35 + 0.25 - p * 1.4;
    const targetZ = 6.9 - Math.sin(p * Math.PI) * 1.5;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, step);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, step);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, step);
    camera.lookAt(0, -p * 0.35, 0);
  });

  return null;
}

function StaticFallback({ accentBlue, accentCyan }: { accentBlue: string; accentCyan: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050505]">
      <div
        className="absolute right-[10%] top-[18%] h-[420px] w-[420px] rounded-full opacity-25 blur-[130px]"
        style={{ background: accentBlue }}
      />
      <div
        className="absolute left-[12%] bottom-[15%] h-[320px] w-[320px] rounded-full opacity-15 blur-[110px]"
        style={{ background: accentCyan }}
      />
      <div className="absolute inset-0 bg-cyber-grid opacity-30" />
    </div>
  );
}

export function HeroCanvas({
  accentBlue = "#2563FF",
  accentCyan = "#00D9FF",
  glbUrl = "",
}: {
  accentBlue?: string;
  accentCyan?: string;
  glbUrl?: string;
}) {
  const { ready, supported, reducedMotion } = useCanRenderWebGL();

  if (!ready || !supported || reducedMotion) {
    return <StaticFallback accentBlue={accentBlue} accentCyan={accentCyan} />;
  }

  return (
    <WebGLBoundary fallback={<StaticFallback accentBlue={accentBlue} accentCyan={accentCyan} />}>
      <div className="pointer-events-none absolute inset-0 z-0">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.25, 6.9], fov: 46 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <fog attach="fog" args={["#050505", 8, 22]} />
          <ambientLight intensity={0.38} />
          <directionalLight position={[5, 6, 4]} intensity={1.3} color="#ffffff" />
          <pointLight position={[-4, -3, 3]} intensity={18} color={accentBlue} distance={14} />
          <pointLight position={[4, 2, -2]} intensity={14} color={accentCyan} distance={14} />

          <Suspense fallback={<ProceduralTechCore accentBlue={accentBlue} accentCyan={accentCyan} />}>
            <group position={[1.45, 0.05, -0.4]}>
              {glbUrl ? (
                <WebGLBoundary
                  fallback={<ProceduralTechCore accentBlue={accentBlue} accentCyan={accentCyan} />}
                >
                  <OptionalGlbModel url={glbUrl} accentCyan={accentCyan} />
                </WebGLBoundary>
              ) : (
                <ProceduralTechCore accentBlue={accentBlue} accentCyan={accentCyan} />
              )}
            </group>
            <ParticleField count={850} accentCyan={accentCyan} />
            <Sparkles
              count={55}
              scale={[12, 7, 6]}
              size={2.2}
              speed={0.35}
              color={accentBlue}
              opacity={0.55}
            />
            <Environment preset="night" />
          </Suspense>

          <ScrollCameraRig />
        </Canvas>
      </div>
    </WebGLBoundary>
  );
}
