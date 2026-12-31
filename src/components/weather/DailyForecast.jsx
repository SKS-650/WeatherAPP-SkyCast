import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Droplets, Wind } from 'lucide-react';
import { getCondition } from '../../utils/weatherCodes';
import { formatPercent, formatTemp, formatSpeed } from '../../utils/units';
import { useWeather } from '../../context/WeatherContext';

const dateObj = (date) => new Date(`${date}T12:00:00Z`);
export default function DailyForecast({ compact = false }) {
  const { weather, unit, speedUnit } = useWeather();
  const [selected, setSelected] = useState(null);
  const reduceMotion = useReducedMotion();
  if (!weather) return null;
  return <section className={`daily-card ${compact ? 'daily-compact' : ''}`} aria-labelledby="daily-title">
    <div className="daily-header"><div><span className="section-kicker">PLAN AHEAD</span><h2 id="daily-title">7-day forecast</h2></div><span className="daily-header-note">High <i /> Low</span></div>
    <div className="daily-list">{weather.daily.time.map((date, i) => {
      const condition = getCondition(weather.daily.weather_code[i], true); const Icon = condition.Icon;
      const expanded = selected === i;
      const day = i === 0 ? 'Today' : new Intl.DateTimeFormat('en', { weekday: compact ? 'short' : 'long', timeZone: 'UTC' }).format(dateObj(date));
      return <div className={`daily-entry ${expanded ? 'expanded' : ''} ${i === 0 ? 'today' : ''}`} key={date}>
        <button className="daily-row" aria-expanded={expanded} onClick={() => setSelected(expanded ? null : i)}>
          <span className="daily-day"><strong>{day}</strong><small>{new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(dateObj(date))}</small></span>
          <Icon className={`daily-icon icon-${condition.theme}`} size={22} strokeWidth={1.7} />
          <span className="daily-condition">{condition.name}</span>
          <span className="daily-rain"><Droplets size={13} />{formatPercent(weather.daily.precipitation_probability_max[i])}</span>
          <span className="daily-temps"><strong>{formatTemp(weather.daily.temperature_2m_max[i], unit)}</strong><span>{formatTemp(weather.daily.temperature_2m_min[i], unit)}</span></span>
          <ChevronDown size={16} className="daily-chevron" />
        </button>
        <AnimatePresence initial={false}>{expanded && <motion.div className="daily-expanded" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: reduceMotion ? .12 : .24 }}><span>{condition.description}</span><span><Wind size={14} /> Wind up to {formatSpeed(weather.daily.wind_speed_10m_max[i], speedUnit)} {speedUnit}</span><span>UV peak {weather.daily.uv_index_max[i] ?? '—'}</span></motion.div>}</AnimatePresence>
      </div>;
    })}</div>
  </section>;
}
