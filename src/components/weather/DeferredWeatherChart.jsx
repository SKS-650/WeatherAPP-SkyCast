import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const WeatherChart = lazy(() => import('./WeatherChart'));

function ChartPlaceholder() {
  return <div className="chart-placeholder" aria-hidden="true" />;
}

export default function DeferredWeatherChart({ mode = 'hourly' }) {
  const host = useRef(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    if (!host.current || !('IntersectionObserver' in window)) {
      setNearViewport(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: '320px 0px' });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);

  return <div className="chart-slot" ref={host}>{nearViewport ? <Suspense fallback={<ChartPlaceholder />}><WeatherChart mode={mode} /></Suspense> : <ChartPlaceholder />}</div>;
}
