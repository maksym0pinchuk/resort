import CatalogSession from '../../../event/CatalogSession/index.js';

/**
 * @param {{ catalogSessionRepository: import('../../../event/ports/ICatalogSessionRepository.js').default }} deps
 * @param {{ title?: string, guestCount?: number, notes?: string }} input
 * @returns {Promise<{ id: string, title: string, guestCount: number, notes: string }>}
 */
export default async function createCatalogSession({ catalogSessionRepository }, input = {}) {
  const id = catalogSessionRepository.generateId();
  const session = new CatalogSession({ id, ...input });
  await catalogSessionRepository.save(session);
  return session.toDTO();
}
