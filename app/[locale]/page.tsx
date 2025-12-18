'use client';

import { useEffect, useState } from 'react';
import { useWeatherStore } from '@/store/useWeatherStore';
import { useTranslations } from 'next-intl';
import { SearchBar } from '@/components/Layout/SearchBar';
import { CurrentCard } from '@/components/Weather/CurrentCard';
import { DailyForecast } from '@/components/Weather/DailyForecast';
import { HourlyForecast } from '@/components/Weather/HourlyForecast';
import { ForecastStrip } from '@/components/Weather/ForecastStrip';
import { WeatherWidgets } from '@/components/Weather/WeatherWidgets';
import { AirQualityDetails } from '@/components/Weather/AirQualityDetails';
import { WeatherSummary } from '@/components/A11y/WeatherSummary';
import { WeatherSkeleton } from '@/components/Layout/WeatherSkeleton';
// Lazy load heavy 3D component
import dynamic from 'next/dynamic';
const ThreeScene = dynamic(() => import('@/components/ThreeScene').then(mod => mod.ThreeScene), {
  ssr: false, 
  loading: () => <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800" />
});
import { AppLogo } from '@/components/Layout/AppLogo';
import { SettingsModal } from '@/components/Layout/SettingsModal';
import { Settings as SettingsIcon, Share2, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { WeatherAlerts } from '@/components/Weather/WeatherAlerts';
import { MinutelyForecast } from '@/components/Weather/MinutelyForecast';
import { RadarMap } from '@/components/Map/RadarMap';
import { ErrorBoundary } from '@/components/Layout/ErrorBoundary';
import { LocationDrawer } from '@/components/Layout/LocationDrawer';
import { WeatherSounds } from '@/components/WeatherSounds';
import { useDrag } from '@use-gesture/react';
import { motion } from 'framer-motion';
import { AnimatedContainer, StaggerContainer, staggerItem } from '@/components/Layout/AnimatedContainer';

export default function Home() {
  const { fetchWeather, loading, error, location, savedLocations, setLocation, weather, settings, setSettings } = useWeatherStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const tc = useTranslations('Common');

  const handleShare = async () => {
    if (!weather) return;
    const text = `Current weather in ${location.name}: ${Math.round(weather.current.temp)}°C, ${weather.current.weather[0].description}.`;
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Weather in ${location.name}`,
          text: text,
          url: url,
        });
      } catch {
        console.error('Error sharing');
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${text} ${url}`);
        toast.success('Link copied to clipboard!');
        toast.success(tc('link_copied'));
      } catch {
        toast.error(tc('failed_copy'));
      }
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  // Update Browser Tab Title
  useEffect(() => {
    if (weather && location.name) {
      document.title = `${Math.round(weather.current.temp)}° ${location.name} | Atmosphere`;
    } else {
      document.title = 'Atmosphere Weather';
    }
  }, [weather, location.name]);

  // Gestures
  const bind = useDrag(({ swipe: [swipeX, swipeY], axis }) => {
    // Swipe Down -> Refresh (Only if Y axis dominant and at top - simplified here)
    // We allow native pull-to-refresh if we remove touch-none, but for "app feel" we can keep custom refresher 
    // IF we are careful. For now, let's prioritize Location Swipe vs Scroll.
    
    // Horizontal Swipe -> Switch Location
    if (axis === 'x' && swipeX !== 0) {
       // ... existing switch logic
       if (savedLocations.length === 0) return;
      
      const currentIndex = savedLocations.findIndex(l => l.name === location.name);
      let nextIndex = -1;

      if (swipeX < 0) { // Swipe Left -> Next
        nextIndex = currentIndex + 1;
        if (nextIndex >= savedLocations.length) nextIndex = 0;
      } else { // Swipe Right -> Prev
        nextIndex = currentIndex - 1;
        if (nextIndex < 0) nextIndex = savedLocations.length - 1;
      }

      if (currentIndex === -1) nextIndex = 0;
      setLocation(savedLocations[nextIndex]);
    }
    
    // Vertical Swipe -> Let native scroll handle it unless we are explicitly pulling to refresh
    if (axis === 'y' && swipeY > 0 && window.scrollY === 0) {
       fetchWeather();
    }
  }, {
    filterTaps: true,
    threshold: 50,
    axis: 'lock', // Helps distinguish x vs y
    pointer: { touch: true }
  });

  return (
    // Changed touch-none to touch-pan-y to allow vertical scrolling
    <main {...bind()} className="relative w-full h-screen overflow-hidden bg-black text-white touch-pan-y">
      <WeatherSounds />
      <WeatherSummary />
      {/* 3D Background Layer */}
      <div className="absolute inset-0 z-0 bg-black">
        <ErrorBoundary>
           <ThreeScene />
        </ErrorBoundary>
      </div>

      {/* UI Layer (Glassmorphism) */}
      <div className="relative z-10 w-full h-full flex flex-col p-4 md:p-8 pointer-events-none">
        
        {/* Header: Search & Settings */}
        <header className="flex justify-between items-center mb-8 pointer-events-auto gap-4">
          <motion.div
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
          >
            <AppLogo />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 max-w-md"
          >
             <SearchBar 
                onOpenDrawer={() => setIsDrawerOpen(true)} 
             />
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2 ml-4 overflow-visible"
          >
            <button 
              onClick={handleShare}
              className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition border border-white/10 pointer-events-auto shadow-lg"
              aria-label={tc('share')}
            >
              <Share2 className="w-5 h-5 text-gray-200" />
            </button>

            <button 
              onClick={() => setSettings({ soundEnabled: !settings.soundEnabled })}
              className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition border border-white/10 pointer-events-auto shadow-lg"
              aria-label={settings.soundEnabled ? 'Mute' : 'Unmute'}
            >
              {settings.soundEnabled ? <Volume2 className="w-5 h-5 text-blue-400" /> : <VolumeX className="w-5 h-5 text-gray-400" />}
            </button>

            <button 
              onClick={() => setSettings({ soundEnabled: !settings.soundEnabled })}
              className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition border border-white/10 pointer-events-auto shadow-lg"
              aria-label={settings.soundEnabled ? 'Mute' : 'Unmute'}
            >
              {settings.soundEnabled ? <Volume2 className="w-5 h-5 text-blue-400" /> : <VolumeX className="w-5 h-5 text-gray-400" />}
            </button>

            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition border border-white/10 pointer-events-auto shadow-lg"
              aria-label="Settings"
            >
              <SettingsIcon className="w-5 h-5 text-gray-200" />
            </button>
          </motion.div>
        </header>

        {/* Loading / Error States */}
        {/* Case 1: Initial Load (No data yet) -> Show Skeleton */}
        {loading && !weather && (
          <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm">
             <WeatherSkeleton />
          </div>
        )}

        {/* Case 2: Refreshing (Data exists) -> Show Subtle Indicator */}
        {loading && weather && (
           <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-24 left-1/2 -translate-x-1/2 bg-blue-500/80 px-4 py-1 text-sm rounded-full backdrop-blur z-50 flex items-center gap-2"
           >
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {tc('updating')}
           </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 bg-red-500/90 px-6 py-3 rounded-2xl backdrop-blur-xl z-50 flex flex-col items-center gap-2 border border-white/20 shadow-2xl"
          >
            <span className="font-medium text-white">{error}</span>
            <button 
              onClick={() => fetchWeather()}
              className="px-4 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-sm transition"
            >
              {tc('retry')}
            </button>
          </motion.div>
        )}

        {/* Global Last Updated / Offline Indicator (Subtle) */}
        {!loading && weather && (
           <div className="absolute bottom-4 left-4 z-50 text-[10px] text-white/40 uppercase tracking-widest pointer-events-auto">
             {tc('last_update')}: {new Date(useWeatherStore.getState().lastUpdated || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
             {error && ` (${tc('cached')})`}
           </div>
        )}
        {weather && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto pointer-events-auto scrollbar-hide">
          
           {/* Full Width Alerts */}
           <div className="lg:col-span-3 xl:col-span-4">
               <AnimatedContainer delay={0.1}>
                  <WeatherAlerts />
               </AnimatedContainer>
           </div>

          {/* Left Col: Current Weather (Fixed on left for lg+) */}
          <div className="lg:col-span-1 flex flex-col justify-start gap-6">
            <AnimatedContainer delay={0.2} className="flex flex-col gap-6">
              <CurrentCard />
              <div className="hidden lg:block">
                 <DailyForecast />
              </div>
            </AnimatedContainer>
          </div>

          {/* Middle/Right Col: Detailed Data */}
          <StaggerContainer className="lg:col-span-2 xl:col-span-3 grid grid-cols-1 xl:grid-cols-2 gap-6 content-start">
             {/* Main Forecasts (Priority) */}
             <motion.div variants={staggerItem} className="xl:col-span-2 flex flex-col gap-6">
                <MinutelyForecast />
                <HourlyForecast />
             </motion.div>

             {/* Daily Forecast (Mobile/Tablet only, hidden on XL since it's in Left Col) */}
             <motion.div variants={staggerItem} className="xl:hidden">
                <ForecastStrip />
             </motion.div>
             
             {/* Secondary Widgets Grid */}
             <motion.div variants={staggerItem} className="xl:col-span-2">
                <WeatherWidgets />
             </motion.div>
             
             {/* Tertiary Details: Side-by-Side on XL */}
             <motion.div variants={staggerItem} className="xl:col-span-1">
                <AirQualityDetails />
             </motion.div>
             
             <motion.div variants={staggerItem} className="xl:col-span-1 h-full">
                <RadarMap />
             </motion.div>
          </StaggerContainer>
        </div>
        )}
        
        {/* Extra bottom spacer */}
        <div className="h-8"></div>
      </div>

      {/* Settings Modal */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      
      <LocationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </main>
  );
}
