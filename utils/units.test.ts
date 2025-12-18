import { describe, it, expect } from 'vitest';
import { convertTemp, convertSpeed } from './units';

describe('convertTemp', () => {
  it('should return rounded Celsius when unit is C', () => {
    expect(convertTemp(25.4, 'C')).toBe(25);
    expect(convertTemp(0, 'C')).toBe(0);
    expect(convertTemp(-10.6, 'C')).toBe(-11);
  });

  it('should convert Celsius to Fahrenheit and round when unit is F', () => {
    expect(convertTemp(0, 'F')).toBe(32);
    expect(convertTemp(100, 'F')).toBe(212);
    expect(convertTemp(25, 'F')).toBe(77);
    expect(convertTemp(-40, 'F')).toBe(-40);
  });
});

describe('convertSpeed', () => {
  const mps = 10; // 10 m/s

  it('should convert m/s to km/h', () => {
    expect(convertSpeed(mps, 'km/h')).toBe(36);
  });

  it('should convert m/s to mph', () => {
    expect(convertSpeed(mps, 'mph')).toBe(22);
  });

  it('should convert m/s to knots', () => {
    expect(convertSpeed(mps, 'knots')).toBe(19);
  });

  it('should return m/s when unit is m/s', () => {
    expect(convertSpeed(mps, 'm/s')).toBe(10);
  });

  it('should handle zero speed', () => {
    expect(convertSpeed(0, 'km/h')).toBe(0);
  });
});
