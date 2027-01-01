import { Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning, Moon } from 'lucide-react';

const conditionMap = {
  0: ['Clear sky', 'Clear and bright'],
  1: ['Mainly clear', 'A few clouds, mostly clear'],
  2: ['Partly cloudy', 'Sun and clouds sharing the sky'],
  3: ['Overcast', 'Clouds covering most of the sky'],
  45: ['Fog', 'Fog may reduce visibility'],
  48: ['Rime fog', 'Freezing fog near the surface'],
  51: ['Light drizzle', 'A little drizzle'],
  53: ['Drizzle', 'Steady, light drizzle'],
  55: ['Dense drizzle', 'Persistent drizzle'],
  56: ['Freezing drizzle', 'Icy drizzle'],
  57: ['Freezing drizzle', 'Dense icy drizzle'],
  61: ['Light rain', 'A little rain'],
  63: ['Rain', 'Steady rain'],
  65: ['Heavy rain', 'Heavy rain showers'],
  66: ['Freezing rain', 'Icy rain'],
  67: ['Freezing rain', 'Heavy icy rain'],
  71: ['Light snow', 'A little snow'],
  73: ['Snow', 'Steady snowfall'],
  75: ['Heavy snow', 'Heavy snowfall'],
  77: ['Snow grains', 'Small icy snow grains'],
  80: ['Rain showers', 'Passing rain showers'],
  81: ['Rain showers', 'Scattered rain showers'],
  82: ['Heavy showers', 'Intense rain showers'],
  85: ['Snow showers', 'Passing snow showers'],
  86: ['Snow showers', 'Heavy snow showers'],
  95: ['Thunderstorm', 'Thunderstorms nearby'],
  96: ['Thunderstorm', 'Thunderstorm with hail'],
  99: ['Thunderstorm', 'Thunderstorm with heavy hail'],
};

export function getCondition(code, isDay = true) {
  const weatherCode = code == null || (typeof code === 'string' && code.trim() === '') || !Number.isFinite(Number(code)) ? null : Number(code);
  const [name, description] = conditionMap[weatherCode] ?? ['Conditions unavailable', 'Current condition details are unavailable'];
  const rainy = [51,53,55,56,57,61,63,65,66,67,80,81,82].includes(weatherCode);
  const drizzle = [51,53,55,56,57].includes(weatherCode);
  const snowy = [71,73,75,77,85,86].includes(weatherCode);
  const stormy = [95,96,99].includes(weatherCode);
  const foggy = [45,48].includes(weatherCode);
  const clear = weatherCode != null && weatherCode <= 1;
  const Icon = clear ? (isDay ? Sun : Moon) : stormy ? CloudLightning : snowy ? CloudSnow : drizzle ? CloudDrizzle : rainy ? CloudRain : foggy ? CloudFog : weatherCode === 2 ? CloudSun : Cloud;
  const theme = stormy ? 'storm' : snowy ? 'snow' : rainy ? 'rain' : foggy ? 'fog' : weatherCode === 3 ? 'cloudy' : clear && !isDay ? 'night' : clear ? 'sunny' : 'partly';
  return { name, description, Icon, theme };
}

const minutesOf = (value) => {
  const match = typeof value === 'string' ? value.match(/T(\d{2}):(\d{2})/) : null;
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour < 24 && minute < 60 ? hour * 60 + minute : null;
};

export function getAtmosphereTheme(theme, currentTime, sunriseTime, sunsetTime) {
  if (!['sunny', 'partly', 'night'].includes(theme)) return theme;
  const now = minutesOf(currentTime);
  const sunrise = minutesOf(sunriseTime);
  const sunset = minutesOf(sunsetTime);
  if (now == null) return theme;
  if (sunrise != null && now >= sunrise - 35 && now <= sunrise + 75) return 'sunrise';
  if (sunset != null && now >= sunset - 75 && now <= sunset + 20) return 'sunset';
  return theme;
}

export const compass = (degrees) => degrees == null || (typeof degrees === 'string' && degrees.trim() === '') || !Number.isFinite(Number(degrees)) ? '—' : ['N','NE','E','SE','S','SW','W','NW'][Math.round(((Number(degrees) % 360) + 360) % 360 / 45) % 8];
