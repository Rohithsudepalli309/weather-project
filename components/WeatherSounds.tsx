'use client';

import { useEffect, useRef } from 'react';
import { useWeatherStore } from '@/store/useWeatherStore';

export function WeatherSounds() {
  const { weather, settings } = useWeatherStore();
  const contextRef = useRef<AudioContext | null>(null);
  const windGainRef = useRef<GainNode | null>(null);
  const rainGainRef = useRef<GainNode | null>(null);
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      contextRef.current?.close();
    };
  }, []);

  // Initialize Audio Engine
  useEffect(() => {
    if (!settings.soundEnabled) {
      contextRef.current?.suspend();
      return;
    }

    const initAudio = async () => {
      if (!contextRef.current) {
        // Create Context
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        contextRef.current = ctx;

        // --- Wind Synthesis (Pink Noise) ---
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5; // Compensate for gain
        }

        const windSource = ctx.createBufferSource();
        windSource.buffer = noiseBuffer;
        windSource.loop = true;
        
        // Lowpass filter for "muffled" wind sound
        const windFilter = ctx.createBiquadFilter();
        windFilter.type = 'lowpass';
        windFilter.frequency.value = 400;

        const windGain = ctx.createGain();
        windGain.gain.value = 0;
        windGainRef.current = windGain;

        windSource.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(ctx.destination);
        windSource.start(0);


        // --- Rain Synthesis (White Noise) ---
        const rainBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const rainData = rainBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
           rainData[i] = Math.random() * 2 - 1;
        }

        const rainSource = ctx.createBufferSource();
        rainSource.buffer = rainBuffer;
        rainSource.loop = true;

        // Bandpass filter for "hissing" rain
        const rainFilter = ctx.createBiquadFilter();
        rainFilter.type = 'lowpass';
        rainFilter.frequency.value = 1000;

        const rainGain = ctx.createGain();
        rainGain.gain.value = 0;
        rainGainRef.current = rainGain;

        rainSource.connect(rainFilter);
        rainFilter.connect(rainGain);
        rainGain.connect(ctx.destination);
        rainSource.start(0);
      }
      
      // Resume if needed
      if (contextRef.current.state === 'suspended') {
        contextRef.current.resume();
      }
    };

    initAudio();
  }, [settings.soundEnabled]);

  // Update Volumes based on Weather
  useEffect(() => {
    if (!contextRef.current || !weather) return;
    
    const windSpeed = weather.current.wind_speed;
    const weatherMain = weather.current.weather[0].main.toLowerCase();
    const isRain = weatherMain.includes('rain') || weatherMain.includes('drizzle') || weatherMain.includes('thunderstorm');
    
    // Wind Volume: 0 to 60km/h maps to 0.0 to 0.3 gain (gentle)
    // We normalize speed/100, max 0.5
    const targetWindVol = Math.min(windSpeed / 100, 0.4);
    
    // Rain Volume
    const targetRainVol = isRain ? 0.2 : 0;

    const time = contextRef.current.currentTime;
    
    // Smooth fade transitions
    if (windGainRef.current) {
       windGainRef.current.gain.setTargetAtTime(targetWindVol, time, 2); // 2s fade
    }
    if (rainGainRef.current) {
       rainGainRef.current.gain.setTargetAtTime(targetRainVol, time, 1);
    }

  }, [weather, settings.soundEnabled]);

  return null; // Headless component
}
