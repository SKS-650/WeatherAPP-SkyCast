import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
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
  const requestSequence = useRef(0);
  const activeRequest = useRef(null);
  const placeIntent = useRef(0);
  const forceNextRequest = useRef(false);

  const refresh = useCallback(() => {
    requestSequence.current += 1;
    activeRequest.current?.abort();
    forceNextRequest.current = true;
    setLoading(true);
    setError('');
    setRefreshToken((v) => v + 1);
  }, []);
  useEffect(() => {
    const timer = setInterval(refresh, 10 * 60 * 1000);
    return () => clearInterval(timer);
  }, [refresh]);
  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++requestSequence.current;
    activeRequest.current = controller;
    const force = forceNextRequest.current;
    forceNextRequest.current = false;
    let alive = true;
    setLoading(true); setError('');
    getWeather(place, controller.signal, force)
      .then((data) => { if (alive && requestId === requestSequence.current) { setWeather(data); setLastUpdated(new Date()); } })
      .catch((err) => { if (alive && requestId === requestSequence.current && err.name !== 'AbortError') setError(err.message || 'Could not load weather. Check your connection and retry.'); })
      .finally(() => { if (alive && requestId === requestSequence.current) setLoading(false); });
    return () => {
      alive = false;
      controller.abort();
      if (activeRequest.current === controller) activeRequest.current = null;
    };
  }, [place, refreshToken]);

  const beginLocationRequest = useCallback(() => ++placeIntent.current, []);
  const isLocationRequestCurrent = useCallback((requestId) => requestId === placeIntent.current, []);
  const selectPlace = useCallback((next) => {
    if (!isValidPlace(next)) { setError('This location has invalid coordinates. Search for another city.'); return; }
    placeIntent.current += 1;
    if (next === place) return;
    requestSequence.current += 1;
    activeRequest.current?.abort();
    setWeather(null);
    setError('');
    setLoading(true);
    setPlace(next);
  }, [place, setPlace]);
  const toggleFavorite = useCallback((candidate) => {
    setFavorites((items) => items.some((item) => samePlace(item, candidate))
      ? items.filter((item) => !samePlace(item, candidate))
      : [...items, candidate]);
  }, [setFavorites]);
  const isFavorite = favorites.some((item) => samePlace(item, place));
  const value = useMemo(() => ({ place, selectPlace, beginLocationRequest, isLocationRequestCurrent, weather, loading, error, refresh, lastUpdated, unit, setUnit, speedUnit, setSpeedUnit, theme, setTheme, favorites, toggleFavorite, isFavorite }), [place, selectPlace, beginLocationRequest, isLocationRequestCurrent, weather, loading, error, refresh, lastUpdated, unit, setUnit, speedUnit, setSpeedUnit, theme, setTheme, favorites, toggleFavorite, isFavorite]);
  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) throw new Error('useWeather must be used inside WeatherProvider');
  return context;
};
