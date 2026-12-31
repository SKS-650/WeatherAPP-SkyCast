import { CloudSun, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return <footer className="footer">
    <Link to="/" className="footer-brand"><CloudSun size={19} /> skycast</Link>
    <span>Weather data provided by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo <ExternalLink size={12} /></a></span>
    <span className="footer-copy">Made for curious skies <span>✦</span></span>
  </footer>;
}
