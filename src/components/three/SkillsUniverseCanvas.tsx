"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { WebGLBoundary, useCanRenderWebGL } from "@/components/three/WebGLBoundary";
import type { Skill } from "@/types/database";

const CATEGORY_COLORS: Record<string, string> = {
  "Software Development": "#2563FF",
  "Artificial Intelligence and Data Science": "#00D9FF",
  "Hardware and Electronics": "#38bdf8",
  "Emerging Technologies": "#60a5fa",
};

function OrbitingSkillsScene({
  skills,
  activeCategory,
  selectedSkillId,
  onSelectSkill,
}: {
  skills: Skill[];
  activeCategory: string;
  selectedSkillId: string | null;
  onSelectSkill: (skill: Skill) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const nodeData = useMemo(() => {
    const visible =
      activeCategory === "All"
        ? skills.slice(0, 18)
        : skills.filter((s) => s.category === activeCategory);
    const total = Math.max(visible.length, 1);

    return visible.map((skill, idx) => {
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / total);
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
      const radius = activeCategory === "All" ? 2.8 : 2.35;
      const pos: [number, number, number] = [
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) * 0.78,
        radius * Math.sin(phi) * Math.sin(theta),
      ];
      return {
        skill,
        pos,
        color: CATEGORY_COLORS[skill.category] || "#00D9FF",
      };
    });
  }, [skills, activeCategory]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.14;
  });

  return (
    <group ref={groupRef}>
      {/* Central core */}
      <mesh>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial
          color="#0a0d16"
          emissive="#2563FF"
          emissiveIntensity={0.65}
          metalness={0.9}
          roughness={0.18}
        />
      </mesh>
      <mesh scale={1.25}>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshBasicMaterial color="#00D9FF" wireframe transparent opacity={0.2} />
      </mesh>

      {/* Orbital guide rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.55, 0.008, 8, 96]} />
        <meshBasicMaterial color="#2563FF" transparent opacity={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 3, Math.PI / 5, 0]}>
        <torusGeometry args={[2.55, 0.006, 8, 96]} />
        <meshBasicMaterial color="#00D9FF" transparent opacity={0.2} />
      </mesh>

      {/* Nodes & connections */}
      {nodeData.map(({ skill, pos, color }) => {
        const isSelected = selectedSkillId === skill.id;
        return (
          <group key={skill.id}>
            <Line
              points={[[0, 0, 0], pos]}
              color={color}
              transparent
              opacity={isSelected ? 0.6 : 0.14}
              lineWidth={1}
            />
            <mesh
              position={pos}
              onClick={() => onSelectSkill(skill)}
            >
              <sphereGeometry args={[isSelected ? 0.16 : 0.11, 20, 20]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isSelected ? 2.6 : 1.4}
              />
              <Html
                distanceFactor={7.5}
                center
                style={{ pointerEvents: "auto" }}
              >
                <button
                  type="button"
                  onClick={() => onSelectSkill(skill)}
                  className={`whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wide transition ${
                    isSelected
                      ? "border-[#00D9FF] bg-[#00D9FF]/20 text-white shadow-[0_0_20px_rgba(0,217,255,0.4)]"
                      : "border-white/15 bg-[#0a0a0e]/85 text-[#d4d4d8] hover:border-[#00D9FF]/60 hover:text-white"
                  }`}
                >
                  {skill.name}
                </button>
              </Html>
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function SkillsUniverseCanvas({
  skills,
  activeCategory,
  selectedSkillId,
  onSelectSkill,
}: {
  skills: Skill[];
  activeCategory: string;
  selectedSkillId: string | null;
  onSelectSkill: (skill: Skill) => void;
}) {
  const { ready, supported, reducedMotion } = useCanRenderWebGL();

  const fallback = (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-white/10 bg-[#0b0b10] p-6 text-center">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#00D9FF]">
          Technology Lattice
        </p>
        <p className="mt-2 text-sm text-[#A0A0A0]">
          Select any skill card below to inspect its domain description.
        </p>
      </div>
    </div>
  );

  if (!ready || !supported || reducedMotion) {
    return fallback;
  }

  return (
    <WebGLBoundary fallback={fallback}>
      <div className="h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0b0d14]/90 to-[#050505] sm:h-[420px]">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.4, 6.4], fov: 44 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.45} />
          <pointLight position={[5, 5, 5]} intensity={14} color="#00D9FF" />
          <pointLight position={[-5, -4, -3]} intensity={12} color="#2563FF" />
          <OrbitingSkillsScene
            skills={skills}
            activeCategory={activeCategory}
            selectedSkillId={selectedSkillId}
            onSelectSkill={onSelectSkill}
          />
        </Canvas>
      </div>
    </WebGLBoundary>
  );
}
