import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Cloud } from '@react-three/drei';
// import { EffectComposer, Bloom, Vignette, Noise, ChromaticAberration } from '@react-three/postprocessing';
// import { BlendFunction } from 'postprocessing';
import { useState, useMemo, useRef } from 'react';
import * as THREE from 'three';
import * as SunCalc from 'suncalc';

import { calculateCelestialPosition, isDaytime } from '@/utils/celestial';
import { useWeatherStore } from '@/store/useWeatherStore';
import { ParticleSystem } from './WeatherParticles';
import { WeatherEnvironment } from './WeatherEnvironment';
import { Moon } from './Moon';
import { ReactiveGround } from './ReactiveGround';
import { WindIndicator } from './WindIndicator';
import { ShootingStars } from './Effects/ShootingStars';
import { PerformanceMonitor } from './Monitoring/PerformanceMonitor';

function AnimatedClouds({ windSpeed = 1, isDay }: { windSpeed: number, isDay: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  // Softer, more volumetric colors and lower opacity for realism
  const cloudColor = isDay ? "#f8fafc" : "#1e293b"; 
  const opacity = isDay ? 0.8 : 0.5;

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Slower, more majestic movement
      groupRef.current.rotation.y += delta * 0.005 * windSpeed;
    }
  });

  return (
    <group ref={groupRef} position={[0, 10, 0]}>
       {/* Layered clouds for depth */}
       <Cloud opacity={opacity} speed={0.2} segments={30} bounds={[20, 4, 20]} volume={6} color={cloudColor} fade={20} />
    </group>
  );
}

function SunDisplay({ pos }: { pos: THREE.Vector3 }) {
  return (
    <mesh position={pos}>
      <sphereGeometry args={[4, 32, 32]} />
      <meshStandardMaterial 
        color="#fbbf24" 
        emissive="#fbbf24" 
        emissiveIntensity={4} 
        toneMapped={false}
      />
    </mesh>
  );
}

interface CelestialBodiesProps {
  sunPos: THREE.Vector3;
  moonPos: THREE.Vector3;
  moonPhase: number;
  isDay: boolean;
  uvi: number;
  fidelity: string;
}

function CelestialBodies({ sunPos, moonPos, moonPhase, isDay, uvi, fidelity }: CelestialBodiesProps) {
  const sunIntensity = isDay ? 1.5 + (uvi / 10) : 0;
  const shouldCastShadow = fidelity !== 'low';

  return (
    <>
      <ambientLight intensity={isDay ? 0.4 : 0.05} color={isDay ? "#ffffff" : "#1e293b"} />
      
      {/* Realistic Sun/Moon Key Light */}
      <directionalLight 
        position={sunPos} 
        intensity={sunIntensity} 
        color={isDay ? "#fffbeb" : "#60a5fa"} // Warm white day, cool blue night
        castShadow={shouldCastShadow}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02} // Reduces shadow acne
      />
      
      {/* Fill Light for depth */}
      <hemisphereLight 
        color={isDay ? "#bae6fd" : "#0f172a"} // Sky color
        groundColor={isDay ? "#f0f9ff" : "#020617"} // Bounce color
        intensity={isDay ? 0.6 : 0.3} 
      />

      {!isDay && (
         <pointLight position={moonPos} intensity={0.4} color="#aaccff" decay={0} distance={200} />
      )}

      {isDay && <SunDisplay pos={sunPos} />}
      
      <group position={moonPos} rotation={[0, 0, 0]}> 
         <Moon phase={moonPhase} />
      </group>

      <WeatherEnvironment isDay={isDay} sunPos={sunPos} />
      <AnimatedClouds windSpeed={1} isDay={isDay} />
    </>
  );
}

