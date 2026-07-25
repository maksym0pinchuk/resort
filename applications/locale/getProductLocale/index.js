import { Locale } from '../../../platform/locale/index.js';

export default function getProductLocale({ config, localeStorage = null, repository = null }) {
  const { supportedLocales, defaultLocale, fallbackLocale } = config;
  const listeners = new Set();
  const preference = repository ?? {
    getLocalePreference: () => localeStorage.get(),
    setLocalePreference: (code) => localeStorage.set(code),
  };

  let current = resolve(preference.getLocalePreference());

  function resolve(code) {
    return supportedLocales.includes(code) ? code : defaultLocale;
  }

  function getLocale() {
    return new Locale({ code: current, supported: supportedLocales, fallbackCode: fallbackLocale });
  }

  function setLocale(code) {
    const next = resolve(code);
    if (next === current) return;
    current = next;
    preference.setLocalePreference(next);
    listeners.forEach(fn => fn(getLocale()));
  }

  function onChanged(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return { getLocale, setLocale, onChanged };
}
