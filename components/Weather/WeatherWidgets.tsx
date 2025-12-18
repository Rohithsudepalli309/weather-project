'use client';
import { useWeatherStore } from '@/store/useWeatherStore';
import { convertSpeed, getSpeedUnitLabel } from '@/utils/units';
import { useTranslations, useFormatter } from 'next-intl';
// import { ArrowUp, Droplets, Sun, Wind, Gauge, Eye, Sunrise, Sunset, Compass, Thermometer } from 'lucide-react';

interface DetailCardProps {
  title: string;
  value: string | number;
  children: React.ReactNode;
  footer?: string;
  className?: string;
}

// Reusable Card Component with Glassmorphism
function DetailCard({ title, value, children, footer, className = '' }: DetailCardProps) {
  return (
    <div className={`bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 flex flex-col justify-between h-[220px] shadow-xl relative overflow-hidden group ${className}`}>
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      
      <div className="relative z-10 w-full flex justify-between items-start">
         <div>
            <h4 className="text-gray-300 text-xs font-bold mb-1 uppercase tracking-wider opacity-80">{title}</h4>
            <div className="text-3xl font-bold text-white drop-shadow-md">{value}</div>
         </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center relative z-10 w-full h-full">
        {children}
      </div>
      
      {footer && <div className="text-xs text-gray-400 mt-2 relative z-10 font-medium">{footer}</div>}
    </div>
  );
}


