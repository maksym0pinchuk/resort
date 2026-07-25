import { Participation } from '../../../platform/participation/index.js';

export default async function resolveParticipation({
  participationProvider = null,
  publishEvent = () => {},
} = {}, {
  context,
  identityState,
} = {}) {
  try {
    const identity = identityState?.identity ?? null;
    const isGuest = Boolean(!identityState || identityState.isGuest);
    const contextId = context?.id ?? 'product';
    const resolved = isGuest
      ? {
          id: `participation:${contextId}:guest`,
          identityId: null,
          roles: [{ id: 'guest', kind: 'system' }],
          relations: [],
          status: 'active',
        }
      : await participationProvider?.readParticipation?.({ context, identity });
    const participation = new Participation({
      id: resolved?.id ?? `participation:${contextId}:${identity?.id ?? 'guest'}`,
      identityId: resolved?.identityId ?? identity?.id ?? null,
      context: {
        type: context?.type ?? 'product',
        id: contextId,
      },
      roles: resolved?.roles ?? [],
      relations: resolved?.relations ?? [],
      status: resolved?.status ?? 'active',
      profile: identity
        ? {
            email: identity.email ?? null,
          }
        : null,
      metadata: {
        ...(resolved?.metadata ?? {}),
        source: resolved ? 'participation' : 'identity',
      },
    }).toJSON();

    publishEvent('participation.resolved', { participation });

    return participation;
  } catch (error) {
    publishEvent('participation.failed', {
      error: {
        message: error?.message ?? 'Participation resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}
