import { Locale } from '../../../platform/locale/index.js';

export default function switchLocale({
  code,
  localeProvider,
}) {
  const locale = new Locale(localeProvider.setLocale(code)).toJSON();
  return locale;
}
