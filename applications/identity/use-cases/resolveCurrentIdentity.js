import { Identity, IdentityKind, IdentityStatus } from '../../../platform/identity/Identity/index.js';
import ensureIdentity from './ensureIdentity.js';

/**
 * Resolves the current platform identity from a session.
 * Returns a guest identity when no session is present.
 *
 * @param {{
 *   identityRepository: import('../getIdentity/IIdentityStore.js'),
 * }} deps
 * @param {{ session: import('../../../platform/auth/AuthSession.js').default | null }} input
 * @returns {Promise<import('../../../platform/identity/Identity/Identity.js').default>}
 */
export default async function resolveCurrentIdentity(
  { identityRepository },
  { session },
) {
  if (!session) {
    return new Identity({
      id: 'guest',
      authProvider: 'guest',
      authSubjectId: 'guest',
      kind: IdentityKind.GUEST,
      status: IdentityStatus.ACTIVE,
    });
  }

  return ensureIdentity(
    { identityRepository },
    {
      authProvider: session.provider ?? null,
      authSubjectId: session.subjectId,
      email: session.email ?? null,
    },
  );
}
