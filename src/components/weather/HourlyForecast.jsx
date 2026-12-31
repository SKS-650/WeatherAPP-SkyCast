import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatPercent, formatTemp } from '../../utils/units';
import { getCondition } from '../../utils/weatherCodes';
import { useWeather } from '../../context/WeatherContext';

const hourLabel = (iso) => { const h = Number(iso.slice(11, 13)); return `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`; };
export default function HourlyForecast() {
  const { weather, unit } = useWeather();
  const reduceMotion = useReducedMotion();
  const rail = useRef(null);
  if (!weather) return null;
  const currentHour = weather.current.time.slice(0, 13);
  let start = weather.hourly.time.findIndex((time) => time.slice(0, 13) >= currentHour);
  if (start < 0) start = 0;
  const hours = weather.hourly.time.slice(start, start + 24).map((time, offset) => ({ time, index: start + offset }));
  const scroll = (direction) => rail.current?.scrollBy({ left: direction * 360, behavior: 'smooth' });
  return <section className="section-block hourly-section" aria-labelledby="hourly-title">
    <div className="section-heading"><div><span className="section-kicker">THE NEXT 24 HOURS</span><h2 id="hourly-title">Hourly forecast</h2></div><div className="rail-controls"><button aria-label="Scroll hourly forecast left" onClick={() => scroll(-1)}><ChevronLeft size={18} /></button><button aria-label="Scroll hourly forecast right" onClick={() => scroll(1)}><ChevronRight size={18} /></button></div></div>
    <div className="hourly-rail" ref={rail} tabIndex="0" aria-label="Hourly weather forecast">
      {hours.map(({ time, index }, itemIndex) => {
        const condition = getCondition(weather.hourly.weather_code[index], weather.hourly.is_day[index] == null ? true : Boolean(weather.hourly.is_day[index]));
        const Icon = condition.Icon;
        const current = itemIndex === 0;
        return <motion.article className={`hour-card ${current ? 'hour-current' : ''}`} key={time}
          initial={itemIndex < 8 && !reduceMotion ? { opacity: 0, y: 10, scale: .98 } : false}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduceMotion ? .12 : .35, delay: itemIndex < 8 && !reduceMotion ? itemIndex * .035 : 0 }}
          whileHover={reduceMotion ? undefined : { y: -3 }}
          whileTap={reduceMotion ? undefined : { scale: .97 }}
        >
          <span className="hour-time">{current ? 'Now' : hourLabel(time)}</span><Icon size={21} className={`hour-weather-icon icon-${condition.theme}`} strokeWidth={1.7} />
          <strong className="hour-temp">{formatTemp(weather.hourly.temperature_2m[index], unit)}</strong>
          <span className="hour-rain">{formatPercent(weather.hourly.precipitation_probability[index])} <i>rain</i></span>
          <span className="hour-temp-mark" style={{ '--temp': weather.hourly.temperature_2m[index] == null || !Number.isFinite(Number(weather.hourly.temperature_2m[index])) ? '50%' : `${Math.max(13, Math.min(92, (Number(weather.hourly.temperature_2m[index]) + 15) * 2.2))}%` }} />
        </motion.article>;
      })}
    </div>
    <div className="rail-hint">Scroll for more hours <span>→</span></div>
  </section>;
}
