import { useEffect, useId, useRef, useState } from 'react';
import { LoaderCircle, MapPin, Search, X } from 'lucide-react';
import { searchCities, reverseLabel } from '../../services/weatherApi';
import { useWeather } from '../../context/WeatherContext';
import { isPlaceList, samePlace } from '../../utils/place';

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem('skycast-search-history') || '[]');
    return isPlaceList(saved) ? saved.slice(0, 5) : [];
  } catch { return []; }
}

export default function CitySearch({ onSelected }) {
  const { selectPlace, beginLocationRequest, isLocationRequestCurrent } = useWeather();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [history, setHistory] = useState(readHistory);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState('');
  const wrap = useRef(null);
  const input = useRef(null);
  const locationRequest = useRef(0);
  const noticeTimer = useRef(null);
  const searchId = useId().replaceAll(':', '');
  const resultsId = `city-search-results-${searchId}`;

  const clearNotice = () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = null;
    setNotice('');
  };
  const showNotice = (message) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(message);
    setOpen(true);
    noticeTimer.current = setTimeout(() => {
      setNotice((current) => current === message ? '' : current);
      noticeTimer.current = null;
    }, 3200);
  };

  useEffect(() => () => {
    locationRequest.current += 1;
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); setBusy(false); setSearchError(''); return; }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setBusy(true);
      setSearchError('');
      searchCities(query, controller.signal).then((items) => { if (!controller.signal.aborted) { setResults(items); setActive(0); } })
        .catch((err) => { if (!controller.signal.aborted && err.name !== 'AbortError') { setResults([]); setSearchError('City search is unavailable. Check your connection and try again.'); } })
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
    locationRequest.current += 1;
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = null;
    setNotice('');
    setLocating(false);
    selectPlace(place); setQuery(''); setResults([]); setActive(0); setOpen(false);
    setBusy(false); setSearchError('');
    const next = [place, ...history.filter((item) => !samePlace(item, place))].slice(0, 5);
    setHistory(next);
    try { localStorage.setItem('skycast-search-history', JSON.stringify(next)); } catch { /* search still works when storage is unavailable */ }
    onSelected?.();
  };
  const locate = () => {
    if (locating) return;
    setOpen(false);
    clearNotice();
    setQuery(''); setResults([]); setSearchError(''); setBusy(false);
    if (!navigator.geolocation) { setResults([]); setQuery(''); showNotice('Location is unavailable in this browser.'); return; }
    const requestId = ++locationRequest.current;
    const intentId = beginLocationRequest();
    setLocating(true);
    try {
      navigator.geolocation.getCurrentPosition(async ({ coords }) => {
        if (requestId !== locationRequest.current) return;
        if (!isLocationRequestCurrent(intentId)) { setLocating(false); return; }
        try {
          const place = await reverseLabel(coords.latitude, coords.longitude);
          if (requestId === locationRequest.current && isLocationRequestCurrent(intentId)) choose(place);
        } catch (err) {
          if (requestId === locationRequest.current && isLocationRequestCurrent(intentId)) showNotice(err.message || 'Could not read your location. Search for a city instead.');
        } finally {
          if (requestId === locationRequest.current) setLocating(false);
        }
      }, (err) => {
        if (requestId !== locationRequest.current) return;
        if (!isLocationRequestCurrent(intentId)) { setLocating(false); return; }
        const msg = err.code === 1 ? 'Location permission was denied' : err.code === 2 ? 'Location is unavailable' : 'Location request timed out';
        setLocating(false); showNotice(`${msg}. Search for a city instead.`);
      }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    } catch {
      setLocating(false);
      if (isLocationRequestCurrent(intentId)) showNotice('Could not request your location. Search for a city instead.');
    }
  };
  const searching = query.trim().length >= 2;
  const options = searching ? results : notice ? [] : history;
  const showPopover = open && (searching || history.length > 0 || Boolean(notice));
  const onKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); input.current?.blur(); }
    if (e.key === 'ArrowDown' && options.length) { e.preventDefault(); setActive((v) => (v + 1) % options.length); }
    if (e.key === 'ArrowUp' && options.length) { e.preventDefault(); setActive((v) => (v - 1 + options.length) % options.length); }
    if (e.key === 'Enter' && options[active]) { e.preventDefault(); choose(options[active]); }
  };
  return <div className="search-wrap" ref={wrap}>
    <div className={`search-box ${open ? 'search-focused' : ''}`}>
      {busy || locating ? <LoaderCircle size={17} className="spinner search-leading" /> : <Search size={17} className="search-leading" />}
      <input ref={input} value={query} placeholder="Search a city…" aria-label="Search city" role="combobox" aria-autocomplete="list" aria-expanded={showPopover} aria-controls={resultsId} aria-activedescendant={showPopover && options.length ? `city-option-${searchId}-${active}` : undefined} onFocus={() => setOpen(true)} onChange={(e) => { const next = e.target.value; clearNotice(); setQuery(next); setResults([]); setActive(0); setSearchError(''); setBusy(next.trim().length >= 2); setOpen(true); }} onKeyDown={onKeyDown} />
      {query && <button className="search-clear" aria-label="Clear search" onClick={() => { setQuery(''); setResults([]); setSearchError(''); setBusy(false); input.current?.focus(); }}><X size={15} /></button>}
      <button className="search-location" aria-label={locating ? 'Getting current location' : 'Use current location'} title={locating ? 'Getting current location' : 'Use current location'} disabled={locating} onClick={locate}><MapPin size={16} /></button>
    </div>
    {showPopover && <div className="search-popover">
        {searching ? <>
        {busy && <div className="search-message" role="status" aria-live="polite"><LoaderCircle size={15} className="spinner" /> Finding cities…</div>}
        <div id={resultsId} role="listbox" aria-label="City search results">{!busy && results.map((place, i) => <button id={`city-option-${searchId}-${i}`} key={place.id} role="option" aria-selected={active === i} className={`search-result ${active === i ? 'selected' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => choose(place)}><MapPin size={16} /><span><strong>{place.name}</strong><small>{[place.admin, place.country].filter(Boolean).join(', ')}</small></span></button>)}</div>
        {!busy && !searchError && results.length === 0 && <div className="search-message" role="status">No cities found. Try another spelling.</div>}
        {!busy && searchError && <div className="search-message" role="alert">{searchError}</div>}
      </> : notice ? <div className="search-message" role="alert">{notice}</div> : <>
        <div className="search-popover-title">Recent places <button onClick={() => { setHistory([]); try { localStorage.removeItem('skycast-search-history'); } catch { /* nothing to clear */ } }}>Clear</button></div>
        <div id={resultsId} role="listbox" aria-label="Recent places">{history.map((place, i) => <button id={`city-option-${searchId}-${i}`} key={place.id} role="option" aria-selected={active === i} className={`search-result ${active === i ? 'selected' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => choose(place)}><MapPin size={16} /><span><strong>{place.name}</strong><small>{[place.admin, place.country].filter(Boolean).join(', ')}</small></span></button>)}</div>
      </>}
    </div>}
  </div>;
}
