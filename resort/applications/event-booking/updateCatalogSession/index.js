/**
 * @param {{ catalogSessionRepository: import('../../../event/ports/ICatalogSessionRepository.js').default }} deps
 * @param {{ offerId: string, title?: string, guestCount?: number, notes?: string }} input
 */
export default async function updateCatalogSession({ catalogSessionRepository }, { offerId, ...fields }) {
  const offer = await catalogSessionRepository.getById(offerId);
  if (!offer) throw new Error(`CatalogSession not found: ${offerId}`);
  offer.updateFromDTO(fields);
  await catalogSessionRepository.save(offer);
}
