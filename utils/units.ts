export const convertTemp = (temp: number, unit: 'C' | 'F'): number => {
  if (unit === 'F') {
    return Math.round((temp * 9) / 5 + 32);
  }
  return Math.round(temp);
};

export const convertSpeed = (speedKmh: number, unit: 'km/h' | 'mph' | 'm/s' | 'knots'): number => {
  // Speed input is assumed to be m/s from OpenWeather standard, 
  // BUT wait, in API route we used units=metric.
  // OpenWeather units=metric returns wind_speed in meters/sec.
  
  // Let's normalize input to m/s first just to be sure, or assume input is m/s
  const speedMs = speedKmh; // Actually input from store/API is m/s if metric.

  switch (unit) {
    case 'km/h':
      return Math.round(speedMs * 3.6);
    case 'mph':
      return Math.round(speedMs * 2.23694);
    case 'knots':
      return Math.round(speedMs * 1.94384);
    case 'm/s':
    default:
      return Math.round(speedMs);
  }
};

export const getSpeedUnitLabel = (unit: string) => {
  if (unit === 'm/s') return 'm/s';
  if (unit === 'mph') return 'mph';
  if (unit === 'knots') return 'knots';
  return 'km/h';
}
