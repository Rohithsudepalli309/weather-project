'use client';

import { useWeatherStore } from '@/store/useWeatherStore';
import { MapPin, Plus, Trash2, X, Star } from 'lucide-react';

export function LocationDrawer({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { savedLocations, location, setLocation, addSavedLocation, removeSavedLocation } = useWeatherStore();

  const handleSaveCurrent = () => {
    addSavedLocation(location);
  };

  const handleSelect = (loc: any) => {
    setLocation(loc);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="relative w-full max-w-sm h-full bg-slate-900/90 border-l border-white/10 shadow-2xl backdrop-blur-xl p-6 transform transition-transform animate-in slide-in-from-right duration-300">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" fill="currentColor" />
            Saved Locations
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Current Location Action */}
        <div className="mb-8">
           <div className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Current View</div>
           <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl">
              <div>
                 <div className="text-white font-medium text-lg">{location.name}</div>
                 <div className="text-xs text-gray-500">Lat: {location.lat.toFixed(2)}, Lon: {location.lon.toFixed(2)}</div>
              </div>
              <button 
                onClick={handleSaveCurrent}
                disabled={savedLocations.some(l => l.name === location.name)}
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition"
              >
                <Plus className="w-4 h-4" />
                {savedLocations.some(l => l.name === location.name) ? 'Saved' : 'Save'}
              </button>
           </div>
        </div>

        {/* Saved List */}
        <div className="space-y-4">
           <div className="text-xs font-medium text-gray-400 uppercase tracking-wider">Favorites ({savedLocations.length})</div>
           
           {savedLocations.length === 0 && (
              <div className="text-center py-10 text-gray-500 italic">
                No saved locations yet.
              </div>
           )}

           <div className="flex flex-col gap-2 overflow-y-auto max-h-[60vh]">
             {savedLocations.map((loc, i) => (
               <div key={i} className="group flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 rounded-xl transition cursor-pointer" onClick={() => handleSelect(loc)}>
                  <div className="flex items-center gap-3">
                     <MapPin className="w-5 h-5 text-gray-400 group-hover:text-blue-400 transition" />
                     <span className="text-gray-200 font-medium group-hover:text-white">{loc.name}</span>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); removeSavedLocation(loc.name); }}
                    className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
