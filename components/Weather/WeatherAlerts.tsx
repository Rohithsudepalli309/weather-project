'use client';

import { useWeatherStore } from '@/store/useWeatherStore';
import { AlertTriangle, ChevronRight, ChevronLeft } from 'lucide-react';
import { useState } from 'react';

export function WeatherAlerts() {
  const { weather } = useWeatherStore();
  const [currentAlertIndex, setCurrentAlertIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  if (!weather || !weather.alerts || weather.alerts.length === 0) return null;

  const alerts = weather.alerts;
  const alert = alerts[currentAlertIndex];
  
  const startTime = new Date(alert.start * 1000).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
  const endTime = new Date(alert.end * 1000).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });

  const nextAlert = () => {
    setCurrentAlertIndex((prev) => (prev + 1) % alerts.length);
  };

  const prevAlert = () => {
    setCurrentAlertIndex((prev) => (prev - 1 + alerts.length) % alerts.length);
  };

  return (
    <div className="w-full mb-6">
       <div className={`relative bg-red-500/20 backdrop-blur-md border border-red-500/30 rounded-2xl overflow-hidden transition-all duration-300 ${expanded ? 'p-6' : 'p-4'}`}>
          <div className="flex items-start justify-between">
             <div className="flex items-center gap-3">
                <AlertTriangle className="text-red-400 w-6 h-6 shrink-0 animate-pulse" />
                <div>
                   <h3 className="text-red-200 font-bold text-lg leading-tight">{alert.event}</h3>
                   <p className="text-red-300/80 text-xs mt-1">{alert.sender_name}</p>
                </div>
             </div>
             
             <div className="flex items-center gap-2">
                {alerts.length > 1 && (
                  <div className="flex items-center bg-black/20 rounded-lg mr-2">
                     <button onClick={(e) => { e.stopPropagation(); prevAlert(); }} className="p-1 hover:text-white text-red-300 transition"><ChevronLeft className="w-4 h-4" /></button>
                     <span className="text-xs text-red-300 font-mono px-1">{currentAlertIndex + 1}/{alerts.length}</span>
                     <button onClick={(e) => { e.stopPropagation(); nextAlert(); }} className="p-1 hover:text-white text-red-300 transition"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                )}
                <button 
                  onClick={() => setExpanded(!expanded)} 
                  className="text-red-300 hover:text-white text-sm bg-red-500/10 hover:bg-red-500/20 px-3 py-1 rounded-lg transition"
                >
                  {expanded ? 'Close' : 'Details'}
                </button>
             </div>
          </div>

          {expanded && (
             <div className="mt-4 pt-4 border-t border-red-500/20 text-red-100/90 text-sm whitespace-pre-line">
                <div className="flex justify-between text-xs text-red-300 mb-2 font-mono">
                   <span>Start: {startTime}</span>
                   <span>End: {endTime}</span>
                </div>
                {alert.description}
             </div>
          )}
       </div>
    </div>
  );
}
