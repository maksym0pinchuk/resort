import { Identity } from '../../../platform/identity/Identity/index.js';

/**
 * Ensures an Identity record exists for the given session.
 * Auto-provisions on first login.
 *
 * @param {{ identityRepository: import('../getIdentity/IIdentityStore.js') }} deps
 * @param {{ authProvider: string | null, authSubjectId: string, email: string | null }} input
 * @returns {Promise<import('../../../platform/identity/Identity/Identity.js').default>}
 */
export default async function ensureIdentity({ identityRepository }, { authProvider, authSubjectId, email }) {
  const existing = await identityRepository.getByAuthSubject({ authProvider, authSubjectId });
  if (existing) return existing;

  const identity = new Identity({
    id: resolveIdentityId({ authProvider, authSubjectId }),
    authProvider,
    authSubjectId,
    email,
  });
  await identityRepository.save(identity);
  return identity;
}

function resolveIdentityId({ authProvider, authSubjectId }) {
  if (!authProvider || authProvider === 'password') return authSubjectId;
  return `${authProvider}:${authSubjectId}`;
}
