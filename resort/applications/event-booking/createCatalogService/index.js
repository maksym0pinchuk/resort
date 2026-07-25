import CatalogService from '../../../event/CatalogService/index.js';

/**
 * @param {{ catalogServiceRepository: import('../../../event/ports/ICatalogServiceRepository.js').default }} deps
 * @param {{ title?: string, notes?: string }} input
 * @returns {Promise<{ id: string, title: string, notes: string }>}
 */
export default async function createCatalogService({ catalogServiceRepository }, input = {}) {
  const id = catalogServiceRepository.generateId();
  const service = new CatalogService({ id, ...input });
  await catalogServiceRepository.save(service);
  return service.toDTO();
}
