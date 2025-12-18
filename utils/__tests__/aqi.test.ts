import { describe, expect, test } from 'vitest';
import { calculateAQI } from '../aqi';

describe('calculateAQI', () => {
  test('returns Good for 0-9.0', () => {
    // 0 ug/m3 -> 0 AQI
    expect(calculateAQI(0).aqi).toBe(0);
    expect(calculateAQI(0).label).toBe('Good');
    
    // 9.0 ug/m3 -> 50 AQI
    expect(calculateAQI(9.0).aqi).toBe(50);
  });

  test('returns Moderate for 9.1-35.4', () => {
    // 12.0 used to be Good, now Moderate (approx 58 AQI by interpolation 9.1-35.4 -> 51-100)
    // 12 is quite close to 9.1. 
    // Let's test standard values.
    
    // 9.1 is exactly 51
    expect(calculateAQI(9.1).aqi).toBe(51);
    expect(calculateAQI(9.1).label).toBe('Moderate');
  });

  test('returns Hazardous for very high values', () => {
    expect(calculateAQI(300).label).toBe('Hazardous');
  });
});
