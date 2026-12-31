<div align="center">

# 🌤️ SkyCast

**Weather, made clear.**

*A calm, adaptive weather dashboard that turns live forecasts into a thoughtful daily experience.*

[![React](https://img.shields.io/badge/React-18.3-61dafb?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7.1-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.2-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-ff0055?style=flat-square&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Open-Meteo](https://img.shields.io/badge/Open--Meteo-Free_API-00b4d8?style=flat-square)](https://open-meteo.com)
[![License](https://img.shields.io/badge/License-Private-lightgrey?style=flat-square)]()

<br/>

```
🌞 Sunny    🌤 Partly cloudy    🌧 Rainy    ⛈ Stormy    🌨 Snowy    🌫 Foggy    🌙 Night
```

</div>

---

## 📖 Table of Contents

- [✨ What is SkyCast?](#-what-is-skycast)
- [🗺️ App Architecture](#️-app-architecture)
- [🔥 Feature Overview](#-feature-overview)
- [🧩 Component Map](#-component-map)
- [🌐 Data Flow](#-data-flow)
- [📡 API Reference](#-api-reference)
- [🎨 Theming & UI System](#-theming--ui-system)
- [📦 Tech Stack](#-tech-stack)
- [📁 Project Structure](#-project-structure)
- [⚙️ Local Development](#️-local-development)
- [🚀 Build & Deploy](#-build--deploy)
- [🧠 State Management](#-state-management)
- [📊 Charts & Visualizations](#-charts--visualizations)
- [♿ Accessibility](#-accessibility)
- [🔒 Caching & Performance](#-caching--performance)
- [🌍 Unit Preferences](#-unit-preferences)
- [🗂️ Local Storage](#️-local-storage)

---

## ✨ What is SkyCast?

SkyCast is a **responsive, full-featured weather dashboard** built with React and Vite. It fetches live forecasts from [Open-Meteo](https://open-meteo.com) — a free, no-key-required API — and presents them in a clean, animated interface.

| 🌡️ Current conditions | ⏱️ 24-hour outlook | 📅 7-day forecast |
|---|---|---|
| Live temperature, feels-like, high/low, condition description, cloud cover | Scrollable hourly timeline with precip probability & wind | Daily highs, lows, rain chance, UV, sunrise/sunset |

> **No API key required.** SkyCast works out of the box — no `.env` file, no account, no cost.

---

## 🗺️ App Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│                                                             │
│  ┌──────────────┐    ┌────────────────────────────────┐    │
│  │   React      │    │        WeatherContext           │    │
│  │   Router     │───▶│  place · weather · unit ·      │    │
│  │  (SPA)       │    │  theme · favorites · loading   │    │
│  └──────────────┘    └───────────────┬────────────────┘    │
│         │                            │                      │
│    ┌────┴────┐              ┌────────▼────────┐            │
│    │  Pages  │              │  weatherApi.js  │            │
│    │ ─────── │              │ ─────────────── │            │
│    │  Home   │              │  getWeather()   │            │
│    │Forecast │              │  searchCities() │            │
│    │  About  │              │  reverseLabel() │            │
│    │NotFound │              └────────┬────────┘            │
│    └─────────┘                       │                      │
│                              ┌───────▼──────────┐          │
│                              │   Open-Meteo API  │          │
│                              │  api.open-meteo   │          │
│                              │  geocoding-api    │          │
│                              └──────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔥 Feature Overview

### 🏠 Current Conditions

- **Live temperature** with animated counter transitions
- **Feels-like temperature**, daily high and low
- **Weather condition** name + description (e.g. *"Partly cloudy — Sun and clouds sharing the sky"*)
- **Local time and date** rendered in the city's own timezone using `Intl.DateTimeFormat`
- **Weather-reactive background scenes** that shift with the condition theme (sunny, rainy, stormy, snow, night, fog…)
- **Last-updated timestamp**, refresh button, and auto-refresh every 10 minutes
- **Save to favorites** heart button with spring animation

### 🔍 City Search

- **Debounced autocomplete** (280 ms delay) — fires only when query ≥ 2 characters
- **Keyboard navigation** — `↑`/`↓` to browse, `Enter` to select, `Escape` to close
- **Recent places** — up to 5 cities stored in `localStorage`, shown before any typing
- **GPS location detection** — browser `navigator.geolocation` with graceful permission-denied messaging
- **Accessible** — full `role="combobox"` / `role="listbox"` / `aria-activedescendant` pattern

### ⏱️ Hourly Forecast

- Next **24 hours** starting from the current hour
- Temperature, precipitation probability, weather condition icon, wind

### 📅 7-Day Forecast

- Daily cards with high/low, condition icon, rain chance, UV index max, sunrise/sunset times

### 📊 Interactive Charts

Four switchable metrics on two chart modes:

| Metric | Hourly Chart | Daily Chart |
|---|---|---|
| 🌡️ Temperature | Per-hour reading | High (solid) + Low (dashed) |
| 🌧️ Rain chance | % per hour | % daily max |
| 💨 Wind | km/h or mph | Daily max |
| 💧 Humidity | % per hour | Daily average |

### 🌅 Sunrise & Sunset

- Times displayed in the place's local timezone
- Visual progress indicator for daylight arc

### 📍 Saved Cities

- Save unlimited cities, each showing a live compact weather summary (condition icon + temperature)
- One-tap switching between saved places
- Remove individual cities; summaries auto-refresh when the favorites list changes

### 🌦️ Weather Details Panel

Eight at-a-glance detail cards:

| Card | Source |
|---|---|
| 💧 Humidity | `current.relative_humidity_2m` |
| 💨 Wind speed | `current.wind_speed_10m` |
| 🧭 Wind direction | `current.wind_direction_10m` → compass label |
| 🌡️ Pressure | `current.pressure_msl` (hPa) |
| ☀️ UV index | `hourly.uv_index` for current hour, falls back to daily max |
| 👁️ Visibility | `hourly.visibility` → converted to km |
| 💦 Dew point | `hourly.dew_point_2m` (unit-aware) |
| ☁️ Cloud cover | `current.cloud_cover` (%) |

### 🎨 Theme & Units

- **Dark / Light** theme toggle, persisted in `localStorage`
- **°C / °F** temperature unit toggle
- **km/h / mph** wind speed unit toggle
- All conversions happen in the browser; the API always returns metric values

---

## 🧩 Component Map

```
src/
├── App.jsx                        ← Router setup, WeatherProvider, HelmetProvider
├── main.jsx                       ← React DOM entry point
│
├── pages/
│   ├── Home.jsx                   ← Dashboard: current + hourly + details + charts
│   ├── Forecast.jsx               ← Full forecast: highlights + hourly + charts + 7-day
│   ├── About.jsx                  ← About page: features, story, tech stack
│   └── NotFound.jsx               ← 404 page
│
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx             ← Top navigation + CitySearch + unit toggles + theme
│   │   └── Footer.jsx             ← Footer with links and attribution
│   │
│   ├── ui/
│   │   ├── AnimatedTemperature.jsx  ← Spring-animated number counter for temperature
│   │   ├── Reveal.jsx               ← Scroll-triggered fade-in wrapper (Framer Motion)
│   │   └── States.jsx               ← LoadingState + ErrorState UI components
│   │
│   └── weather/
│       ├── CurrentWeather.jsx     ← Hero card: temp, condition, place, actions
│       ├── WeatherBackground.jsx  ← Animated SVG/CSS scene per weather theme
│       ├── HourlyForecast.jsx     ← Horizontal scrolling 24-hour strip
│       ├── DailyForecast.jsx      ← 7-day forecast cards
│       ├── WeatherDetails.jsx     ← 8-card details grid
│       ├── WeatherChart.jsx       ← Recharts area chart (hourly & daily modes)
│       ├── SunriseSunset.jsx      ← Sunrise/sunset with daylight arc
│       ├── FavoriteCities.jsx     ← Saved cities panel with live temps
│       └── CitySearch.jsx         ← Debounced search with GPS + history
│
├── context/
│   └── WeatherContext.jsx         ← Global state: place, weather, units, theme, favorites
│
├── hooks/
│   └── useLocalStorage.js         ← Generic validated localStorage hook
│
├── services/
│   └── weatherApi.js              ← fetchJson, getWeather, searchCities, reverseLabel
│
├── utils/
│   ├── weatherCodes.js            ← WMO code → condition name, icon, theme
│   ├── units.js                   ← Temperature & speed conversion + formatters
│   └── place.js                   ← Place object validation helpers
│
└── styles/
    ├── globals.css                ← CSS custom properties, layout, component styles
    └── premium.css                ← Enhanced visual effects and polish
```

---

## 🌐 Data Flow

```
User selects city
       │
       ▼
  WeatherContext.selectPlace(place)
       │
       ▼
  weatherApi.getWeather(place, signal)
       │
       ├──▶ Cache hit? (< 8 min old)
       │         └── Return cached data immediately
       │
       └──▶ Fetch from Open-Meteo API
                 │
                 ├── Validate response shape (validateForecast)
                 ├── Write to in-memory LRU cache (max 48 entries)
                 └── Return validated data
                           │
                           ▼
                  WeatherContext: setWeather(data)
                           │
                           ▼
            All components re-render via useWeather()
```

---

## 📡 API Reference

SkyCast uses two public Open-Meteo endpoints with **no API key**.

### 🌦️ Forecast Endpoint

```
GET https://api.open-meteo.com/v1/forecast
```

| Parameter | Value |
|---|---|
| `latitude` / `longitude` | City coordinates |
| `timezone` | `auto` (auto-detected from coordinates) |
| `forecast_days` | `7` |
| `temperature_unit` | `celsius` |
| `wind_speed_unit` | `kmh` |
| `precipitation_unit` | `mm` |

**Current fields fetched:**
`temperature_2m`, `relative_humidity_2m`, `apparent_temperature`, `is_day`, `precipitation`, `weather_code`, `cloud_cover`, `pressure_msl`, `wind_speed_10m`, `wind_direction_10m`

**Hourly fields fetched:**
`temperature_2m`, `relative_humidity_2m`, `dew_point_2m`, `precipitation_probability`, `weather_code`, `is_day`, `visibility`, `wind_speed_10m`, `wind_direction_10m`, `uv_index`, `cloud_cover`

**Daily fields fetched:**
`weather_code`, `temperature_2m_max`, `temperature_2m_min`, `sunrise`, `sunset`, `uv_index_max`, `precipitation_probability_max`, `wind_speed_10m_max`

### 🗺️ Geocoding Endpoint

```
GET https://geocoding-api.open-meteo.com/v1/search
```

| Parameter | Value |
|---|---|
| `name` | Search query (≥ 2 characters) |
| `count` | `7` results |
| `language` | `en` |
| `format` | `json` |

> ⚠️ Open-Meteo Geocoding is **forward-only** (city name → coordinates). Reverse geocoding is not supported, so device location is labeled *"Your location"* with the detected coordinates shown.

### ⏱️ Request Behaviour

| Setting | Value |
|---|---|
| Request timeout | 15 000 ms |
| Cache TTL | 8 minutes |
| Cache max entries | 48 (LRU eviction) |
| Auto-refresh interval | 10 minutes |
| Debounce on search | 280 ms |

---

## 🎨 Theming & UI System

SkyCast uses a **CSS custom property design system** defined in `globals.css`, controlled by a `data-theme` attribute on `<html>`.

### 🌙 Dark Theme (default)

Deep navy backgrounds, soft blue-tinted text, glowing accents on interactive elements.

### ☀️ Light Theme

Clean whites and warm neutrals, with subtle shadows for depth.

### 🌈 Weather Scene Themes

The current weather card background adapts to the live condition:

| Theme key | Triggered by |
|---|---|
| `sunny` | Clear sky, daytime (`code 0–1`) |
| `night` | Clear sky, nighttime |
| `partly` | Partly cloudy (`code 2`) |
| `cloudy` | Overcast or fog (`code 3, 45, 48`) |
| `rain` | Any rain or drizzle (`code 51–67, 80–82`) |
| `snow` | Any snowfall (`code 71–77, 85–86`) |
| `storm` | Thunderstorms (`code 95–99`) |

### 🎞️ Motion

All transitions use **Framer Motion** with `useReducedMotion()` support — users with reduced-motion system preferences get instant, non-animated state changes.

---

## 📦 Tech Stack

| Layer | Library | Version | Purpose |
|---|---|---|---|
| ⚛️ UI framework | React | 18.3 | Component model and rendering |
| ⚡ Build tool | Vite | 7.1 | Dev server, HMR, production build |
| 🗺️ Routing | React Router DOM | 7.18 | SPA client-side navigation |
| 🎞️ Animation | Framer Motion | 12 | Transitions, springs, reduced-motion |
| 📊 Charts | Recharts | 2.15 | Area charts for forecast trends |
| ?? Styling | CSS custom properties | ? | Responsive theme tokens and component styles |
| 🖼️ Icons | Lucide React | 0.468 | SVG weather and UI icons |
| 📅 Dates | date-fns | 4.1 | Date formatting helpers |
| 🪖 SEO | react-helmet-async | 2.0 | Per-page `<title>` and `<meta>` tags |
| 🌐 Data | Open-Meteo | — | Live weather + geocoding, free, no key |

---

## 📁 Project Structure

```
WeatherApp/
├── public/
│   ├── favicon.ico
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── components/        ← Reusable UI + weather components
│   ├── context/           ← Global state (WeatherContext)
│   ├── hooks/             ← useLocalStorage
│   ├── pages/             ← Route-level page components
│   ├── services/          ← API calls + caching
│   ├── styles/            ← Global CSS + premium effects
│   └── utils/             ← Pure helpers (units, codes, place)
├── dist/                  ← Production build output (git-ignored)
├── node_modules/
├── index.html
├── package.json
├── vite.config.js
└── vercel.json            ← SPA rewrite rule for Vercel
```

---

## ⚙️ Local Development

### Prerequisites

| Requirement | Minimum version |
|---|---|
| Node.js | 20.19+ |
| npm | bundled with Node |

### Setup

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd WeatherApp

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Vite prints the local URL (typically `http://localhost:5173`) in the terminal.

> 💡 **No environment variables needed.** Open-Meteo is a public API — SkyCast works immediately after `npm install`.

---

## 🚀 Build & Deploy

### Production Build

```bash
npm run build      # Outputs to dist/
npm run preview    # Locally preview the production build
```

### Vercel (recommended)

SkyCast is Vercel-ready out of the box.

```bash
# Option A: Vercel CLI
vercel

# Option B: Import the GitHub repo in the Vercel dashboard
# Build command: npm run build
# Output directory: dist
```

`vercel.json` contains a catch-all rewrite that sends all routes to `index.html`, enabling client-side navigation after a hard refresh.

> ⚠️ If your deployed hostname differs from `skycast-weather.vercel.app`, update the absolute URLs in:
> - `public/sitemap.xml`
> - The `Sitemap:` line in `public/robots.txt`

---

## 🧠 State Management

All global state lives in `WeatherContext` (React Context + `useReducer`-style `useState`). No external state library is used.

```
WeatherContext provides:
│
├── 📍 place          → currently selected city (object with lat/lon/timezone)
├── 🌦️ weather        → raw Open-Meteo response (current + hourly + daily)
├── ⏳ loading         → boolean fetch-in-progress flag
├── ❌ error           → error message string (empty when no error)
├── 🕐 lastUpdated    → Date object of last successful fetch
├── 🔄 refresh()      → manually re-fetch current place (invalidates cache)
│
├── 🌡️ unit           → 'C' | 'F'
├── 💨 speedUnit      → 'km/h' | 'mph'
├── 🎨 theme          → 'dark' | 'light'
│
├── ❤️ favorites       → array of saved Place objects
├── toggleFavorite()  → add or remove a place from favorites
└── isFavorite        → boolean for the currently active place
```

### Race Condition Handling

- Every fetch is guarded by a **`requestSequence` counter** — stale responses from aborted requests are discarded.
- Switching cities mid-request aborts the in-flight `AbortController` before starting a new one.
- GPS location requests use a parallel **`placeIntent` counter** to drop stale geolocation callbacks.

---

## 📊 Charts & Visualizations

`WeatherChart` renders **Recharts `AreaChart`** in two modes, switchable via tab buttons:

```
Hourly mode (default on Home page)
└── x-axis: hour labels (12-hour format, e.g. "3p")
└── y-axis: metric value
└── tooltip: formatted value + unit
└── area fill: gradient from accent color → transparent

Daily mode (Forecast page)
└── x-axis: weekday abbreviations (Mon, Tue…)
└── Temperature tab: solid line for High + dashed line for Low
└── tooltip: "Mon, Jan 20" + value
```

Metric color scheme:

| Metric | Color |
|---|---|
| 🌡️ Temperature | `#83caff` (sky blue) |
| 🌧️ Rain chance | `#7de0e5` (teal) |
| 💨 Wind | `#b3a5ff` (soft purple) |
| 💧 Humidity | `#85b8fc` (cornflower) |

---

## ♿ Accessibility

SkyCast follows WCAG-informed patterns throughout:

| Feature | Implementation |
|---|---|
| Search combobox | `role="combobox"`, `aria-autocomplete="list"`, `aria-controls`, `aria-activedescendant` |
| Search results | `role="listbox"`, `role="option"`, `aria-selected` |
| Charts | `role="img"` with descriptive `aria-label` |
| Buttons | `aria-label` on icon-only buttons |
| Animated content | `useReducedMotion()` → instant transitions when system prefers reduced motion |
| Screen reader text | `.sr-only` class for hidden context (e.g. *"Current weather for Kathmandu"*) |
| Error states | `role="alert"` on inline search errors |

---

## 🔒 Caching & Performance

### In-Memory LRU Cache

```
cache = Map<"lat,lon" → { at: timestamp, data: WeatherResponse }>

Rules:
  • TTL: 8 minutes
  • Max size: 48 entries
  • Eviction: oldest key (Map insertion order) when capacity is exceeded
  • Force-bypass: refresh() increments refreshToken → skips cache
```

### Code Splitting

Vite handles code splitting automatically. Each route-level page component is loaded on demand.

### Auto-Refresh

A `setInterval` in `WeatherContext` calls `refresh()` every **10 minutes**, keeping live data current without user action.

---

## 🌍 Unit Preferences

All conversions are **client-side only**. The API always returns metric values.

### Temperature

| From API | Display (°F) formula |
|---|---|
| `T °C` | `T × 9/5 + 32` |

### Wind Speed

| From API | Display (mph) formula |
|---|---|
| `V km/h` | `V × 0.621371` |

### Dew Point

Converted with the same `°C → °F` formula, applied at display time.

---

## 🗂️ Local Storage

SkyCast persists user preferences with **validated reads** — corrupted or invalid values fall back to safe defaults.

| Key | Type | Default | Validates |
|---|---|---|---|
| `skycast-place` | Place object | Kathmandu | `isValidPlace()` |
| `skycast-temp-unit` | `'C'` \| `'F'` | `'C'` | Exact match |
| `skycast-speed-unit` | `'km/h'` \| `'mph'` | `'km/h'` | Exact match |
| `skycast-theme` | `'dark'` \| `'light'` | `'dark'` | Exact match |
| `skycast-favorites` | Place[] | `[]` | `isPlaceList()` |
| `skycast-search-history` | Place[] | `[]` | `isPlaceList()`, max 5 |

---

## 🌦️ Weather Code Reference

SkyCast maps [WMO Weather Interpretation Codes](https://open-meteo.com/en/docs) to human-readable labels and icons:

| Code | Condition | Icon |
|---|---|---|
| 0 | Clear sky | ☀️ Sun / 🌙 Moon |
| 1 | Mainly clear | ☀️ |
| 2 | Partly cloudy | 🌤️ CloudSun |
| 3 | Overcast | ☁️ Cloud |
| 45, 48 | Fog / Rime fog | 🌫️ CloudFog |
| 51–57 | Drizzle (light → freezing) | 🌦️ CloudDrizzle |
| 61–67 | Rain (light → freezing heavy) | 🌧️ CloudRain |
| 71–77 | Snow (light → grains) | ❄️ CloudSnow |
| 80–82 | Rain showers | 🌧️ CloudRain |
| 85–86 | Snow showers | ❄️ CloudSnow |
| 95–99 | Thunderstorm (with hail) | ⛈️ CloudLightning |

---

## 📜 References

- [Open-Meteo Forecast API Docs](https://open-meteo.com/en/docs)
- [Open-Meteo Geocoding API Docs](https://open-meteo.com/en/docs/geocoding-api)
- [Vite Documentation](https://vite.dev/guide/)
- [React Documentation](https://react.dev)
- [Framer Motion Documentation](https://www.framer.com/motion/)
- [Recharts Documentation](https://recharts.org)
- [Lucide Icons](https://lucide.dev)

---

<div align="center">

**Built with ☁️ and care.**

*SkyCast uses Open-Meteo for live forecast data. No official severe weather alerts are included.*

</div>
