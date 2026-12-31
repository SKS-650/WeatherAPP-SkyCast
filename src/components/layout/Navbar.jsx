import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { CloudSun, Menu, X, Moon, Sun, Thermometer, Wind } from 'lucide-react';
import CitySearch from '../weather/CitySearch';
import { useWeather } from '../../context/WeatherContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { unit, setUnit, speedUnit, setSpeedUnit, theme, setTheme } = useWeather();
  const links = [['/', 'Today'], ['/forecast', 'Forecast'], ['/about', 'About']];
  const close = () => setOpen(false);
  return <header className="topbar">
    <div className="nav-inner">
      <NavLink to="/" className="brand" aria-label="SkyCast home" onClick={close}>
        <span className="brand-mark"><CloudSun size={23} strokeWidth={1.9} /></span><span>skycast<span className="brand-dot">.</span></span>
      </NavLink>
      <nav id="primary-navigation" className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        {links.map(([to, label]) => <NavLink key={to} to={to} onClick={close} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>{label}</NavLink>)}
        <div className="mobile-search"><CitySearch onSelected={close} /></div>
      </nav>
      <div className="nav-actions">
        <div className="desktop-search"><CitySearch /></div>
        <button className="icon-button units-toggle" title="Toggle temperature unit" aria-label={`Switch to ${unit === 'C' ? 'Fahrenheit' : 'Celsius'}`} onClick={() => setUnit(unit === 'C' ? 'F' : 'C')}><Thermometer size={17} /><span>°{unit}</span></button>
        <button className="icon-button speed-toggle" title="Toggle wind speed unit" aria-label={`Switch to ${speedUnit === 'km/h' ? 'miles per hour' : 'kilometers per hour'}`} onClick={() => setSpeedUnit(speedUnit === 'km/h' ? 'mph' : 'km/h')}><Wind size={16} /><span>{speedUnit}</span></button>
        <button className="icon-button theme-toggle" title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button className="menu-button" aria-label={open ? 'Close menu' : 'Open menu'} aria-controls="primary-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header>;
}
