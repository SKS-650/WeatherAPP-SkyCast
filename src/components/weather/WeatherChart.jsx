import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useWeather } from '../../context/WeatherContext';
import { formatTemp, speedValue } from '../../utils/units';

const tabs = [
  { id: 'temperature', label: 'Temperature', unit: '°', color: '#83caff' },
  { id: 'rain', label: 'Rain chance', unit: '%', color: '#7de0e5' },
  { id: 'wind', label: 'Wind', unit: '', color: '#b3a5ff' },
  { id: 'humidity', label: 'Humidity', unit: '%', color: '#85b8fc' },
];
const hourLabel = (value) => { const h = Number(value.slice(11, 13)); return `${h % 12 || 12}${h < 12 ? 'a' : 'p'}`; };
export default function WeatherChart({ mode = 'hourly' }) {
  const { weather, unit, speedUnit } = useWeather();
  const [active, setActive] = useState('temperature');
  const reduceMotion = useReducedMotion();
  if (!weather) return null;
  const tab = tabs.find((item) => item.id === active);
  const rows = useMemo(() => {
    if (mode === 'daily') return weather.daily.time.map((date, index) => {
      const humidityValues = weather.hourly.relative_humidity_2m.filter((_, hourIndex) => weather.hourly.time[hourIndex].slice(0, 10) === date);
      const humidity = humidityValues.length ? humidityValues.reduce((sum, value) => sum + value, 0) / humidityValues.length : 0;
      return {
        label: new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)),
        date: new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)),
        high: unit === 'F' ? weather.daily.temperature_2m_max[index] * 9 / 5 + 32 : weather.daily.temperature_2m_max[index],
        low: unit === 'F' ? weather.daily.temperature_2m_min[index] * 9 / 5 + 32 : weather.daily.temperature_2m_min[index],
        rain: weather.daily.precipitation_probability_max[index] ?? 0,
        wind: speedValue(weather.daily.wind_speed_10m_max[index], speedUnit),
        humidity,
      };
    });
    let start = weather.hourly.time.findIndex((time) => time.slice(0, 13) >= weather.current.time.slice(0, 13));
    if (start < 0) start = 0;
    return weather.hourly.time.slice(start, start + 24).map((time, offset) => {
      const i = start + offset;
      return { label: hourLabel(time), temperature: unit === 'F' ? weather.hourly.temperature_2m[i] * 9 / 5 + 32 : weather.hourly.temperature_2m[i], rain: weather.hourly.precipitation_probability[i] ?? 0, wind: speedValue(weather.hourly.wind_speed_10m[i], speedUnit), humidity: weather.hourly.relative_humidity_2m[i] };
    });
  }, [weather, unit, speedUnit, mode]);
  const dataKey = mode === 'daily' ? (active === 'temperature' ? 'high' : active) : active === 'rain' ? 'rain' : active;
  const secondKey = mode === 'daily' && active === 'temperature' ? 'low' : null;
  const labelName = active === 'rain' ? 'Rain chance' : tab.label;
  const tooltip = (value, name, props) => {
    const display = name === 'high' ? 'High' : name === 'low' ? 'Low' : name;
    const unitString = active === 'temperature' ? `°${unit}` : active === 'wind' ? ` ${speedUnit}` : '%';
    return [`${Math.round(value)}${unitString}`, display];
  };
  return <motion.section className="chart-card" aria-labelledby={`chart-${mode}-title`} whileHover={reduceMotion ? undefined : { y: -2 }} transition={{ duration: .2 }}>
    <div className="chart-header"><div><span className="section-kicker">FORECAST TRENDS</span><h2 id={`chart-${mode}-title`}>{mode === 'daily' ? 'The week ahead' : 'Weather at a glance'}</h2></div><span className="chart-period">{mode === 'daily' ? '7 days' : 'Next 24 hours'}</span></div>
    <div className="chart-tabs" role="tablist" aria-label="Chart metric">{tabs.map((item) => <motion.button key={item.id} role="tab" aria-selected={active === item.id} className={active === item.id ? 'chart-tab active' : 'chart-tab'} onClick={() => setActive(item.id)} whileTap={reduceMotion ? undefined : { scale: .96 }} transition={{ duration: .16 }}>{item.label}</motion.button>)}</div>
    <div className="chart-area" role="img" aria-label={`${labelName} forecast ${mode === 'daily' ? 'for seven days' : 'for the next 24 hours'}`}>
      <ResponsiveContainer width="100%" height="100%"><AreaChart data={rows} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
        <defs><linearGradient id={`fill-${mode}-${active}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={tab.color} stopOpacity={.25} /><stop offset="95%" stopColor={tab.color} stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 5" vertical={false} />
        <XAxis dataKey={mode === 'daily' ? 'label' : 'label'} tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} interval={mode === 'daily' ? 0 : 2} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={40} />
        <Tooltip cursor={{ stroke: tab.color, strokeDasharray: '3 4' }} contentStyle={{ background: 'var(--tooltip-bg)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--text)' }} labelStyle={{ color: 'var(--text-muted)', marginBottom: 5 }} formatter={tooltip} labelFormatter={(label, payload) => mode === 'daily' && payload?.[0]?.payload?.date ? `${label}, ${payload[0].payload.date}` : label} />
        <Area type="monotone" dataKey={dataKey} stroke={tab.color} strokeWidth={2.5} fill={`url(#fill-${mode}-${active})`} animationDuration={650} dot={false} activeDot={{ r: 4, strokeWidth: 2, fill: 'var(--card)' }} />
        {secondKey && <Line type="monotone" dataKey={secondKey} stroke="var(--text-soft)" strokeWidth={1.7} strokeDasharray="5 5" dot={false} activeDot={{ r: 3 }} animationDuration={650} />}
      </AreaChart></ResponsiveContainer>
    </div>
    <div className="chart-legend"><span><i style={{ backgroundColor: tab.color }} />{tab.label}{active === 'temperature' && mode === 'daily' ? ' high' : ''}</span>{secondKey && <span><i className="legend-dashed" />Low</span>}<span className="chart-source">Live forecast · Open-Meteo</span></div>
  </motion.section>;
}
