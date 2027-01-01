import { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useWeather } from './context/WeatherContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import { LoadingState } from './components/ui/States';
import { getAtmosphereTheme, getCondition } from './utils/weatherCodes';

const Home = lazy(() => import('./pages/Home'));
const Forecast = lazy(() => import('./pages/Forecast'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  const { theme, weather } = useWeather();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  useEffect(() => { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }, [location.pathname, reduceMotion]);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f5f8fc' : '#0b1424');
  }, [theme]);
  const condition = weather ? getCondition(weather.current.weather_code, weather.current.is_day == null ? true : Boolean(weather.current.is_day)) : null;
  const atmosphere = condition ? getAtmosphereTheme(condition.theme, weather.current.time, weather.daily.sunrise[0], weather.daily.sunset[0]) : 'partly';
  return <div className="app-shell" data-theme={theme} data-weather={atmosphere}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Navbar />
    <main className="main-content" id="main-content" tabIndex={-1}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          className="route-motion"
          key={location.pathname}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 11 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
          transition={{ duration: reduceMotion ? .14 : .32, ease: [0.22, 1, 0.36, 1] }}
        >
          <Suspense fallback={<div className="page-wrap"><LoadingState label="Getting the view ready…" /></div>}>
            <Routes location={location}><Route path="/" element={<Home />} /><Route path="/forecast" element={<Forecast />} /><Route path="/about" element={<About />} /><Route path="*" element={<NotFound />} /></Routes>
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </main>
    <div className="page-wrap"><Footer /></div>
  </div>;
}
