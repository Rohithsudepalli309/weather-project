import { Sky, Stars } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { useWeatherStore } from '@/store/useWeatherStore';

export function WeatherEnvironment({ isDay, sunPos }: { isDay: boolean, sunPos: THREE.Vector3 }) {
  const { weather } = useWeatherStore();
  
  const weatherId = weather?.current?.weather?.[0]?.id || 800; // Default Clear
  
  const config = useMemo(() => {
    // Enhanced day logic
    if (isDay) {
       if (weatherId >= 200 && weatherId < 600) {
          // Storm/Rain: Moody, dark desaturated blue-grey. High turbidity.
          return { fogColor: '#334155', fogDensity: 0.03, skyTurbidity: 8, skyRayleigh: 4, mieCoeff: 0.05, mieDir: 0.7 }; 
       } else if (weatherId >= 600 && weatherId < 700) {
          // Snow: Pure whiteout/soft grey. High scattering.
          return { fogColor: '#f1f5f9', fogDensity: 0.06, skyTurbidity: 2, skyRayleigh: 0.5, mieCoeff: 0.08, mieDir: 0.9 }; 
       } else if (weatherId >= 700 && weatherId < 800) {
          // Atmosphere (Mist/Smoke/Haze): Thick, mysterious fog.
          return { fogColor: '#94a3b8', fogDensity: 0.04, skyTurbidity: 10, skyRayleigh: 2, mieCoeff: 0.1, mieDir: 0.8 };
       } else if (weatherId > 800) {
          // Cloudy: Neutral grey.
          return { fogColor: '#cbd5e1', fogDensity: 0.025, skyTurbidity: 4, skyRayleigh: 1, mieCoeff: 0.02, mieDir: 0.8 };
       } else {
          // Clear: Crisp, deep blue sky. Low turbidity for clarity.
          return { fogColor: '#dbeafe', fogDensity: 0.008, skyTurbidity: 0.2, skyRayleigh: 0.2, mieCoeff: 0.003, mieDir: 0.8 };
       }
    } else {
       // Enhanced Night logic (Deep Space Blue instead of pure black)
       return { fogColor: '#0f172a', fogDensity: 0.02, skyTurbidity: 0, skyRayleigh: 0, mieCoeff: 0, mieDir: 0 };
    }
  }, [weatherId, isDay]);

  return (
    <>
      <color attach="background" args={[config.fogColor]} />
      <fogExp2 attach="fog" args={[config.fogColor, config.fogDensity]} />

      {isDay && (
        <Sky 
          sunPosition={sunPos} 
          turbidity={config.skyTurbidity} 
          rayleigh={config.skyRayleigh} 
          mieCoefficient={config.mieCoeff} 
          mieDirectionalG={config.mieDir}
          distance={450000}
        />
      )}
      {!isDay && (
        <>
            <Stars radius={100} depth={50} count={9000} factor={4} saturation={0.5} fade speed={1} />
             {/* Subtle night gradient using Hemisphere light to fake sky glow? Or just rely on fog */}
        </>
      )}
    </>
  );
}
