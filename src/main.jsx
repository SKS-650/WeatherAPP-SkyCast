import React from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.jsx';
import { WeatherProvider } from './context/WeatherContext.jsx';
import './styles/globals.css';
import './styles/premium.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <WeatherProvider><MotionConfig reducedMotion="user"><App /></MotionConfig></WeatherProvider>
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>,
);
