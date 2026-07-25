import { InteractionResolution } from '../../../platform/interaction/index.js';
import { Locale } from '../../../platform/locale/index.js';

export default function resolveInteraction({
  publishEvent = () => {},
} = {}, {
  interaction = null,
  localeProvider = null,
  location = null,
  locationMap = null,
} = {}) {
  try {
    const resolved = location
      ? resolveFromLocation(location)
      : resolveFromInteraction({
        interaction,
        localeProvider,
        locationMap,
      });

    const interactionResolution = new InteractionResolution({
      interaction: resolved.interaction,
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

    publishEvent('interaction.resolved', { interactionResolution });

    return interactionResolution;
  } catch (error) {
    publishEvent('interaction.resolution.failed', {
      error: {
        message: error?.message ?? 'Interaction resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

function resolveFromLocation(location) {
  return {
    interaction: null,
    target: location?.target ?? null,
    locale: location?.locale ?? null,
    params: location?.params ?? {},
    activePath: location?.context?.activePath ?? null,
    allowed: location?.status === 'resolved',
    reason: location?.reason ?? 'location_unavailable',
    status: location?.status ?? 'requested',
  };
}

function resolveFromInteraction({
  interaction,
  localeProvider,
  locationMap,
}) {
  if (!interaction) {
    throw new Error('resolveInteraction requires interaction');
  }

  const source = interaction.source ?? {};
  const pathname = resolveSourcePath(source);
  const locale = resolveInteractionLocale({ localeProvider, pathname });
  const activePath = stripLocale(pathname, locale.supported);
  const entry = locationMap?.findByPath?.(activePath) ?? null;
  const target = entry?.target ?? null;

  return {
    interaction,
    target,
    locale,
    params: interaction.params ?? {},
    activePath,
    allowed: Boolean(target),
    reason: target ? null : 'target_unresolved',
    status: target ? 'resolved' : 'unresolved',
  };
}

function resolveSourcePath(source = {}) {
  if (source.type === 'browser.location') return source.pathname ?? '/';
  return source.pathname ?? source.path ?? '/';
}

function resolveInteractionLocale({ localeProvider, pathname }) {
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
