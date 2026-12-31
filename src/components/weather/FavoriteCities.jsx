import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, MapPin, X } from 'lucide-react';
import { getWeather } from '../../services/weatherApi';
import { getCondition } from '../../utils/weatherCodes';
import { formatTemp } from '../../utils/units';
import { useWeather } from '../../context/WeatherContext';
import { samePlace } from '../../utils/place';

export default function FavoriteCities() {
  const { favorites, place, selectPlace, toggleFavorite, unit } = useWeather();
  const [summaries, setSummaries] = useState({});
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    Promise.all(favorites.map(async (city) => {
      try { const data = await getWeather(city, controller.signal); return [city.id, data.current]; }
      catch { return [city.id, null]; }
    })).then((items) => { if (alive) setSummaries(Object.fromEntries(items)); });
    return () => { alive = false; controller.abort(); };
  }, [favorites]);
  return <section className="favorites-card" aria-labelledby="favorites-title">
    <div className="favorites-heading"><div className="favorites-title-wrap"><span className="favorites-heart"><Heart size={16} /></span><div><span className="section-kicker">YOUR PLACES</span><h2 id="favorites-title">Saved cities</h2></div></div><span className="favorites-count">{favorites.length}</span></div>
    {favorites.length === 0 ? <div className="favorites-empty"><span className="empty-pin"><MapPin size={17} /></span><strong>Your places, at a glance</strong><span>Tap the heart on a city’s weather to save it here.</span></div> : <div className="favorites-list">{favorites.map((city) => {
      const current = summaries[city.id]; const condition = current ? getCondition(current.weather_code, Boolean(current.is_day)) : null; const Icon = condition?.Icon;
      return <div className={`favorite-row ${samePlace(place, city) ? 'favorite-active' : ''}`} key={city.id}>
        <motion.button className="favorite-main" onClick={() => selectPlace(city)} whileHover={reduceMotion ? undefined : { x: 2 }} whileTap={reduceMotion ? undefined : { scale: .985 }}><span className="favorite-weather-icon">{Icon ? <Icon size={19} /> : <MapPin size={17} />}</span><span className="favorite-name"><strong>{city.name}</strong><small>{city.country}</small></span><span className="favorite-temp">{current ? formatTemp(current.temperature_2m, unit) : '—'}</span></motion.button>
        <button className="favorite-remove" title={`Remove ${city.name}`} aria-label={`Remove ${city.name} from saved cities`} onClick={() => toggleFavorite(city)}><X size={15} /></button>
      </div>;
    })}</div>}
    <p className="favorites-footnote">Forecasts refresh when you switch cities</p>
  </section>;
}
