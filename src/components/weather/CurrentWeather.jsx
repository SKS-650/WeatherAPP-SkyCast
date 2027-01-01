import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Check, Heart, MapPin, RefreshCw, Share2 } from 'lucide-react';
import { getAtmosphereTheme, getCondition } from '../../utils/weatherCodes';
import { formatLocalDate, formatLocalTime, resolveTimeZone } from '../../utils/time';
import { formatTemp } from '../../utils/units';
import AnimatedTemperature from '../ui/AnimatedTemperature';
import { useWeather } from '../../context/WeatherContext';
import WeatherBackground from './WeatherBackground';
import { makePlaceShareUrl } from '../../utils/place';

export default function CurrentWeather() {
  const { place, weather, unit, isFavorite, toggleFavorite, refresh, loading, lastUpdated } = useWeather();
  const reduceMotion = useReducedMotion();
  const [clock, setClock] = useState(() => Date.now());
  const [shareCopied, setShareCopied] = useState(false);
  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 60000); return () => clearInterval(timer); }, [place.id]);
  if (!weather) return null;
  const current = weather.current;
  const daily = weather.daily;
  const dayMax = daily.temperature_2m_max[0];
  const dayMin = daily.temperature_2m_min[0];
  const condition = getCondition(current.weather_code, current.is_day == null ? true : Boolean(current.is_day));
  const atmosphere = getAtmosphereTheme(condition.theme, current.time, daily.sunrise[0], daily.sunset[0]);
  const timezone = resolveTimeZone(weather.timezone, place.timezone);
  const updated = lastUpdated ? formatLocalTime(lastUpdated, timezone) : '';
  const localDate = formatLocalDate(clock, timezone, { weekday: 'long', month: 'long', day: 'numeric' });
  const localTime = formatLocalTime(clock, timezone);
  const shareWeather = async () => {
    const url = makePlaceShareUrl(place);
    const summary = `${place.name}: ${formatTemp(current.temperature_2m, unit)} and ${condition.name}. High ${formatTemp(dayMax, unit)}, low ${formatTemp(dayMin, unit)}.`;
    try {
      if (navigator.share) await navigator.share({ title: `${place.name} weather · SkyCast`, text: summary, url });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 1800);
      }
    } catch (error) {
      if (error?.name !== 'AbortError') setShareCopied(false);
    }
  };
  return <motion.section className={`current-card theme-${atmosphere}`} initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? .16 : .48 }} aria-label="Current weather">
    <WeatherBackground theme={atmosphere} />
    <div className="current-content"><span className="sr-only">Current weather for {place.name}</span>
      <div className="current-heading">
        <div>
          <div className="eyebrow"><MapPin size={14} /> CURRENT LOCATION</div>
          <h2>{place.name}<span className="place-country">{place.country}</span></h2>
          <p className="current-date">{localDate} <span className="date-dot">·</span> {localTime} local time</p>
        </div>
        <div className="hero-actions">
          <motion.button className={`hero-icon-button ${isFavorite ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(place)} aria-label={isFavorite ? 'Remove from saved places' : 'Save this place'} title={isFavorite ? 'Remove saved place' : 'Save place'} animate={isFavorite && !reduceMotion ? { scale: [1, 1.13, 1] } : { scale: 1 }} whileTap={reduceMotion ? undefined : { scale: .9 }} transition={{ duration: .24 }}><Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} /></motion.button>
          <motion.button className="hero-icon-button" onClick={refresh} disabled={loading} aria-label="Refresh weather" title="Refresh weather" whileTap={reduceMotion ? undefined : { rotate: -35, scale: .92 }}><RefreshCw size={17} className={loading ? 'spinner' : ''} /></motion.button>
          <motion.button className="hero-icon-button" onClick={shareWeather} aria-label={shareCopied ? 'Weather link copied' : 'Share this weather'} title={shareCopied ? 'Weather link copied' : 'Share this weather'} whileTap={reduceMotion ? undefined : { scale: .92 }}><span className="sr-only" aria-live="polite">{shareCopied ? 'Weather link copied to clipboard' : ''}</span>{shareCopied ? <Check size={17} /> : <Share2 size={17} />}</motion.button>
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
