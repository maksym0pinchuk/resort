/**
 * @param {{ catalogSessionRepository: import('../../../event/ports/ICatalogSessionRepository.js').default }} deps
 * @param {{ offerId: string }} input
 */
export default async function deleteCatalogSession({ catalogSessionRepository }, { offerId }) {
  const offer = await catalogSessionRepository.getById(offerId);
  if (!offer) throw new Error(`CatalogSession not found: ${offerId}`);
  await catalogSessionRepository.delete(offer);
}
