'use client';
import { useWeatherStore } from '@/store/useWeatherStore';
import { X, Trash2, MapPin, Moon, Sun, Wind, Thermometer, Zap } from 'lucide-react';
import { useState } from 'react';
import { useTranslations } from 'next-intl';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, setSettings, savedLocations, removeSavedLocation } = useWeatherStore();
  const [activeTab, setActiveTab] = useState<'general' | 'locations'>('general');
  const t = useTranslations('Settings');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="bg-slate-900/90 border border-white/10 p-0 rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 border-b border-white/5 flex justify-between items-center bg-white/5">
           <h2 className="text-xl font-bold text-white tracking-wide">{t('title')}</h2>
           <button onClick={onClose} className="p-2 -mr-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition">
              <X className="w-5 h-5" />
           </button>
        </div>

        {/* Tabs */}
        <div className="flex p-2 gap-2 bg-black/20 mx-6 mt-4 rounded-xl">
           <button 
             onClick={() => setActiveTab('general')}
             className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'general' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
           >
             {t('tabs.general')}
           </button>
           <button 
             onClick={() => setActiveTab('locations')}
             className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'locations' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
           >
             {t('tabs.locations')}
           </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          
          {activeTab === 'general' && (
            <div className="space-y-8 animate-in slide-in-from-left-4 duration-300">
                {/* Units Section */}
                <section className="space-y-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">{t('units.label')}</h3>
                  
                  {/* Temp */}
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3">
                       <div className="p-2 bg-blue-500/20 rounded-xl text-blue-400"><Thermometer className="w-5 h-5" /></div>
                       <span className="text-gray-200 font-medium">{t('units.temp')}</span>
                    </div>
                    <div className="flex bg-black/40 rounded-lg p-1">
                      {(['C', 'F'] as const).map(unit => (
                        <button
                          key={unit}
                          onClick={() => setSettings({ tempUnit: unit })}
                          className={`w-10 py-1 rounded-md text-sm font-bold transition ${settings.tempUnit === unit ? 'bg-white/20 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                          °{unit}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Wind */}
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3">
                       <div className="p-2 bg-teal-500/20 rounded-xl text-teal-400"><Wind className="w-5 h-5" /></div>
                       <span className="text-gray-200 font-medium">{t('units.wind')}</span>
                    </div>
                    <select
                      value={settings.windUnit}
                      onChange={(e) => setSettings({ windUnit: e.target.value as any })}
                      className="bg-black/40 text-white text-sm rounded-lg px-3 py-1.5 outline-none border border-transparent focus:border-white/20 cursor-pointer"
                    >
                      <option value="km/h">km/h</option>
                      <option value="mph">mph</option>
                      <option value="knots">knots</option>
                      <option value="m/s">m/s</option>
                    </select>
                  </div>
                </section>

                {/* Appearance Section */}
                <section className="space-y-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">{t('appearance.label')}</h3>
                  
                  {/* Auto Theme */}
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                     <div className="flex items-center gap-3">
                       <div className="p-2 bg-purple-500/20 rounded-xl text-purple-400"><Moon className="w-5 h-5" /></div>
                       <div className="flex flex-col">
                          <span className="text-gray-200 font-medium">{t('appearance.auto_night')}</span>
                          <span className="text-xs text-gray-500">{t('appearance.sync_sunset')}</span>
                       </div>
                     </div>
                     <button 
                        onClick={() => setSettings({ autoTheme: !settings.autoTheme })}
                        className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${settings.autoTheme ? 'bg-blue-500' : 'bg-gray-700'}`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.autoTheme ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                  </div>

                  {/* Manual Theme Override (if Auto is Off) */}
                  {!settings.autoTheme && (
                     <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 animate-in fade-in slide-in-from-top-2">
                        <span className="text-gray-200 font-medium ml-12">{t('appearance.manual_theme')}</span>
                        <div className="flex bg-black/40 rounded-lg p-1">
                          <button
                            onClick={() => setSettings({ manualTheme: 'day' })}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1 ${settings.manualTheme === 'day' ? 'bg-yellow-500 text-white' : 'text-gray-500'}`}
                          >
                            <Sun className="w-3 h-3" /> {t('appearance.day')}
                          </button>
                          <button
                            onClick={() => setSettings({ manualTheme: 'night' })}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1 ${settings.manualTheme === 'night' ? 'bg-indigo-500 text-white' : 'text-gray-500'}`}
                          >
                            <Moon className="w-3 h-3" /> {t('appearance.night')}
                          </button>
                        </div>
                     </div>
                  )}

                  {/* Animations */}
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-500/20 rounded-xl text-green-400"><Zap className="w-5 h-5" /></div>
                          <span className="text-gray-200 font-medium">{t('appearance.animations')}</span>
                        </div>
                        <button 
                          onClick={() => setSettings({ animations: !settings.animations })}
                          className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${settings.animations ? 'bg-green-500' : 'bg-gray-700'}`}
                        >
                          <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings.animations ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                     </div>
                     
                     {settings.animations && (
                        <div className="pl-12 pr-2 space-y-2 animate-in fade-in">
                           <div className="flex justify-between text-xs text-gray-400">
                             <span>{t('appearance.intensity')}</span>
                             <span>{Math.round((settings.animationIntensity || 1) * 100)}%</span>
                           </div>
                           <input 
                             type="range" 
                             min="0.1" 
                             max="1" 
                             step="0.1" 
                             value={settings.animationIntensity || 1} 
                             onChange={(e) => setSettings({ animationIntensity: parseFloat(e.target.value) })}
                             className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-green-500"
                           />
                        </div>
                     )}
                  </div>
                </section>

                <div className="pt-4 border-t border-white/5 text-center">
                   <p className="text-xs text-gray-600">Atmosphere Weather v1.0.1</p>
                </div>
            </div>
          )}

          {activeTab === 'locations' && (
             <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                 {savedLocations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                       <MapPin className="w-12 h-12 mb-3 opacity-20" />
                       <p>{t('saved_locations.empty')}</p>
                       <p className="text-xs mt-1 opacity-60">{t('saved_locations.empty_hint')}</p>
                    </div>
                 ) : (
                    <div className="space-y-2">
                       {savedLocations.map((loc, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition group">
                             <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-500/10 rounded-full text-blue-400 group-hover:scale-110 transition"><MapPin className="w-4 h-4" /></div>
                                <span className="text-gray-200 font-medium">{loc.name}</span>
                             </div>
                             <button 
                                onClick={() => removeSavedLocation(loc.name)}
                                className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                                title={t('saved_locations.remove')}
                             >
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       ))}
                    </div>
                 )}
                 
                 <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                    <h4 className="text-yellow-400 text-sm font-bold mb-1">{t('saved_locations.tip_title')}</h4>
                    <p className="text-xs text-yellow-200/70">
                       {t('saved_locations.tip_content')}
                    </p>
                 </div>
             </div>
          )}

        </div>
      </div>
    </div>
  );
}
