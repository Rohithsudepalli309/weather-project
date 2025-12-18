import { useWeatherStore, HourlyWeather } from '@/store/useWeatherStore';
import { Cloud, Sun, CloudRain, CloudSnow, Moon, CloudLightning } from 'lucide-react';
import { convertTemp } from '@/utils/units';
import { useTranslations, useLocale } from 'next-intl';

export function HourlyForecast() {
  const { weather, settings } = useWeatherStore();
  const t = useTranslations('Weather');
  const locale = useLocale();

  if (!weather || !weather.hourly) return null;

  // Take next 24 hours for a comprehensive view
  const hourly = weather.hourly.slice(0, 24);
  
  const temps = hourly.map((h: HourlyWeather) => convertTemp(h.temp, settings.tempUnit));
  const min = Math.min(...temps) - 2;
  const max = Math.max(...temps) + 2;
  const range = max - min || 1;

  // Generate Smooth Path (Catmull-Rom or standard cubic bezier would be best, but polyline is safer for now without d3)
  // Let's stick to polyline but add a nice fill.
  const points = hourly.map((h: HourlyWeather, i: number) => {
    const t = convertTemp(h.temp, settings.tempUnit);
    const x = (i / (hourly.length - 1)) * 100; // Percentage X
    const y = 100 - ((t - min) / range) * 100; // Percentage Y (inverted)
    return `${x},${y}`;
  }).join(' ');

  const getIcon = (condition: string, isNight: boolean) => {
    if (condition.includes('thunder')) return <CloudLightning className="w-5 h-5 text-purple-400" />;
    if (condition.includes('rain')) return <CloudRain className="w-5 h-5 text-blue-400" />;
    if (condition.includes('cloud')) return <Cloud className="w-5 h-5 text-gray-400" />;
    if (condition.includes('snow')) return <CloudSnow className="w-5 h-5 text-white" />;
    return isNight ? <Moon className="w-5 h-5 text-blue-200" /> : <Sun className="w-5 h-5 text-yellow-400" />;
  };

  return (
    <div className="w-full p-8 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative group">
      <div className="flex justify-between items-center mb-6 relative z-10 px-1">
        <h3 className="text-xl font-bold text-white">{t('24_hour_forecast')}</h3>
        <span className="text-xs text-blue-300 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">{t('hourly_trend')}</span>
      </div>
      
      <div className="relative h-[180px] w-full mt-4">
          {/* Scrollable Container if needed, but fitting 24h in one view is tight. 
              Let's allow horizontal scroll if it gets too cramped? 
              For now, fit to width (responsive SVG)
          */}
          
          {/* SVG Curve Layer */}
          <div className="absolute inset-0 z-0">
             <svg 
                viewBox="0 0 100 100" 
                preserveAspectRatio="none" 
                className="w-full h-full overflow-visible"
                aria-label="24-hour temperature trend chart"
                role="img"
              >
                <title>24-hour temperature trend</title>
                <defs>
                  <linearGradient id="gradientCurve" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
                  </linearGradient>
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                     <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                     <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                     </feMerge>
                  </filter>
                </defs>
                
                {/* Area Fill */}
                <path d={`M0,100 ${points.split(' ').map(p => 'L' + p.replace(',', ' ')).join(' ')} L100,100 Z`} fill="url(#gradientCurve)" />
                
                {/* Stroke Line */}
                <polyline 
                    points={points} 
                    fill="none" 
                    stroke="#60a5fa" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    vectorEffect="non-scaling-stroke" 
                    filter="url(#glow)"
                />
                
                {/* Interactive/Static Dots */}
                 {hourly.map((h: HourlyWeather, i: number) => {
                   const x = (i / (hourly.length - 1)) * 100;
                   const t = convertTemp(h.temp, settings.tempUnit);
                   const y = 100 - ((t - min) / range) * 100;
                   // Show dot only every 3rd point to reduce clutter, or all if desktop
                   // Let's show all but make them tiny
                   return (
                      <circle key={i} cx={x} cy={y} r="1.5" fill="white" stroke="#3b82f6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                   );
                 })}
             </svg>
          </div>

          {/* Data Labels Layer */}
          <div className="absolute inset-0 flex justify-between z-10 w-full h-full pointer-events-none">
             {hourly.map((h: HourlyWeather, i: number) => {
                // Show label every 3 hours (0, 3, 6...) or if just 12 items show all.
                // 24 items is too many labels.
                if (i % 3 !== 0 && i !== 0 && i !== hourly.length - 1) return <div key={i} className="flex-1" />;

                const temp = convertTemp(h.temp, settings.tempUnit);
                const date = new Date(h.dt * 1000);
                const time = date.toLocaleTimeString(locale, { hour: 'numeric', hour12: true }).replace(' ', ''); // 5PM
                const isNight = date.getHours() >= 18 || date.getHours() <= 6;
                const yPercent = 100 - ((temp - min) / range) * 100;
                
                const pointY = (yPercent / 100 * 100); // % from top of svg container

                return (
                  <div key={i} className="flex flex-col items-center h-full relative" style={{ width: `${100/24}%` }}>
                     {/* Temp Label floating above curve */}
                     <span 
                        className="absolute text-sm font-bold text-white transition-opacity duration-300 shadow-black drop-shadow-md" 
                        style={{ top: `${pointY}%`, transform: 'translateY(-25px)' }} 
                     >
                       {Math.round(temp)}°
                     </span>

                     {/* Icons & Time at bottom */}
                     <div className="mt-auto mb-1 flex flex-col items-center gap-1">
                       <div className="transform scale-75">{getIcon(h.weather[0].description, isNight)}</div>
                       <span className="text-[10px] text-gray-400 font-medium">{time}</span>
                     </div>
                  </div>
                );
             })}
          </div>
      </div>
    </div>
  );
}
