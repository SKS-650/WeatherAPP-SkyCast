import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { CloudOff } from 'lucide-react';

export default function NotFound() {
  return <><Helmet><title>Page not found — SkyCast</title><meta name="description" content="The page you requested could not be found. Return to the SkyCast forecast." /><meta name="robots" content="noindex,follow" /><link rel="canonical" href="https://weatherapp-skycast.shyamkishorsah43.workers.dev/" /></Helmet><div className="page-wrap not-found"><CloudOff size={34} /><span className="section-kicker">404 / LOST IN THE CLOUDS</span><h1>That page drifted away.</h1><p>Let’s get you back to the forecast.</p><Link to="/" className="button button-primary">Back to today <span>→</span></Link></div></>;
}
