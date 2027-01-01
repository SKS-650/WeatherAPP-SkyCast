const BASE = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const GEO = 'https://geocoding-api.open-meteo.com/v1/search';
const cache = new Map();
const airQualityCache = new Map();
const CACHE_LIMIT = 48;
const REQUEST_TIMEOUT_MS = 15_000;

const requiredCurrent = ['temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day', 'weather_code', 'cloud_cover', 'pressure_msl', 'wind_speed_10m', 'wind_direction_10m'];
const requiredHourly = ['temperature_2m', 'relative_humidity_2m', 'dew_point_2m', 'precipitation_probability', 'weather_code', 'is_day', 'visibility', 'wind_speed_10m', 'wind_direction_10m', 'uv_index', 'cloud_cover'];
const requiredDaily = ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'sunrise', 'sunset', 'uv_index_max', 'precipitation_probability_max', 'wind_speed_10m_max'];
const isHour = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value);
const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

async function fetchJson(url, signal) {
  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, REQUEST_TIMEOUT_MS);
  const relayAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', relayAbort, { once: true });
  let response;
  try {
    response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', relayAbort);
    if (signal?.aborted) throw error;
    if (timedOut) throw new Error('The weather service took too long to respond. Please try again.');
    if (error?.name === 'AbortError') throw error;
    throw new Error('Could not connect to the weather service. Check your connection and try again.');
  }
  let data;
  try { data = await response.json(); }
  catch (error) {
    if (signal?.aborted) throw error;
    if (timedOut) throw new Error('The weather service took too long to respond. Please try again.');
    throw new Error('The weather service returned unreadable data. Please try again.');
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', relayAbort);
  }
  if (timedOut) throw new Error('The weather service took too long to respond. Please try again.');
  if (!response.ok || data?.error) {
    const reason = typeof data?.reason === 'string' ? data.reason : `Weather service returned ${response.status}`;
    throw new Error(`${reason}. Please try again.`);
  }
  if (!data || typeof data !== 'object') throw new Error('The weather service returned an empty response. Please try again.');
  return data;
}

function validateForecast(data) {
  if (!data.current || !isHour(data.current.time) || !requiredCurrent.every((key) => Object.hasOwn(data.current, key))) return false;
  if (typeof data.timezone !== 'string' || !data.timezone) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: data.timezone }); } catch { return false; }
  if (!Array.isArray(data.hourly?.time) || data.hourly.time.length < 1 || !data.hourly.time.every(isHour) || !requiredHourly.every((key) => Array.isArray(data.hourly[key]) && data.hourly[key].length === data.hourly.time.length)) return false;
  if (!Array.isArray(data.daily?.time) || data.daily.time.length < 1 || !data.daily.time.every(isDate) || !requiredDaily.every((key) => Array.isArray(data.daily[key]) && data.daily[key].length === data.daily.time.length)) return false;
  return true;
}

export async function searchCities(query, signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const params = new URLSearchParams({ name: trimmed, count: '7', language: 'en', format: 'json' });
  const data = await fetchJson(`${GEO}?${params}`, signal);
  return (Array.isArray(data.results) ? data.results : []).filter((city) => typeof city.name === 'string' && city.name.trim() && Number.isFinite(city.latitude) && Number.isFinite(city.longitude)).map((city) => ({
    id: `${city.id ?? city.latitude + ',' + city.longitude}`,
    name: city.name,
    country: city.country ?? '',
    admin: city.admin1 ?? '',
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone,
  }));
}

export async function reverseLabel(latitude, longitude) {
  // Open-Meteo geocoding is forward-only, so retain the exact detected coordinates.
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new Error('Your device returned invalid coordinates. Search for a city instead.');
  return { id: `current-location-${latitude.toFixed(3)}-${longitude.toFixed(3)}`, name: 'Your location', country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`, latitude, longitude };
}

export async function getWeather(place, signal, force = false) {
  const latitude = place?.latitude;
  const longitude = place?.longitude;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('This location has invalid coordinates. Search for another city.');
  }
  if (signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError');
  const key = `${latitude},${longitude}`;
  const cached = cache.get(key);
  if (!force && cached && Date.now() - cached.at < 8 * 60 * 1000) {
    cache.delete(key);
    cache.set(key, cached);
    return cached.data;
  }
  const params = new URLSearchParams({
    latitude: String(latitude), longitude: String(longitude), timezone: 'auto', forecast_days: '7',
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,relative_humidity_2m,dew_point_2m,precipitation_probability,weather_code,is_day,visibility,wind_speed_10m,wind_direction_10m,uv_index,cloud_cover',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max',
    temperature_unit: 'celsius', wind_speed_unit: 'kmh', precipitation_unit: 'mm',
  });
  const data = await fetchJson(`${BASE}?${params}`, signal);
  if (!validateForecast(data)) throw new Error('The weather service returned incomplete forecast data. Please retry.');
  if (signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError');
  if (cache.size >= CACHE_LIMIT && !cache.has(key)) cache.delete(cache.keys().next().value);
  cache.set(key, { at: Date.now(), data });
  return data;
}

export async function getAirQuality(place, signal, force = false) {
  const latitude = place?.latitude;
  const longitude = place?.longitude;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('This location has invalid coordinates. Search for another city.');
  }
  if (signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError');
  const key = `${latitude},${longitude}`;
  const cached = airQualityCache.get(key);
  if (!force && cached && Date.now() - cached.at < 20 * 60 * 1000) {
    airQualityCache.delete(key);
    airQualityCache.set(key, cached);
    return cached.data;
  }
  const params = new URLSearchParams({
    latitude: String(latitude), longitude: String(longitude), timezone: 'auto',
    current: 'us_aqi,pm2_5',
    hourly: 'us_aqi,pm2_5',
  });
  const data = await fetchJson(`${AIR_QUALITY}?${params}`, signal);
  if (!data.current || typeof data.timezone !== 'string' || !data.timezone || !Object.hasOwn(data.current, 'us_aqi') || !Object.hasOwn(data.current, 'pm2_5')) {
    throw new Error('The air quality service returned incomplete data.');
  }
  const asNumber = (value) => value != null && Number.isFinite(Number(value)) ? Number(value) : null;
  const hasHourly = Array.isArray(data.hourly?.time)
    && data.hourly.time.length > 0
    && data.hourly.time.every(isHour)
    && ['us_aqi', 'pm2_5'].every((key) => Array.isArray(data.hourly[key]) && data.hourly[key].length === data.hourly.time.length);
  const result = {
    us_aqi: asNumber(data.current.us_aqi),
    pm2_5: asNumber(data.current.pm2_5),
    time: typeof data.current.time === 'string' ? data.current.time : null,
    hourly: hasHourly ? {
      time: data.hourly.time,
      us_aqi: data.hourly.us_aqi.map(asNumber),
      pm2_5: data.hourly.pm2_5.map(asNumber),
    } : null,
  };
  if (signal?.aborted) throw new DOMException('The request was cancelled.', 'AbortError');
  if (airQualityCache.size >= CACHE_LIMIT && !airQualityCache.has(key)) airQualityCache.delete(airQualityCache.keys().next().value);
  airQualityCache.set(key, { at: Date.now(), data: result });
  return result;
}
