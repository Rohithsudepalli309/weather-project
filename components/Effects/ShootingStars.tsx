'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, useMemo, useState } from 'react';
import * as THREE from 'three';

interface ShootingStar {
  id: number;
  pos: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number; // 0 to 1
  maxLife: number;
  active: boolean;
  scale: number;
}

export function ShootingStars({ isDay }: { isDay: boolean }) {
  // Pool of stars
  const count = 5; 
  const [stars] = useState<ShootingStar[]>(() => 
    Array.from({ length: count }).map((_, i) => ({
      id: i,
      pos: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      life: 0,
      maxLife: 1,
      active: false,
      scale: 1,
    }))
  );

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    if (isDay || !meshRef.current) return;

    // Random spawn chance
    // Adjust probability: 1/100 chance per frame ~ 0.6 stars per second (at 60fps)
    if (Math.random() < 0.005) {
      const inactive = stars.find(s => !s.active);
      if (inactive) {
        inactive.active = true;
        inactive.life = 0;
        inactive.maxLife = 1 + Math.random(); // Duration 1-2s
        
        // Spawn high up, random direction
        const angle = Math.random() * Math.PI * 2;
        const radius = 30 + Math.random() * 20;
        const height = 30 + Math.random() * 10;
        
        inactive.pos.set(
          Math.cos(angle) * radius,
          height,
          Math.sin(angle) * radius
        );

        // Velocity: Always somewhat downwards and across
        // Target explicit point near ground for dramatic effect
        const targetX = (Math.random() - 0.5) * 40;
        const targetZ = (Math.random() - 0.5) * 40;
        const targetY = -10; 
        
        const dir = new THREE.Vector3(targetX, targetY, targetZ).sub(inactive.pos).normalize();
        const speed = 25 + Math.random() * 15; // Fast!
        inactive.velocity.copy(dir).multiplyScalar(speed);
        inactive.scale = 0.5 + Math.random() * 1.5;
      }
    }

    // Update active stars
    stars.forEach((star, i) => {
      if (!star.active) {
        // Hiding inactive stars
        dummy.position.set(0, -1000, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        meshRef.current!.setMatrixAt(i, dummy.matrix);
        return;
      }

      // Move
      star.pos.addScaledVector(star.velocity, delta);
      star.life += delta;

      // Kill if life over
      if (star.life > star.maxLife || star.pos.y < -10) {
        star.active = false;
        return;
      }

      // Render as a stretched mesh (simulating a line/trail)
      // Orient towards velocity
      dummy.position.copy(star.pos);
      
      // Look at direction
      const lookTarget = star.pos.clone().add(star.velocity);
      dummy.lookAt(lookTarget);
      
      // Stretch along Z (forward), thin on X/Y
      // Taper scale based on life (fade in/out)
      // Fade in fast, fade out slow
      const opacity = star.life < 0.1 ? star.life * 10 : 1 - (star.life / star.maxLife);
      const length = 5 * star.scale; 
      
      dummy.scale.set(0.1 * star.scale, 0.1 * star.scale, length);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (isDay) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      {/* A simple glowing box or cone stretched out */}
      <coneGeometry args={[1, 1, 8]} /> {/* Radius, Height, Segments */}
      <meshBasicMaterial 
        color="#ffffff" 
        transparent 
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
