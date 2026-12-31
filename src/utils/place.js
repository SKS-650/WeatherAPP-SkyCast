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
