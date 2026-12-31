import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Heart, MapPin, RefreshCw } from 'lucide-react';
import { getCondition } from '../../utils/weatherCodes';
import { formatTemp } from '../../utils/units';
import AnimatedTemperature from '../ui/AnimatedTemperature';
import { useWeather } from '../../context/WeatherContext';
import WeatherBackground from './WeatherBackground';

export default function CurrentWeather() {
  const { place, weather, unit, isFavorite, toggleFavorite, refresh, loading, lastUpdated } = useWeather();
  const reduceMotion = useReducedMotion();
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 60000); return () => clearInterval(timer); }, [place.id]);
  if (!weather) return null;
  const current = weather.current;
  const daily = weather.daily;
  const dayMax = daily.temperature_2m_max[0];
  const dayMin = daily.temperature_2m_min[0];
  const condition = getCondition(current.weather_code, Boolean(current.is_day));
  const updated = lastUpdated ? format(lastUpdated, 'h:mm a') : '';
  const timezone = weather.timezone || place.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const localDate = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', timeZone: timezone }).format(clock);
  const localTime = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', timeZone: timezone }).format(clock);
  return <motion.section className={`current-card theme-${condition.theme}`} initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? .16 : .48 }} aria-label="Current weather">
    <WeatherBackground theme={condition.theme} />
    <div className="current-content"><span className="sr-only">Current weather for {place.name}</span>
      <div className="current-heading">
        <div>
          <div className="eyebrow"><MapPin size={14} /> CURRENT LOCATION</div>
          <h1>{place.name}<span className="place-country">{place.country}</span></h1>
          <p className="current-date">{localDate} <span className="date-dot">·</span> {localTime} local time</p>
        </div>
        <div className="hero-actions">
          <motion.button className={`hero-icon-button ${isFavorite ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(place)} aria-label={isFavorite ? 'Remove from saved places' : 'Save this place'} title={isFavorite ? 'Remove saved place' : 'Save place'} animate={isFavorite && !reduceMotion ? { scale: [1, 1.13, 1] } : { scale: 1 }} whileTap={reduceMotion ? undefined : { scale: .9 }} transition={{ duration: .24 }}><Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} /></motion.button>
          <motion.button className="hero-icon-button" onClick={refresh} disabled={loading} aria-label="Refresh weather" title="Refresh weather" whileTap={reduceMotion ? undefined : { rotate: -35, scale: .92 }}><RefreshCw size={17} className={loading ? 'spinner' : ''} /></motion.button>
        </div>
      </div>
      <div className="current-main">
        <div className="temp-lockup"><AnimatedTemperature className="current-temp" value={current.temperature_2m} unit={unit} /><div className="temp-caption"><span>Feels like {formatTemp(current.apparent_temperature, unit)}</span><span>H {formatTemp(dayMax, unit)} <b>·</b> L {formatTemp(dayMin, unit)}</span></div></div>
        <div className="condition-lockup"><motion.div className="condition-icon-wrap" animate={reduceMotion ? undefined : { y: [0, -4, 0] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}><condition.Icon className="condition-icon" size={47} strokeWidth={1.5} /></motion.div><div><strong>{condition.name}</strong><span>{condition.description}</span></div></div>
      </div>
      <div className="current-footer"><span>Updated {updated}</span><span>Source: Open-Meteo</span></div>
    </div>
  </motion.section>;
}
