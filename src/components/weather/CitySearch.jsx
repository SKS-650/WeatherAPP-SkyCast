import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, MapPin, Search, X } from 'lucide-react';
import { searchCities, reverseLabel } from '../../services/weatherApi';
import { useWeather } from '../../context/WeatherContext';

export default function CitySearch({ onSelected }) {
  const { selectPlace } = useWeather();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('skycast-search-history') || '[]'); } catch { return []; } });
  const [locating, setLocating] = useState(false);
  const wrap = useRef(null);
  const input = useRef(null);

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); setBusy(false); setSearchError(''); return; }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setBusy(true);
      setSearchError('');
      searchCities(query, controller.signal).then((items) => { setResults(items); setActive(0); })
        .catch((err) => { if (err.name !== 'AbortError') { setResults([]); setSearchError('City search is unavailable. Check your connection and try again.'); } })
        .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    }, 280);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);

  useEffect(() => {
    const outside = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, []);

  const choose = (place) => {
    selectPlace(place); setQuery(''); setResults([]); setOpen(false);
    const next = [place, ...history.filter((item) => item.id !== place.id)].slice(0, 5);
    setHistory(next);
    try { localStorage.setItem('skycast-search-history', JSON.stringify(next)); } catch { /* search still works when storage is unavailable */ }
    onSelected?.();
  };
  const locate = () => {
    setOpen(false);
    if (!navigator.geolocation) { setResults([]); setQuery('Location unavailable'); setTimeout(() => setQuery(''), 2200); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const place = await reverseLabel(coords.latitude, coords.longitude);
      choose(place); setLocating(false);
    }, (err) => {
      const msg = err.code === 1 ? 'Location permission was denied' : err.code === 2 ? 'Location is unavailable' : 'Location request timed out';
      setQuery(msg); setLocating(false); setTimeout(() => setQuery(''), 2600);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  };
  const options = query.trim().length >= 2 ? results : [];
  const onKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); input.current?.blur(); }
    if (e.key === 'ArrowDown' && options.length) { e.preventDefault(); setActive((v) => (v + 1) % options.length); }
    if (e.key === 'ArrowUp' && options.length) { e.preventDefault(); setActive((v) => (v - 1 + options.length) % options.length); }
    if (e.key === 'Enter' && options[active]) { e.preventDefault(); choose(options[active]); }
  };
  return <div className="search-wrap" ref={wrap}>
    <div className={`search-box ${open ? 'search-focused' : ''}`}>
      {busy || locating ? <LoaderCircle size={17} className="spinner search-leading" /> : <Search size={17} className="search-leading" />}
      <input ref={input} value={query} placeholder="Search a city…" aria-label="Search city" role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls="city-search-results" aria-activedescendant={open && options.length ? `city-option-${active}` : undefined} onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setOpen(true); }} onKeyDown={onKeyDown} />
      {query && <button className="search-clear" aria-label="Clear search" onClick={() => { setQuery(''); input.current?.focus(); }}><X size={15} /></button>}
      <button className="search-location" aria-label="Use current location" title="Use current location" onClick={locate}><MapPin size={16} /></button>
    </div>
    {open && (query.trim().length >= 2 || history.length > 0) && <div className="search-popover" id="city-search-results" role="listbox">
        {query.trim().length >= 2 ? <>
        {busy && <div className="search-message"><LoaderCircle size={15} className="spinner" /> Finding cities…</div>}
        {!busy && results.map((place, i) => <button id={`city-option-${i}`} key={place.id} role="option" aria-selected={active === i} className={`search-result ${active === i ? 'selected' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => choose(place)}><MapPin size={16} /><span><strong>{place.name}</strong><small>{[place.admin, place.country].filter(Boolean).join(', ')}</small></span></button>)}
        {!busy && searchError && <div className="search-message" role="alert">{searchError}</div>}
        {!busy && !searchError && results.length === 0 && <div className="search-message">No cities found. Try another spelling.</div>}
      </> : <>
        <div className="search-popover-title">Recent places <button onClick={() => { setHistory([]); try { localStorage.removeItem('skycast-search-history'); } catch { /* nothing to clear */ } }}>Clear</button></div>
        {history.map((place) => <button key={place.id} className="search-result" onClick={() => choose(place)}><MapPin size={16} /><span><strong>{place.name}</strong><small>{[place.admin, place.country].filter(Boolean).join(', ')}</small></span></button>)}
      </>}
    </div>}
  </div>;
}
