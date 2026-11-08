export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export const snapTo = (value: number, step: number, origin = 0): number => (step > 0 ? origin + Math.round((value - origin) / step) * step : value);

export const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

export const toFraction = (value: number, min: number, max: number): number => (max === min ? 0 : (value - min) / (max - min));

export const fromFraction = (fraction: number, min: number, max: number): number => min + fraction * (max - min);

export const decimalsOf = (step: number): number => {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot < 0 ? 0 : text.length - dot - 1;
};

export const wrapDegrees = (delta: number): number => {
  if (delta > 180) return delta - 360;
  if (delta < -180) return delta + 360;
  return delta;
};
