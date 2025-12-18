'use client';

import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';

// Fix for default marker icon missing in React
// We don't need markers for Radar, but good to have if we act later
/*
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});
*/

interface LeafletMapProps {
  center: [number, number];
  zoom: number;
  timestamps: number[];
  currentIndex: number;
  layerType?: 'radar' | 'temp' | 'wind' | 'pressure';
}

// Component to handle map view updates when location changes
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function LeafletMapImpl({ center, zoom, timestamps, currentIndex, layerType = 'radar' }: LeafletMapProps) {
  return (
    <MapContainer 
      center={center} 
      zoom={zoom} 
      style={{ height: '100%', width: '100%', background: '#111' }}
      zoomControl={false}
      attributionControl={false} // Clean look
    >
      {/* Dark Base Map */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />

      {/* Conditional Layers */}
      {layerType === 'radar' && timestamps.map((ts, i) => (
         <TileLayer
           key={ts}
           url={`https://tile.rainviewer.com/radar/${ts}/256/{z}/{x}/{y}/2/1_1.png`}
           opacity={i === currentIndex ? 0.7 : 0}
           zIndex={10}
         />
      ))}

      {layerType !== 'radar' && (
        <TileLayer
          key={layerType}
          url={`/api/tiles/${layerType}/{z}/{x}/{y}`}
          opacity={0.6}
          zIndex={10}
        />
      )}

      <MapUpdater center={center} />
    </MapContainer>
  );
}
