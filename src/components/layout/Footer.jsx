import { ArrowUp, CloudSun, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();
  return <footer className="footer" aria-label="Site footer">
    <div className="footer-main">
      <section className="footer-brand-block" aria-label="About SkyCast">
        <Link to="/" className="footer-brand"><CloudSun size={22} strokeWidth={1.7} /><span>skycast<span className="footer-brand-dot">.</span></span></Link>
        <p className="footer-tagline">Weather, made clear.</p>
        <p className="footer-description">A thoughtful view of today’s conditions and the days ahead.</p>
      </section>

      <nav className="footer-section footer-navigation" aria-label="Footer navigation">
        <h2>Explore</h2>
        <Link to="/">Today</Link>
        <Link to="/forecast">7-day forecast</Link>
        <Link to="/about">About SkyCast</Link>
      </nav>

      <section className="footer-section footer-sources">
        <h2>Data sources</h2>
        <a href="https://open-meteo.com/en/docs" target="_blank" rel="noreferrer">Weather forecasts <ExternalLink size={13} /></a>
        <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noreferrer">Air quality <ExternalLink size={13} /></a>
        <p>Forecast guidance; not emergency alerts.</p>
      </section>

      <section className="footer-section footer-creator">
        <h2>Created by</h2>
        <strong>Shyam Kishor Sah</strong>
        <p>Designed and developed for curious skies.</p>
      </section>
    </div>

    <div className="footer-bottom">
      <span className="footer-copyright">© {year} Shyam Kishor Sah. All rights reserved.</span>
      <span className="footer-copy">Made for curious skies <span>✦</span></span>
      <a className="footer-top" href="#main-content">Back to top <ArrowUp size={14} /></a>
    </div>
  </footer>;
}
