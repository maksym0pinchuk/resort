/**
 * @param {{ catalogServiceRepository: import('../../../event/ports/ICatalogServiceRepository.js').default }} deps
 * @param {{ offerId: string }} params
 */
export default async function viewCatalogServiceWorkspace({ catalogServiceRepository }, { offerId }) {
  const offer = await catalogServiceRepository.getById(offerId);
  if (!offer) throw new Error(`CatalogService not found: ${offerId}`);
  return offer.toDTO();
}
