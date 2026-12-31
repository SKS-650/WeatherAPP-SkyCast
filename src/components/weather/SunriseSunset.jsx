import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sunrise, Sunset } from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';

const timeLabel = (iso) => { if (!iso) return '—'; const [h, m] = iso.slice(11, 16).split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export default function SunriseSunset() {
  const { weather } = useWeather();
  const [clock, setClock] = useState(() => Date.now());
  const reduceMotion = useReducedMotion();
  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 60000); return () => clearInterval(timer); }, []);
  if (!weather) return null;
  const sunrise = weather.daily.sunrise[0];
  const sunset = weather.daily.sunset[0];
  const parseMinutes = (iso) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));
  const start = parseMinutes(sunrise); const end = parseMinutes(sunset);
  const timeZone = weather.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(clock);
  const now = Number(parts.find((part) => part.type === 'hour')?.value ?? 0) * 60 + Number(parts.find((part) => part.type === 'minute')?.value ?? 0);
  const progress = Math.max(0, Math.min(100, ((now - start) / Math.max(1, end - start)) * 100));
  const hours = Math.floor((end - start) / 60); const minutes = (end - start) % 60;
  return <motion.section className="sun-card" aria-labelledby="sun-title" whileHover={reduceMotion ? undefined : { y: -2 }} transition={{ duration: .2 }}>
    <div className="sun-card-heading"><span className="sun-heading-icon"><Sunrise size={18} /></span><div><span className="section-kicker">DAYLIGHT</span><h2 id="sun-title">Sunrise & sunset</h2></div></div>
    <div className="sun-visual" aria-label={`Daylight progress ${Math.round(progress)} percent`}><div className="sun-arc"/><div className="sun-track"/><motion.span className="sun-ball" animate={{ left: `calc(8% + ${progress * .84}%)` }} transition={{ duration: reduceMotion ? .12 : .7, ease: [0.22, 1, 0.36, 1] }}><span /></motion.span><div className="sun-horizon" /></div>
    <div className="sun-times"><div><span className="sun-label"><Sunrise size={14} /> SUNRISE</span><strong>{timeLabel(sunrise)}</strong></div><div className="daylight-total"><span>DAYLIGHT</span><strong>{hours}h {String(minutes).padStart(2, '0')}m</strong></div><div className="sunset-time"><span className="sun-label"><Sunset size={14} /> SUNSET</span><strong>{timeLabel(sunset)}</strong></div></div>
  </motion.section>;
}
