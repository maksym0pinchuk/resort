export function getLocalizedValue(value, locale, fallbackLocale) {
  if (!value) return null;
  if (typeof value !== 'object' || Array.isArray(value)) return value;
  return value[locale] ?? value[fallbackLocale] ?? Object.values(value)[0] ?? null;
}
