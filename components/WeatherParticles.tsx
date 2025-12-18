'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useWeatherStore } from '@/store/useWeatherStore';

export function ParticleSystem({ fidelity = 'high' }: { fidelity?: string }) {
  const { weather, settings } = useWeatherStore();
  const weatherMain = weather?.current?.weather?.[0]?.main?.toLowerCase() || '';
  const windSpeed = weather?.current?.wind_speed || 0;
  
  // Scale count by intensity and fidelity
  const fidelityBase = fidelity === 'low' ? 1000 : fidelity === 'medium' ? 2500 : 5000;
  const count = Math.floor(fidelityBase * (settings.animationIntensity || 1));

  // Determine type
  const isRain = weatherMain.includes('rain') || weatherMain.includes('drizzle');
  const isSnow = weatherMain.includes('snow');

  if (!isRain && !isSnow) return null;
  if (!settings.animations || count <= 0) return null; // Disable if off

  return isRain ? <Rain wind={windSpeed} count={count} /> : <Snow wind={windSpeed} count={count} />;
}

function Rain({ wind = 0, count = 5000 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Initialize state
  const particles = useMemo(() => {
    return new Array(count).fill(0).map(() => ({
      x: (Math.random() - 0.5) * 50,
      y: Math.random() * 40,
      z: (Math.random() - 0.5) * 50,
      velocity: 0.5 + Math.random() * 0.5
    }));
  }, [count]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    // Wind vector calculation
    const windX = wind * 0.1; 
    const angle = Math.atan2(windX, -1); // Angle based on wind vs gravity (-1)

    particles.forEach((p, i) => {
      // Update Physics
      p.y -= p.velocity;
      p.x += windX * 0.1;

      // Reset
      if (p.y < -10) {
        p.y = 40;
        p.x = (Math.random() - 0.5) * 50;
      }

      // Update Instance
      dummy.position.set(p.x, p.y, p.z);
      // Stretch based on velocity and rotate to match fall vector
      dummy.scale.set(0.05, 0.8, 0.05); 
      dummy.rotation.z = -angle; 
      
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#aaccff" transparent opacity={0.6} roughness={0} metalness={0.8} />
    </instancedMesh>
  );
}

function Snow({ wind = 0, count = 3000 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return new Array(count).fill(0).map(() => ({
      x: (Math.random() - 0.5) * 50,
      y: Math.random() * 40,
      z: (Math.random() - 0.5) * 50,
      velocity: 0.05 + Math.random() * 0.1,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      phase: Math.random() * Math.PI * 2
    }));
  }, [count]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.getElapsedTime();

    particles.forEach((p, i) => {
      // Physics
      p.y -= p.velocity;
      
      // Turbulence
      p.x += Math.sin(t + p.phase) * 0.02 + wind * 0.01;
      p.z += Math.cos(t + p.phase) * 0.02;

      // Reset
      if (p.y < -10) {
        p.y = 40;
        p.x = (Math.random() - 0.5) * 50;
        p.z = (Math.random() - 0.5) * 50;
      }

      // Update Instance
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.x += p.rotationSpeed;
      dummy.rotation.y += p.rotationSpeed;
      dummy.scale.set(0.15, 0.15, 0.15); // Flakes are small but visible

      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} /> {/* Low poly sphere-ish for fluffy snow */}
      <meshStandardMaterial color="#ffffff" transparent opacity={0.8} />
    </instancedMesh>
  );
}
