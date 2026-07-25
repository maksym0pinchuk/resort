import { AuthSession } from '../../../platform/auth/index.js';
import resolveCurrentIdentity from '../use-cases/resolveCurrentIdentity.js';

function toSession(value) {
  if (!value) return null;
  if (value instanceof AuthSession) return value;
  return AuthSession.fromDTO(value);
}

function toIdentityState(identity) {
  return {
    identity: identity.toDTO(),
    isGuest: identity.isGuest(),
    isAuthenticated: !identity.isGuest(),
    isActive: identity.isActive(),
    isSuspended: identity.isSuspended(),
  };
}

export default async function resolveIdentity({
  identityRepository,
  publishEvent = () => {},
}, {
  session,
} = {}) {
  try {
    const identity = await resolveCurrentIdentity(
      { identityRepository },
      { session: toSession(session) },
    );
    const identityState = toIdentityState(identity);

    publishEvent('identity.resolved', identityState);

    return identityState;
  } catch (error) {
    publishEvent('identity.failed', {
      error: {
        message: error?.message ?? 'Identity resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}
