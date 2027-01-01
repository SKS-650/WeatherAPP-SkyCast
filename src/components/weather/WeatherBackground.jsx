import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export default function WeatherBackground({ theme = 'partly' }) {
  const drops = theme === 'rain' || theme === 'storm' ? 12 : theme === 'snow' ? 9 : 0;
  const lights = ['sunny', 'sunrise', 'sunset'].includes(theme) ? 7 : 0;
  const reduceMotion = useReducedMotion();
  return <AnimatePresence initial={false} mode="sync">
    <motion.div
      key={theme}
      className={`weather-scene scene-${theme}`}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: .88 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? .12 : .7, ease: 'easeInOut' }}
    >
      <span className="scene-sun" /><span className="scene-moon" /><span className="scene-cloud cloud-one" /><span className="scene-cloud cloud-two" />
      {theme === 'night' && <span className="scene-stars">✦　 ·　✧　 ·　✦</span>}
      {Array.from({ length: lights }, (_, i) => <span key={`light-${i}`} className="scene-light-particle" style={{ '--i': i, '--left': `${62 + (i % 4) * 7}%`, '--top': `${25 + Math.floor(i / 4) * 29}%`, '--delay': `${i * -.8}s` }} />)}
      {Array.from({ length: drops }, (_, i) => <span key={i} className={theme === 'snow' ? 'scene-flake' : 'scene-drop'} style={{ '--i': i, '--left': `calc(56% + ${i * 3.2}%)`, '--duration': `${theme === 'snow' ? 5 + i * .35 : 1.8 + i * .12}s`, '--delay': `${i * -.31}s` }} />)}
    </motion.div>
  </AnimatePresence>;
}
