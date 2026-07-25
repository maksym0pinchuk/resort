import { AuthSession } from '../../../platform/auth/index.js';

function toSession(value) {
  if (!value) return null;
  if (value instanceof AuthSession) return value;
  return AuthSession.fromDTO(value);
}

function publishSession(publishEvent, type, session, meta = {}) {
  const payload = session ? { session: session.toDTO() } : { session: null };
  publishEvent(type, payload, meta);
}

export default async function resolveSession({
  readCachedSession,
  readProviderSession,
  cacheSession = async () => {},
  clearCachedSession = async () => {},
  publishEvent = () => {},
}) {
  try {
    const cachedSession = toSession(await readCachedSession());

    if (cachedSession?.isValid()) {
      publishSession(publishEvent, 'auth.session.resolved', cachedSession, { source: 'cache' });
      return cachedSession.toDTO();
    }

    const providerSession = toSession(await readProviderSession());

    if (providerSession?.isValid()) {
      await cacheSession(providerSession.toDTO());
      publishSession(publishEvent, 'auth.session.resolved', providerSession, { source: 'provider' });
      return providerSession.toDTO();
    }

    await clearCachedSession();
    publishSession(publishEvent, 'auth.session.missing', null);
    return null;
  } catch (error) {
    publishEvent('auth.session.failed', {
      error: {
        message: error?.message ?? 'Session resolution failed',
        name: error?.name ?? 'Error',
      },
    });
    return null;
  }
}
