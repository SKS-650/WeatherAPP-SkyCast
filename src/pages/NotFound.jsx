import { Link } from 'react-router-dom';
import { CloudOff } from 'lucide-react';

export default function NotFound() {
  return <div className="page-wrap not-found"><CloudOff size={34} /><span className="section-kicker">404 / LOST IN THE CLOUDS</span><h1>That page drifted away.</h1><p>Let’s get you back to the forecast.</p><Link to="/" className="button button-primary">Back to today <span>→</span></Link></div>;
}
