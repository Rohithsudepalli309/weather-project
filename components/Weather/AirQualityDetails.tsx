'use client';
import { useWeatherStore } from '@/store/useWeatherStore';
import { useTranslations } from 'next-intl';

export function AirQualityDetails() {
  const { weather } = useWeatherStore();
  const t = useTranslations('Weather');
  
  if (!weather || !weather.aqi || !weather.aqi.list || weather.aqi.list.length === 0) return null;

  const aqiData = weather.aqi.list[0];
  const components = aqiData.components; 

  const pollutants = [
    { label: 'O3', name: 'Ozone', val: components.o3, standard: 100 },
    { label: 'PM2.5', name: 'Fine PM', val: components.pm2_5, standard: 35 },
    { label: 'PM10', name: 'PM10', val: components.pm10, standard: 154 },
    { label: 'SO2', name: 'Sulfur Dioxide', val: components.so2, standard: 75 },
    { label: 'NO2', name: 'Nitrogen Dioxide', val: components.no2, standard: 100 },
    { label: 'CO', name: 'Carbon Monoxide', val: components.co, standard: 9000 },
  ];

  const aqiIndex = aqiData.main.aqi;
  
  // Dynamic AQI Configuration
  let summaryLabel = 'Good';
  let summaryColor = 'text-green-400';
  let barColor = 'bg-green-500';
  let summaryDesc = 'Air quality is satisfactory. Enjoy your outdoor activities.';
  
  if (aqiIndex === 2) { 
      summaryLabel = 'Fair'; summaryColor = 'text-yellow-400'; barColor = 'bg-yellow-500';
      summaryDesc = 'Air quality is acceptable. Sensitive groups should monitor conditions.'; 
  }
  if (aqiIndex === 3) { 
      summaryLabel = 'Moderate'; summaryColor = 'text-orange-400'; barColor = 'bg-orange-500';
      summaryDesc = 'Sensitive groups may experience health effects.'; 
  }
  if (aqiIndex === 4) { 
      summaryLabel = 'Poor'; summaryColor = 'text-red-400'; barColor = 'bg-red-500';
      summaryDesc = 'Everyone may begin to experience health effects.'; 
  }
  if (aqiIndex === 5) { 
      summaryLabel = 'Hazardous'; summaryColor = 'text-purple-400'; barColor = 'bg-purple-500';
      summaryDesc = 'Health warnings of emergency conditions. Avoid outdoor exertion.'; 
  }

  // Health Advice logic
  const getAdvice = (index: number) => {
    switch (index) {
      case 1: return [
        { title: t('health_advice.outdoor_exercise'), text: 'Perfect for outdoor exercise and recreation.', level: 'good' },
        { title: t('health_advice.ventilation'), text: 'Open windows to bring in fresh air.', level: 'good' }
      ];
      case 2: return [
        { title: t('health_advice.sensitive_groups'), text: 'Consider reducing prolonged outdoor exertion if you experience symptoms.', level: 'neutral' },
        { title: t('health_advice.ventilation'), text: 'Air quality is generally good for most.', level: 'good' }
      ];
      case 3: return [
        { title: t('health_advice.outdoor_exercise'), text: 'Consider reducing intense outdoor exercise.', level: 'warning' },
        { title: t('health_advice.sensitive_groups'), text: 'Wear a mask if you have respiratory issues.', level: 'warning' }
      ];
      case 4: return [
        { title: t('health_advice.outdoor_exercise'), text: 'Avoid prolonged outdoor exertion. Stay indoors.', level: 'danger' },
        { title: t('health_advice.protection'), text: 'Wear an N95 mask if you must go outside.', level: 'danger' }
      ];
      case 5: return [
        { title: t('health_advice.health_alert'), text: 'Stay indoors! Seek clean air shelters if needed.', level: 'danger' },
        { title: t('health_advice.sensitive_groups'), text: 'Avoid all physical activity outdoors.', level: 'danger' }
      ];
      default: return [];
    }
  };

  const advice = getAdvice(aqiIndex);

  return (
    <div className="w-full flex flex-col gap-8 pb-10">
      
      {/* Premium Summary Card */}
      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute right-0 top-0 w-64 h-64 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-end md:items-center relative z-10">
           <div>
               <h3 className="text-gray-400 font-bold uppercase tracking-widest text-sm mb-2">{t('aqi_index')}</h3>
               <div className={`text-5xl font-black ${summaryColor} drop-shadow-lg mb-1`}>{summaryLabel}</div>
               <p className="text-gray-300 max-w-md text-sm leading-relaxed">{summaryDesc}</p>
           </div>
           
           {/* Big AQI Number Badge */}
           <div className="mt-6 md:mt-0 flex flex-col items-center">
              <div className={`w-24 h-24 rounded-full border-4 border-white/10 flex items-center justify-center bg-white/5 shadow-inner backdrop-blur-md`}>
                 <span className={`text-4xl font-bold ${summaryColor}`}>{aqiIndex * 20}</span> {/* Mock numeric */}
              </div>
              <span className="text-xs text-gray-500 mt-2 font-mono">US AQI</span>
           </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-white/10 rounded-full mt-8 overflow-hidden relative">
           <div className={`absolute top-0 bottom-0 left-0 ${barColor} shadow-[0_0_15px_currentColor]`} style={{ width: `${(aqiIndex / 5) * 100}%` }} />
        </div>
      </div>

      {/* Health Advice Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {advice.map((item, i) => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${
                item.level === 'good' ? 'bg-green-500' : 
                item.level === 'warning' ? 'bg-orange-500' : 
                item.level === 'danger' ? 'bg-red-500' : 'bg-blue-500'
              }`} />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">{item.title}</h4>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>

      {/* Grid of Pollutants */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white px-2">{t('current_pollutants')}</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pollutants.map((p, i) => {
           const pct = Math.min((p.val / p.standard) * 100, 100);
           const isHigh = pct > 50;
           const statusColor = isHigh ? (pct > 100 ? 'text-red-400' : 'text-yellow-400') : 'text-green-400';
           const barColor = isHigh ? (pct > 100 ? 'bg-red-500' : 'bg-yellow-500') : 'bg-green-500';

           return (
              <div key={i} className="bg-white/5 backdrop-blur-xl border border-white/5 rounded-2xl p-5 hover:bg-white/10 transition-colors duration-300 group">
                 <div className="flex justify-between items-center mb-3">
                   <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{p.label}</span>
                   </div>
                   <div className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white/5 ${statusColor}`}>
                      {Math.round(p.val)} <span className="text-[10px] opacity-70">μg/m³</span>
                   </div>
                 </div>
                 
                 <div className="text-xs text-gray-500 mb-3">{p.name}</div>
                 
                 {/* Tiny Bar */}
                 <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${barColor} transition-all duration-1000`} style={{ width: `${pct}%` }} />
                 </div>
              </div>
           );
        })}
        </div>
      </div>
    </div>
  );
}
