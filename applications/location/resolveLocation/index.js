import { Location } from '../../../platform/location/index.js';
import { IntentSource } from '../../../platform/intent/index.js';
import { Locale } from '../../../platform/locale/index.js';

function stripLocale(pathname, supported = []) {
  const parts = String(pathname ?? '/').split('/').filter(Boolean);
  if (supported.includes(parts[0])) return `/${parts.slice(1).join('/')}` || '/';
  return pathname || '/';
}

function resolveSourcePath(source = {}) {
  if (source.type === 'browser.location') return source.pathname ?? '/';
  return source.pathname ?? source.path ?? '/';
}

function resolveSourceLocaleCode(pathname, supported = []) {
  const [code] = String(pathname ?? '/').split('/').filter(Boolean);
  return supported.includes(code) ? code : null;
}

function resolveLocationLocale({ localeProvider, pathname }) {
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

export default function resolveLocation({
  publishEvent = () => {},
} = {}, {
  capabilityGraph = null,
  locationMap = null,
  localeProvider = null,
  params = {},
  scopeGraph = null,
  source = {},
} = {}) {
  try {
    const pathname = resolveSourcePath(source);
    const locationSource = new IntentSource({
      ...source,
      value: source.value ?? pathname,
      pathname,
    });
    const locale = resolveLocationLocale({ localeProvider, pathname });
    const activePath = stripLocale(pathname, locale.supported);
    const entry = locationMap?.findByPath?.(activePath) ?? null;
    const requestedTarget = entry?.target ?? null;
    const canonicalTarget = requestedTarget ? capabilityGraph?.getNode(requestedTarget.id) ?? null : null;
    const allowed = !requestedTarget || scopeGraph?.canUse(requestedTarget) === true;
    const resolvedTarget = requestedTarget
      ? scopeGraph?.getNode(requestedTarget.id) ?? canonicalTarget
      : null;
    const status = requestedTarget && !allowed ? 'denied' : 'resolved';
    const location = new Location({
      source: locationSource,
      target: requestedTarget,
      locale,
      params,
      status,
      reason: allowed ? null : 'target_unavailable',
      context: {
        activePath,
        node: resolvedTarget,
      },
    }).toJSON();

    publishEvent('location.resolved', { location });

    return location;
  } catch (error) {
    publishEvent('location.failed', {
      error: {
        message: error?.message ?? 'Location resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}
