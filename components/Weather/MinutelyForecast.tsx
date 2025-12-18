'use client';

import { useWeatherStore } from '@/store/useWeatherStore';

export function MinutelyForecast() {
  const { weather } = useWeatherStore();
  const minutely = weather?.minutely;

  // Only render if we have data AND there is precipitation
  if (!minutely || minutely.length === 0) return null;
  
  // Check if there is any rain in next 60 mins
  const hasRain = minutely.some(m => m.precipitation > 0);
  if (!hasRain) return null; // Don't show empty graph if clear

  // Normalize data for chart
  // Precipitation is mm/h. 
  // Visual limit: 10mm/h is heavy. 
  const maxVal = Math.max(...minutely.map(m => m.precipitation), 5); // Minimum scale 5mm
  
  return (
    <div className="w-full p-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-lg animate-in fade-in slide-in-from-bottom-4">
      <h3 className="text-xl font-bold text-white mb-2">Next Hour Precipitation</h3>
      <div className="text-sm text-gray-400 mb-4">Minutely intensity (mm/h)</div>
      
      <div className="relative w-full h-[80px]">
         <svg viewBox="0 0 60 40" preserveAspectRatio="none" className="w-full h-full">
            {/* Guide Lines */}
            <line x1="0" y1="20" x2="60" y2="20" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" strokeDasharray="2 2" />

            {/* Bars */}
            {minutely.map((m, i) => {
               // Bar Height
               const h = (m.precipitation / maxVal) * 40;
               return (
                 <rect
                   key={i}
                   x={i} // 0 to 59
                   y={40 - h}
                   width="0.8"
                   height={h}
                   fill="#60a5fa" // Blue-400
                   rx="0.2"
                   className="hover:fill-blue-300 transition-colors"
                 />
               );
            })}
         </svg>
         
         {/* Labels */}
         <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Now</span>
            <span>15m</span>
            <span>30m</span>
            <span>45m</span>
            <span>60m</span>
         </div>
      </div>
    </div>
  );
}