export function WeatherWidgets() {
  const { weather, settings } = useWeatherStore();
  const t = useTranslations('Weather');
  const format = useFormatter();
  if (!weather || !weather.current) return null;

  const { current } = weather;
  const sys = weather.current.sunrise ? weather.current : weather.daily?.[0];

  const uv = current.uvi || 0;
  const windValue = convertSpeed(current.wind_speed, settings.windUnit);
  const windLabel = getSpeedUnitLabel(settings.windUnit);

  // Time calculations for Sunrise/Sunset Arc
  // Use current weather timestamp instead of Date.now() for hydration stability
  const now = weather.current.dt; 
  const sunriseTime = sys.sunrise || 0;
  const sunsetTime = sys.sunset || 0;
  
  // Calculate sun position percentage (0 to 100)
  let sunPercent = 0;
  if (now > sunriseTime && now < sunsetTime) {
      sunPercent = ((now - sunriseTime) / (sunsetTime - sunriseTime)) * 100;
  } else if (now >= sunsetTime) {
      sunPercent = 100;
  }

  const sunriseStr = format.dateTime(new Date(sunriseTime * 1000), { hour: 'numeric', minute: '2-digit', hour12: true });
  const sunsetStr = format.dateTime(new Date(sunsetTime * 1000), { hour: 'numeric', minute: '2-digit', hour12: true });
  
  const humidity = current.humidity;

  // UV Safety Advice
  const getUVAdvice = (uvValue: number) => {
    if (uvValue <= 2) return { label: t('uv_labels.low'), advice: t('uv_advice.low') };
    if (uvValue <= 5) return { label: t('uv_labels.moderate'), advice: t('uv_advice.moderate') };
    if (uvValue <= 7) return { label: t('uv_labels.high'), advice: t('uv_advice.high') };
    if (uvValue <= 10) return { label: t('uv_labels.very_high'), advice: t('uv_advice.very_high') };
    return { label: t('uv_labels.extreme'), advice: t('uv_advice.extreme') };
  };

  const directions: Record<string, string> = {
    'N': t('directions.N'),
    'NE': t('directions.NE'),
    'E': t('directions.E'),
    'SE': t('directions.SE'),
    'S': t('directions.S'),
    'SW': t('directions.SW'),
    'W': t('directions.W'),
    'NW': t('directions.NW')
  };

  const getDirectionLabel = (degree: number): string => {
    const keys = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degree / 45) % 8;
    return directions[keys[index]];
  }

  const uvAdvice = getUVAdvice(uv);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      
      {/* 1. UV Index - Realistic Gauge */}
      <DetailCard 
        title={t('uv_index')} 
        value={Math.round(uv)} 
        footer={`${uvAdvice.label}: ${uvAdvice.advice}`}
      >
        <div className="relative w-full h-full flex items-center justify-center">
            {/* Glass Gauge Container */}
           <div className="relative w-48 h-24 mt-4">
              <svg viewBox="0 0 200 110" className="w-full h-full drop-shadow-2xl">
                 <defs>
                    <linearGradient id="metalPlate" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="0%" stopColor="#475569" />
                       <stop offset="50%" stopColor="#1e293b" />
                       <stop offset="100%" stopColor="#0f172a" />
                    </linearGradient>
                    <linearGradient id="uvGradientReal" x1="0" y1="0" x2="1" y2="0">
                       <stop offset="0%" stopColor="#22c55e" />
                       <stop offset="25%" stopColor="#eab308" />
                       <stop offset="50%" stopColor="#f97316" />
                       <stop offset="75%" stopColor="#ef4444" />
                       <stop offset="100%" stopColor="#7f1d1d" />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                       <feGaussianBlur stdDeviation="3" result="blur" />
                       <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                 </defs>
                 
                 {/* Back Plate */}
                 <path d="M20,100 A80,80 0 0,1 180,100" fill="none" stroke="#334155" strokeWidth="16" strokeLinecap="round" opacity="0.4" />
                 
                 {/* Ticks */}
                 {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => {
                    const angle = 180 + (i / 11) * 180;
                    const rad = (angle * Math.PI) / 180;
                    const x1 = 100 + 70 * Math.cos(rad);
                    const y1 = 100 + 70 * Math.sin(rad);
                    const x2 = 100 + 85 * Math.cos(rad);
                    const y2 = 100 + 85 * Math.sin(rad);
                    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth={i % 2 === 0 ? 2 : 1} opacity="0.6" />;
                 })}

                 {/* Active Arc */}
                 <path 
                   d="M20,100 A80,80 0 0,1 180,100" 
                   fill="none" 
                   stroke="url(#uvGradientReal)" 
                   strokeWidth="6" 
                   strokeLinecap="round" 
                   strokeDasharray="251"
                   strokeDashoffset={251 - (251 * (Math.min(uv, 11) / 11))} 
                   filter="url(#glow)"
                   className="transition-all duration-1000 ease-out"
                 />
                 
                 {/* Needle */}
                 <g className="transition-transform duration-1000 ease-out origin-[100px_100px]" style={{ transform: `rotate(${(Math.min(uv, 11) / 11) * 180}deg)` }}>
                    <polygon points="100,100 95,100 100,20 105,100" fill="#fff" />
                    <circle cx="100" cy="100" r="4" fill="#fff" />
                 </g>
              </svg>
              {/* Glass Reflection Overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent rounded-t-full pointer-events-none" />
           </div>
        </div>
      </DetailCard>

      {/* 2. Humidity - 3D Water Drop */}
      <DetailCard title={t('humidity')} value={`${humidity}%`} footer={t('dew_point') + `: ${Math.round(current.dew_point)}°`}>
         <div className="relative w-full h-full flex items-center justify-center">
            <div className="relative w-20 h-28 filter drop-shadow-[0_10px_20px_rgba(37,99,235,0.3)]">
               <svg viewBox="0 0 100 130" className="w-full h-full overflow-visible">
                  <defs>
                     <linearGradient id="waterBody" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#93c5fd" />
                        <stop offset="50%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#1e40af" />
                     </linearGradient>
                     <radialGradient id="highlight" cx="0.3" cy="0.3" r="0.5">
                        <stop offset="0%" stopColor="white" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="white" stopOpacity="0" />
                     </radialGradient>
                     <mask id="fillLevel">
                         <rect x="0" y={130 - (130 * humidity / 100)} width="100" height="130" fill="white" />
                     </mask>
                  </defs>
                  
                  {/* Empty Container Glass */}
                  <path d="M50 0 C50 0 0 60 0 85 C0 112 22 130 50 130 C78 130 100 112 100 85 C100 60 50 0 50 0Z" 
                        fill="#1e293b" fillOpacity="0.2" stroke="white" strokeWidth="1" strokeOpacity="0.3" />
                  
                  {/* Liquid Fill */}
                  <path d="M50 0 C50 0 0 60 0 85 C0 112 22 130 50 130 C78 130 100 112 100 85 C100 60 50 0 50 0Z" 
                        fill="url(#waterBody)" mask="url(#fillLevel)" className="transition-all duration-1000" />
                  
                  {/* Specular Highlight (3D feel) */}
                  <ellipse cx="30" cy="80" rx="10" ry="25" fill="url(#highlight)" transform="rotate(20 30 80)" opacity="0.6" />
                  <ellipse cx="30" cy="80" rx="5" ry="12" fill="white" opacity="0.4" transform="rotate(20 30 80)" />
               </svg>
            </div>
         </div>
      </DetailCard>

      {/* 3. Real Feel - Thermometer Tube */}
      <DetailCard title={t('feels_like')} value={`${Math.round(current.feels_like)}°`} footer={t('matches_actual')}>
          <div className="relative w-full h-full flex items-center justify-center flex-col py-4">
             {/* Glass Tube Container */}
             <div className="relative w-full h-8 bg-gray-900/40 rounded-full border border-white/10 shadow-inner flex items-center p-1">
                {/* Gradient Liquid */}
                <div className="absolute inset-1 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-gradient-to-r from-blue-600 via-green-500 to-red-600 blur-[2px] opacity-50"
                        style={{ width: '100%' }}
                    />
                </div>
                {/* Mercury Indicator */}
                <div 
                   className="relative h-4 rounded-full bg-gradient-to-b from-white to-gray-400 shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-1000 z-10"
                   style={{ 
                       width: '6px', 
                       height: '24px',
                       left: `${Math.min(Math.max(((current.feels_like + 20) / 70) * 100, 0), 100)}%` 
                   }}
                >
                   <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-bold px-1.5 py-0.5 rounded shadow-lg">
                      {Math.round(current.feels_like)}°
                   </div>
                </div>
             </div>
             
             <div className="w-full flex justify-between text-[10px] text-gray-500 font-mono px-2 mt-3 uppercase tracking-widest">
                 <span>-20°</span>
                 <span>15°</span>
                 <span>50°</span>
             </div>
          </div>
      </DetailCard>

      {/* 4. Wind - Metallic Compass */}
      <DetailCard title={t('wind')} value={`${windValue}`} footer={windLabel}>
        <div className="relative w-full h-full flex items-center justify-center perspective-1000">
            {/* Glossy External Housing */}
            <div className="relative w-36 h-36 rounded-full border-2 border-gray-600 bg-gradient-to-br from-gray-800 to-black shadow-[0_10px_30px_rgba(0,0,0,0.5),inset_0_2px_5px_rgba(255,255,255,0.2)] flex items-center justify-center">
               
               {/* Inner Dial Face */}
               <div className="absolute inset-1 rounded-full border border-gray-700 bg-[radial-gradient(circle_at_center,#1e293b,#0f172a)] shadow-inner">
                   {/* Ticks */}
                   {[...Array(36)].map((_, i) => (
                       <div key={i} 
                            className={`absolute w-[1px] ${i % 9 === 0 ? 'h-3 bg-white' : 'h-1.5 bg-gray-500'} top-1 left-1/2 -translate-x-1/2 origin-[0_66px]`} 
                            style={{ transform: `rotate(${i * 10}deg)` }} 
                       />
                   ))}

                   {/* Cardinal Labels */}
                   <div className="absolute inset-0 flex items-center justify-center">
                       <span className="absolute top-3 text-[10px] font-bold text-red-500">N</span>
                       <span className="absolute bottom-3 text-[10px] font-bold text-white">S</span>
                       <span className="absolute left-3 text-[10px] font-bold text-white">W</span>
                       <span className="absolute right-3 text-[10px] font-bold text-white">E</span>
                   </div>
               </div>

               {/* Needle */}
               <div 
                 style={{ transform: `rotate(${current.wind_deg}deg)` }} 
                 className="absolute inset-0 flex items-center justify-center transition-transform duration-1000 ease-out z-20"
               >
                   <div className="w-2 h-24 relative filter drop-shadow-lg">
                        <div className="absolute top-0 left-0 w-2 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-t-full" /> {/* N */}
                        <div className="absolute bottom-0 left-0 w-2 h-12 bg-white rounded-b-full" /> {/* S */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-gray-200 rounded-full border border-gray-400 shadow-md" />
                   </div>
               </div>
               
               {/* Glass Glare */}
               <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none" />
            </div>
            <div className="absolute -bottom-6 text-xs font-bold text-blue-300 tracking-widest">{getDirectionLabel(current.wind_deg)}</div>
        </div>
      </DetailCard>

      {/* 5. Sunrise / Sunset - Glowing Horizon */}
      <DetailCard title={t('sunrise_sunset')} value="" footer="">
         <div className="w-full h-full flex flex-col justify-end py-2 items-center relative overflow-hidden">
            <div className="absolute top-0 w-full flex justify-between px-0 text-white font-bold text-sm z-10">
                 <span className="bg-black/20 px-2 rounded backdrop-blur-sm">{sunriseStr}</span>
                 <span className="bg-black/20 px-2 rounded backdrop-blur-sm">{sunsetStr}</span>
            </div>
            
            {/* Horizon Glow */}
            <div className="absolute bottom-0 w-full h-1 bg-blue-500 shadow-[0_0_20px_10px_rgba(59,130,246,0.3)] z-0" />

            <div className="relative w-full h-24 mt-4 overflow-visible z-10">
              <svg viewBox="0 0 200 100" className="w-full h-full overflow-visible">
                 <path d="M10,100 A90,90 0 0,1 190,100" fill="none" stroke="#64748b" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                 
                 {sunPercent >= 0 && sunPercent <= 100 && (
                     <g>
                         <circle 
                            r="6" 
                            fill="#fbbf24" 
                            className="drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]"
                         >
                            <animateMotion 
                                dur="0s" 
                                repeatCount="indefinite"
                                path="M10,100 A90,90 0 0,1 190,100"
                                keyPoints={`${Math.min(Math.max(sunPercent / 100, 0), 1)}`}
                                keyTimes="0;1"
                                calcMode="linear"
                            />
                         </circle>
                         {/* Rays */}
                         <circle r="12" fill="none" stroke="#fbbf24" strokeWidth="1" opacity="0.3">
                            <animateMotion 
                                dur="0s" 
                                repeatCount="indefinite"
                                path="M10,100 A90,90 0 0,1 190,100"
                                keyPoints={`${Math.min(Math.max(sunPercent / 100, 0), 1)}`}
                                keyTimes="0;1"
                                calcMode="linear"
                            />
                         </circle>
                     </g>
                 )}
              </svg>
            </div>
         </div>
      </DetailCard>

      {/* 6. Pressure - Barometer */}
      <DetailCard title={t('pressure')} value={`${current.pressure}`} footer="mbar">
          <div className="relative w-full h-full flex items-center justify-center">
             <div className="relative w-32 h-32 rounded-full border-8 border-gray-800 bg-gray-900 shadow-2xl flex items-center justify-center overflow-hidden">
                 {/* Face */}
                 <div className="absolute inset-0 bg-[conic-gradient(from_0deg,#0f172a,#334155,#0f172a)] opacity-50" />
                 
                 {/* Scale */}
                 <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.1" />
                    {[...Array(12)].map((_, i) => (
                        <line key={i} x1="50" y1="10" x2="50" y2="15" stroke="white" strokeWidth="1" transform={`rotate(${i * 30} 50 50)`} opacity="0.5" />
                    ))}
                 </svg>

                 {/* Indicator Arc */}
                 <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full -rotate-90">
                    <circle 
                        cx="50" cy="50" r="32" fill="none" stroke="#3b82f6" strokeWidth="4" 
                        strokeDasharray="200" 
                        strokeDashoffset={200 - (200 * ((current.pressure - 950) / 100))} /* Approximate range 950-1050 */
                        strokeLinecap="round"
                    />
                 </svg>
                 
                 <div className="absolute text-center z-10">
                     <span className="text-xl font-mono font-bold text-white block">{current.pressure}</span>
                     <span className="text-[8px] text-gray-400 uppercase tracking-widest">{t('pressure_status.stable')}</span>
                 </div>
             </div>
          </div>
      </DetailCard>
      
      <div className="sr-only" aria-live="polite">
        {t('updated')}: {current.weather[0].description}, {t('temp')} {Math.round(current.temp)}°
      </div>
    </div>
  );
}
