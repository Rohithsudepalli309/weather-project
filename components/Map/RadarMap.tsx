'use client';

import { useWeatherStore } from '@/store/useWeatherStore';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';

// Dynamic import to avoid SSR window issues
const LeafletMap = dynamic(() => import('./LeafletMapImpl'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-white/5 flex items-center justify-center text-gray-400">Loading Map...</div>
});

import { Thermometer, Wind, Gauge, Zap } from 'lucide-react';

export function RadarMap() {
  const { location } = useWeatherStore();
  const t = useTranslations('Weather');

  // Animation & Layer State
  const [activeLayer, setActiveLayer] = useState<'radar' | 'temp' | 'wind' | 'pressure'>('radar');
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loading, setLoading] = useState(true);

  // Fetch RainViewer Timestamps (Only for radar)
  useEffect(() => {
    if (activeLayer !== 'radar') {
      setLoading(false);
      return;
    }

    const fetchMaps = async () => {
      try {
        setLoading(true);
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        const data = await res.json();
        
        if (data.radar && data.radar.past) {
             const allFrames = [...data.radar.past, ...(data.radar.nowcast || [])];
             const recentFrames = allFrames.slice(-10);
             const times = recentFrames.map((f: any) => f.time);
             setTimestamps(times);
             setCurrentIndex(times.length - 1);
        }
      } catch (e) {
        console.error("Failed to load radar frames", e);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMaps();
  }, [activeLayer]);

  // Animation Loop (Only for radar)
  useEffect(() => {
    if (!isPlaying || timestamps.length === 0 || activeLayer !== 'radar') return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % timestamps.length);
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, timestamps, activeLayer]);

  // Calculate generic display time
  const currentTime = timestamps[currentIndex];
  const timeLabel = currentTime ? new Date(currentTime * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

  const layers = [
    { id: 'radar', name: t('map_layers.radar'), icon: Zap },
    { id: 'temp', name: t('map_layers.temp'), icon: Thermometer },
    { id: 'wind', name: t('map_layers.wind'), icon: Wind },
    { id: 'pressure', name: t('map_layers.pressure'), icon: Gauge },
  ] as const;

  return (
    <div className="w-full h-[450px] rounded-3xl overflow-hidden border border-white/10 shadow-lg relative group bg-black/50" role="region" aria-label="Weather Map">
      
      <LeafletMap 
        center={[location.lat, location.lon]} 
        zoom={6} 
        timestamps={timestamps} 
        currentIndex={currentIndex} 
        layerType={activeLayer}
      />
      
      {/* Top Layer Switcher */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none z-[1000]">
        <div 
          className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white border border-white/10 flex items-center gap-2"
          aria-live="polite"
        >
          {layers.find(l => l.id === activeLayer)?.name} {t('map_layers.layer')}
        </div>

        <nav className="flex bg-black/60 backdrop-blur-md p-1 rounded-2xl border border-white/10 pointer-events-auto" aria-label="Map Layers">
          {layers.map(l => {
            const Icon = l.icon;
            return (
              <button
                key={l.id}
                onClick={() => setActiveLayer(l.id)}
                aria-pressed={activeLayer === l.id}
                className={`p-2 rounded-xl transition-all duration-300 flex items-center gap-2 ${
                  activeLayer === l.id 
                    ? 'bg-blue-500 text-white shadow-lg' 
                    : 'text-gray-400 hover:text-white'
                }`}
                title={l.name}
              >
                <Icon size={18} aria-hidden="true" />
                <span className={`text-xs font-medium hidden md:block ${activeLayer === l.id ? 'block' : 'hidden'}`}>
                  {l.name}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sr-only" aria-live="polite">
        {loading ? t('map_status.syncing') : `${t('map_layers.layer')} ${layers.find(l => l.id === activeLayer)?.name}`}
        {activeLayer === 'radar' && `Time: ${timeLabel}`}
      </div>

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-[1000] text-white" aria-busy="true">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-sm font-medium tracking-wide">{t('map_status.syncing')}</span>
          </div>
        </div>
      )}

      {/* Controls - Only for Animated Radar */}
      {!loading && activeLayer === 'radar' && timestamps.length > 0 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-xl rounded-2xl px-6 py-3 flex flex-col items-center gap-3 border border-white/10 z-[1000] w-[90%] md:w-auto transition-all shadow-2xl">
             <div className="flex items-center gap-6 w-full">
               <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? "Pause Radar Animation" : "Play Radar Animation"}
                  className="w-10 h-10 flex items-center justify-center bg-blue-500 hover:bg-blue-600 rounded-full text-white transition-all shadow-lg active:scale-95 text-lg"
               >
                  {isPlaying ? '⏸' : '▶'}
               </button>
               
               <div className="flex-1 flex flex-col gap-1">
                 <input 
                    type="range"
                    min={0}
                    max={timestamps.length - 1}
                    value={currentIndex}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setCurrentIndex(parseInt(e.target.value));
                    }}
                    aria-label="Radar Time Slider"
                    className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-blue-500"
                 />
                 <div className="flex justify-between text-[10px] text-white/40 uppercase tracking-tighter">
                    <span>{new Date(timestamps[0] * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="text-white font-bold">{timeLabel}</span>
                    <span>{t('map_status.latest')}</span>
                 </div>
               </div>
             </div>
          </div>
      )}
    </div>
  );
}
