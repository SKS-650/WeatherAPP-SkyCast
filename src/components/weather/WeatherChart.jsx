import { useId, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useWeather } from '../../context/WeatherContext';
import { speedValue, tempValue } from '../../utils/units';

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
  const chartId = useId();
  const reduceMotion = useReducedMotion();
  if (!weather) return null;
  const tab = tabs.find((item) => item.id === active);
  const rows = useMemo(() => {
    if (mode === 'daily') return weather.daily.time.map((date, index) => {
      const humidityValues = weather.hourly.relative_humidity_2m.filter((value, hourIndex) => weather.hourly.time[hourIndex].slice(0, 10) === date && value != null && Number.isFinite(Number(value)));
      const humidity = humidityValues.length ? humidityValues.reduce((sum, value) => sum + Number(value), 0) / humidityValues.length : null;
      return {
        label: new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)),
        date: new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)),
        high: tempValue(weather.daily.temperature_2m_max[index], unit),
        low: tempValue(weather.daily.temperature_2m_min[index], unit),
        rain: weather.daily.precipitation_probability_max[index],
        wind: speedValue(weather.daily.wind_speed_10m_max[index], speedUnit),
        humidity: humidityValues.length ? humidity : null,
      };
    });
    let start = weather.hourly.time.findIndex((time) => time.slice(0, 13) >= weather.current.time.slice(0, 13));
    if (start < 0) start = 0;
    return weather.hourly.time.slice(start, start + 24).map((time, offset) => {
      const i = start + offset;
      return { label: hourLabel(time), temperature: tempValue(weather.hourly.temperature_2m[i], unit), rain: weather.hourly.precipitation_probability[i], wind: speedValue(weather.hourly.wind_speed_10m[i], speedUnit), humidity: weather.hourly.relative_humidity_2m[i] };
    });
  }, [weather, unit, speedUnit, mode]);
  const dataKey = mode === 'daily' ? (active === 'temperature' ? 'high' : active) : active === 'rain' ? 'rain' : active;
  const secondKey = mode === 'daily' && active === 'temperature' ? 'low' : null;
  const labelName = active === 'rain' ? 'Rain chance' : tab.label;
  const chartLabel = `${labelName} forecast ${mode === 'daily' ? 'for seven days' : 'for the next 24 hours'}`;
  const valueLabel = (value) => {
    if (value == null || !Number.isFinite(Number(value))) return 'Unavailable';
    const numeric = Math.round(Number(value));
    if (active === 'temperature') return `${numeric} degrees ${unit === 'F' ? 'Fahrenheit' : 'Celsius'}`;
    if (active === 'wind') return `${numeric} ${speedUnit}`;
    return `${numeric} percent`;
  };
  const tooltip = (value, name) => {
    const display = name === 'high' ? 'High' : name === 'low' ? 'Low' : name;
    const unitString = active === 'temperature' ? `°${unit}` : active === 'wind' ? ` ${speedUnit}` : '%';
    return [value == null || !Number.isFinite(Number(value)) ? '—' : `${Math.round(Number(value))}${unitString}`, display];
  };
  return <motion.section className="chart-card" aria-labelledby={`chart-${mode}-title`} whileHover={reduceMotion ? undefined : { y: -2 }} transition={{ duration: .2 }}>
    <div className="chart-header"><div><span className="section-kicker">FORECAST TRENDS</span><h2 id={`chart-${mode}-title`}>{mode === 'daily' ? 'The week ahead' : 'Weather at a glance'}</h2></div><span className="chart-period">{mode === 'daily' ? '7 days' : 'Next 24 hours'}</span></div>
    <div className="chart-tabs" role="tablist" aria-label="Chart metric">{tabs.map((item, index) => <motion.button key={item.id} id={`${chartId}-tab-${item.id}`} role="tab" aria-controls={`${chartId}-panel`} aria-selected={active === item.id} tabIndex={active === item.id ? 0 : -1} className={active === item.id ? 'chart-tab active' : 'chart-tab'} onClick={() => setActive(item.id)} onKeyDown={(event) => {
      const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index - 1 + tabs.length) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
      if (next != null) { event.preventDefault(); setActive(tabs[next].id); event.currentTarget.parentElement?.querySelectorAll('[role="tab"]')[next]?.focus(); }
    }} whileTap={reduceMotion ? undefined : { scale: .96 }} transition={{ duration: .16 }}>{item.label}</motion.button>)}</div>
    <div id={`${chartId}-panel`} role="tabpanel" aria-labelledby={`${chartId}-tab-${active}`} tabIndex={0}>
    <div className="chart-area" role="img" aria-label={chartLabel}>
      <ResponsiveContainer width="100%" height="100%"><AreaChart data={rows} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
        <defs><linearGradient id={`fill-${mode}-${active}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={tab.color} stopOpacity={.25} /><stop offset="95%" stopColor={tab.color} stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 5" vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} interval={mode === 'daily' ? 0 : 2} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={40} />
        <Tooltip cursor={{ stroke: tab.color, strokeDasharray: '3 4' }} contentStyle={{ background: 'var(--tooltip-bg)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--text)' }} labelStyle={{ color: 'var(--text-muted)', marginBottom: 5 }} formatter={tooltip} labelFormatter={(label, payload) => mode === 'daily' && payload?.[0]?.payload?.date ? `${label}, ${payload[0].payload.date}` : label} />
        <Area type="monotone" dataKey={dataKey} stroke={tab.color} strokeWidth={2.5} fill={`url(#fill-${mode}-${active})`} animationDuration={650} dot={false} activeDot={{ r: 4, strokeWidth: 2, fill: 'var(--card)' }} />
        {secondKey && <Line type="monotone" dataKey={secondKey} stroke="var(--text-soft)" strokeWidth={1.7} strokeDasharray="5 5" dot={false} activeDot={{ r: 3 }} animationDuration={650} />}
      </AreaChart></ResponsiveContainer>
    </div>
    <details className="chart-data"><summary>View chart data</summary><div className="chart-data-scroll"><table><caption>{chartLabel} data</caption><thead><tr><th scope="col">{mode === 'daily' ? 'Day' : 'Time'}</th>{mode === 'daily' && active === 'temperature' ? <><th scope="col">High</th><th scope="col">Low</th></> : <th scope="col">{tab.label}</th>}</tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.label}-${index}`}><th scope="row">{mode === 'daily' ? `${row.label}, ${row.date}` : row.label}</th>{mode === 'daily' && active === 'temperature' ? <><td>{valueLabel(row.high)}</td><td>{valueLabel(row.low)}</td></> : <td>{valueLabel(row[mode === 'daily' ? active : active === 'temperature' ? 'temperature' : active])}</td>}</tr>)}</tbody></table></div></details>
    </div>
    <div className="chart-legend"><span><i style={{ backgroundColor: tab.color }} />{tab.label}{active === 'temperature' && mode === 'daily' ? ' high' : ''}</span>{secondKey && <span><i className="legend-dashed" />Low</span>}<span className="chart-source">Live forecast · Open-Meteo</span></div>
  </motion.section>;
}
