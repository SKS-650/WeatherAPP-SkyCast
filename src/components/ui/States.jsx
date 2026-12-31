import { AlertCircle, CloudOff, LoaderCircle, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Reading the sky…' }) {
  return <div className="state-card loading-state" role="status"><LoaderCircle className="spinner" size={25} /><div><strong>{label}</strong><span>Connecting to the latest forecast</span></div></div>;
}
export function ErrorState({ message, onRetry }) {
  return <div className="state-card error-state" role="alert"><span className="state-icon"><CloudOff size={22} /></span><div><strong>Weather data unavailable</strong><span>{message || 'We couldn’t connect to the weather service.'}</span></div><button className="button button-secondary" onClick={onRetry}><RefreshCw size={15} /> Try again</button></div>;
}
export function RefreshNotice({ message, onRetry }) {
  return <div className="refresh-notice" role="status" aria-live="polite"><span>{message}</span><button className="button button-secondary" onClick={onRetry}><RefreshCw size={15} /> Retry</button></div>;
}
export function EmptyState({ title, text }) {
  return <div className="empty-state"><AlertCircle size={19} /><strong>{title}</strong><span>{text}</span></div>;
}
