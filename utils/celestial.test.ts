import { describe, it, expect } from 'vitest';
import { calculateCelestialPosition, isDaytime } from './celestial';

describe('calculateCelestialPosition', () => {
  it('should place object at Zenith when altitude is PI/2', () => {
    const pos = calculateCelestialPosition(Math.PI / 2, 0, 100);
    expect(Math.round(pos.x)).toBe(0);
    expect(Math.round(pos.y)).toBe(100);
    expect(Math.round(pos.z)).toBe(0);
  });

  it('should place object on Horizon when altitude is 0', () => {
    const pos = calculateCelestialPosition(0, 0, 50);
    expect(Math.round(pos.x)).toBe(0);
    expect(Math.round(pos.y)).toBe(0);
    expect(Math.round(pos.z)).toBe(50);
  });

  it('should respect radius', () => {
    const pos = calculateCelestialPosition(0, 0, 10);
    expect(Math.round(pos.z)).toBe(10);
  });
});

describe('isDaytime', () => {
  it('should return true for sun above threshold', () => {
    expect(isDaytime(10)).toBe(true);
    expect(isDaytime(0)).toBe(true);
    expect(isDaytime(-4)).toBe(true);
  });

  it('should return false for sun below threshold', () => {
    expect(isDaytime(-10)).toBe(false);
    expect(isDaytime(-6)).toBe(false);
  });
});
