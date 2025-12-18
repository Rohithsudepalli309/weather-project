import { useMemo } from 'react';
import * as THREE from 'three';

interface ReactiveGroundProps {
  isDay: boolean;
  weatherId: number;
}

export function ReactiveGround({ isDay, weatherId }: ReactiveGroundProps) {
  // Determine ground state based on weather ID
  const isRain = weatherId >= 200 && weatherId < 600;
  const isSnow = weatherId >= 600 && weatherId < 700;

  const materialProps = useMemo(() => {
    let color = isDay ? "#1a2e1d" : "#020617";
    let roughness = 0.9;
    let metalness = 0;
    let emissive = new THREE.Color("#000000");
    let emissiveIntensity = 0;

    if (isSnow) {
      color = "#ffffff";
      roughness = 0.5;
      metalness = 0.1;
      emissive = new THREE.Color("#ffffff");
      emissiveIntensity = isDay ? 0.2 : 0.05;
    } else if (isRain) {
      color = isDay ? "#0a110b" : "#010408";
      roughness = 0.1;
      metalness = 0.6;
    }

    return { color, roughness, metalness, emissive, emissiveIntensity };
  }, [isDay, isRain, isSnow]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -10, 0]} receiveShadow>
      <planeGeometry args={[1000, 1000, 1, 1]} />
      <meshStandardMaterial 
        {...materialProps}
        dithering
      />
    </mesh>
  );
}
