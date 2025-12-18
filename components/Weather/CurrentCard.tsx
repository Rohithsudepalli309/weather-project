'use client';
import { useWeatherStore } from '@/store/useWeatherStore';
import { convertTemp } from '@/utils/units';
import { calculateAQI } from '@/utils/aqi';
import { useTranslations } from 'next-intl';

export function CurrentCard() {
  const { weather, location, settings } = useWeatherStore();
  const t = useTranslations('Weather');

  if (!weather) return null; // Or skeleton

  const current = weather.current;
  const temp = convertTemp(current.temp, settings.tempUnit);

  /* 
    SCIENTIFIC ACCURACY UPDATE:
    Instead of using the generic 1-5 index * 50, we calculate the real US EPA AQI 
    based on the primary pollutant (PM2.5) which is the standard driver.
  */
  const pm25 = weather.aqi?.list?.[0]?.components?.pm2_5 || 0;
  const { aqi, label } = calculateAQI(pm25);
  
  // Dynamic border color based on AQI HEX
  const getAqiClasses = (val: number) => {
    if (val <= 50) return 'bg-green-500/20 text-green-400 border-green-500/50'; 
    if (val <= 100) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
    if (val <= 150) return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
    if (val <= 200) return 'bg-red-500/20 text-red-400 border-red-500/50';
    if (val <= 300) return 'bg-purple-500/20 text-purple-400 border-purple-500/50';
    return 'bg-rose-900/20 text-rose-500 border-rose-900/50';
  };

  const high = convertTemp(weather.daily?.[0]?.temp?.max || current.temp, settings.tempUnit);
  const low = convertTemp(weather.daily?.[0]?.temp?.min || current.temp, settings.tempUnit);

  return (
    <div className="flex flex-col items-start p-8 animate-in fade-in zoom-in duration-700">
      {/* 
         DESIGN UPGRADE: 
         - Translucent glass container for main stats
         - Subtle top-down gradient for depth
      */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-br from-white/10 to-transparent rounded-[3rem] blur-xl opacity-0 hover:opacity-100 transition duration-1000" />
        
        <div className="relative">
            <div className="flex items-center gap-3 mb-2">
                 <h1 className="text-4xl font-bold tracking-tight text-white drop-shadow-lg">{location.name}</h1>
                 {/* Live Location Pulse */}
                 <span className="relative flex h-3 w-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-500"></span>
                 </span>
            </div>

            {/* Massive Temp with Material Depth */}
            <div className="relative flex items-start -ml-4">
              <span 
                className="text-[10rem] font-bold leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/70 drop-shadow-2xl"
                style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))' }}
              >
                {Math.round(Number(temp))}
              </span>
              <span className="text-6xl font-thin text-white/80 mt-8">°</span>
            </div>
            
            {/* Condition & H/L */}
            <div className="space-y-1 pl-2">
                <div className="text-3xl font-medium text-blue-100/90 capitalize drop-shadow-md">
                    {current.weather?.[0]?.description || ''}
                </div>
                <div className="text-lg text-blue-200/70 font-medium tracking-widest uppercase">
                    H:{Math.round(Number(high))}°  L:{Math.round(Number(low))}°
                </div>
            </div>
        </div>
      </div>

      {/* AQI Pill - Enhanced Glass */}
      <div className="mt-8 pl-2">
          <button className={`
             group relative px-6 py-3 rounded-2xl overflow-hidden
             border border-white/10 backdrop-blur-md shadow-lg
             transition-all duration-300 hover:scale-105 hover:shadow-cyan-500/20
             ${getAqiClasses(aqi)}
          `}>
             <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition duration-500" />
             <div className="relative flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${aqi <= 50 ? 'bg-green-400' : 'bg-yellow-400'} shadow-[0_0_10px_currentColor]`} />
                <span className="text-sm font-bold tracking-wide text-white uppercase opacity-90">
                    AQI {aqi} <span className="mx-1 text-white/40">|</span> {label}
                </span>
             </div>
          </button>
      </div>

      {/* 5-Day Forecast Header (Visual Divider) */}
      <div className="w-full mt-12 mb-4 pl-2 border-l-4 border-white/20">
         <h3 className="text-xl font-bold text-white/90 ml-4 tracking-wide uppercase">{t('daily_forecast')}</h3>
      </div>
    </div>
  );
}
