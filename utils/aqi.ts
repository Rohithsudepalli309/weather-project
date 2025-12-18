// Utility to calculate US EPA AQI from PM2.5 concentration (ug/m3)
// Source: https://www.airnow.gov/aqi/aqi-basics/

export const calculateAQI = (pm25: number): { aqi: number; label: string; color: string } => {
  // Breakpoints for PM2.5 (ug/m3) -> AQI
  // C_low - C_high -> I_low - I_high
  const breakpoints = [
    // US EPA 2024 Standards for PM2.5 (ug/m3)
    // Good: 0 - 9.0
    // Moderate: 9.1 - 35.4
    // Unhealthy for Sensitive: 35.5 - 55.4
    // Unhealthy: 55.5 - 125.4
    // Very Unhealthy: 125.5 - 225.4
    // Hazardous: 225.5 - 500.4 (and beyond)
    
    // Note: 2024 Revision changed "Good" upper limit from 12.0 to 9.0
    { c: [0, 9.0], i: [0, 50], label: 'Good', color: '#22c55e' }, 
    { c: [9.1, 35.4], i: [51, 100], label: 'Moderate', color: '#eab308' },
    { c: [35.5, 55.4], i: [101, 150], label: 'Unhealthy for Sensitive Groups', color: '#f97316' },
    { c: [55.5, 125.4], i: [151, 200], label: 'Unhealthy', color: '#ef4444' }, 
    { c: [125.5, 225.4], i: [201, 300], label: 'Very Unhealthy', color: '#a855f7' },
    { c: [225.5, 500.4], i: [301, 500], label: 'Hazardous', color: '#7e22ce' },
  ];

  const bp = breakpoints.find(b => pm25 >= b.c[0] && pm25 <= b.c[1]) || breakpoints[breakpoints.length - 1];
  
  // Linear Interpolation Equation:
  // Ip = [(I_hi - I_lo) / (BP_hi - BP_lo)] * (Cp - BP_lo) + I_lo
  
  const cLow = bp.c[0];
  const cHigh = bp.c[1];
  const iLow = bp.i[0];
  const iHigh = bp.i[1];

  const aqi = Math.round(((iHigh - iLow) / (cHigh - cLow)) * (pm25 - cLow) + iLow);

  return { 
    aqi: Math.max(0, aqi), // validation
    label: bp.label,
    color: bp.color
  };
};
