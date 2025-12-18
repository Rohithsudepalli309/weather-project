import { useWeatherStore, DailyWeather } from '@/store/useWeatherStore';
import { Cloud, Sun, CloudRain, CloudSnow, CloudLightning } from 'lucide-react';
import { convertTemp } from '@/utils/units';
import { useTranslations, useFormatter } from 'next-intl';

export function DailyForecast() {
  const { weather, settings } = useWeatherStore();
  const t = useTranslations('Weather');
  // const locale = useLocale();
  const format = useFormatter();

  if (!weather || !weather.daily) return null;

  const daily = weather.daily.slice(0, 7); // Show 7 days
  
  // Calculate Global Min/Max for correct bar scaling
  const allMins = daily.map(d => convertTemp(d.temp.min, settings.tempUnit));
  const allMaxs = daily.map(d => convertTemp(d.temp.max, settings.tempUnit));
  const weekMin = Math.min(...allMins);
  const weekMax = Math.max(...allMaxs);
  const range = weekMax - weekMin || 1; 

  const getIcon = (condition: string) => {
    if (condition.includes('thunder')) return <CloudLightning className="w-6 h-6 text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" />;
    if (condition.includes('rain')) return <CloudRain className="w-6 h-6 text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />;
    if (condition.includes('snow')) return <CloudSnow className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />;
    if (condition.includes('cloud')) return <Cloud className="w-6 h-6 text-gray-400" />;
    return <Sun className="w-6 h-6 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]" />;
  };

  return (
    <div className="w-full bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl">
      <h3 className="text-xl font-bold text-white mb-6 px-1">{t('7_day_forecast')}</h3>
      
      <div className="flex flex-col gap-2">
      {daily.map((day: DailyWeather, i: number) => {
        const date = new Date(day.dt * 1000);
        const dayName = i === 0 ? t('today') : format.dateTime(date, { weekday: 'long' });
        
        const dayMin = convertTemp(day.temp.min, settings.tempUnit);
        const dayMax = convertTemp(day.temp.max, settings.tempUnit);
        
        // Bar Positioning
        const leftPercent = ((dayMin - weekMin) / range) * 100;
        const widthPercent = ((dayMax - dayMin) / range) * 100;

        return (
          <div key={i} className="group grid grid-cols-[100px_50px_1fr] items-center gap-6 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 rounded-xl transition-colors">
            <span className="text-gray-300 font-medium text-sm capitalize">{dayName}</span>
            
            <div className="flex justify-center group-hover:scale-110 transition-transform duration-300">
              {getIcon(day.weather[0].description)}
            </div>
            
            {/* Temperature Range Bar */}
            <div className="flex items-center gap-4 w-full">
              <span className="text-sm text-gray-400 w-8 text-right font-mono">{Math.round(dayMin)}°</span>
              
              <div className="relative h-2 flex-1 bg-white/5 rounded-full overflow-hidden">
                 <div 
                   className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 via-teal-400 to-yellow-400 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                   style={{ 
                     left: `${leftPercent}%`, 
                     width: `${Math.max(widthPercent, 5)}%` 
                   }} 
                 />
              </div>
              
              <span className="text-sm text-white font-bold w-8 font-mono">{Math.round(dayMax)}°</span>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}
