/**
 * @param {{ catalogServiceRepository: import('../../../event/ports/ICatalogServiceRepository.js').default }} deps
 * @param {{ offerId: string, title?: string, notes?: string }} input
 */
export default async function updateCatalogService({ catalogServiceRepository }, { offerId, ...fields }) {
  const offer = await catalogServiceRepository.getById(offerId);
  if (!offer) throw new Error(`CatalogService not found: ${offerId}`);
  offer.updateFromDTO(fields);
  await catalogServiceRepository.save(offer);
}
