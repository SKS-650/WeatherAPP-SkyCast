import { Helmet } from 'react-helmet-async';
import { motion, useReducedMotion } from 'framer-motion';
import { CloudRain, Wind, CalendarDays, BarChart3 } from 'lucide-react';
import DailyForecast from '../components/weather/DailyForecast';
import DeferredWeatherChart from '../components/weather/DeferredWeatherChart';
import HourlyForecast from '../components/weather/HourlyForecast';
import { ErrorState, LoadingState, RefreshNotice } from '../components/ui/States';
import { useWeather } from '../context/WeatherContext';
import { formatPercent, formatTemp, formatSpeed } from '../utils/units';
import Reveal from '../components/ui/Reveal';

export default function Forecast() {
  const { weather, loading, error, refresh, place, unit, speedUnit } = useWeather();
  const reduceMotion = useReducedMotion();
  return <>
    <Helmet><title>Forecast for {place.name} — SkyCast</title><meta name="description" content={`Explore the next seven days of weather in ${place.name}, including temperature, rain chance and wind.`} /><meta property="og:type" content="website" /><meta property="og:title" content={`Forecast for ${place.name} — SkyCast`} /><meta property="og:description" content={`Explore the next seven days of weather in ${place.name}, including temperature, rain chance, and wind.`} /><meta property="og:url" content="https://weatherapp-skycast.shyamkishorsah43.workers.dev/forecast" /><meta name="twitter:card" content="summary" /><meta name="twitter:title" content={`Forecast for ${place.name} — SkyCast`} /><meta name="twitter:description" content={`Explore the seven-day forecast for ${place.name}.`} /><link rel="canonical" href="https://weatherapp-skycast.shyamkishorsah43.workers.dev/forecast" /></Helmet>
    <div className="page-wrap forecast-page">
      <motion.div className="page-intro" initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? .15 : .42 }}><div><div className="welcome-kicker"><CalendarDays size={14} /> PLAN YOUR WEEK</div><h1>The week, <em>unfolded.</em></h1><p>See the patterns, find the windows, make your plans.</p></div><div className="intro-location"><span className="live-pulse" /> {place.name}</div></motion.div>
      {loading && !weather ? <LoadingState label="Putting the forecast together…" /> : error && !weather ? <ErrorState message={error} onRetry={refresh} /> : weather && <>
        {error && <RefreshNotice message={`Showing the last saved forecast. ${error}`} onRetry={refresh} />}
        <Reveal><div className="forecast-highlights">
          <div className="highlight-card"><span className="highlight-icon"><CalendarDays size={18} /></span><span className="highlight-label">TODAY’S RANGE</span><strong>{formatTemp(weather.daily.temperature_2m_max[0], unit)} <small>/</small> {formatTemp(weather.daily.temperature_2m_min[0], unit)}</strong><span className="highlight-hint">Expected high and low</span></div>
          <div className="highlight-card"><span className="highlight-icon rain-highlight"><CloudRain size={18} /></span><span className="highlight-label">RAIN CHANCE</span><strong>{formatPercent(weather.daily.precipitation_probability_max[0])}</strong><span className="highlight-hint">Highest chance today</span></div>
          <div className="highlight-card"><span className="highlight-icon wind-highlight"><Wind size={18} /></span><span className="highlight-label">WIND TODAY</span><strong>{formatSpeed(weather.daily.wind_speed_10m_max[0], speedUnit)} <small>{speedUnit}</small></strong><span className="highlight-hint">Maximum sustained wind</span></div>
          <div className="highlight-card"><span className="highlight-icon week-highlight"><BarChart3 size={18} /></span><span className="highlight-label">7-DAY OUTLOOK</span><strong>{weather.daily.time.length} <small>days</small></strong><span className="highlight-hint">Updated with local time</span></div>
        </div></Reveal>
        <Reveal delay={.04}><HourlyForecast /></Reveal>
        <Reveal><div className="forecast-chart-grid"><DeferredWeatherChart mode="daily" /><DeferredWeatherChart mode="hourly" /></div></Reveal>
        <Reveal><DailyForecast /></Reveal>
      </>}
      <div className="data-note"><span className="data-note-mark">i</span><span>Forecast data is supplied by Open-Meteo. No official severe weather alerts are available in this view.</span></div>
    </div>
  </>;
}