export function ThreeScene() {
  const { weather, location, settings } = useWeatherStore();
  
  const [defaultTime] = useState(() => Math.floor(Date.now() / 1000));
  const currentTime = weather?.current?.dt || defaultTime;
  const lat = location.lat;
  const lon = location.lon;
  const uvi = weather?.current?.uvi || 0;
  const weatherId = weather?.current?.weather?.[0]?.id || 800;
  const fidelity = settings.fidelity || 'high';

  const { sunPos, moonPos, moonPhase, isDay } = useMemo(() => {
    try {
      const date = new Date(currentTime * 1000);
      
      // Robust access to SunCalc (handle ESM and CJS bundling)
      const sunCalc = (SunCalc as any)?.default || SunCalc;
      if (!sunCalc || typeof sunCalc !== 'object') {
        throw new Error('SunCalc library not available');
      }

      const getPos = sunCalc.getPosition;
      const getMoonPos = sunCalc.getMoonPosition;
      const getMoonIllum = sunCalc.getMoonIllumination;

      if (typeof getPos !== 'function' || typeof getMoonPos !== 'function' || typeof getMoonIllum !== 'function') {
        throw new Error('SunCalc methods not found');
      }

      // Ensure lat/lon are valid numbers to prevent NaN positions
      const safeLat = typeof lat === 'number' && !isNaN(lat) ? lat : 0;
      const safeLon = typeof lon === 'number' && !isNaN(lon) ? lon : 0;

      const sPos = getPos(date, safeLat, safeLon);
      const mPos = getMoonPos(date, safeLat, safeLon);
      const mIllum = getMoonIllum(date);

      if (!sPos || !mPos || !mIllum) {
        throw new Error('SunCalc returned invalid data');
      }

      const sunCoords = calculateCelestialPosition(sPos.altitude, sPos.azimuth);
      const moonCoords = calculateCelestialPosition(mPos.altitude, mPos.azimuth);

      // Validate coordinates
      if (isNaN(sunCoords.x) || isNaN(sunCoords.y) || isNaN(moonCoords.x) || isNaN(moonCoords.y)) {
         throw new Error('Calculated coordinates are NaN');
      }

      const computedIsDay = isDaytime(sunCoords.y);

      return {
          sunPos: new THREE.Vector3(sunCoords.x, sunCoords.y, sunCoords.z),
          moonPos: new THREE.Vector3(moonCoords.x, moonCoords.y, moonCoords.z),
          moonPhase: mIllum.phase ?? 0.5,
          isDay: settings.autoTheme ? computedIsDay : (settings.manualTheme === 'day')
      };
    } catch (e) {
      console.error('3D Scene celestial calculation failed:', e);
      return { 
          sunPos: new THREE.Vector3(0, -50, 0), 
          moonPos: new THREE.Vector3(0, 50, 0), 
          moonPhase: 0.5, 
          isDay: false // Fallback to Night for safety
      };
    }
  }, [lat, lon, currentTime, settings.autoTheme, settings.manualTheme]);

  const canvasProps = useMemo(() => {
    switch (fidelity) {
      case 'low':
        return {
          dpr: [0.8, 1] as [number, number],
          shadows: false,
          gl: { antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' as const },
        };
      case 'medium':
        return {
          dpr: [1, 1.5] as [number, number],
          shadows: true,
          gl: { antialias: false, preserveDrawingBuffer: false },
        };
      case 'high':
      default:
        return {
          dpr: [1, 2] as [number, number],
          shadows: true,
          gl: { antialias: true, preserveDrawingBuffer: true },
        };
    }
  }, [fidelity]);

  // Reactive effect intensities
  // const isStorm = weatherId >= 200 && weatherId < 300;
  // const isRain = weatherId >= 300 && weatherId < 600;
  // const bloomIntensity = isStorm ? 1.5 : isRain ? 0.8 : 0.4;
  // const aberrationOffset = isStorm || isRain ? 0.002 : 0;

  return (
    <Canvas 
      key={fidelity}
      camera={{ position: [0, 5, 20], fov: 45 }} 
      {...canvasProps}
    >
      <CelestialBodies 
        sunPos={sunPos} 
        moonPos={moonPos} 
        moonPhase={moonPhase} 
        isDay={isDay} 
        uvi={uvi} 
        fidelity={fidelity} 
      />
      
      <ParticleSystem fidelity={fidelity} />
      <ShootingStars isDay={isDay} />
      <PerformanceMonitor />
      
      <ReactiveGround isDay={isDay} weatherId={weatherId} />

      <WindIndicator />
      
      <OrbitControls 
        enableZoom={false} 
        enablePan={false} 
        autoRotate={false} 
        maxPolarAngle={Math.PI / 2 - 0.1}
        minPolarAngle={0}
      />

      {/* Post-Processing Disabled for Stability
      {fidelity !== 'low' && (
        <EffectComposer multisampling={0} disableNormalPass>
           <Bloom luminanceThreshold={0.9} mipmapBlur intensity={bloomIntensity} />
           <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={new THREE.Vector2(aberrationOffset, aberrationOffset)} />
           <Vignette eskil={false} offset={0.1} darkness={0.4} />
           <Noise opacity={isRain ? 0.05 : 0.015} />
        </EffectComposer>
      )} 
      */}
    </Canvas>
  );
}
