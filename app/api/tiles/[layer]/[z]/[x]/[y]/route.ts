import { NextRequest, NextResponse } from 'next/server';

const LAYER_MAP: Record<string, string> = {
  temp: 'temp_new',
  wind: 'wind_new',
  pressure: 'pressure_new',
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ layer: string; z: string; x: string; y: string }> }
) {
  const { layer, z, x, y } = await params;
  const owmLayer = LAYER_MAP[layer] || layer;
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return new NextResponse('API Key missing', { status: 500 });
  }

  const url = `https://tile.openweathermap.org/map/${owmLayer}/${z}/${x}/${y}.png?appid=${apiKey}`;

  try {
    const response = await fetch(url);
    
    if (!response.ok) {
       console.error(`Failed to fetch tile: ${response.statusText}`, url);
       return new NextResponse('Error fetching tile', { status: response.status });
    }

    const blob = await response.blob();
    return new NextResponse(blob, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Tile proxy error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
