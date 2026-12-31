const asNumber = (value) => {
  if (value == null || (typeof value === 'string' && value.trim() === '')) return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

export const tempValue = (value, unit) => {
  const numeric = asNumber(value);
  if (numeric == null) return null;
  return unit === 'F' ? numeric * 9 / 5 + 32 : numeric;
};
export const speedValue = (value, unit) => {
  const numeric = asNumber(value);
  if (numeric == null) return null;
  return unit === 'mph' ? numeric * 0.621371 : numeric;
};
export const formatTemp = (value, unit) => {
  const converted = tempValue(value, unit);
  return converted == null ? '—' : `${Math.round(converted)}°`;
};
export const formatSpeed = (value, unit) => {
  const converted = speedValue(value, unit);
  return converted == null ? '—' : `${Math.round(converted)}`;
};
export const formatNumber = (value, digits = 0) => {
  const numeric = asNumber(value);
  return numeric == null ? '—' : numeric.toFixed(digits);
};
export const formatPercent = (value) => {
  const numeric = asNumber(value);
  return numeric == null ? '—' : `${Math.round(numeric)}%`;
};
