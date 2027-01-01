import { Helmet } from 'react-helmet-async';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CloudSun, Compass, Heart, Layers3, MapPin, Sparkles, Waves } from 'lucide-react';
import Reveal from '../components/ui/Reveal';

const features = [
  { icon: Compass, title: 'A forecast with direction', copy: 'Hourly and seven-day views bring the temperature, rain chance, and wind story into one calm place.' },
  { icon: MapPin, title: 'Wherever you are', copy: 'Search cities around the world or use your device location to get conditions for your current place.' },
  { icon: Heart, title: 'Places you keep close', copy: 'Save the cities you care about and move between their live conditions in a tap.' },
  { icon: Layers3, title: 'Useful details, together', copy: 'Humidity, pressure, UV, visibility, and air quality fill in the picture beyond the temperature.' },
];
export default function About() {
  const reduceMotion = useReducedMotion();
  return <>
    <Helmet><title>About SkyCast — Weather, made clear</title><meta name="description" content="Learn about SkyCast, its live Open-Meteo forecasts, and the tools behind a clearer look at the weather." /><meta property="og:type" content="website" /><meta property="og:title" content="About SkyCast — Weather, made clear" /><meta property="og:description" content="Learn about SkyCast and its live Open-Meteo forecast experience." /><meta property="og:url" content="https://weatherapp-skycast.shyamkishorsah43.workers.dev/about" /><meta name="twitter:card" content="summary" /><meta name="twitter:title" content="About SkyCast — Weather, made clear" /><meta name="twitter:description" content="Learn about SkyCast and its live Open-Meteo forecast experience." /><link rel="canonical" href="https://weatherapp-skycast.shyamkishorsah43.workers.dev/about" /></Helmet>
    <div className="page-wrap about-page">
      <motion.section className="about-hero" initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? .15 : .45 }}>
        <div className="about-orbit"><span className="orbit-ring orbit-one" /><span className="orbit-ring orbit-two" /><span className="orbit-sun"><CloudSun size={48} strokeWidth={1.25} /></span><span className="orbit-dot">✦</span></div>
        <span className="welcome-kicker"><Sparkles size={14} /> A CLEARER WAY TO LOOK UP</span>
        <h1>The sky has a lot <em>to say.</em></h1>
        <p>SkyCast turns real-time weather data into an easy, thoughtful view of what’s happening now and what’s coming next.</p>
      </motion.section>
      <Reveal><section className="about-story"><div><span className="section-kicker">WHY SKYCAST</span><h2>Good weather information should feel easy to find.</h2></div><p>We built SkyCast to make the forecast feel less like a spreadsheet and more like a useful part of the day. Clear conditions, a few helpful details, and the upcoming outlook are all close at hand. The experience adapts to the weather while keeping the data grounded in live forecasts.</p></section></Reveal>
      <Reveal><section className="about-feature-section"><div className="section-heading"><div><span className="section-kicker">THOUGHTFULLY PUT TOGETHER</span><h2>Everything in its right place</h2></div></div><div className="about-feature-grid">{features.map(({ icon: Icon, title, copy }, i) => <motion.article className="about-feature" key={title} initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: reduceMotion ? 0 : i * .07, duration: reduceMotion ? .16 : .38 }} whileHover={reduceMotion ? undefined : { y: -4 }}><span className="about-feature-icon"><Icon size={20} /></span><h3>{title}</h3><p>{copy}</p></motion.article>)}</div></section></Reveal>
      <Reveal><section className="about-source"><div className="source-icon"><Waves size={24} /></div><div><span className="section-kicker">OUR WEATHER DATA</span><h2>Built on Open-Meteo</h2><p>SkyCast uses the Open-Meteo Forecast API for weather, its Air Quality API for US AQI and PM2.5 estimates, and its Geocoding API for city search. Forecasts are shown with the provider’s data and are not official emergency alerts.</p><a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="text-link">Learn about Open-Meteo <ArrowUpRight size={15} /></a></div></section></Reveal>
      <Reveal><div className="about-stack"><span className="section-kicker">MADE WITH</span><div className="stack-pills">{['React', 'Vite', 'Framer Motion', 'Recharts', 'Lucide', 'Open-Meteo'].map((tech) => <span key={tech}>{tech}</span>)}</div></div></Reveal>
    </div>
  </>;
}
