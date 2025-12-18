'use client';
import { useWeatherStore, DailyWeather } from '@/store/useWeatherStore';

export function ForecastStrip() {
  const { weather } = useWeatherStore();

  if (!weather || !weather.daily) return null;

  // Take first 5 days
  const daily = weather.daily.slice(0, 5);

  return (
    <div className="p-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl">
      <h3 className="text-lg font-medium mb-4 text-gray-300">5-Day Forecast</h3>
      <div className="flex justify-between items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {daily.map((day: DailyWeather, i: number) => {
          const date = new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' });
          return (
            <div key={i} className="flex flex-col items-center min-w-[60px] p-3 rounded-2xl hover:bg-white/5 transition cursor-pointer">
              <span className="text-sm font-medium text-gray-400 mb-2">{date}</span>
              {/* Icon placeholder - replace with Lucide or 3D icon */}
              <div className="w-8 h-8 bg-blue-400/20 rounded-full mb-2 flex items-center justify-center text-xs">
                ☁️
              </div>
              <div className="flex flex-col items-center text-sm font-bold">
                 <span>{Math.round(day.temp.max)}°</span>
                 <span className="text-xs text-gray-500 font-normal">{Math.round(day.temp.min)}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
