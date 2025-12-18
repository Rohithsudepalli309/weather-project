'use client';
import { useWeatherStore } from '@/store/useWeatherStore';

export function WeatherSummary() {
  const { weather, location, loading, error } = useWeatherStore();

  if (loading) return <div className="sr-only" role="status">Loading weather data...</div>;
  if (error) return <div className="sr-only" role="alert">Error: {error}</div>;
  if (!weather || !weather.current) return <div className="sr-only">No weather data available. Search for a city.</div>;

  const current = weather.current;
  const desc = current.weather?.[0]?.description;
  const temp = Math.round(current.temp);
  const high = Math.round(weather.daily?.[0]?.temp?.max);
  const low = Math.round(weather.daily?.[0]?.temp?.min);
  const isDay = current.dt > current.sunrise && current.dt < current.sunset;

  // Generate detailed scene description
  let sceneDesc = `The 3D background displays a ${isDay ? 'daytime' : 'nighttime'} scene.`;
  
  if (isDay) {
    const hours = new Date(current.dt * 1000).getHours();
    const sunPos = hours < 12 ? 'rising in the east' : hours > 16 ? 'setting in the west' : 'high in the sky';
    sceneDesc += ` The sun is ${sunPos}.`;
  } else {
    // Basic moon phase approx from time (Not perfect but better than nothing for A11y text without complex math here)
    // Actually, we can just mention the moon is visible.
    sceneDesc += ' A glowing moon illuminates the night sky.';
  }

  if (desc?.includes('rain')) {
    sceneDesc += ' Raindrops are falling with dynamic splash effects on the screen.';
    if (desc.includes('heavy')) sceneDesc += ' Storm clouds are gathering overhead.';
  } else if (desc?.includes('cloud')) {
    sceneDesc += ' Clouds are drifting slowly across the sky.';
  } else if (desc?.includes('clear')) {
    sceneDesc += isDay ? ' The sky is clear with lens flare effects.' : ' The sky is clear with visible stars.';
  } else if (desc?.includes('snow')) {
     sceneDesc += ' Snowflakes are gently falling and accumulating.';
  }

  const text = `Current weather in ${location.name}: ${desc}, ${temp} degrees. High of ${high}, low of ${low}. ${sceneDesc}`;

  return (
    <div className="sr-only" role="region" aria-live="polite" aria-label="Live Weather Scene">
      {text}
    </div>
  );
}
