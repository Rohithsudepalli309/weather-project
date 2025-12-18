import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  // Switch to Mapbox as requested
  const mapboxToken = process.env.MAPBOX_ACCESS_TOKEN || process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  
  // Fallback to OpenWeather if Mapbox token is missing (to prevent breaking app if user hasn't set it yet)
  // But ideally we want Mapbox.
  const useMapbox = !!mapboxToken;
  const openWeatherKey = process.env.OPENWEATHER_API_KEY;

  if (!useMapbox && !openWeatherKey) {
     return NextResponse.json({ error: 'Server configuration error: Missing Geocoding API Keys' }, { status: 500 });
  }

  try {
    let results: Array<{ id: string | number; name: string; lat: number; lon: number }> = [];

    if (useMapbox) {
      let url = '';
      if (lat && lon) {
        // Reverse: Mapbox uses lon,lat
        url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lon},${lat}.json?access_token=${mapboxToken}&types=place,locality&limit=1`;
      } else if (query) {
        // Forward
        url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${mapboxToken}&types=place,locality&limit=5`;
      } else {
         return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
      }

      const response = await axios.get(url);
      const features = response.data.features || [];

      results = features.map((feat: { id: string | number; place_name: string; center: [number, number] }) => ({
        id: feat.id,
        name: feat.place_name,
        lat: feat.center[1],
        lon: feat.center[0]
      }));

    } else {
      // OpenWeather Fallback (Legacy)
      let url = '';
      if (lat && lon) {
        url = `http://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${openWeatherKey}`;
      } else if (query) {
        url = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${openWeatherKey}`;
      }

      const response = await axios.get(url);
      const data = response.data || [];
      results = data.map((item: { lat: number; lon: number; name: string; country: string }) => ({
        id: `${item.lat}-${item.lon}`, 
        name: item.name ? `${item.name}, ${item.country}` : 'Unknown',
        lat: item.lat,
        lon: item.lon,
      }));
    }

    return NextResponse.json(results);

  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
        console.error('Geocoding API Error:', error.response?.data || error.message);
        return NextResponse.json(
          { error: 'Failed to fetch location data' },
          { status: error.response?.status || 500 }
        );
    }
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Geocoding Local Error:', message);
    return NextResponse.json({ error: 'Failed to fetch location data' }, { status: 500 });
  }
}
