import { motion, useReducedMotion } from 'framer-motion';
import { Droplets, Wind, Compass, Gauge, Sun, Eye, Thermometer, Cloud, Leaf } from 'lucide-react';
import { compass } from '../../utils/weatherCodes';
import { formatNumber, formatSpeed } from '../../utils/units';
import { useWeather } from '../../context/WeatherContext';

const details = [
  { key: 'humidity', label: 'Humidity', icon: Droplets, description: 'Relative humidity' },
  { key: 'wind', label: 'Wind speed', icon: Wind, description: 'At 10 meters' },
  { key: 'direction', label: 'Wind direction', icon: Compass, description: 'Coming from' },
  { key: 'pressure', label: 'Pressure', icon: Gauge, description: 'Sea-level pressure' },
  { key: 'uv', label: 'UV index', icon: Sun, description: 'Today’s peak' },
  { key: 'visibility', label: 'Visibility', icon: Eye, description: 'Horizontal range' },
  { key: 'dew', label: 'Dew point', icon: Thermometer, description: 'Comfort indicator' },
  { key: 'cloud', label: 'Cloud cover', icon: Cloud, description: 'Sky coverage' },
  { key: 'aqi', label: 'Air quality', icon: Leaf, description: 'US air quality index' },
  { key: 'pm25', label: 'PM2.5', icon: Wind, description: 'Fine particles in air' },
];

const getAqiBand = (value) => {
  if (value == null || value === '') return { label: 'Unavailable', tone: 'unavailable' };
  const aqi = Number(value);
  if (!Number.isFinite(aqi)) return { label: 'Unavailable', tone: 'unavailable' };
  if (aqi <= 50) return { label: 'Good', tone: 'good' };
  if (aqi <= 100) return { label: 'Moderate', tone: 'moderate' };
  if (aqi <= 150) return { label: 'Sensitive', tone: 'sensitive' };
  if (aqi <= 200) return { label: 'Unhealthy', tone: 'unhealthy' };
  if (aqi <= 300) return { label: 'Very unhealthy', tone: 'very-unhealthy' };
  return { label: 'Hazardous', tone: 'hazardous' };
};

export default function WeatherDetails() {
  const { weather, airQuality, airQualityLoading, unit, speedUnit } = useWeather();
  const reduceMotion = useReducedMotion();
  if (!weather) return null;
  const { current, hourly, daily } = weather;
  const key = current.time?.slice(0, 13);
  let i = hourly.time.findIndex((time) => time.slice(0, 13) === key);
  if (i < 0) i = 0;
  const uv = hourly.uv_index[i] ?? daily.uv_index_max[0];
  const uvLevel = uv == null ? 'Unavailable' : Number(uv) >= 8 ? 'Very high' : Number(uv) >= 6 ? 'High' : Number(uv) >= 3 ? 'Moderate' : 'Low';
  const aqiBand = getAqiBand(airQuality?.us_aqi);
  const values = {
    humidity: [formatNumber(current.relative_humidity_2m), '%'],
    wind: [formatSpeed(current.wind_speed_10m, speedUnit), speedUnit],
    direction: [compass(current.wind_direction_10m), current.wind_direction_10m == null || !Number.isFinite(Number(current.wind_direction_10m)) ? '' : `${Math.round(current.wind_direction_10m)}°`],
    pressure: [formatNumber(current.pressure_msl), 'hPa'],
    uv: [formatNumber(uv, 1), uvLevel],
    visibility: [formatNumber(hourly.visibility[i] == null ? null : hourly.visibility[i] / 1000, 1), 'km'],
    dew: [formatNumber(hourly.dew_point_2m[i] == null ? null : unit === 'F' ? hourly.dew_point_2m[i] * 9 / 5 + 32 : hourly.dew_point_2m[i]), `°${unit}`],
    cloud: [formatNumber(current.cloud_cover), '%'],
    aqi: [formatNumber(airQuality?.us_aqi), aqiBand.label],
    pm25: [formatNumber(airQuality?.pm2_5, 1), 'μg/m³'],
  };
  return <section className="section-block" aria-labelledby="details-title">
    <div className="section-heading"><div><span className="section-kicker">THE LITTLE THINGS</span><h2 id="details-title">Weather details</h2></div><span className="section-aside">Live conditions and air quality</span></div>
    <div className="details-grid">{details.map(({ key: id, label, icon: Icon, description }, index) => <motion.article className="detail-card" key={id} initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ delay: reduceMotion ? 0 : index * .035, duration: reduceMotion ? .14 : .35 }} whileHover={reduceMotion ? undefined : { y: -3 }}>
      <div className="detail-top"><span className={`detail-icon detail-${id} ${id === 'aqi' ? `aqi-${aqiBand.tone}` : ''}`}><Icon size={17} strokeWidth={1.8} /></span><span>{label}</span></div>
      <div className="detail-value">{values[id][0]}<small>{values[id][1]}</small></div><div className="detail-description">{(id === 'aqi' || id === 'pm25') && airQualityLoading && !airQuality ? 'Loading air quality' : id === 'pm25' && airQuality?.pm2_5 == null ? 'Unavailable' : description}</div>
    </motion.article>)}</div>
  </section>;
}
