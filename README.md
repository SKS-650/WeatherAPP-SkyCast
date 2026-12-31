# SkyCast

SkyCast is a responsive weather dashboard built with React and Vite. It combines live Open-Meteo forecasts with a calm, adaptive interface for checking current conditions, planning the next 24 hours, and exploring the week ahead.

## Features

- Live current conditions, local forecast time, feels-like temperature, and daily high/low.
- Search with debounced worldwide city suggestions, keyboard navigation, and recent places.
- User-triggered browser location detection with coordinate fallback.
- 24-hour outlook, seven-day forecast, precipitation chance, sunrise and sunset.
- Weather details for humidity, wind, direction, pressure, UV, visibility, dew point, and cloud cover.
- Responsive temperature, rain chance, wind, and humidity charts.
- Dark and light themes, Celsius/Fahrenheit and km/h/mph preferences.
- Saved cities with live compact weather summaries.
- Weather-aware visual scenes, reduced-motion support, responsive navigation, and accessible controls.
- Error and retry states for weather data.

## Technology

- React 18, Vite 7, JavaScript, React Router
- Tailwind CSS utilities and a custom CSS design system
- Framer Motion, Lucide React, Recharts, date-fns
- Open-Meteo Forecast and Geocoding APIs

## Run locally

Requirements: Node.js 20.19+ and npm.

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

## Build and preview

```bash
npm run build
npm run preview
```

The production files are written to `dist/`.

## Weather data

SkyCast uses these public endpoints; no API key or environment variables are required:

- Forecast: `https://api.open-meteo.com/v1/forecast`
- City search: `https://geocoding-api.open-meteo.com/v1/search`

Weather responses are requested in Celsius, km/h, and hPa, then converted in the browser for display preferences. Responses are cached in memory for eight minutes. Open-Meteo Geocoding supports city-name search but does not reverse-geocode coordinates, so device location is labeled “Your location” with the measured coordinates.

## Deployment

The project is ready for Vercel. Import the repository or deploy the directory with the Vercel CLI; the default Vite build command is `npm run build` and the output directory is `dist`. `vercel.json` rewrites client-side routes to the SPA entry point.

If the deployed hostname differs from `skycast-weather.vercel.app`, update the absolute URLs in `public/sitemap.xml` and its `Sitemap` line in `public/robots.txt` before publishing.

## References

- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Vite documentation](https://vite.dev/guide/)
