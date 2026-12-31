export const tempValue = (value, unit) => {
  const numeric = Number(value);
  if (value == null || !Number.isFinite(numeric)) return null;
  return unit === 'F' ? numeric * 9 / 5 + 32 : numeric;
};
export const speedValue = (value, unit) => {
  const numeric = Number(value);
  if (value == null || !Number.isFinite(numeric)) return null;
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
export const formatNumber = (value, digits = 0) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toFixed(digits);
export const formatPercent = (value) => value == null || !Number.isFinite(Number(value)) ? '—' : `${Math.round(Number(value))}%`;
