"use client";

import { Float, OrbitControls, Stars } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

function CampusModel() {
  return (
    <group rotation={[0, -0.35, 0]}>
      <mesh position={[0, -0.6, 0]} receiveShadow>
        <boxGeometry args={[4.6, 0.25, 3.1]} />
        <meshStandardMaterial color="#dfe7ef" />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[3.6, 1.25, 2.2]} />
        <meshStandardMaterial color="#f8fbff" />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <coneGeometry args={[2.35, 0.8, 4]} />
        <meshStandardMaterial color="#2f6fed" />
      </mesh>
      {[-1.2, 0, 1.2].map((x) => (
        <mesh key={x} position={[x, 0.2, 1.12]}>
          <boxGeometry args={[0.45, 0.55, 0.06]} />
          <meshStandardMaterial color="#13a673" emissive="#06261b" emissiveIntensity={0.08} />
        </mesh>
      ))}
      <mesh position={[0, -0.15, 1.16]}>
        <boxGeometry args={[0.55, 0.9, 0.08]} />
        <meshStandardMaterial color="#ff6b5f" />
      </mesh>
    </group>
  );
}

export function CampusScene() {
  return (
    <Canvas camera={{ position: [4.2, 3.2, 5.4], fov: 42 }} dpr={[1, 1.7]}>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <Stars radius={48} depth={18} count={900} factor={4} fade speed={0.45} />
      <Float speed={1.2} rotationIntensity={0.35} floatIntensity={0.55}>
        <CampusModel />
      </Float>
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6} />
    </Canvas>
  );
}
