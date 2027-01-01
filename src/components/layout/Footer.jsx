import { CloudSun, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();
  return <footer className="footer">
    <Link to="/" className="footer-brand"><CloudSun size={19} /> skycast</Link>
    <div className="footer-credits">
      <span>Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo <ExternalLink size={12} /></a></span>
      <span>Designed &amp; developed by <strong>Shyam Kishor Sah</strong></span>
    </div>
    <div className="footer-signoff">
      <span className="footer-copyright">© {year} Shyam Kishor Sah. All rights reserved.</span>
      <span className="footer-copy">Made for curious skies <span>✦</span></span>
    </div>
  </footer>;
}
