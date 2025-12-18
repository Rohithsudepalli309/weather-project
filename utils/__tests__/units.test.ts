import { describe, it, expect } from 'vitest';
import { convertTemp, convertSpeed, getSpeedUnitLabel } from '../units';

describe('Unit Conversion Utilities', () => {
  
  describe('convertTemp', () => {
    it('returns Celsius (identity) when unit is C', () => {
      expect(convertTemp(25, 'C')).toBe(25);
      expect(convertTemp(0, 'C')).toBe(0);
      expect(convertTemp(-10, 'C')).toBe(-10);
    });

    it('converts to Fahrenheit when unit is F', () => {
      // 0C -> 32F
      expect(convertTemp(0, 'F')).toBe(32);
      // 25C -> 77F
      expect(convertTemp(25, 'F')).toBe(77);
      // 100C -> 212F
      expect(convertTemp(100, 'F')).toBe(212);
      // -40C -> -40F
      expect(convertTemp(-40, 'F')).toBe(-40);
    });
  });

  describe('convertSpeed', () => {
    // Input is assumed to be m/s
    
    it('converts m/s to km/h', () => {
      // 10 m/s * 3.6 = 36 km/h
      expect(convertSpeed(10, 'km/h')).toBe(36);
    });

    it('converts m/s to mph', () => {
      // 10 m/s * 2.23694 = 22.3694 -> 22
      expect(convertSpeed(10, 'mph')).toBe(22);
    });

    it('converts m/s to knots', () => {
      // 10 m/s * 1.94384 = 19.4384 -> 19
      expect(convertSpeed(10, 'knots')).toBe(19);
    });

    it('returns m/s (identity) when default', () => {
      expect(convertSpeed(10, 'm/s')).toBe(10);
    });
  });

  describe('getSpeedUnitLabel', () => {
    it('returns correct labels', () => {
      expect(getSpeedUnitLabel('mph')).toBe('mph');
      expect(getSpeedUnitLabel('knots')).toBe('knots');
      expect(getSpeedUnitLabel('m/s')).toBe('m/s');
      expect(getSpeedUnitLabel('km/h')).toBe('km/h');
      // Fallback
      expect(getSpeedUnitLabel('unknown')).toBe('km/h');
    });
  });
});
