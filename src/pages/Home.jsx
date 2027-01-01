import { Helmet } from 'react-helmet-async';
import { motion, useReducedMotion } from 'framer-motion';
import { CloudSun, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import CurrentWeather from '../components/weather/CurrentWeather';
import WeatherDetails from '../components/weather/WeatherDetails';
import HourlyForecast from '../components/weather/HourlyForecast';
import SunriseSunset from '../components/weather/SunriseSunset';
import DeferredWeatherChart from '../components/weather/DeferredWeatherChart';
import DailyForecast from '../components/weather/DailyForecast';
import FavoriteCities from '../components/weather/FavoriteCities';
import Reveal from '../components/ui/Reveal';
import { ErrorState, LoadingState, RefreshNotice } from '../components/ui/States';
import { useWeather } from '../context/WeatherContext';

export default function Home() {
  const { weather, loading, error, refresh, place } = useWeather();
  const reduceMotion = useReducedMotion();
  return <>
    <Helmet><title>{place.name} Weather — SkyCast</title><meta name="description" content={`Live weather, hourly outlook, and a seven-day forecast for ${place.name}.`} /><meta property="og:type" content="website" /><meta property="og:title" content={`${place.name} Weather — SkyCast`} /><meta property="og:description" content={`Live conditions, hourly outlook, and a seven-day forecast for ${place.name}.`} /><meta property="og:url" content="https://weatherapp-skycast.shyamkishorsah43.workers.dev/" /><meta name="twitter:card" content="summary" /><meta name="twitter:title" content={`${place.name} Weather — SkyCast`} /><meta name="twitter:description" content={`Live weather and a seven-day outlook for ${place.name}.`} /><link rel="canonical" href="https://weatherapp-skycast.shyamkishorsah43.workers.dev/" /></Helmet>
    <div className="page-wrap">
      <motion.div className="page-intro" initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? .15 : .42 }}><div><div className="welcome-kicker"><Sparkles size={14} /> YOUR DAILY WEATHER BRIEFING</div><h1>Weather, made <em>clear.</em></h1><p>A little more context for wherever the day takes you.</p></div><div className="intro-location"><span className="live-pulse" /> LIVE CONDITIONS <span className="intro-separator">/</span><MapPin size={14} /> {place.name}</div></motion.div>
      {loading && !weather ? <LoadingState /> : error && !weather ? <ErrorState message={error} onRetry={refresh} /> : weather && <>
        {error && <RefreshNotice message={`Showing the last saved forecast. ${error}`} onRetry={refresh} />}
        <Reveal><div className="hero-grid"><CurrentWeather /><div className="hero-side"><SunriseSunset /><FavoriteCities /></div></div></Reveal>
        <Reveal delay={.04}><HourlyForecast /></Reveal>
        <Reveal><WeatherDetails /></Reveal>
        <Reveal><div className="charts-grid"><DeferredWeatherChart mode="hourly" /><DailyForecast /></div></Reveal>
        <Reveal><div className="home-bottom-grid"><DeferredWeatherChart mode="daily" /><div className="week-callout"><div className="callout-art"><CloudSun size={48} strokeWidth={1.2} /></div><span className="section-kicker">AHEAD OF THE WEATHER</span><h2>Make room for the little plans.</h2><p>Explore the week’s highs, lows, and rain chances in your detailed forecast.</p><Link to="/forecast" className="text-link">See your full forecast <span>→</span></Link></div></div></Reveal>
      </>}
      <div className="data-note"><span className="data-note-mark">i</span><span>Forecast conditions update automatically from Open-Meteo. Weather alerts are not included in this forecast.</span></div>
    </div>
  </>;
}
