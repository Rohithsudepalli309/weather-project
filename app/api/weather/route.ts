import { NextResponse } from 'next/server';
import axios from 'axios';

// Simple in-memory cache
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const cache: Record<string, { data: unknown; timestamp: number }> = {};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  if (!lat || !lon) {
    return NextResponse.json({ error: 'Missing lat or lon parameters' }, { status: 400 });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Server configuration error: Missing API Key' }, { status: 500 });
  }

  const cacheKey = `${lat},${lon}`;
  const now = Date.now();

  // Check cache
  if (cache[cacheKey] && now - cache[cacheKey].timestamp < CACHE_TTL_MS) {
    console.log('[CACHE] Hit');
    return NextResponse.json(cache[cacheKey].data);
  }

  try {
    // 1. Fetch Parallel Data Sources (Standard API)
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

    const [weatherRes, forecastRes, aqiRes] = await Promise.all([
      axios.get(weatherUrl),
      axios.get(forecastUrl),
      axios.get(aqiUrl)
    ]);

    const currentRaw = weatherRes.data;
    const forecastRaw = forecastRes.data;

    // 2. Transform Current Weather
    const current = {
      dt: currentRaw.dt,
      sunrise: currentRaw.sys.sunrise,
      sunset: currentRaw.sys.sunset,
      temp: currentRaw.main.temp,
      feels_like: currentRaw.main.feels_like,
      pressure: currentRaw.main.pressure,
      humidity: currentRaw.main.humidity,
      dew_point: currentRaw.main.temp - ((100 - currentRaw.main.humidity) / 5), // Approx
      uvi: 0, // Not available in free tier, defaulting to 0
      clouds: currentRaw.clouds.all,
      visibility: currentRaw.visibility,
      wind_speed: currentRaw.wind.speed,
      wind_deg: currentRaw.wind.deg,
      weather: currentRaw.weather
    };

    // 3. Transform Hourly (Take first 12 chunks -> 36 hours approx)
    const hourly = forecastRaw.list.slice(0, 12).map((item: { dt: number; main: { temp: number }; weather: any; pop: number }) => ({
      dt: item.dt,
      temp: item.main.temp,
      weather: item.weather,
      pop: item.pop
    }));

    // 4. Transform Daily (Aggregate 3-hour chunks into Days)
    const dailyMap: Record<string, { dt: number; temp_min: number; temp_max: number; weather: any; count: number }> = {};
    
    forecastRaw.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000).toDateString();
      if (!dailyMap[date]) {
        dailyMap[date] = {
           dt: item.dt,
           temp_min: item.main.temp_min,
           temp_max: item.main.temp_max,
           weather: item.weather[0],
           count: 1
        };
      } else {
        dailyMap[date].temp_min = Math.min(dailyMap[date].temp_min, item.main.temp_min);
        dailyMap[date].temp_max = Math.max(dailyMap[date].temp_max, item.main.temp_max);
        // Take mid-day icon roughly
        if (new Date(item.dt * 1000).getHours() >= 12 && new Date(item.dt * 1000).getHours() <= 15) {
             dailyMap[date].weather = item.weather[0];
        }
      }
    });

    const daily = Object.values(dailyMap).map((d) => ({
       dt: d.dt,
       temp: { min: d.temp_min, max: d.temp_max },
       weather: [d.weather]
    })).slice(0, 5); // Limit to 5 days

    const finalData = {
      current,
      hourly,
      daily,
      aqi: aqiRes.data
    };

    // Cache the result
    cache[cacheKey] = { data: finalData, timestamp: now };
    
    return NextResponse.json(finalData);
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
        console.error('API Error:', error.message);
        return NextResponse.json(
          { error: 'Failed to fetch weather data', details: error.response?.data?.message || error.message },
          { status: error.response?.status || 500 }
        );
    }
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Local Error:', message);
    return NextResponse.json({ error: 'Failed to fetch weather data' }, { status: 500 });
  }
}
