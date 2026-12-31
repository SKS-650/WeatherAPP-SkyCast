import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sunrise, Sunset } from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';
import { formatLocalTime, localMinuteOfDay, resolveTimeZone } from '../../utils/time';

const parseMinutes = (iso) => {
  const match = typeof iso === 'string' ? iso.match(/T(\d{2}):(\d{2})/) : null;
  if (!match) return null;
  const hour = Number(match[1]); const minute = Number(match[2]);
  return hour < 24 && minute < 60 ? hour * 60 + minute : null;
};
const timeLabel = (iso) => {
  const minutes = parseMinutes(iso);
  if (minutes == null) return '—';
  const h = Math.floor(minutes / 60); const m = minutes % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
export default function SunriseSunset() {
  const { weather } = useWeather();
  const [clock, setClock] = useState(() => Date.now());
  const reduceMotion = useReducedMotion();
  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 60000); return () => clearInterval(timer); }, []);
  if (!weather) return null;
  const sunrise = weather.daily.sunrise[0];
  const sunset = weather.daily.sunset[0];
  const start = parseMinutes(sunrise); const end = parseMinutes(sunset);
  const timeZone = resolveTimeZone(weather.timezone);
  const now = localMinuteOfDay(clock, timeZone);
  const localTime = formatLocalTime(clock, timeZone);
  const hasDaylight = start != null && end != null && end >= start;
  const progress = hasDaylight && now != null ? Math.max(0, Math.min(100, ((now - start) / Math.max(1, end - start)) * 100)) : 0;
  const hours = hasDaylight ? Math.floor((end - start) / 60) : null; const minutes = hasDaylight ? (end - start) % 60 : null;
  const daylight = hasDaylight ? `${hours}h ${String(minutes).padStart(2, '0')}m` : '—';
  return <motion.section className="sun-card" aria-labelledby="sun-title" whileHover={reduceMotion ? undefined : { y: -2 }} transition={{ duration: .2 }}>
    <div className="sun-card-heading"><span className="sun-heading-icon"><Sunrise size={18} /></span><div><span className="section-kicker">DAYLIGHT</span><h2 id="sun-title">Sunrise & sunset</h2></div></div>
    <div className="sun-visual" role="img" aria-label={`Current local time ${localTime}. Sunrise ${timeLabel(sunrise)}, sunset ${timeLabel(sunset)}. Daylight progress ${Math.round(progress)} percent.`}><div className="sun-arc"/><div className="sun-track"/><motion.span className="sun-ball" aria-hidden="true" animate={{ left: `calc(8% + ${progress * .84}%)` }} transition={{ duration: reduceMotion ? .12 : .7, ease: [0.22, 1, 0.36, 1] }}><span /></motion.span><div className="sun-horizon" /></div>
    <div className="sun-times"><div><span className="sun-label"><Sunrise size={14} /> SUNRISE</span><strong>{timeLabel(sunrise)}</strong></div><div className="daylight-total"><span>LOCAL TIME</span><strong>{localTime}</strong><small>{daylight} daylight</small></div><div className="sunset-time"><span className="sun-label"><Sunset size={14} /> SUNSET</span><strong>{timeLabel(sunset)}</strong></div></div>
  </motion.section>;
}
