'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { useWeatherStore } from '@/store/useWeatherStore';

export function WindIndicator() {
  const { weather } = useWeatherStore();
  const windDeg = weather?.current?.wind_deg || 0;
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (meshRef.current) {
      // Rotate towards target windDeg
      // Wind Deg is 0=North, 90=East.
      // In 3D: North usually -Z. East +X.
      // Rotation Y.
      // Convert degrees to radians and adjust for model orientation.
      // Assuming arrow points -Z by default.
      
      const targetRot = -windDeg * (Math.PI / 180);
      
      // Smooth lerp
      const currentRot = meshRef.current.rotation.y;
      // Shortest path interpolation logic (optional, keeping simple for now)
      
      meshRef.current.rotation.y += (targetRot - currentRot) * delta * 2;
    }
  });

  return (
    <group ref={meshRef} position={[8, 0, 0]} scale={0.5}>
       {/* Arrow Stick */}
       <mesh position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
         <cylinderGeometry args={[0.1, 0.1, 2, 8]} />
         <meshStandardMaterial color="#3b82f6" />
       </mesh>
       {/* Arrow Head */}
       <mesh position={[0, 0, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
         <coneGeometry args={[0.4, 0.8, 16]} />
         <meshStandardMaterial color="#ef4444" />
       </mesh>
       {/* Label text could be added via Html/drei but keeping it pure 3D for now */}
       
       <mesh position={[0, -1.2, 0]}>
         <cylinderGeometry args={[0.8, 0.8, 0.1, 32]} />
         <meshStandardMaterial color="#ffffff" transparent opacity={0.2} />
       </mesh>
    </group>
  );
}
