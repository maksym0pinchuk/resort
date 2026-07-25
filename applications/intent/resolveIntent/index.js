import { IntentResolution, IntentSource } from '../../../platform/intent/index.js';
import { Locale } from '../../../platform/locale/index.js';

export default function resolveIntent({
  publishEvent = () => {},
} = {}, {
  intent = null,
  localeProvider = null,
  location = null,
  locationMap = null,
  manifest = null,
} = {}) {
  try {
    const resolved = location
      ? resolveFromLocation(location)
      : resolveFromSource({
        intent,
        localeProvider,
        locationMap,
      });

    const intentResolution = new IntentResolution({
      intent: resolved.intent,
      target: resolved.target,
      locale: resolved.locale,
      params: resolved.params,
      activePath: resolved.activePath,
      status: resolved.status,
      reason: resolved.allowed ? null : resolved.reason,
      metadata: {
        locationId: location?.id ?? null,
      },
    }).toJSON();

    publishEvent('intent.resolved', { intentResolution });

    return intentResolution;
  } catch (error) {
    publishEvent('intent.failed', {
      error: {
        message: error?.message ?? 'Intent resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

function resolveFromLocation(location) {
  return {
    intent: null,
    source: location?.source ?? {},
    target: location?.target ?? null,
    locale: location?.locale ?? null,
    params: location?.params ?? {},
    activePath: location?.context?.activePath ?? null,
    allowed: location?.status === 'resolved',
    node: location?.context?.node ?? null,
    reason: location?.reason ?? 'location_unavailable',
    status: location?.status ?? 'requested',
  };
}

function resolveFromSource({
  intent,
  localeProvider,
  locationMap,
}) {
  if (!intent) {
    throw new Error('resolveIntent requires intent');
  }

  const source = intent.source ?? {};
  const pathname = resolveSourcePath(source);
  const intentSource = new IntentSource({
    ...source,
    value: source.value ?? pathname,
    pathname,
  });
  const locale = resolveIntentLocale({ localeProvider, pathname });
  const activePath = stripLocale(pathname, locale.supported);
  const entry = locationMap?.findByPath?.(activePath) ?? null;
  const target = entry?.target ?? null;

  return {
    source: intentSource,
    intent,
    target,
    locale,
    params: intent.params ?? {},
    activePath,
    allowed: Boolean(target),
    node: null,
    reason: target ? null : 'target_unresolved',
    status: target ? 'resolved' : 'unresolved',
  };
}

function resolveSourcePath(source = {}) {
  if (source.type === 'browser.location') return source.pathname ?? '/';
  return source.pathname ?? source.path ?? '/';
}

function resolveIntentLocale({ localeProvider, pathname }) {
  const persisted = localeProvider?.readLocale?.() ?? {};
  const base = new Locale(persisted).toJSON();
  const sourceCode = resolveSourceLocaleCode(pathname, base.supported);

  return new Locale({
    ...base,
    code: sourceCode ?? base.code,
    metadata: {
      ...base.metadata,
      source: sourceCode ? 'source' : 'preference',
    },
  }).toJSON();
}

function resolveSourceLocaleCode(pathname, supported = []) {
  const [code] = String(pathname ?? '/').split('/').filter(Boolean);
  return supported.includes(code) ? code : null;
}

function stripLocale(pathname, supported = []) {
  const parts = String(pathname ?? '/').split('/').filter(Boolean);
  if (supported.includes(parts[0])) return `/${parts.slice(1).join('/')}` || '/';
  return pathname || '/';
}
