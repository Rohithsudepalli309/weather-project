import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import axios from 'axios';
import { toast } from 'sonner';

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface CurrentWeather {
  dt: number;
  sunrise: number;
  sunset: number;
  temp: number;
  feels_like: number;
  pressure: number;
  humidity: number;
  dew_point: number;
  uvi: number;
  clouds: number;
  visibility: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: WeatherCondition[];
}

export interface HourlyWeather {
  dt: number;
  temp: number;
  feels_like: number;
  pressure: number;
  humidity: number;
  dew_point: number;
  uvi: number;
  clouds: number;
  visibility: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: WeatherCondition[];
  pop: number;
  rain?: { '1h': number };
  snow?: { '1h': number };
}

export interface DailyWeather {
  dt: number;
  sunrise: number;
  sunset: number;
  moonrise: number;
  moonset: number;
  moon_phase: number;
  summary?: string;
  temp: {
    day: number;
    min: number;
    max: number;
    night: number;
    eve: number;
    morn: number;
  };
  feels_like: {
    day: number;
    night: number;
    eve: number;
    morn: number;
  };
  pressure: number;
  humidity: number;
  dew_point: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: WeatherCondition[];
  clouds: number;
  pop: number;
  rain?: number;
  uvi: number;
}

export interface AQIComponent {
  co: number;
  no: number;
  no2: number;
  o3: number;
  so2: number;
  pm2_5: number;
  pm10: number;
  nh3: number;
}

export interface AQIItem {
  main: { aqi: number };
  components: AQIComponent;
  dt: number;
}

export interface AQIData {
  list: AQIItem[];
}

export interface MinutelyWeather {
  dt: number;
  precipitation: number;
}

export interface WeatherAlert {
  sender_name: string;
  event: string;
  start: number;
  end: number;
  description: string;
  tags: string[];
}

export interface WeatherData {
  current: CurrentWeather;
  minutely?: MinutelyWeather[];
  hourly: HourlyWeather[];
  daily: DailyWeather[];
  alerts?: WeatherAlert[];
  aqi: AQIData;
}

interface LocationData {
  lat: number;
  lon: number;
  name: string;
}

interface Settings {
  tempUnit: 'C' | 'F';
  windUnit: 'km/h' | 'mph' | 'knots';
  animations: boolean;
  animationIntensity: number; // 0.1 to 1.0
  autoTheme: boolean; // true = sync with suncalc, false = manual override
  manualTheme: 'day' | 'night';
  fidelity: 'low' | 'medium' | 'high';
  notifications: boolean;
  soundEnabled: boolean;
}

interface WeatherStore {
  weather: WeatherData | null;
  location: LocationData;
  settings: Settings;
  loading: boolean;
  error: string | null;
  lastUpdated: number | null;
  savedLocations: LocationData[];
  
  // Actions
  setLocation: (loc: LocationData) => void;
  addSavedLocation: (loc: LocationData) => void;
  removeSavedLocation: (name: string) => void;
  setSettings: (settings: Partial<Settings>) => void;
  fetchWeather: () => Promise<void>;
}

export const useWeatherStore = create<WeatherStore>()(
  persist(
    (set, get) => ({
      weather: null,
      location: { lat: 19.0760, lon: 72.8777, name: 'Mumbai' }, // Default
      savedLocations: [], // Init empty
      settings: {
        tempUnit: 'C',
        windUnit: 'km/h',
        animations: true,
        animationIntensity: 1.0, 
        autoTheme: false,
        manualTheme: 'night',
        fidelity: 'high',
        notifications: false,
        soundEnabled: false,
      },
      loading: false,
      error: null,
      lastUpdated: null,

      setLocation: (loc) => {
        set({ location: loc });
        get().fetchWeather();
      },
      
      addSavedLocation: (loc) => {
        const { savedLocations } = get();
        // Prevent duplicates by name
        if (!savedLocations.some(l => l.name === loc.name)) {
            set({ savedLocations: [...savedLocations, loc] });
        }
      },

      removeSavedLocation: (name) => {
        set((state) => ({
            savedLocations: state.savedLocations.filter(l => l.name !== name)
        }));
      },

      setSettings: (newSettings) => set((state) => ({ settings: { ...state.settings, ...newSettings } })),

      fetchWeather: async () => {
        const { location } = get();
        set({ loading: true, error: null });
        try {
          // Use Mapbox generic cache key logic if needed, but endpoint handles it.
          const res = await axios.get(`/api/weather`, {
            params: { lat: location.lat, lon: location.lon },
            timeout: 10000, 
          });
          
          if (res.data.error) throw new Error(res.data.error);

          set({ weather: res.data, loading: false, lastUpdated: Date.now() });
        } catch (err: unknown) {
          console.error(err);
          
          const currentData = get().weather;
          let errorMessage = 'Failed to fetch weather.';
          
          if (currentData) {
             errorMessage = 'Offline mode: Showing cached data.';
          } else if (err instanceof Error) {
             errorMessage = err.message;
          }

          toast.error(errorMessage);

          set({ 
            error: errorMessage, 
            loading: false 
          });
        }
      },
    }),
    {
      name: 'weather-storage', // unique name
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        location: state.location,
        savedLocations: state.savedLocations, // Persist saved locations
        settings: state.settings,
        weather: state.weather, // Cache weather!   
        lastUpdated: state.lastUpdated      
      }), 
    }
  )
);
