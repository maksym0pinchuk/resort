/**
 * Port — repository for CatalogService catalog entries.
 * Implemented by infrastructure (e.g. infrastructure/firebase/event/CatalogServiceRepository.js).
 */
export default class ICatalogServiceRepository {
  /** @returns {string} */
  generateId() { throw new Error('Not implemented'); }

  /**
   * @param {string} id
   * @returns {Promise<import('../CatalogService/index.js').default|null>}
   */
  async getById(id) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('../CatalogService/index.js').default[]>} */
  async getAll() { throw new Error('Not implemented'); }

  /** @param {import('../CatalogService/index.js').default} catalogService */
  async save(catalogService) { throw new Error('Not implemented'); }

  /** @param {import('../CatalogService/index.js').default} catalogService */
  async delete(catalogService) { throw new Error('Not implemented'); }
}

