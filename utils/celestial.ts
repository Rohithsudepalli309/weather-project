export interface CelestialCoord {
  x: number;
  y: number;
  z: number;
}

/**
 * Converts altitude and azimuth (in radians) to 3D Cartesian coordinates.
 * Following Three.js coordinate system where:
 * Y is up, X is East-West, Z is North-South.
 * @param altitude Angle above the horizon
 * @param azimuth Angle from North (clockwise)
 * @param radius Distance from origin
 */
export const calculateCelestialPosition = (
  altitude: number,
  azimuth: number,
  radius: number = 50
): CelestialCoord => {
  // We offset azimuth by Math.PI to align with our 3D world if needed, 
  // but let's stick to consistent math from ThreeScene.
  const x = radius * Math.cos(altitude) * Math.sin(azimuth);
  const y = radius * Math.sin(altitude);
  const z = radius * Math.cos(altitude) * Math.cos(azimuth);

  return { x, y, z };
};

/**
 * Determines if it is day based on sun altitude (y-component).
 * We add a small buffer for dawn/dusk light.
 */
export const isDaytime = (y: number, threshold: number = -5.0): boolean => {
  return y > threshold;
};
