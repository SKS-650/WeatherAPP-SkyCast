export function isValidPlace(place) {
  const latitude = place?.latitude;
  const longitude = place?.longitude;
  return Boolean(place && typeof place === 'object'
    && typeof place.id === 'string' && place.id.length > 0
    && typeof place.name === 'string' && place.name.length > 0
    && typeof latitude === 'number' && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90
    && typeof longitude === 'number' && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180);
}

export function samePlace(a, b) {
  if (!isValidPlace(a) || !isValidPlace(b)) return false;
  if (a.id === b.id) return true;
  // Coordinates only provide a fallback for geolocation entries with changing IDs.
  return Math.abs(Number(a.latitude) - Number(b.latitude)) < .005
    && Math.abs(Number(a.longitude) - Number(b.longitude)) < .005;
}

export function isPlaceList(value) {
  return Array.isArray(value) && value.every(isValidPlace);
}

export function readSharedPlace(search = window.location.search) {
  const params = new URLSearchParams(search);
  if (params.get('lat') == null || params.get('lon') == null) return null;
  const latitude = Number(params.get('lat'));
  const longitude = Number(params.get('lon'));
  const name = params.get('city')?.trim();
  if (!name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const place = {
    id: `shared-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
    name: name.slice(0, 80),
    country: (params.get('country') || '').trim().slice(0, 80),
    latitude,
    longitude,
    timezone: (params.get('timezone') || '').trim(),
  };
  return isValidPlace(place) ? place : null;
}

export function makePlaceShareUrl(place, origin = window.location.origin) {
  const url = new URL('/', origin);
  url.searchParams.set('city', place.name);
  url.searchParams.set('country', place.country || '');
  url.searchParams.set('lat', String(place.latitude));
  url.searchParams.set('lon', String(place.longitude));
  if (place.timezone) url.searchParams.set('timezone', place.timezone);
  return url.toString();
}
