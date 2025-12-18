import { useState } from 'react';
import { Search, MapPin, Locate, Star, Settings } from 'lucide-react';
import axios from 'axios';
import { useWeatherStore } from '@/store/useWeatherStore';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface GeocodingResult {
  id?: number;
  name: string;
  lat: number;
  lon: number;
  country?: string;
  state?: string;
}

export function SearchBar({ onOpenDrawer, onOpenSettings }: { onOpenDrawer?: () => void, onOpenSettings?: () => void }) {
  const t = useTranslations('Search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const setLocation = useWeatherStore((state) => state.setLocation);

  const handleSearch = async (val: string) => {
    setQuery(val);
    if (val.length > 2) {
      try {
        const res = await axios.get<GeocodingResult[]>(`/api/geocode?q=${encodeURIComponent(val)}`);
        setResults(res.data);
        setOpen(true);
      } catch (e) {
        console.error(e);
      }
    } else {
      setResults([]);
      setOpen(false);
    }
  };

  const handleLocate = () => {
    if (!navigator.geolocation) {
      toast.error(t('geolocation_not_supported'));
      return;
    }
    
    setLocating(true);
    toast.info(t('requesting_location'));
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await axios.get<GeocodingResult[]>(`/api/geocode?lat=${latitude}&lon=${longitude}`);
          if (res.data && res.data.length > 0) {
            const place = res.data[0];
            setLocation({ lat: place.lat, lon: place.lon, name: place.name });
            setQuery('');
            setOpen(false);
            toast.success(t('location_set', { name: place.name }));
          } else {
             setLocation({ lat: latitude, lon: longitude, name: 'Current Location' });
             toast.success(t('location_updated'));
          }
        } catch (e) {
          console.error("Locate failed", e);
          toast.error(t('locate_failed'));
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        console.error(err);
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
           toast.error(t('access_denied'));
        } else if (err.code === err.TIMEOUT) {
           toast.error(t('timeout'));
        } else {
           toast.error(t('locate_error'));
        }
      },
      { timeout: 10000 }
    );
  };

  const handleSelect = (place: GeocodingResult) => {
    setLocation({ lat: place.lat, lon: place.lon, name: place.name });
    setQuery('');
    setOpen(false);
    toast.success(t('switched_to', { name: place.name }));
  };

  return (
    <div className="relative w-full" role="search">
      <div className="relative flex items-center bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 px-4 py-3 shadow-lg transition-colors hover:bg-white/15">
        <Search className="w-5 h-5 text-gray-300 mr-3 hidden md:block" aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder={t('placeholder')}
          className="bg-transparent border-none outline-none text-white placeholder-gray-400 w-full text-base"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-haspopup="listbox"
          aria-controls="search-results-list"
          aria-autocomplete="list"
        />
        
        {/* Hidden Live Region for Status Announcements */}
        <div className="sr-only" aria-live="polite" role="status">
          {locating && t('requesting_location')}
          {open && results.length > 0 && `${results.length} results found`}
          {open && results.length === 0 && query.length > 2 && "No results found"}
        </div>
        
        <div className="flex items-center gap-1">
            <button 
              onClick={handleLocate}
              disabled={locating}
              className="p-2 hover:bg-white/10 rounded-full transition text-gray-300 hover:text-white disabled:opacity-50"
              aria-label={t('aria.use_location')}
            >
              <Locate className={`w-5 h-5 ${locating ? 'animate-pulse text-blue-400' : ''}`} />
            </button>

            <button
              onClick={onOpenDrawer}
              className="p-2 hover:bg-white/10 rounded-full transition text-gray-300 hover:text-yellow-400"
              aria-label={t('aria.saved_locations')}
            >
              <Star className="w-5 h-5" />
            </button>
            
            <button
              onClick={onOpenSettings}
              className="p-2 hover:bg-white/10 rounded-full transition text-gray-300 hover:text-white"
              aria-label={t('aria.settings')}
            >
              <Settings className="w-5 h-5" />
            </button>
        </div>
      </div>

      {open && results.length > 0 && (
        <div 
          id="search-results-list"
          role="listbox"
          className="absolute top-full mt-2 w-full bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-200"
        >
          {results.map((place, idx) => (
            <button
              key={`${place.name}-${idx}`}
              onClick={() => handleSelect(place)}
              role="option"
              aria-selected="false"
              className="w-full flex items-center px-4 py-3 hover:bg-white/10 text-left transition focus:bg-white/10 focus:outline-none border-b border-white/5 last:border-0"
            >
              <MapPin className="w-4 h-4 text-cyan-400 mr-3" aria-hidden="true" />
              <div className="flex flex-col">
                  <span className="text-sm font-medium text-white">
                    {place.name}
                  </span>
                  <span className="text-xs text-gray-400 truncate max-w-[200px]">
                    {[place.state, place.country].filter(Boolean).join(', ')}
                  </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
