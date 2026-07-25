export function toLocalized(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  return { uk: value, en: value };
}
