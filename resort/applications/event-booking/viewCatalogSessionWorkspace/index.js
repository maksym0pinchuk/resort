/**
 * @param {{ catalogSessionRepository: import('../../../event/ports/ICatalogSessionRepository.js').default }} deps
 * @param {{ offerId: string }} params
 */
export default async function viewCatalogSessionWorkspace({ catalogSessionRepository }, { offerId }) {
  const offer = await catalogSessionRepository.getById(offerId);
  if (!offer) throw new Error(`CatalogSession not found: ${offerId}`);
  return offer.toDTO();
}
