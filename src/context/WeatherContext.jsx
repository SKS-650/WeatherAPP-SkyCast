import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getWeather } from '../services/weatherApi';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { isPlaceList, isValidPlace, samePlace } from '../utils/place';

const WeatherContext = createContext(null);
const initialPlace = { id: 'kathmandu', name: 'Kathmandu', country: 'Nepal', admin: 'Bagmati', latitude: 27.7172, longitude: 85.324, timezone: 'Asia/Kathmandu' };

export function WeatherProvider({ children }) {
  const [place, setPlace] = useLocalStorage('skycast-place', initialPlace, isValidPlace);
  const [unit, setUnit] = useLocalStorage('skycast-temp-unit', 'C', (value) => value === 'C' || value === 'F');
  const [speedUnit, setSpeedUnit] = useLocalStorage('skycast-speed-unit', 'km/h', (value) => value === 'km/h' || value === 'mph');
  const [theme, setTheme] = useLocalStorage('skycast-theme', 'dark', (value) => value === 'dark' || value === 'light');
  const [favorites, setFavorites] = useLocalStorage('skycast-favorites', [], isPlaceList);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const refresh = useCallback(() => setRefreshToken((v) => v + 1), []);
  useEffect(() => {
    const timer = setInterval(refresh, 10 * 60 * 1000);
    return () => clearInterval(timer);
  }, [refresh]);
  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    setWeather(null);
    setLoading(true); setError('');
    getWeather(place, controller.signal, refreshToken > 0)
      .then((data) => { if (alive) { setWeather(data); setLastUpdated(new Date()); } })
      .catch((err) => { if (alive && err.name !== 'AbortError') setError(err.message || 'Could not load weather. Check your connection and retry.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; controller.abort(); };
  }, [place, refreshToken]);

  const selectPlace = useCallback((next) => {
    if (!isValidPlace(next)) { setError('This location has invalid coordinates. Search for another city.'); return; }
    setWeather(null);
    setError('');
    setLoading(true);
    setPlace(next);
  }, [setPlace]);
  const toggleFavorite = useCallback((candidate) => {
    setFavorites((items) => items.some((item) => samePlace(item, candidate))
      ? items.filter((item) => !samePlace(item, candidate))
      : [...items, candidate]);
  }, [setFavorites]);
  const isFavorite = favorites.some((item) => samePlace(item, place));
  const value = useMemo(() => ({ place, selectPlace, weather, loading, error, refresh, lastUpdated, unit, setUnit, speedUnit, setSpeedUnit, theme, setTheme, favorites, toggleFavorite, isFavorite }), [place, selectPlace, weather, loading, error, refresh, lastUpdated, unit, setUnit, speedUnit, setSpeedUnit, theme, setTheme, favorites, toggleFavorite, isFavorite]);
  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) throw new Error('useWeather must be used inside WeatherProvider');
  return context;
};
