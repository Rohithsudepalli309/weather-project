'use client';

import * as THREE from 'three';
import { extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';

// Create a custom ShaderMaterial for the Moon
const MoonMaterial = shaderMaterial(
  {
    uTime: 0,
    uPhase: 0.5, // 0 = New, 0.5 = Full
    uColorDay: new THREE.Color('#eeeeee'),
    uColorNight: new THREE.Color('#111111'),
    uSunPosition: new THREE.Vector3(10, 0, 0),
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform float uPhase;
    uniform vec3 uColorDay;
    uniform vec3 uColorNight;
    
    varying vec2 vUv;
    varying vec3 vNormal;
    
    float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }
    
    float noise(vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }

    void main() {
      // Texture noise
      float n = noise(vUv * 20.0); 
      float macro = noise(vUv * 5.0);
      
      vec3 surfaceColor = mix(uColorDay, uColorDay * 0.7, n * 0.2 + macro * 0.3);
      
      // Improved Phase Logic
      // Convert phase (0-1) to Light Direction
      // 0 = New (Light from behind), 0.5 = Full (Front), 1.0 = New
      float angle = (uPhase - 0.5) * 6.28318; // 2*PI
      vec3 lightDir = vec3(sin(angle), 0.0, cos(angle));
      
      // Lambertian diffuse
      float diff = max(dot(vNormal, lightDir), 0.0);
      
      // Soften terminator (Oren-Nayar approximation or just smoothstep)
      // Using smoothstep to create a slightly softer transition than raw dot product
      float intensity = smoothstep(-0.05, 0.05, dot(vNormal, lightDir));
      
      // Add Earthshine/Ambient to the dark side so it's not pure void
      float ambient = 0.05; 
      
      vec3 finalLighting = mix(uColorNight, surfaceColor, max(intensity, ambient));
      
      // Specular highlight for a bit of "glow" on the lit limb? 
      // Maybe not for moon, it's rough.
      
      gl_FragColor = vec4(finalLighting, 1.0);
    }
  `
);

extend({ MoonMaterial });

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      moonMaterial: any;
    }
  }
}

export function Moon({ phase = 0.5 }: { phase?: number }) {
  // Ensure phase is a valid number
  const safePhase = typeof phase === 'number' && !isNaN(phase) ? phase : 0.5;

  return (
    <mesh>
      <sphereGeometry args={[3, 64, 64]} />
      {/* @ts-expect-error - Custom shader material */}
      <moonMaterial uPhase={safePhase} transparent />
    </mesh>
  );
}
