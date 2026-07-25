/**
 * @param {{ catalogServiceRepository: import('../../../event/ports/ICatalogServiceRepository.js').default }} deps
 * @param {{ offerId: string }} input
 */
export default async function deleteCatalogService({ catalogServiceRepository }, { offerId }) {
  const offer = await catalogServiceRepository.getById(offerId);
  if (!offer) throw new Error(`CatalogService not found: ${offerId}`);
  await catalogServiceRepository.delete(offer);
}
